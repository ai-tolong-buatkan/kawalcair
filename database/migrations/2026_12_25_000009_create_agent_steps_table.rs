use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("agent_steps", |table| {
            table.id();
            table
                .foreign_id("agent_run_id")
                .constrained()
                .cascade_on_delete();
            table.integer("step_order");
            table.string("tool_name").length(80);
            table.string("status").length(24);
            table.string("summary").length(255);
            table.long_text("input_json");
            table.long_text("output_json");
            table.integer("latency_ms").default(0);
            table.timestamps();

            table.index(["agent_run_id", "step_order"]);
        })
        .await
}
