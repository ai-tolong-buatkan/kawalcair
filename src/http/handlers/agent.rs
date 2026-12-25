use laravel::auth::Authenticated;
use laravel::http::Streamed;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde_json::json;

use crate::actions::agent_orchestrator;
use crate::config::services::KawalCairIntegrations;
use crate::models::{AgentRun, AgentStep, User};
use crate::services::crypto::short_hash;

#[laravel::input]
#[validate(authenticated)]
pub struct RunAgentInput {
    #[validate(required, min_length(5), max_length(1000))]
    pub goal: String,
    #[serde(default = "default_true")]
    pub lock_ledger_only: bool,
}

fn default_true() -> bool {
    true
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let app_cfg = laravel::config();
    let cfg = app_cfg.section::<KawalCairIntegrations>();
    let latest_run = AgentRun::query()
        .filter(AgentRun::user_id.eq(user.id))
        .order_by(AgentRun::id.desc())
        .first()
        .await?;

    let (run_prop, steps_prop) = if let Some(run) = latest_run {
        let steps = AgentStep::query()
            .filter(AgentStep::agent_run_id.eq(run.id))
            .order_by(AgentStep::step_order.asc())
            .get()
            .await?;
        let step_items: Vec<_> = steps
            .iter()
            .map(|s| {
                json!({
                    "id": s.id,
                    "step_order": s.step_order,
                    "tool_name": s.tool_name,
                    "status": s.status,
                    "summary": s.summary,
                    "latency_ms": s.latency_ms,
                    "time": s.created_at.to_string().chars().skip(11).take(8).collect::<String>(),
                })
            })
            .collect();
        let run_json = json!({
            "id": run.id,
            "run_code": run.run_code,
            "goal_prompt": run.goal_prompt,
            "engine_mode": run.engine_mode,
            "status": run.status,
            "orders_audited": run.orders_audited,
            "summary_json": run.summary_json,
            "trace_sha256": run.trace_sha256,
            "short_hash": short_hash(&run.trace_sha256),
        });
        (Some(run_json), step_items)
    } else {
        (None, Vec::new())
    };

    Ok(inertia::render(
        "Agent/Index",
        props! {
            latestRun => run_prop,
            steps => steps_prop,
            aiEngineMode => cfg.engine_mode(),
            canRunAgent => user.can_run_agent(),
        },
    ))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<RunAgentInput>,
) -> laravel::Result<Redirect> {
    if !user.can_run_agent() {
        return Err(laravel::abort_with(
            403,
            "Hanya Owner atau Admin Keuangan yang dapat menjalankan orkestrasi Agen AI.",
        ));
    }

    let run = agent_orchestrator::execute_audit_run(&user, &input.goal, input.lock_ledger_only).await?;
    inertia::flash(
        "toast",
        format!(
            "Audit agen {} selesai ({} order). Eksekusi dijeda di 3 Gerbang HITL.",
            run.run_code, run.orders_audited
        ),
    )?;
    Ok(Redirect::back())
}

pub async fn stream(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<u64>,
) -> laravel::Result<Streamed> {
    let run = AgentRun::query()
        .filter(AgentRun::id.eq(id) & AgentRun::user_id.eq(user.id))
        .first_or_fail()
        .await?;
    let steps = AgentStep::query()
        .filter(AgentStep::agent_run_id.eq(run.id))
        .order_by(AgentStep::step_order.asc())
        .get()
        .await?;

    Ok(Streamed::channel(async move |sender| {
        for step in steps {
            let payload = json!({
                "event": "step",
                "step_order": step.step_order,
                "tool_name": step.tool_name,
                "status": step.status,
                "summary": step.summary,
                "latency_ms": step.latency_ms,
            });
            sender.send(format!("data: {payload}\n\n")).await?;
        }
        sender
            .send(format!(
                "data: {}\n\n",
                json!({ "event": "done", "status": run.status, "trace_sha256": run.trace_sha256 })
            ))
            .await?;
        Ok(())
    })
    .content_type("text/event-stream"))
}
