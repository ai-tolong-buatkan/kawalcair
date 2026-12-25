use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("agent_runs", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.string("run_code").length(48).unique();
            table.text("goal_prompt");
            table.string("engine_mode").length(32);
            table.string("status").length(32);
            table.integer("orders_audited").default(0);
            table.long_text("summary_json");
            table.string("trace_sha256").length(64);
            table.timestamp("started_at");
            table.timestamp("completed_at").nullable();
            table.timestamps();

            table.index(["user_id", "status"]);
        })
        .await
}
