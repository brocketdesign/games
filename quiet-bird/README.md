# Quiet Bird

A relaxing 3D flying game: tap to flap between floating islands over a mirror lake. Open `index.html`: it is one self-contained file.

- `src/game.html` is the game. Edit it, then run `python3 src/build.py`.
- `src/engine.js` draws: sun and shadows, the mirrored lake, sky, wind, fur, glow (WebGL 2, no library).
- `src/world.js` holds every plant, island and bird, and the times of day, all built from code. There are no image files.
- `src/sound.js` plays the music and effects live. There are no audio files.
- `promo/bot.js` plays the game for `tools/record.cjs`. `promo/render.sh` makes the icon sizes and the pictures for the website.

`promo/ad/` holds the video ad: `node promo/ad/film.cjs <folder>` films it (`director.js` has the shots and words) and renders the music; `promo/ad/join.sh <folder> <out.mp4>` adds the voice (`voice.mp3`, ElevenLabs, voice Sarah).

Everything is code by Claude Opus 5.6. Lettering: Shrikhand and Figtree (SIL Open Font License).
