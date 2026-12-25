use laravel::model::{create, row};
use laravel::time::ToSpan;
use serde_json::json;

use crate::actions::agent_orchestrator;
use crate::models::{
    AgentRun, ApprovalGate, AuditLog, DisputePack, EvidenceItem, SettlementRow, SkuCost, Store,
    TaxBupotRow, User,
};
use crate::services::audit;
use crate::services::crypto::sha256_hex;

pub async fn seed_sandbox_for_user(user: &User, reset: bool) -> laravel::Result<()> {
    let existing_orders = SettlementRow::query()
        .filter(SettlementRow::user_id.eq(user.id))
        .count()
        .await?;

    if existing_orders > 0 && !reset {
        return Ok(());
    }

    if reset {
        clear_user_data(user.id).await?;
    }

    let now = laravel::now();

    // 1. Seed 3 marketplace stores
    let shopee = create!(Store {
        user_id: user.id,
        name: "Fesyen Nusantara Official",
        platform: "shopee",
        shop_code: "SHP-FN-01",
        contract_fee_bps: 600,
        active: true,
    })
    .await?;
    let tiktok = create!(Store {
        user_id: user.id,
        name: "Fesyen Nusantara Live",
        platform: "tiktok",
        shop_code: "TTS-FN-02",
        contract_fee_bps: 650,
        active: true,
    })
    .await?;
    let tokopedia = create!(Store {
        user_id: user.id,
        name: "Fesyen Nusantara Mall",
        platform: "tokopedia",
        shop_code: "TKP-FN-03",
        contract_fee_bps: 550,
        active: true,
    })
    .await?;

    // 2. Seed 6 SKUs (3 bleeding + 3 healthy)
    let skus = [
        ("Kamis-Batik-M", "Kamis Batik Modern Lengan Panjang", "Fesyen Muslim", 129_000i64, 96_000i64, 4_000i64, 1000i32),
        ("Tunik-Linen-Cream", "Tunik Linen Premium Cream", "Fesyen Muslim", 158_000, 118_000, 4_500, 1000),
        ("Rok-Plisket-Navy", "Rok Plisket Mayung Navy", "Bawahan", 89_000, 64_000, 3_500, 1000),
        ("Outer-Tenun-Sage", "Outer Tenun Nusantara Sage", "Outerwear", 215_000, 128_000, 5_000, 1200),
        ("Pashmina-Ceruty-Bundle", "Pashmina Ceruty Bundle 3pcs", "Hijab", 125_000, 70_000, 3_000, 1200),
        ("Kemeja-Linen-Putih", "Kemeja Linen Oversize Putih", "Atasan", 175_000, 98_000, 4_000, 1200),
    ];

    for (code, name, cat, price, hpp, pkg, target_bps) in skus {
        create!(SkuCost {
            user_id: user.id,
            sku_code: code,
            sku_name: name,
            category: cat,
            current_price_idr: price,
            hpp_idr: hpp,
            packaging_cost_idr: pkg,
            target_margin_bps: target_bps,
            cod_paused_regions_json: "[]",
        })
        .await?;
    }

    // 3. Seed 450 realistic settlement rows (60 in 2026-11 for Tariff Drift T6 + 390 in 2026-12)
    let provinces = [
        ("Jabodetabek", 28i32, 2i32),
        ("Jawa Barat", 24, 3),
        ("Jawa Timur", 18, 5),
        ("Kalimantan Timur", 10, 8),
        ("Sulawesi Selatan", 10, 10),
        ("Sumatera Utara", 10, 12),
    ];
    let mut region_pool: Vec<&str> = Vec::with_capacity(100);
    for (prov, weight, _) in provinces {
        for _ in 0..weight {
            region_pool.push(prov);
        }
    }

    let mut settlement_batch = Vec::with_capacity(450);
    let mut bupot_batch = Vec::new();
    let batch_hash = sha256_hex(format!("sandbox-450-{}", user.id).as_bytes());

    for i in 0..450usize {
        let is_november = i < 60;
        let period_month = if is_november { "2026-11" } else { "2026-12" };

        let (store, platform, prefix, base_admin_bps) = match i % 10 {
            0..=4 => (&shopee, "shopee", "SHP", 600i64),
            5..=7 => (&tiktok, "tiktok", "TTS", 650i64),
            _ => (&tokopedia, "tokopedia", "TKP", 550i64),
        };

        // Keep 3 featured evidence-linked orders exact
        let order_code = match i {
            60 => "#SHP-2612-8841".to_string(),
            61 => "#TIK-2612-3092".to_string(),
            62 => "#TKP-2612-1174".to_string(),
            _ => format!("#{prefix}-26{}-{:04}", if is_november { "11" } else { "12" }, 1000 + i),
        };

        let sku_idx = i % skus.len();
        let (sku_code, _, _, unit_price, _, _, _) = skus[sku_idx];
        let qty = if i % 5 == 0 { 8 } else if i % 3 == 0 { 7 } else { 6 };
        let gross = unit_price * qty;

        let region = region_pool[(i * 7 + 3) % region_pool.len()];
        let is_cod = i % 2 == 0;
        let is_high_risk_region = matches!(region, "Sumatera Utara" | "Sulawesi Selatan");

        let is_returned_cod = is_cod
            && ((is_high_risk_region && i % 4 == 0)
                || (region == "Kalimantan Timur" && i % 6 == 0)
                || (!is_high_risk_region && i % 34 == 0));

        // 14 deterministic forensic payout discrepancies (indices 60..74)
        let is_anomaly = (60..74).contains(&i);
        let is_lost_parcel = i == 66 || i == 71;

        let order_status = if i == 60 {
            "completed"
        } else if i == 61 {
            "returned_cod"
        } else if i == 62 {
            "completed"
        } else if is_lost_parcel {
            "lost_parcel"
        } else if is_returned_cod {
            "returned_cod"
        } else {
            "completed"
        };

        let has_tax_issue = (100..138).contains(&i) && order_status == "completed";
        let seller_voucher = if has_tax_issue { (gross * 18) / 100 } else { 0 };
        let platform_voucher = if i % 4 == 0 { 15_000 } else { 0 };

        // Shopee tariff drift: November service fee 2.0%, December 3.5% (+1.5%)
        let service_bps = match (platform, is_november) {
            ("shopee", true) => 200i64,
            ("shopee", false) => 350i64,
            ("tiktok", _) => 250i64,
            _ => 200i64,
        };

        let mut admin_fee = (gross * base_admin_bps) / 10_000;
        let mut service_fee = (gross * service_bps) / 10_000;
        let affiliate_fee = if sku_idx <= 2 { (gross * 1100) / 10_000 } else { (gross * 400) / 10_000 };
        let ad_cost = if sku_idx <= 2 { 16_000 * qty } else { 4_000 * qty };
        let mut cod_return_fee = if order_status == "returned_cod" { 18_000 } else { 0 };
        let mut pph22_withheld = 0i64;

        let mut actual_payout = if order_status == "returned_cod" {
            -cod_return_fee
        } else {
            gross - seller_voucher - admin_fee - service_fee - affiliate_fee - cod_return_fee - pph22_withheld
        };

        let days_ago = if is_november {
            35 + (i % 14) as i64
        } else {
            ((i - 60) % 14) as i64
        };
        let settled_at = now.clone() - days_ago.days();
        let sla_deadline_at = if is_anomaly {
            Some(now.clone() + ((14 + (i - 60) * 10) as i64).hours())
        } else {
            Some(settled_at.clone() + 14.days())
        };

        if is_anomaly {
            match i {
                60 => {
                    // #SHP-2612-8841 weight discrepancy
                    actual_payout -= 284_000;
                }
                61 => {
                    // #TIK-2612-3092 COD double return fee
                    cod_return_fee = 233_000;
                    actual_payout = -233_000;
                }
                62 => {
                    // #TKP-2612-1174 campaign shipping subsidy gap
                    actual_payout -= 185_000;
                }
                66 | 71 => {
                    // Lost parcel uncompensated
                    actual_payout = 0;
                }
                63 | 64 | 67 | 69 | 72 => {
                    // Admin fee tier overcharge
                    admin_fee += 125_000;
                    actual_payout -= 125_000;
                }
                _ => {
                    // Service fee / volumetric overcharge
                    service_fee += 98_000;
                    actual_payout -= 98_000;
                }
            }
        }

        if has_tax_issue {
            let valid_dpp = gross - seller_voucher;
            let reported_dpp = gross;
            let pph22_reported = (reported_dpp * 5) / 1_000;
            let pph22_expected = if user.tax_status == "under_500m" && user.has_exemption_letter {
                0
            } else {
                (valid_dpp * 5) / 1_000
            };
            pph22_withheld = pph22_reported;
            actual_payout -= pph22_reported;

            bupot_batch.push(row!(TaxBupotRow {
                user_id: user.id,
                store_id: store.id,
                platform,
                period_month,
                bupot_number: format!("BP22-{}-{:03}", platform.to_uppercase(), i),
                order_code: order_code.clone(),
                reported_dpp_idr: reported_dpp,
                valid_dpp_idr: valid_dpp,
                pph22_reported_idr: pph22_reported,
                pph22_expected_idr: pph22_expected,
                pph22_diff_idr: (pph22_reported - pph22_expected).max(0),
                issue_note: Some("Voucher toko ikut dihitung ke DPP PPh 22 0,5%".to_string()),
            }));
        }

        settlement_batch.push(row!(SettlementRow {
            user_id: user.id,
            store_id: store.id,
            platform,
            order_code,
            sku_code,
            quantity: qty as i32,
            order_status,
            payment_method: if is_cod { "cod" } else { "non_cod" },
            shipping_region: region,
            period_month,
            gross_amount_idr: gross,
            seller_voucher_idr: seller_voucher,
            platform_voucher_idr: platform_voucher,
            admin_fee_idr: admin_fee,
            service_fee_idr: service_fee,
            affiliate_fee_idr: affiliate_fee,
            ad_cost_idr: ad_cost,
            cod_return_fee_idr: cod_return_fee,
            pph22_withheld_idr: pph22_withheld,
            actual_payout_idr: actual_payout,
            expected_payout_idr: actual_payout,
            discrepancy_idr: 0,
            discrepancy_reason: None::<String>,
            sla_deadline_at,
            settled_at,
            import_batch_hash: Some(batch_hash.clone()),
        }));
    }

    SettlementRow::insert(settlement_batch).await?;
    if !bupot_batch.is_empty() {
        TaxBupotRow::insert(bupot_batch).await?;
    }

    // 4. Seed 3 local SVG evidence vault items (zero broken external URLs)
    let evidences = [
        (
            "#SHP-2612-8841",
            "shopee",
            1420,
            "Bukti timbangan & resi packing Shopee (+0,58 kg selisih)",
            "/images/evidence/shp-8841.svg",
            "a39f28d01944cb1e87f350612d9b8f3c66a41b7229e53d810c11a847b26171c2",
        ),
        (
            "#TIK-2612-3092",
            "tiktok",
            850,
            "Foto paket utuh retur COD TikTok Shop",
            "/images/evidence/tik-3092.svg",
            "d91b448ac091f2e7758102b83e1f92a773c88201e66120ab4f91e300284c04e8",
        ),
        (
            "#TKP-2612-1174",
            "tokopedia",
            2100,
            "Bukti label & resi kampanye 12.12 Tokopedia",
            "/images/evidence/tkp-1174.svg",
            "7c2e11085f4a9923d418c7712b0e91a54f22c810d7e391b860c4512082de99b1",
        ),
    ];

    for (code, platform, weight, desc, path, hash) in evidences {
        create!(EvidenceItem {
            user_id: user.id,
            order_code: code,
            platform,
            weight_grams: weight,
            description: desc,
            file_path: path,
            mime_type: "image/svg+xml",
            sha256_hash: hash,
            uploaded_by: "Admin Gudang · Sandbox",
        })
        .await?;
    }

    audit::record(
        user.id,
        "SYSTEM",
        "KawalCair Sandbox Seeder",
        "ingest",
        "SEED_SANDBOX · 450 order lintas Shopee, TikTok Shop & Tokopedia dimuat",
        "SANDBOX-450",
        &json!({ "orders": 450, "stores": 3, "skus": 6, "evidences": 3 }),
        "Siap Audit",
    )
    .await?;

    // 5. Run initial forensic audit so all 3 HITL gates & Agent Trace are immediately live
    let _ = agent_orchestrator::execute_audit_run(
        user,
        "Periksa 450 order Shopee, TikTok Shop, dan Tokopedia periode 1–24 Des 2026. Tandai selisih fee > Rp 500, cek PMK 37/2025, dan jeda di 3 Gerbang HITL.",
        true,
    )
    .await?;

    Ok(())
}

async fn clear_user_data(user_id: u64) -> laravel::Result<()> {
    DisputePack::query()
        .filter(DisputePack::user_id.eq(user_id))
        .delete()
        .await?;
    ApprovalGate::query()
        .filter(ApprovalGate::user_id.eq(user_id))
        .delete()
        .await?;
    AgentRun::query()
        .filter(AgentRun::user_id.eq(user_id))
        .delete()
        .await?;
    AuditLog::query()
        .filter(AuditLog::user_id.eq(user_id))
        .delete()
        .await?;
    EvidenceItem::query()
        .filter(EvidenceItem::user_id.eq(user_id))
        .delete()
        .await?;
    TaxBupotRow::query()
        .filter(TaxBupotRow::user_id.eq(user_id))
        .delete()
        .await?;
    SettlementRow::query()
        .filter(SettlementRow::user_id.eq(user_id))
        .delete()
        .await?;
    SkuCost::query()
        .filter(SkuCost::user_id.eq(user_id))
        .delete()
        .await?;
    Store::query()
        .filter(Store::user_id.eq(user_id))
        .delete()
        .await?;
    Ok(())
}
