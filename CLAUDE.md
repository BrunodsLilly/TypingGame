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
  index.html            HTML shell — links CSS and 10 JS files
  css/
    styles.css          Shared CSS: variables, animations, responsive breakpoints, most games
    bus.css             Wheels on the Bus styles
    feed.css            Feed the Animals styles
    goodnight.css       Goodnight Farm styles
  js/
    audio.js            Audio_ IIFE (Web Audio API tones, melody, noise pop + SpeechSynthesis) + sound button
    celebration.js      Celebration overlay, CHEERS data, particle burst, grand finale
    touch-keyboard.js   TouchKB IIFE — on-screen QWERTY for touch devices (typing games)
    i18n.js             Language state (lang), I18N translations dict, t() helper
    game-engine.js      Navigation, state, utils, answer handler, keyboard listener
    game-rounds.js      Game data constants + round functions + helpers for the original 22 games
    bus.js              Wheels on the Bus (toddler game) — self-contained: data, i18n strings, levels, round
    feed.js             Feed the Animals (toddler game) — self-contained
    goodnight.js        Goodnight Farm (toddler game) — self-contained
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
<script src="js/bus.js"></script>            <!-- toddler games: need everything above (reuse FARM_* art) -->
<script src="js/feed.js"></script>
<script src="js/goodnight.js"></script>
<script src="js/progress.js"></script>       <!-- needs everything above; engine calls it via typeof guards -->
```

All scripts share the global scope (no modules, no bundler). The load order matters because later scripts reference globals defined by earlier ones.

The three toddler games live in their own files and register themselves into shared structures at load time: `Object.assign(I18N.en/pt, {...})` for their strings, `GAME_LEVELS.<game> = [...]` for levels (then `updateHomeLevelBadges()`). Every global they define carries the game's prefix (`bus*`/`BUS_*`, `feed*`/`FEED_*`, `gn*`/`goodnight*`/`GN_*`).

## Architecture

### Key Architectural Patterns

**Screen Navigation**: Three `<div class="screen">` elements (`#home`, `#game`, `#progress`) toggled via `.active` class. The `#game` screen is shared across all 25 modes — its content is rebuilt each round.

**Keyboard-First Input**: All interaction is keyboard-driven. Each game mode populates `activeKeyMap` (a dict mapping key strings to choice indices) and sets `correctKey`. The master `keydown` listener in `game-engine.js` dispatches through this map.

**Touch/iPad Support**: Every keyboard interaction has a touch equivalent. Choice buttons, memory cards, level-picker buttons, and the Words picker (carousel + favorites) are tappable. The free-typing games (Words spelling phase, Fix the Word) show `TouchKB` — an on-screen QWERTY (`touch-keyboard.js`) that appears only on touch-capable devices and routes taps through synthetic `keydown` events, so the master keyboard handler processes them identically to physical keys. Rounds call `TouchKB.show()`/`TouchKB.hide()`; `goHome()` always hides it.

**Game Mode Pattern**: Each mode follows the same structure:
- A `*Round()` function (e.g., `colorsRound()`, `wordsRound()`) in `game-rounds.js` that sets up the prompt, choices, `activeKeyMap`, `correctKey`, hint timer, and voice prompt
- `handleAnswer(selectedIdx, correctIdx)` in `game-engine.js` is the shared handler for choice-based games
- Words mode uses `handleWordKeyPress(key)` for letter-by-letter typing
- Fix the Word mode uses `handleFixWordKeyPress(key)` for free letter typing
- Memory mode uses `handleMemoryKeyPress(key)` for card flipping
- Word Search mode uses `handleWordSearchKey(key)` for row/column picking
- Old MacDonald mode uses `handleFarmKey(key)` for number keys and `farmPointer(e)` for touches on the moving animals
- Balloon Pop mode uses `handleBalloonKey(key)` for number keys and `balloonPointer(e)` for touches on the rising balloons
- Puzzles mode uses `pzPick(idx)` (tray buttons via the shared `activeKeyMap`; Space repeats the prompt)
- The toddler games (Wheels on the Bus, Feed the Animals, Goodnight Farm) receive EVERY key except Escape via `handleBusKey(key)` / `handleFeedKey(key)` / `handleGoodnightKey(key)`, so keyboard mashing always does something; number keys pick a specific target. `goHome()` calls `busEndSession()` / `feedEndSession()` / `goodnightEndSession()` and `Audio_.stopMusic()`. On a language switch the engine calls `<game>Relabel()` if defined (e.g. `busRelabel`) instead of restarting the round

**25 Game Modes** (keys 1-9, 0, E, R, G, K, N, T, F, P, W, M, B, J, U, Y, Z):
1. **Colors** — Find the named color swatch
2. **Shapes** — Find the named shape (SVG)
3. **Count** — Count emoji items and press the number
4. **Letters/ABCs** — See a picture (e.g. a kite), guess what letter it starts with, and press that key
5. **Animals** — Match animal to its sound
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
U. **Wheels on the Bus** — A toddler game (built for an 18-month-old): a big cartoon school bus drives along a road with five-speed parallax scenery (`busTile()` strips moved by the `busTick` `requestAnimationFrame` loop; wheels turn in step with the road). Nine parts are keys 1-9 with keycap badges: wheels, wipers, horn, doors, lights, and four windows holding two farm animals (heads cropped from the `FARM_ANIMALS` drawings, picked in the seeded round), a baby and a mommy. Tapping a part (near misses count for the nearest part) sings its verse: the part animates with its own sound (the bus speeds up for "round and round", pulls over to open and shut its doors, wipers sweep under a smiling rain cloud, the horn honks, the lights blink, passengers hop with a "Moo!" bubble), the line is spoken slowly ("The cow on the bus goes moo moo moo!"), then the music box (`Audio_.melody`, traditional tune) sings "moo moo moo, moo moo moo, all through the town" while the words light up karaoke-style. Each finished verse earns a star (2 levels): Sing Along (free play; number keys pick a part, any other key sings the next verse) and Where's the...? ("Where are the wipers?"; a wrong part plays its own little sound and the question is re-asked — one `resetStreak()` per wrong tap, no buzzer; `busAsk()` stores the question index in `currentRoundMeta.stars` so each mistake replays its own question). One persistent scene across stars, like Puzzles. While a verse plays, taps and keys only get a small bounce so the song is never cut off. `busRelabel()` switches language in place; `goHome()` stops everything via `busEndSession()`
Y. **Feed the Animals** — A toddler game (built for an 18-month-old): a hungry friend walks in, sits big in the middle of a picnic and begs with its mouth open. Tapping a food on the gingham blanket (or pressing a key) flies it in an arc into the mouth: chomp chomp with crunchy low `Audio_.pop`s, puffed cheeks and crumbs, "Yum yum!" plus its sound. Three bites fill the tummy sign; the full animal dances with hearts, says "I'm full! Thank you!" (PT agrees with the animal's gender: "Estou cheia! Obrigada!"), earns a star and walks off for the next friend. Animals are the `FARM_ANIMALS` drawings in natural colors plus a bunny 🥕, monkey 🍌 and bear 🍯 in the same style (`FEED_FRIENDS`); `feedAnimalSVG()` adds an open mouth and cheeks that puff up inside each animal's `fa-head` group. 3 levels: Yum Yum (free play: only the favorite food; every tap or key feeds), What do I eat? (2 foods, wanted one shown in a thought bubble), Picky Eaters (3 foods, spoken only). A wrong food gets a gentle head shake, "No thank you! I want a carrot!" and bounces back (one `resetStreak()`, never a buzzer). Number keys pick plates, Space repeats the ask, other keys or tapping the animal make it giggle. Taps during a bite only wiggle, and the next bite waits until the animal stops talking. Animal, foods and per-bite plate orders are generated in `feedRound()` so mistake replay rebuilds the round; the same animal never comes twice in a row (it re-picks a nearby seed and writes it to `currentRoundMeta.seed`, except on replays). `feedRelabel()` re-labels in place; `goHome()` stops everything via `feedEndSession()`
Z. **Goodnight Farm** — A bedtime wind-down for the youngest players: **one scene is the whole game**, no wrong answers, nothing loud. Five sleepy farm animals (`FARM_ANIMALS` drawings in gentle natural colors, with droopy lids, slow blinks and occasional yawns) stand in hay nests at sunset. Tapping one, pressing its number, or pressing any key tucks in the next awake one: a soft yawn glide, it lies down, a quilt slides over it, its eyes close, Zzz float up, and a slow voice says "Goodnight, cow. Moo..." ("Boa noite, vaquinha. Muuu..." — PT uses diminutives); a star appears, the sky darkens a step (`data-step` on `.gn-scene`), and `earnStar()` is called. Taps while an animal is settling only get a tiny reaction, so mashing never cuts off a goodnight; sleeping animals roll over and murmur when tapped. On the fifth star `earnStar()` calls `goodnightFinale()` **instead of** the grand finale and auto-return home: the lights go out one by one, the moon rises and smiles, fireflies drift, "Goodnight, farm. Sweet dreams!", and Brahms' Lullaby plays (`GN_LULLABY`, quiet sine). The scene then stays as a sleeping farm; tapping the moon or Space replays the lullaby. Timers go through `gnLater()` so `goodnightEndSession()` cancels them; `goodnightRelabel()` re-labels a half-tucked farm in place. Container-query layout (one zigzag row in landscape, two rows in portrait); respects `prefers-reduced-motion`

**Progressive Difficulty**: Colors (advanced colors at 3+), Count, Math, Patterns, Words, More & Less, Take Away, Fix the Word, Word Search (longer words, trickier filler letters), and Old MacDonald (faster animals, look-alike colors), and Balloon Pop (faster balloons, more and look-alike colors) get harder at 3+ stars. Puzzles gets harder by level only (more pieces, fainter guide), since one puzzle is a whole game.

**Toddler Games** (Wheels on the Bus, Feed the Animals, Goodnight Farm): designed for ~18-month-olds — pure cause and effect, every tap and every key does something, huge targets, slow speech (rate ~0.7-0.75), no buzzer, and rapid taps never cut off speech in progress (they get a small wiggle instead). Their level 1 is always free play with no wrong answers.

**No Answer Giveaways**: Choice-based games do NOT highlight the correct answer or auto-hint. The child is expected to be supervised by an adult who provides contextual help when needed. Voice prompts ask the question without revealing which key to press.

**Audio**: `Audio_` singleton in `audio.js` using Web Audio API for sound effects (tones; `Audio_.tone()`, `Audio_.melody(notes, beat, vol, type)` with `0` = rest, `Audio_.stopMusic()` cancels queued notes) and Web Speech API (`SpeechSynthesis`) for voice prompts. No external audio files or API keys.

**Progress**: 5-star system per session, streak counter with fire badge at 3+ (animated fire at 5+). Completing all 5 stars triggers a grand finale celebration with multi-wave particle burst.

**Persistent Progress & Mistake Replay** (`progress.js`): The `Progress` IIFE persists per-game stats (plays, correct, wrong, finales) and a mistake log to localStorage (key `luaProgress`). Rounds are generated deterministically: `nextRound()` swaps `Math.random` for a seeded PRNG (`mulberry32`) for the synchronous duration of the round function, so `game + level + seed + stars` fully reconstruct any round — including star-gated difficulty, since `stars` is temporarily set to the recorded value during replay. Wrong answers are recorded via the shared `resetStreak()` hook (every mode calls it exactly once per wrong answer; Memory is excluded because mismatched flips are normal gameplay); correct answers via `earnStar()`. The Progress screen (`#progress`, opened with `S` on home or the 📊 button, rendered by `renderProgressScreen()`) lists "tricky ones" — tapping one or pressing its number replays that exact round idempotently via the `pendingRetry` + `levelOverride` globals, bypassing the level picker; answering it correctly resolves the mistake. Words-mode mistakes store the word itself and replay jumps straight into spelling it (`selectWord`). New game modes get all of this for free as long as they generate the round synchronously inside their `*Round()` function and call `resetStreak()`/`earnStar()` once per answer.

**Color Theming**: Each game has a theme color that tints the game screen header area, matching the home screen card border color.

**Bilingual Mode (EN/PT)**: A language toggle button (bottom-left, or `L` key on home screen) switches between English and Portuguese. When PT is active: voice prompts speak Portuguese (pt-BR), choice labels show both languages (e.g. "vermelho" with "red" below), home card labels switch to Portuguese names. The `lang` global ('en'|'pt') is defined in `i18n.js`. All UI strings go through the `t()` helper. Words, Fix the Word, Word Search, and Rhymes games use English words (spelling/rhyming is language-specific); Word Search UI strings still translate. Game data objects have `pt` fields for Portuguese names (Colors, Shapes, Animals, Elements). Old MacDonald's colors also carry a feminine `ptF` form so they agree with the animal's gender ("a vaca vermelha").

## Design Constraints

- **Keyboard-first, touch-supported**: Every game must work via keyboard keys with visual keycap badges showing which key to press. Every interaction must ALSO work by tapping (iPad support): give buttons click handlers, and use `TouchKB` for any free-typing input.
- **No build tools**: Plain `<script>` tags sharing global scope. No modules, no bundler, no transpiler.
- **No external dependencies**: Everything is self-contained. No CDN links, no npm packages.
- **3-year-old audience**: Large visuals, simple choices (max 4 options), encouraging voice feedback. No auto-hints — adult supervision provides contextual scaffolding.
- **Voice**: Questions are spoken aloud. Wrong answers get encouraging "try again" speech. The correct key is NOT revealed in voice prompts — the 5-second auto-hint provides help when needed.
