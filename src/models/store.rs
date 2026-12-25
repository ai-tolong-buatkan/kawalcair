use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Store {
    pub id: u64,
    pub user_id: u64,
    pub name: String,
    pub platform: String,
    pub shop_code: String,
    #[default]
    pub contract_fee_bps: i32,
    #[default]
    pub active: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
