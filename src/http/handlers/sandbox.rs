use laravel::auth::{Auth, Authenticated};
use laravel::inertia;
use laravel::model::{create, update};
use laravel::prelude::*;

use crate::actions::sandbox;
use crate::http::handlers::dashboard;
use crate::models::{ROLE_OWNER, User, VALID_ROLES};

#[laravel::input]
#[validate(anyone)]
pub struct SandboxEnterInput {
    pub role: Option<String>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct SwitchRoleInput {
    #[validate(required)]
    pub role: String,
}

fn normalize_role(raw: Option<&str>) -> &'static str {
    match raw.unwrap_or(ROLE_OWNER).trim().to_lowercase().as_str() {
        "owner" | "owner · akses penuh" => "owner",
        "finance_admin" | "admin" | "admin keuangan" => "finance_admin",
        "warehouse_admin" | "gudang" | "admin gudang" => "warehouse_admin",
        "accountant" | "akuntan" | "akuntan eksternal" => "accountant",
        _ => "owner",
    }
}

pub async fn enter(
    auth: Auth<User>,
    Valid(input): Valid<SandboxEnterInput>,
) -> laravel::Result<Redirect> {
    let target_role = normalize_role(input.role.as_deref());

    let mut user = User::first_or_create(
        User::email.eq("keuangan@fesyen-nusantara.id"),
        create!(User {
            name: "Muhammad Fikri Haikal",
            email_verified_at: laravel::now(),
            password: "password123",
            role: target_role,
            entity_name: "Toko Fesyen Nusantara",
            npwp16: "3273012405910004",
            tax_status: "under_500m",
            has_exemption_letter: true,
            is_sandbox: true,
            ..
        }),
    )
    .await?;

    if user.role != target_role || !user.is_sandbox {
        update!(user {
            role: target_role,
            is_sandbox: true,
        })
        .await?;
    }

    sandbox::seed_sandbox_for_user(&user, false).await?;
    auth.login(&user).await?;

    inertia::flash(
        "toast",
        format!(
            "Judge Sandbox aktif sebagai {} (450 order siap diaudit).",
            user.role_label()
        ),
    )?;
    Ok(redirect!(dashboard::show))
}

pub async fn reset(Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    sandbox::seed_sandbox_for_user(&user, true).await?;
    inertia::flash(
        "toast",
        "Sandbox berhasil direset: 450 order, 3 toko, 6 SKU & 3 gerbang HITL dimuat ulang.",
    )?;
    Ok(Redirect::back())
}

pub async fn switch_role(
    Authenticated(mut user): Authenticated<User>,
    Valid(input): Valid<SwitchRoleInput>,
) -> laravel::Result<Redirect> {
    let next_role = normalize_role(Some(&input.role));
    if !VALID_ROLES.contains(&next_role) {
        return Err(laravel::abort_with(422, "Peran RBAC tidak valid."));
    }

    update!(user { role: next_role }).await?;
    inertia::flash(
        "toast",
        format!("Peran aktif diubah menjadi {}.", user.role_label()),
    )?;
    Ok(Redirect::back())
}
