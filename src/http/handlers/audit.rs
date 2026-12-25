use laravel::auth::Authenticated;
use laravel::http::File;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde_json::json;

use crate::models::{ApprovalGate, AuditLog, DisputePack, User};
use crate::services::audit;
use crate::services::crypto::{format_idr, short_hash};
use crate::services::forensics;
use crate::services::webhook;

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let packs = DisputePack::query()
        .filter(DisputePack::user_id.eq(user.id))
        .order_by(DisputePack::id.desc())
        .get()
        .await?;
    let logs = AuditLog::query()
        .filter(AuditLog::user_id.eq(user.id))
        .order_by(AuditLog::id.desc())
        .limit(128)
        .get()
        .await?;

    let pack_props: Vec<_> = packs
        .iter()
        .map(|p| {
            let category = match p.pack_type.as_str() {
                "dispute_pdf" => "Sanggahan Fee",
                "coretax_csv" => "PMK 37/2025 CSV",
                "pmk37_letter_pdf" => "PMK 37/2025 PDF",
                _ => "Koreksi Harga",
            };
            json!({
                "id": p.id,
                "category": category,
                "title": p.title,
                "fileName": p.file_name,
                "description": format!(
                    "{} item · {} · Webhook: {}",
                    p.item_count,
                    format_idr(p.total_amount_idr),
                    p.webhook_status
                ),
                "status": format!("SHA-256: {}", short_hash(&p.sha256_hash)),
                "fullHash": p.sha256_hash,
                "downloadUrl": format!("/audit/packs/{}/download", p.id),
                "primaryAction": p.pack_type == "dispute_pdf",
            })
        })
        .collect();

    let log_props: Vec<_> = logs
        .iter()
        .map(|l| {
            json!({
                "id": l.id,
                "time": l.created_at.to_string().chars().take(19).collect::<String>().replace('T', " "),
                "actor": l.actor_name,
                "actorType": l.actor_type,
                "action": l.action,
                "hash": short_hash(&l.payload_sha256),
                "fullHash": l.payload_sha256,
                "status": l.status,
                "category": l.category,
            })
        })
        .collect();

    Ok(inertia::render(
        "Audit/Index",
        props! {
            packs => pack_props,
            logs => log_props,
            canExportTax => user.can_export_tax(),
        },
    ))
}

pub async fn download_pack(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<u64>,
) -> laravel::Result<File> {
    let pack = DisputePack::query()
        .filter(DisputePack::id.eq(id) & DisputePack::user_id.eq(user.id))
        .first_or_fail()
        .await?;

    if matches!(pack.pack_type.as_str(), "coretax_csv" | "pmk37_letter_pdf") && !user.can_export_tax() {
        return Err(laravel::abort_with(
            403,
            "Peran Anda tidak diizinkan mengunduh dokumen pajak PMK 37/2025.",
        ));
    }

    Ok(File::download(&pack.file_path).name(&pack.file_name))
}

pub async fn dispatch_alerts(Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    let tax_report = forensics::audit_pmk37_tax(&user).await?;
    let pending_a = ApprovalGate::query()
        .filter(
            ApprovalGate::user_id.eq(user.id)
                & ApprovalGate::gate_code.eq("GATE_A")
                & ApprovalGate::status.eq("pending"),
        )
        .first()
        .await?;

    let sla_note = if let Some(g) = pending_a {
        format!("Gerbang A menunggu persetujuan ({}).", format_idr(g.impact_idr))
    } else {
        "Tidak ada sengketa SLA mendesak.".into()
    };
    let message = format!(
        "Entitas: {} | Omzet YTD: {} ({:.1}% dari Rp 500 Jt) | {sla_note}",
        user.entity_name,
        format_idr(tax_report.ytd_gross_idr),
        tax_report.utilization_pct
    );

    let delivery = webhook::dispatch_notification("KawalCair · Peringatan Dini SLA & PMK 37", &message).await;

    audit::record(
        user.id,
        "AGENT",
        "Early-Warning Bot (T4)",
        "tax",
        &format!("ALERT_DISPATCH · {delivery}"),
        "BOT-T4",
        &json!({ "message": message, "delivery": delivery }),
        "Terkirim",
    )
    .await?;

    inertia::flash(
        "toast",
        format!("Peringatan dini SLA & kuota PMK 37/2025 diproses ({delivery})."),
    )?;
    Ok(Redirect::back())
}
