# Sock Heist

A stealth game. You are a sock looking for your other half in a dark house: hold to walk, let go and you are only laundry. Lost socks follow you in a line, and a long line is harder to explain. Six rooms of about a minute and an endless night. Open `index.html`: it is one self-contained file.

- `src/game.html` is the game. After a change run `python3 src/build.py` to rebuild `index.html`. The rooms are text maps in `LEVELS`, under "tuning"; the legend is above them. Furniture is square, so a room can be turned for upright phones.
- `src/pack.py` cuts the sheets in `art/` into sprites and writes `src/assets.js` (needs Pillow and numpy). Floors and walls are drawn by a shader. All light is one small picture, multiplied over the room.
- `music/` holds the track. To change it, replace the mp3 and build again.
- `icon/icon.svg` is the icon, drawn by hand in SVG, with PNG exports beside it.
- `promo/scene.js` draws the dark room for the posters and for the first and last scene of the ad. `promo/render.sh` re-renders the posters and the icon PNGs. `promo/bot.js` lets `tools/record.cjs` play and film the game.
- `promo/ad/` holds the video ad. `shot-bot.js` sets up one moment per shot (`SHOT` = walk, lie, cat or pile); the seeing, catching and pouncing are the game's own. The three labels on the end card come from `tools/promise.cjs`.

Code by Claude Opus 5.6. Art: three sheets from GPT Image 2.5. Music: [Sneaking Around](https://opengameart.org/content/sneaking-around) by Umplix (CC0).
