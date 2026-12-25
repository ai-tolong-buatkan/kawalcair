use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct AuditLog {
    pub id: u64,
    pub user_id: u64,
    pub actor_type: String,
    pub actor_name: String,
    pub category: String,
    pub action: String,
    pub entity_ref: String,
    pub payload_json: String,
    pub payload_sha256: String,
    pub status: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
