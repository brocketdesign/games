//! What fills an ad space. Order: Google AdSense if it is switched on, then an affiliate partner, then a house ad.
//! Under a game, a partner marked `under_games` comes before all of them.
use crate::{Site, content::Partner};
use maud::{Markup, html};

/// Set through environment variables, see platform/README.md.
pub struct AdSense {
    pub client: String,
    pub banner: String,
    pub tile: String,
}

impl AdSense {
    pub fn from_env(get: impl Fn(&str) -> Option<String>) -> Option<Self> {
        let client = get("ADSENSE_CLIENT").filter(|c| c.starts_with("ca-pub-") && c[7..].chars().all(|d| d.is_ascii_digit()))?;
        Some(Self { client, banner: get("ADSENSE_SLOT_BANNER")?, tile: get("ADSENSE_SLOT_TILE")? })
    }
}

#[derive(Clone, Copy, PartialEq)]
pub enum Shape {
    /// Wide strip under a game or inside an article.
    Banner,
    /// Same size as a game tile.
    Tile,
}

const HOUSE: [(&str, &str, &str, &str, &str); 3] = [
    ("ad-billboard", "This space is for rent", "It's a good space. A cow looks at it every day.", "Advertise here", "/advertise"),
    ("ad-cheese", "Hungry? So are they", "The queue at the Asteroid Grill is getting long. Someone should cook.", "Play Asteroid Grill", "/games/asteroid-grill"),
    ("ad-salesman", "One careful owner", "Slight crash damage. Smells of cow. The saucer isn't for sale, but this ad space is.", "Advertise here", "/advertise"),
];

/// `seed` picks which ad shows, so different pages show different ones.
pub fn ad(site: &Site, shape: Shape, seed: usize) -> Markup {
    let class = if shape == Shape::Banner { "ad ad-banner" } else { "ad ad-tile" };
    if let Some(a) = &site.adsense {
        let slot = if shape == Shape::Banner { &a.banner } else { &a.tile };
        return html! {
            aside class=(class) aria-label="Advertisement" {
                span.ad-label { "Advertisement" }
                ins.adsbygoogle style="display:block" data-ad-client=(a.client) data-ad-slot=(slot) data-ad-format=(if shape == Shape::Banner { "horizontal" } else { "rectangle" }) data-full-width-responsive="false" {}
            }
        };
    }
    let partners: Vec<_> = site.content.partners.iter().filter(|p| !p.under_games).collect();
    if !partners.is_empty() {
        return partner(site, class, partners[seed % partners.len()], false);
    }
    let (image, title, text, button, href) = HOUSE[seed % HOUSE.len()];
    html! {
        aside class=(class) aria-label="Advertisement" {
            img src=(site.asset(&format!("img/{image}.webp"))) alt="" width="900" height="900" loading="lazy";
            div {
                span.ad-label { "Our own ad" }
                p.ad-title { (title) }
                p { (text) }
                a.btn.btn-small href=(href) { (button) }
            }
        }
    }
}

/// The strip under a game: the partner kept for that place, if there is one.
pub fn under_game(site: &Site, seed: usize) -> Markup {
    match site.content.partners.iter().find(|p| p.under_games) {
        Some(p) => partner(site, "ad ad-banner ad-partner", p, true),
        None => ad(site, Shape::Banner, seed),
    }
}

/// Says that it's a partner link and where it goes before anyone clicks. It opens in a new tab, so a game stays open in this one.
fn partner(site: &Site, class: &str, p: &Partner, beside_game: bool) -> Markup {
    let href = if p.direct { p.url.clone() } else { format!("/go/{}", p.id) };
    html! {
        aside class=(class) aria-label="Advertisement" {
            img src=(site.asset(&format!("img/{}.webp", p.image))) alt="" width="900" height="900" loading="lazy";
            div {
                span.ad-label { "Ad · Partner link, we may earn a commission" }
                p.ad-title { (p.name) }
                p { (p.text) }
                div.ad-go {
                    a.btn.btn-small href=(href) rel="sponsored nofollow noopener" target="_blank" { (p.button) }
                    span { "Opens " (p.shop) " in a new tab." @if beside_game { " Your game stays open here." } }
                }
            }
        }
    }
}
