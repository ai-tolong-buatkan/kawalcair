use sha2::{Digest, Sha256};

pub fn sha256_hex(bytes: &[u8]) -> String {
    let mut hasher = Sha256::new();
    hasher.update(bytes);
    hex::encode(hasher.finalize())
}

pub fn short_hash(full: &str) -> String {
    if full.len() <= 10 {
        return full.to_string();
    }
    format!("{}...{}", &full[..4], &full[full.len() - 4..])
}

pub fn format_idr(amount: i64) -> String {
    let neg = amount < 0;
    let digits = amount.unsigned_abs().to_string();
    let mut out = String::with_capacity(digits.len() + digits.len() / 3);
    for (idx, ch) in digits.chars().rev().enumerate() {
        if idx > 0 && idx % 3 == 0 {
            out.push('.');
        }
        out.push(ch);
    }
    let formatted: String = out.chars().rev().collect();
    if neg {
        format!("-Rp {formatted}")
    } else {
        format!("Rp {formatted}")
    }
}

pub fn sign_approval_token(gate_id: u64, user_id: u64, nonce: &str) -> (String, String) {
    let signing_secret = std::env::var("APP_KEY").unwrap_or_else(|_| "kawalcair-local-key".into());
    let material = format!("{signing_secret}|gate:{gate_id}|user:{user_id}|nonce:{nonce}");
    let raw_token = format!("kc_apr_{}", &sha256_hex(material.as_bytes())[..32]);
    let token_hash = sha256_hex(raw_token.as_bytes());
    (raw_token, token_hash)
}

pub fn verify_approval_token(raw_token: &str, expected_hash: Option<&str>) -> bool {
    let Some(expected) = expected_hash else {
        return false;
    };
    let actual = sha256_hex(raw_token.as_bytes());
    if actual.len() != expected.len() {
        return false;
    }
    actual
        .bytes()
        .zip(expected.bytes())
        .fold(0u8, |acc, (a, b)| acc | (a ^ b))
        == 0
}
