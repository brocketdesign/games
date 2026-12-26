# Gnome Guard

A garden defence game. Every mole follows a line that is drawn on the lawn; tap the grass and the nearest gnome jumps there. Six plans of about a minute, the last one with a General, plus an endless one. Open `index.html`: it is one self-contained file.

- `src/game.html` is the game. After a change run `python3 src/build.py` to rebuild `index.html`. Speeds, moles and plans are the tables under "tuning".
- `src/pack.py` cuts the sheets in `art/` into sprites and writes `src/assets.js` (needs Pillow and numpy). The lawn, the flowerbed and the blueprint are drawn by a shader.
- `music/` holds the track. To change it, replace the mp3 and build again.
- `icon/icon.svg` is the icon, drawn by hand in SVG, with PNG exports beside it.
- `promo/scene.js` draws the garden for the posters and for the first and last scene of the ad. `promo/render.sh` re-renders the posters and the icon PNGs. `promo/bot.js` lets `tools/record.cjs` play and film the game.
- `promo/ad/` holds the video ad. `shot-bot.js` sets up one moment per shot (`SHOT` = tap, cross, mower or boss); the jumps and hits are the game's own.

Code by Claude Opus 5.6. Art: three sheets from GPT Image 2.5. Music: [Backup Plan](https://opengameart.org/content/backup-plan) by Zane Little Music (CC0).
