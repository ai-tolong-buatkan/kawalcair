use app::models::User;
use laravel::testing::prelude::*;
use serde_json::json;

#[laravel::test]
async fn public_pages_render_expected_inertia_components(app: Application) {
    let routes = [
        ("/", "Landing"),
        ("/features", "Features"),
        ("/about", "About"),
        ("/blog", "Blog"),
        ("/contact", "Contact"),
        ("/login", "Auth/Login"),
        ("/register", "Auth/Register"),
    ];

    for (path, component) in routes {
        app.get(path)
            .await
            .assert_ok()
            .assert_inertia()
            .component(component);
    }
}

#[laravel::test]
async fn contact_form_submits_and_redirects_back_with_confirmation(app: Application) {
    app.post("/contact")
        .from("/contact")
        .json(json!({
            "first_name": "Haikal",
            "last_name": "Pratama",
            "email": "haikal@toko-contoh.id",
            "message": "Ingin berdiskusi mengenai integrasi KawalCair dan demo Tech League.",
            "agreed": true,
        }))
        .await
        .assert_redirect_back();
}

#[laravel::test]
async fn guests_are_redirected_from_workspace_pages(app: Application) {
    for path in ["/dashboard", "/ingest", "/agent", "/approvals", "/analytics", "/audit"] {
        app.get(path).await.assert_redirect();
    }
}

#[laravel::test]
async fn authenticated_users_can_view_all_workspace_pages(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;

    let routes = [
        ("/dashboard", "Dashboard"),
        ("/ingest", "Ingest/Index"),
        ("/agent", "Agent/Index"),
        ("/approvals", "Approvals/Index"),
        ("/analytics", "Analytics/Index"),
        ("/audit", "Audit/Index"),
    ];

    for (path, component) in routes {
        app.get(path)
            .acting_as(&user)
            .await
            .assert_ok()
            .assert_inertia()
            .component(component);
    }

    Ok(())
}
