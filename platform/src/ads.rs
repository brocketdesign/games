//! What fills an ad space. Order: Google AdSense if it is switched on, then an affiliate partner, then a house ad.
use crate::Site;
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
    let partners = &site.content.partners;
    let (image, title, text, button, href, label, rel) = if partners.is_empty() {
        let (i, t, x, b, h) = HOUSE[seed % HOUSE.len()];
        (i, t, x, b, h.to_string(), "Our own ad", None)
    } else {
        let p = &partners[seed % partners.len()];
        (p.image.as_str(), p.name.as_str(), p.text.as_str(), p.button.as_str(), format!("/go/{}", p.id), "Affiliate link: we may earn a commission", Some("sponsored nofollow noopener"))
    };
    html! {
        aside class=(class) aria-label="Advertisement" {
            img src=(site.asset(&format!("img/{image}.webp"))) alt="" width="900" height="900" loading="lazy";
            div {
                span.ad-label { (label) }
                p.ad-title { (title) }
                p { (text) }
                a.btn.btn-small href=(href) rel=[rel] target=[rel.map(|_| "_blank")] { (button) }
            }
        }
    }
}
