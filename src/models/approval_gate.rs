use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct ApprovalGate {
    pub id: u64,
    pub user_id: u64,
    pub agent_run_id: u64,
    pub gate_code: String,
    pub title: String,
    #[default]
    pub risk_tier: String,
    #[default]
    pub status: String,
    #[default]
    pub impact_idr: i64,
    pub sla_deadline_at: Option<Timestamp>,
    pub before_json: String,
    pub proposed_json: String,
    pub edited_json: Option<String>,
    pub decision_note: Option<String>,
    pub approver_id: Option<i64>,
    pub approver_name: Option<String>,
    #[serde(skip)]
    pub approval_token_hash: Option<String>,
    pub idempotency_key: Option<String>,
    pub decided_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
