use laravel::testing::prelude::*;

#[laravel::test]
async fn all_kawalcair_pages_render_their_expected_inertia_components(app: Application) {
    let routes = [
        ("/", "Auth/Login"),
        ("/login", "Auth/Login"),
        ("/register", "Auth/Register"),
        ("/dashboard", "Dashboard"),
        ("/ingest", "Ingest/Index"),
        ("/agent", "Agent/Index"),
        ("/approvals", "Approvals/Index"),
        ("/analytics", "Analytics/Index"),
        ("/audit", "Audit/Index"),
    ];

    for (path, component) in routes {
        app.get(path).await.assert_ok().assert_inertia().component(component);
    }
}
