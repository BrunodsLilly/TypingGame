# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

"Lua's Learning Adventure" — a keyboard-only educational game for a 3-year-old. No build tools, no frameworks, no dependencies. Plain HTML/CSS/JS served via any static HTTP server.

## Running Locally

Serve via any static HTTP server (no build step):
```bash
npx http-server -p 8766 -c-1
# Then open http://localhost:8766/index.html
```

There are no tests, linter, or CI pipeline.

## File Structure

```
TypingGame/
  index.html            HTML shell — links CSS and 9 JS files
  css/
    styles.css          All CSS: variables, animations, responsive breakpoints
  js/
    audio.js            Audio_ IIFE (Web Audio API tones, melody, noise pop + SpeechSynthesis) + sound button
    celebration.js      Celebration overlay, CHEERS data, particle burst, grand finale
    touch-keyboard.js   TouchKB IIFE — on-screen QWERTY for touch devices (typing games)
    i18n.js             Language state (lang), I18N translations dict, t() helper
    game-engine.js      Navigation, state, utils, answer handler, keyboard listener
    game-rounds.js      All game data constants + all round functions + helpers
    piano.js            Piano game (touch-only): songbook, keyboard, song play modes
    christmas.js        Christmas game (key C): snowy village scene, 5 levels, Santa finale
    progress.js         Progress IIFE (localStorage stats + mistake log) + Progress screen
  CLAUDE.md             This file
```

### Script Load Order

```html
<script src="js/audio.js"></script>          <!-- no deps, defines Audio_ -->
<script src="js/celebration.js"></script>    <!-- no deps besides DOM -->
<script src="js/touch-keyboard.js"></script> <!-- no deps, defines TouchKB -->
<script src="js/i18n.js"></script>           <!-- defines lang, I18N, t() -->
<script src="js/game-engine.js"></script>    <!-- needs Audio_, showCelebration, t() -->
<script src="js/game-rounds.js"></script>    <!-- needs everything above -->
<script src="js/piano.js"></script>          <!-- needs everything above -->
<script src="js/christmas.js"></script>      <!-- needs everything above (farmShade, mulberry32, …) -->
<script src="js/progress.js"></script>       <!-- needs everything above; engine calls it via typeof guards -->
```

All scripts share the global scope (no modules, no bundler). The load order matters because later scripts reference globals defined by earlier ones.

## Architecture

### Key Architectural Patterns

**Screen Navigation**: Three `<div class="screen">` elements (`#home`, `#game`, `#progress`) toggled via `.active` class. The `#game` screen is shared across all 27 modes — its content is rebuilt each round.

**Keyboard-First Input**: All interaction is keyboard-driven. Each game mode populates `activeKeyMap` (a dict mapping key strings to choice indices) and sets `correctKey`. The master `keydown` listener in `game-engine.js` dispatches through this map.

**Touch/iPad Support**: Every keyboard interaction has a touch equivalent. Choice buttons, memory cards, level-picker buttons, and the Words picker (carousel + favorites) are tappable. The free-typing games (Words spelling phase, Fix the Word) show `TouchKB` — an on-screen QWERTY (`touch-keyboard.js`) that appears only on touch-capable devices and routes taps through synthetic `keydown` events, so the master keyboard handler processes them identically to physical keys. Rounds call `TouchKB.show()`/`TouchKB.hide()`; `goHome()` always hides it.

**Game Mode Pattern**: Each mode follows the same structure:
- A `*Round()` function (e.g., `colorsRound()`, `wordsRound()`) in `game-rounds.js` that sets up the prompt, choices, `activeKeyMap`, `correctKey`, hint timer, and voice prompt
- `handleAnswer(selectedIdx, correctIdx)` in `game-engine.js` is the shared handler for choice-based games
- Words mode uses `handleWordKeyPress(key)` for letter-by-letter typing
- Fix the Word mode uses `handleFixWordKeyPress(key)` for free letter typing
- Memory mode uses `handleMemoryKeyPress(key)` for card flipping
- Word Search mode uses `handleWordSearchKey(key)` for row/column picking
- Old MacDonald mode (and the Animals game's Animal Farm level) uses `handleFarmKey(key)` for number keys and `farmPointer(e)` for touches on the moving animals
- Balloon Pop mode uses `handleBalloonKey(key)` for number keys and `balloonPointer(e)` for touches on the rising balloons
- Puzzles mode uses `pzPick(idx)` (tray buttons via the shared `activeKeyMap`; Space repeats the prompt)
- Trace mode is drawn with pointer events (`trDown`/`trMove`/`trUp` on the board); keys go to `handleTraceKey(key)` (Space repeats the prompt, H shows how, Backspace starts over)
- Piano mode is touch-only: pointer events on the keyboard go to `pnPress()` → `pnJudge()`; the master keydown handler ignores every key but Escape
- Where Is It? picture levels use `handleWhereisKey(key)` for number keys and `wiPointer(e)` for touches on the picture (its riddle level uses the shared `handleAnswer`)
- School Day mode uses `scPick(idx)` (choice buttons via the shared `activeKeyMap`; Space repeats the prompt via `scSayPrompt()`)
- Christmas mode uses `handleXmasKey(key)`: number keys pick from the tray (or, in Santa's Sleigh, the house with that number), Space repeats the question

**27 Game Modes** (keys 1-9, 0, E, R, G, K, N, T, F, P, W, M, B, J, C, D, I, A, plus the touch-only Piano):
1. **Colors** — Find the named color swatch
2. **Shapes** — Find the named shape (SVG)
3. **Count** — Count emoji items and press the number
4. **Letters/ABCs** — See a picture (e.g. a kite), guess what letter it starts with, and press that key
5. **Animals** — Match animal to its sound (2 levels): Who Says? (classic 4-choice quiz) and Animal Farm, which reuses Old MacDonald's farm engine (`farmStartRound` with `mode: 'sound'`): the cartoon farm animals in natural coats (`FARM_NATURAL_HEX`) wander the farm and the child touches the one that makes the sound ("Who says moo?") or presses its number — 3 animals, 4 faster ones at 3+ stars. A wrong animal pops a speech bubble with its own sound and says it ("That's the pig! It says oink oink."). `farmState.game`/`mode` tell the two games apart; each keeps its own best score (`FARM_BEST_KEYS`)
6. **Math** — Addition problems with visual emoji groups
7. **Words** — Pick a word from 3 choices (keys 1/2/3), then spell it letter-by-letter
8. **Patterns** — Complete the repeating pattern sequence
9. **Rhymes** — Find the word that rhymes
0. **Memory** — Flip cards to find matching pairs
E. **Opposites** — Find the opposite concept (big/small, hot/cold, etc.)
R. **Reading** — Onset-rime blending (press starting letter), then full CVC blending at 3+ stars
G. **Geometry** — Sides, corners, and shape names (3 levels)
K. **Korean** — Korean words and phrases (6 levels): match pictures to spoken vocabulary, phrase comprehension, polite "___ 주세요" requests, colors & native numbers 1-5, body parts & action verbs, and reverse mode (see a picture, pick the Hangul word)
N. **More & Less** — Pre-addition number sense (3 levels): compare which group has more/fewer, one more/one less on a number line, number bonds on a five-frame (ten-frame at 3+ stars)
T. **Take Away** — Subtraction (3 levels): story mode where an animal eats treats and the child counts what's left, visual `n − k = ?` equations with crossed-out items, and mixed +/− practice
F. **Fix the Word** — Free-typing spelling recall (3 levels): a word from `WORDS_DATA` appears with hidden letters and the child types what's missing — first letter, any one letter, or two letters. Uses `handleFixWordKeyPress(key)`; no on-screen key hint (the word is spoken instead; the letter is spoken as a rescue hint after two misses)
P. **Portuguese** — Brazilian Portuguese words and phrases (6 levels), mirroring the Korean game's structure: match pictures to spoken vocabulary, phrase comprehension, polite "___, por favor" requests, colors & numbers 1-5, body parts & action verbs, and reverse mode (see a picture, pick the Portuguese word). Shares Wikipedia photo thumbnails with the Korean game via `KOREAN_IMAGE_CACHE` (keyed by wiki title)
W. **Word Search** — Find a word from `WORDS_DATA` hidden in a letter grid (3 levels): press the number of the row that hides it (level 1), rows 1-4 or columns 5-8 (level 2), and level 3 adds a look-alike decoy word so every letter must be checked. The word and emoji clue are shown, but its location is never hinted at; the letters light up and are spelled aloud only after a correct pick. `wsBuildGrid()` guarantees exactly one row/column contains the word
M. **Old MacDonald** — Cute cartoon farm animals (hand-drawn inline SVG: dog, cat, pig, cow, duck, sheep, chicken, each tinted any of 7 colors) wander Old MacDonald's farm, walking, grazing, blinking and wagging. The child touches the one named in the prompt ("Touch the red dog!") or presses its number (3 levels): Little Farm (3 animals, every kind and color different), Busy Farm (the target's color and kind each appear on another animal), Crazy Farm (a 2×2 of two kinds × two colors, faster). At 3+ stars they move faster and twin colors become look-alikes (red/pink, blue/purple). Correct touches earn points (+10, +15 on the first try) shown on the farm sign; the best score persists in localStorage (`farmBest`). The first round of a session plays the Old MacDonald tune (`Audio_.melody`). Animals move in a `requestAnimationFrame` loop (`farmTick`) that `goHome()` stops via `farmEndSession()`; only the painted SVG shapes are hit-testable so overlapping animals never steal a tap, and near misses count for the closest animal
B. **Balloon Pop** — Balloons float up from the hills; the child pops only the ones in the named color ("Pop the red balloons!") by touching them or pressing the number on them. Each good pop bursts into confetti, plays a rising note, counts aloud ("One! Two!") and fills a slot on the tally sign; fill every slot to earn a star (3 levels): Balloon Party (3 colors, pop 3), Rainbow Sky (5 colors, pop 4), Tricky Twins (target plus its look-alike colors, fast, pop 5). At 3+ stars balloons rise faster, and level 1 uses all 7 colors while level 2 adds look-alikes. Popping a wrong color is a goofy, kid-friendly disaster: the balloon bursts into a goo SPLAT, a sad "wah-wah-wah-wahhh" plays, a grumpy rain cloud drizzles, and a gust blows one collected balloon off the tally (each counts as one `resetStreak()`). The balloon sequence is precomputed inside `balloonsRound()` (seeded), so replays launch identical balloons; a `requestAnimationFrame` loop (`balloonTick`) floats them, and `goHome()` stops it via `balloonEndSession()`. A speed setting on the Balloon Pop level picker (🐢 Slow / 🚶 Normal / 🐇 Fast / 🚀 Zoom — tap a button or press ←/→; `BALLOON_SPEEDS`, saved in localStorage as `balloonSpeed`) multiplies every level's rise speed. A second toggle there (`N` key or tap; `balloonShowNumbers`, saved as `balloonNumbers`) hides the number badges for touch-screen play — number keys still pop balloons. Each balloon on screen wears the lowest free number key 1-9; only balloon bodies (not strings) are hit-testable
J. **Puzzles** — Jigsaw picture puzzles where **one puzzle is the whole game** (no five rounds): finishing it fills the last star and triggers the grand finale. A cartoon scene (`PZ_SCENES`: happy farm, rocket in space, under the sea, balloon party, dragon castle, candy land, dinosaur land, animal train, snowy night, bug garden — inline SVG, reusing the farm animal and balloon drawings, with seeded random colors) is cut into real jigsaw pieces with tabs and notches (5 levels: 2, 4, 6, 9, 12 pieces; a faint picture guide on the board fades out at levels 4-5). One empty spot sparkles at a time and the tray offers up to 4 of the still-loose pieces (keys 1-4 or tap); the right one flies into place, a wrong one wiggles (`resetStreak()`). Stars fill in proportion to pieces placed; the scene's name stays a surprise until the last piece, when the picture "comes alive" (CSS animations, spoken line like "You made a rocket in space! Whoosh!"). Every piece is the same scene SVG drawn through its own viewBox and clipped to its outline (`pzPiecePath`), so nothing is sliced. Scene, tabs, hole order and every tray offer are precomputed in `puzzleRound()`, so mistake replay rebuilds the identical puzzle. Switching language mid-puzzle re-labels it (`pzRelabel`) instead of restarting; `goHome()` calls `pzEndSession()`
C. **Christmas** — Five Christmas activities in one snowy night village (`js/christmas.js`). Whatever the child makes stays for the whole session (`xmasSession`, cosmetic, cleared by `xmasEndSession()` from `goHome()`): ornaments, light strings and bells pile up on the tree, snowmen line up, houses light up, and the tree's star glows brighter with each star. The fifth star triggers `xmFinale()`: the star blazes, the snow thickens and Santa's sleigh flies across the moon to "Jingle Bells" ("Merry Christmas, Lua!"), then the shared grand finale. The first round of a session plays "We Wish You a Merry Christmas". Levels (`XM_LEVEL_KINDS`): **Trim the Tree** (colors + counting: "Hang 3 red ornaments!" — tap the ornament N times, each flies onto the tree and is counted aloud; at 3+ stars two colors at once, where an extra one of a color is a mistake, so the child must know when to stop), **Twinkle Lights** (patterns: AB, then AAB/ABB/ABC with the gap anywhere at 3+ stars; the finished string lights up in a chase and moves onto the tree), **Build a Snowman** (biggest → medium → smallest snowball, each from a fresh tray of three, with "too big/too small" feedback; then find the carrot among silly noses, which get tried on and fall off; sizes are closer at 3+ stars), **Jingle Bells** (the bells play a short tune, the child rings it back; 2 notes on 3 bells, 3 notes on 4 bells at 3+ stars; a wrong bell replays the tune), **Santa's Sleigh** (numerals: "Santa has a present for house 4!" — tap the house or press 4; the sleigh drops the present down its chimney; at 3+ stars numbers go to 9, or the tag shows dots to count). Uses `Audio_.bell()`/`Audio_.jingle()` and `Audio_.melody(..., 'bell')`. All randomness happens inside `xmasRound()`, so replays rebuild the same round; switching language relabels the round (`xmasRelabel`) instead of restarting it

A. **Trace** — Trace a figure with Apple Pencil (or a finger or mouse) on a chalkboard (5 levels): Lines & Curves, Shapes, Numbers 0-9, Big Letters, Little Letters (`TR_FIGURES`). Each stroke is a soft "road" with a dotted middle, a numbered green start dot, direction chevrons, a buddy (🐝, 🐭, …) and a treat at its end; strokes follow preschool handwriting order and direction (circles start at the top, counterclockwise). Strokes are written in a tiny path language (`M`/`L`/`Q`/`D` dot/`E` elliptical arc by angles) parsed by `trParse()` and resampled to 1-unit spacing so a point's index is its distance along the stroke; little letters are zoomed to fill the board (`trFit`). Progress only advances near the frontier (`TR_LOOKAHEAD`) and only while the pen moves in the stroke's direction, so strokes must be traced in order and the right way, while wobbles inside the road are forgiven; the road fills with color behind the pen and a rising note plays as it goes. Lots of ink far off the road in one pen-down (`TR_OOPS_LEN`) is an "oops": the stray ink fades and `resetStreak()` is called once per figure. One traced figure = one star; letters then show their picture word (A → 🍎). Pencil extras: pressure-sensitive ink, coalesced 240 Hz samples, a hover ring, and palm rejection (finger/palm contacts on the board are ignored for `TR_PALM_MS` after the Pencil was seen, and the Pencil always takes over from a touch; the global multi-touch guard also never blocks a stylus). Ink is redrawn on resize/rotation. Buttons (with keycaps) for Hear it (Space), Show me (H: a ghost hand demonstrates the remaining strokes) and Start over (⌫). `trPick()` re-rolls the seed to avoid figures traced recently and writes the final seed back into `currentRoundMeta`, so replays rebuild the same figure. Switching language re-labels (`trRelabel`); `goHome()` calls `trEndSession()`. Drawing itself has no keyboard equivalent — tracing is inherently a pointer activity

🎹. **Piano** (touch-only, no home key — its card shows a 👆 badge; built for iPad) — A big rainbow piano (C4–C5, each white key its own color with its note name, C D E… or Dó Ré Mi… in PT, plus the five black keys) docked at the bottom of the screen (`.pn-dock`, fixed; the sound/language corner buttons are hidden via `body.piano-on`). Several fingers can play at once, and outside song play a finger can slide along the keys. Synth voices come from `Audio_.note(freq, instrument)` — 🎹 piano / 🔔 bells / 🤖 robot, chosen on the song picker or in free play and saved as `pianoInstrument`. `PN_SONGS` holds 11 public-domain songs with lyrics (Hot Cross Buns, Mary Had a Little Lamb, Twinkle, ABC Song, Old MacDonald, London Bridge, Row Your Boat, Jingle Bells, Wheels on the Bus, Itsy Bitsy Spider, Happy Birthday "dear Lu-a"), written as compact note tokens (`'C C G G A A G2'`, `c` = high C, `A#` = B♭) plus a lyric line with one syllable per note. 4 levels: Follow the Lights (the next key glows with a bouncing ⭐), Color Notes (the next note is a colored bubble on the "note road"; find the key of that color — black-key notes still glow), Copy Me (a 🦜 parrot plays up to 4 notes, the child plays them back; a miss replays them), and Free Play (no stars; a song box plays any song karaoke-style with the keys lighting up). In levels 1-3 **one song is the whole game**, like Puzzles: stars fill as the song goes, a wrong key still sounds but counts as one `resetStreak()`, and finishing plays the whole song back at tempo before the grand finale. Mistakes are keyed on the song (`describeRound().word` = song id), so Progress lists the song once and a replay jumps straight into it via `pnStartSong()` (in `nextRound()`). `goHome()` calls `pnEndSession()`, which clears every pending timer
I. **Where Is It?** (PT: *Cadê?*) — Learn body parts, clothes and things in the room (5 levels). Levels 1-4 show a big hand-drawn SVG picture — My Face (hair, eyes, ears, nose, mouth; + eyebrows, cheeks, chin, neck), My Body (a whole kid: head, arms, hands, tummy, legs, feet; + neck, shoulders, elbows, fingers, knees, toes), Get Dressed (the kid in a random outfit, one item per slot: hat/cap/winter hat, glasses/sunglasses, scarf, shirt/dress/sweater/coat, mittens, pants/shorts/skirt, shoes/socks/boots), My Room (a bedroom with bed, pillow, teddy bear, lamp, table, window, curtains, door, clock, picture, books, plant, rug, ball, toy box, chair). Four things get numbered callouts (dashed leader lines on the kid pictures, badges beside the thing in the room). "Where is the nose?" / "Cadê o nariz?" — touch the thing itself or its badge, or press 1-4 (Space repeats). A wrong touch names what was touched ("That's the ear! Where is the nose?"); a right one glows, sparkles, and gives the child something to do for real ("Touch your nose! Beep!", "Clap your hands!") or a fact ("We sleep in the bed."). Easy words before 3 stars, all words after. Kid look (skin tone, hair color/style), outfit and colors are seeded, so replays are identical. Only `.wi-part` groups are hit-testable (`elementFromPoint`, topmost wins), with invisible enlarged hit shapes for small parts. Level 5, What Is It For?, is riddles with 4 emoji choices ("What do we see with?" → 👀); each riddle's `avoid` list keeps other fair answers out of the wrong choices. Data: `WI_FACE_PARTS`, `WI_BODY_PARTS`, `WI_CLOTHES` (+ `WI_SLOT_SPOTS`), `WI_ROOM_THINGS`, `WI_THINGS`, `WI_RIDDLES`; each item carries PT gender/plural (`g`, `ptPl`; EN `pl`) for "Cadê o/a/os/as…", "Essa é a…", etc.

D. **School Day** — Get ready for school with a hand-drawn cartoon kid (inline SVG, `scKidSVG(wardrobe)`; every wearable is a layer, and items without a good emoji — raincoat, rain boots, winter hat — get choice icons cropped from the kid drawing via `scItemVisual`). 4 levels, 3 choices (4 at 3+ stars): **Get Dressed** (the kid starts in pajamas; "Put on your shirt!" — shirt → pants → socks → shoes → backpack, one item per star, so the outfit is derived from `stars` and replays exactly), **Morning Steps** (`SC_ROUTINE`: wake up → potty → brush teeth → get dressed → breakfast → shoes → backpack → bus → school; "What comes next?" with the last 2 steps shown, 1 at 3+ stars; distractors are always 3+ steps away so household order differences never make a wrong answer right; wrong picks explain "We already did that!" / "Not yet!"), **Pack Your Bag** ("What goes in your backpack?" — school things vs. silly too-big things like a bathtub or an elephant, which bonk off the bag; packed items peek out of the backpack (`scPacked`, display-only); at 3+ stars it sometimes flips to "What stays home?"), **Weather Ready** (sunny/rainy/snowy animated scene; pick what you need; a wrong pick is tried on for a moment — shorts in the snow — with a 🥶/🥵/💦 reaction). `goHome()` calls `scEndSession()`
**Progressive Difficulty**: Colors (advanced colors at 3+), Count, Math, Patterns, Words, More & Less, Take Away, Fix the Word, Word Search (longer words, trickier filler letters), Old MacDonald (faster animals, look-alike colors), Animals' Animal Farm level (4 faster animals), Balloon Pop (faster balloons, more and look-alike colors), School Day (4 choices, fewer routine clues, "What stays home?"), every Christmas level, Where Is It? (more and trickier words), and Trace (a narrower road) get harder at 3+ stars. Puzzles gets harder by level only (more pieces, fainter guide), since one puzzle is a whole game.

**No Answer Giveaways**: Choice-based games do NOT highlight the correct answer or auto-hint. The child is expected to be supervised by an adult who provides contextual help when needed. Voice prompts ask the question without revealing which key to press.

**Audio**: `Audio_` singleton in `audio.js` using Web Audio API for sound effects (tones, bells) and Web Speech API (`SpeechSynthesis`) for voice prompts. No external audio files or API keys.

**Progress**: 5-star system per session, streak counter with fire badge at 3+ (animated fire at 5+). Completing all 5 stars triggers a grand finale celebration with multi-wave particle burst.

**Persistent Progress & Mistake Replay** (`progress.js`): The `Progress` IIFE persists per-game stats (plays, correct, wrong, finales) and a mistake log to localStorage (key `luaProgress`). Rounds are generated deterministically: `nextRound()` swaps `Math.random` for a seeded PRNG (`mulberry32`) for the synchronous duration of the round function, so `game + level + seed + stars` fully reconstruct any round — including star-gated difficulty, since `stars` is temporarily set to the recorded value during replay. Wrong answers are recorded via the shared `resetStreak()` hook (every mode calls it exactly once per wrong answer; Memory is excluded because mismatched flips are normal gameplay); correct answers via `earnStar()`. The Progress screen (`#progress`, opened with `S` on home or the 📊 button, rendered by `renderProgressScreen()`) lists "tricky ones" — tapping one or pressing its number replays that exact round idempotently via the `pendingRetry` + `levelOverride` globals, bypassing the level picker; answering it correctly resolves the mistake. Words-mode mistakes store the word itself and replay jumps straight into spelling it (`selectWord`). New game modes get all of this for free as long as they generate the round synchronously inside their `*Round()` function and call `resetStreak()`/`earnStar()` once per answer.

**Color Theming**: Each game has a theme color that tints the game screen header area, matching the home screen card border color.

**Bilingual Mode (EN/PT)**: A language toggle button (bottom-left, or `L` key on home screen) switches between English and Portuguese. When PT is active: voice prompts speak Portuguese (pt-BR), choice labels show both languages (e.g. "vermelho" with "red" below), home card labels switch to Portuguese names. The `lang` global ('en'|'pt') is defined in `i18n.js`. All UI strings go through the `t()` helper. Words, Fix the Word, Word Search, and Rhymes games use English words (spelling/rhyming is language-specific); Word Search UI strings still translate. Game data objects have `pt` fields for Portuguese names (Colors, Shapes, Animals, Elements). Old MacDonald's colors also carry a feminine `ptF` form so they agree with the animal's gender ("a vaca vermelha").

## Design Constraints

- **Keyboard-first, touch-supported**: Every game must work via keyboard keys with visual keycap badges showing which key to press (exception: Piano is deliberately touch-only — the point is pressing the piano's own keys). Every interaction must ALSO work by tapping (iPad support): give buttons click handlers, and use `TouchKB` for any free-typing input. (Trace is similar: drawing is pointer-only by nature, but its helper actions still have keys.)
- **No build tools**: Plain `<script>` tags sharing global scope. No modules, no bundler, no transpiler.
- **No external dependencies**: Everything is self-contained. No CDN links, no npm packages.
- **3-year-old audience**: Large visuals, simple choices (max 4 options), encouraging voice feedback. No auto-hints — adult supervision provides contextual scaffolding.
- **Voice**: Questions are spoken aloud. Wrong answers get encouraging "try again" speech. The correct key is NOT revealed in voice prompts — the 5-second auto-hint provides help when needed.
