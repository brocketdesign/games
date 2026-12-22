# Heavy Cow

Fly a small UFO over a farm at night. The tractor beam is rated for 400 kg and the cow weighs 650: pull, let go before the beam blows, and catch the cow on the bounce. Seven one-minute nights and an endless mode. Open `index.html`: it is one self-contained file.

- `src/game.html` is the game. After a change run `python3 src/build.py` to rebuild `index.html`. Weights, bounces and nights are the tables under "tuning".
- `src/pack.py` cuts the sheets in `art/` into sprites and landscape strips and writes `src/assets.js` (needs Pillow and numpy, takes about a minute).
- `music/` holds the track. To change it, replace the mp3 and build again.
- `icon/icon.svg` is the icon, drawn by hand in SVG, with PNG exports beside it.
- `promo/scene.js` draws the farm for the posters and for the end card of the ad. `promo/render.sh` re-renders the posters and the icon PNGs. `promo/bot.js` lets `tools/record.cjs` play and film the game.
- `promo/ad/` holds the video ad. It was filmed at 60 frames a second with seed 2: Monday for the cow, Saturday (`BOTN=5`) for the boots and the rooster, and `tractor-bot.js` in place of `bot.js` for the crash.

Code by Claude Opus 5.6. Art: four sheets from GPT Image 2.5. Music: [Gone Fishin'](https://opengameart.org/content/gone-fishin) by Memoraphile (CC0).
