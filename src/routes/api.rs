use laravel::prelude::*;
use serde_json::json;

use crate::config::services::KawalCairIntegrations;

pub fn routes(route: &mut Router) {
    route.get("/version", async || {
        let app_cfg = laravel::config();
        let cfg = app_cfg.section::<KawalCairIntegrations>();
        Json(json!({
            "app": "Nusawache",
            "laravel": laravel::VERSION,
            "ai_engine_mode": cfg.engine_mode(),
        }))
    });
}
