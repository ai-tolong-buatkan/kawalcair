use laravel::head::Head;
use laravel::prelude::*;

pub fn routes(route: &mut Router) {
    route
        .inertia("/", "Auth/Login")
        .with_head(Head::new().exact_title("Masuk — KawalCair"));
    route
        .inertia("/login", "Auth/Login")
        .with_head(Head::new().exact_title("Masuk — KawalCair"));
    route
        .inertia("/register", "Auth/Register")
        .with_head(Head::new().exact_title("Daftar Entitas UMKM — KawalCair"));
    route
        .inertia("/dashboard", "Dashboard")
        .with_head(Head::new().exact_title("Dashboard & KPI Recovery — KawalCair"));
    route
        .inertia("/ingest", "Ingest/Index")
        .with_head(Head::new().exact_title("Impor & Evidence Vault — KawalCair"));
    route
        .inertia("/agent", "Agent/Index")
        .with_head(Head::new().exact_title("Agentic Command Center — KawalCair"));
    route
        .inertia("/approvals", "Approvals/Index")
        .with_head(Head::new().exact_title("HITL Approval Inbox — KawalCair"));
    route
        .inertia("/analytics", "Analytics/Index")
        .with_head(Head::new().exact_title("Margin & COD Lab — KawalCair"));
    route
        .inertia("/audit", "Audit/Index")
        .with_head(Head::new().exact_title("Audit Trail & Arsip — KawalCair"));

    route.fallback(async || laravel::abort(404));
}
