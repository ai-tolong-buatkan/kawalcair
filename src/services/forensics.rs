use std::collections::HashMap;

use laravel::model::update;
use serde::{Deserialize, Serialize};

use crate::models::{EvidenceItem, SettlementRow, SkuCost, Store, TaxBupotRow, User};
use crate::services::crypto::short_hash;

pub const PMK37_THRESHOLD_IDR: i64 = 500_000_000;
pub const PAYOUT_GAP_THRESHOLD_IDR: i64 = 500;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ForensicDisputeItem {
    pub row_id: u64,
    pub order_code: String,
    pub platform: String,
    pub issue: String,
    pub claim_amount_idr: i64,
    pub sla_hours_left: i64,
    pub urgent: bool,
    pub evidence_label: String,
    pub evidence_hash: Option<String>,
    pub included: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct PayoutForensicsReport {
    pub total_orders: usize,
    pub anomaly_count: usize,
    pub total_claim_idr: i64,
    pub urgent_count: usize,
    pub evidence_linked_count: usize,
    pub items: Vec<ForensicDisputeItem>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TaxAnomalyItem {
    pub order_code: String,
    pub platform: String,
    pub period_month: String,
    pub bupot_number: String,
    pub reported_dpp_idr: i64,
    pub valid_dpp_idr: i64,
    pub pph22_reported_idr: i64,
    pub pph22_expected_idr: i64,
    pub diff_idr: i64,
    pub issue_note: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TaxAuditReport {
    pub ytd_gross_idr: i64,
    pub threshold_idr: i64,
    pub utilization_pct: f64,
    pub remaining_quota_idr: i64,
    pub quota_status: String,
    pub affected_orders: usize,
    pub pph22_reported_total_idr: i64,
    pub pph22_expected_total_idr: i64,
    pub over_deducted_diff_idr: i64,
    pub items: Vec<TaxAnomalyItem>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SkuUnitEconomics {
    pub sku_id: u64,
    pub sku_code: String,
    pub sku_name: String,
    pub category: String,
    pub units_sold: i64,
    pub gross_idr: i64,
    pub actual_payout_idr: i64,
    pub hpp_per_unit_idr: i64,
    pub channel_fee_per_unit_idr: i64,
    pub cod_reserve_per_unit_idr: i64,
    pub net_profit_total_idr: i64,
    pub net_profit_per_unit_idr: i64,
    pub net_margin_pct: f64,
    pub current_price_idr: i64,
    pub recommended_price_idr: i64,
    pub projected_margin_after_pct: f64,
    pub classification: String,
    pub pause_cod_regions: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct BleedingSkuReport {
    pub total_skus: usize,
    pub bleeding_count: usize,
    pub thin_count: usize,
    pub potential_monthly_recovery_idr: i64,
    pub skus: Vec<SkuUnitEconomics>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CodRegionStat {
    pub province: String,
    pub total_cod_orders: usize,
    pub returned_orders: usize,
    pub rts_rate_pct: f64,
    pub loss_idr: i64,
    pub tone: String,
    pub recommendation: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TariffDriftAlert {
    pub platform: String,
    pub prev_period: String,
    pub curr_period: String,
    pub prev_fee_bps: i32,
    pub curr_fee_bps: i32,
    pub diff_bps: i32,
    pub affected_skus: usize,
    pub message: String,
}

pub fn expected_payout_for_row(row: &SettlementRow, store_contract_fee_bps: i32, user: &User) -> (i64, Option<String>) {
    let valid_dpp = (row.gross_amount_idr - row.seller_voucher_idr).max(0);
    let max_admin = (row.gross_amount_idr * i64::from(store_contract_fee_bps)) / 10_000;
    let valid_admin = row.admin_fee_idr.min(max_admin);

    let max_service = (row.gross_amount_idr * 400) / 10_000;
    let valid_service = row.service_fee_idr.min(max_service);

    let valid_pph22 = expected_pph22_idr(valid_dpp, &row.order_status, user);

    if row.order_status == "lost_parcel" {
        let claim_basis = valid_dpp - valid_admin;
        if row.actual_payout_idr < claim_basis - PAYOUT_GAP_THRESHOLD_IDR {
            return (claim_basis, Some("Paket hilang ekspedisi belum dikompensasi asuransi".into()));
        }
    }

    if row.order_status == "returned_cod" {
        let valid_cod_fee = row.cod_return_fee_idr.min(18_000);
        let expected = -valid_cod_fee;
        if row.actual_payout_idr < expected - PAYOUT_GAP_THRESHOLD_IDR {
            return (expected, Some("Ongkir retur COD dipotong ganda melebihi tarif standar".into()));
        }
        return (expected, None);
    }

    let expected = row.gross_amount_idr
        - row.seller_voucher_idr
        - valid_admin
        - valid_service
        - row.affiliate_fee_idr
        - row.cod_return_fee_idr
        - valid_pph22;

    if row.actual_payout_idr < expected - PAYOUT_GAP_THRESHOLD_IDR {
        let reason = if row.admin_fee_idr > max_admin + 500 {
            format!(
                "Kelebihan potongan biaya admin (> tier kontrak {:.1}%)",
                f64::from(store_contract_fee_bps) / 100.0
            )
        } else if row.pph22_withheld_idr > valid_pph22 + 250 {
            "Salah dasar pajak PPh 22 (voucher toko ikut terpotong)".into()
        } else if row.service_fee_idr > max_service + 500 {
            "Selisih biaya layanan & subsidi ongkir kampanye".into()
        } else {
            "Selisih payout bersih & biaya volumetrik ekspedisi".into()
        };
        return (expected, Some(reason));
    }

    (expected, None)
}

pub fn expected_pph22_idr(valid_dpp_idr: i64, order_status: &str, user: &User) -> i64 {
    if order_status == "canceled" || order_status == "returned_cod" {
        return 0;
    }
    if user.tax_status == "under_500m" && user.has_exemption_letter {
        return 0;
    }
    (valid_dpp_idr.max(0) * 5) / 1_000
}

pub async fn run_payout_forensics(
    user: &User,
    persist_updates: bool,
) -> laravel::Result<PayoutForensicsReport> {
    let stores = Store::query()
        .filter(Store::user_id.eq(user.id))
        .get()
        .await?;
    let store_fee_map: HashMap<u64, i32> = stores
        .iter()
        .map(|s| (s.id, s.contract_fee_bps))
        .collect();

    let rows = SettlementRow::query()
        .filter(SettlementRow::user_id.eq(user.id))
        .order_by(SettlementRow::settled_at.desc())
        .get()
        .await?;

    let evidences = EvidenceItem::query()
        .filter(EvidenceItem::user_id.eq(user.id))
        .get()
        .await?;
    let evidence_map: HashMap<String, &EvidenceItem> = evidences
        .iter()
        .map(|e| (e.order_code.trim().to_uppercase(), e))
        .collect();

    let now = laravel::now();
    let mut items = Vec::new();
    let mut total_claim_idr = 0i64;
    let mut urgent_count = 0usize;
    let mut evidence_linked_count = 0usize;

    for mut row in rows {
        let contract_bps = store_fee_map.get(&row.store_id).copied().unwrap_or(600);
        let (expected, reason) = expected_payout_for_row(&row, contract_bps, user);
        let discrepancy = (expected - row.actual_payout_idr).max(0);

        if persist_updates
            && (row.expected_payout_idr != expected
                || row.discrepancy_idr != discrepancy
                || row.discrepancy_reason != reason)
        {
            update!(row {
                expected_payout_idr: expected,
                discrepancy_idr: discrepancy,
                discrepancy_reason: reason.clone(),
            })
            .await?;
        }

        if discrepancy > PAYOUT_GAP_THRESHOLD_IDR {
            let sla_hours_left = row
                .sla_deadline_at
                .map(|deadline| (deadline.as_second() - now.timestamp().as_second()) / 3600)
                .unwrap_or(72)
                .max(1);
            let urgent = sla_hours_left <= 48;
            if urgent {
                urgent_count += 1;
            }

            let ev = evidence_map.get(&row.order_code.trim().to_uppercase());
            let (evidence_label, evidence_hash) = if let Some(found) = ev {
                evidence_linked_count += 1;
                (
                    format!(
                        "{} · {}",
                        found.description,
                        short_hash(&found.sha256_hash)
                    ),
                    Some(found.sha256_hash.clone()),
                )
            } else {
                ("Mutasi saldo & resi marketplace".into(), None)
            };

            total_claim_idr += discrepancy;
            items.push(ForensicDisputeItem {
                row_id: row.id,
                order_code: row.order_code.clone(),
                platform: row.platform.clone(),
                issue: reason.unwrap_or_else(|| "Selisih pencairan bersih".into()),
                claim_amount_idr: discrepancy,
                sla_hours_left,
                urgent,
                evidence_label,
                evidence_hash,
                included: true,
            });
        }
    }

    items.sort_by_key(|item| (item.sla_hours_left, std::cmp::Reverse(item.claim_amount_idr)));

    let total_orders = SettlementRow::query()
        .filter(SettlementRow::user_id.eq(user.id))
        .count()
        .await? as usize;

    Ok(PayoutForensicsReport {
        total_orders,
        anomaly_count: items.len(),
        total_claim_idr,
        urgent_count,
        evidence_linked_count,
        items,
    })
}

pub async fn audit_pmk37_tax(user: &User) -> laravel::Result<TaxAuditReport> {
    let rows = SettlementRow::query()
        .filter(SettlementRow::user_id.eq(user.id))
        .get()
        .await?;
    let bupot_rows = TaxBupotRow::query()
        .filter(TaxBupotRow::user_id.eq(user.id))
        .get()
        .await?;

    let ytd_gross_idr: i64 = rows
        .iter()
        .filter(|r| r.order_status != "canceled")
        .map(|r| r.gross_amount_idr)
        .sum();

    let utilization_pct = ((ytd_gross_idr as f64 / PMK37_THRESHOLD_IDR as f64) * 1000.0).round() / 10.0;
    let remaining_quota_idr = (PMK37_THRESHOLD_IDR - ytd_gross_idr).max(0);
    let quota_status = if utilization_pct >= 95.0 {
        "kritis".into()
    } else if utilization_pct >= 80.0 {
        "waspada".into()
    } else {
        "aman".into()
    };

    let mut items = Vec::new();
    let mut pph22_reported_total_idr = 0i64;
    let mut pph22_expected_total_idr = 0i64;

    for bp in &bupot_rows {
        pph22_reported_total_idr += bp.pph22_reported_idr;
        pph22_expected_total_idr += bp.pph22_expected_idr;
        if bp.pph22_diff_idr > 0 || bp.reported_dpp_idr != bp.valid_dpp_idr {
            items.push(TaxAnomalyItem {
                order_code: bp.order_code.clone(),
                platform: bp.platform.clone(),
                period_month: bp.period_month.clone(),
                bupot_number: bp.bupot_number.clone(),
                reported_dpp_idr: bp.reported_dpp_idr,
                valid_dpp_idr: bp.valid_dpp_idr,
                pph22_reported_idr: bp.pph22_reported_idr,
                pph22_expected_idr: bp.pph22_expected_idr,
                diff_idr: bp.pph22_diff_idr,
                issue_note: bp
                    .issue_note
                    .clone()
                    .unwrap_or_else(|| "Voucher toko ikut dihitung sebagai DPP".into()),
            });
        }
    }

    let over_deducted_diff_idr = (pph22_reported_total_idr - pph22_expected_total_idr).max(0);

    Ok(TaxAuditReport {
        ytd_gross_idr,
        threshold_idr: PMK37_THRESHOLD_IDR,
        utilization_pct,
        remaining_quota_idr,
        quota_status,
        affected_orders: items.len(),
        pph22_reported_total_idr,
        pph22_expected_total_idr,
        over_deducted_diff_idr,
        items,
    })
}

pub async fn detect_bleeding_skus(user: &User) -> laravel::Result<BleedingSkuReport> {
    let sku_costs = SkuCost::query()
        .filter(SkuCost::user_id.eq(user.id))
        .get()
        .await?;
    let rows = SettlementRow::query()
        .filter(SettlementRow::user_id.eq(user.id))
        .get()
        .await?;

    let cod_heatmap = compute_cod_heatmap(&rows);
    let urgent_regions: Vec<String> = cod_heatmap
        .iter()
        .filter(|r| r.tone == "urgent")
        .map(|r| r.province.clone())
        .collect();

    let mut by_sku: HashMap<String, Vec<&SettlementRow>> = HashMap::new();
    for row in &rows {
        by_sku.entry(row.sku_code.clone()).or_default().push(row);
    }

    let mut skus = Vec::new();
    let mut bleeding_count = 0usize;
    let mut thin_count = 0usize;
    let mut potential_monthly_recovery_idr = 0i64;

    for cost in sku_costs {
        let orders = by_sku.get(&cost.sku_code).cloned().unwrap_or_default();
        let units_sold: i64 = orders
            .iter()
            .filter(|o| o.order_status == "completed")
            .map(|o| i64::from(o.quantity.max(1)))
            .sum::<i64>()
            .max(1);
        let gross_idr: i64 = orders
            .iter()
            .filter(|o| o.order_status != "canceled")
            .map(|o| o.gross_amount_idr)
            .sum();
        let total_payout: i64 = orders.iter().map(|o| o.actual_payout_idr).sum();
        let total_fees: i64 = orders
            .iter()
            .map(|o| o.admin_fee_idr + o.service_fee_idr + o.affiliate_fee_idr + o.ad_cost_idr)
            .sum();
        let total_cod_loss: i64 = orders
            .iter()
            .filter(|o| o.order_status == "returned_cod")
            .map(|o| o.cod_return_fee_idr + cost.packaging_cost_idr)
            .sum();
        let total_hpp = units_sold * (cost.hpp_idr + cost.packaging_cost_idr);
        let net_profit_total_idr = total_payout - total_hpp - orders.iter().map(|o| o.ad_cost_idr).sum::<i64>();
        let net_profit_per_unit_idr = net_profit_total_idr / units_sold;
        let net_margin_pct = if gross_idr > 0 {
            ((net_profit_total_idr as f64 / gross_idr as f64) * 1000.0).round() / 10.0
        } else {
            0.0
        };

        let classification = if net_margin_pct < 0.0 {
            bleeding_count += 1;
            "bleeding".into()
        } else if net_margin_pct <= 8.0 {
            thin_count += 1;
            "thin".into()
        } else {
            "healthy".into()
        };

        let channel_fee_per_unit_idr = total_fees / units_sold;
        let cod_reserve_per_unit_idr = total_cod_loss / units_sold;

        let target_ratio = f64::from(cost.target_margin_bps) / 10_000.0;
        let fee_ratio = if gross_idr > 0 {
            (total_fees as f64 / gross_idr as f64).clamp(0.05, 0.45)
        } else {
            0.18
        };
        let unit_base = (cost.hpp_idr + cost.packaging_cost_idr + (cod_reserve_per_unit_idr / 2)) as f64;
        let divisor = (1.0 - fee_ratio - target_ratio).max(0.25);
        let raw_recommended = ((unit_base / divisor) / 1000.0).ceil() as i64 * 1000;
        let recommended_price_idr = if classification == "healthy" {
            cost.current_price_idr
        } else {
            raw_recommended.max(cost.current_price_idr + 5_000)
        };

        let projected_unit_profit =
            (recommended_price_idr as f64 * (1.0 - fee_ratio)) as i64 - cost.hpp_idr - cost.packaging_cost_idr;
        let projected_margin_after_pct = if recommended_price_idr > 0 {
            ((projected_unit_profit as f64 / recommended_price_idr as f64) * 1000.0).round() / 10.0
        } else {
            0.0
        };

        if classification != "healthy" {
            potential_monthly_recovery_idr += (projected_unit_profit - net_profit_per_unit_idr).max(0) * units_sold;
        }

        skus.push(SkuUnitEconomics {
            sku_id: cost.id,
            sku_code: cost.sku_code,
            sku_name: cost.sku_name,
            category: cost.category,
            units_sold,
            gross_idr,
            actual_payout_idr: total_payout,
            hpp_per_unit_idr: cost.hpp_idr + cost.packaging_cost_idr,
            channel_fee_per_unit_idr,
            cod_reserve_per_unit_idr,
            net_profit_total_idr,
            net_profit_per_unit_idr,
            net_margin_pct,
            current_price_idr: cost.current_price_idr,
            recommended_price_idr,
            projected_margin_after_pct,
            classification,
            pause_cod_regions: urgent_regions.clone(),
        });
    }

    skus.sort_by(|a, b| a.net_margin_pct.total_cmp(&b.net_margin_pct));

    Ok(BleedingSkuReport {
        total_skus: skus.len(),
        bleeding_count,
        thin_count,
        potential_monthly_recovery_idr,
        skus,
    })
}

pub fn compute_cod_heatmap(rows: &[SettlementRow]) -> Vec<CodRegionStat> {
    let mut grouped: HashMap<String, (usize, usize, i64)> = HashMap::new();
    for row in rows {
        if row.payment_method != "cod" {
            continue;
        }
        let entry = grouped.entry(row.shipping_region.clone()).or_insert((0, 0, 0));
        entry.0 += 1;
        if row.order_status == "returned_cod" {
            entry.1 += 1;
            entry.2 += row.cod_return_fee_idr;
        }
    }

    let mut stats: Vec<CodRegionStat> = grouped
        .into_iter()
        .map(|(province, (total, returned, loss_idr))| {
            let rate = if total > 0 {
                ((returned as f64 / total as f64) * 1000.0).round() / 10.0
            } else {
                0.0
            };
            let (tone, recommendation) = if rate >= 9.0 {
                ("urgent", "Rekomendasi: Batasi COD > Rp 250rb / verifikasi WA")
            } else if rate >= 6.0 {
                ("warning", "Pantau ongkir retur ekspedisi & konfirmasi alamat")
            } else {
                ("healthy", "COD aman beroperasi penuh")
            };
            CodRegionStat {
                province,
                total_cod_orders: total,
                returned_orders: returned,
                rts_rate_pct: rate,
                loss_idr,
                tone: tone.into(),
                recommendation: recommendation.into(),
            }
        })
        .collect();

    stats.sort_by(|a, b| b.rts_rate_pct.total_cmp(&a.rts_rate_pct));
    stats
}

pub fn detect_tariff_drift(rows: &[SettlementRow]) -> Vec<TariffDriftAlert> {
    let mut agg: HashMap<(String, String), (i64, i64, usize)> = HashMap::new();
    for row in rows {
        if row.order_status != "completed" || row.gross_amount_idr <= 0 {
            continue;
        }
        let key = (row.platform.clone(), row.period_month.clone());
        let entry = agg.entry(key).or_insert((0, 0, 0));
        entry.0 += row.gross_amount_idr;
        entry.1 += row.admin_fee_idr + row.service_fee_idr;
        entry.2 += 1;
    }

    let mut alerts = Vec::new();
    for platform in ["shopee", "tiktok", "tokopedia"] {
        let prev = agg.get(&(platform.to_string(), "2026-11".to_string()));
        let curr = agg.get(&(platform.to_string(), "2026-12".to_string()));
        let (Some(&(prev_gross, prev_fees, _)), Some(&(curr_gross, curr_fees, _))) = (prev, curr) else {
            continue;
        };
        if prev_gross == 0 || curr_gross == 0 {
            continue;
        }
        let prev_bps = ((prev_fees as f64 / prev_gross as f64) * 10_000.0).round() as i32;
        let curr_bps = ((curr_fees as f64 / curr_gross as f64) * 10_000.0).round() as i32;
        let diff_bps = curr_bps - prev_bps;

        if diff_bps >= 50 {
            let platform_name = match platform {
                "shopee" => "Shopee",
                "tiktok" => "TikTok Shop",
                "tokopedia" => "Tokopedia",
                _ => platform,
            };
            let affected_skus = rows
                .iter()
                .filter(|r| r.platform == platform && r.period_month == "2026-12")
                .map(|r| r.sku_code.as_str())
                .collect::<std::collections::HashSet<_>>()
                .len();
            alerts.push(TariffDriftAlert {
                platform: platform.into(),
                prev_period: "2026-11".into(),
                curr_period: "2026-12".into(),
                prev_fee_bps: prev_bps,
                curr_fee_bps: curr_bps,
                diff_bps,
                affected_skus,
                message: format!(
                    "Perubahan Tarif Terdeteksi: Biaya layanan {platform_name} naik +{:.1}% ({:.1}% -> {:.1}%) efektif Des 2026",
                    f64::from(diff_bps) / 100.0,
                    f64::from(prev_bps) / 100.0,
                    f64::from(curr_bps) / 100.0,
                ),
            });
        }
    }

    alerts
}
