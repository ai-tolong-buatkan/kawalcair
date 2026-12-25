use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct AgentRun {
    pub id: u64,
    pub user_id: u64,
    pub run_code: String,
    pub goal_prompt: String,
    pub engine_mode: String,
    pub status: String,
    #[default]
    pub orders_audited: i32,
    pub summary_json: String,
    pub trace_sha256: String,
    pub started_at: Timestamp,
    pub completed_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[model]
pub struct AgentStep {
    pub id: u64,
    pub agent_run_id: u64,
    pub step_order: i32,
    pub tool_name: String,
    pub status: String,
    pub summary: String,
    pub input_json: String,
    pub output_json: String,
    #[default]
    pub latency_ms: i32,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
