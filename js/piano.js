// ============================================
// Piano — a touch-only rainbow piano with songs to play (iPad)
// ============================================
//
// A big rainbow piano (C4 to C5 plus the five black keys) sits docked at
// the bottom of the screen. It is built for touch: several fingers can play
// at once (chords), and in free play a finger can slide along the keys for
// a glissando. A computer keyboard plays it too: the letter keys C D E F G
// A B play those notes, Shift makes a note sharp and Option/Alt makes it
// flat (Shift+B = B♯ = high C). Keycaps appear on the keys after the first
// key press, so touch-only players never see them; a short guide on the
// piano's case shows on devices with a mouse or trackpad.
//
// Four levels:
//   1. Follow the Lights — pick a song; the next key glows and a star bounces over it
//   2. Color Notes — the next note is a colored bubble; find the key of that color
//   3. Copy Me — a parrot plays a few notes, then the child plays them back
//   4. Free Play — play anything; the song box plays any song karaoke-style
//
// In levels 1-3 one song is the whole game (like Puzzles): stars fill as
// the song goes, and finishing it plays the whole song back at tempo before
// the grand finale. A wrong key still sounds (it's a piano!) but counts as
// one resetStreak(). Mistakes are keyed on the song (describeRound's
// `word`), so the Progress screen lists the song once and replaying it
// jumps straight into that song (see nextRound()).

/**
 * White keys, left to right. `soft` is a light tint of the key's color.
 * Two C's get different colors so color-matching is never ambiguous.
 */
const PN_WHITE = [
  { id: 'C4', name: 'C', pt: 'Dó',  color: '#ff4d4d', soft: '#ff4d4d40' },
  { id: 'D4', name: 'D', pt: 'Ré',  color: '#ff9f1a', soft: '#ff9f1a40' },
  { id: 'E4', name: 'E', pt: 'Mi',  color: '#f9ca24', soft: '#f9ca2448' },
  { id: 'F4', name: 'F', pt: 'Fá',  color: '#44bd32', soft: '#44bd3240' },
  { id: 'G4', name: 'G', pt: 'Sol', color: '#17c0eb', soft: '#17c0eb40' },
  { id: 'A4', name: 'A', pt: 'Lá',  color: '#3c6cff', soft: '#3c6cff38' },
  { id: 'B4', name: 'B', pt: 'Si',  color: '#a55eea', soft: '#a55eea38' },
  { id: 'C5', name: 'C', pt: 'Dó',  color: '#ff5fc8', soft: '#ff5fc840' },
];

/** Black keys: `after` is the index of the white key they sit after. */
const PN_BLACK = [
  { id: 'C#4', after: 0, name: 'C♯', pt: 'Dó♯' },
  { id: 'D#4', after: 1, name: 'E♭', pt: 'Mi♭' },
  { id: 'F#4', after: 3, name: 'F♯', pt: 'Fá♯' },
  { id: 'G#4', after: 4, name: 'G♯', pt: 'Sol♯' },
  { id: 'A#4', after: 5, name: 'B♭', pt: 'Si♭' },
];

/** Keycap shown on each key once the computer keyboard has been used. */
const PN_CAPS = {
  C4: 'C', D4: 'D', E4: 'E', F4: 'F', G4: 'G', A4: 'A', B4: 'B', C5: '⇧B',
  'C#4': '⇧C', 'D#4': '⇧D', 'F#4': '⇧F', 'G#4': '⇧G', 'A#4': '⇧A',
};

/** Semitones above middle C for each letter key. */
const PN_LETTER_STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** Every key on the piano, low to high (index = semitones above middle C). */
const PN_CHROMATIC = ['C4', 'C#4', 'D4', 'D#4', 'E4', 'F4', 'F#4', 'G4', 'G#4', 'A4', 'A#4', 'B4', 'C5'];

/** Frequency (Hz) of every key, equal temperament from middle C. */
const PN_FREQ = {};
PN_CHROMATIC
  .forEach((id, i) => { PN_FREQ[id] = 261.6256 * Math.pow(2, i / 12); });

/** Instrument choices (saved in localStorage as `pianoInstrument`). */
const PN_INSTRUMENTS = [
  { id: 'piano', emoji: '🎹' },
  { id: 'bells', emoji: '🔔' },
  { id: 'robot', emoji: '🤖' },
];

/** @type {string} Current instrument voice id */
let pnInstrument = 'piano';
try {
  const saved = localStorage.getItem('pianoInstrument');
  if (PN_INSTRUMENTS.some(i => i.id === saved)) pnInstrument = saved;
} catch (_) { /* ignore */ }

/**
 * The songbook, easiest first. Every song fits the piano (C4-C5, plus B♭).
 * Each phrase is [notes, lyrics]:
 *   notes  — space-separated tokens: a letter C-B (octave 4) or `c` (high C),
 *            an optional `#`, then an optional length in beats (default 1),
 *            e.g. `E`, `G2`, `D.5`, `A#.75`
 *   lyrics — one syllable per note; hyphens split words into syllables
 * `beat` is seconds per beat for the play-back demo.
 */
const PN_SONGS = [
  { id: 'hotcross', emoji: '🥯', name: 'Hot Cross Buns', pt: 'Pãozinho Quente', beat: 0.42, phrases: [
    ['E D C2', 'Hot cross buns!'],
    ['E D C2', 'Hot cross buns!'],
    ['C.5 C.5 C.5 C.5 D.5 D.5 D.5 D.5', 'One a pen-ny, two a pen-ny'],
    ['E D C2', 'Hot cross buns!'],
  ] },
  { id: 'mary', emoji: '🐑', name: 'Mary Had a Little Lamb', pt: 'Maria Tinha um Carneirinho', beat: 0.4, phrases: [
    ['E D C D E E E2', 'Ma-ry had a lit-tle lamb,'],
    ['D D D2 E G G2', 'lit-tle lamb, lit-tle lamb,'],
    ['E D C D E E E E', 'Ma-ry had a lit-tle lamb, its'],
    ['D D E D C4', 'fleece was white as snow.'],
  ] },
  { id: 'twinkle', emoji: '⭐', name: 'Twinkle Twinkle Little Star', pt: 'Brilha, Brilha, Estrelinha', beat: 0.42, phrases: [
    ['C C G G A A G2', 'Twin-kle, twin-kle, lit-tle star,'],
    ['F F E E D D C2', 'how I won-der what you are!'],
    ['G G F F E E D2', 'Up a-bove the world so high,'],
    ['G G F F E E D2', 'like a dia-mond in the sky.'],
    ['C C G G A A G2', 'Twin-kle, twin-kle, lit-tle star,'],
    ['F F E E D D C2', 'how I won-der what you are!'],
  ] },
  { id: 'abc', emoji: '🔤', name: 'The ABC Song', pt: 'Canção do ABC', beat: 0.4, phrases: [
    ['C C G G A A G2', 'A B C D E F G,'],
    ['F F E E D.5 D.5 D.5 D.5 C2', 'H I J K L M N O P,'],
    ['G G F2 E E D2', 'Q R S, T U V,'],
    ['G.5 G.5 G F2 E E D2', 'Dou-ble-U X, Y and Z.'],
    ['C C G G A A G2', 'Now I know my A B Cs,'],
    ['F F E E D D C2', 'next time won\'t you sing with me?'],
  ] },
  { id: 'macdonald', emoji: '🚜', name: 'Old MacDonald', pt: 'Seu Lobato', beat: 0.38, phrases: [
    ['C C C G A A G2', 'Old Mac-Don-ald had a farm,'],
    ['E E D D C3', 'E-I-E-I-O!'],
    ['C C C G A A G2', 'On his farm he had a cow,'],
    ['E E D D C3', 'E-I-E-I-O!'],
  ] },
  { id: 'london', emoji: '🌉', name: 'London Bridge', pt: 'Ponte de Londres', beat: 0.38, phrases: [
    ['G1.5 A.5 G F E F G2', 'Lon-don Bridge is fall-ing down,'],
    ['D E F2 E F G2', 'fall-ing down, fall-ing down,'],
    ['G1.5 A.5 G F E F G2', 'Lon-don Bridge is fall-ing down,'],
    ['D2 G2 E C3', 'my fair la-dy!'],
  ] },
  { id: 'rowboat', emoji: '🚣', name: 'Row, Row, Row Your Boat', pt: 'Rema, Rema, Remador', beat: 0.2, phrases: [
    ['C3 C3 C2 D1 E3', 'Row, row, row your boat'],
    ['E2 D1 E2 F1 G6', 'gent-ly down the stream.'],
    ['c c c G G G E E E C C C', 'Mer-ri-ly, mer-ri-ly, mer-ri-ly, mer-ri-ly,'],
    ['G2 F1 E2 D1 C6', 'life is but a dream!'],
  ] },
  { id: 'jingle', emoji: '🔔', name: 'Jingle Bells', pt: 'Bate o Sino', beat: 0.3, phrases: [
    ['E E E2 E E E2', 'Jin-gle bells, jin-gle bells,'],
    ['E G C1.5 D.5 E4', 'jin-gle all the way!'],
    ['F F F1.5 F.5 F E E E.5 E.5', 'Oh what fun it is to ride in a'],
    ['E D D E D2 G2', 'one-horse o-pen sleigh, hey!'],
    ['E E E2 E E E2', 'Jin-gle bells, jin-gle bells,'],
    ['E G C1.5 D.5 E4', 'jin-gle all the way!'],
    ['F F F1.5 F.5 F E E E.5 E.5', 'Oh what fun it is to ride in a'],
    ['G G F D C4', 'one-horse o-pen sleigh!'],
  ] },
  { id: 'bus', emoji: '🚌', name: 'The Wheels on the Bus', pt: 'As Rodas do Ônibus', beat: 0.36, phrases: [
    ['C F F.5 F.5 F A c A F2', 'The wheels on the bus go round and round,'],
    ['G E C2', 'round and round,'],
    ['c A F2', 'round and round.'],
    ['C F F.5 F.5 F A c A F2', 'The wheels on the bus go round and round,'],
    ['G2 C C F3', 'all through the town!'],
  ] },
  { id: 'spider', emoji: '🕷️', name: 'Itsy Bitsy Spider', pt: 'A Dona Aranha', beat: 0.2, phrases: [
    ['C1 F2 F1 F2 G1 A2 A1', 'The it-sy bit-sy spi-der'],
    ['A2 G1 F2 G1 A3 F3', 'climbed up the wa-ter spout.'],
    ['A3 A2 A#1 c6', 'Down came the rain'],
    ['c2 A#1 A2 A#1 c3 A3', 'and washed the spi-der out.'],
    ['F3 F2 G1 A6', 'Out came the sun'],
    ['A2 G1 F2 G1 A3 F3', 'and dried up all the rain,'],
    ['C1 C1 F2 F1 F2 G1 A2 A1', 'and the it-sy bit-sy spi-der'],
    ['A2 G1 F2 G1 A3 F6', 'climbed up the spout a-gain!'],
  ] },
  { id: 'birthday', emoji: '🎂', name: 'Happy Birthday', pt: 'Feliz Aniversário', beat: 0.42, phrases: [
    ['C.75 C.25 D C F E2', 'Hap-py birth-day to you,'],
    ['C.75 C.25 D C G F2', 'hap-py birth-day to you,'],
    ['C.75 C.25 c A F E D2', 'hap-py birth-day dear frie-end,'],
    ['A G F2', 'hap-py day,'],
    ['A#.75 A#.25 A F G F2', 'hap-py birth-day to you!'],
  ] },
];

/** Tints for the song picker cards (cycled). */
const PN_CARD_TINTS = ['#ff6b9d', '#f9ca24', '#17c0eb', '#44bd32', '#a55eea', '#ff9f1a', '#3c6cff'];

/** @type {object|null} Live piano state (null when not playing). */
let pnState = null;

// ── Data helpers ───────────────────────────────────────────────────

/** Splits a lyric line into syllables ("Twin-kle star" → ["Twin-", "kle", "star"]). */
function pnSyllables(line) {
  const out = [];
  line.split(/\s+/).filter(Boolean).forEach(word => {
    const parts = word.split('-');
    parts.forEach((p, i) => out.push(i < parts.length - 1 ? p + '-' : p));
  });
  return out;
}

/**
 * Flattens a song into one list of notes:
 * {note, dur, syl, phrase, chunk}. `chunk` groups the notes the Copy Me
 * parrot plays at once (each phrase split evenly into runs of 4 or fewer).
 */
function pnFlatten(song) {
  const notes = [];
  let chunk = 0;
  song.phrases.forEach(([line, words], phrase) => {
    const syl = pnSyllables(words);
    const toks = line.trim().split(/\s+/);
    if (syl.length !== toks.length) console.warn(`Piano: "${song.id}" phrase ${phrase} has ${toks.length} notes but ${syl.length} syllables`);
    const parts = Math.ceil(toks.length / 4);
    toks.forEach((tok, i) => {
      const m = /^([A-Gc])(#?)([\d.]*)$/.exec(tok);
      if (!m) { console.warn(`Piano: bad note "${tok}" in ${song.id}`); return; }
      const note = m[1] === 'c' ? 'C5' : m[1] + m[2] + '4';
      notes.push({ note, dur: parseFloat(m[3]) || 1, syl: syl[i] || '', phrase, chunk: chunk + Math.floor(i * parts / toks.length) });
    });
    chunk += parts;
  });
  return notes;
}

/** Key info (color, label) for a note id. */
function pnKeyInfo(id) {
  const w = PN_WHITE.find(k => k.id === id);
  if (w) return { color: w.color, label: lang === 'pt' ? w.pt : w.name, black: false };
  const b = PN_BLACK.find(k => k.id === id);
  return { color: '#2d3436', label: b ? (lang === 'pt' ? b.pt : b.name) : '', black: true };
}

/** Song title in the current language. */
function pnTitle(song) {
  return lang === 'pt' ? song.pt : song.name;
}

/** Horizontal center of a key as a percentage of the keyboard width. */
function pnKeyCenter(id) {
  const wi = PN_WHITE.findIndex(k => k.id === id);
  if (wi >= 0) return (wi + 0.5) * 100 / PN_WHITE.length;
  const b = PN_BLACK.find(k => k.id === id);
  return b ? (b.after + 1) * 100 / PN_WHITE.length : 50;
}

/** Picks a random element (visual flourishes only). */
function pnAny(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

// ── Timers (every delayed step checks the session is still alive) ──

/** setTimeout tied to the current piano session; cleared by pnEndSession(). */
function pnLater(fn, ms) {
  const st = pnState;
  if (!st) return 0;
  const id = setTimeout(() => {
    st.timers.delete(id);
    if (pnState === st) fn();
  }, ms);
  st.timers.add(id);
  return id;
}

/** Stops a playing demo (song box, listen button, parrot, or finale replay). */
function pnCancelDemo() {
  const st = pnState;
  if (!st || !st.demo) return;
  st.demo.forEach(id => { clearTimeout(id); st.timers.delete(id); });
  st.demo = null;
}

/** Stops the piano (called from goHome and before every new round). */
function pnEndSession() {
  if (pnState) pnState.timers.forEach(clearTimeout);
  pnState = null;
  document.body.classList.remove('piano-on');
  gameScreen.classList.remove('pn-free');
}

// ── Building the screen ────────────────────────────────────────────

/** The piano's HTML: wooden case, nameplate, white keys, black keys. */
function pnPianoHTML() {
  let keys = '';
  PN_WHITE.forEach(k => {
    keys += `<div class="pn-key pn-white" data-note="${k.id}" style="--kc:${k.color};--kc-soft:${k.soft}">` +
      `<span class="pn-cap">${PN_CAPS[k.id]}</span>` +
      `<span class="pn-label">${lang === 'pt' ? k.pt : k.name}</span></div>`;
  });
  PN_BLACK.forEach(k => {
    keys += `<div class="pn-key pn-black" data-note="${k.id}" style="--b:${k.after + 1}">` +
      `<span class="pn-cap">${PN_CAPS[k.id]}</span></div>`;
  });
  return `<div class="pn-dock"><div class="pn-case" id="pn-case">
    <div class="pn-fall"><span class="pn-plate">🎹 ${Kids.names().length ? Kids.fill(t('pnPlateNamed')) : t('pnPlate')}</span>
      <span class="pn-kbd-hint" title="${t('pnKbdHint')}">⌨️ ${t('pnKbdShort')}</span></div>
    <div class="pn-keys" id="pn-keys">${keys}<div class="pn-pointer" id="pn-pointer">⭐</div></div>
  </div></div>`;
}

/** The instrument switch (shown on the song picker and in free play). */
function pnInstrumentsHTML() {
  return '<div class="pn-insts">' + PN_INSTRUMENTS.map(i =>
    `<button class="pn-inst${i.id === pnInstrument ? ' on' : ''}" data-inst="${i.id}" aria-label="${i.id}">${i.emoji}</button>`).join('') + '</div>';
}

/** Wires the instrument buttons inside the given element. */
function pnWireInstruments(el) {
  el.querySelectorAll('.pn-inst').forEach(btn => btn.addEventListener('click', () => {
    pnInstrument = btn.dataset.inst;
    try { localStorage.setItem('pianoInstrument', pnInstrument); } catch (_) { /* ignore */ }
    el.querySelectorAll('.pn-inst').forEach(b => b.classList.toggle('on', b === btn));
    // Play a little arpeggio so the child hears the new sound
    ['C4', 'E4', 'G4', 'C5'].forEach((n, i) => pnLater(() => Audio_.note(PN_FREQ[n], pnInstrument), i * 110));
  }));
}

/**
 * Builds the piano screen for a new session. Generated synchronously; the
 * song itself is chosen by the child afterwards (or by a mistake replay).
 */
function pianoRound() {
  pnEndSession();
  const level = getLevel('piano');
  const st = pnState = {
    level,
    mode: level === 3 ? 'free' : 'pick', // pick | play | done | free
    phase: null,                          // play mode: turn | demo | listen | wait
    song: null, notes: [], pos: 0,
    chunk: 0, revealed: -1,
    demo: null, timers: new Set(), pointers: new Map(),
    held: new Map(), // keyboard code → key element held down
    lastNudge: 0, starsShown: 0,
  };
  document.body.classList.add('piano-on');
  gameScreen.classList.toggle('pn-free', level === 3);
  keyHintBar.style.display = 'none';
  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';
  promptEmoji.textContent = '';
  extraArea.innerHTML = `<div class="pn-stage" id="pn-stage"></div>` + pnPianoHTML();
  st.stage = extraArea.querySelector('#pn-stage');
  st.keys = extraArea.querySelector('#pn-keys');
  st.pointer = extraArea.querySelector('#pn-pointer');
  pnWirePiano(st);

  if (st.mode === 'free') pnShowFree(true);
  else pnShowPicker();
}

/** Song picker (levels 1-3). The piano stays playable while choosing. */
function pnShowPicker() {
  const st = pnState;
  promptText.innerHTML = `<span class="farm-prompt-emoji">🎵</span> ${t('pnPick')}`;
  let html = '<div class="pn-songs">';
  PN_SONGS.forEach((s, i) => {
    const dots = pnFlatten(s).slice(0, 7).map(n => `<i style="background:${pnKeyInfo(n.note).color}"></i>`).join('');
    html += `<button class="pn-song" data-id="${s.id}" style="--sc:${PN_CARD_TINTS[i % PN_CARD_TINTS.length]}">` +
      `<span class="pn-song-emoji">${s.emoji}</span><span class="pn-song-name">${pnTitle(s)}</span>` +
      `<span class="pn-song-dots">${dots}</span></button>`;
  });
  html += '</div>' + pnInstrumentsHTML();
  st.stage.innerHTML = html;
  st.stage.querySelectorAll('.pn-song').forEach(btn => btn.addEventListener('click', () => {
    Audio_.tap();
    pnStartSong(btn.dataset.id);
  }));
  pnWireInstruments(st.stage);
  pnLater(() => Audio_.speak(t('pnPickSay')), 300);
}

/** Free play (level 4): the song box plays songs with the keys lighting up. */
function pnShowFree(greet = false) {
  const st = pnState;
  st.mode = 'free';
  st.song = null;
  st.notes = [];
  promptText.innerHTML = `<span class="farm-prompt-emoji">🎹</span> ${t('pnFree')}`;
  let html = `<div class="pn-box-title">🎶 ${t('pnSongBox')}</div><div class="pn-songs pn-songs-small">`;
  PN_SONGS.forEach((s, i) => {
    html += `<button class="pn-song" data-id="${s.id}" style="--sc:${PN_CARD_TINTS[i % PN_CARD_TINTS.length]}">` +
      `<span class="pn-song-emoji">${s.emoji}</span><span class="pn-song-name">${pnTitle(s)}</span></button>`;
  });
  html += '</div>' + pnInstrumentsHTML();
  st.stage.innerHTML = html;
  st.stage.querySelectorAll('.pn-song').forEach(btn => btn.addEventListener('click', () => pnFreeSong(btn.dataset.id)));
  pnWireInstruments(st.stage);
  if (greet) pnLater(() => Audio_.speak(t('pnFreeSay')), 300);
}

/** Free play: plays one song from the song box, karaoke-style. */
function pnFreeSong(id) {
  const st = pnState;
  const song = PN_SONGS.find(s => s.id === id);
  if (!st || !song) return;
  st.song = song;
  st.notes = pnFlatten(song);
  promptText.innerHTML = `<span class="farm-prompt-emoji">${song.emoji}</span> ${pnTitle(song)}`;
  st.stage.innerHTML = '<div class="pn-road-wrap"></div><button class="pn-stop">⏹</button>';
  st.stage.querySelector('.pn-stop').addEventListener('click', () => {
    Audio_.tap();
    pnCancelDemo();
    pnShowFree();
  });
  pnRenderRoad(0);
  Audio_.speak(pnTitle(song));
  pnLater(() => pnPlayRange(0, st.notes.length, song.beat, () => pnLater(() => pnShowFree(), 700), i => pnRenderRoad(i)), 1300);
}

// ── Playing a song (levels 1-3) ────────────────────────────────────

/**
 * Starts a song in the current level's play style. Also called by
 * nextRound() when a Progress-screen mistake replays a song.
 * @param {string} id - Song id
 */
function pnStartSong(id) {
  const st = pnState;
  const song = PN_SONGS.find(s => s.id === id);
  if (!st || !song) return;
  // Drop anything still pending from the picker (its greeting, a demo…)
  st.timers.forEach(clearTimeout);
  st.timers.clear();
  st.demo = null;
  st.song = song;
  st.notes = pnFlatten(song);
  st.pos = 0;
  st.chunk = 0;
  st.revealed = -1;
  st.mode = 'play';
  stars = 0;
  st.starsShown = 0;
  renderStars();
  st.stage.innerHTML = '<div class="pn-road-wrap"></div>';
  pnRenderPrompt();

  const intro = t('pnStart' + (st.level + 1)).replace('%s', pnTitle(song));
  if (st.level === 2) {
    // Copy Me: the parrot plays the first few notes after the intro
    st.phase = 'wait';
    pnRenderRoad();
    pnUpdateTarget();
    Audio_.speak(intro);
    pnLater(pnParrotPlay, 3200);
  } else {
    st.phase = 'turn';
    pnRenderRoad();
    pnUpdateTarget();
    Audio_.speak(intro);
  }
}

/** Title line with the "listen" button. */
function pnRenderPrompt() {
  const st = pnState;
  const song = st.song;
  promptText.innerHTML = `<span class="farm-prompt-emoji">${song.emoji}</span> ${pnTitle(song)} ` +
    `<button class="farm-say pn-listen" aria-label="listen">👂</button>`;
  promptText.querySelector('.pn-listen').addEventListener('click', pnListen);
}

/**
 * The 👂 button: plays the current phrase (levels 1-2) or the parrot's
 * notes again (Copy Me), then hands the turn back.
 */
function pnListen() {
  const st = pnState;
  if (!st || st.mode !== 'play') return;
  if (st.level === 2) {
    if (st.phase === 'turn' || st.phase === 'wait') { pnCancelDemo(); pnParrotPlay(); }
    return;
  }
  const ph = st.notes[st.pos].phrase;
  const from = st.notes.findIndex(n => n.phrase === ph);
  let to = from;
  while (to < st.notes.length && st.notes[to].phrase === ph) to++;
  st.phase = 'demo';
  pnUpdateTarget();
  pnPlayRange(from, to, st.song.beat, () => {
    st.phase = 'turn';
    pnRenderRoad();
    pnUpdateTarget();
  }, i => pnRenderRoad(i));
}

/** Copy Me: the parrot plays the current chunk, then it's the child's turn. */
function pnParrotPlay() {
  const st = pnState;
  if (!st || st.mode !== 'play') return;
  const from = st.notes.findIndex(n => n.chunk === st.chunk);
  let to = from;
  while (to < st.notes.length && st.notes[to].chunk === st.chunk) to++;
  st.pos = from;
  st.phase = 'listen';
  pnUpdateTarget();
  pnRenderRoad();
  pnPlayRange(from, to, st.song.beat * 1.2, () => {
    st.revealed = Math.max(st.revealed, st.chunk);
    st.phase = 'turn';
    pnRenderRoad();
    if (st.chunk < 2) Audio_.speak(t('pnYourTurn'));
  }, i => pnRenderRoad(i));
}

/**
 * Plays notes [from, to) of the current song at tempo, lighting each key.
 * @param {number} from
 * @param {number} to
 * @param {number} beat - Seconds per beat
 * @param {() => void} [onDone]
 * @param {(i: number) => void} [onEach] - Called as each note sounds
 */
function pnPlayRange(from, to, beat, onDone, onEach) {
  const st = pnState;
  pnCancelDemo();
  const demo = st.demo = [];
  let at = 0;
  for (let i = from; i < to; i++) {
    const n = st.notes[i];
    demo.push(pnLater(() => {
      pnLight(n.note, n.dur * beat);
      if (onEach) onEach(i);
    }, at * 1000));
    at += n.dur * beat;
  }
  demo.push(pnLater(() => {
    if (st.demo === demo) st.demo = null;
    if (onDone) onDone();
  }, at * 1000 + 250));
}

/** Sounds a key and lights it up for a moment (demo playback). */
function pnLight(id, durSec) {
  const st = pnState;
  const key = st.keys.querySelector(`.pn-key[data-note="${id}"]`);
  Audio_.note(PN_FREQ[id], pnInstrument);
  pnFloat(id);
  if (!key) return;
  key.classList.add('pn-lit');
  setTimeout(() => key.classList.remove('pn-lit'), Math.max(160, Math.min(500, durSec * 850)));
}

/**
 * Draws the "note road": the bubbles of one phrase with their syllables.
 * @param {number} [sing=-1] - Index of the note being sung by a demo, if any
 */
function pnRenderRoad(sing = -1) {
  const st = pnState;
  const wrap = st.stage.querySelector('.pn-road-wrap');
  if (!wrap || !st.notes.length) return;
  const focus = sing >= 0 ? sing : Math.min(st.pos, st.notes.length - 1);
  const ph = st.notes[focus].phrase;
  const copyMe = st.level === 2 && st.mode === 'play';

  let html = '';
  if (copyMe) {
    const listening = st.phase === 'listen' || st.phase === 'wait';
    html += `<div class="pn-parrot${listening ? ' singing' : ''}"><span class="pn-parrot-bird">🦜</span>` +
      `<span class="pn-say">${listening ? '👂 ' + t('pnListen') : '👆 ' + t('pnYourTurn')}</span></div>`;
  }
  html += '<div class="pn-road">';
  st.notes.forEach((n, i) => {
    if (n.phrase !== ph) return;
    const info = pnKeyInfo(n.note);
    let cls = '';
    if (sing >= 0) cls = i === sing ? 'sing' : (i < sing ? 'sung' : '');
    else if (st.mode === 'play') cls = i < st.pos ? 'done' : (i === st.pos && st.phase === 'turn' ? 'now' : '');
    // Copy Me hides notes the parrot hasn't played yet
    if (copyMe && n.chunk > st.revealed && !(sing >= 0 && i <= sing) && i >= st.pos) cls += ' hide';
    if (info.black) cls += ' blk';
    html += `<div class="pn-bubble ${cls}" style="--bc:${info.color}"><span class="pn-dot">${info.label}</span>` +
      `<span class="pn-syl">${n.syl}</span></div>`;
  });
  html += '</div>';
  wrap.innerHTML = html;
}

/**
 * Shows the glowing key + bouncing star. Level 1 always; level 2 only for
 * black-key notes (black keys have no color to match).
 */
function pnUpdateTarget() {
  const st = pnState;
  st.keys.querySelectorAll('.pn-target').forEach(k => k.classList.remove('pn-target'));
  st.pointer.classList.remove('show');
  if (st.mode !== 'play' || st.phase !== 'turn') return;
  const id = st.notes[st.pos].note;
  const info = pnKeyInfo(id);
  if (st.level === 0 || (st.level === 1 && info.black)) {
    const key = st.keys.querySelector(`.pn-key[data-note="${id}"]`);
    if (key) key.classList.add('pn-target');
    st.pointer.style.left = pnKeyCenter(id) + '%';
    st.pointer.classList.add('show');
  }
}

// ── Touch input ────────────────────────────────────────────────────

/**
 * Pointer handling for the whole keyboard: several fingers at once, and
 * (outside of song play) sliding a finger along the keys plays each one.
 */
function pnWirePiano(st) {
  const keys = st.keys;
  keys.addEventListener('pointerdown', e => {
    if (pnState !== st) return;
    const key = pnKeyAt(st, e.clientX, e.clientY);
    if (!key) return;
    e.preventDefault();
    try { keys.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
    st.pointers.set(e.pointerId, key);
    pnPress(key, true);
  });
  keys.addEventListener('pointermove', e => {
    if (pnState !== st || !st.pointers.has(e.pointerId)) return;
    if (st.mode === 'play') return; // no glissando while following a song
    const key = pnKeyAt(st, e.clientX, e.clientY);
    const prev = st.pointers.get(e.pointerId);
    if (key === prev) return;
    if (prev) prev.classList.remove('pn-down');
    st.pointers.set(e.pointerId, key);
    if (key) pnPress(key, false);
  });
  const release = e => {
    const key = st.pointers.get(e.pointerId);
    if (key) key.classList.remove('pn-down');
    st.pointers.delete(e.pointerId);
  };
  keys.addEventListener('pointerup', release);
  keys.addEventListener('pointercancel', release);
  keys.addEventListener('contextmenu', e => e.preventDefault());
}

/**
 * Finds the key under a screen point from the keys' own rectangles —
 * black keys first, since they sit on top of the white ones. This does not
 * depend on the browser's hit-testing of the overlapping keys, which iPad
 * Safari can resolve differently from other browsers (a black key's touch
 * landing on the white key underneath). A touch in the small gap between
 * two white keys goes to the nearer one.
 * @returns {HTMLElement|null}
 */
function pnKeyAt(st, x, y) {
  const box = st.keys.getBoundingClientRect();
  if (x < box.left || x > box.right || y < box.top || y > box.bottom) return null;
  const inside = r => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  for (const k of st.keys.querySelectorAll('.pn-black')) {
    if (inside(k.getBoundingClientRect())) return k;
  }
  let best = null, bestDist = Infinity;
  for (const k of st.keys.querySelectorAll('.pn-white')) {
    const r = k.getBoundingClientRect();
    if (inside(r)) return k;
    const d = Math.abs((r.left + r.right) / 2 - x);
    if (d < bestDist) { bestDist = d; best = k; }
  }
  return best;
}

/**
 * A key was touched: it always sounds; during song play a fresh touch is
 * also checked against the next note.
 */
function pnPress(key, fresh) {
  const st = pnState;
  const id = key.dataset.note;
  Audio_.note(PN_FREQ[id], pnInstrument);
  key.classList.add('pn-down');
  pnFloat(id);
  if (fresh && st.mode === 'play' && st.phase === 'turn') pnJudge(id, key);
}

// ── Computer keyboard input ────────────────────────────────────────

/**
 * The piano key a keyboard event plays, or null. Uses `e.code` (the
 * physical key), so it works whatever Shift or Option do to `e.key`
 * (Option+E is a dead key on a Mac). Shift = sharp, Option/Alt = flat;
 * both together cancel out. E♯ = F, B♯ = high C, F♭ = E; C♭ is below the
 * piano and plays nothing.
 */
function pnNoteForKey(e) {
  const m = /^Key([A-G])$/.exec(e.code);
  if (!m) return null;
  const step = PN_LETTER_STEP[m[1]] + (e.shiftKey ? 1 : 0) - (e.altKey ? 1 : 0);
  return PN_CHROMATIC[step] || null;
}

/**
 * Keydown while the piano is on (called by the master keydown handler).
 * Each physical key plays once per press (auto-repeat is ignored) and its
 * piano key stays down until it is released, so chords work too.
 */
function pnKeyDown(e) {
  const st = pnState;
  if (!st || e.ctrlKey || e.metaKey) return; // leave browser shortcuts alone
  let id = pnNoteForKey(e);
  if (!id) return;
  e.preventDefault();
  if (e.repeat) return;
  document.body.classList.add('pn-kbd');
  // A plain C also counts as high C when that is the song's next note
  if (id === 'C4' && st.mode === 'play' && st.phase === 'turn' && st.notes[st.pos] && st.notes[st.pos].note === 'C5') id = 'C5';
  const key = st.keys.querySelector(`.pn-key[data-note="${id}"]`);
  if (!key) return;
  const prev = st.held.get(e.code);
  if (prev) prev.classList.remove('pn-down');
  st.held.set(e.code, key);
  pnPress(key, true);
}

/** Lets a key go when its keyboard key is released. */
document.addEventListener('keyup', e => {
  const st = pnState;
  if (!st) return;
  const key = st.held.get(e.code);
  if (key) key.classList.remove('pn-down');
  st.held.delete(e.code);
});

/** Switching windows mid-press never leaves a key stuck down. */
window.addEventListener('blur', () => {
  const st = pnState;
  if (!st) return;
  st.held.forEach(key => key.classList.remove('pn-down'));
  st.held.clear();
});

/** A music note floats up from a key. */
function pnFloat(id) {
  const st = pnState;
  const el = document.createElement('span');
  el.className = 'pn-float';
  el.textContent = pnAny(['♪', '♫', '♩', '♬']);
  el.style.left = pnKeyCenter(id) + '%';
  el.style.color = pnKeyInfo(id).black ? '#dfe6e9' : pnKeyInfo(id).color;
  el.style.setProperty('--drift', (Math.random() * 40 - 20).toFixed(0) + 'px');
  st.keys.appendChild(el);
  setTimeout(() => el.remove(), 1100);
}

/** Checks a key press against the song's next note. */
function pnJudge(id, key) {
  const st = pnState;
  const want = st.notes[st.pos];
  if (id === want.note) {
    st.pos++;
    streak++;
    updateStreak();
    key.classList.add('pn-good');
    setTimeout(() => key.classList.remove('pn-good'), 350);

    if (st.pos >= st.notes.length) { pnComplete(); return; }

    const s = Math.min(MAX_STARS - 1, Math.floor(st.pos * MAX_STARS / st.notes.length));
    if (s !== st.starsShown) {
      stars = st.starsShown = s;
      renderStars();
    }

    // Copy Me: finished the parrot's notes → a little cheer, then the next ones
    if (st.level === 2 && st.notes[st.pos].chunk !== want.chunk) {
      st.chunk = st.notes[st.pos].chunk;
      st.phase = 'wait';
      pnRenderRoad();
      const yay = t('pnYay');
      pnLater(() => Audio_.speak(pnAny(yay)), 350);
      pnLater(pnParrotPlay, 1700);
      return;
    }
    pnRenderRoad();
    pnUpdateTarget();
  } else {
    resetStreak();
    key.classList.add('pn-oops');
    setTimeout(() => key.classList.remove('pn-oops'), 450);
    if (st.level === 2) {
      // Copy Me: the parrot plays the notes again from the start
      st.phase = 'wait';
      st.pos = st.notes.findIndex(n => n.chunk === st.chunk);
      pnRenderRoad();
      pnLater(() => Audio_.speak(t('pnOops')), 300);
      pnLater(pnParrotPlay, 1800);
      return;
    }
    // Levels 1-2: nudge, with a gentle spoken reminder at most every 5s
    const target = st.keys.querySelector('.pn-target');
    if (target) {
      target.classList.remove('pn-nudge');
      void target.offsetWidth;
      target.classList.add('pn-nudge');
    }
    const now = Date.now();
    if (now - st.lastNudge > 5000) {
      st.lastNudge = now;
      const info = pnKeyInfo(want.note);
      const msg = st.level === 1 && !info.black ? t('pnNudge2') : t('pnNudge1');
      pnLater(() => Audio_.speak(msg), 350);
    }
  }
}

/** The song is done: cheer, play the whole song back, then the finale. */
function pnComplete() {
  const st = pnState;
  st.mode = 'done';
  st.phase = null;
  pnUpdateTarget();
  stars = st.starsShown = MAX_STARS - 1;
  renderStars();
  showCelebration();
  Audio_.celebration();
  promptText.innerHTML = `<span class="farm-prompt-emoji">🎉</span> ${pnTitle(st.song)}`;
  pnRenderRoad();
  pnLater(() => Audio_.speak(t('pnDone').replace('%s', pnTitle(st.song))), 500);
  pnLater(() => pnPlayRange(0, st.notes.length, st.song.beat, () => {
    if (currentGame !== 'piano') return;
    earnStar(); // fills the last star → grand finale
  }, i => pnRenderRoad(i)), 3600);
}
