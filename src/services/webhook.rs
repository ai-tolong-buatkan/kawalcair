use laravel::http::client;
use serde_json::json;

use crate::config::services::KawalCairIntegrations;

pub async fn dispatch_notification(title: &str, message: &str) -> String {
    let app_cfg = laravel::config();
    let cfg = app_cfg.section::<KawalCairIntegrations>();
    let mut statuses: Vec<String> = Vec::new();

    if cfg.has_telegram() {
        let token = cfg.telegram_bot_token.as_deref().unwrap_or_default().trim();
        let chat_id = cfg.telegram_chat_id.as_deref().unwrap_or_default().trim();
        let url = format!("https://api.telegram.org/bot{token}/sendMessage");
        let text = format!("*{title}*\n{message}");
        match client::post(&url)
            .redact_url()
            .json(json!({
                "chat_id": chat_id,
                "text": text,
                "parse_mode": "Markdown",
            }))
            .await
        {
            Ok(resp) if resp.successful() => statuses.push("telegram:sent".into()),
            Ok(resp) => statuses.push(format!("telegram:http_{}", resp.status().as_u16())),
            Err(_) => statuses.push("telegram:failed".into()),
        }
    }

    if cfg.has_webhook() {
        let url = cfg.webhook_url.as_deref().unwrap_or_default().trim();
        match client::post(url)
            .json(json!({
                "source": "KawalCair",
                "title": title,
                "message": message,
                "sent_at": laravel::now().to_string(),
            }))
            .await
        {
            Ok(resp) if resp.successful() => statuses.push("webhook:sent".into()),
            Ok(resp) => statuses.push(format!("webhook:http_{}", resp.status().as_u16())),
            Err(_) => statuses.push("webhook:failed".into()),
        }
    }

    if cfg.has_resend() {
        let api_key = cfg.resend_api_key.as_deref().unwrap_or_default().trim();
        let to_email = cfg.alert_email.as_deref().unwrap_or_default().trim();
        let from_email = cfg
            .mail_from_address
            .as_deref()
            .map(str::trim)
            .filter(|v| !v.is_empty())
            .unwrap_or("onboarding@resend.dev");
        match client::post("https://api.resend.com/emails")
            .token(api_key)
            .json(json!({
                "from": from_email,
                "to": [to_email],
                "subject": title,
                "text": message,
            }))
            .await
        {
            Ok(resp) if resp.successful() => statuses.push("resend:sent".into()),
            Ok(resp) => statuses.push(format!("resend:http_{}", resp.status().as_u16())),
            Err(_) => statuses.push("resend:failed".into()),
        }
    }

    if statuses.is_empty() {
        tracing::info!(title, message, "KawalCair notification logged locally");
        return "logged_local".into();
    }

    statuses.join(", ")
}
