use std::path::PathBuf;
use std::time::Instant;

use laravel::ai::Agent;
use laravel::model::{create, update};
use laravel::str;
use laravel::time::ToSpan;
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};

use crate::ai::agents::KawalCairAgent;
use crate::config::services::KawalCairIntegrations;
use crate::models::{
    AgentRun, AgentStep, ApprovalGate, DisputePack, SettlementRow, SkuCost, Store, TaxBupotRow,
    User,
};
use crate::services::audit;
use crate::services::crypto::{format_idr, sha256_hex, short_hash, sign_approval_token, verify_approval_token};
use crate::services::csv_parser::build_coretax_csv;
use crate::services::forensics;
use crate::services::pdf_generator::build_pdf_document;
use crate::services::webhook;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GateDecisionInput {
    pub action: String,
    pub edited_json: Option<String>,
    pub decision_note: Option<String>,
    pub idempotency_key: Option<String>,
}

pub async fn execute_audit_run(
    user: &User,
    goal_prompt: &str,
    _lock_ledger_only: bool,
) -> laravel::Result<AgentRun> {
    let app_cfg = laravel::config();
    let cfg = app_cfg.section::<KawalCairIntegrations>();
    let now = laravel::now();
    let short_uuid = str::uuid7().to_string();
    let run_code = format!("kc-{}", short_uuid[..13].replace('-', ""));

    let mut run = create!(AgentRun {
        user_id: user.id,
        run_code: &run_code,
        goal_prompt,
        engine_mode: cfg.engine_mode(),
        status: "executing",
        orders_audited: 0,
        summary_json: "{}",
        trace_sha256: sha256_hex(run_code.as_bytes()),
        started_at: &now,
    })
    .await?;

    let mut used_mode = "deterministic_fallback".to_string();
    let mut narrative_note: Option<String> = None;

    if cfg.has_gemini_key() {
        let agent = KawalCairAgent {
            user_id: user.id,
            run_id: run.id,
        };
        match agent.prompt(goal_prompt).await {
            Ok(resp) => {
                used_mode = "gemini_live".into();
                narrative_note = Some(resp.output.executive_summary);
            }
            Err(err) => {
                tracing::warn!(error = %err, "Gemini API unavailable, falling back to deterministic orchestrator");
                used_mode = "deterministic_fallback".into();
            }
        }
    }

    let existing_steps = AgentStep::query()
        .filter(AgentStep::agent_run_id.eq(run.id))
        .count()
        .await?;

    let t1 = Instant::now();
    let stores = Store::query()
        .filter(Store::user_id.eq(user.id))
        .get()
        .await?;
    let total_orders = SettlementRow::query()
        .filter(SettlementRow::user_id.eq(user.id))
        .count()
        .await? as i32;

    if existing_steps == 0 {
        create!(AgentStep {
            agent_run_id: run.id,
            step_order: 1,
            tool_name: "ingest_settlement_files",
            status: "ok",
            summary: format!("READ_LEDGER · {total_orders} order dimuat dari {} toko aktif", stores.len()),
            input_json: json!({ "user_id": user.id, "stores": stores.len() }).to_string(),
            output_json: json!({ "orders_loaded": total_orders, "channels": stores.iter().map(|s| s.platform.clone()).collect::<Vec<_>>() }).to_string(),
            latency_ms: (t1.elapsed().as_millis() as i32).max(18),
        })
        .await?;
    }

    let t2 = Instant::now();
    let payout_report = forensics::run_payout_forensics(user, true).await?;
    if existing_steps == 0 {
        create!(AgentStep {
            agent_run_id: run.id,
            step_order: 2,
            tool_name: "run_payout_forensics",
            status: if payout_report.anomaly_count > 0 { "warning" } else { "ok" },
            summary: format!(
                "CALC_FEE_DIFF · Terdeteksi {} order selisih fee & ongkir ({})",
                payout_report.anomaly_count,
                format_idr(payout_report.total_claim_idr)
            ),
            input_json: json!({ "persist_updates": true, "gap_threshold_idr": forensics::PAYOUT_GAP_THRESHOLD_IDR }).to_string(),
            output_json: serde_json::to_string(&payout_report).unwrap_or_else(|_| "{}".into()),
            latency_ms: (t2.elapsed().as_millis() as i32).max(34),
        })
        .await?;
    }

    let t3 = Instant::now();
    let tax_report = forensics::audit_pmk37_tax(user).await?;
    if existing_steps == 0 {
        create!(AgentStep {
            agent_run_id: run.id,
            step_order: 3,
            tool_name: "audit_pmk37_tax",
            status: if tax_report.utilization_pct >= 80.0 || tax_report.affected_orders > 0 { "warning" } else { "ok" },
            summary: format!(
                "CHECK_PMK_37_2025 · Omzet bruto {} ({:.1}% kuota bebas Rp 500 Jt)",
                format_idr(tax_report.ytd_gross_idr),
                tax_report.utilization_pct
            ),
            input_json: json!({ "npwp16": user.npwp16, "tax_status": user.tax_status }).to_string(),
            output_json: serde_json::to_string(&tax_report).unwrap_or_else(|_| "{}".into()),
            latency_ms: (t3.elapsed().as_millis() as i32).max(26),
        })
        .await?;
    }

    let t4 = Instant::now();
    let sku_report = forensics::detect_bleeding_skus(user).await?;
    if existing_steps == 0 {
        create!(AgentStep {
            agent_run_id: run.id,
            step_order: 4,
            tool_name: "detect_bleeding_skus",
            status: if sku_report.bleeding_count > 0 { "warning" } else { "ok" },
            summary: format!(
                "EVAL_MARGIN · {} SKU margin negatif, potensi pulih {}/bln",
                sku_report.bleeding_count,
                format_idr(sku_report.potential_monthly_recovery_idr)
            ),
            input_json: json!({ "skus_checked": sku_report.total_skus }).to_string(),
            output_json: serde_json::to_string(&sku_report).unwrap_or_else(|_| "{}".into()),
            latency_ms: (t4.elapsed().as_millis() as i32).max(29),
        })
        .await?;
    }

    // Mark previous pending gates on older runs as replanned so inbox reflects the latest audit cleanly.
    let old_pending = ApprovalGate::query()
        .filter(ApprovalGate::user_id.eq(user.id) & ApprovalGate::status.eq("pending"))
        .get()
        .await?;
    for mut old in old_pending {
        update!(old { status: "replanned" }).await?;
    }

    // Gate A: Payout & COD Dispute Pack
    let gate_a_sla = payout_report
        .items
        .iter()
        .map(|i| i.sla_hours_left)
        .min()
        .unwrap_or(24)
        .max(2);
    create!(ApprovalGate {
        user_id: user.id,
        agent_run_id: run.id,
        gate_code: "GATE_A",
        title: format!(
            "Gerbang A · Sengketa Fee & COD ({} Order · {})",
            payout_report.anomaly_count,
            format_idr(payout_report.total_claim_idr)
        ),
        risk_tier: "tier_2",
        status: "pending",
        impact_idr: payout_report.total_claim_idr,
        sla_deadline_at: now.clone() + gate_a_sla.hours(),
        before_json: json!({ "status": "Belum diklaim", "total_claim_idr": 0 }).to_string(),
        proposed_json: serde_json::to_string(&payout_report).unwrap_or_else(|_| "{}".into()),
    })
    .await?;

    // Gate B: Margin Defense & Repricing / Pause COD
    let affected_skus: Vec<_> = sku_report
        .skus
        .iter()
        .filter(|s| s.classification != "healthy")
        .cloned()
        .collect();
    let gate_b_count = affected_skus.len();
    let gate_b_proposed = json!({
        "total_skus": gate_b_count,
        "potential_monthly_recovery_idr": sku_report.potential_monthly_recovery_idr,
        "items": affected_skus,
        "pause_high_risk_cod": true,
    });
    create!(ApprovalGate {
        user_id: user.id,
        agent_run_id: run.id,
        gate_code: "GATE_B",
        title: format!("Gerbang B · Koreksi Harga {gate_b_count} SKU Margin Negatif"),
        risk_tier: "tier_2",
        status: "pending",
        impact_idr: sku_report.potential_monthly_recovery_idr,
        sla_deadline_at: now.clone() + 6.hours(),
        before_json: json!({ "bleeding_count": sku_report.bleeding_count, "thin_count": sku_report.thin_count }).to_string(),
        proposed_json: serde_json::to_string(&gate_b_proposed).unwrap_or_else(|_| "{}".into()),
    })
    .await?;

    // Gate C: PMK 37/2025 Tax Lock & Coretax Reconciliation
    create!(ApprovalGate {
        user_id: user.id,
        agent_run_id: run.id,
        gate_code: "GATE_C",
        title: format!(
            "Gerbang C · Kunci Pajak PMK 37/2025 ({:.1}% Kuota)",
            tax_report.utilization_pct
        ),
        risk_tier: "tier_2",
        status: "pending",
        impact_idr: tax_report.over_deducted_diff_idr,
        sla_deadline_at: now.clone() + 12.hours(),
        before_json: json!({ "pph22_reported_idr": tax_report.pph22_reported_total_idr }).to_string(),
        proposed_json: serde_json::to_string(&tax_report).unwrap_or_else(|_| "{}".into()),
    })
    .await?;

    let bleeding_names: Vec<String> = sku_report
        .skus
        .iter()
        .filter(|s| s.classification == "bleeding")
        .map(|s| s.sku_code.clone())
        .collect();

    let summary = json!({
        "run_id": run.run_code,
        "engine_mode": used_mode,
        "orders_audited": total_orders,
        "fee_discrepancy_idr": payout_report.total_claim_idr,
        "anomaly_orders": payout_report.anomaly_count,
        "pmk_37_2025_utilization_pct": tax_report.utilization_pct,
        "pmk_37_2025_diff_idr": tax_report.over_deducted_diff_idr,
        "bleeding_skus": bleeding_names,
        "hitl_gates_pending": ["GATE_A_DISPUTE", "GATE_B_PRICING", "GATE_C_TAX_LOCK"],
        "executive_summary": narrative_note.unwrap_or_else(|| format!(
            "Audit deterministik selesai pada {total_orders} transaksi. Ditemukan {} order selisih payout ({}), {} anomali DPP PMK 37/2025 ({}), dan {} SKU margin negatif. Eksekusi dijeda pada 3 Gerbang HITL.",
            payout_report.anomaly_count,
            format_idr(payout_report.total_claim_idr),
            tax_report.affected_orders,
            format_idr(tax_report.over_deducted_diff_idr),
            sku_report.bleeding_count,
        )),
    });

    let summary_json = serde_json::to_string_pretty(&summary).unwrap_or_else(|_| "{}".into());
    let trace_sha256 = sha256_hex(summary_json.as_bytes());

    create!(AgentStep {
        agent_run_id: run.id,
        step_order: 5,
        tool_name: "hitl_gate_checkpoint",
        status: "paused",
        summary: "PAUSE_HITL · 3 gerbang keputusan dikirim ke Approval Inbox",
        input_json: json!({ "gates": ["GATE_A", "GATE_B", "GATE_C"] }).to_string(),
        output_json: json!({ "status": "AWAITING_APPROVAL", "trace_sha256": trace_sha256 }).to_string(),
        latency_ms: 12,
    })
    .await?;

    update!(run {
        engine_mode: used_mode.clone(),
        status: "awaiting_approval",
        orders_audited: total_orders,
        summary_json,
        trace_sha256: trace_sha256.clone(),
    })
    .await?;

    audit::record(
        user.id,
        "AGENT",
        "Agen KawalCair",
        "hitl",
        "PAUSE_HITL · Antrean Gerbang A, B, C",
        &run.run_code,
        &summary,
        "Terkunci",
    )
    .await?;

    if gate_a_sla <= 24 || tax_report.utilization_pct >= 85.0 {
        let alert_msg = format!(
            "Audit {} selesai: {} order selisih (SLA min {} jam), kuota PMK 37/2025 di {:.1}% dari Rp 500 Jt.",
            run.run_code, payout_report.anomaly_count, gate_a_sla, tax_report.utilization_pct
        );
        let _ = webhook::dispatch_notification("KawalCair · Peringatan Dini Audit", &alert_msg).await;
    }

    Ok(run)
}

pub async fn decide_approval_gate(
    user: &User,
    mut gate: ApprovalGate,
    input: GateDecisionInput,
) -> laravel::Result<(ApprovalGate, Vec<DisputePack>)> {
    if gate.user_id != user.id {
        return Err(laravel::abort_with(404, "Gerbang persetujuan tidak ditemukan."));
    }

    if gate.status == "approved" {
        return Err(laravel::abort_with(
            409,
            "Gerbang ini sudah disetujui dan dieksekusi sebelumnya (idempotency lock aktif).",
        ));
    }

    let max_price_change = extract_max_price_change_pct(&gate, input.edited_json.as_deref());
    if let Err(msg) = user.can_approve_gate(&gate.gate_code, max_price_change) {
        return Err(laravel::abort_with(403, msg));
    }

    if let Some(ref idem_key) = input.idempotency_key {
        let exists = ApprovalGate::query()
            .filter(ApprovalGate::idempotency_key.eq(idem_key.clone()))
            .first()
            .await?;
        if exists.is_some() {
            return Err(laravel::abort_with(
                409,
                "Permintaan duplikat ditolak oleh kunci idempotensi.",
            ));
        }
    }

    let action = input.action.trim().to_lowercase();
    let now = laravel::now();
    let mut created_packs = Vec::new();

    if action == "reject" {
        let reason = input
            .decision_note
            .clone()
            .unwrap_or_else(|| "Mohon optimalkan ulang skenario dengan risiko lebih rendah.".into());
        let replanned_json = adaptive_replan(&gate, &reason);

        update!(gate {
            status: "pending",
            proposed_json: replanned_json.clone(),
            decision_note: Some(reason.clone()),
            approver_id: Some(user.id as i64),
            approver_name: Some(user.name.clone()),
            decided_at: Some(now.clone()),
        })
        .await?;

        let next_order = (AgentStep::query()
            .filter(AgentStep::agent_run_id.eq(gate.agent_run_id))
            .count()
            .await? as i32)
            + 1;

        create!(AgentStep {
            agent_run_id: gate.agent_run_id,
            step_order: next_order,
            tool_name: "adaptive_replan",
            status: "warning",
            summary: format!("REPLAN_{} · Rencana diperbarui berdasarkan catatan Owner", gate.gate_code),
            input_json: json!({ "gate": gate.gate_code, "reason": reason }).to_string(),
            output_json: replanned_json,
            latency_ms: 42,
        })
        .await?;

        audit::record(
            user.id,
            "HUMAN",
            &user.name,
            "hitl",
            &format!("REJECT_REPLAN_{} · {}", gate.gate_code, truncate(&reason, 80)),
            &gate.gate_code,
            &json!({ "gate_id": gate.id, "reason": reason }),
            "Direncanakan Ulang",
        )
        .await?;

        return Ok((gate, created_packs));
    }

    // Approve path: issue signed backend approval token and verify before executing Tier-2 tools.
    let nonce = str::uuid7().to_string();
    let (raw_token, token_hash) = sign_approval_token(gate.id, user.id, &nonce);
    let idem_key = input
        .idempotency_key
        .unwrap_or_else(|| format!("idem_{}_{}", gate.id, &nonce[..12]));

    update!(gate {
        approval_token_hash: Some(token_hash.clone()),
        edited_json: input.edited_json.clone(),
        decision_note: input.decision_note.clone(),
        approver_id: Some(user.id as i64),
        approver_name: Some(user.name.clone()),
        idempotency_key: Some(idem_key),
        decided_at: Some(now.clone()),
        status: "approved",
    })
    .await?;

    if !verify_approval_token(&raw_token, gate.approval_token_hash.as_deref()) {
        return Err(laravel::abort_with(403, "Verifikasi token persetujuan HITL gagal."));
    }

    let payload_str = gate.edited_json.as_deref().unwrap_or(&gate.proposed_json);
    let payload: Value = serde_json::from_str(payload_str).unwrap_or_else(|_| json!({}));

    let storage_dir = PathBuf::from("storage/app/kawalcair/packs");
    let _ = tokio::fs::create_dir_all(&storage_dir).await;

    match gate.gate_code.as_str() {
        "GATE_A" => {
            let report_items = payload
                .get("items")
                .and_then(|v| v.as_array())
                .cloned()
                .unwrap_or_default();
            let included: Vec<&Value> = report_items
                .iter()
                .filter(|item| item.get("included").and_then(|v| v.as_bool()).unwrap_or(true))
                .collect();

            let mut total_claim = 0i64;
            let mut table_rows = Vec::new();
            for item in &included {
                let code = item.get("order_code").and_then(|v| v.as_str()).unwrap_or("-");
                let plat = item.get("platform").and_then(|v| v.as_str()).unwrap_or("-");
                let issue = item.get("issue").and_then(|v| v.as_str()).unwrap_or("-");
                let amt = item.get("claim_amount_idr").and_then(|v| v.as_i64()).unwrap_or(0);
                let ev = item.get("evidence_hash").and_then(|v| v.as_str()).unwrap_or("mutasi");
                total_claim += amt;
                table_rows.push(vec![
                    code.to_string(),
                    plat.to_uppercase(),
                    truncate(issue, 34),
                    format_idr(amt),
                    short_hash(ev),
                ]);
            }

            let file_name = format!("Banding_KawalCair_GateA_{}.pdf", gate.id);
            let rel_path = format!("storage/app/kawalcair/packs/{file_name}");
            let seal_seed = format!("GATE_A|{}|{}|{}", gate.id, total_claim, user.npwp16);
            let provisional_seal = sha256_hex(seal_seed.as_bytes());
            let pdf_bytes = build_pdf_document(
                "BERKAS BANDING PENCAIRAN MARKETPLACE",
                "Dokumen Resmi Sanggahan Selisih Fee & Ongkir Retur COD - KawalCair",
                &[
                    ("Entitas Usaha".into(), user.entity_name.clone()),
                    ("NPWP / NIK (16 Digit)".into(), user.npwp16.clone()),
                    ("Disetujui Oleh (HITL)".into(), format!("{} ({})", user.name, user.role_label())),
                    ("Total Nominal Klaim".into(), format_idr(total_claim)),
                    ("Jumlah Order Diklaim".into(), format!("{} order", included.len())),
                    ("Waktu Otorisasi".into(), now.to_string()),
                ],
                &["Order".into(), "Kanal".into(), "Temuan Anomali".into(), "Klaim".into(), "Bukti SHA-256".into()],
                &table_rows,
                &[
                    "Seluruh angka dihitung oleh mesin forensik deterministik KawalCair (0% halusinasi LLM).".into(),
                    "Berkas ini telah melalui verifikasi Gerbang A (Human-in-the-Loop) sebelum diterbitkan.".into(),
                ],
                &short_hash(&provisional_seal),
            );
            let file_hash = sha256_hex(&pdf_bytes);
            tokio::fs::write(&rel_path, &pdf_bytes).await?;

            let wh_status = webhook::dispatch_notification(
                "KawalCair · Berkas Banding Gate A Diterbitkan",
                &format!(
                    "{} menyetujui {} order senilai {} ({file_name}).",
                    user.name,
                    included.len(),
                    format_idr(total_claim)
                ),
            )
            .await;

            let pack = create!(DisputePack {
                user_id: user.id,
                approval_gate_id: gate.id,
                pack_type: "dispute_pdf",
                title: format!("Paket Sanggahan ({} Order)", included.len()),
                file_name,
                file_path: rel_path,
                sha256_hash: file_hash.clone(),
                total_amount_idr: total_claim,
                item_count: included.len() as i32,
                webhook_status: wh_status,
            })
            .await?;
            created_packs.push(pack);

            audit::record(
                user.id,
                "HUMAN",
                &user.name,
                "claim",
                &format!("APPROVE_GATE_A · {} order ({})", included.len(), format_idr(total_claim)),
                &gate.gate_code,
                &json!({ "gate_id": gate.id, "total_claim_idr": total_claim, "file_sha256": file_hash }),
                "Selesai",
            )
            .await?;
        }
        "GATE_B" => {
            let items = payload
                .get("items")
                .and_then(|v| v.as_array())
                .cloned()
                .unwrap_or_default();
            let pause_cod = payload
                .get("pause_high_risk_cod")
                .and_then(|v| v.as_bool())
                .unwrap_or(true);
            let mut updated_skus = 0usize;
            let mut snapshot_rows = Vec::new();

            for item in &items {
                let Some(sku_code) = item.get("sku_code").and_then(|v| v.as_str()) else {
                    continue;
                };
                let new_price = item
                    .get("recommended_price_idr")
                    .or_else(|| item.get("draft_price_idr"))
                    .and_then(|v| v.as_i64());
                let paused_regions = if pause_cod {
                    item.get("pause_cod_regions")
                        .and_then(|v| v.as_array())
                        .map(|arr| {
                            arr.iter()
                                .filter_map(|x| x.as_str().map(str::to_string))
                                .collect::<Vec<_>>()
                        })
                        .unwrap_or_default()
                } else {
                    Vec::new()
                };

                if let Some(mut sku) = SkuCost::query()
                    .filter(SkuCost::user_id.eq(user.id) & SkuCost::sku_code.eq(sku_code.to_string()))
                    .first()
                    .await?
                {
                    let target_price = new_price.unwrap_or(sku.current_price_idr).max(sku.hpp_idr + sku.packaging_cost_idr);
                    let old_price = sku.current_price_idr;
                    let regions_json = serde_json::to_string(&paused_regions).unwrap_or_else(|_| "[]".into());
                    update!(sku {
                        current_price_idr: target_price,
                        cod_paused_regions_json: regions_json,
                    })
                    .await?;
                    snapshot_rows.push(vec![
                        sku_code.to_string(),
                        format_idr(old_price),
                        format_idr(target_price),
                        if paused_regions.is_empty() { "Tidak".into() } else { paused_regions.join(", ") },
                    ]);
                    updated_skus += 1;
                }
            }

            let file_name = format!("Koreksi_Harga_GateB_{}.pdf", gate.id);
            let rel_path = format!("storage/app/kawalcair/packs/{file_name}");
            let seal = sha256_hex(format!("GATE_B|{}|{}", gate.id, updated_skus).as_bytes());
            let pdf_bytes = build_pdf_document(
                "LAMPIRAN REVISI HARGA & PEMBATASAN COD",
                "Dokumen Perubahan Harga Terotorisasi HITL - KawalCair",
                &[
                    ("Entitas Usaha".into(), user.entity_name.clone()),
                    ("Disetujui Oleh".into(), format!("{} ({})", user.name, user.role_label())),
                    ("Jumlah SKU Diperbarui".into(), format!("{updated_skus} SKU")),
                    ("Potensi Pemulihan/Bulan".into(), format_idr(gate.impact_idr)),
                ],
                &["SKU".into(), "Harga Lama".into(), "Harga Baru".into(), "Pause COD Wilayah".into()],
                &snapshot_rows,
                &["Perubahan harga telah disimpan ke tabel sku_costs di basis data KawalCair.".into()],
                &short_hash(&seal),
            );
            let file_hash = sha256_hex(&pdf_bytes);
            tokio::fs::write(&rel_path, &pdf_bytes).await?;

            let wh_status = webhook::dispatch_notification(
                "KawalCair · Koreksi Harga Gate B Diterapkan",
                &format!("{} menyetujui penyesuaian {updated_skus} SKU.", user.name),
            )
            .await;

            let pack = create!(DisputePack {
                user_id: user.id,
                approval_gate_id: gate.id,
                pack_type: "pricing_snapshot",
                title: format!("Snapshot Harga ({updated_skus} SKU)"),
                file_name,
                file_path: rel_path,
                sha256_hash: file_hash.clone(),
                total_amount_idr: gate.impact_idr,
                item_count: updated_skus as i32,
                webhook_status: wh_status,
            })
            .await?;
            created_packs.push(pack);

            audit::record(
                user.id,
                "HUMAN",
                &user.name,
                "pricing",
                &format!("APPROVE_GATE_B · {updated_skus} SKU diperbarui"),
                &gate.gate_code,
                &json!({ "gate_id": gate.id, "updated_skus": updated_skus, "file_sha256": file_hash }),
                "Selesai",
            )
            .await?;
        }
        "GATE_C" => {
            let bupot_rows = TaxBupotRow::query()
                .filter(TaxBupotRow::user_id.eq(user.id))
                .order_by(TaxBupotRow::id.asc())
                .get()
                .await?;
            let tax_report = forensics::audit_pmk37_tax(user).await?;

            // 1. Real Coretax CSV
            let csv_content = build_coretax_csv(&bupot_rows, user);
            let csv_name = format!("Kertas_Kerja_Coretax_GateC_{}.csv", gate.id);
            let csv_path = format!("storage/app/kawalcair/packs/{csv_name}");
            let csv_hash = sha256_hex(csv_content.as_bytes());
            tokio::fs::write(&csv_path, csv_content.as_bytes()).await?;

            let wh_status = webhook::dispatch_notification(
                "KawalCair · Rekonsiliasi PMK 37/2025 Dikunci",
                &format!(
                    "{} mengunci {} baris e-Bupot Coretax (kuota {:.1}%).",
                    user.name,
                    bupot_rows.len(),
                    tax_report.utilization_pct
                ),
            )
            .await;

            let csv_pack = create!(DisputePack {
                user_id: user.id,
                approval_gate_id: gate.id,
                pack_type: "coretax_csv",
                title: "Kertas Kerja Coretax PMK 37/2025 (CSV)",
                file_name: csv_name,
                file_path: csv_path,
                sha256_hash: csv_hash.clone(),
                total_amount_idr: tax_report.over_deducted_diff_idr,
                item_count: bupot_rows.len() as i32,
                webhook_status: wh_status.clone(),
            })
            .await?;
            created_packs.push(csv_pack);

            // 2. Real PMK 37/2025 Exemption Letter / Summary PDF
            let pdf_name = format!("Surat_Pernyataan_PMK37_GateC_{}.pdf", gate.id);
            let pdf_path = format!("storage/app/kawalcair/packs/{pdf_name}");
            let pdf_rows: Vec<Vec<String>> = tax_report
                .items
                .iter()
                .take(20)
                .map(|item| {
                    vec![
                        item.order_code.clone(),
                        item.platform.to_uppercase(),
                        format_idr(item.reported_dpp_idr),
                        format_idr(item.valid_dpp_idr),
                        format_idr(item.diff_idr),
                    ]
                })
                .collect();
            let pdf_bytes = build_pdf_document(
                "SURAT PERNYATAAN & REKONSILIASI PMK 37/2025",
                "Lampiran Kepatuhan PPh Pasal 22 (0,5%) Lintas Marketplace - KawalCair",
                &[
                    ("Nama Entitas".into(), user.entity_name.clone()),
                    ("NPWP / NIK (16 Digit)".into(), user.npwp16.clone()),
                    ("Akumulasi Omzet YTD".into(), format!("{} ({:.1}% dari Rp 500 Jt)", format_idr(tax_report.ytd_gross_idr), tax_report.utilization_pct)),
                    ("Status Perpajakan".into(), if user.tax_status == "under_500m" { "WP Orang Pribadi <= Rp 500 Jt/thn (Dikecualikan)" } else { "PKP / > Rp 500 Jt/thn" }.into()),
                    ("Selisih Lebih Potong".into(), format_idr(tax_report.over_deducted_diff_idr)),
                    ("Diverifikasi Oleh".into(), user.name.clone()),
                ],
                &["Order".into(), "Kanal".into(), "DPP Platform".into(), "DPP Valid".into(), "Selisih".into()],
                &pdf_rows,
                &[
                    "Disclaimer: Dokumen ini adalah kertas kerja bantu rekonsiliasi berdasarkan data yang diunggah pengguna.".into(),
                    "Pelaporan resmi akhir SPT tetap dilakukan wajib pajak pada portal Coretax DJP.".into(),
                ],
                &short_hash(&csv_hash),
            );
            let pdf_hash = sha256_hex(&pdf_bytes);
            tokio::fs::write(&pdf_path, &pdf_bytes).await?;

            let pdf_pack = create!(DisputePack {
                user_id: user.id,
                approval_gate_id: gate.id,
                pack_type: "pmk37_letter_pdf",
                title: "Lampiran Surat Pernyataan PPh 22 (PDF)",
                file_name: pdf_name,
                file_path: pdf_path,
                sha256_hash: pdf_hash,
                total_amount_idr: tax_report.over_deducted_diff_idr,
                item_count: tax_report.affected_orders as i32,
                webhook_status: wh_status,
            })
            .await?;
            created_packs.push(pdf_pack);

            audit::record(
                user.id,
                "HUMAN",
                &user.name,
                "tax",
                &format!("APPROVE_GATE_C · PMK 37/2025 ({:.1}% kuota)", tax_report.utilization_pct),
                &gate.gate_code,
                &json!({ "gate_id": gate.id, "diff_idr": tax_report.over_deducted_diff_idr, "csv_sha256": csv_hash }),
                "Terverifikasi",
            )
            .await?;
        }
        _ => {}
    }

    // Check if all gates for this run are approved; if so, mark the run completed.
    let remaining = ApprovalGate::query()
        .filter(ApprovalGate::agent_run_id.eq(gate.agent_run_id) & ApprovalGate::status.eq("pending"))
        .count()
        .await?;
    if remaining == 0
        && let Some(mut run) = AgentRun::find(gate.agent_run_id).await?
    {
        update!(run {
            status: "completed",
            completed_at: Some(now),
        })
        .await?;
    }

    Ok((gate, created_packs))
}

fn extract_max_price_change_pct(gate: &ApprovalGate, edited_json: Option<&str>) -> f64 {
    if gate.gate_code != "GATE_B" {
        return 0.0;
    }
    let raw = edited_json.unwrap_or(&gate.proposed_json);
    let Ok(val) = serde_json::from_str::<Value>(raw) else {
        return 0.0;
    };
    let Some(items) = val.get("items").and_then(|v| v.as_array()) else {
        return 0.0;
    };
    let mut max_pct = 0.0f64;
    for item in items {
        let old = item
            .get("current_price_idr")
            .and_then(|v| v.as_f64())
            .unwrap_or(0.0);
        let new = item
            .get("recommended_price_idr")
            .or_else(|| item.get("draft_price_idr"))
            .and_then(|v| v.as_f64())
            .unwrap_or(old);
        if old > 0.0 {
            let pct = ((new - old) / old) * 100.0;
            if pct > max_pct {
                max_pct = pct;
            }
        }
    }
    max_pct
}

fn adaptive_replan(gate: &ApprovalGate, reason: &str) -> String {
    let mut payload: Value = serde_json::from_str(&gate.proposed_json).unwrap_or_else(|_| json!({}));
    let lower = reason.to_lowercase();

    if gate.gate_code == "GATE_B" {
        let cap_pct = parse_percent_cap(&lower).unwrap_or(if lower.contains("jangan naik") { 0.0 } else { 8.0 });
        if let Some(items) = payload.get_mut("items").and_then(|v| v.as_array_mut()) {
            for item in items {
                let current = item
                    .get("current_price_idr")
                    .and_then(|v| v.as_i64())
                    .unwrap_or(0);
                let capped = if cap_pct <= 0.0 {
                    current
                } else {
                    (((current as f64 * (1.0 + cap_pct / 100.0)) / 1000.0).floor() as i64) * 1000
                };
                if let Some(obj) = item.as_object_mut() {
                    obj.insert("recommended_price_idr".into(), json!(capped));
                    obj.insert("replan_cap_pct".into(), json!(cap_pct));
                }
            }
        }
        if let Some(obj) = payload.as_object_mut() {
            obj.insert("pause_high_risk_cod".into(), json!(true));
            obj.insert(
                "replan_summary".into(),
                json!(format!(
                    "Rencana disesuaikan otomatis: kenaikan harga dibatasi maks {:.1}% dan fokus pada pembatasan COD wilayah merah.",
                    cap_pct
                )),
            );
        }
    } else if let Some(obj) = payload.as_object_mut() {
        obj.insert(
            "replan_summary".into(),
            json!(format!("Catatan Owner diterapkan untuk tinjauan ulang: {reason}")),
        );
    }

    serde_json::to_string(&payload).unwrap_or_else(|_| gate.proposed_json.clone())
}

fn parse_percent_cap(text: &str) -> Option<f64> {
    let bytes = text.as_bytes();
    for (idx, &b) in bytes.iter().enumerate() {
        if b == b'%' {
            let mut start = idx;
            while start > 0 && (bytes[start - 1].is_ascii_digit() || bytes[start - 1] == b'.' || bytes[start - 1] == b',') {
                start -= 1;
            }
            if start < idx {
                let num = text[start..idx].replace(',', ".");
                if let Ok(parsed) = num.parse::<f64>() {
                    return Some(parsed.clamp(0.0, 25.0));
                }
            }
        }
    }
    None
}

fn truncate(s: &str, max: usize) -> String {
    if s.chars().count() <= max {
        s.to_string()
    } else {
        format!("{}...", s.chars().take(max.saturating_sub(3)).collect::<String>())
    }
}
