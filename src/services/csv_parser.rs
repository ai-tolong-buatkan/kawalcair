use std::collections::HashMap;

use serde::Serialize;

use crate::models::{TaxBupotRow, User};

#[derive(Debug, Clone, Serialize)]
pub struct SchemaMappingItem {
    pub source: String,
    pub target: String,
    pub accuracy: String,
}

#[derive(Debug, Clone)]
pub struct NormalizedRow {
    pub platform: String,
    pub order_code: String,
    pub sku_code: String,
    pub quantity: i32,
    pub order_status: String,
    pub payment_method: String,
    pub shipping_region: String,
    pub period_month: String,
    pub gross_amount_idr: i64,
    pub seller_voucher_idr: i64,
    pub platform_voucher_idr: i64,
    pub admin_fee_idr: i64,
    pub service_fee_idr: i64,
    pub affiliate_fee_idr: i64,
    pub ad_cost_idr: i64,
    pub cod_return_fee_idr: i64,
    pub pph22_withheld_idr: i64,
    pub actual_payout_idr: i64,
}

#[derive(Debug, Clone)]
pub struct ParsedSettlementCsv {
    pub detected_platform: String,
    pub mappings: Vec<SchemaMappingItem>,
    pub rows: Vec<NormalizedRow>,
    pub skipped_rows: usize,
    pub errors: Vec<String>,
}

pub fn parse_settlement_csv(raw: &str, hint_platform: Option<&str>) -> ParsedSettlementCsv {
    let content = raw.strip_prefix('\u{feff}').unwrap_or(raw);
    let delimiter = detect_delimiter(content);
    let records = parse_rfc4180(content, delimiter);

    if records.is_empty() {
        return ParsedSettlementCsv {
            detected_platform: hint_platform.unwrap_or("shopee").to_string(),
            mappings: Vec::new(),
            rows: Vec::new(),
            skipped_rows: 0,
            errors: vec!["Berkas CSV kosong atau tidak memiliki baris header.".into()],
        };
    }

    let headers: Vec<String> = records[0].iter().map(|h| normalize_header(h)).collect();
    let header_index: HashMap<String, usize> = headers
        .iter()
        .enumerate()
        .map(|(idx, name)| (name.clone(), idx))
        .collect();

    let detected_platform = detect_platform(&headers, hint_platform);
    let mut mappings = Vec::new();

    let col_order = find_col(
        &header_index,
        &records[0],
        &["order_sn", "order_id", "order_code", "no_pesanan", "invoice", "nomor_invoice"],
        "order_code",
        &mut mappings,
    );
    let col_sku = find_col(
        &header_index,
        &records[0],
        &["sku_code", "sku", "seller_sku", "kode_sku", "produk"],
        "sku_code",
        &mut mappings,
    );
    let col_qty = find_col(
        &header_index,
        &records[0],
        &["quantity", "qty", "jumlah"],
        "quantity",
        &mut mappings,
    );
    let col_status = find_col(
        &header_index,
        &records[0],
        &["order_status", "status", "status_pesanan"],
        "order_status",
        &mut mappings,
    );
    let col_payment = find_col(
        &header_index,
        &records[0],
        &["payment_method", "metode_pembayaran", "cod"],
        "payment_method",
        &mut mappings,
    );
    let col_region = find_col(
        &header_index,
        &records[0],
        &["shipping_region", "region", "provinsi", "province", "kota"],
        "shipping_region",
        &mut mappings,
    );
    let col_period = find_col(
        &header_index,
        &records[0],
        &["period_month", "periode", "bulan"],
        "period_month",
        &mut mappings,
    );
    let col_gross = find_col(
        &header_index,
        &records[0],
        &[
            "gross_amount_idr",
            "gross_amount",
            "harga_bruto",
            "total_penjualan",
            "subtotal",
            "order_amount",
        ],
        "gross_amount_idr",
        &mut mappings,
    );
    let col_seller_voucher = find_col(
        &header_index,
        &records[0],
        &[
            "seller_voucher_idr",
            "seller_voucher",
            "voucher_toko",
            "seller_discount",
            "diskon_penjual",
        ],
        "seller_voucher_idr",
        &mut mappings,
    );
    let col_platform_voucher = find_col(
        &header_index,
        &records[0],
        &[
            "platform_voucher_idr",
            "platform_voucher",
            "voucher_platform",
            "platform_subsidy",
            "subsidi_ongkir_idr",
        ],
        "platform_voucher_idr",
        &mut mappings,
    );
    let col_admin = find_col(
        &header_index,
        &records[0],
        &[
            "admin_fee_idr",
            "admin_fee",
            "biaya_admin",
            "commission_fee",
            "platform_fee_idr",
        ],
        "admin_fee_idr",
        &mut mappings,
    );
    let col_service = find_col(
        &header_index,
        &records[0],
        &[
            "service_fee_idr",
            "service_fee",
            "biaya_layanan",
            "service_&_admin_fee",
        ],
        "service_fee_idr",
        &mut mappings,
    );
    let col_affiliate = find_col(
        &header_index,
        &records[0],
        &["affiliate_fee_idr", "affiliate_fee", "komisi_afiliasi"],
        "affiliate_fee_idr",
        &mut mappings,
    );
    let col_ad = find_col(
        &header_index,
        &records[0],
        &["ad_cost_idr", "ad_cost", "biaya_iklan"],
        "ad_cost_idr",
        &mut mappings,
    );
    let col_cod_fee = find_col(
        &header_index,
        &records[0],
        &[
            "cod_return_fee_idr",
            "cod_return_fee",
            "ongkir_retur",
            "return_shipping_fee",
        ],
        "cod_return_fee_idr",
        &mut mappings,
    );
    let col_pph22 = find_col(
        &header_index,
        &records[0],
        &[
            "pph22_withheld_idr",
            "pph22_withheld",
            "pph22",
            "pph_22",
            "pajak_pph22",
        ],
        "pph22_withheld_idr",
        &mut mappings,
    );
    let col_payout = find_col(
        &header_index,
        &records[0],
        &[
            "actual_payout_idr",
            "net_payout_idr",
            "total_settlement_idr",
            "total_settlement_amount",
            "dana_cair",
            "payout",
            "settlement",
        ],
        "actual_payout_idr",
        &mut mappings,
    );

    let mut rows = Vec::new();
    let mut skipped_rows = 0usize;
    let mut errors = Vec::new();

    for (line_idx, record) in records.iter().enumerate().skip(1) {
        if record.iter().all(|c| c.trim().is_empty()) {
            continue;
        }
        let Some(order_code) = col_order
            .and_then(|i| record.get(i))
            .map(|s| s.trim().to_string())
            .filter(|s| !s.is_empty())
        else {
            skipped_rows += 1;
            if errors.len() < 10 {
                errors.push(format!("Baris {} dilewati: kolom order_code kosong.", line_idx + 1));
            }
            continue;
        };

        let gross = get_i64(record, col_gross);
        let seller_voucher = get_i64(record, col_seller_voucher).abs();
        let platform_voucher = get_i64(record, col_platform_voucher).abs();
        let admin_fee = get_i64(record, col_admin).abs();
        let service_fee = get_i64(record, col_service).abs();
        let affiliate_fee = get_i64(record, col_affiliate).abs();
        let ad_cost = get_i64(record, col_ad).abs();
        let cod_return_fee = get_i64(record, col_cod_fee).abs();
        let pph22 = get_i64(record, col_pph22).abs();
        let actual_payout = if col_payout.is_some() {
            get_i64(record, col_payout)
        } else {
            gross - seller_voucher - admin_fee - service_fee - affiliate_fee - cod_return_fee - pph22
        };

        let raw_status = get_str(record, col_status).to_lowercase();
        let order_status = if raw_status.contains("lost") || raw_status.contains("hilang") {
            "lost_parcel"
        } else if raw_status.contains("cancel") || raw_status.contains("batal") {
            "canceled"
        } else if raw_status.contains("return") || raw_status.contains("retur") || raw_status.contains("rts") {
            "returned_cod"
        } else {
            "completed"
        };

        let raw_payment = get_str(record, col_payment).to_lowercase();
        let payment_method = if raw_payment.contains("cod") || order_status == "returned_cod" {
            "cod"
        } else {
            "non_cod"
        };

        let sku_code = {
            let v = get_str(record, col_sku);
            if v.is_empty() {
                "Kamis-Batik-M".to_string()
            } else {
                v
            }
        };

        let shipping_region = {
            let v = get_str(record, col_region);
            if v.is_empty() {
                "Jawa Barat".to_string()
            } else {
                v
            }
        };

        let period_month = {
            let v = get_str(record, col_period);
            if v.len() >= 7 {
                v[..7].to_string()
            } else {
                "2026-12".to_string()
            }
        };

        let quantity = get_i64(record, col_qty).max(1) as i32;

        rows.push(NormalizedRow {
            platform: detected_platform.clone(),
            order_code,
            sku_code,
            quantity,
            order_status: order_status.to_string(),
            payment_method: payment_method.to_string(),
            shipping_region,
            period_month,
            gross_amount_idr: gross,
            seller_voucher_idr: seller_voucher,
            platform_voucher_idr: platform_voucher,
            admin_fee_idr: admin_fee,
            service_fee_idr: service_fee,
            affiliate_fee_idr: affiliate_fee,
            ad_cost_idr: ad_cost,
            cod_return_fee_idr: cod_return_fee,
            pph22_withheld_idr: pph22,
            actual_payout_idr: actual_payout,
        });
    }

    ParsedSettlementCsv {
        detected_platform,
        mappings,
        rows,
        skipped_rows,
        errors,
    }
}

pub fn build_coretax_csv(rows: &[TaxBupotRow], user: &User) -> String {
    let mut out = String::from("\u{feff}");
    out.push_str("NPWP_16,Nama_Entitas,Status_Pajak,No_Bukti_Potong,Platform,Periode,No_Order,DPP_Dilaporkan_Platform,DPP_Valid_PMK37,PPh22_Dipotong_0.5%,PPh22_Seharusnya_0.5%,Selisih_Lebih_Potong,Catatan_Rekonsiliasi\r\n");

    for row in rows {
        let fields = [
            csv_escape(&user.npwp16),
            csv_escape(&user.entity_name),
            csv_escape(&user.tax_status),
            csv_escape(&row.bupot_number),
            csv_escape(&row.platform),
            csv_escape(&row.period_month),
            csv_escape(&row.order_code),
            row.reported_dpp_idr.to_string(),
            row.valid_dpp_idr.to_string(),
            row.pph22_reported_idr.to_string(),
            row.pph22_expected_idr.to_string(),
            row.pph22_diff_idr.to_string(),
            csv_escape(row.issue_note.as_deref().unwrap_or("Sesuai")),
        ];
        out.push_str(&fields.join(","));
        out.push_str("\r\n");
    }

    out
}

fn csv_escape(value: &str) -> String {
    if value.contains(',') || value.contains('"') || value.contains('\n') || value.contains('\r') {
        format!("\"{}\"", value.replace('"', "\"\""))
    } else {
        value.to_string()
    }
}

fn detect_delimiter(content: &str) -> char {
    let first_line = content.lines().next().unwrap_or("");
    let commas = first_line.matches(',').count();
    let semis = first_line.matches(';').count();
    if semis > commas { ';' } else { ',' }
}

fn detect_platform(headers: &[String], hint: Option<&str>) -> String {
    if let Some(p) = hint.filter(|s| !s.trim().is_empty()) {
        return p.to_lowercase();
    }
    let joined = headers.join(" ");
    if joined.contains("tiktok") || joined.contains("settlement_amount") {
        "tiktok".into()
    } else if joined.contains("invoice") || joined.contains("dana_cair") {
        "tokopedia".into()
    } else {
        "shopee".into()
    }
}

fn normalize_header(raw: &str) -> String {
    raw.trim()
        .to_lowercase()
        .replace(['(', ')', '.', '-', '/'], "")
        .split_whitespace()
        .collect::<Vec<_>>()
        .join("_")
}

fn find_col(
    index: &HashMap<String, usize>,
    original_headers: &[String],
    candidates: &[&str],
    target: &str,
    mappings: &mut Vec<SchemaMappingItem>,
) -> Option<usize> {
    for candidate in candidates {
        let key = normalize_header(candidate);
        if let Some(&pos) = index.get(&key) {
            let source = original_headers.get(pos).cloned().unwrap_or_default();
            mappings.push(SchemaMappingItem {
                source: source.trim().to_string(),
                target: target.to_string(),
                accuracy: "100%".into(),
            });
            return Some(pos);
        }
    }
    None
}

fn get_str(record: &[String], col: Option<usize>) -> String {
    col.and_then(|i| record.get(i))
        .map(|s| s.trim().to_string())
        .unwrap_or_default()
}

fn get_i64(record: &[String], col: Option<usize>) -> i64 {
    let raw = get_str(record, col);
    if raw.is_empty() {
        return 0;
    }
    let cleaned: String = raw
        .replace("Rp", "")
        .replace("rp", "")
        .replace([' ', '_'], "")
        .chars()
        .collect();
    if let Ok(v) = cleaned.parse::<i64>() {
        return v;
    }
    let normalized = if cleaned.contains(',') && cleaned.contains('.') {
        cleaned.replace('.', "").replace(',', ".")
    } else if cleaned.contains('.') && cleaned.matches('.').count() > 1 {
        cleaned.replace('.', "")
    } else {
        cleaned.replace(',', "")
    };
    normalized
        .parse::<f64>()
        .map(|v| v.round() as i64)
        .unwrap_or(0)
}

fn parse_rfc4180(input: &str, delimiter: char) -> Vec<Vec<String>> {
    let mut records = Vec::new();
    let mut row = Vec::new();
    let mut field = String::new();
    let mut in_quotes = false;
    let mut chars = input.chars().peekable();

    while let Some(ch) = chars.next() {
        if in_quotes {
            if ch == '"' {
                if chars.peek() == Some(&'"') {
                    chars.next();
                    field.push('"');
                } else {
                    in_quotes = false;
                }
            } else {
                field.push(ch);
            }
        } else if ch == '"' && field.is_empty() {
            in_quotes = true;
        } else if ch == delimiter {
            row.push(std::mem::take(&mut field));
        } else if ch == '\r' {
            if chars.peek() == Some(&'\n') {
                chars.next();
            }
            row.push(std::mem::take(&mut field));
            records.push(std::mem::take(&mut row));
        } else if ch == '\n' {
            row.push(std::mem::take(&mut field));
            records.push(std::mem::take(&mut row));
        } else {
            field.push(ch);
        }
    }

    if !field.is_empty() || !row.is_empty() {
        row.push(field);
        records.push(row);
    }

    records
}
