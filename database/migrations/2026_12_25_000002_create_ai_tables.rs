use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("agent_conversations", |table| {
            table.string("id").length(64).primary();
            table.string("participant_type").length(64);
            table.string("participant_id").length(64);
            table.string("title").length(255);
            table.json("meta").nullable();
            table.timestamps();

            table
                .index(["participant_type", "participant_id", "updated_at"])
                .name("idx_agent_conv_part_upd");
            table.index("updated_at").name("idx_agent_conv_updated");
        })
        .await
}
