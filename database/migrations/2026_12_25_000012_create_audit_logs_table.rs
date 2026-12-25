use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("audit_logs", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.string("actor_type").length(16);
            table.string("actor_name").length(120);
            table.string("category").length(24);
            table.string("action").length(180);
            table.string("entity_ref").length(120);
            table.long_text("payload_json");
            table.string("payload_sha256").length(64);
            table.string("status").length(32);
            table.timestamps();

            table.index(["user_id", "category"]);
        })
        .await
}
