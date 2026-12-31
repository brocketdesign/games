# Ghost Landlord

A game of holding and letting go. You are a ghost and the rent is late: hold a room to possess its furniture, let go when the needle is in the tenant's green. Too little and they shrug, too much and they move out. Six nights and an endless polar night. Open `index.html`: it is one self-contained file.

- `src/game.html` is the game. After a change run `python3 src/build.py` to rebuild `index.html`. Tenants are in `WHO` (the fear that makes them pay, rent, speed), nights in `NIGHTS` (rooms, tenants, coins for each star), furniture in `ROOM`.
- `src/pack.py` cuts the sheets in `art/` into sprites and writes `src/assets.js` (needs Pillow and numpy).
- `music/` holds the track. To change it, replace the mp3 and build again.
- `icon/icon.svg` is the icon, drawn by hand in SVG, with PNG exports beside it.
- `promo/scene.js` draws the poster scene from the sheets: posters, website covers and the end card of the ad. `promo/render.sh` re-renders the posters and the icon PNGs. `promo/bot.js` lets `tools/record.cjs` play and film the game.
- `promo/ad/` holds the video ad. `shot-bot.js` sets up one moment per shot (`SHOT` = intro, hold, shrug, out or catch); paying, shrugging, moving out and being caught are the game's own rules. In two of the shots the haunting grows more slowly than in the game, so that the needle can be followed. The voice is ElevenLabs on fal.ai, and the three labels on the end card come from `tools/promise.cjs`.

Code by Claude Opus 5.6. Art: three sheets from GPT Image 2.5. Music: [Kid Carpenter](https://opengameart.org/content/kid-carpenter) by iamoneabe (CC0).
