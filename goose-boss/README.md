# Goose Boss

A boss fight where you are the boss, and the boss is a goose. Pull back and let go to charge, bowl villagers into each other, tap to honk. Six grudges of a minute or less, the last one with the mayor, plus an endless one. Open `index.html`: it is one self-contained file.

- `src/game.html` is the game. After a change run `python3 src/build.py` to rebuild `index.html`. Speeds, villagers and grudges are the tables under "tuning".
- `src/pack.py` cuts the sheets in `art/` into sprites and writes `src/assets.js` (needs Pillow and numpy). The grass and the pond are drawn by a shader.
- `music/` holds the track. To change it, replace the mp3 and build again.
- `icon/icon.svg` is the icon, drawn by hand in SVG, with PNG exports beside it.
- `promo/scene.js` draws the village for the posters and for the first and last scene of the ad. `promo/render.sh` re-renders the posters and the icon PNGs. `promo/bot.js` lets `tools/record.cjs` play and film the game.
- `promo/ad/` holds the video ad. It was filmed with `BOTZ=.95` and seed 1: the last grudge, the same one with `BOTH=44` and `BOTL=.95` for phase two, and grudge two with `BOTD=1` and `BOTZ=1.05` for the bread. `strike-bot.js` lines up the villagers for the first charge.

Code by Claude Opus 5.6. Art: three sheets from GPT Image 2.5. Music: [Medieval: Minstrel Dance](https://opengameart.org/content/medieval-minstrel-dance) by RandomMind (CC0).
