# Black hole city

Start as a small black hole, swallow the city, grow. Open `index.html`: it is one self-contained file.

- `src/game.html` is the game. After a change run `python3 src/build.py` to rebuild `index.html`.
- `src/pack.py` cuts the sheets in `art/` into sprites and writes `src/assets.js` (needs Pillow and numpy).
- `icon/icon.svg` is the icon, drawn by hand in SVG, with PNG exports beside it.
- `promo/` holds the social posters. `promo/render.sh` re-renders them and the icon PNGs with Chrome.

Code by Claude Opus 5.6. Art: four sheets from GPT Image 2.5. Music: "Funked Up" by Joth, CC0 (see `music/CREDIT.txt`).
