use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("sku_costs", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.string("sku_code").length(80);
            table.string("sku_name").length(160);
            table.string("category").length(64);
            table.big_integer("current_price_idr");
            table.big_integer("hpp_idr");
            table.big_integer("packaging_cost_idr").default(3500);
            table.integer("target_margin_bps").default(1000);
            table.text("cod_paused_regions_json");
            table.timestamps();

            table.unique(["user_id", "sku_code"]);
        })
        .await
}
