use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("evidence_vault", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.string("order_code").length(80);
            table.string("platform").length(32);
            table.integer("weight_grams").default(0);
            table.string("description").length(200);
            table.string("file_path").length(255);
            table.string("mime_type").length(64);
            table.string("sha256_hash").length(64);
            table.string("uploaded_by").length(100);
            table.timestamps();

            table.index(["user_id", "order_code"]);
        })
        .await
}
