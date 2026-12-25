use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("stores", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.string("name").length(120);
            table.string("platform").length(32);
            table.string("shop_code").length(64);
            table.integer("contract_fee_bps").default(600);
            table.boolean("active").default(true);
            table.timestamps();

            table.unique(["user_id", "platform", "shop_code"]);
        })
        .await
}
