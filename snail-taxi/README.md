# Snail Taxi

A driving game about the slowest taxi in the garden. Hold to slide, let go to hide in the shell. Grass is slow, your own slime is three times as fast until it dries, so you build your roads while you drive. Six shifts of 75 seconds and an endless one. Open `index.html`: it is one self-contained file.

- `src/game.html` is the game. After a change run `python3 src/build.py` to rebuild `index.html`. Speeds are at the top of the script (`GRASS`, `SLIME`, `DRY`), passengers in `WHO`, shifts in `SHIFTS` (stops, stones, salt, sprinkler, coins for each star). The garden is written once for a wide screen and mirrored over its diagonal for an upright one.
- The slime is a grid of small squares that remember when they were last slid over (`laid`, `prof`). The lawn shader turns it into something wet, and the computer driver plans its way with the same grid (`ways`).
- `src/pack.py` cuts the sheets in `art/` into sprites and writes `src/assets.js` (needs Pillow and numpy).
- `music/` holds the track. To change it, replace the mp3 and build again.
- `icon/icon.svg` is the icon, drawn by hand in SVG, with PNG exports beside it.
- `promo/scene.js` draws the poster scene from the sheets: posters, website covers and the end card of the ad. `promo/render.sh` re-renders the posters and the icon PNGs. `promo/bot.js` lets `tools/record.cjs` play and film the game.
- `promo/ad/` holds the video ad. `shot-bot.js` sets up one moment per shot (`SHOT` = intro, road, stack, slip or owl); the speed on slime, the slip and the bonk are the game's own rules. The voice is ElevenLabs on fal.ai, and the three labels on the end card come from `tools/promise.cjs`.

Code by Claude Opus 5.6. Art: three sheets from GPT Image 2.5. Music: [Wednesday Night [Funk Fusion]](https://opengameart.org/content/wednesday-night-funk-fusion) by Zane Little Music (CC0).
