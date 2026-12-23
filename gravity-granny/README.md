# Gravity Granny

Fly a granny in a rocket armchair across town and be at bingo by six. One button: hold to fire the rocket, let go to dive. Gold balls carry the numbers on her card, and three in a row is a burst of speed. Six one-minute trips, the last one a race against Doris, plus an endless Sunday drive. Open `index.html`: it is one self-contained file.

- `src/game.html` is the game. After a change run `python3 src/build.py` to rebuild `index.html`. Speeds, tea, buildings and trips are the tables under "tuning".
- `src/pack.py` cuts the sheets in `art/` into sprites and landscape strips and writes `src/assets.js` (needs Pillow and numpy). `src/LilitaOne.ttf` (SIL Open Font License) draws the numbers on the balls.
- `music/` holds the track. To change it, replace the mp3 and build again.
- `icon/icon.svg` is the icon, drawn by hand in SVG, with PNG exports beside it.
- `promo/scene.js` draws the town for the posters and for the end card of the ad. `promo/render.sh` re-renders the posters and the icon PNGs. `promo/bot.js` lets `tools/record.cjs` play and film the game.
- `promo/ad/` holds the video ad. It was filmed at 60 frames a second with `BOTZ=.95`: Monday with seed 1, Saturday (`BOTD=5`, `BOTL=.3`) with seeds 1 and 3, and `doris-bot.js` in place of `bot.js` for Doris.

Code by Claude Opus 5.6. Art: three sheets from GPT Image 2.5. Music: [Catchy Swing](https://opengameart.org/content/catchy-swing) by Doge (CC0).
