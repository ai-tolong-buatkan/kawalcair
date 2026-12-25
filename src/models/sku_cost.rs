use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct SkuCost {
    pub id: u64,
    pub user_id: u64,
    pub sku_code: String,
    pub sku_name: String,
    pub category: String,
    pub current_price_idr: i64,
    pub hpp_idr: i64,
    #[default]
    pub packaging_cost_idr: i64,
    #[default]
    pub target_margin_bps: i32,
    pub cod_paused_regions_json: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
