use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("agent_conversation_messages", |table| {
            table.id();
            table.string("conversation_id").length(64);
            table.string("agent").length(120);
            table.string("role").length(32);
            table.string("status").length(32);
            table.long_text("content");
            table.long_text("payload");
            table.json("usage").nullable();
            table.json("meta").nullable();
            table.timestamp("created_at");

            table
                .foreign(["conversation_id"])
                .references("agent_conversations", ["id"])
                .cascade_on_delete();
            table
                .index(["conversation_id", "status", "created_at"])
                .name("idx_agent_msg_conv_status");
        })
        .await
}
