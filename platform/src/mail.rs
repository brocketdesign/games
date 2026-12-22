//! Sign-ups for news by email. Resend keeps the list and sends the mail; we store nothing here.
//! Someone types an address, gets a letter with a signed link, and joins the list only after opening that link.
use crate::{Site, content::{Game, Post}};
use hmac::{Hmac, Mac};
use maud::{DOCTYPE, Markup, html};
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

    fn sign(&self, email: &str, until: u64) -> String {
        let mut m = Hmac::<Sha256>::new_from_slice(format!("ufoops-confirm:{}", self.key).as_bytes()).expect("any length works");
        m.update(format!("{until}:{email}").as_bytes());
        hex(&m.finalize().into_bytes())
    }
    fn token(&self, email: &str, until: u64) -> String {
        format!("{until}.{}.{}", hex(email.as_bytes()), self.sign(email, until))
    }
    fn read(&self, token: &str) -> Option<String> {
        let mut p = token.split('.');
        let (until, email, sig) = (p.next()?.parse().ok()?, String::from_utf8(unhex(p.next()?)?).ok()?, unhex(p.next()?)?);
        let mut m = Hmac::<Sha256>::new_from_slice(format!("ufoops-confirm:{}", self.key).as_bytes()).ok()?;
        m.update(format!("{until}:{email}").as_bytes());
        (p.next().is_none() && m.verify_slice(&sig).is_ok() && now() < until).then_some(email)
    }

    /// Step one: send the letter with the link.
    pub async fn ask(&self, s: &Site, email: &str, ip: &str) -> Result<(), Refused> {
        let email = address(email).ok_or(Refused::BadAddress)?;
        if !self.allow(format!("ip:{ip}"), 5, HOUR) { return Err(Refused::TooMany) }
        // Asking twice is fine, but it doesn't fill anybody's inbox.
        if !self.allow(format!("to:{email}"), 1, HOUR / 6) { return Ok(()) }
        if !self.allow("all".into(), self.per_day, HOUR * 24) { return Err(Refused::TooMany) }
        let link = s.abs(&format!("/confirm?t={}", self.token(&email, now() + LINK_DAYS * 86400)));
        let page = letter(s, "mail-confirm", "One click and you're on the list", html! {
            p style=(P) { "You asked UFOops to write when a new game or article comes out. Press the button so we know this address is yours." }
        }, "Yes, write to me", &link, html! { "Wasn't you? Do nothing, and you won't hear from us again." });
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
        let email = self.read(token)?;
        let done = async {
            let list = self.list().await?;
            // Creating someone who is already known can fail, so bring them back and add them to the list instead.
            if self.call(reqwest::Method::POST, "/contacts", Some(json!({"email": email, "unsubscribed": false, "segments": [{"id": list}]}))).await.is_err() {
                self.call(reqwest::Method::PATCH, &format!("/contacts/{email}"), Some(json!({"unsubscribed": false}))).await?;
                self.call(reqwest::Method::POST, &format!("/contacts/{email}/segments/{list}"), None).await?;
            }
            Ok::<_, (u16, String)>(())
        }.await;
        Some(done.map_err(|(code, why)| { eprintln!("mail: could not add a contact ({code}): {}", why.replace(&email, "<address>")); Refused::Failed }))
    }

    /// Writes the news about a game or an article as a Resend broadcast. A draft, unless `send`.
    pub async fn announce(&self, s: &Site, what: &str, slug: &str, send: bool) -> Result<String, String> {
        if send && self.postal.is_none() { return Err("Set POSTAL_ADDRESS first: news by email must show a postal address.".into()) }
        let (subject, page) = match what {
            "game" => s.content.game(slug).map(|g| (format!("New game: {}", g.name), self.game_news(s, g))),
            "post" => s.content.post(slug).map(|p| (p.title.clone(), self.post_news(s, p))),
            _ => None,
        }.ok_or_else(|| format!("There is no {what} called {slug}."))?;
        let list = self.list().await.map_err(|(c, e)| format!("Resend said {c}: {e}"))?;
        let mut body = json!({"segment_id": list, "from": self.from, "subject": subject, "name": format!("{what}: {slug}"), "html": page.into_string(), "send": send});
        if let Some(r) = &self.reply_to { body["reply_to"] = json!(r) }
        let b = self.call(reqwest::Method::POST, "/broadcasts", Some(body)).await.map_err(|(c, e)| format!("Resend said {c}: {e}"))?;
        Ok(format!("{} \"{subject}\": https://resend.com/broadcasts/{}", if send { "Sent" } else { "Draft ready" }, b["id"].as_str().unwrap_or("")))
    }
    fn goodbye(&self) -> Markup {
        html! {
            "You get this because you signed up on ufoops.com. "
            a href="{{{RESEND_UNSUBSCRIBE_URL}}}" style="color:#e2c9ab" { "Unsubscribe" }
            @if let Some(a) = &self.postal { br; "UFOops, " (a) }
        }
    }
    fn game_news(&self, s: &Site, g: &Game) -> Markup {
        letter(s, "mail-game", &format!("{} is out", g.name), html! { p style=(P) { strong { (g.tagline) } } @if let Some(t) = g.about.first() { p style=(P) { (t) } } },
            "Play it now", &s.abs(&format!("/games/{}", g.slug)), self.goodbye())
    }
    fn post_news(&self, s: &Site, p: &Post) -> Markup {
        letter(s, "mail-post", &p.title, html! { p style=(P) { (p.description) } }, "Read it", &s.abs(&format!("/blog/{}", p.slug)), self.goodbye())
    }
}

const P: &str = "margin:0 0 16px;font-size:17px;line-height:1.55;color:#2b1710";

/// Mail programs ignore stylesheets, so every style sits on its element.
fn letter(s: &Site, picture: &str, title: &str, body: Markup, button: &str, link: &str, small: Markup) -> Markup {
    html! {
        (DOCTYPE)
        html lang="en" {
            head { meta charset="utf-8"; meta name="viewport" content="width=device-width"; meta name="color-scheme" content="light"; title { (title) } }
            body style="margin:0;padding:0;background:#3b2015" {
                table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#3b2015" { tr { td align="center" style="padding:28px 14px" {
                    table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;font-family:Figtree,'Trebuchet MS',Arial,sans-serif" {
                        tr { td align="center" style="padding:0 0 18px" { a href=(s.abs("/")) style="font:italic 900 30px Georgia,serif;color:#fffaf0;text-decoration:none" { "UFOops" } } }
                        tr { td style="background:#fffaf0;border-radius:22px;overflow:hidden" {
                            img src=(s.abs(&s.asset(&format!("img/{picture}.jpg")))) alt="" width="520" style="display:block;width:100%;height:auto;border-radius:22px 22px 0 0";
                            div style="padding:26px 28px 30px" {
                                h1 style="margin:0 0 14px;font:italic 900 29px/1.15 Georgia,serif;color:#2b1710" { (title) }
                                (body)
                                a href=(link) style="display:inline-block;margin-top:6px;background:#e23b26;color:#ffffff;font-size:18px;font-weight:800;text-decoration:none;padding:14px 26px;border-radius:14px" { (button) }
                            }
                        } }
                        tr { td align="center" style="padding:18px 12px 0;font-size:14px;line-height:1.5;color:#e2c9ab" { (small) } }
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
        let good = m.token("a@b.co", now() + 60);
        assert_eq!(m.read(&good).as_deref(), Some("a@b.co"));
        assert_eq!(m.read(&m.token("a@b.co", now() - 1)), None);
        assert_eq!(m.read(&good.replace(&hex(b"a@b.co"), &hex(b"x@b.co"))), None);
        for bad in ["", "1.2.3", "..", "é.é.é", "99999999999.61.zz"] { assert_eq!(m.read(bad), None, "{bad}") }
    }

    #[test]
    fn addresses() {
        for good in ["a@b.co", " Some.One+games@Mail.Example.org "] { assert!(address(good).is_some(), "{good}") }
        for bad in ["", "a", "a@b", "a@@b.co", "a b@c.de", "a@b..co", "a@b.co,c@d.co", "<a@b.co>", "a/b@c.de"] { assert!(address(bad).is_none(), "{bad}") }
    }
}
