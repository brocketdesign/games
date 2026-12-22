# UFOops

The games site: a Rust server (axum + maud) that shows every game in this repo, with ads, a blog and the files search engines and chatbots read.

```bash
cargo run                     # http://localhost:8080
cargo test                    # checks every page, link, picture and game
docker build -t ufoops ..     # what Railway builds, from the repo root
```

## Change things without touching Rust

| To do | Where |
|---|---|
| Add a game or a "coming soon" tile | `content/games.toml` (instructions at the top) |
| Write an article | a new `.md` file in `content/blog/`, copy the header of another one |
| Add an affiliate partner | `content/partners.toml` |
| Re-cut the art | `python3 tools/cut_art.py` |

Then run `cargo test`: it fails if a picture is missing, a link is broken or a description is too long for a search result.

## Settings (environment variables)

| Name | What it does |
|---|---|
| `SITE_URL` | The public address, such as `https://ufoops.com`. Without it, the Railway address is used. |
| `CONTACT_EMAIL` | Shown on the contact, advertise and privacy pages. Without it, they link to GitHub issues. |
| `ADSENSE_CLIENT`, `ADSENSE_SLOT_BANNER`, `ADSENSE_SLOT_TILE` | All three switch Google ads on and publish `/ads.txt`. The client looks like `ca-pub-123`. Turn on Google's consent message for European visitors in AdSense first. |

An ad space shows Google ads if they are on, otherwise a partner, otherwise one of our own ads. Ads never sit on top of a game or beside its buttons, where they'd be clicked by accident.

## Art

Four sheets from GPT Image 2.5, in `art/`: the farm, the crew (25 sprites), nine game covers and six story pictures. Fonts: Shrikhand and Figtree, both SIL Open Font License.
