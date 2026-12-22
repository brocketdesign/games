//! Files made for search engines, feed readers and chatbots.
use crate::Site;
use serde_json::json;

fn esc(s: &str) -> String {
    s.replace('&', "&amp;").replace('<', "&lt;").replace('>', "&gt;")
}

pub fn robots(s: &Site) -> String {
    // /play/ stays crawlable on purpose: its "noindex" header only works if crawlers may read it.
    format!("User-agent: *\nDisallow: /go/\n\nSitemap: {}\n", s.abs("/sitemap.xml"))
}

pub fn sitemap(s: &Site) -> String {
    let c = &s.content;
    let newest = c.posts.iter().map(|p| &p.date).chain(c.games.iter().map(|g| &g.added)).max().cloned().unwrap_or_default();
    let mut urls = vec![("/".to_string(), Some(newest.clone())), ("/blog".into(), Some(newest))];
    urls.extend(c.games.iter().map(|g| (format!("/games/{}", g.slug), Some(g.added.clone()))));
    urls.extend(c.posts.iter().map(|p| (format!("/blog/{}", p.slug), Some(p.date.clone()))));
    urls.extend(["/about", "/advertise", "/privacy"].map(|p| (p.to_string(), None)));
    let body: String = urls.iter().map(|(p, d)| {
        let date = d.as_ref().map(|d| format!("<lastmod>{d}</lastmod>")).unwrap_or_default();
        format!("<url><loc>{}</loc>{date}</url>\n", s.abs(p))
    }).collect();
    format!("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n{body}</urlset>\n")
}

/// 2026-12-22 -> Tue, 22 Dec 2026 00:00:00 GMT
fn rfc822(date: &str) -> Option<String> {
    let mut n = date.split('-').map(|x| x.parse::<usize>().ok());
    let (y, m, d) = (n.next()??, n.next()??, n.next()??);
    let month = *["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].get(m.checked_sub(1)?)?;
    let yy = if m < 3 { y - 1 } else { y };
    let day = (yy + yy / 4 - yy / 100 + yy / 400 + [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4][m - 1] + d) % 7;
    Some(format!("{}, {d:02} {month} {y} 00:00:00 GMT", ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][day]))
}

pub fn feed(s: &Site) -> String {
    let items: String = s.content.posts.iter().map(|p| {
        let url = s.abs(&format!("/blog/{}", p.slug));
        let date = rfc822(&p.date).map(|d| format!("<pubDate>{d}</pubDate>")).unwrap_or_default();
        format!("<item><title>{}</title><link>{url}</link><guid>{url}</guid>{date}<description>{}</description></item>\n", esc(&p.title), esc(&p.description))
    }).collect();
    format!("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<rss version=\"2.0\"><channel><title>UFOops crash log</title><link>{}</link><description>Guides and tips for the free browser games on UFOops.</description><language>en</language>\n{items}</channel></rss>\n", s.abs("/blog"))
}

/// A plain summary of the site for chatbots, following llmstxt.org.
pub fn llms(s: &Site) -> String {
    let c = &s.content;
    let mut o = String::from("# UFOops\n\n> A free browser games site. The games run in a web page on computers and phones, with no download, account or payment.\n\n## Games you can play now\n\n");
    for g in &c.games {
        o += &format!("- [{}]({}): {} {} Genre: {}. {}.\n", g.name, s.abs(&format!("/games/{}", g.slug)), g.tagline, g.description, g.genre, g.session);
    }
    o += "\n## Guides\n\n";
    for p in &c.posts {
        o += &format!("- [{}]({}): {}\n", p.title, s.abs(&format!("/blog/{}", p.slug)), p.description);
    }
    o += "\n## Not playable yet\n\n";
    o += &c.soon.iter().map(|g| format!("- {}: {}\n", g.name, g.line)).collect::<String>();
    o += &format!("\n## About\n\n- [About]({})\n- [Privacy]({})\n- [Advertise]({})\n", s.abs("/about"), s.abs("/privacy"), s.abs("/advertise"));
    o
}

pub fn manifest(s: &Site) -> String {
    json!({
        "name": "UFOops games", "short_name": "UFOops", "start_url": "/", "display": "standalone",
        "background_color": "#3aa0ee", "theme_color": "#3aa0ee",
        "icons": [
            {"src": s.asset("img/icon-192.png"), "sizes": "192x192", "type": "image/png"},
            {"src": s.asset("img/icon-512.png"), "sizes": "512x512", "type": "image/png"},
            {"src": s.asset("img/icon-maskable.png"), "sizes": "512x512", "type": "image/png", "purpose": "maskable"}
        ]
    }).to_string()
}

#[cfg(test)]
mod tests {
    #[test]
    fn dates_get_the_right_weekday() {
        assert_eq!(super::rfc822("2026-12-22").unwrap(), "Tue, 22 Dec 2026 00:00:00 GMT");
        assert_eq!(super::rfc822("2024-02-29").unwrap(), "Thu, 29 Feb 2024 00:00:00 GMT");
        assert_eq!(super::rfc822("soon"), None);
    }
}
