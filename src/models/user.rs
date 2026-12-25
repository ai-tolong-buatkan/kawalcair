use laravel::auth::{Authenticatable, RememberToken};
use laravel::hash::PasswordHash;
use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

pub const ROLE_OWNER: &str = "owner";
pub const ROLE_FINANCE_ADMIN: &str = "finance_admin";
pub const ROLE_WAREHOUSE_ADMIN: &str = "warehouse_admin";
pub const ROLE_ACCOUNTANT: &str = "accountant";

pub const VALID_ROLES: [&str; 4] = [
    ROLE_OWNER,
    ROLE_FINANCE_ADMIN,
    ROLE_WAREHOUSE_ADMIN,
    ROLE_ACCOUNTANT,
];

#[model]
#[derive(Authenticatable)]
pub struct User {
    pub id: u64,
    pub name: String,
    pub email: String,
    pub email_verified_at: Option<Timestamp>,
    #[serde(skip)]
    pub password: PasswordHash,
    #[serde(skip)]
    pub remember_token: Option<RememberToken>,
    #[default]
    pub role: String,
    #[default]
    pub entity_name: String,
    #[default]
    pub npwp16: String,
    #[default]
    pub tax_status: String,
    #[default]
    pub has_exemption_letter: bool,
    #[default]
    pub is_sandbox: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

impl User {
    pub fn role_label(&self) -> &'static str {
        match self.role.as_str() {
            ROLE_OWNER => "Owner · Akses Penuh",
            ROLE_FINANCE_ADMIN => "Admin Keuangan",
            ROLE_WAREHOUSE_ADMIN => "Admin Gudang",
            ROLE_ACCOUNTANT => "Akuntan Eksternal",
            _ => "Owner · Akses Penuh",
        }
    }

    pub fn is_owner(&self) -> bool {
        self.role == ROLE_OWNER
    }

    pub fn can_ingest_csv(&self) -> bool {
        matches!(self.role.as_str(), ROLE_OWNER | ROLE_FINANCE_ADMIN)
    }

    pub fn can_upload_evidence(&self) -> bool {
        matches!(
            self.role.as_str(),
            ROLE_OWNER | ROLE_FINANCE_ADMIN | ROLE_WAREHOUSE_ADMIN
        )
    }

    pub fn can_run_agent(&self) -> bool {
        matches!(self.role.as_str(), ROLE_OWNER | ROLE_FINANCE_ADMIN)
    }

    pub fn can_export_tax(&self) -> bool {
        matches!(
            self.role.as_str(),
            ROLE_OWNER | ROLE_FINANCE_ADMIN | ROLE_ACCOUNTANT
        )
    }

    pub fn can_approve_gate(&self, gate_code: &str, max_price_change_pct: f64) -> Result<(), &'static str> {
        match self.role.as_str() {
            ROLE_OWNER => Ok(()),
            ROLE_FINANCE_ADMIN => {
                if gate_code == "GATE_C" {
                    return Err("Admin Keuangan tidak berwenang mengunci dokumen pajak PMK 37/2025 (Gerbang C khusus Owner).");
                }
                if gate_code == "GATE_B" && max_price_change_pct > 10.0 {
                    return Err("Perubahan harga di atas 10% pada Gerbang B wajib disetujui langsung oleh Owner.");
                }
                Ok(())
            }
            ROLE_WAREHOUSE_ADMIN => {
                Err("Admin Gudang hanya memiliki akses unggah bukti packing di Evidence Vault.")
            }
            ROLE_ACCOUNTANT => {
                Err("Akuntan Eksternal hanya memiliki akses baca dan unduh dokumen pajak terkunci.")
            }
            _ => Err("Peran pengguna tidak memiliki otorisasi untuk gerbang ini."),
        }
    }
}

#[factory(User)]
pub struct UserFactory;

impl UserFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<User> {
        create!(User {
            name: fake.name(),
            email: fake.unique().email(),
            email_verified_at: laravel::now(),
            password: "password",
            role: ROLE_OWNER,
            entity_name: "Toko Fesyen Nusantara",
            npwp16: "3273012405910004",
            tax_status: "under_500m",
            has_exemption_letter: true,
            is_sandbox: false,
        })
    }

    pub fn unverified(self) -> Self {
        self.state(|user, _| user.email_verified_at(None::<Timestamp>))
    }

    pub fn with_role(self, role: impl Into<String>) -> Self {
        let role = role.into();
        self.state(move |user, _| user.role(role.clone()))
    }

    pub fn sandbox(self) -> Self {
        self.state(|user, _| user.is_sandbox(true))
    }
}
