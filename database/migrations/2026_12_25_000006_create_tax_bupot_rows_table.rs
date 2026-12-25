use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("tax_bupot_rows", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.foreign_id("store_id").constrained().cascade_on_delete();
            table.string("platform").length(32);
            table.string("period_month").length(16);
            table.string("bupot_number").length(80);
            table.string("order_code").length(80);
            table.big_integer("reported_dpp_idr");
            table.big_integer("valid_dpp_idr");
            table.big_integer("pph22_reported_idr");
            table.big_integer("pph22_expected_idr");
            table.big_integer("pph22_diff_idr");
            table.string("issue_note").length(160).nullable();
            table.timestamps();

            table.unique(["user_id", "bupot_number", "order_code"]);
        })
        .await
}
