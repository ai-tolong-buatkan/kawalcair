use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use serde_json::json;

use crate::models::{ApprovalGate, DisputePack, SettlementRow, User};
use crate::services::crypto::format_idr;
use crate::services::forensics;

#[laravel::auth::page(home)]
pub async fn show(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let payout_report = forensics::run_payout_forensics(&user, false).await?;
    let tax_report = forensics::audit_pmk37_tax(&user).await?;
    let sku_report = forensics::detect_bleeding_skus(&user).await?;

    let recovered_packs = DisputePack::query()
        .filter(DisputePack::user_id.eq(user.id))
        .get()
        .await?;
    let recovered_cash_idr: i64 = recovered_packs.iter().map(|p| p.total_amount_idr).sum();

    let rows = SettlementRow::query()
        .filter(SettlementRow::user_id.eq(user.id))
        .order_by(SettlementRow::settled_at.asc())
        .get()
        .await?;

    let chart_paths = json!({
        "all": build_series_path(&rows, None),
        "shopee": build_series_path(&rows, Some("shopee")),
        "tiktok": build_series_path(&rows, Some("tiktok")),
        "tokopedia": build_series_path(&rows, Some("tokopedia")),
    });

    let pending_gates = ApprovalGate::query()
        .filter(ApprovalGate::user_id.eq(user.id) & ApprovalGate::status.eq("pending"))
        .order_by(ApprovalGate::gate_code.asc())
        .get()
        .await?;

    let now = laravel::now();
    let hitl_queue: Vec<_> = pending_gates
        .iter()
        .map(|g| {
            let sla_hours = g
                .sla_deadline_at
                .map(|d| (d.as_second() - now.timestamp().as_second()) / 3600)
                .unwrap_or(24)
                .max(1);
            json!({
                "id": g.id,
                "gate_code": g.gate_code,
                "title": g.title,
                "detail": format!("Dampak {}", format_idr(g.impact_idr)),
                "sla": format!("{sla_hours}j lagi"),
            })
        })
        .collect();

    let kpis = json!([
        {
            "label": "Kas Terpulihkan",
            "badge": if recovered_cash_idr > 0 { "Tereksekusi" } else { "Siap Klaim" },
            "badgeTone": if recovered_cash_idr > 0 { "healthy" } else { "warning" },
            "value": format_idr(if recovered_cash_idr > 0 { recovered_cash_idr } else { payout_report.total_claim_idr }),
            "subtitle": if recovered_cash_idr > 0 {
                format!("{} paket dokumen disetujui Owner", recovered_packs.len())
            } else {
                format!("Potensi klaim dari {} order selisih", payout_report.anomaly_count)
            },
        },
        {
            "label": "Payout Tertahan",
            "badge": format!("{} Order", payout_report.anomaly_count),
            "badgeTone": if payout_report.anomaly_count > 0 { "urgent" } else { "healthy" },
            "value": format_idr(payout_report.total_claim_idr),
            "subtitle": format!("{} order mendesak SLA < 48 jam", payout_report.urgent_count),
        },
        {
            "label": "Kuota PMK 37/2025",
            "badge": match tax_report.quota_status.as_str() {
                "kritis" => "Kritis",
                "waspada" => "Waspada",
                _ => "Aman",
            },
            "badgeTone": match tax_report.quota_status.as_str() {
                "kritis" => "urgent",
                "waspada" => "warning",
                _ => "healthy",
            },
            "value": format!("{:.1}%", tax_report.utilization_pct).replace('.', ","),
            "subtitle": format!("{} dari batas bebas Rp 500 Jt", format_idr(tax_report.ytd_gross_idr)),
        },
        {
            "label": "SKU Margin Negatif",
            "badge": if sku_report.bleeding_count > 0 { "Kritis" } else { "Sehat" },
            "badgeTone": if sku_report.bleeding_count > 0 { "urgent" } else { "healthy" },
            "value": format!("{} SKU", sku_report.bleeding_count),
            "subtitle": format!("Potensi pulih {}/bln", format_idr(sku_report.potential_monthly_recovery_idr)),
        },
    ]);

    let dec_count = rows.iter().filter(|r| r.period_month == "2026-12").count();
    let total_orders = rows.len();

    Ok(inertia::render(
        "Dashboard",
        props! {
            kpis,
            chartPaths => chart_paths,
            hitlQueue => hitl_queue,
            totalOrders => total_orders,
            decemberOrders => dec_count,
            anomalyCount => payout_report.anomaly_count,
        },
    ))
}

fn build_series_path(rows: &[SettlementRow], channel: Option<&str>) -> String {
    let mut buckets = [0i64; 14];
    let now_sec = laravel::now().timestamp().as_second();

    for row in rows {
        if let Some(ch) = channel
            && row.platform != ch
        {
            continue;
        }
        let days_ago = ((now_sec - row.settled_at.as_second()) / 86_400).clamp(0, 13) as usize;
        let idx = 13 - days_ago;
        buckets[idx] += row.actual_payout_idr.max(0);
    }

    let max_val = buckets.iter().copied().max().unwrap_or(1).max(1) as f64;
    let step_x = 700.0 / 13.0;
    let mut d = String::new();

    for (idx, val) in buckets.iter().enumerate() {
        let x = 10.0 + (idx as f64) * step_x;
        let y = 165.0 - ((*val as f64 / max_val) * 140.0);
        if idx == 0 {
            d.push_str(&format!("M {x:.1} {y:.1}"));
        } else {
            let prev_x = 10.0 + ((idx - 1) as f64) * step_x;
            let mid_x = (prev_x + x) / 2.0;
            let prev_y = 165.0 - ((buckets[idx - 1] as f64 / max_val) * 140.0);
            d.push_str(&format!(" C {mid_x:.1} {prev_y:.1}, {mid_x:.1} {y:.1}, {x:.1} {y:.1}"));
        }
    }

    d
}
