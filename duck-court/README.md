# Duck Court

You are the judge, and you are a duck. Animals step up with hats, fish and moustaches; read the law, then press Guilty or Free. The top law wins, raccoons swap the evidence and a lawyer means the opposite. Six courts of a minute or two and an endless one. Open `index.html`: it is one self-contained file.

- `src/game.html` is the game. After a change run `python3 src/build.py` to rebuild `index.html`. The kinds of law are in `make`, the courts are the table under "tuning", and `person` picks who comes next: of 26 random people, the one that makes the best question.
- `src/pack.py` cuts the sheets in `art/` into sprites and writes `src/assets.js` (needs Pillow and numpy). `SPOT` says where hats, glasses, moustaches and evidence sit on each animal. The room is drawn by a shader.
- `music/` holds the track. To change it, replace the mp3 and build again.
- `icon/icon.svg` is the icon, drawn by hand in SVG, with PNG exports beside it.
- `promo/scene.js` draws the court for the posters and for the first and last scene of the ad. `promo/render.sh` re-renders the posters and the icon PNGs. `promo/bot.js` lets `tools/record.cjs` play and film the game, and can choose the laws and who appears.
- `promo/ad/` holds the video ad. `court-bot.js` lists its cases; it was filmed with those settings and `BOTT=2.4`, seed 3.

Code by Claude Opus 5.6. Art: three sheets from GPT Image 2.5. Music: [Harpsichord Flurry](https://opengameart.org/content/harpsichord-flurry) by Spring Spring (CC0).
