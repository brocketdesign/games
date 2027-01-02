# Making a new game

One prompt in, a finished game out: a single HTML file that runs fast, art from a few image grids, music, sound effects, an icon, a poster and a short video ad that Claude plays, films and edits itself.

Worked example for every step: `black-hole-city/`. For walk cycles, effects, saving and a longer game, see `asteroid-grill/`. For a game seen from the side, with scrolling hills, levels and a poster scene the ad can reuse, see `heavy-cow/`. For one fixed arena seen from above that fits every screen shape, with bouncing, warnings on the ground and slow motion while aiming, see `goose-boss/`. For a game of reading and deciding, with random rules, clothes that sit on every character and a queue, see `duck-court/`. For defending a spot against attackers that follow visible paths, with one-tap control and formations that cross on purpose, see `gnome-guard/`. For pushing things around with simple physics, a stretchy arm, and one chart that is the clock, the score and the goal, see `cat-ceo/`. For steering something indirectly, with a dotted line that shows where the current choice leads and a pilot that plans with that same line, see `pigeon-airlines/`. For a beautiful 3D place with a mirror lake, soft shadows, leaves, fur, a day that turns to night and music made live in code, see `quiet-bird/`. For sneaking in the dark, with torches that stop at furniture, a line of followers, rooms written as text maps that turn for upright phones, and one small light picture multiplied over the room, see `sock-heist/`. For typing, with a keyboard in the picture that is also the touch control, words drawn in the same draw call as everything else, tags that make room for each other, and swing music made in code, see `paws-off/`. For drawing along a line, with hundreds of hairs that are each cut where the claw passes, outlines written as one radius per direction, and an ad and posters drawn by the game itself at full size, see `crab-barber/`. For holding and letting go at the right moment, with a doll's house that changes from wide to tall when a phone turns, people who walk between rooms, and bars that make room for each other, see `ghost-landlord/`. For steering where your own trail changes the ground, with a shader that makes it look wet, a computer driver that finds the quickest way over it, and a garden that is mirrored over its diagonal for upright phones, see `snail-taxi/`.

## What the owner gives, what Claude does

The owner gives the idea, and picks the music. Claude does the rest without being walked through it, including the ad: **don't ask the owner for a screen recording.**

| Paid step | Limit per game |
|---|---|
| Image grids | 5 generations in total, retries included (the first game used 4; Asteroid Grill used 8, the extra ones approved by the owner for animation) |
| Voiceover for the ad | 1 generation |

Ask before going over. Everything else is free: code, icon, poster, sound effects, filming, editing. Music is found, never generated.

## Order of work

1. Decide the rules, then list every object, background and character the game needs.
2. Generate the image grids. Cut them into sprites.
3. Build the game, with speed and sound designed in from the start.
4. Let it play itself; fix what breaks. Measure the speed.
5. Offer 3 or 4 music tracks; add the one the owner picks.
6. Icon and poster, drawn in code from the game's own art.
7. Film the game, record the voiceover, edit the ad.
8. Commit. Push once the owner agrees, then open the public link and check it.

## Folder layout

```
<game>/
  index.html        built, one file, everything inside it
  src/              game.html (edit this), pack.py, build.py, assets.js (made by pack.py)
  art/              the raw image grids
  music/            track + CREDIT.txt (title, author, licence, source link)
  icon/             icon.svg + PNGs
  promo/            poster.html, render.sh, bot.js, ad/
tools/record.cjs    plays and films any game that has a promo/bot.js
```

Add the game to the table in `README.md`. Add it to the list in the root `index.html` too, and to the UFOops site (section 8).

## 1. Images: grids, not single pictures

One generation holds 16 to 25 objects in the same style, so plan the full list before generating anything. Split by type: small props, vehicles or characters (with their directions), large things, ground textures.

Model used: `openai/gpt-image-2.5/sunburst/text-to-image` on fal.ai, quality high, PNG, 2560 px wide, `background: transparent` (`opaque` for ground). Send all grids in one go.

Prompt for objects. Keep the style and camera sentences **identical** in every grid, or the pieces won't look like one game:

> Game sprite sheet on a fully transparent background: a strict 5 columns x 5 rows grid of 25 separate [things] for a [mood] game. Style: glossy smooth low-detail 3D render, chunky rounded toy proportions, saturated cheerful colours, soft light from the upper left. Camera identical for every sprite: straight-on front view tilted down about 40 degrees (not rotated isometric), so the front and the top are both visible. Each object is centred in its own equal square cell, fills about 75% of the cell, with wide empty transparent space around it, never touching or crossing a cell boundary. NO ground, NO base plate, NO cast shadow, NO text labels, NO grid lines.
> Row 1: … Row 2: …

Prompt for grounds:

> Texture atlas for a [mood] game: a strict 3 columns x 3 rows grid of 9 equal square ground textures that touch edge to edge and fill the whole image, no gaps, no borders, no margins. Each square is a flat ground material seen from directly above, evenly lit, no shadows, no vignette, no objects, low contrast and uniform so it can tile.

- Name every object row by row, with its colour.
- Things that move need side, front and back views. Generate the right-facing side only and mirror it for left.
- Shadows are drawn by the game, so the art must have none.
- Look at each grid before cutting. The model does not always respect the grid: the buildings sheet came back with columns 20% wide instead of 25%. Correct the numbers in `pack.py`; don't pay for a new image.
- Look for look-alikes too. Asked for "a three-eyed green alien", the model drew something very close to a film character. Describe our own characters instead: send a picture of Oop from `platform/static/img/` to the `edit` model.
- Landscape layers: ask for four full-width strips on one transparent image. Drawn mirrored left and right, they repeat without a seam.

### Animation sheets

Walk cycles make the biggest difference to how alive a game feels. Make the character sheet first, then:

- Use `openai/gpt-image-2.5/sunburst/edit` with the finished character sheet as `image_urls`, and ask to keep every character "EXACTLY as in the reference". Text-to-image would redraw them differently.
- Six frames per direction for the hero (6 x 4 grid, 3072x2048). Four frames each for everyone else, two characters per row (8 x 4 grid, 3584x1792). Describe the leg position of every frame.
- Effects fit on one 6 x 6 grid, one effect per row: explosion, hit, steam, flame, spinning coin, stars.
- Frames never land in exactly the same place in their cell. `asteroid-grill/src/pack.py` lines them up on the head and the feet. If a swinging hammer or ears pull a character sideways, anchor it on a steadier part.
- Keep the atlas under 4096 px on both sides, or some phones cannot load it.

- `pack.py` finds each object by its outline, trims it, and packs everything into one WebP atlas plus one ground strip.

### Or no images at all: 3D from code

For racing, rolling, physics or anything that turns, build the models in code instead. `toast-grand-prix/` is the example: $0 of art, about 90 KB before music, and new angles, posters and close-ups cost nothing. Keep image grids for side views and for characters that need a lot of expression.

- Copy `src/engine.js` (shapes, one sun with shadows, no library) and write new things in `src/models.js`. Faces sell it: big eyes on a plain shape are enough.
- `solid()` collects a warning for every object that stands in the road or hangs off the table. Read `game.WARN` after moving anything.
- The cost is pixels, not triangles. Skipping faces that point away, drawing near things first and the room last, and a cap of 1.3 million pixels took late frames from 18% to 0% on built-in graphics.
- If parts vanish when faces are skipped, the surface directions are wrong, and so is their light. Fix `Shape.p`, don't turn skipping off.
- In a world full of plants the corners cost more than the pixels. `quiet-bird/` went from 39 to 17 ms a frame on built-in graphics with three detail levels, the coarsest one for the mirror and the shadow, and corners shared between triangles.
- There is no 2D fallback for a 3D game: show a clear message when WebGL 2 is missing.
- The sun stands behind the racers when they drive at the camera. Give posters their own sun (`E.sun`).

## 2. The game: one file, fast from the first version

The first version of Black hole city painted with the normal 2D canvas and took 50 to 65 ms a frame on a laptop with built-in graphics. The game logic took 0.4 ms. Drawing was the whole problem, and it had to be rewritten. **Start with WebGL2.**

- Ground: one full-screen shader pass. Sprites: one instanced draw call from one atlas. `drawGL` in the example does both and can be copied.
- Text and buttons are normal HTML on top of the canvas.
- Keep a 2D canvas fallback (`?2d` forces it).
- Lower the drawing resolution only after a warm-up, and only if many frames are late.
- **Target: a new frame every 16.7 ms (60 per second), at laptop and phone size.** Measure it on built-in graphics, not only on a strong card.
- Mouse, touch and arrow keys all work. Phone size works. Pause when the tab is hidden.
- Images, music and code go inside `index.html`, so it runs from a double-click.
- Expose `window.game` with the state, `start()`, and `auto(true)`, which hands the player to the computer opponents' logic. Testing and filming both depend on it.

Bugs already met once:

- A delayed "you win" timer fired inside the next match. Check that the match is still the same one before acting.
- On an iPhone 8, Heavy Cow stopped at a menu with empty buttons: the graphics setup most likely failed there, and the menu was only filled in after it. Fill in the menu first, and if WebGL fails or its context is lost, switch to the 2D canvas (`plain` in `heavy-cow/src/game.html`). Test it by making `getShaderParameter` return null. iPhones before iOS 16 also lack `roundRect` on the canvas: `black-hole-city/` has a stand-in.
- After switching from mouse to touch, the old mouse position kept steering. Clear one when the other starts.
- A local variable with the same name as a shader input made textures vanish without an error.

## 3. Music and sound effects

- **Music:** search for free tracks that allow commercial use, CC0 first (OpenGameArt is good). Give the owner 3 or 4 links to listen to, and download only the one they pick. Write `CREDIT.txt`. Never AI-generated.
- **Effects:** made in code with WebAudio, no files. Pitch follows size, combos rise. Limit how often a sound can repeat, and put a limiter on the output.
- Music sits well under the effects (0.22 in the example) and dips when paused. Separate buttons for music and sound, remembered between visits.
- Sound starts only after the first click; browsers block it before that.

## 4. Testing

Have the game play itself through full matches and check that it ends, restarts and shows no errors in the console. Then check speed, mouse, touch, and laptop and phone sizes. Claude can't judge sound by ear: say so, and ask the owner to listen once.

Traps:

- The app's browser pane slows pages down while it is hidden (14 to 24 frames per second for games that really run at 60). Measure speed in a separate headless Chrome, with `--force_low_power_gpu` to get the built-in graphics.
- To balance a game, step it without drawing (`game.step(1/60)` in a loop, with `requestAnimationFrame` switched off): 80 full matches take a few seconds. Give the pilot a `lazy` setting that forgets the button, and tune until the good pilot wins every day and the lazy one starts losing halfway through the week.
- Things that happen in a match must run on game time, never on `setTimeout`: the first Gravity Granny card was renewed by a timer, so it never came back when the game was stepped quickly or paused.
- Look at a narrow window (540x712, the size the recorder films) as well as phones: the score bar covered the player's ship there and nowhere else.
- A computer player that aims at one thing can get stuck when two things sit on top of each other. Make it give up after some seconds.
- Three pilots (careful, average, careless) over all levels at laptop and phone size show the whole difficulty curve in ten seconds. The first Goose Boss was won 100% of the time by the careless one, and no screenshot showed it.
- For a game about thinking, balance it with pilots that read at different speeds and make different shares of mistakes (`t`, `l` and `err` in `duck-court/`), and count what the random cases look like: how many are guilty, how many have two rules that disagree, the longest run of one answer. Two rules that together covered everybody showed up only there.
- For games about earning, let the computer player run a full game with `record.cjs --seconds 2400` and read when each thing is bought. The first Asteroid Grill numbers had a dead stretch between minutes 3 and 15 that no screenshot would have shown.

## 5. Icon and poster

- **Icon:** hand-written SVG, no image generation. One idea, readable at 32 px. `promo/render.sh` makes the PNGs.
- **Poster:** built from the game's sprites in `promo/poster.html`, not a screenshot. Portrait 2160×2700 and wide 3200×1800.
- Put the scene in its own file with an option to leave out the words. The website covers and the end card of the ad then come from the same code.
- The poster also sets the look of the ad: same background, lettering and colours.
- Claims must be true. "One prompt, four images" is fine if that is what happened; credit the image model for the art.

## 6. The video ad: Claude plays, films and edits

Vertical 1080×1920, about 20 seconds, 30 frames a second. Fun, like a real mobile game ad, and not overdone.

**Film.** `tools/record.cjs` plays the game in a hidden Chrome window and controls its clock, so the footage is perfectly smooth even on a slow computer, with no mouse pointer, Dock or notifications in the picture.

```bash
# 1. play a match and list its best moments (100 seconds of play takes about 8)
node tools/record.cjs black-hole-city --seconds 100 --seed 1
# 2. film only the moments you want (6 seconds of footage takes about 20)
node tools/record.cjs black-hole-city --seed 1 --shots 2-4,57.5-59.5,73-75 --out <scratch folder>
```

For close-ups, let the bot move the game's own camera (`BOTZ` in `gravity-granny/promo/bot.js`) instead of enlarging the film: it stays sharp and changes nothing in the match.

The same seed gives the same match, so times from the first command are right in the second. Try a few seeds side by side and take the best match. To choose shots cheaply, film long stretches with `--fps 2` and look at them as one contact sheet, then film only the winners at full speed. Each game needs a small `promo/bot.js` (start the game, report moments). The recorder films silently: sound is added in the edit. It needs Node 22 or newer, Chrome and ffmpeg.

For a shot that needs one exact moment, let a second bot set the pieces up and leave the moves to the game's own rules (`gnome-guard/promo/ad/shot-bot.js`). One film take per shot is enough.

If the owner does send a recording, use it, but crop the browser bar and skip any moment that shows their Dock, notes or notifications.

**Write.** Pick the shots first, then the words, so every line matches something on screen. The shape that worked:

1. Set the scene in one line. ("In a city full of snacks, one tiny hole had a dream.")
2. Three quick things the player does, one per shot.
3. A joke or a setback. The music stops for it.
4. The poster comes alive: name, tagline, "Play it free in your browser", play link, GitHub link.

**Voice.** `elevenlabs/tts/eleven-v4` on fal.ai, voice Brian, stability 0.4, `timestamps: true`, the whole script in one request. Directions in brackets work: `[epic movie trailer voice]`, `[excited]`, `[nervous]`, `[long pause]`. Use the returned timestamps to place cuts and pop-ups on the words.

**Edit.** In `black-hole-city/promo/ad/`:

- `ad.html` draws any frame of the ad: list of shots, titles, pop-ups, end card. It reads recording frames named by recording time × 30.
- `render.cjs` renders frames in three browsers at once (660 frames in 33 seconds). Render about 20 stills and look at them before the full run; after a fix, render only the frames that changed.
- `mix.py` lays the voice over the game's music, lowers the music under speech, and adds effects.
- **Music made in code?** `paws-off/promo/ad/sound.cjs` runs the game's own music and effects on an offline audio clock and puts each effect on its moment in the film. `cuts.js` is the one list of cuts and voice pauses that the picture, the sound and the mix all read. The same ad mixes film with full-screen scenes made from the sprites (a grid of all characters, the boss in the dark): they cost nothing and break up the gameplay.
- Join with ffmpeg: H.264, yuv420p, sound at -14 LUFS. Frames are JPEGs, so add `-vf "scale=out_range=tv:out_color_matrix=bt709,format=yuv420p"`; without it ffmpeg writes `yuvj420p`, which some apps show with wrong colours.
- When the voice says the verdict or the punchline, let the picture hit just after the word, not on it. Then the sound effect fits the picture and the word stays clear.
- Keep explosions and other loud effects off the spoken words: put them in the pauses. They hid "the pirates came" in the first Asteroid Grill mix.

Titles are a few big words in the game's lettering. They are not subtitles of the voiceover.

**No voice?** If fal.ai refuses the voiceover (`balance_exhausted`), don't top it up and don't use another paid service: let the titles tell the whole story in short sentences, and let music and effects do the rest. `cat-ceo/promo/ad/` is the example. Make the grids first, then the voice, so that what is missing is the part the ad can do without.

The bottom fifth of a Short is covered by YouTube's title and buttons: keep the address above it.

**Say it's free, on every ad.** The owner wants each promo video to tell people there is nothing to install and no account. The last step of the edit adds three labels above the "Play it free" card, "No download", "No login" and "No ads in game", and leaves the sound as it is:

```bash
node tools/promise.cjs ad.mp4 <game>/promo/ad/<game>-ad.mp4 --at 18.4 --y 1190 --font "Lilita One" --dark '#2b1640' --accent '#ffc02e'
```

`--at` is the second the card appears, `--y` the middle of the labels (70 px above the card's top edge). Use the ad's own lettering and colours. The card needs to stay at least 3 seconds. Put the same words in the video's description: "Free to play. No download, no login, no ads in the game." Keep "in game": the pages around the games do carry ads. If a game ever gets a login, a download or ads of its own, change the words first.

**Check before delivering.** Look at frames across every cut. Give each joke time to land: the first cut went black before the viewer saw the player get eaten. Transcribe the final mix to confirm every word is clear over the music. Then ask the owner to listen once.

## 7. Delivering

- Copy the ad, posters and icon to `~/Downloads/<game>/`, where the owner looks for files.
- Make the share page as a Claude artifact without being asked: `promo/page.html` with the posters, the ad (with a cover picture) and a caption to copy. Declare the `downloads` capability so its buttons work. Send the owner the link.
- Before pushing, search the new files for private details. Keep raw recordings out of the repo.
- GitHub Pages is already on for this repo. After a push, wait a minute, open the public link, and confirm it is the new version.
- Tell the owner to upload the video file itself to social media, not a GitHub link.

## 8. Putting the game on UFOops

The website lives in `platform/` (Rust). A new game needs no Rust code:

1. Copy a `[[game]]` block in `platform/content/games.toml` and fill it in. Remove the game from the `[[soon]]` list if it was there. Every number and claim must match the game's own tuning tables.
2. Add `game-<slug>.webp` (960x720, cropped from the wide poster without its words) and `icon-<slug>.webp` (160x160) to `platform/static/img/`. Save the first one as `mail-game-<slug>.jpg` too, for the emails.
3. Film a 6-second preview with `tools/record.cjs --size 640x480` and save it as `platform/static/video/<slug>.mp4`: 720x540, no sound, under 1 MB (`-crf 27`).
4. Add the two `COPY` lines for the game to the root `Dockerfile`.
5. Put `<link rel="canonical" href="https://ufoops.com/games/<slug>">` under the `<title>` in `src/game.html` and build again. The game is also public on GitHub Pages, and this tells Google that ufoops.com is the main version.
6. Run `cargo test` in `platform/`. It finds a missing canonical link, missing pictures, broken links and descriptions that are too long.
7. Deploy with `railway up` from the repo root, then play the game on the live site.
8. Tell the people on the email list: see "News by email" in `platform/README.md`. It makes a draft; the owner sends it.

Things that went wrong once:

- Poster lists like `[sprite, x, y, height, flip, turn]` must not get their index added at the end: a short list shifts, the numbers become NaN, and the canvas draws nothing without an error. Put the index first.
- The disk filled up in the middle of an ad: every hidden Chrome left its profile folder behind. `tools/record.cjs` and `toast-grand-prix/promo/ad/render.cjs` now remove theirs; copy that render script, not an older one.
- `promo/scene.js` and `ad.html` share names with the game's model file. A second `const HX` stops the whole script without a message in the renderer: run `node --check` on all scripts joined together.
- A cut-off download still plays. Compare the size of a music file with the size on its page.
- OpenGameArt answers 403 to the automatic page reader. Its pages open normally in the app's browser, and its download links work with `curl`.
- The comment at the top of `games.toml` contains `[[game]]`. A script that looks for the first `[[game]]` pastes the new block into the comment; `cargo test` catches it.
- Sprites on a 5 x 5 sheet can reach into the next cell. Cut by whole shapes (see `platform/tools/cut_art.py`), not along the grid lines, or one sprite gets another one's feet.
- Two pieces of copied code can use the same short name: a list called `SP` stopped Duck Court because the graphics code has a program called `SP`. Run `node --check` on the script after copying.
- `node --check` accepts two functions with the same name, and the last one wins without a word: in Gnome Guard `wave()` was both the attack and the sound icon, so no mole ever came. List the names that appear twice: `grep -oE "^function \w+|\}function \w+" game.js | sed 's/.*function //' | sort | uniq -d`.
- Sprites that nearly touch the row below become one shape at the usual cutting size. Cut with smaller blocks (`k=4`) and a higher threshold, and check the count `pack.py` prints.
- The first version of Gnome Guard was won 100% of the time by the careless pilot too.
- When every pilot gets the same score, look at the supply: in the first Cat CEO everybody pushed everything off as fast as it arrived. Fewer things and a real reward for waiting (mergers) made skill count.
- A pilot that does nothing at all looks like a game that is too hard. Print how many actions it took next to the score.
- With touch, put the player's hand under the finger at once. If it flies there first, a quick flick passes over the thing it aims at.
- Test 640x480, 667x375 and 568x320 as well: rules for narrow and for short screens apply together there, and Cat CEO's chart covered its buttons.
- `cargo test` started at the same moment as the script that makes the pictures fails with broken links. Make the pictures first.
- Several tabs in one hidden Chrome freeze animations in all but one. Take each screenshot of an animated page in its own Chrome.
- The `cf` tool writes a `.cloudflare/` cache with account details into the current folder. It's in `.gitignore` now, but read the list of staged files before every commit: this repo is public.
- `cargo test` doesn't rebuild the program that `target/debug/ufoops` runs. Run `cargo build` before testing the site in a browser, or you test the old one.

- Colours for `rgb()` need six digits: `#fff` turned white puffs red in Pigeon Airlines, without an error.
- Anything with a floor, seats or a lid needs its picture placed by a measured point, not by the middle of the sprite: the first Pigeon Airlines passengers floated 30 units above the cabin floor.
- Film every ad shot once and read its list of moments before editing. Three of the four first takes crashed into something, because the scene started too close to it.
- A menu lined up with `place-items:end` is cut off at the top on a short screen, and nobody can scroll there. Rules for short screens must name `#menu` and `#end`, because an id beats a class. Look at 568x320.
- The balance test runs one pilot per hidden Chrome, side by side: five pilots over seven levels take seconds.
- Check a scene against the map before filming: in Sock Heist a sofa stood on the line where the man should have walked, so he took another way and never found the socks. When a take changes, read its list of moments again and move the cut and the sound of the hit to the new time.
- A good pilot that finishes a room in 11 seconds means the room is too small, not that the pilot is good. More to collect and slower walking tripled it.
- Look at the menu at 1037x610 too: that is the size of the game window on the UFOops page on a laptop. Rules for short screens applied there and put Sock Heist's menu in the middle of the room.
- For a typing game, balance with pilots at 1.2, 2, 3, 4.5 and 7 letters a second, and offer a choice of speed: no single setting suits both 15 and 80 words a minute. Read `event.code` when `event.key` is not a letter, or players with a Japanese input method switched on cannot type at all.
- A poster drawn by the game's own WebGL canvas comes out black in a screenshot: WebGL forgets the picture after the frame. Copy it to a 2D canvas right after `draw()` (`crab-barber/promo/poster.html`).
- A score for matching a shape needs a price for cutting too much, or careless pilots win every time. Limit how steep the outline can be to what the tool can cut, or the best pilot cannot reach 90% either.
- Two sprites that touch at the cell line (the cow's horns) become one shape. Clear a few pixels along that line in `pack.py`; don't pay for a new image.
- Check names of shapes and styles for a second meaning before they go in. Some moustaches have a history.
- Look at the header at 320 px wide with every counter filled in: in Sock Heist the buttons and the score only collided there.
- A `const` list called `noise` for the sound and a `function noise()` for the rules: `node --check` passed, because the function was added after the check. Run the check again after every script that edits the code, not only after the first version.
- When a mouse button is held to charge something up, the ghost, hand or tool must go behind the people it is used on. In front, it covers the face that makes the joke.
- A tile in the "coming soon" list already shows what a character looks like. Open `soon-<slug>.webp` before writing the prompts, and keep that character.
- A trail that is drawn under the player is also under the sensor that asks "am I on a trail?". Ask a little way ahead of the player instead, or standing still counts as driving on your own road.
- Patience and penalties set the difficulty more than speed does: in the first Snail Taxi the driver who ignored the owl won every shift. Shorter patience and a peck that hits everybody who keeps crawling split the pilots at once.
- Poster characters must wear the face that goes with the words. "The driver is not" next to a happy racing snail said the opposite.
- Python's `-I` switch also hides packages installed for one user, such as Pillow. Use it only for files from strangers.

## 9. The daily run: one new game a day, without the owner

A scheduled task makes and publishes one game every night. Nobody is there to answer questions, so where the steps above say to ask the owner, it does this instead:

| Step | In the daily run |
|---|---|
| The idea | The first game on https://ufoops.com/api/votes: the players' choice, most votes first. If that address doesn't answer, the first game in the `[[soon]]` list of `platform/content/games.toml` |
| Image grids | 3 as a target, 5 at most. If 5 aren't enough, change the game, not the limit |
| Music | A CC0 track that no other game here uses, from OpenGameArt, with `CREDIT.txt` |
| First push | Allowed when every check below passes |
| Share page | Skipped |

**Small and finished beats big and broken.** One clear idea, understood in five seconds, fun for two minutes, with a reason to play again. Each game must play differently from the ones already here; a new skin on Black Hole City is not a new game.

**Checks before anything is public.** All of them, on the built file:

1. The game plays itself through at least five full matches with different seeds: it can be won and lost, it ends, it restarts, and the console shows no errors.
2. Mouse, touch and keyboard work, at 1280x800, 390x844 and 320x568, with nothing cut off or overlapping.
3. A new frame at least every 16.7 ms on built-in graphics.
4. Screenshots of the menu, the middle of a match and the end screen look finished.
5. `cargo test` passes, and a search of the staged files finds no private details.

If one fails and can't be fixed, publish nothing: no push, no email, no posts. Keep the work on a local branch `wip/<slug>` and say what is wrong. The next run continues from there.

**Order of publishing.** Commit and push, `railway up`, play the game on ufoops.com, then YouTube, then X, then the email. The email goes last because it can't be taken back.

**The title of the Short.** Zernio's `posts_create` ignores its `title` for YouTube and uses the first line of the description instead, which happened to six games. Post through `call_tool` with `posts_create_post`, and put the title in `platforms[0].platformSpecificData.title` (100 characters at most). Then open the video on YouTube and read the title. If it's wrong, correct it with `posts_update_post_metadata` (`post_id`, `platform: "youtube"`, `title`).

**Keep the repo small.** Save the raw grids as WebP (`cwebp -q 90`), not PNG, and keep a new game under 25 MB in total.

**Keep the "coming soon" list alive.** When fewer than four games are left on it, add one new idea per run. Draw its cover in a spare cell of that day's grids, so it costs nothing extra.
