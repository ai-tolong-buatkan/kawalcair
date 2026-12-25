use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};

use crate::models::{SettlementRow, User};
use crate::services::forensics;

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let rows = SettlementRow::query()
        .filter(SettlementRow::user_id.eq(user.id))
        .get()
        .await?;

    let sku_report = forensics::detect_bleeding_skus(&user).await?;
    let cod_heatmap = forensics::compute_cod_heatmap(&rows);
    let tariff_alerts = forensics::detect_tariff_drift(&rows);
    let is_exempt = user.tax_status == "under_500m" && user.has_exemption_letter;

    Ok(inertia::render(
        "Analytics/Index",
        props! {
            skus => sku_report.skus,
            codHeatmap => cod_heatmap,
            tariffAlerts => tariff_alerts,
            isTaxExempt => is_exempt,
        },
    ))
}
