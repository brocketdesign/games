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
| `RESEND_API_KEY` | Switches on the three sign-up pop-ups and `/api/subscribe`. It needs full access, because it also adds contacts. Never commit it. |
| `POSTAL_ADDRESS` | Shown at the bottom of news by email. Many countries require one, so `announce --send` refuses to run without it. |
| `MAIL_FROM`, `CONFIRMS_PER_DAY` | Optional. The sender (`UFOops <crew@ufoops.com>`) and the most confirmation letters sent in a day (80, to stay under Resend's free limit). |
| `ADSENSE_CLIENT`, `ADSENSE_SLOT_BANNER`, `ADSENSE_SLOT_TILE` | All three switch Google ads on and publish `/ads.txt`. The client looks like `ca-pub-123`. Turn on Google's consent message for European visitors in AdSense first. |

An ad space shows Google ads if they are on, otherwise a partner, otherwise one of our own ads. Ads never sit on top of a game or beside its buttons, where they'd be clicked by accident.

## Play counter

Each game card shows how many times the game was played. A play counts at the first click, tap or key press inside the game, once per visitor per game every 10 minutes (`src/plays.rs`). A game nobody has played yet shows no counter. Pages are cached for 5 minutes, so the number can lag a little.

The totals live in `plays.json` on a Railway volume attached to the `web` service. The server finds it through `RAILWAY_VOLUME_MOUNT_PATH`, which Railway sets by itself. The image runs as `nobody`, so the service also needs `RAILWAY_RUN_UID=0` to be allowed to write there. Without a volume, as on your own computer, counts start again at every restart.

## Votes for the next game

Every game in the `[[soon]]` list has a Vote button on the home page. A browser has one vote and can move it to another game (`src/votes.rs`). One address can bring five new voters a day. `/api/votes` lists the games with the most votes first, and the daily run makes the first one. Ties follow the order of `games.toml`.

The votes live in `votes.json` on the same volume as the play counts: a random number per browser and the game it chose. When a game moves from `[[soon]]` to `[[game]]`, its votes stop counting and those people can vote again. Keep the slug of a game while it's on the list, or its votes are lost.

## Visit counter

`static/visits.js` counts visits, time on the page and clicks on partner links (`/go/<id>`), on every page of the site but not inside the games. It sends them to My AI Model Manager, where the numbers are read with the `get_publication_stats` tool, publication `ufoops`. No cookie, no address kept. Open a page with `?notrack=1` to test without being counted. What it sends is described on the privacy page, so change both together.

## News by email

Someone types an address in a pop-up, gets a letter, and joins the list "UFOops players" in Resend after pressing the button in it. The site doesn't store the address. The pop-up for arriving opens after 6 seconds, but not on game pages. The one for leaving opens when the mouse heads for the tabs, or when a phone player leaves a game. The third asks for a player name as well as the email. It opens when someone opens a second, different game, and that game waits until the window closes. It can be skipped, because the site promises games without a sign-up. The name goes into the contact's first name in Resend. Each shows once in 14 days, and never again after signing up.

After a new game or article is live, write the news as a draft, look at it in Resend and press Send there:

```bash
railway run --service web cargo run -- announce game asteroid-grill
```

To see it in a real inbox first, add `--test you@example.com`: that sends it to one address only. Use `announce post <slug>` for an article. Adding `--send` sends it straight away.

## Art

Six sheets from GPT Image 2.5, in `art/`: the farm, the crew (25 sprites), nine game covers, six story pictures, six pictures for the pop-ups and four scenes for the emails (`mail.png`). Email pictures are JPEG, because some mail programs can't show WebP. Fonts: Shrikhand and Figtree, both SIL Open Font License.
