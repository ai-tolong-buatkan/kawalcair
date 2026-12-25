use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct TaxBupotRow {
    pub id: u64,
    pub user_id: u64,
    pub store_id: u64,
    pub platform: String,
    pub period_month: String,
    pub bupot_number: String,
    pub order_code: String,
    pub reported_dpp_idr: i64,
    pub valid_dpp_idr: i64,
    pub pph22_reported_idr: i64,
    pub pph22_expected_idr: i64,
    pub pph22_diff_idr: i64,
    pub issue_note: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
