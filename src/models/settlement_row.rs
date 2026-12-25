use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct SettlementRow {
    pub id: u64,
    pub user_id: u64,
    pub store_id: u64,
    pub platform: String,
    pub order_code: String,
    pub sku_code: String,
    #[default]
    pub quantity: i32,
    pub order_status: String,
    pub payment_method: String,
    pub shipping_region: String,
    pub period_month: String,
    pub gross_amount_idr: i64,
    #[default]
    pub seller_voucher_idr: i64,
    #[default]
    pub platform_voucher_idr: i64,
    #[default]
    pub admin_fee_idr: i64,
    #[default]
    pub service_fee_idr: i64,
    #[default]
    pub affiliate_fee_idr: i64,
    #[default]
    pub ad_cost_idr: i64,
    #[default]
    pub cod_return_fee_idr: i64,
    #[default]
    pub pph22_withheld_idr: i64,
    pub actual_payout_idr: i64,
    #[default]
    pub expected_payout_idr: i64,
    #[default]
    pub discrepancy_idr: i64,
    pub discrepancy_reason: Option<String>,
    pub sla_deadline_at: Option<Timestamp>,
    pub settled_at: Timestamp,
    pub import_batch_hash: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
