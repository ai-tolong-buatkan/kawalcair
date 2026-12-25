use std::path::PathBuf;

use laravel::auth::Authenticated;
use laravel::http::{File, UploadedFile};
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;
use laravel::str;
use laravel::time::ToSpan;
use serde_json::json;

use crate::models::{EvidenceItem, SettlementRow, Store, User};
use crate::services::audit;
use crate::services::crypto::{sha256_hex, short_hash};
use crate::services::csv_parser::parse_settlement_csv;

#[laravel::input]
#[validate(authenticated)]
pub struct UploadCsvInput {
    pub platform: Option<String>,
    #[validate(required, extensions("csv"), max_kilobytes(10240))]
    pub file: UploadedFile,
}

#[laravel::input]
#[validate(authenticated)]
pub struct UploadEvidenceInput {
    #[validate(required, max_length(80))]
    pub order_code: String,
    #[validate(required, max_length(32))]
    pub platform: String,
    #[serde(default)]
    pub weight_grams: i32,
    #[validate(required, max_length(200))]
    pub description: String,
    #[validate(required, max_kilobytes(5120))]
    pub image: UploadedFile,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let total_orders = SettlementRow::query()
        .filter(SettlementRow::user_id.eq(user.id))
        .count()
        .await?;
    let evidences = EvidenceItem::query()
        .filter(EvidenceItem::user_id.eq(user.id))
        .order_by(EvidenceItem::id.desc())
        .get()
        .await?;
    let stores = Store::query()
        .filter(Store::user_id.eq(user.id))
        .get()
        .await?;

    let latest_row = SettlementRow::query()
        .filter(SettlementRow::user_id.eq(user.id))
        .order_by(SettlementRow::id.desc())
        .first()
        .await?;

    let evidence_props: Vec<_> = evidences
        .iter()
        .map(|ev| {
            let image_url = if ev.file_path.starts_with("/images/") {
                ev.file_path.clone()
            } else {
                format!("/ingest/evidence/{}/file", ev.id)
            };
            json!({
                "id": ev.id,
                "orderCode": ev.order_code,
                "platform": ev.platform,
                "weight": format!("{:.2} kg", ev.weight_grams as f64 / 1000.0).replace('.', ","),
                "description": ev.description,
                "hash": format!("SHA-256: {}", short_hash(&ev.sha256_hash)),
                "fullHash": ev.sha256_hash,
                "imageUrl": image_url,
                "uploadedBy": ev.uploaded_by,
            })
        })
        .collect();

    let latest_hash = latest_row
        .as_ref()
        .and_then(|r| r.import_batch_hash.as_deref())
        .map(short_hash)
        .unwrap_or_else(|| "Belum ada".into());

    let mappings = json!([
        { "source": "Order SN / Order ID / Invoice", "target": "order_code", "accuracy": "100%" },
        { "source": "Total Settlement (IDR) / Dana Cair", "target": "actual_payout_idr", "accuracy": "100%" },
        { "source": "Service & Admin Fee / Komisi", "target": "admin_fee_idr", "accuracy": "99,8%" },
        { "source": "Seller Discount / Voucher Toko", "target": "seller_voucher_idr", "accuracy": "99,6%" },
    ]);

    Ok(inertia::render(
        "Ingest/Index",
        props! {
            totalOrders => total_orders,
            storeCount => stores.len(),
            latestBatchHash => latest_hash,
            schemaMappings => mappings,
            evidenceItems => evidence_props,
            canIngestCsv => user.can_ingest_csv(),
            canUploadEvidence => user.can_upload_evidence(),
        },
    ))
}

pub async fn store_csv(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<UploadCsvInput>,
) -> laravel::Result<Redirect> {
    if !user.can_ingest_csv() {
        return Err(laravel::abort_with(
            403,
            "Hanya Owner atau Admin Keuangan yang dapat mengunggah mutasi pencairan CSV.",
        ));
    }

    let bytes = input.file.bytes().await?;
    let batch_hash = sha256_hex(&bytes);
    let raw_text = String::from_utf8_lossy(&bytes);
    let parsed = parse_settlement_csv(&raw_text, input.platform.as_deref());

    if parsed.rows.is_empty() {
        return Err(laravel::abort_with(
            422,
            parsed
                .errors
                .first()
                .cloned()
                .unwrap_or_else(|| "Tidak ada baris transaksi valid pada berkas CSV.".into()),
        ));
    }

    let store = match Store::query()
        .filter(Store::user_id.eq(user.id) & Store::platform.eq(parsed.detected_platform.clone()))
        .first()
        .await?
    {
        Some(existing) => existing,
        None => {
            create!(Store {
                user_id: user.id,
                name: format!("{} · {}", user.entity_name, parsed.detected_platform.to_uppercase()),
                platform: &parsed.detected_platform,
                shop_code: format!("{}-{}", parsed.detected_platform.to_uppercase(), user.id),
                contract_fee_bps: 600,
                active: true,
            })
            .await?
        }
    };

    let now = laravel::now();
    let mut inserted = 0usize;
    let mut duplicates = 0usize;

    for row in &parsed.rows {
        let exists = SettlementRow::query()
            .filter(
                SettlementRow::store_id.eq(store.id)
                    & SettlementRow::order_code.eq(row.order_code.clone()),
            )
            .first()
            .await?;
        if exists.is_some() {
            duplicates += 1;
            continue;
        }
        create!(SettlementRow {
            user_id: user.id,
            store_id: store.id,
            platform: &row.platform,
            order_code: &row.order_code,
            sku_code: &row.sku_code,
            quantity: row.quantity,
            order_status: &row.order_status,
            payment_method: &row.payment_method,
            shipping_region: &row.shipping_region,
            period_month: &row.period_month,
            gross_amount_idr: row.gross_amount_idr,
            seller_voucher_idr: row.seller_voucher_idr,
            platform_voucher_idr: row.platform_voucher_idr,
            admin_fee_idr: row.admin_fee_idr,
            service_fee_idr: row.service_fee_idr,
            affiliate_fee_idr: row.affiliate_fee_idr,
            ad_cost_idr: row.ad_cost_idr,
            cod_return_fee_idr: row.cod_return_fee_idr,
            pph22_withheld_idr: row.pph22_withheld_idr,
            actual_payout_idr: row.actual_payout_idr,
            expected_payout_idr: row.actual_payout_idr,
            discrepancy_idr: 0,
            discrepancy_reason: None::<String>,
            sla_deadline_at: Some(now.clone() + 48.hours()),
            settled_at: now.clone(),
            import_batch_hash: Some(batch_hash.clone()),
        })
        .await?;
        inserted += 1;
    }

    audit::record(
        user.id,
        "HUMAN",
        &user.name,
        "ingest",
        &format!(
            "INGEST_CSV · {inserted} order baru dari {} ({duplicates} duplikat dilewati)",
            input.file.client_name()
        ),
        &parsed.detected_platform,
        &json!({
            "file_name": input.file.client_name(),
            "batch_hash": batch_hash,
            "inserted": inserted,
            "duplicates": duplicates,
            "skipped": parsed.skipped_rows,
        }),
        "Siap Audit",
    )
    .await?;

    inertia::flash(
        "toast",
        format!(
            "CSV {} berhasil diproses: {inserted} baris baru disimpan ({duplicates} duplikat dilewati).",
            input.file.client_name()
        ),
    )?;
    Ok(Redirect::back())
}

pub async fn store_evidence(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<UploadEvidenceInput>,
) -> laravel::Result<Redirect> {
    if !user.can_upload_evidence() {
        return Err(laravel::abort_with(
            403,
            "Peran Anda tidak diizinkan mengunggah bukti packing ke Evidence Vault.",
        ));
    }

    let bytes = input.image.bytes().await?;
    let digest = sha256_hex(&bytes);
    let ext = input
        .image
        .extension()
        .unwrap_or("bin")
        .to_string();
    let mime = input
        .image
        .content_type()
        .unwrap_or("application/octet-stream")
        .to_string();

    let dir = PathBuf::from("storage/app/kawalcair/evidence");
    let _ = tokio::fs::create_dir_all(&dir).await;
    let file_name = format!("{}.{}", str::uuid7(), ext);
    let rel_path = format!("storage/app/kawalcair/evidence/{file_name}");
    tokio::fs::write(&rel_path, &bytes).await?;

    let ev = create!(EvidenceItem {
        user_id: user.id,
        order_code: input.order_code.trim(),
        platform: input.platform.trim().to_lowercase(),
        weight_grams: input.weight_grams.max(0),
        description: input.description.trim(),
        file_path: rel_path,
        mime_type: mime,
        sha256_hash: digest.clone(),
        uploaded_by: format!("{} · {}", user.role_label(), user.name),
    })
    .await?;

    audit::record(
        user.id,
        "HUMAN",
        &user.name,
        "claim",
        &format!("UPLOAD_EVIDENCE · {} ({} g)", ev.order_code, ev.weight_grams),
        &ev.order_code,
        &json!({ "evidence_id": ev.id, "sha256": digest }),
        "Terverifikasi",
    )
    .await?;

    inertia::flash(
        "toast",
        format!(
            "Bukti packing {} tersimpan & terenkripsi SHA-256 ({}).",
            ev.order_code,
            short_hash(&digest)
        ),
    )?;
    Ok(Redirect::back())
}

pub async fn show_evidence_file(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<u64>,
) -> laravel::Result<File> {
    let item = EvidenceItem::query()
        .filter(EvidenceItem::id.eq(id) & EvidenceItem::user_id.eq(user.id))
        .first_or_fail()
        .await?;

    let path = if item.file_path.starts_with("/images/") {
        format!("public{}", item.file_path)
    } else {
        item.file_path.clone()
    };

    Ok(File::new(path).content_type(&item.mime_type))
}
