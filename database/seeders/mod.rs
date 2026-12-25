use laravel::db::seeder;
use laravel::model::create;

use crate::actions::sandbox;
use crate::models::{ROLE_OWNER, User};

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    let user = User::first_or_create(
        User::email.eq("keuangan@fesyen-nusantara.id"),
        create!(User {
            name: "Muhammad Fikri Haikal",
            email_verified_at: laravel::now(),
            password: "password123",
            role: ROLE_OWNER,
            entity_name: "Toko Fesyen Nusantara",
            npwp16: "3273012405910004",
            tax_status: "under_500m",
            has_exemption_letter: true,
            is_sandbox: true,
            ..
        }),
    )
    .await?;

    sandbox::seed_sandbox_for_user(&user, false).await?;

    Ok(())
}
