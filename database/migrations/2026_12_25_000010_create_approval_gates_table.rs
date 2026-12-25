use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("approval_gates", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table
                .foreign_id("agent_run_id")
                .constrained()
                .cascade_on_delete();
            table.string("gate_code").length(32);
            table.string("title").length(160);
            table.string("risk_tier").length(16).default("tier_2");
            table.string("status").length(24).default("pending");
            table.big_integer("impact_idr").default(0);
            table.timestamp("sla_deadline_at").nullable();
            table.long_text("before_json");
            table.long_text("proposed_json");
            table.long_text("edited_json").nullable();
            table.text("decision_note").nullable();
            table.big_integer("approver_id").nullable();
            table.string("approver_name").length(120).nullable();
            table.string("approval_token_hash").length(64).nullable();
            table.string("idempotency_key").length(80).nullable().unique();
            table.timestamp("decided_at").nullable();
            table.timestamps();

            table.index(["user_id", "status"]);
        })
        .await
}
