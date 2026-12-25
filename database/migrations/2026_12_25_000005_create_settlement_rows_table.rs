use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("settlement_rows", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.foreign_id("store_id").constrained().cascade_on_delete();
            table.string("platform").length(32);
            table.string("order_code").length(80);
            table.string("sku_code").length(80);
            table.integer("quantity").default(1);
            table.string("order_status").length(32);
            table.string("payment_method").length(24);
            table.string("shipping_region").length(64);
            table.string("period_month").length(16);
            table.big_integer("gross_amount_idr");
            table.big_integer("seller_voucher_idr").default(0);
            table.big_integer("platform_voucher_idr").default(0);
            table.big_integer("admin_fee_idr").default(0);
            table.big_integer("service_fee_idr").default(0);
            table.big_integer("affiliate_fee_idr").default(0);
            table.big_integer("ad_cost_idr").default(0);
            table.big_integer("cod_return_fee_idr").default(0);
            table.big_integer("pph22_withheld_idr").default(0);
            table.big_integer("actual_payout_idr");
            table.big_integer("expected_payout_idr").default(0);
            table.big_integer("discrepancy_idr").default(0);
            table.string("discrepancy_reason").length(160).nullable();
            table.timestamp("sla_deadline_at").nullable();
            table.timestamp("settled_at");
            table.string("import_batch_hash").length(64).nullable();
            table.timestamps();

            table.unique(["store_id", "order_code"]);
            table.index(["user_id", "period_month"]);
            table.index(["user_id", "shipping_region"]);
        })
        .await
}
