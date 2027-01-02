//! Every page of the site.
use crate::{
    Site,
    ads::{Shape, ad},
    content::{Game, Post},
    plays, votes,
};
use maud::{DOCTYPE, Markup, PreEscaped, html};
use serde_json::{Value, json};

const ISSUES: &str = "https://github.com/brocketdesign/games/issues";

struct Page<'a> {
    title: &'a str,
    description: &'a str,
    path: String,
    image: String,
    /// "website" or "article"
    kind: &'a str,
    /// Extra class on <body>.
    class: &'a str,
    data: Vec<Value>,
}

impl<'a> Page<'a> {
    fn new(s: &Site, title: &'a str, description: &'a str, path: impl Into<String>) -> Self {
        Self { title, description, path: path.into(), image: s.asset("img/share.jpg"), kind: "website", class: "paper", data: vec![] }
    }
}

fn layout(s: &Site, p: Page, main: Markup) -> Markup {
    let url = s.abs(&p.path);
    html! {
        (DOCTYPE)
        html lang="en" {
            head {
                meta charset="utf-8";
                meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover";
                title { (p.title) }
                meta name="description" content=(p.description);
                link rel="canonical" href=(url);
                meta property="og:type" content=(p.kind);
                meta property="og:site_name" content="UFOops";
                meta property="og:title" content=(p.title);
                meta property="og:description" content=(p.description);
                meta property="og:url" content=(url);
                meta property="og:image" content=(s.abs(&p.image));
                meta name="twitter:card" content="summary_large_image";
                meta name="theme-color" content="#3aa0ee";
                link rel="icon" href="/favicon.ico" sizes="48x48";
                link rel="icon" type="image/png" href=(s.asset("img/icon-192.png")) sizes="192x192";
                link rel="apple-touch-icon" href=(s.asset("img/icon-180.png"));
                link rel="manifest" href="/manifest.webmanifest";
                link rel="alternate" type="application/rss+xml" title="UFOops crash log" href="/feed.xml";
                link rel="preload" as="font" type="font/woff2" href="/static/fonts/shrikhand.woff2" crossorigin;
                link rel="preload" as="font" type="font/woff2" href="/static/fonts/figtree.woff2" crossorigin;
                link rel="stylesheet" href=(s.asset("site.css"));
                script defer src=(s.asset("site.js")) {}
                script defer src=(s.asset("visits.js")) {}
                @if let Some(a) = &s.adsense {
                    script async crossorigin="anonymous" src={"https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" (a.client)} {}
                }
                @for d in &p.data {
                    script type="application/ld+json" { (PreEscaped(d.to_string().replace('<', "\\u003c"))) }
                }
            }
            body class=(p.class) {
                a.skip href="#main" { "Skip to the games" }
                header.top {
                    a.logo href="/" aria-label="UFOops home" {
                        img src=(s.asset("img/face.webp")) alt="" width="374" height="440";
                        span { "UFOops" }
                    }
                    nav aria-label="Main" {
                        a href="/#games" { "Games" }
                        a href="/#soon" { "Soon" }
                        a href="/blog" { "Blog" }
                    }
                }
                main #main { (main) }
                footer {
                    div.wrap {
                        img.buried src=(s.asset("img/oop-bucket.webp")) alt="An alien with its head stuck in a milk bucket" width="292" height="432" loading="lazy";
                        div {
                            p.foot-title { "Sorry about the field." }
                            p { "UFOops makes free games you play in your browser." }
                        }
                        ul {
                            @for g in &s.content.games { li { a href={"/games/" (g.slug)} { (g.name) } } }
                            li { a href="/blog" { "Blog" } }
                        }
                        ul {
                            li { a href="/about" { "About and contact" } }
                            li { a href="/advertise" { "Advertise" } }
                            li { a href="/privacy" { "Privacy" } }
                            @if s.mail.is_some() { li { button.link type="button" data-mail { "New games by email" } } }
                        }
                    }
                }
                @if s.mail.is_some() { (popups(s)) }
            }
        }
    }
}

/// The three sign-up pop-ups. site.js decides when they open.
fn popups(s: &Site) -> Markup {
    let form = |id: &str, button: &str, named: bool| html! {
        form.mail-form novalidate {
            @if named {
                label for={(id) "-name"} { "Player name" }
                input.name id={(id) "-name"} name="player" type="text" autocomplete="nickname" placeholder="Moo Skywalker" maxlength="12" required;
            }
            label for={(id) "-mail"} { "Your email" }
            div.row {
                input id={(id) "-mail"} name="email" type="email" autocomplete="email" inputmode="email" placeholder="you@example.com" maxlength="254" required;
                button.btn type="submit" { (button) }
            }
            input.trap name="website" tabindex="-1" autocomplete="off" aria-hidden="true";
            p.oops role="alert" {}
        }
    };
    let sent = |back: &str| html! {
        div.sent hidden {
            img src=(s.asset("img/pop-sent.webp")) alt="" width="880" height="880" loading="lazy";
            div {
                h2 tabindex="-1" { "The goose is on its way" }
                p { "It's carrying a letter to " strong {} ". Press the button in it and you're on the list. If it's not there in a few minutes, look in your spam folder." }
                button.btn type="button" data-close { (back) }
            }
        }
    };
    html! {
        dialog.pop #pop-hello aria-labelledby="hello-h" {
            button.shut type="button" data-close aria-label="Close" {}
            div.ask {
                img src=(s.asset("img/pop-hello.webp")) alt="" width="880" height="880" loading="lazy";
                div {
                    h2 #hello-h { "Get mail from a crashed alien" }
                    p { "Oop writes when a new game lands or there's a new article to read." }
                    (form("hello", "Write to me", false))
                    p.small { "You can stop it with one click. " a href="/privacy" { "Privacy" } }
                }
            }
            (sent("Back to the games"))
        }
        dialog.pop #pop-bye aria-labelledby="bye-h" {
            button.shut type="button" data-close aria-label="Close" {}
            div.ask {
                img src=(s.asset("img/pop-bye.webp")) alt="" width="880" height="880" loading="lazy";
                div {
                    h2 #bye-h { "Leaving? Oop is fine. Totally fine." }
                    p { "Leave your email and we'll tell you when the next game is ready." }
                    (form("bye", "Tell me", false))
                    p.small { button.link type="button" data-close { "No thanks, let go of my leg" } " " a href="/privacy" { "Privacy" } }
                }
            }
            (sent("Back to the games"))
        }
        dialog.pop #pop-crew aria-labelledby="crew-h" {
            button.shut type="button" data-close aria-label="Close" {}
            div.ask {
                img src=(s.asset("img/pop-joined.webp")) alt="" width="880" height="880" loading="lazy";
                div {
                    h2 #crew-h { "Second game? You're crew now" }
                    p { "Tell Oop what to call you, and we'll write when a new game lands." }
                    (form("crew", "Join the crew", true))
                    p.small { button.link type="button" data-close { "Skip and play" } " " a href="/privacy" { "Privacy" } }
                }
            }
            (sent("Play"))
        }
    }
}

fn game_card(s: &Site, g: &Game, eager: bool) -> Markup {
    let played = s.plays.of(&g.slug);
    html! {
        a.game-card href={"/games/" (g.slug)} {
            div.pic {
                img src=(s.asset(&format!("img/game-{}.webp", g.slug))) alt={(g.name) " artwork"} width="960" height="720" loading=(if eager { "eager" } else { "lazy" });
                video muted loop playsinline preload="none" data-src=(s.asset(&format!("video/{}.mp4", g.slug))) aria-hidden="true" {}
                @if played > 0 { span.tag.plays { (plays::label(played)) } }
            }
            div.info {
                div {
                    h3 { (g.name) }
                    p { (g.tagline) }
                }
                span.btn { "Play" }
            }
        }
    }
}

fn post_card(s: &Site, p: &Post) -> Markup {
    html! {
        a.post-card href={"/blog/" (p.slug)} {
            img src=(s.asset(&format!("img/{}.webp", p.image))) alt="" width="900" height="900" loading="lazy";
            h3 { (p.title) }
            p { (p.description) }
        }
    }
}

fn faq_data(faq: &[(String, String)]) -> Value {
    json!({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": faq.iter().map(|(q, a)| json!({
        "@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}
    })).collect::<Vec<_>>()})
}

fn faq_list(faq: &[(String, String)]) -> Markup {
    html! { div.faq { @for (q, a) in faq { details { summary { (q) } p { (a) } } } } }
}

fn crumbs(s: &Site, path: &[(&str, &str)]) -> Value {
    json!({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": path.iter().enumerate().map(|(i, (n, p))| json!({
        "@type": "ListItem", "position": i + 1, "name": n, "item": s.abs(p)
    })).collect::<Vec<_>>()})
}

pub fn home(s: &Site) -> Markup {
    let c = &s.content;
    let faq: Vec<(String, String)> = [
        ("Are the games really free?", "Yes. You don't pay, and nothing in the games is for sale. The site is paid for by ads."),
        ("Do I have to download anything or sign up?", "No. The games run in the page. There are no accounts."),
        ("Do they work on a phone?", "Yes. Both games are made for mouse, keyboard and touch."),
        ("When are the other games coming?", "You decide the order. Vote for a game under “Still being dug out”, and we make the one with the most votes first."),
    ].map(|(q, a)| (q.to_string(), a.to_string())).to_vec();
    let mut p = Page::new(s, "UFOops: free browser games, no download", "Play free, funny browser games on your computer or phone. No download, no account. Eat a city as a black hole or run a grill on an asteroid.", "/");
    p.class = "home";
    p.data = vec![
        json!({"@context": "https://schema.org", "@type": "WebSite", "name": "UFOops", "url": s.abs("/"), "description": p.description}),
        json!({"@context": "https://schema.org", "@type": "Organization", "name": "UFOops", "url": s.abs("/"), "logo": s.abs(&s.asset("img/icon-512.png"))}),
        json!({"@context": "https://schema.org", "@type": "ItemList", "itemListElement": c.games.iter().enumerate().map(|(i, g)| json!({
            "@type": "ListItem", "position": i + 1, "name": g.name, "url": s.abs(&format!("/games/{}", g.slug))})).collect::<Vec<_>>()}),
        faq_data(&faq),
    ];
    layout(s, p, html! {
        section.hero {
            div.scene #scene {
                picture {
                    source media="(max-width: 760px)" srcset=(s.asset("img/hero-small.webp"));
                    img.field src=(s.asset("img/hero.webp")) alt="A farm with a long skid mark ending in a crater" width="2400" height="1200" fetchpriority="high";
                }
                button.cow type="button" data-poke="cow" aria-label="Poke the floating cow" { img src=(s.asset("img/cow.webp")) alt="" width="448" height="452"; }
                button.wreck type="button" data-poke="wreck" aria-label="Knock on the crashed saucer" { img src=(s.asset("img/wreck.webp")) alt="" width="460" height="342"; }
                button.oop type="button" data-poke="oop" aria-label="Say hello to Oop, the alien" { img src=(s.asset("img/oop.webp")) alt="" width="372" height="450"; }
                p.bubble #bubble role="status" { "Oops." }
            }
            div.hero-text {
                h1 { "Free browser games. " span { "Terrible parking." } }
                p { "No download, no account. Pick one and play." }
            }
        }
        section.games #games aria-labelledby="games-h" {
            div.wrap {
                h2.sr #games-h { "Games you can play now" }
                div.game-row { @for g in &c.games { (game_card(s, g, true)) } }
            }
        }
        section.soon #soon {
            div.wrap {
                div.head {
                    img src=(s.asset("img/oop-fix.webp")) alt="" width="356" height="460" loading="lazy";
                    div {
                        h2 { "Still being dug out" }
                        p { "These games aren't ready to play yet. Vote for one: we make the game with the most votes next." }
                    }
                }
                ul.soon-grid #votes {
                    @for (i, (g, n)) in c.soon.iter().zip(s.votes.count(&c.soon)).enumerate() {
                        @if i == 4 { li { (ad(s, Shape::Tile, 0)) } }
                        li.soon-card {
                            div.pic {
                                img src=(s.asset(&format!("img/soon-{}.webp", g.slug))) alt="" width="640" height="479" loading="lazy";
                                span.tag { "Coming soon" }
                            }
                            h3 { (g.name) }
                            p { (g.line) }
                            div.vote data-vote=(g.slug) {
                                button.btn.btn-small type="button" aria-pressed="false" aria-label={"Vote for " (g.name)} { "Vote" }
                                span { (votes::label(n)) }
                            }
                        }
                    }
                }
                p.vote-note #vote-note role="status" {}
            }
        }
        section.blog {
            div.wrap {
                div.head {
                    img src=(s.asset("img/handbook.webp")) alt="" width="460" height="384" loading="lazy";
                    div { h2 { "The crash log" } p { "Guides from a crew that learned the hard way." } }
                }
                div.post-row { @for p in c.posts.iter().take(3) { (post_card(s, p)) } }
            }
        }
        section.questions {
            div.wrap.split {
                div {
                    h2 { "Questions we get through the hatch" }
                    img src=(s.asset("img/captain.webp")) alt="The ship's captain, a round purple alien with a moustache, looking unimpressed" width="460" height="452" loading="lazy";
                }
                (faq_list(&faq))
            }
        }
    })
}

pub fn game(s: &Site, g: &Game) -> Markup {
    let path = format!("/games/{}", g.slug);
    let poster = s.asset(&format!("img/game-{}.webp", g.slug));
    let index = s.content.games.iter().position(|x| x.slug == g.slug).unwrap_or(0);
    let mut p = Page::new(s, &g.title, &g.description, &path);
    p.class = "theatre";
    p.image = poster.clone();
    p.data = vec![
        json!({"@context": "https://schema.org", "@type": ["VideoGame", "WebApplication"], "name": g.name, "url": s.abs(&path), "description": g.description,
            "image": s.abs(&poster), "genre": g.genre, "gamePlatform": "Web browser", "applicationCategory": "Game", "operatingSystem": "Any", "inLanguage": "en",
            "datePublished": g.added, "isAccessibleForFree": true, "publisher": {"@type": "Organization", "name": "UFOops", "url": s.abs("/")},
            "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}}),
        crumbs(s, &[("Games", "/"), (&g.name, &path)]),
        faq_data(&g.faq),
    ];
    layout(s, p, html! {
        section.stage-area {
            div.stage #stage data-src={"/play/" (g.slug) "/"} data-name=(g.name) {
                button.cover type="button" #cover {
                    img src=(poster) alt="" width="960" height="720" fetchpriority="high";
                    span.btn.btn-big { "Play" }
                }
                noscript { a.btn href={"/play/" (g.slug) "/"} { "Open the game" } }
                button.leave #leave type="button" hidden { "Leave game" }
            }
            div.bar {
                img src=(s.asset(&format!("img/icon-{}.webp", g.slug))) alt="" width="160" height="160";
                div { h1 { (g.name) } p { (g.tagline) } }
                div.tools {
                    button.btn.btn-small.quiet type="button" #share { "Share" }
                    button.btn.btn-small.quiet type="button" #full { "Full screen" }
                }
            }
        }
        div.wrap.after {
            (ad(s, Shape::Banner, index + 1))
            div.columns {
                article {
                    h2 { "What it's about" }
                    @for t in &g.about { p { (t) } }
                    h2 { "Tips from the crew" }
                    ul { @for t in &g.tips { li { (t) } } }
                    @if let Some(post) = g.guide.as_ref().and_then(|x| s.content.post(x)) {
                        p { a href={"/blog/" (post.slug)} { (post.title) } }
                    }
                    h2 { "Questions" }
                    (faq_list(&g.faq))
                }
                div.facts {
                    h2 { "Controls" }
                    dl { @for (k, v) in &g.controls { dt { (k) } dd { (v) } } }
                    dl.meta { dt { "Type" } dd { (g.genre) } dt { "Length" } dd { (g.session) } }
                }
            }
            h2 { "Play something else" }
            div.game-row.small {
                @for o in s.content.games.iter().filter(|o| o.slug != g.slug) { (game_card(s, o, false)) }
                @for o in s.content.soon.iter().skip(index * 2).take(2) {
                    div.soon-card {
                        div.pic { img src=(s.asset(&format!("img/soon-{}.webp", o.slug))) alt="" width="640" height="479" loading="lazy"; span.tag { "Coming soon" } }
                        h3 { (o.name) } p { (o.line) }
                    }
                }
            }
        }
    })
}

pub fn blog(s: &Site) -> Markup {
    let p = Page::new(s, "The crash log: browser game guides and tips | UFOops", "Guides, build orders and tips for the free browser games on UFOops, written from how the games actually work.", "/blog");
    layout(s, p, html! {
        div.wrap.page {
            div.head {
                img src=(s.asset("img/handbook.webp")) alt="" width="460" height="384";
                div { h1 { "The crash log" } p { "Guides and tips for our games, and for playing in a browser in general." } }
            }
            div.post-row { @for p in &s.content.posts { (post_card(s, p)) } }
        }
    })
}

pub fn post(s: &Site, post: &Post) -> Markup {
    let path = format!("/blog/{}", post.slug);
    let image = s.asset(&format!("img/{}.webp", post.image));
    let title = format!("{} | UFOops", post.title);
    let mut p = Page::new(s, &title, &post.description, &path);
    p.kind = "article";
    p.image = image.clone();
    p.data = vec![
        json!({"@context": "https://schema.org", "@type": "BlogPosting", "headline": post.title, "description": post.description, "image": s.abs(&image),
            "datePublished": post.date, "mainEntityOfPage": s.abs(&path), "inLanguage": "en",
            "author": {"@type": "Organization", "name": "UFOops", "url": s.abs("/about")}, "publisher": {"@type": "Organization", "name": "UFOops", "url": s.abs("/")}}),
        crumbs(s, &[("Blog", "/blog"), (&post.title, &path)]),
    ];
    let game = post.game.as_ref().and_then(|g| s.content.game(g));
    layout(s, p, html! {
        article.wrap.page.post {
            img.cover-pic src=(image) alt="" width="900" height="900" fetchpriority="high";
            h1 { (post.title) }
            p.byline { time datetime=(post.date) { (long_date(&post.date)) } ", " (post.minutes) " minute read" }
            div.prose { (PreEscaped(&post.html)) }
            @if let Some(g) = game { div.game-row.small.one { (game_card(s, g, false)) } }
            (ad(s, Shape::Banner, post.slug.len()))
            h2 { "More from the crash log" }
            div.post-row { @for o in s.content.posts.iter().filter(|o| o.slug != post.slug).take(3) { (post_card(s, o)) } }
        }
    })
}

fn long_date(d: &str) -> String {
    const M: [&str; 12] = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    let n: Vec<usize> = d.split('-').filter_map(|x| x.parse().ok()).collect();
    match n[..] {
        [y, m @ 1..=12, day] => format!("{day} {} {y}", M[m - 1]),
        _ => d.to_string(),
    }
}

fn contact(s: &Site) -> Markup {
    html! {
        @if let Some(m) = &s.contact { "at " a href={"mailto:" (m)} { (m) } }
        @else { "on " a href=(ISSUES) { "our GitHub page" } }
    }
}

pub fn about(s: &Site) -> Markup {
    let p = Page::new(s, "About UFOops and how to reach us", "UFOops is a small free browser games site. Who we are, how the games are made and how to contact us.", "/about");
    layout(s, p, html! {
        div.wrap.page.plain {
            img.side src=(s.asset("img/stalky.webp")) alt="A tall pink alien in dungarees, waving" width="264" height="460";
            h1 { "We meant to land somewhere else" }
            p { "UFOops is a small games site. We make short, silly games that run in your browser, and we put them here so you can play them without installing anything." }
            h2 { "How the games are made" }
            p { "The games are written with the help of Claude, an AI model, and their pictures are made with an AI image model. The music is by human musicians who shared it for free: “Funked Up” by Joth in Black Hole City, and “Funky Menu Loop” by Aron Elal in Asteroid Grill." }
            h2 { "How it's paid for" }
            p { "With advertising. Ads always carry a label. If a link earns us a commission, it says so right next to it." }
            h2 #contact { "Contact" }
            p { "Found a bug, or have an idea for a game? Write to us " (contact(s)) "." }
        }
    })
}

pub fn advertise(s: &Site) -> Markup {
    let p = Page::new(s, "Advertise on UFOops", "Ad spaces on UFOops, a free browser games site: what we offer, what we accept and how to reach us.", "/advertise");
    layout(s, p, html! {
        div.wrap.page.plain {
            img.side src=(s.asset("img/megaphone.webp")) alt="" width="444" height="400";
            h1 { "Rent a bit of our crash site" }
            p { "The site is new, so we won't quote you visitor numbers we don't have yet. What we can offer today:" }
            ul {
                li { strong { "Under a game. " } "A wide strip right below the game people came to play." }
                li { strong { "Among the games. " } "A tile on the home page, the same size as a game." }
                li { strong { "In an article. " } "A wide strip at the end of a guide." }
            }
            h2 { "What we accept" }
            p { "Things that suit a site for everyone aged 13 and up. No gambling, no adult content, no fake download buttons, and no ads that play sound by themselves. Every ad is labelled." }
            h2 { "Get in touch" }
            p { "Tell us what you'd like to advertise, " (contact(s)) "." }
        }
    })
}

pub fn privacy(s: &Site) -> Markup {
    let p = Page::new(s, "Privacy on UFOops", "What UFOops stores, what it doesn't, and which other companies are involved when you play.", "/privacy");
    layout(s, p, html! {
        div.wrap.page.plain {
            h1 { "Privacy, in normal words" }
            p { "Last changed on 2 January 2027." }
            h2 { "What we collect" }
            p { "We have no accounts, you never have to tell us who you are, and we don't follow you to other sites." }
            p { "We count visits: which page was opened, for how long and how far down, the site you came from, whether it was a phone or a computer, and clicks on affiliate links. No cookie is used. Our counter runs on My AI Model Manager, our other website. It uses your IP address and browser type to make a code that changes every day, so one visitor isn't counted twice, and asks a public internet registry who runs that network, to leave out robots. The address itself isn't saved. If your browser sends Do Not Track or Global Privacy Control, we don't count you." }
            p { "We count how many times each game is played. To avoid counting you twice, the server remembers your IP address for a few minutes, in memory only. All we keep is the total for each game." }
            p { "When you vote for the next game, your browser makes up a random number and sends it with the vote, so you can change your mind but not vote twice. We store that number and your choice, not your name or IP address. To stop people from stuffing the ballot box, the server counts new votes per IP address for a day, in memory only." }
            @if s.mail.is_some() {
                h2 #mail { "If you sign up for email" }
                p { "We ask for your email address and, when you open a second game, a player name. It can be anything, and you can skip it. We use them to tell you about new games and new articles, and you only join the list after you press the button in the letter we send you. To stop, use the unsubscribe link at the bottom of any letter. To have your address and name deleted, write to us." }
                p { "Resend, a company in the United States, keeps the list and sends the letters for us. We never sell or share it." }
            }
            h2 { "What stays on your device" }
            p { "The games save your progress, the player name you type in a game and your sound settings in your browser. We never receive them. If you voted, your browser also keeps your vote and its random number. The home page also remembers, until you close the tab, that you've already seen the crash." @if s.mail.is_some() { " It remembers which games you've played, to know when you open a second one, and for two weeks that you closed a sign-up window, so it doesn't keep asking." } " Clearing your browser data removes all of it." }
            h2 { "Other companies" }
            ul {
                li { "Railway hosts this site. Like any web host, it handles your IP address and the pages you request in order to deliver them." }
                li { "The games load their lettering from Google Fonts, so Google sees your IP address when you start a game." }
                @if s.adsense.is_some() {
                    li { "Google shows ads here through AdSense. Google and its partners may use cookies to choose and measure ads. Where the law requires it, you're asked for your choice first. You can change ad settings at " a href="https://adssettings.google.com" { "adssettings.google.com" } "." }
                }
                @if !s.content.partners.is_empty() {
                    li { "Links marked as affiliate links take you to a partner's shop. The shop can tell that you came from us." }
                }
            }
            h2 { "Children" }
            p { "UFOops is made for people aged 13 and up." }
            h2 { "Questions" }
            p { "Write to us " (contact(s)) "." }
        }
    })
}

pub fn joined(s: &Site) -> Markup {
    let p = Page::new(s, "You're on the list | UFOops", "Your email address is confirmed.", "/confirm");
    layout(s, p, html! {
        div.wrap.page.lost.joined #joined {
            img src=(s.asset("img/pop-joined.webp")) alt="Oop and the cow dancing in party hats" width="880" height="880";
            h1 { "You're on the list" }
            p { "We'll write when there's something new to play or read. Until then, there's a city to eat." }
            a.btn href="/" { "Back to the games" }
        }
    })
}

pub fn letter_problem(s: &Site, title: &str, text: &str) -> Markup {
    let p = Page::new(s, "That link didn't work | UFOops", "The link in your letter didn't work.", "/confirm");
    layout(s, p, html! {
        div.wrap.page.lost {
            img src=(s.asset("img/oop-bucket.webp")) alt="An alien with its head stuck in a milk bucket" width="292" height="432";
            h1 { (title) }
            p { (text) }
            a.btn href="/" { "Back to the games" }
        }
    })
}

pub fn not_found(s: &Site) -> Markup {
    let p = Page::new(s, "Page not found | UFOops", "This page isn't here.", "/404");
    layout(s, p, html! {
        div.wrap.page.lost {
            img src=(s.asset("img/oop-run.webp")) alt="Oop, a green alien, running in a panic" width="356" height="444";
            h1 { "We've lost the page" }
            p { "It was here before the landing. The games are fine, though." }
            a.btn href="/" { "Back to the games" }
        }
    })
}
