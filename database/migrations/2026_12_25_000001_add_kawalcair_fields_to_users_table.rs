use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("users", |table| {
            table.string("role").length(32).default("owner");
            table
                .string("entity_name")
                .length(160)
                .default("Toko Fesyen Nusantara");
            table
                .string("npwp16")
                .length(32)
                .default("3273012405910004");
            table.string("tax_status").length(32).default("under_500m");
            table.boolean("has_exemption_letter").default(true);
            table.boolean("is_sandbox").default(false);
        })
        .await
}
