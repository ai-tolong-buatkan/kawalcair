use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::inertia::{self, Inertia, Page};
use laravel::model::create;
use laravel::prelude::*;
use laravel::rate_limit::Limit;

use crate::actions::sandbox;
use crate::http::handlers::dashboard;
use crate::models::{ROLE_OWNER, Store, User};

#[laravel::input]
#[validate(anyone)]
pub struct LoginInput {
    #[transform(lowercase)]
    #[validate(required, email)]
    pub email: String,
    #[validate(required)]
    pub password: Password,
    #[serde(default)]
    pub remember: bool,
}

#[laravel::input]
#[validate(anyone)]
pub struct RegisterInput {
    #[validate(required, max_length(120))]
    pub name: String,
    #[transform(lowercase)]
    #[validate(required, email, unique(User::email))]
    pub email: String,
    #[validate(required, min_length(8))]
    pub password: Password,
    #[validate(required, max_length(160))]
    pub entity_name: String,
    #[validate(required, max_length(32))]
    pub tax_id: String,
    #[validate(required)]
    pub tax_status: String,
    #[serde(default)]
    pub shopee: bool,
    #[serde(default)]
    pub tiktok: bool,
    #[serde(default)]
    pub tokopedia: bool,
    #[serde(default)]
    pub load_sample: bool,
}

#[laravel::auth::page(login)]
pub async fn show_login() -> Page {
    inertia::render("Auth/Login", ())
}

pub async fn login(auth: Auth<User>, Valid(form): Valid<LoginInput>) -> laravel::Result<Redirect> {
    auth.attempt(&form.email, &form.password)
        .remember(form.remember)
        .throttle(Limit::per_minute(10))
        .await?;

    inertia::flash("toast", "Selamat datang kembali di Ruang Kendali KawalCair.")?;
    Ok(Redirect::intended(dashboard::show, ()))
}

pub async fn show_register() -> Page {
    inertia::render("Auth/Register", ())
}

pub async fn register(
    auth: Auth<User>,
    Valid(form): Valid<RegisterInput>,
) -> laravel::Result<Redirect> {
    let tax_status = if form.tax_status == "pkp_over_500m" {
        "pkp_over_500m"
    } else {
        "under_500m"
    };
    let has_exemption = tax_status == "under_500m";

    let user = create!(User {
        name: &form.name,
        email: &form.email,
        email_verified_at: laravel::now(),
        password: &form.password,
        role: ROLE_OWNER,
        entity_name: &form.entity_name,
        npwp16: &form.tax_id,
        tax_status,
        has_exemption_letter: has_exemption,
        is_sandbox: false,
    })
    .await?;

    if form.load_sample {
        sandbox::seed_sandbox_for_user(&user, false).await?;
    } else {
        if form.shopee {
            create!(Store {
                user_id: user.id,
                name: format!("{} · Shopee", form.entity_name),
                platform: "shopee",
                shop_code: format!("SHP-{}", user.id),
                contract_fee_bps: 600,
                active: true,
            })
            .await?;
        }
        if form.tiktok {
            create!(Store {
                user_id: user.id,
                name: format!("{} · TikTok Shop", form.entity_name),
                platform: "tiktok",
                shop_code: format!("TTS-{}", user.id),
                contract_fee_bps: 650,
                active: true,
            })
            .await?;
        }
        if form.tokopedia {
            create!(Store {
                user_id: user.id,
                name: format!("{} · Tokopedia", form.entity_name),
                platform: "tokopedia",
                shop_code: format!("TKP-{}", user.id),
                contract_fee_bps: 550,
                active: true,
            })
            .await?;
        }
    }

    auth.login(&user).await?;
    inertia::flash("toast", "Entitas UMKM berhasil diaktifkan.")?;
    Ok(redirect!(dashboard::show))
}

pub async fn logout(auth: Auth<User>, inertia: Inertia) -> laravel::Result<Redirect> {
    auth.logout().await?;
    inertia.clear_history();
    inertia::flash("toast", "Anda telah keluar dari KawalCair.")?;
    Ok(Redirect::to("/"))
}
