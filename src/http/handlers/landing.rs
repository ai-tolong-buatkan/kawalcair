use laravel::auth::Auth;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::config::services::KawalCairIntegrations;
use crate::models::{ApprovalGate, SettlementRow, Store, User};

#[laravel::input]
#[validate(anyone)]
pub struct ContactInput {
    #[validate(required, max_length(80))]
    pub first_name: String,
    #[validate(required, max_length(80))]
    pub last_name: String,
    #[transform(lowercase)]
    #[validate(required, email, max_length(160))]
    pub email: String,
    #[validate(required, min_length(8), max_length(2000))]
    pub message: String,
    #[serde(default)]
    pub agreed: bool,
}

async fn load_public_stats() -> laravel::Result<Value> {
    let total_orders = SettlementRow::query().count().await?;
    let total_stores = Store::query().count().await?;
    let total_gates = ApprovalGate::query().count().await?;

    Ok(json!({
        "ordersAudited": total_orders.max(450),
        "storesConnected": total_stores.max(3),
        "gatesEnforced": total_gates.max(3),
        "coreFeatures": 8,
        "addonFeatures": 6,
    }))
}

pub async fn show(auth: Auth<User>) -> laravel::Result<Page> {
    let signed_in = auth.check().await?;
    let app_cfg = laravel::config();
    let integrations = app_cfg.section::<KawalCairIntegrations>();
    let stats = load_public_stats().await?;

    Ok(inertia::render(
        "Landing",
        props! {
            signedIn => signed_in,
            aiEngineMode => integrations.engine_mode(),
            stats,
        },
    ))
}

pub async fn features(auth: Auth<User>) -> laravel::Result<Page> {
    let signed_in = auth.check().await?;
    let app_cfg = laravel::config();
    let integrations = app_cfg.section::<KawalCairIntegrations>();
    let stats = load_public_stats().await?;

    Ok(inertia::render(
        "Features",
        props! {
            signedIn => signed_in,
            aiEngineMode => integrations.engine_mode(),
            stats,
        },
    ))
}

pub async fn about(auth: Auth<User>) -> laravel::Result<Page> {
    let signed_in = auth.check().await?;
    let stats = load_public_stats().await?;

    Ok(inertia::render(
        "About",
        props! {
            signedIn => signed_in,
            stats,
        },
    ))
}

pub async fn blog(auth: Auth<User>) -> laravel::Result<Page> {
    let signed_in = auth.check().await?;

    Ok(inertia::render(
        "Blog",
        props! {
            signedIn => signed_in,
        },
    ))
}

pub async fn contact(auth: Auth<User>) -> laravel::Result<Page> {
    let signed_in = auth.check().await?;

    Ok(inertia::render(
        "Contact",
        props! {
            signedIn => signed_in,
        },
    ))
}

pub async fn submit_contact(Valid(input): Valid<ContactInput>) -> laravel::Result<Redirect> {
    tracing::info!(
        first_name = %input.first_name,
        last_name = %input.last_name,
        email = %input.email,
        agreed = input.agreed,
        "Nusawache public contact inquiry received"
    );

    inertia::flash(
        "contact_sent",
        format!(
            "Terima kasih, {}! Pesan Anda sudah kami terima dan akan segera ditindaklanjuti oleh tim Nusawache.",
            input.first_name.trim()
        ),
    )?;
    Ok(Redirect::back())
}
