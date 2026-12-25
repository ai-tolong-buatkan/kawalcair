use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("dispute_packs", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table
                .foreign_id("approval_gate_id")
                .constrained()
                .cascade_on_delete();
            table.string("pack_type").length(32);
            table.string("title").length(180);
            table.string("file_name").length(180);
            table.string("file_path").length(255);
            table.string("sha256_hash").length(64);
            table.big_integer("total_amount_idr").default(0);
            table.integer("item_count").default(0);
            table.string("webhook_status").length(120).default("logged_local");
            table.timestamps();

            table.index(["user_id", "pack_type"]);
        })
        .await
}
