use laravel::model::model;
use laravel::time::Timestamp;

#[model(table = "evidence_vault")]
pub struct EvidenceItem {
    pub id: u64,
    pub user_id: u64,
    pub order_code: String,
    pub platform: String,
    #[default]
    pub weight_grams: i32,
    pub description: String,
    pub file_path: String,
    pub mime_type: String,
    pub sha256_hash: String,
    pub uploaded_by: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
