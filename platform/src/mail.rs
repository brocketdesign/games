//! Sign-ups for news by email. Resend keeps the list and sends the mail; we store nothing here.
//! Someone types an address, gets a letter with a signed link, and joins the list only after opening that link.
use crate::{Site, content::{Game, Post}};
use hmac::{Hmac, Mac};
use maud::{DOCTYPE, Markup, PreEscaped, html};
use serde_json::{Value, json};
use sha2::Sha256;
use std::{collections::HashMap, sync::Mutex, time::{Duration, Instant, SystemTime, UNIX_EPOCH}};
use tokio::sync::OnceCell;

const LIST: &str = "UFOops players";
const LINK_DAYS: u64 = 7;
const HOUR: Duration = Duration::from_secs(3600);

pub struct Mail {
    key: String,
    api: String,
    from: String,
    reply_to: Option<String>,
    /// Commercial mail must show a postal address in many countries.
    postal: Option<String>,
    per_day: u32,
    http: reqwest::Client,
    list: OnceCell<String>,
    counts: Mutex<HashMap<String, (Instant, u32)>>,
}

#[derive(Debug, PartialEq)]
pub enum Refused { BadAddress, TooMany, Failed }

impl Mail {
    pub fn from_env(get: impl Fn(&str) -> Option<String>) -> Option<Self> {
        Some(Self {
            key: get("RESEND_API_KEY")?,
            api: get("RESEND_API_URL").unwrap_or_else(|| "https://api.resend.com".into()),
            from: get("MAIL_FROM").unwrap_or_else(|| "UFOops <crew@ufoops.com>".into()),
            reply_to: get("CONTACT_EMAIL"),
            postal: get("POSTAL_ADDRESS"),
            per_day: get("CONFIRMS_PER_DAY").and_then(|n| n.parse().ok()).unwrap_or(80),
            http: reqwest::Client::builder().timeout(Duration::from_secs(12)).build().ok()?,
            list: OnceCell::new(),
            counts: Mutex::default(),
        })
    }

    async fn call(&self, method: reqwest::Method, path: &str, body: Option<Value>) -> Result<Value, (u16, String)> {
        let mut r = self.http.request(method, format!("{}{path}", self.api)).bearer_auth(&self.key);
        if let Some(b) = body { r = r.json(&b) }
        let r = r.send().await.map_err(|e| (0, e.without_url().to_string()))?;
        let (status, text) = (r.status(), r.text().await.unwrap_or_default());
        if status.is_success() { Ok(serde_json::from_str(&text).unwrap_or(Value::Null)) } else { Err((status.as_u16(), text)) }
    }

    /// Counts one more use of `what` and says whether it is still within `max` per `window`.
    fn allow(&self, what: String, max: u32, window: Duration) -> bool {
        let mut c = self.counts.lock().unwrap();
        if c.len() > 20_000 { c.retain(|_, (t, _)| t.elapsed() < HOUR * 24) }
        let e = c.entry(what).or_insert((Instant::now(), 0));
        if e.0.elapsed() > window { *e = (Instant::now(), 0) }
        e.1 += 1;
        e.1 <= max
    }

    fn sign(&self, email: &str, name: &str, until: u64) -> String {
        let mut m = Hmac::<Sha256>::new_from_slice(format!("ufoops-confirm:{}", self.key).as_bytes()).expect("any length works");
        m.update(signed(email, name, until).as_bytes());
        hex(&m.finalize().into_bytes())
    }
    /// The name travels in the link too, because we store nothing. Links without a name have three parts.
    fn token(&self, email: &str, name: &str, until: u64) -> String {
        let t = format!("{until}.{}.{}", hex(email.as_bytes()), self.sign(email, name, until));
        if name.is_empty() { t } else { format!("{t}.{}", hex(name.as_bytes())) }
    }
    fn read(&self, token: &str) -> Option<(String, String)> {
        let mut p = token.split('.');
        let (until, email, sig) = (p.next()?.parse().ok()?, String::from_utf8(unhex(p.next()?)?).ok()?, unhex(p.next()?)?);
        let name = match p.next() { Some(n) => String::from_utf8(unhex(n)?).ok()?, None => String::new() };
        let mut m = Hmac::<Sha256>::new_from_slice(format!("ufoops-confirm:{}", self.key).as_bytes()).ok()?;
        m.update(signed(&email, &name, until).as_bytes());
        (p.next().is_none() && m.verify_slice(&sig).is_ok() && now() < until).then_some((email, name))
    }

    /// Step one: send the letter with the link.
    pub async fn ask(&self, s: &Site, email: &str, name: &str, ip: &str) -> Result<(), Refused> {
        let name = player(name);
        let email = address(email).ok_or(Refused::BadAddress)?;
        if !self.allow(format!("ip:{ip}"), 5, HOUR) { return Err(Refused::TooMany) }
        // Asking twice is fine, but it doesn't fill anybody's inbox.
        if !self.allow(format!("to:{email}"), 1, HOUR / 6) { return Ok(()) }
        if !self.allow("all".into(), self.per_day, HOUR * 24) { return Err(Refused::TooMany) }
        let link = s.abs(&format!("/confirm?t={}", self.token(&email, &name, now() + LINK_DAYS * 86400)));
        let page = letter(s, "mail-confirm", "Oop has a letter for you. Press the button to join the list.", "One click and you're on the list", html! {
            p style=(P) { "You asked UFOops to write when a new game or article comes out. Press the button so we know this address is yours." }
        }, "Yes, write to me", &link, pair("What we'll write about", [
            (s.asset("img/mail-tile-games.jpg"), "New games", None), (s.asset("img/mail-tile-posts.jpg"), "New articles", None),
        ].map(|(i, t, l)| (s.abs(&i), t, l)).as_slice()), html! { "Wasn't you? Do nothing, and you won't hear from us again." });
        let mut body = json!({"from": self.from, "to": [email], "subject": "Confirm your email for UFOops", "html": page.into_string(),
            "text": format!("You asked UFOops to write when a new game or article comes out.\n\nConfirm your address here:\n{link}\n\nWasn't you? Do nothing, and you won't hear from us again.")});
        if let Some(r) = &self.reply_to { body["reply_to"] = json!(r) }
        self.call(reqwest::Method::POST, "/emails", Some(body)).await.map(|_| ()).map_err(|(code, why)| {
            eprintln!("mail: confirmation not sent ({code}): {}", why.replace(&email, "<address>"));
            self.counts.lock().unwrap().remove(&format!("to:{email}"));
            Refused::Failed
        })
    }

    async fn list(&self) -> Result<&String, (u16, String)> {
        self.list.get_or_try_init(|| async {
            let all = self.call(reqwest::Method::GET, "/segments?limit=100", None).await?;
            if let Some(id) = all["data"].as_array().into_iter().flatten().find(|x| x["name"] == LIST).and_then(|x| x["id"].as_str()) { return Ok(id.to_string()) }
            let new = self.call(reqwest::Method::POST, "/segments", Some(json!({"name": LIST}))).await?;
            new["id"].as_str().map(String::from).ok_or((0, "no id for the new list".into()))
        }).await
    }

    /// Step two: the link was opened. None means the link is wrong or too old.
    pub async fn join(&self, token: &str) -> Option<Result<(), Refused>> {
        let (email, name) = self.read(token)?;
        let contact = |mut c: Value| { if !name.is_empty() { c["first_name"] = json!(name) } c };
        let done = async {
            let list = self.list().await?;
            // Creating someone who is already known can fail, so bring them back and add them to the list instead.
            if self.call(reqwest::Method::POST, "/contacts", Some(contact(json!({"email": email, "unsubscribed": false, "segments": [{"id": list}]})))).await.is_err() {
                self.call(reqwest::Method::PATCH, &format!("/contacts/{email}"), Some(contact(json!({"unsubscribed": false})))).await?;
                self.call(reqwest::Method::POST, &format!("/contacts/{email}/segments/{list}"), None).await?;
            }
            Ok::<_, (u16, String)>(())
        }.await;
        Some(done.map_err(|(code, why)| { eprintln!("mail: could not add a contact ({code}): {}", why.replace(&email, "<address>")); Refused::Failed }))
    }

    fn news(&self, s: &Site, what: &str, slug: &str) -> Result<(String, Markup), String> {
        match what {
            "game" => s.content.game(slug).map(|g| (format!("New game: {}", g.name), self.game_news(s, g))),
            "post" => s.content.post(slug).map(|p| (p.title.clone(), self.post_news(s, p))),
            _ => None,
        }.ok_or_else(|| format!("There is no {what} called {slug}."))
    }
    /// Sends the news to one address only, to see it in a real inbox first.
    pub async fn preview(&self, s: &Site, what: &str, slug: &str, to: &str) -> Result<String, String> {
        let (subject, page) = self.news(s, what, slug)?;
        let to = address(to).ok_or("That is not an email address.")?;
        let html = page.into_string().replace(WAY_OUT, &s.abs("/privacy"));
        self.call(reqwest::Method::POST, "/emails", Some(json!({"from": self.from, "to": [to], "subject": format!("[Test] {subject}"), "html": html}))).await
            .map_err(|(c, e)| format!("Resend said {c}: {e}"))?;
        Ok(format!("Sent a test of \"{subject}\"."))
    }
    /// Writes the news about a game or an article as a Resend broadcast. A draft, unless `send`.
    pub async fn announce(&self, s: &Site, what: &str, slug: &str, send: bool) -> Result<String, String> {
        if send && self.postal.is_none() { return Err("Set POSTAL_ADDRESS first: news by email must show a postal address.".into()) }
        let (subject, page) = self.news(s, what, slug)?;
        let list = self.list().await.map_err(|(c, e)| format!("Resend said {c}: {e}"))?;
        let mut body = json!({"segment_id": list, "from": self.from, "subject": subject, "name": format!("{what}: {slug}"), "html": page.into_string(), "send": send});
        if let Some(r) = &self.reply_to { body["reply_to"] = json!(r) }
        let b = self.call(reqwest::Method::POST, "/broadcasts", Some(body)).await.map_err(|(c, e)| format!("Resend said {c}: {e}"))?;
        Ok(format!("{} \"{subject}\": https://resend.com/broadcasts/{}", if send { "Sent" } else { "Draft ready" }, b["id"].as_str().unwrap_or("")))
    }
    fn goodbye(&self) -> Markup {
        html! {
            "You get this because you signed up on ufoops.com. "
            a href=(WAY_OUT) style="color:#f0dcc2" { "Unsubscribe" }
            @if let Some(a) = &self.postal { br; "UFOops, " (a) }
        }
    }
    fn game_news(&self, s: &Site, g: &Game) -> Markup {
        let link = s.abs(&format!("/games/{}", g.slug));
        letter(s, "mail-game", &g.tagline, &format!("{} just landed", g.name), html! {
            a href=(link) { img src=(cover(s, g)) alt=(g.name) width="544" style="display:block;width:100%;height:auto;border-radius:16px;margin:0 0 20px"; }
            p style=(P) { strong { (g.tagline) } }
            @if let Some(t) = g.about.first() { p style=(P) { (t) } }
        }, "Play it now", &link, html! {}, self.goodbye())
    }
    fn post_news(&self, s: &Site, p: &Post) -> Markup {
        let games: Vec<_> = s.content.games.iter().take(2).map(|g| (cover(s, g), g.name.as_str(), Some(s.abs(&format!("/games/{}", g.slug))))).collect();
        letter(s, "mail-post", &p.description, &p.title, html! { p style=(P) { (p.description) } }, "Read it", &s.abs(&format!("/blog/{}", p.slug)),
            pair("Or skip the reading and play", &games), self.goodbye())
    }
}

/// Resend swaps this for each reader's own link.
const WAY_OUT: &str = "{{{RESEND_UNSUBSCRIBE_URL}}}";
const P: &str = "margin:0 0 16px;font-size:18px;line-height:1.55;color:#2b1710";
const LOUD: &str = "font-family:Shrikhand,Georgia,serif;font-weight:900;color:#2b1710";
const CREAM: &str = "#fdf7ea";
const SOIL: &str = "#462415";

/// Some mail programs can't show WebP, so every game has a JPEG cover for letters.
fn cover(s: &Site, g: &Game) -> String { s.abs(&s.asset(&format!("img/mail-game-{}.jpg", g.slug))) }

/// Two pictures next to each other, under a small heading.
fn pair(title: &str, items: &[(String, &str, Option<String>)]) -> Markup {
    html! {
        h2 style=(format!("margin:36px 0 14px;font-size:22px;line-height:1.2;{LOUD}")) { (title) }
        table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed" { tr {
            @for (i, (picture, name, link)) in items.iter().enumerate() {
                @if i > 0 { td width="16" style="width:16px" {} }
                td valign="top" style="font-size:17px;line-height:1.3;font-weight:800;color:#2b1710" {
                    @let inside = html! { img src=(picture) alt="" width="264" style="display:block;width:100%;height:auto;border-radius:16px;margin:0 0 8px"; (name) };
                    @if let Some(l) = link { a href=(l) style="color:#2b1710;text-decoration:none" { (inside) } } @else { (inside) }
                }
            }
        } }
    }
}

/// Mail programs ignore most stylesheets, so every style sits on its element. Only the fonts are loaded, where that works.
#[allow(clippy::too_many_arguments)]
fn letter(s: &Site, scene: &str, teaser: &str, title: &str, body: Markup, button: &str, link: &str, more: Markup, small: Markup) -> Markup {
    let picture = |name: &str| s.abs(&s.asset(&format!("img/{name}.jpg")));
    let font = |name: &str, file: &str| format!("@font-face{{font-family:{name};font-weight:300 900;src:url({}) format('woff2')}}", s.abs(&s.asset(&format!("fonts/{file}.woff2"))));
    html! {
        (DOCTYPE)
        html lang="en" {
            head {
                meta charset="utf-8"; meta name="viewport" content="width=device-width,initial-scale=1";
                meta name="color-scheme" content="light only"; meta name="supported-color-schemes" content="light only";
                title { (title) }
                style { (PreEscaped(font("Shrikhand", "shrikhand") + &font("Figtree", "figtree"))) }
            }
            body style=(format!("margin:0;padding:0;background:{SOIL}")) {
                // The line that inboxes show after the subject.
                div style="display:none;max-height:0;overflow:hidden;opacity:0" { (teaser) }
                table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor=(SOIL) style=(format!("background:{SOIL}")) { tr { td align="center" {
                    table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;font-family:Figtree,'Trebuchet MS',Arial,sans-serif" {
                        tr { td bgcolor=(CREAM) style=(format!("background:{CREAM};font-size:0;line-height:0")) {
                            a href=(s.abs("/")) { img src=(picture(scene)) alt="UFOops" width="600" style="display:block;width:100%;height:auto;border:0"; }
                        } }
                        tr { td bgcolor=(CREAM) style=(format!("background:{CREAM};padding:30px 28px 14px")) {
                            h1 style=(format!("margin:0 0 16px;font-size:34px;line-height:1.12;{LOUD}")) { (title) }
                            (body)
                            table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:8px" { tr { td bgcolor="#e23b26" style="background:#e23b26;border-radius:16px;border-bottom:5px solid #a82213" {
                                a href=(link) style="display:inline-block;color:#ffffff;font-size:20px;line-height:1.2;font-weight:800;text-decoration:none;padding:16px 32px" { (button) }
                            } } }
                            (more)
                        } }
                        tr { td bgcolor=(CREAM) style=(format!("background:{CREAM};font-size:0;line-height:0")) {
                            img src=(picture("mail-end")) alt="" width="600" style="display:block;width:100%;height:auto;border:0";
                        } }
                        tr { td align="center" style="padding:6px 28px 40px;font-size:14px;line-height:1.6;color:#f0dcc2" { (small) } }
                    }
                } } }
            }
        }
    }
}

fn now() -> u64 { SystemTime::now().duration_since(UNIX_EPOCH).map_or(0, |d| d.as_secs()) }
fn hex(b: &[u8]) -> String { b.iter().map(|x| format!("{x:02x}")).collect() }
fn unhex(s: &str) -> Option<Vec<u8>> {
    (s.is_ascii() && s.len() % 2 == 0).then(|| (0..s.len()).step_by(2).map(|i| u8::from_str_radix(&s[i..i + 2], 16).ok()).collect())?
}

fn signed(email: &str, name: &str, until: u64) -> String {
    if name.is_empty() { format!("{until}:{email}") } else { format!("{until}:{email}:{name}") }
}

/// A player name as we keep it: 12 letters, digits, spaces and a few signs.
fn player(raw: &str) -> String {
    let clean: String = raw.trim().chars().filter(|c| c.is_alphanumeric() || " _-.'".contains(*c)).take(12).collect();
    clean.trim().to_string()
}

/// A plain sanity check. The letter itself proves that the address works.
fn address(raw: &str) -> Option<String> {
    let e = raw.trim().to_lowercase();
    let (name, host) = e.split_once('@')?;
    let ok = e.len() <= 254 && !name.is_empty() && name.len() <= 64
        && name.chars().all(|c| c.is_ascii_alphanumeric() || "._%+-'".contains(c))
        && host.contains('.') && host.split('.').all(|p| !p.is_empty() && p.chars().all(|c| c.is_ascii_alphanumeric() || c == '-'));
    ok.then_some(e)
}

#[cfg(test)]
impl Mail {
    pub fn fake(api: String) -> Self {
        Self::from_env(|k| match k { "RESEND_API_KEY" => Some("test".into()), "RESEND_API_URL" => Some(api.clone()), _ => None }).unwrap()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn links_cannot_be_forged_or_reused_late() {
        let m = Mail::fake(String::new());
        let good = m.token("a@b.co", "", now() + 60);
        assert_eq!(m.read(&good), Some(("a@b.co".into(), String::new())));
        let named = m.token("a@b.co", "Zoë", now() + 60);
        assert_eq!(m.read(&named), Some(("a@b.co".into(), "Zoë".into())));
        assert_eq!(m.read(&named.replace(&hex("Zoë".as_bytes()), &hex(b"Bob"))), None);
        assert_eq!(m.read(named.rsplit_once('.').unwrap().0), None);
        assert_eq!(m.read(&m.token("a@b.co", "", now() - 1)), None);
        assert_eq!(m.read(&good.replace(&hex(b"a@b.co"), &hex(b"x@b.co"))), None);
        for bad in ["", "1.2.3", "..", "é.é.é", "99999999999.61.zz"] { assert_eq!(m.read(bad), None, "{bad}") }
    }

    #[test]
    fn addresses() {
        for good in ["a@b.co", " Some.One+games@Mail.Example.org "] { assert!(address(good).is_some(), "{good}") }
        for bad in ["", "a", "a@b", "a@@b.co", "a b@c.de", "a@b..co", "a@b.co,c@d.co", "<a@b.co>", "a/b@c.de"] { assert!(address(bad).is_none(), "{bad}") }
    }
}
