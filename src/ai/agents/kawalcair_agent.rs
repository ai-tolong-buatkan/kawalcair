use std::time::Instant;

use laravel::ai::{self, Agent, Model, Schema, Tools};
use laravel::model::create;
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};

use crate::models::{AgentStep, ApprovalGate, SettlementRow, Store, User};
use crate::services::crypto::verify_approval_token;
use crate::services::forensics;

#[derive(Debug, Clone, Serialize, Deserialize, Schema)]
pub struct AuditNarrativeOutput {
    /// Ringkasan eksekutif audit dalam bahasa Indonesia.
    pub executive_summary: String,
    /// Jumlah total transaksi yang diaudit dari ledger deterministik.
    pub orders_audited: i32,
    /// Rekomendasi prioritas tindakan manusia sebelum menyetujui Gerbang HITL.
    pub recommended_actions: Vec<String>,
    /// Penjelasan singkat kepatuhan PMK 37/2025.
    pub tax_note: String,
}

#[allow(clippy::too_many_arguments)]
async fn log_step(
    run_id: u64,
    step_order: i32,
    tool_name: &str,
    status: &str,
    summary: &str,
    input: &Value,
    output: &Value,
    elapsed_ms: i32,
) {
    let _ = create!(AgentStep {
        agent_run_id: run_id,
        step_order,
        tool_name,
        status,
        summary: summary.chars().take(250).collect::<String>(),
        input_json: serde_json::to_string(input).unwrap_or_else(|_| "{}".into()),
        output_json: serde_json::to_string(output).unwrap_or_else(|_| "{}".into()),
        latency_ms: elapsed_ms.max(1),
    })
    .await;
}

/// Tool 1 (Tier 0): Baca dan ringkas data mutasi settlement lintas toko di database.
#[ai::tool]
async fn ingest_settlement_files(agent: &KawalCairAgent) -> laravel::Result<Value> {
    let started = Instant::now();
    let stores = Store::query()
        .filter(Store::user_id.eq(agent.user_id))
        .get()
        .await?;
    let total_rows = SettlementRow::query()
        .filter(SettlementRow::user_id.eq(agent.user_id))
        .count()
        .await? as usize;

    let out = json!({
        "stores": stores.len(),
        "total_orders": total_rows,
        "channels": stores.iter().map(|s| s.platform.clone()).collect::<Vec<_>>(),
    });

    log_step(
        agent.run_id,
        1,
        "ingest_settlement_files",
        "ok",
        &format!("READ_LEDGER · {total_rows} order dimuat dari {} toko aktif", stores.len()),
        &json!({ "user_id": agent.user_id }),
        &out,
        started.elapsed().as_millis() as i32,
    )
    .await;

    Ok(out)
}

/// Tool 2 (Tier 0): Jalankan audit forensik payout & retur COD secara deterministik.
#[ai::tool]
async fn run_payout_forensics(agent: &KawalCairAgent) -> laravel::Result<Value> {
    let started = Instant::now();
    let user = User::find_or_fail(agent.user_id).await?;
    let report = forensics::run_payout_forensics(&user, true).await?;
    let out = serde_json::to_value(&report).unwrap_or_else(|_| json!({}));

    log_step(
        agent.run_id,
        2,
        "run_payout_forensics",
        if report.anomaly_count > 0 { "warning" } else { "ok" },
        &format!(
            "CALC_FEE_DIFF · {} order selisih fee/ongkir (Rp {})",
            report.anomaly_count, report.total_claim_idr
        ),
        &json!({ "persist_updates": true }),
        &out,
        started.elapsed().as_millis() as i32,
    )
    .await;

    Ok(out)
}

/// Tool 3 (Tier 0): Audit kepatuhan PPh Pasal 22 (PMK 37/2025) & radar ambang Rp 500 juta.
#[ai::tool]
async fn audit_pmk37_tax(agent: &KawalCairAgent) -> laravel::Result<Value> {
    let started = Instant::now();
    let user = User::find_or_fail(agent.user_id).await?;
    let report = forensics::audit_pmk37_tax(&user).await?;
    let out = serde_json::to_value(&report).unwrap_or_else(|_| json!({}));

    log_step(
        agent.run_id,
        3,
        "audit_pmk37_tax",
        if report.utilization_pct >= 80.0 || report.affected_orders > 0 {
            "warning"
        } else {
            "ok"
        },
        &format!(
            "CHECK_PMK_37_2025 · Omzet Rp {} ({:.1}% kuota bebas Rp 500 Jt)",
            report.ytd_gross_idr, report.utilization_pct
        ),
        &json!({ "npwp16": user.npwp16, "tax_status": user.tax_status }),
        &out,
        started.elapsed().as_millis() as i32,
    )
    .await;

    Ok(out)
}

/// Tool 4 (Tier 0): Hitung unit economics & deteksi SKU dengan margin negatif.
#[ai::tool]
async fn detect_bleeding_skus(agent: &KawalCairAgent) -> laravel::Result<Value> {
    let started = Instant::now();
    let user = User::find_or_fail(agent.user_id).await?;
    let report = forensics::detect_bleeding_skus(&user).await?;
    let out = serde_json::to_value(&report).unwrap_or_else(|_| json!({}));

    log_step(
        agent.run_id,
        4,
        "detect_bleeding_skus",
        if report.bleeding_count > 0 { "warning" } else { "ok" },
        &format!(
            "EVAL_MARGIN · {} SKU margin negatif, potensi pulih Rp {}/bln",
            report.bleeding_count, report.potential_monthly_recovery_idr
        ),
        &json!({ "user_id": agent.user_id }),
        &out,
        started.elapsed().as_millis() as i32,
    )
    .await;

    Ok(out)
}

/// Tool 5 (Tier 2 - Wajib HITL Gate A): Terbitkan berkas banding PDF & kirim notifikasi.
#[ai::tool(approve)]
async fn dispatch_dispute_pack(
    agent: &KawalCairAgent,
    /// ID gerbang persetujuan Gate A yang telah diotorisasi Owner.
    gate_id: u64,
    /// Token persetujuan kriptografis yang ditandatangani backend.
    approval_token: String,
) -> laravel::Result<Value> {
    let gate = ApprovalGate::query()
        .filter(ApprovalGate::id.eq(gate_id) & ApprovalGate::user_id.eq(agent.user_id))
        .first_or_fail()
        .await?;

    if !verify_approval_token(&approval_token, gate.approval_token_hash.as_deref()) {
        return Err(laravel::abort_with(
            403,
            "Token persetujuan HITL tidak valid. Tool dispatch_dispute_pack ditolak oleh backend.",
        ));
    }

    Ok(json!({
        "status": "authorized",
        "gate_id": gate.id,
        "gate_code": gate.gate_code,
    }))
}

/// Tool 6 (Tier 2 - Wajib HITL Gate B/C): Terapkan koreksi harga & kunci rekonsiliasi Coretax.
#[ai::tool(approve)]
async fn apply_margin_and_tax(
    agent: &KawalCairAgent,
    /// ID gerbang persetujuan Gate B atau Gate C.
    gate_id: u64,
    /// Token persetujuan kriptografis yang ditandatangani backend.
    approval_token: String,
) -> laravel::Result<Value> {
    let gate = ApprovalGate::query()
        .filter(ApprovalGate::id.eq(gate_id) & ApprovalGate::user_id.eq(agent.user_id))
        .first_or_fail()
        .await?;

    if !verify_approval_token(&approval_token, gate.approval_token_hash.as_deref()) {
        return Err(laravel::abort_with(
            403,
            "Token persetujuan HITL tidak valid. Tool apply_margin_and_tax ditolak oleh backend.",
        ));
    }

    Ok(json!({
        "status": "authorized",
        "gate_id": gate.id,
        "gate_code": gate.gate_code,
    }))
}

pub struct KawalCairAgent {
    pub user_id: u64,
    pub run_id: u64,
}

#[ai::agent(model = Model::Balanced, max_steps = 8)]
impl Agent for KawalCairAgent {
    type Output = AuditNarrativeOutput;

    fn instructions(&self) -> String {
        "Kamu adalah Agen Forensik Nusawache untuk UMKM seller multi-channel Indonesia. \
        Selalu panggil tool ingest_settlement_files, run_payout_forensics, audit_pmk37_tax, dan detect_bleeding_skus secara berurutan. \
        JANGAN PERNAH menghitung angka rupiah atau pajak sendiri — gunakan 100% angka dari keluaran tool deterministik. \
        Jangan memanggil tool tulis (dispatch_dispute_pack atau apply_margin_and_tax) karena eksekusi tersebut dijeda di 3 Gerbang Human-in-the-Loop (HITL). \
        Balas dalam Bahasa Indonesia yang ringkas, profesional, dan berbasis fakta tool."
            .into()
    }

    fn tools(&self) -> Tools<Self> {
        ai::tools![
            ingest_settlement_files,
            run_payout_forensics,
            audit_pmk37_tax,
            detect_bleeding_skus,
            dispatch_dispute_pack,
            apply_margin_and_tax,
        ]
    }
}
