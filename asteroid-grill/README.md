# Asteroid Grill

Hunt alien beasts, grill them, sell to hungry aliens. Fight off pirates, hire robots, open branches that earn on their own, and land the mothership. Open `index.html`: it is one self-contained file. Progress is saved in the browser.

- `src/game.html` is the game. After a change run `python3 src/build.py` to rebuild `index.html`. Prices, beasts, raids and upgrades are the tables under "tuning".
- `src/pack.py` cuts the sheets in `art/` into sprites and animation frames and writes `src/assets.js` (needs Pillow and numpy).
- `music/` holds the track. To change it, replace the mp3 and build again.
- `icon/icon.svg` is the icon, drawn by hand in SVG, with PNG exports beside it.
- `promo/` holds the posters. `promo/render.sh` re-renders them and the icon PNGs with Chrome. `promo/bot.js` lets `tools/record.cjs` play and film the game. `promo/ad/` holds the video ad and the scripts that edit it (filmed from seed 2).

Code by Claude Opus 5.6. Art: eight sheets from GPT Image 2.5. Music: [Funky Menu Loop](https://opengameart.org/content/funky-menu-loop) by Aron Elal (CC0).
