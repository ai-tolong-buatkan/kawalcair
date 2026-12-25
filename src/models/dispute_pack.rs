use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct DisputePack {
    pub id: u64,
    pub user_id: u64,
    pub approval_gate_id: u64,
    pub pack_type: String,
    pub title: String,
    pub file_name: String,
    pub file_path: String,
    pub sha256_hash: String,
    #[default]
    pub total_amount_idr: i64,
    #[default]
    pub item_count: i32,
    #[default]
    pub webhook_status: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
