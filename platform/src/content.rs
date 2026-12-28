//! Loads everything an editor can change: content/games.toml, content/partners.toml and content/blog/*.md.
use pulldown_cmark::{Options, Parser, html};
use serde::Deserialize;
use std::{collections::HashMap, fs, path::Path};

#[derive(Deserialize)]
pub struct Game {
    pub slug: String,
    pub folder: String,
    pub name: String,
    pub genre: String,
    pub tagline: String,
    pub title: String,
    pub description: String,
    pub session: String,
    pub added: String,
    pub about: Vec<String>,
    pub controls: Vec<(String, String)>,
    pub tips: Vec<String>,
    pub faq: Vec<(String, String)>,
    pub guide: Option<String>,
}

#[derive(Deserialize)]
pub struct Soon {
    pub slug: String,
    pub name: String,
    pub line: String,
}

#[derive(Deserialize)]
pub struct Partner {
    pub id: String,
    pub name: String,
    pub text: String,
    pub button: String,
    pub image: String,
    pub url: String,
    /// The shop's name, so the ad can say where its button goes.
    pub shop: String,
    /// Shows under every game, ahead of any other ad, and nowhere else.
    #[serde(default)]
    pub under_games: bool,
    /// The button goes straight to `url` instead of through /go/<id>. Amazon doesn't pay for visitors sent through a redirect.
    #[serde(default)]
    pub direct: bool,
    /// A sentence the partner requires on the site. Shown at the bottom of every page.
    pub disclosure: Option<String>,
}

pub struct Post {
    pub slug: String,
    pub title: String,
    pub description: String,
    pub date: String,
    pub image: String,
    pub game: Option<String>,
    pub html: String,
    pub minutes: usize,
}

#[derive(Deserialize)]
struct Games {
    game: Vec<Game>,
    #[serde(default)]
    soon: Vec<Soon>,
}

#[derive(Deserialize, Default)]
struct Partners {
    #[serde(default)]
    partner: Vec<Partner>,
}

pub struct Content {
    pub games: Vec<Game>,
    pub soon: Vec<Soon>,
    pub partners: Vec<Partner>,
    /// Newest first.
    pub posts: Vec<Post>,
}

impl Content {
    pub fn load(root: &Path) -> Result<Self, String> {
        let read = |p: &str| fs::read_to_string(root.join(p)).map_err(|e| format!("{p}: {e}"));
        let games: Games = toml::from_str(&read("content/games.toml")?).map_err(|e| format!("games.toml: {e}"))?;
        let partners: Partners = toml::from_str(&read("content/partners.toml")?).map_err(|e| format!("partners.toml: {e}"))?;
        let mut posts = vec![];
        for entry in fs::read_dir(root.join("content/blog")).map_err(|e| e.to_string())? {
            let path = entry.map_err(|e| e.to_string())?.path();
            if path.extension().is_some_and(|x| x == "md") {
                let slug = path.file_stem().unwrap_or_default().to_string_lossy().into_owned();
                let text = fs::read_to_string(&path).map_err(|e| e.to_string())?;
                posts.push(parse_post(slug.clone(), &text).map_err(|e| format!("{slug}.md: {e}"))?);
            }
        }
        posts.sort_by(|a, b| b.date.cmp(&a.date).then(b.slug.cmp(&a.slug)));
        Ok(Self { games: games.game, soon: games.soon, partners: partners.partner, posts })
    }
    pub fn game(&self, slug: &str) -> Option<&Game> {
        self.games.iter().find(|g| g.slug == slug)
    }
    pub fn post(&self, slug: &str) -> Option<&Post> {
        self.posts.iter().find(|p| p.slug == slug)
    }
}

/// `key: value` lines, then `---`, then Markdown.
fn parse_post(slug: String, text: &str) -> Result<Post, String> {
    let (head, body) = text.split_once("\n---\n").ok_or("needs a --- line after the header")?;
    let meta: HashMap<&str, &str> = head.lines().filter_map(|l| l.split_once(": ")).map(|(k, v)| (k.trim(), v.trim())).collect();
    let get = |k: &str| meta.get(k).map(|v| v.to_string()).ok_or(format!("missing `{k}:`"));
    let mut out = String::new();
    html::push_html(&mut out, Parser::new_ext(body, Options::ENABLE_TABLES));
    Ok(Post {
        title: get("title")?,
        description: get("description")?,
        date: get("date")?,
        image: get("image")?,
        game: get("game").ok(),
        html: out.replace("<table>", "<div class=\"table\"><table>").replace("</table>", "</table></div>"),
        minutes: body.split_whitespace().count().div_ceil(220),
        slug,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn all_content_loads_and_links_up() {
        let root = Path::new(env!("CARGO_MANIFEST_DIR"));
        let c = Content::load(root).unwrap();
        let img = |n: &str| assert!(root.join(format!("static/img/{n}.webp")).exists(), "missing picture {n}");
        for g in &c.games {
            img(&format!("game-{}", g.slug));
            img(&format!("icon-{}", g.slug));
            assert!(root.join(format!("static/video/{}.mp4", g.slug)).exists());
            assert!(root.join(format!("../{}/index.html", g.folder)).exists());
            assert!(g.title.len() <= 65 && g.description.len() <= 160, "{}: too long for a search result", g.slug);
            if let Some(p) = &g.guide {
                assert!(c.post(p).is_some());
            }
        }
        for s in &c.soon {
            img(&format!("soon-{}", s.slug));
        }
        for p in &c.partners {
            img(&p.image);
            assert!(p.url.starts_with("https://"));
            if p.url.contains("amazon.") {
                assert!(p.direct && p.url.contains("tag=") && p.disclosure.is_some(), "{}: Amazon needs a direct link, our tag and its sentence", p.id);
            }
        }
        for p in &c.posts {
            img(&p.image);
            assert!(p.description.len() <= 160, "{}: description too long", p.slug);
            if let Some(g) = &p.game {
                assert!(c.game(g).is_some());
            }
        }
    }

    #[test]
    fn a_post_without_a_header_is_refused() {
        assert!(parse_post("x".into(), "just text").is_err());
        assert!(parse_post("x".into(), "title: Hi\n---\ntext").is_err());
    }
}
