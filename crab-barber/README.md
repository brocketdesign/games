# Crab Barber

A haircutting game. You are a crab with two claws and no licence: drag along the dotted line and every hair ends where you cut it. The left claw mirrors the right one. Eight customers, each with a trick, and an endless overtime. Open `index.html`: it is one self-contained file.

- `src/game.html` is the game. After a change run `python3 src/build.py` to rebuild `index.html`. Haircuts are in `CUTS` (one radius for every direction), customers in `DAY`, the sizes of the heads in `HEAD`.
- `src/pack.py` cuts the sheets in `art/` into sprites and writes `src/assets.js` (needs Pillow and numpy). The heads are drawn bald; all hair is made in code, about 330 strands a customer, in one shader.
- `music/` holds the track. To change it, replace the mp3 and build again.
- `icon/icon.svg` is the icon, drawn by hand in SVG, with PNG exports beside it.
- `promo/poster.html` lets the game draw its own poster at full size. `promo/render.sh` re-renders the posters and the icon PNGs. `promo/bot.js` lets `tools/record.cjs` play and film the game.
- `promo/ad/` holds the video ad. `shot-bot.js` sets up one moment per shot (`SHOT` = intro, heart, sneeze, grow, look or end); the cutting, sneezing, growing and being caught are the game's own. The yeti shot is sped up about four times. The three labels on the end card come from `tools/promise.cjs`.

Code by Claude Opus 5.6. Art: three sheets from GPT Image 2.5. Music: [Ragtime! Jazz](https://opengameart.org/content/ragtime-jazz) by Tarush Singhal (CC0).
