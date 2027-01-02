//! UFOops: the games site. Pages are built in pages.rs, ads in ads.rs, and everything editable lives in content/.
mod ads;
mod content;
mod mail;
mod pages;
mod plays;
mod seo;
mod store;
mod votes;

use axum::{
    Json, Router,
    extract::{DefaultBodyLimit, Path as UrlPath, Query, State},
    http::{HeaderMap, HeaderName, HeaderValue, Method, StatusCode, header},
    response::{IntoResponse, Redirect, Response},
    routing::{get, post as on_post},
};
use content::Content;
use serde::Deserialize;
use std::{env, fs, hash::{DefaultHasher, Hash, Hasher}, path::{Path, PathBuf}, sync::Arc};
use tower_http::{compression::CompressionLayer, services::{ServeDir, ServeFile}, set_header::SetResponseHeaderLayer};

pub struct Site {
    pub content: Content,
    /// Public address without a trailing slash, used in canonical links, the sitemap and share previews.
    pub url: String,
    pub adsense: Option<ads::AdSense>,
    pub contact: Option<String>,
    /// News by email. Without a Resend key the pop-ups and the sign-up address don't exist.
    pub mail: Option<mail::Mail>,
    pub plays: plays::Plays,
    pub votes: votes::Votes,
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
    let volume = setting("RAILWAY_VOLUME_MOUNT_PATH");
    let volume = volume.as_deref().map(Path::new);
    Ok(Site {
        content: Content::load(root)?,
        url: url.trim_end_matches('/').to_string(),
        adsense: ads::AdSense::from_env(setting),
        contact: setting("CONTACT_EMAIL"),
        mail: mail::Mail::from_env(setting),
        plays: plays::Plays::load(volume)?,
        votes: votes::Votes::load(volume)?,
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
        .route("/api/subscribe", on_post(subscribe).layer(DefaultBodyLimit::max(2048)))
        .route("/api/played/{slug}", on_post(played))
        .route("/api/votes", get(|State(s): App| async move { standings(&s) }))
        .route("/api/vote/{slug}", on_post(vote).layer(DefaultBodyLimit::max(256)))
        .route("/confirm", get(confirm))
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

#[derive(Deserialize)]
struct SignUp {
    email: String,
    /// Only the second-game pop-up asks for it.
    #[serde(default)]
    name: String,
    /// Hidden from people. Only robots fill it in.
    #[serde(default)]
    website: String,
}

async fn subscribe(State(s): App, h: HeaderMap, Json(f): Json<SignUp>) -> Response {
    let Some(m) = &s.mail else { return not_found(&s) };
    if !f.website.is_empty() { return Json(serde_json::json!({"ok": true})).into_response() }
    // Railway's proxy sets this header itself, so a visitor can't make one up.
    let ip = h.get("x-real-ip").and_then(|v| v.to_str().ok()).unwrap_or("unknown");
    let (code, why) = match m.ask(&s, &f.email, &f.name, ip).await {
        Ok(()) => return Json(serde_json::json!({"ok": true})).into_response(),
        Err(mail::Refused::BadAddress) => (StatusCode::UNPROCESSABLE_ENTITY, "That doesn't look like an email address. Check it for typos."),
        Err(mail::Refused::TooMany) => (StatusCode::TOO_MANY_REQUESTS, "Too many sign-ups right now. Try again later."),
        Err(mail::Refused::Failed) => (StatusCode::BAD_GATEWAY, "Our post office didn't answer. Try again in a minute."),
    };
    (code, Json(serde_json::json!({"error": why}))).into_response()
}

/// The game page calls this at the first click, tap or key press inside the game.
async fn played(State(s): App, h: HeaderMap, UrlPath(slug): UrlPath<String>) -> Response {
    if s.content.game(&slug).is_none() { return not_found(&s) }
    s.plays.add(&slug, h.get("x-real-ip").and_then(|v| v.to_str().ok()).unwrap_or("unknown"));
    StatusCode::NO_CONTENT.into_response()
}

#[derive(Deserialize)]
struct Ballot { voter: String }

async fn vote(State(s): App, h: HeaderMap, UrlPath(slug): UrlPath<String>, Json(b): Json<Ballot>) -> Response {
    if !s.content.soon.iter().any(|g| g.slug == slug) { return not_found(&s) }
    let ip = h.get("x-real-ip").and_then(|v| v.to_str().ok()).unwrap_or("unknown");
    let (code, why) = match s.votes.cast(&b.voter, &slug, ip) {
        Ok(()) => return standings(&s),
        Err(votes::Refused::BadVoter) => (StatusCode::UNPROCESSABLE_ENTITY, "That vote got lost. Reload the page and try again."),
        Err(votes::Refused::TooMany) => (StatusCode::TOO_MANY_REQUESTS, "Too many new votes from your network today. Try again tomorrow."),
    };
    (code, Json(serde_json::json!({"error": why}))).into_response()
}

/// Most votes first, ties in the order of games.toml. The daily run makes the first game on this list.
fn standings(s: &Site) -> Response {
    let mut all: Vec<_> = s.content.soon.iter().zip(s.votes.count(&s.content.soon)).collect();
    all.sort_by_key(|(_, n)| std::cmp::Reverse(*n));
    let list: Vec<_> = all.iter().map(|(g, n)| serde_json::json!({"slug": g.slug, "name": g.name, "votes": n, "label": votes::label(*n)})).collect();
    ([(header::CACHE_CONTROL, "no-store")], Json(list)).into_response()
}

#[derive(Deserialize)]
struct Letter { #[serde(default)] t: String }

async fn confirm(State(s): App, method: Method, Query(l): Query<Letter>) -> Response {
    let Some(m) = &s.mail else { return not_found(&s) };
    if method == Method::HEAD { return StatusCode::OK.into_response() }
    let (code, page) = match m.join(&l.t).await {
        Some(Ok(())) => (StatusCode::OK, pages::joined(&s)),
        Some(Err(_)) => (StatusCode::BAD_GATEWAY, pages::letter_problem(&s, "Our post office didn't answer", "Your link is still good. Open it again in a minute.")),
        None => (StatusCode::BAD_REQUEST, pages::letter_problem(&s, "This link has expired", "Links in our letters work for seven days. Sign up again and we'll send a new one.")),
    };
    (code, [(HeaderName::from_static("x-robots-tag"), "noindex"), (header::CACHE_CONTROL, "no-store"), (header::REFERRER_POLICY, "no-referrer")], page).into_response()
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
    let site = site(&root)?;
    // ufoops announce game|post <slug> [--send | --test <address>]
    let args: Vec<String> = env::args().skip(1).collect();
    if let [cmd, what, slug, rest @ ..] = &args[..] && cmd == "announce" {
        let m = site.mail.as_ref().ok_or("Set RESEND_API_KEY first.")?;
        println!("{}", match rest {
            [] => m.announce(&site, what, slug, false).await?,
            [a] if a == "--send" => m.announce(&site, what, slug, true).await?,
            [a, to] if a == "--test" => m.preview(&site, what, slug, to).await?,
            _ => return Err("Use --send, --test <address>, or nothing for a draft.".into()),
        });
        return Ok(());
    }
    let site = Arc::new(site);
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
        s.mail = None;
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

    #[tokio::test]
    async fn plays_show_on_the_card() {
        let (_, app) = app();
        assert!(!fetch(&app, "/").await.2.contains("class=\"tag plays\""), "no counter before the first play");
        let play = async |slug: &str, ip: &str| app.clone().oneshot(Request::post(format!("/api/played/{slug}")).header("x-real-ip", ip).body(Body::empty()).unwrap()).await.unwrap().status();
        for ip in ["1.1.1.1", "1.1.1.1", "2.2.2.2"] { assert_eq!(play("heavy-cow", ip).await, 204) }
        assert_eq!(play("nope", "1.1.1.1").await, 404);
        let home = fetch(&app, "/").await.2;
        assert!(home.contains(">2 plays<"));
        assert_eq!(home.matches("class=\"tag plays\"").count(), 1);
    }

    #[tokio::test]
    async fn the_game_with_the_most_votes_comes_first() {
        let (s, app) = app();
        let vote = async |slug: &str, voter: &str| {
            let body = Body::from(format!(r#"{{"voter":"{voter}"}}"#));
            let r = app.clone().oneshot(Request::post(format!("/api/vote/{slug}")).header("content-type", "application/json").header("x-real-ip", "1.1.1.1").body(body).unwrap()).await.unwrap();
            r.status()
        };
        let (first, last) = (&s.content.soon[0].slug, &s.content.soon.last().unwrap().slug);
        let leader = async || serde_json::from_str::<serde_json::Value>(&fetch(&app, "/api/votes").await.2).unwrap()[0]["slug"].as_str().unwrap().to_string();
        assert_eq!(&leader().await, first, "without votes the order of the list decides");
        assert_eq!(vote(last, &"a".repeat(32)).await, 200);
        assert_eq!(&leader().await, last);
        assert!(fetch(&app, "/").await.2.contains(">1 vote<"));
        assert_eq!(vote("heavy-cow", &"b".repeat(32)).await, 404, "a finished game takes no votes");
        assert_eq!(vote(first, "me").await, 422);
    }

    /// Stands in for Resend and writes down what it was asked.
    async fn post_office(known: bool) -> (String, Arc<std::sync::Mutex<Vec<(String, String)>>>) {
        let log = Arc::new(std::sync::Mutex::new(vec![]));
        let l = log.clone();
        let app = Router::new().fallback(move |m: Method, u: axum::http::Uri, body: String| {
            l.lock().unwrap().push((format!("{m} {u}"), body));
            async move {
                match (m.as_str(), u.path()) {
                    ("GET", "/segments") => (StatusCode::OK, r#"{"data":[{"id":"other","name":"Somebody else"}]}"#),
                    ("POST", "/contacts") if known => (StatusCode::CONFLICT, "{}"),
                    _ => (StatusCode::OK, r#"{"id":"new-id"}"#),
                }
            }
        });
        let port = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        let at = format!("http://{}", port.local_addr().unwrap());
        tokio::spawn(async move { axum::serve(port, app).await });
        (at, log)
    }
    async fn sign_up(app: &Router, body: &str) -> (StatusCode, String) {
        let r = app.clone().oneshot(Request::post("/api/subscribe").header("content-type", "application/json").header("x-real-ip", "1.2.3.4").body(Body::from(body.to_string())).unwrap()).await.unwrap();
        (r.status(), String::from_utf8_lossy(&to_bytes(r.into_body(), 9999).await.unwrap()).into_owned())
    }
    fn app_with_mail(at: String) -> Router {
        let root = Path::new(env!("CARGO_MANIFEST_DIR"));
        let mut s = site(root).unwrap();
        s.url = "https://example.test".into();
        s.mail = Some(mail::Mail::fake(at));
        router(Arc::new(s), root, &root.join(".."))
    }

    #[tokio::test]
    async fn every_page_counts_visits_and_privacy_says_so() {
        let (_, app) = app();
        for path in ["/", "/blog", "/privacy"] {
            assert!(fetch(&app, path).await.2.contains("/static/visits.js"), "{path}");
        }
        assert_eq!(fetch(&app, "/static/visits.js").await.0, 200);
        assert!(fetch(&app, "/privacy").await.2.contains("We count visits"));
    }

    #[tokio::test]
    async fn signing_up_takes_a_letter_and_a_click() {
        for known in [false, true] {
            let (at, log) = post_office(known).await;
            let app = app_with_mail(at);
            assert_eq!(sign_up(&app, r#"{"email":"Player@Mail.test"}"#).await.0, 200);
            let sent = log.lock().unwrap().clone();
            assert_eq!(sent.len(), 1, "nobody joins the list before the click");
            assert_eq!(sent[0].0, "POST /emails");
            assert!(sent[0].1.contains("player@mail.test"));
            let link = sent[0].1.split("https://example.test/confirm?t=").nth(1).unwrap().split(['"', '\\']).next().unwrap().to_string();
            assert_eq!(fetch(&app, "/confirm?t=nonsense").await.0, 400);
            assert_eq!(log.lock().unwrap().len(), 1);
            let (status, h, page) = fetch(&app, &format!("/confirm?t={link}")).await;
            assert_eq!(status, 200);
            assert_eq!(h["cache-control"], "no-store");
            assert!(page.contains("on the list"));
            let calls: Vec<_> = log.lock().unwrap().iter().skip(1).map(|c| c.0.clone()).collect();
            let mut want = vec!["GET /segments?limit=100", "POST /segments", "POST /contacts"];
            if known { want.extend(["PATCH /contacts/player@mail.test", "POST /contacts/player@mail.test/segments/new-id"]) }
            assert_eq!(calls, want);
        }
    }

    #[tokio::test]
    async fn a_player_name_reaches_the_list_but_not_the_letter() {
        for known in [false, true] {
            let (at, log) = post_office(known).await;
            let app = app_with_mail(at);
            assert_eq!(sign_up(&app, r#"{"email":"a@mail.test","name":"Moo <Zed>"}"#).await.0, 200);
            let letter = log.lock().unwrap()[0].1.clone();
            assert!(!letter.contains("Moo"), "a stranger's text must not travel in our letters");
            let link = letter.split("https://example.test/confirm?t=").nth(1).unwrap().split(['"', '\\']).next().unwrap().to_string();
            assert_eq!(fetch(&app, &format!("/confirm?t={link}")).await.0, 200);
            let calls = log.lock().unwrap().clone();
            for c in calls.iter().filter(|c| c.0 == "POST /contacts" || c.0.starts_with("PATCH")) { assert!(c.1.contains(r#""first_name":"Moo Zed""#), "{c:?}") }
        }
    }

    #[tokio::test]
    async fn sign_up_says_no_politely() {
        let (at, log) = post_office(false).await;
        let app = app_with_mail(at);
        assert_eq!(sign_up(&app, r#"{"email":"nope"}"#).await.0, 422);
        assert_eq!(sign_up(&app, r#"{"email":"bot@mail.test","website":"spam"}"#).await.0, 200);
        assert_eq!(log.lock().unwrap().len(), 0, "robots get no letter");
        assert_eq!(sign_up(&app, r#"{"email":"a@mail.test"}"#).await.0, 200);
        assert_eq!(sign_up(&app, r#"{"email":"a@mail.test"}"#).await.0, 200);
        assert_eq!(log.lock().unwrap().len(), 1, "asking twice sends one letter");
        let mut last = StatusCode::OK;
        for i in 0..5 { last = sign_up(&app, &format!(r#"{{"email":"p{i}@mail.test"}}"#)).await.0 }
        assert_eq!(last, 429);
        let page = fetch(&app, "/").await.2;
        assert!(["pop-hello", "pop-bye", "pop-crew"].iter().all(|p| page.contains(p)));
        for l in links(&page) { assert_eq!(fetch(&app, &l).await.0, 200, "broken link {l}") }
    }

    #[tokio::test]
    async fn no_key_no_pop_ups() {
        let (_, app) = app();
        assert!(!fetch(&app, "/").await.2.contains("<dialog"));
        assert_eq!(sign_up(&app, r#"{"email":"a@mail.test"}"#).await.0, 404);
    }

    #[tokio::test]
    async fn news_is_a_draft_with_a_way_out() {
        let (at, log) = post_office(false).await;
        let mut s = site(Path::new(env!("CARGO_MANIFEST_DIR"))).unwrap();
        s.url = "https://example.test".into();
        let m = mail::Mail::fake(at);
        for (what, slug) in [("game", "asteroid-grill"), ("post", "black-hole-city-tips")] {
            m.announce(&s, what, slug, false).await.unwrap();
            let last = log.lock().unwrap().last().unwrap().clone();
            assert_eq!(last.0, "POST /broadcasts");
            assert!(last.1.contains(r#""send":false"#) && last.1.contains("{{{RESEND_UNSUBSCRIBE_URL}}}"));
            let html = serde_json::from_str::<serde_json::Value>(&last.1).unwrap()["html"].as_str().unwrap().to_string();
            m.preview(&s, what, slug, "me@mail.test").await.unwrap();
            let test = log.lock().unwrap().last().unwrap().clone();
            assert!(test.0 == "POST /emails" && !test.1.contains("RESEND_UNSUBSCRIBE_URL"), "a test goes to one address only");
            for g in &s.content.games { assert!(Path::new(env!("CARGO_MANIFEST_DIR")).join(format!("static/img/mail-game-{}.jpg", g.slug)).exists(), "no JPEG cover for {}", g.slug) }
            for src in html.split("src=\"https://example.test/static/").skip(1) {
                let file = src.split('?').next().unwrap();
                assert!(Path::new(env!("CARGO_MANIFEST_DIR")).join("static").join(file).exists(), "missing picture {file}");
            }
        }
        assert!(m.announce(&s, "game", "nope", false).await.is_err());
        assert!(m.announce(&s, "game", "asteroid-grill", true).await.is_err(), "no postal address, no sending");
    }
}
