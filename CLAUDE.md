# Games repo

Small browser games, one folder each, played at https://brocketdesign.github.io/games/<folder>/.

**Making a new game, or its art, music, icon, poster or ad? Read `docs/NEW_GAME.md` first and follow it.** `black-hole-city/` is the worked example: copy its structure and scripts.

- This repo is public. Never commit passwords, keys, personal details, raw screen recordings or paths from someone's computer. Ask the owner before the first push of a new game. Exception: the owner has approved the daily run (section 9 of `docs/NEW_GAME.md`) to publish on its own, once every check there passes.
- Edit `src/game.html`, never the built `index.html`; then run `python3 src/build.py`.
- When something in the process changes or goes wrong in a new way, update `docs/NEW_GAME.md` in the same commit.
