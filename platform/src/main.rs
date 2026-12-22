//! UFOops: the games site. Pages are built in pages.rs, ads in ads.rs, and everything editable lives in content/.
mod ads;
mod content;
mod pages;
mod seo;

use axum::{
    Router,
    extract::{Path as UrlPath, State},
    http::{HeaderName, HeaderValue, StatusCode, header},
    response::{IntoResponse, Redirect, Response},
    routing::get,
};
use content::Content;
use std::{env, fs, hash::{DefaultHasher, Hash, Hasher}, path::{Path, PathBuf}, sync::Arc};
use tower_http::{compression::CompressionLayer, services::{ServeDir, ServeFile}, set_header::SetResponseHeaderLayer};

pub struct Site {
    pub content: Content,
    /// Public address without a trailing slash, used in canonical links, the sitemap and share previews.
    pub url: String,
    pub adsense: Option<ads::AdSense>,
    pub contact: Option<String>,
    /// Changes whenever a file in static/ changes, so browsers can keep static files for a year.
    version: String,
}

impl Site {
    pub fn asset(&self, path: &str) -> String {
        format!("/static/{path}?v={}", self.version)
    }
    pub fn abs(&self, path: &str) -> String {
        format!("{}{path}", self.url)
    }
}

type App = State<Arc<Site>>;

fn setting(k: &str) -> Option<String> {
    env::var(k).ok().map(|v| v.trim().to_string()).filter(|v| !v.is_empty())
}

fn fingerprint(dir: &Path) -> String {
    fn walk(dir: &Path, out: &mut Vec<PathBuf>) {
        for e in fs::read_dir(dir).into_iter().flatten().flatten() {
            let p = e.path();
            if p.is_dir() { walk(&p, out) } else { out.push(p) }
        }
    }
    let (mut files, mut h) = (vec![], DefaultHasher::new());
    walk(dir, &mut files);
    files.sort();
    for f in files {
        fs::read(&f).unwrap_or_default().hash(&mut h);
    }
    format!("{:x}", h.finish())
}

fn site(root: &Path) -> Result<Site, String> {
    let url = setting("SITE_URL")
        .or_else(|| setting("RAILWAY_PUBLIC_DOMAIN").map(|d| format!("https://{d}")))
        .unwrap_or_else(|| "http://localhost:8080".into());
    Ok(Site {
        content: Content::load(root)?,
        url: url.trim_end_matches('/').to_string(),
        adsense: ads::AdSense::from_env(setting),
        contact: setting("CONTACT_EMAIL"),
        version: fingerprint(&root.join("static")),
    })
}

fn header(name: HeaderName, value: &'static str) -> SetResponseHeaderLayer<HeaderValue> {
    SetResponseHeaderLayer::if_not_present(name, HeaderValue::from_static(value))
}

fn router(site: Arc<Site>, root: &Path, games: &Path) -> Router {
    let pages = Router::new()
        .route("/", get(|State(s): App| async move { pages::home(&s) }))
        .route("/games/{slug}", get(game))
        .route("/blog", get(|State(s): App| async move { pages::blog(&s) }))
        .route("/blog/{slug}", get(post))
        .route("/about", get(|State(s): App| async move { pages::about(&s) }))
        .route("/advertise", get(|State(s): App| async move { pages::advertise(&s) }))
        .route("/privacy", get(|State(s): App| async move { pages::privacy(&s) }))
        .route("/robots.txt", get(|State(s): App| async move { text("text/plain; charset=utf-8", seo::robots(&s)) }))
        .route("/sitemap.xml", get(|State(s): App| async move { text("application/xml; charset=utf-8", seo::sitemap(&s)) }))
        .route("/feed.xml", get(|State(s): App| async move { text("application/rss+xml; charset=utf-8", seo::feed(&s)) }))
        .route("/llms.txt", get(|State(s): App| async move { text("text/plain; charset=utf-8", seo::llms(&s)) }))
        .route("/manifest.webmanifest", get(|State(s): App| async move { text("application/manifest+json", seo::manifest(&s)) }))
        .route("/ads.txt", get(ads_txt))
        .layer(header(header::CACHE_CONTROL, "public, max-age=300"));

    // The games themselves: one big HTML file each, already compressed in the Docker image.
    let mut play = Router::new();
    for g in &site.content.games {
        let dir = games.join(&g.folder);
        play = play
            .route_service(&format!("/play/{}/", g.slug), ServeFile::new(dir.join("index.html")).precompressed_br().precompressed_gzip())
            .nest_service(&format!("/play/{}/icon", g.slug), ServeDir::new(dir.join("icon")));
    }
    // Kept out of search results, so people land on the page around the game.
    let play = play
        .layer(header(HeaderName::from_static("x-robots-tag"), "noindex"))
        .layer(header(header::CACHE_CONTROL, "public, max-age=3600"));

    let files = Router::new()
        .nest_service("/static", ServeDir::new(root.join("static")))
        .route_service("/favicon.ico", ServeFile::new(root.join("static/favicon.ico")))
        .layer(axum::middleware::map_response(|mut r: Response| async move {
            if r.status().is_success() || r.status() == StatusCode::NOT_MODIFIED {
                r.headers_mut().insert(header::CACHE_CONTROL, HeaderValue::from_static("public, max-age=31536000, immutable"));
            }
            r
        }));

    Router::new()
        .merge(pages)
        .route("/go/{id}", get(partner))
        .route("/health", get(|| async { "ok" }))
        .fallback(|State(s): App| async move { not_found(&s) })
        .layer(CompressionLayer::new())
        .merge(play)
        .merge(files)
        .layer(header(header::X_CONTENT_TYPE_OPTIONS, "nosniff"))
        .layer(header(header::X_FRAME_OPTIONS, "SAMEORIGIN"))
        .layer(header(header::REFERRER_POLICY, "strict-origin-when-cross-origin"))
        .with_state(site)
}

fn text(kind: &'static str, body: String) -> Response {
    ([(header::CONTENT_TYPE, kind)], body).into_response()
}

fn not_found(s: &Site) -> Response {
    (StatusCode::NOT_FOUND, [(header::CACHE_CONTROL, "no-store")], pages::not_found(s)).into_response()
}

async fn game(State(s): App, UrlPath(slug): UrlPath<String>) -> Response {
    s.content.game(&slug).map_or_else(|| not_found(&s), |g| pages::game(&s, g).into_response())
}

async fn post(State(s): App, UrlPath(slug): UrlPath<String>) -> Response {
    s.content.post(&slug).map_or_else(|| not_found(&s), |p| pages::post(&s, p).into_response())
}

async fn partner(State(s): App, UrlPath(id): UrlPath<String>) -> Response {
    match s.content.partners.iter().find(|p| p.id == id) {
        Some(p) => ([(HeaderName::from_static("x-robots-tag"), "noindex"), (header::CACHE_CONTROL, "no-store")], Redirect::temporary(&p.url)).into_response(),
        None => not_found(&s),
    }
}

/// Google asks for this file once ads are on. Without ads there is nothing to declare.
async fn ads_txt(State(s): App) -> Response {
    match &s.adsense {
        Some(a) => text("text/plain; charset=utf-8", format!("google.com, {}, DIRECT, f08c47fec0942fa0\n", a.client.trim_start_matches("ca-"))),
        None => not_found(&s),
    }
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let root = PathBuf::from(setting("APP_DIR").unwrap_or_else(|| env!("CARGO_MANIFEST_DIR").into()));
    let games = setting("GAMES_DIR").map_or_else(|| root.join(".."), PathBuf::from);
    let site = Arc::new(site(&root)?);
    let port = setting("PORT").and_then(|p| p.parse().ok()).unwrap_or(8080u16);
    let listener = tokio::net::TcpListener::bind((std::net::Ipv6Addr::UNSPECIFIED, port)).await?;
    println!("{} is listening on port {port}, {} games, {} articles", site.url, site.content.games.len(), site.content.posts.len());
    axum::serve(listener, router(site, &root, &games)).with_graceful_shutdown(stop()).await?;
    Ok(())
}

async fn stop() {
    let mut term = tokio::signal::unix::signal(tokio::signal::unix::SignalKind::terminate()).expect("signal handler");
    tokio::select! { _ = tokio::signal::ctrl_c() => {}, _ = term.recv() => {} }
}

#[cfg(test)]
mod tests {
    use super::*;
    use axum::{body::{Body, to_bytes}, http::Request};
    use tower::ServiceExt;

    fn app() -> (Arc<Site>, Router) {
        let root = Path::new(env!("CARGO_MANIFEST_DIR"));
        let mut s = site(root).unwrap();
        s.url = "https://example.test".into();
        let s = Arc::new(s);
        (s.clone(), router(s, root, &root.join("..")))
    }
    async fn fetch(app: &Router, path: &str) -> (StatusCode, axum::http::HeaderMap, String) {
        let r = app.clone().oneshot(Request::get(path).body(Body::empty()).unwrap()).await.unwrap();
        let (s, h) = (r.status(), r.headers().clone());
        (s, h, String::from_utf8_lossy(&to_bytes(r.into_body(), 20_000_000).await.unwrap()).into_owned())
    }
    /// Every href="/…" and src="/…" on a page.
    fn links(html: &str) -> Vec<String> {
        html.split(['"']).collect::<Vec<_>>().windows(2)
            .filter(|w| w[0].ends_with("href=") || w[0].ends_with("src=") || w[0].ends_with("poster=") || w[0].ends_with("data-src="))
            .map(|w| w[1].split('#').next().unwrap().replace("&amp;", "&")).filter(|l| l.starts_with('/')).collect()
    }

    #[tokio::test]
    async fn every_page_in_the_sitemap_works_and_has_no_broken_links() {
        let (_, app) = app();
        let map = fetch(&app, "/sitemap.xml").await.2;
        let pages: Vec<_> = map.split("<loc>https://example.test").skip(1).map(|p| p.split('<').next().unwrap().to_string()).collect();
        assert!(pages.len() >= 9, "{pages:?}");
        let mut seen = std::collections::BTreeSet::new();
        for p in pages {
            let (status, _, body) = fetch(&app, &p).await;
            assert_eq!(status, 200, "{p}");
            assert_eq!(body.matches("<h1").count(), 1, "{p} needs exactly one h1");
            assert!(body.contains(&format!("<link rel=\"canonical\" href=\"https://example.test{p}\">")), "{p} canonical");
            for ld in body.split("application/ld+json\">").skip(1) {
                serde_json::from_str::<serde_json::Value>(ld.split("</script>").next().unwrap()).expect("valid structured data");
            }
            seen.extend(links(&body));
        }
        for l in seen {
            assert_eq!(fetch(&app, &l).await.0, 200, "broken link {l}");
        }
    }

    #[tokio::test]
    async fn games_load_but_stay_out_of_search() {
        let (s, app) = app();
        for g in &s.content.games {
            let (status, h, body) = fetch(&app, &format!("/play/{}/", g.slug)).await;
            assert_eq!(status, 200);
            assert_eq!(h["x-robots-tag"], "noindex");
            assert!(body.contains("<canvas"));
        }
    }

    #[tokio::test]
    async fn unknown_addresses_are_real_404s() {
        let (_, app) = app();
        for p in ["/nope", "/games/nope", "/blog/nope", "/go/nope", "/ads.txt", "/static/nope.css", "/static/../Cargo.toml"] {
            assert_eq!(fetch(&app, p).await.0, 404, "{p}");
        }
    }
}
