# Pigeon Airlines

A balancing game. A cardboard plane has no controls: you steer it by moving the passengers from seat to seat, because weight in the back lifts the nose and weight in the front drops it. Six flights of about a minute and an endless long haul. Open `index.html`: it is one self-contained file.

- `src/game.html` is the game. After a change run `python3 src/build.py` to rebuild `index.html`. Weights, flights and hills are the tables under "tuning".
- `src/pack.py` cuts the sheets in `art/` into sprites and writes `src/assets.js` (needs Pillow and numpy). The sky, the hills and the storm are drawn by a shader.
- `music/` holds the track. To change it, replace the mp3 and build again.
- `icon/icon.svg` is the icon, drawn by hand in SVG, with PNG exports beside it.
- `promo/scene.js` draws the plane for the posters and for the first and last scene of the ad. `promo/render.sh` re-renders the posters and the icon PNGs. `promo/bot.js` lets `tools/record.cjs` play and film the game.
- `promo/ad/` holds the video ad. `shot-bot.js` sets up one moment per shot (`SHOT` = up, down, goat or crash); the flying, hopping and crashing are the game's own. The three labels on the end card come from `tools/promise.cjs`.

Code by Claude Opus 5.6. Art: three sheets from GPT Image 2.5. Music: [Bossa Nova](https://opengameart.org/content/bossa-nova) by Joth (CC0).
