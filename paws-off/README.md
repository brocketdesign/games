# Paws Off

A typing game. You have a deadline, and every cat in the house wants to sit on your warm keyboard: type the word above a cat before it gets there. Six levels, each with its own trick, and endless overtime. Open `index.html`: it is one self-contained file.

- `src/game.html` is the game. After a change run `python3 src/build.py` to rebuild `index.html`. Levels, speeds and words are at the top of the script, under "tuning".
- `src/pack.py` cuts the sheets in `art/` into sprites and writes `src/assets.js` (needs Pillow and numpy).
- Music and effects are made in code while you play (`compose` and `SFX`). There are no audio files.
- `icon/icon.svg` is the icon, drawn by hand in SVG. `promo/scene.js` draws the poster scene, `promo/render.sh` re-renders the posters and the icon PNGs, and `promo/bot.js` lets `tools/record.cjs` play and film the game.
- `promo/ad/` is the vertical video ad: `shot-bot.js` sets up the filmed shots, `ad.html` draws the frames, `sound.cjs` renders the game's own music and effects, `mix.py` adds the voice (ElevenLabs, on fal.ai).

Code by Claude Opus 5.6. Art: four sheets from GPT Image 2.5. Fonts: Bagel Fat One and Figtree, both SIL Open Font License. The idea of creatures walking up to a keyboard comes from the zombie mode of Hot Keys by Guido Rosso.
