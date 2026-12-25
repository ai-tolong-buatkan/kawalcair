use laravel::model::create;
use serde_json::Value;

use crate::models::AuditLog;
use crate::services::crypto::sha256_hex;

#[allow(clippy::too_many_arguments)]
pub async fn record(
    user_id: u64,
    actor_type: &str,
    actor_name: &str,
    category: &str,
    action: &str,
    entity_ref: &str,
    payload: &Value,
    status: &str,
) -> laravel::Result<AuditLog> {
    let payload_json = serde_json::to_string(payload).unwrap_or_else(|_| "{}".into());
    let stamp = laravel::now().to_string();
    let digest_input = format!("{user_id}|{actor_type}|{action}|{entity_ref}|{stamp}|{payload_json}");
    let payload_sha256 = sha256_hex(digest_input.as_bytes());

    create!(AuditLog {
        user_id,
        actor_type,
        actor_name,
        category,
        action,
        entity_ref,
        payload_json,
        payload_sha256,
        status,
    })
    .await
}
