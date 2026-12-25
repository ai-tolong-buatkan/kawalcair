use laravel::config::Section;

#[derive(Debug, Clone, Section)]
pub struct Sentry {
    #[env("SENTRY_DSN")]
    pub dsn: Option<String>,
}

#[derive(Debug, Clone, Section)]
pub struct KawalCairIntegrations {
    #[env("GEMINI_API_KEY")]
    pub gemini_api_key: Option<String>,
    #[env("GEMINI_MODEL")]
    pub gemini_model: Option<String>,
    #[env("TELEGRAM_BOT_TOKEN")]
    pub telegram_bot_token: Option<String>,
    #[env("TELEGRAM_CHAT_ID")]
    pub telegram_chat_id: Option<String>,
    #[env("RESEND_API_KEY")]
    pub resend_api_key: Option<String>,
    #[env("KAWALCAIR_ALERT_EMAIL")]
    pub alert_email: Option<String>,
    #[env("MAIL_FROM_ADDRESS")]
    pub mail_from_address: Option<String>,
    #[env("KAWALCAIR_WEBHOOK_URL")]
    pub webhook_url: Option<String>,
}

impl KawalCairIntegrations {
    pub fn has_gemini_key(&self) -> bool {
        self.gemini_api_key
            .as_deref()
            .is_some_and(|key| !key.trim().is_empty())
    }

    pub fn engine_mode(&self) -> &'static str {
        if self.has_gemini_key() {
            "gemini_live"
        } else {
            "deterministic_fallback"
        }
    }

    pub fn model_name(&self) -> &str {
        self.gemini_model
            .as_deref()
            .filter(|m| !m.trim().is_empty())
            .unwrap_or("gemini-2.5-flash")
    }

    pub fn has_telegram(&self) -> bool {
        self.telegram_bot_token
            .as_deref()
            .is_some_and(|v| !v.trim().is_empty())
            && self
                .telegram_chat_id
                .as_deref()
                .is_some_and(|v| !v.trim().is_empty())
    }

    pub fn has_webhook(&self) -> bool {
        self.webhook_url
            .as_deref()
            .is_some_and(|v| !v.trim().is_empty())
    }

    pub fn has_resend(&self) -> bool {
        self.resend_api_key
            .as_deref()
            .is_some_and(|v| !v.trim().is_empty())
            && self
                .alert_email
                .as_deref()
                .is_some_and(|v| !v.trim().is_empty())
    }
}
