# Cat CEO

A physics game about pushing things off a desk. The share price always falls; every crash lifts it, and the chart is the clock, the score and the goal in one. Six quarters of a minute each, plus an endless one. Open `index.html`: it is one self-contained file.

- `src/game.html` is the game. After a change run `python3 src/build.py` to rebuild `index.html`. Things, prices and quarters are the tables under "tuning".
- `src/pack.py` cuts the sheets in `art/` into sprites and writes `src/assets.js` (needs Pillow and numpy). The office, the desk and the arm are drawn in code.
- `music/` holds the track. To change it, replace the mp3 and build again.
- `icon/icon.svg` is the icon, drawn by hand in SVG, with PNG exports beside it.
- `promo/scene.js` draws the office for the posters and for the first and last scene of the ad. `promo/render.sh` re-renders the posters and the icon PNGs. `promo/bot.js` lets `tools/record.cjs` play and film the game.
- `promo/ad/` holds the video ad. `shot-bot.js` sets up one moment per shot (`SHOT` = merge, watch, dogs or safe); the pushing, crashes and prices are the game's own. The ad has no voiceover, its story is in the titles.

Code by Claude Opus 5.6. Art: three sheets from GPT Image 2.5. Music: [Which Brand Of Mustard Shall I Buy](https://opengameart.org/content/which-brand-of-mustard-shall-i-buy) by congusbongus (CC0).
