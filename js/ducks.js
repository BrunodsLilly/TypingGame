// ============================================
// SORA'S DUCKS — splash the ducklings into the pond and count them
// ============================================
//
// A toddler game made for Sora (18 months old, loves ducks, learning to
// count). Mama duck swims on a sunny pond and her ducklings wait on the
// bank. Every tap (or any key) sends one duckling hopping into the water:
// SPLASH, a quack, and it is counted out loud — "One!", "Two!", "Three!" —
// while a big numeral pops up, the duckling gets its number, and the
// counting sign lights up. One tap = one duck = one number word, which is
// exactly what counting is at this age. When everyone is in: "Three little
// ducks! Quack, quack, quack!", a star, and the ducklings follow mama off
// across the pond so the next ones can waddle in.
//
// Levels: 1 "One, Two, Three" and 2 "Five Little Ducks" are free play with
// no wrong answers (every tap and every key is a splash). 3 "Peekaboo
// Ducks" hides the ducklings behind bushes among a few other little
// friends; a bush with a frog gets a friendly "That's a frog! Ribbit!" and
// the question again (resetStreak() once per wrong bush, never a buzzer).
//
// Every round is generated synchronously in ducksRound() (inside the
// engine's seeded Math.random window), so Progress-screen replays rebuild it
// exactly.

/** Who the game is for: her name is spoken in the prompts. */
const DUCK_NAME = 'Sora';

// ── Strings ──

Object.assign(I18N.en, {
  duckPrompt: `Count the ducks, ${DUCK_NAME}!`,
  duckStart: `Quack quack! Let's count the ducks, ${DUCK_NAME}!`,
  duckTotalOne: 'One little duck!',
  duckTotalMany: '%s little ducks!',
  duckQuackWord: 'Quack',
  duckWhere: 'Where are the ducks?',
  duckPeek: 'Peekaboo!',
  duckThats: "That's a %s!",
  duckHint1: 'Tap a duck, or press any key — every splash is counted!',
  duckHint3: 'Tap a bush or press 1-%d · Space = say it again',
});
Object.assign(I18N.pt, {
  duckPrompt: `Conte os patinhos, ${DUCK_NAME}!`,
  duckStart: `Quá quá! Vamos contar os patinhos, ${DUCK_NAME}!`,
  duckTotalOne: 'Um patinho!',
  duckTotalMany: '%s patinhos!',
  duckQuackWord: 'Quá',
  duckWhere: 'Cadê os patinhos?',
  duckPeek: 'Achou!',
  duckThats: 'Esse é o %s!',
  duckHint1: 'Toque num patinho, ou aperte qualquer tecla — cada tchibum é contado!',
  duckHint3: 'Toque num arbusto ou aperte 1-%d · Espaço = repetir',
});

GAME_LEVELS.ducks = [
  { name: 'One, Two, Three', ptName: 'Um, Dois, Três', desc: 'Every tap is a splash!', ptDesc: 'Todo toque é um tchibum!', emoji: '🐥' },
  { name: 'Five Little Ducks', ptName: 'Cinco Patinhos', desc: 'One more duck each time', ptDesc: 'Mais um patinho de cada vez', emoji: '🦆' },
  { name: 'Peekaboo Ducks', ptName: 'Cadê o Patinho?', desc: 'Find the hiding ducks', ptDesc: 'Ache os patinhos escondidos', emoji: '🙈' },
];

// ── Data ──

/**
 * The numbers 1-5: their words and the color each numeral always wears (on
 * the sign, on the duckling's badge and in the big pop-up).
 * @type {Array<{en: string, pt: string, color: string}>}
 */
const DUCK_NUMS = [
  { en: 'one', pt: 'um', color: '#ff5d5d' },
  { en: 'two', pt: 'dois', color: '#ff9f1c' },
  { en: 'three', pt: 'três', color: '#2fbf71' },
  { en: 'four', pt: 'quatro', color: '#339af0' },
  { en: 'five', pt: 'cinco', color: '#b266ff' },
];

/** How many ducklings each star's round has on the two free-play levels. */
const DUCK_COUNTS = [[1, 2, 3, 2, 3], [1, 2, 3, 4, 5]];

/** A rising note for each counted duck (C major pentatonic from C5). */
const DUCK_SCALE = [523.25, 587.33, 659.25, 783.99, 880];

/** Duckling yellows. */
const DUCK_HUES = ['#ffd93d', '#ffe169', '#ffca3a'];

/**
 * The other little friends hiding behind bushes on Peekaboo Ducks (all
 * masculine in Portuguese: "Esse é o sapo!").
 * @type {Array<{id: string, emoji: string, en: string, pt: string, sound: string, ptSound: string, tone: number}>}
 */
const DUCK_OTHERS = [
  { id: 'frog', emoji: '🐸', en: 'frog', pt: 'sapo', sound: 'Ribbit!', ptSound: 'Croac!', tone: 196 },
  { id: 'bunny', emoji: '🐰', en: 'bunny', pt: 'coelho', sound: 'Hop hop!', ptSound: 'Pula pula!', tone: 440 },
  { id: 'mouse', emoji: '🐭', en: 'mouse', pt: 'ratinho', sound: 'Squeak!', ptSound: 'Qui qui!', tone: 1568 },
];

/**
 * "With a quack quack here, and a quack quack there" from Old MacDonald
 * (traditional), as [frequency Hz, beats] in G major like OLD_MACDONALD_TUNE.
 */
const DUCK_TUNE = [
  [293.66, 0.5], [293.66, 0.5], [392, 1], [392, 1], [392, 1],
  [293.66, 0.5], [293.66, 0.5], [392, 1], [392, 1], [392, 2],
];

/** Beats of DUCK_TUNE that land on the word "quack" (mama quacks along). */
const DUCK_TUNE_QUACKS = [1, 2, 5, 6];

/** Seconds per beat of the opening tune. */
const DUCK_BEAT = 0.34;

/** Where the waiting ducklings' feet are (% of the field height). */
const DUCK_BANK_Y = 97;

/**
 * Pond layouts. On a wide field mama swims at the right end of the
 * ducklings' row. On a tall field (phones and tablets held upright) she
 * swims above them, so the row can use the full width and the ducklings
 * can be bigger. `pondY`/`mama` = feet positions (% of the field), `slot` =
 * spacing of the swimmers and `center` their middle for n ducklings,
 * `row`/`rowMany` = spacing on the bank for up to 4 / for 5.
 */
const DUCK_LAYOUTS = {
  wide: { pondY: 64, mama: [87, 64], slot: 14, center: n => 36 + (5 - n) * 3, row: 20, rowMany: 17, bush: [28, 24] },
  tall: { pondY: 74, mama: [74, 50], slot: 18.5, center: () => 50, row: 22, rowMany: 18.5, bush: [30, 24] },
};

/** Speech rate for this game: slow and clear for a toddler. */
const DUCK_RATE = 0.75;

// ── State ──

/**
 * State of the current round (one brood of ducklings).
 * phase: 'enter' (waddling in) → 'ready' ⇄ 'busy' (a duckling is jumping or
 * being counted, or a frog is saying hello) → 'done' (all counted).
 * Each duck is 'wait' (on the bank), 'hide' (behind a bush), 'jump' or
 * 'swim' (counted; `num` is its number).
 * @type {{field: HTMLElement, mama: HTMLElement, lay: object, level: number, n: number, ducks: Array<{hue: string, tuft: number, delay: string, blink: string, el: HTMLElement, state: string, num: number}>, spots: Array<{other: object|null, duck: number, out: boolean, bush: HTMLElement, critter: HTMLElement|null}>|null, count: number, phase: string, anims: Animation[], idle: number|null, lastTouch: number, touched: boolean}|null}
 */
let duckState = null;

/** Pending timeouts of the current round (cleared on goHome / new round). */
let duckTimers = [];

/** True once the opening tune has played this session. */
let duckTunePlayed = false;

/** Private AudioContext for the quacks (Audio_ only plays fixed tones). */
let duckCtx = null;

// ── Helpers ──

/**
 * Runs fn after ms, but only if the same round is still on screen.
 * @param {() => void} fn
 * @param {number} ms
 */
function duckLater(fn, ms) {
  const st = duckState;
  const id = setTimeout(() => {
    duckTimers = duckTimers.filter(x => x !== id);
    if (st && duckState === st) fn();
  }, ms);
  duckTimers.push(id);
}

/** Cancels every pending timeout, the idle check and running jump animations. */
function duckClearTimers() {
  duckTimers.forEach(clearTimeout);
  duckTimers = [];
  if (duckState) {
    if (duckState.idle) clearInterval(duckState.idle);
    duckState.idle = null;
    duckState.anims.forEach(a => { try { a.cancel(); } catch (_) { /* ignore */ } });
    duckState.anims = [];
  }
}

/** True while the speech synthesizer is still talking. */
function duckTalking() {
  return Audio_.enabled && typeof speechSynthesis !== 'undefined' && speechSynthesis.speaking;
}

/** Speaks slowly for little ears. */
function duckSay(text) {
  Audio_.speak(text, DUCK_RATE);
}

/**
 * Runs fn once the voice has finished: after at least minMs, then as soon
 * as speech ends, but never later than maxMs.
 * @param {() => void} fn
 * @param {number} minMs
 * @param {number} maxMs
 */
function duckAfterSpeech(fn, minMs, maxMs) {
  const start = performance.now();
  const check = () => {
    if (performance.now() - start >= maxMs || !duckTalking()) fn();
    else duckLater(check, 120);
  };
  duckLater(check, minMs);
}

/** "One" / "Um" — the capitalized number word in the current language. */
function duckNumWord(n) {
  const w = lang === 'pt' ? DUCK_NUMS[n - 1].pt : DUCK_NUMS[n - 1].en;
  return w.charAt(0).toUpperCase() + w.slice(1);
}

/** "Three little ducks! Quack, quack, quack!" — one quack per duck. */
function duckTotalLine(n) {
  const head = n === 1 ? t('duckTotalOne') : t('duckTotalMany').replace('%s', duckNumWord(n));
  const quack = t('duckQuackWord');
  return `${head} ${[quack, ...Array(n - 1).fill(quack.toLowerCase())].join(', ')}!`;
}

/** Restarts a one-shot CSS animation class on an element. */
function duckRestart(el, cls, ms) {
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
  if (ms) setTimeout(() => el.classList.remove(cls), ms);
}

/** Converts viewport coordinates to the field's positioning box. */
function duckFieldPoint(cx, cy) {
  const field = duckState.field;
  const r = field.getBoundingClientRect();
  return { x: cx - r.left - field.clientLeft, y: cy - r.top - field.clientTop };
}

/** x (% of the field) of pond slot k when n ducklings will swim. */
function duckSlotX(k, n, lay) {
  return lay.center(n) + (k - (n - 1) / 2) * lay.slot;
}

/** x (% of the field) of place i in a centered row of n on the bank. */
function duckRowX(i, n, step) {
  return 50 + (i - (n - 1) / 2) * step;
}

/** Ends a session: stops every timer, animation and voice line of this game. */
function ducksEndSession() {
  if (!duckState) return;
  duckClearTimers();
  if (duckState.field && duckState.field.isConnected) duckState.field.remove();
  duckState = null;
  duckTunePlayed = false;
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
}

// ── Sounds (no failure buzzer anywhere) ──

/** Returns a running AudioContext for the quacks, or null (sound off / unsupported). */
function duckAudio() {
  if (!Audio_.enabled) return null;
  try {
    if (!duckCtx) duckCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (duckCtx.state === 'suspended') duckCtx.resume();
    return duckCtx;
  } catch (_) {
    return null;
  }
}

/**
 * One quack: a buzzy note that drops in pitch through a nasal "wah" filter.
 * Ducklings quack high (a peep), mama quacks low.
 * @param {number} [freq=640] - Pitch in Hz
 * @param {number} [vol=0.3] - Peak gain
 * @param {number} [delay=0] - Seconds from now
 */
function duckQuack(freq = 640, vol = 0.3, delay = 0) {
  const c = duckAudio();
  if (!c) return;
  try {
    const t0 = c.currentTime + 0.01 + delay;
    const osc = c.createOscillator();
    const bp = c.createBiquadFilter();
    const gain = c.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq * 1.12, t0);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.78, t0 + 0.16);
    bp.type = 'bandpass';
    bp.Q.value = 2.2;
    bp.frequency.setValueAtTime(freq * 2.2, t0);
    bp.frequency.linearRampToValueAtTime(freq * 3.4, t0 + 0.05);
    bp.frequency.linearRampToValueAtTime(freq * 2, t0 + 0.17);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.setValueAtTime(vol, t0 + 0.09);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
    osc.connect(bp);
    bp.connect(gain);
    gain.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + 0.2);
  } catch (_) { /* sound is a bonus */ }
}

/** A duckling's little quack, with its beak opening. */
function duckPeep(d) {
  duckQuack(700 + (d.tuft % 3) * 60, 0.26);
  duckRestart(d.el, 'peep', 600);
}

/** Mama's "quack quack" (two low quacks, a nod and a speech bubble). */
function duckMamaQuack(times = 2) {
  const st = duckState;
  if (!st) return;
  for (let i = 0; i < times; i++) duckQuack(400, 0.32, i * 0.2);
  const bubble = st.mama.querySelector('.duck-bubble');
  bubble.textContent = `${t('duckQuackWord')}!`;
  duckRestart(st.mama, 'quack', 900);
}

/** A splash: a noisy "sploosh" and a plink. */
function duckSplashSound() {
  Audio_.pop(650, 0.4);
  duckLater(() => Audio_.tone(1245, 0.09, 'sine', 0.08), 70);
}

// ── Drawing ──

/**
 * A duckling in the farm drawings' style: side view facing right, viewBox
 * 0 0 100 100, feet at ~y 96. Its lower beak (dk-jaw) opens when it quacks
 * and its legs (dk-legs) are hidden while it swims.
 * @param {string} c - Body color
 * @param {number} tuft - Which hair tuft (0-2)
 * @returns {string} SVG markup
 */
function duckLingSVG(c, tuft) {
  const d = farmShade(c, -0.18), l = farmShade(c, 0.55);
  const leg = (x, cls) => `<g class="${cls}" style="transform-origin:${x}px 83px">` +
    `<path d="M${x} 82 L${x} 93" stroke="${FARM_OL}" stroke-width="6" stroke-linecap="round"/>` +
    `<path d="M${x} 82 L${x} 93" stroke="#ff9f1c" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M${x - 5} 92 L${x + 10} 95 L${x - 5} 97.5 Z" fill="#ff9f1c" stroke="${FARM_OL}" stroke-width="2" stroke-linejoin="round"/></g>`;
  const tufts = [
    'M60 17 Q57 6 64 8 M65 16 Q67 7 72 10',
    'M62 17 Q62 6 68 6 Q66 11 68 16',
    'M58 18 Q54 9 60 8 M63 16 Q63 6 68 8 M68 17 Q72 9 76 12',
  ];
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
    <g class="dk-legs">${leg(40, 'dk-leg-b')}${leg(54, 'dk-leg-a')}</g>
    <path d="M24 64 Q8 56 12 42 Q22 50 33 54 Z" fill="${c}" ${FARM_S}/>
    <ellipse cx="46" cy="67" rx="27" ry="20" fill="${c}" ${FARM_S}/>
    <ellipse cx="50" cy="78" rx="15" ry="6" fill="${l}"/>
    <path class="dk-wing" style="transform-origin:34px 62px" d="M32 62 Q44 51 58 61 Q50 77 32 66 Z" fill="${d}" stroke="${FARM_OL}" stroke-width="2" stroke-linejoin="round"/>
    <g class="dk-head" style="transform-origin:60px 56px">
      <path d="${tufts[tuft % tufts.length]}" fill="none" stroke="${FARM_OL}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="64" cy="37" r="21" fill="${c}" ${FARM_S}/>
      <path class="dk-jaw" style="transform-origin:81px 44px" d="M80 43 Q90 46 95 44.5 Q90 52 80 50 Z" fill="#f08a00" ${FARM_S}/>
      <path d="M80 34 Q99 35 98 42.5 Q89 46.5 80 44.5 Z" fill="#ffa41b" ${FARM_S}/>
      ${farmEye(62, 32)}${farmEye(75, 31)}${farmCheek(61, 44)}
    </g>
  </svg>`;
}

/** Mama: the farm's duck drawing in white. */
function duckMamaSVG() {
  return FARM_ANIMALS.find(a => a.name === 'duck').draw('#fffdf6', '#e6dcc6', '#ffffff');
}

/** A clump of cattails for the far side of the pond. */
function duckReedsSVG() {
  const head = (x, y) => `<rect x="${x}" y="${y}" width="8" height="21" rx="4" fill="#8d5a3b" ${FARM_S}/>`;
  return `<svg viewBox="0 0 60 80" aria-hidden="true">
    <path d="M14 80 Q12 52 6 36 M30 80 Q30 46 30 22 M46 80 Q48 54 54 40 M21 80 Q18 62 12 52 M39 80 Q42 62 48 54" fill="none" stroke="#3f8f3a" stroke-width="3.5" stroke-linecap="round"/>
    ${head(2, 18)}${head(26, 4)}${head(50, 22)}
  </svg>`;
}

/** A lily pad, with a pink flower on some. */
function duckLilySVG(flower) {
  const petals = flower
    ? [0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="16" cy="6" rx="3" ry="5.5" transform="rotate(${a} 16 10)" fill="#ff9ecb" stroke="#d6569a" stroke-width="0.8"/>`).join('') +
      '<circle cx="16" cy="10" r="2.6" fill="#ffe066"/>'
    : '';
  return `<svg viewBox="0 0 50 28" aria-hidden="true">
    <path d="M25 16 L47 9 A23 10 0 1 0 48 20 Z" fill="#4fb35a" stroke="#2f7a4f" stroke-width="2" stroke-linejoin="round"/>
    <path d="M25 16 L8 12 M25 16 L14 23 M25 16 L30 25" stroke="#2f7a4f" stroke-width="1.2" stroke-linecap="round" opacity="0.6"/>
    ${petals}
  </svg>`;
}

/** A round, leafy bush big enough to hide a duckling. */
function duckBushSVG(berry) {
  const dots = [[30, 62], [52, 44], [78, 58], [104, 46], [118, 72], [64, 78], [92, 82], [22, 84]]
    .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 3.2 : 4}" fill="${berry}" stroke="${FARM_OL}" stroke-width="1"/>`).join('');
  return `<svg viewBox="0 0 140 100" preserveAspectRatio="none" aria-hidden="true">
    <path d="M4 104 Q-6 72 12 62 Q8 36 36 34 Q46 12 72 20 Q96 8 108 32 Q134 34 128 62 Q146 74 136 104 Z" fill="#3fa34d" ${FARM_S}/>
    <path d="M22 66 Q30 48 48 52 M62 36 Q76 28 90 38 M100 56 Q112 52 120 64" fill="none" stroke="#63c36c" stroke-width="5" stroke-linecap="round"/>
    <path d="M40 84 Q52 74 66 82 M84 70 Q96 64 106 74" fill="none" stroke="#2f8a3f" stroke-width="4" stroke-linecap="round"/>
    ${dots}
  </svg>`;
}

/** The pond backdrop: sky, sun, clouds, hills, water, reeds, lily pads and the grassy bank. */
function duckSceneHTML() {
  let h = '<div class="duck-sky"></div><div class="duck-sun"></div>';
  h += '<div class="farm-cloud fc1"></div><div class="farm-cloud fc2"></div>';
  h += `<svg class="duck-hills" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 20 L0 9 Q16 0 34 7 Q50 13 66 5 Q84 -2 100 7 L100 20 Z" fill="#9bd98a"/>
      <path d="M0 20 L0 14 Q22 7 44 13 Q62 18 80 11 Q92 7 100 11 L100 20 Z" fill="#74c56a"/></svg>`;
  h += '<div class="duck-water"><i></i><i></i><i></i><i></i></div>';
  [[2, 0], [9, 1], [47, 0], [92, 1], [97, 0]].forEach(([x, small]) => {
    h += `<span class="duck-reeds${small ? ' small' : ''}" style="left:${x}%">${duckReedsSVG()}</span>`;
  });
  [[20, 43, 1], [62, 40, 0], [8, 72, 0], [90, 74, 1]].forEach(([x, y, flower]) => {
    h += `<span class="duck-lily" style="left:${x}%;top:${y}%">${duckLilySVG(flower)}</span>`;
  });
  h += `<svg class="duck-bank" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 20 L0 5 Q8 1 16 4 Q26 8 36 3 Q48 -1 60 4 Q72 8 84 3 Q93 0 100 4 L100 20 Z" fill="#6cc04f"/>
      <path d="M0 20 L0 11 Q20 7 40 10 Q62 13 80 9 Q92 7 100 10 L100 20 Z" fill="#58ad3e"/></svg>`;
  [[4, 90, '🌼'], [30, 95, '🌷'], [70, 96, '🌸'], [96, 91, '🌼']].forEach(([x, y, f]) => {
    h += `<span class="duck-flower" style="left:${x}%;top:${y}%">${f}</span>`;
  });
  return h;
}

/** One duckling element (positioned by its feet). */
function duckLingHTML(d, i, cls, pos) {
  return `<div class="duck-ling ${cls}" data-idx="${i}" style="${pos};--dl:${d.delay}s;--blink:-${d.blink}s">` +
    `<div class="duck-ling-in"><div class="duck-ling-art">${duckLingSVG(d.hue, d.tuft)}</div>` +
    '<span class="duck-wake"></span><span class="duck-num"></span></div></div>';
}

// ── Round ──

/**
 * Sets up a round: how many ducklings (and, on Peekaboo Ducks, which bushes
 * hide a duckling and which hide another little friend), builds the pond,
 * and brings everyone in.
 */
function ducksRound() {
  duckClearTimers();
  const level = getLevel('ducks');
  const first = !duckTunePlayed;

  let n, spotKinds = null;
  if (level < 2) {
    n = DUCK_COUNTS[level][Math.min(stars, MAX_STARS - 1)];
  } else {
    // 3 bushes hiding 1-2 ducklings; 4 bushes hiding 2-3 at 3+ stars
    const hard = stars >= 3;
    const total = hard ? 4 : 3;
    n = (hard ? 2 : 1) + Math.floor(Math.random() * 2);
    spotKinds = shuffle([...Array(n).fill(null), ...shuffle(DUCK_OTHERS).slice(0, total - n)]);
  }
  const ducks = Array.from({ length: n }, (_, i) => ({
    hue: DUCK_HUES[Math.floor(Math.random() * DUCK_HUES.length)],
    tuft: Math.floor(Math.random() * 3),
    delay: (i * 0.45 + Math.random() * 0.3).toFixed(2),
    blink: (Math.random() * 4).toFixed(2),
    el: null, state: level < 2 ? 'wait' : 'hide', num: 0,
  }));
  const berries = shuffle(['#ff6b81', '#ffd43b', '#c084fc', '#ff9f43']);

  // The empty field goes in first, so the layout can follow its shape
  extraArea.innerHTML = '<div class="duck-field" id="duck-field"></div>';
  const field = extraArea.querySelector('#duck-field');
  const tall = field.clientWidth < field.clientHeight;
  const lay = tall ? DUCK_LAYOUTS.tall : DUCK_LAYOUTS.wide;
  field.className = `duck-field level-${level + 1}${tall ? ' tall' : ''}`;

  let html = duckSceneHTML();
  html += '<div class="duck-sign">';
  for (let i = 0; i < n; i++) html += `<span class="duck-slot" style="--nc:${DUCK_NUMS[i].color}">${i + 1}</span>`;
  html += '</div>';
  html += `<div class="duck-mama entering" style="left:${lay.mama[0]}%;top:${lay.mama[1]}%"><div class="duck-mama-move">` +
    `<div class="duck-flip"><div class="duck-bob">${duckMamaSVG()}</div></div>` +
    '<span class="duck-wake"></span><span class="duck-bubble"></span></div></div>';

  const spots = spotKinds && spotKinds.map(other => ({ other, duck: -1, out: false, bush: null, critter: null }));
  if (level < 2) {
    const step = n > 4 ? lay.rowMany : lay.row;
    ducks.forEach((d, i) => {
      html += duckLingHTML(d, i, 'waiting walkin', `left:${duckRowX(i, n, step)}%;top:${DUCK_BANK_Y}%`);
    });
  } else {
    const step = lay.bush[spots.length > 3 ? 1 : 0];
    let di = 0;
    spots.forEach((s, i) => {
      const x = duckRowX(i, spots.length, step);
      if (s.other) {
        html += `<span class="duck-other" data-spot="${i}" style="left:${x}%;--dl:${(i * 0.7).toFixed(1)}s">${s.other.emoji}</span>`;
      } else {
        s.duck = di;
        html += duckLingHTML(ducks[di], di, 'hiding', `left:${x}%;top:calc(100% - var(--dk) * 0.44)`);
        di++;
      }
      html += `<button class="duck-bush" data-spot="${i}" style="left:${x}%" aria-label="bush ${i + 1}">` +
        `${duckBushSVG(berries[i % berries.length])}<span class="duck-key">${keycapHTML(String(i + 1))}</span></button>`;
    });
  }
  field.innerHTML = html;

  ducks.forEach((d, i) => { d.el = field.querySelector(`.duck-ling[data-idx="${i}"]`); });
  if (spots) {
    spots.forEach((s, i) => {
      s.bush = field.querySelector(`.duck-bush[data-spot="${i}"]`);
      s.critter = field.querySelector(`.duck-other[data-spot="${i}"]`);
    });
  }
  duckState = {
    field, mama: field.querySelector('.duck-mama'), lay, level, n, ducks, spots,
    count: 0, phase: 'enter', anims: [], idle: null, lastTouch: performance.now(), touched: false,
  };
  field.addEventListener('pointerdown', duckPointer);
  duckState.idle = setInterval(duckIdleCheck, 1000);

  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';
  duckRenderPrompt();

  // Pitter-patter while the ducklings waddle in
  if (level < 2) {
    for (let i = 0; i < 5; i++) duckLater(() => Audio_.tone(i % 2 ? 880 : 740, 0.05, 'sine', 0.07), 200 + i * 230);
  }
  duckLater(() => duckArrive(first), 1500);
  if (first) duckOpeningTune();
}

/**
 * Session opener: the music box plays "with a quack quack here, and a quack
 * quack there" and mama quacks along on the quacks; then the prompt is
 * spoken, unless the child is already busy splashing.
 */
function duckOpeningTune() {
  duckTunePlayed = true;
  const st = duckState;
  duckLater(() => {
    const secs = Audio_.melody(DUCK_TUNE, DUCK_BEAT, 0.16);
    DUCK_TUNE_QUACKS.forEach(b => duckLater(() => duckMamaQuack(1), b * DUCK_BEAT * 1000));
    duckLater(() => {
      if (st.touched || st.phase !== 'ready' || duckTalking()) return;
      if (st.level === 2) duckAsk();
      else duckSay(t('duckStart'));
    }, secs * 1000 + 150);
  }, 250);
}

/** Everyone is in place: the pond is ready for tapping. */
function duckArrive(first) {
  const st = duckState;
  st.field.querySelectorAll('.walkin').forEach(el => el.classList.remove('walkin'));
  st.mama.classList.remove('entering');
  st.phase = 'ready';
  if (first) return; // the opening tune does the talking
  duckMamaQuack();
  if (st.level === 2) duckLater(() => { if (!st.touched && st.phase === 'ready') duckAsk(); }, 500);
}

/** Renders the prompt line and the adult-facing key hint for the current language. */
function duckRenderPrompt() {
  const st = duckState;
  if (!st) return;
  let text;
  if (st.phase === 'done') text = `🦆 ${duckTotalLine(st.n)}`;
  else if (st.level === 2) text = `🙈 ${t('duckWhere')}`;
  else text = `🦆 ${t('duckPrompt')}`;
  promptEmoji.textContent = '';
  promptText.innerHTML = `<span class="duck-prompt">${text}</span> <button class="farm-say duck-say" aria-label="say again">🔊</button>`;
  promptText.querySelector('.duck-say').addEventListener('click', duckSayPrompt);
  setKeyHint(st.level === 2 ? t('duckHint3').replace('%d', st.spots.length) : t('duckHint1'));
}

/** Speaks the prompt again (speaker button), never over a number being counted. */
function duckSayPrompt() {
  const st = duckState;
  if (!st || st.phase !== 'ready' || duckTalking()) return;
  st.touched = true;
  if (st.level === 2) duckAsk();
  else duckSay(t('duckStart'));
}

/** Peekaboo Ducks: asks where the ducks are, out loud. */
function duckAsk() {
  const st = duckState;
  if (!st || st.level !== 2) return;
  st.lastTouch = performance.now();
  duckSay(t('duckWhere'));
}

/** Re-labels the round in place after a language switch (no restart). */
function ducksRelabel() {
  const st = duckState;
  if (!st) return;
  duckRenderPrompt();
  if (st.phase === 'ready' && !duckTalking()) {
    if (st.level === 2) duckAsk();
    else duckSay(t('duckStart'));
  }
}

// ── Input ──

/**
 * Touch/click anywhere on the pond. A waiting duckling jumps in; a swimming
 * one says its number again; mama quacks; the water ripples (and, on the
 * free-play levels, sends the next duckling: every tap is a splash). On
 * Peekaboo Ducks a tap near the bank counts for the nearest bush.
 * @param {PointerEvent} e
 */
function duckPointer(e) {
  const st = duckState;
  if (!st || inputLocked || !e.isPrimary) return;
  e.preventDefault();
  st.lastTouch = performance.now();
  st.touched = true;
  const p = duckFieldPoint(e.clientX, e.clientY);
  const H = st.field.clientHeight, W = st.field.clientWidth;

  if (e.target.closest('.duck-mama')) { duckMamaQuack(); return; }
  const lingEl = e.target.closest('.duck-ling');
  const d = lingEl ? st.ducks[parseInt(lingEl.dataset.idx)] : null;
  if (d && d.state === 'swim') { duckSayNumber(d); return; }

  if (st.level === 2) {
    if (p.y > H * 0.6) {
      let best = 0, bestD = Infinity;
      st.spots.forEach((s, i) => {
        const dist = Math.abs(parseFloat(s.bush.style.left) / 100 * W - p.x);
        if (dist < bestD) { bestD = dist; best = i; }
      });
      duckPickSpot(best);
      return;
    }
    duckRipple(p);
    return;
  }
  if (d && d.state === 'wait') { duckSend(d); return; }
  if (p.y > H * 0.34 && p.y < H * 0.8) duckRipple(p);
  duckSendNext();
}

/**
 * Handles every keypress (the engine forwards all keys but Escape). Free
 * play: any key splashes the next duckling in. Peekaboo Ducks: number keys
 * pick a bush, Space repeats the question, any other key makes mama quack.
 * @param {string} key
 */
function handleDucksKey(key) {
  const st = duckState;
  if (!st) return;
  st.lastTouch = performance.now();
  st.touched = true;
  if (st.level < 2) { duckSendNext(); return; }
  const n = parseInt(key);
  if (n >= 1 && n <= st.spots.length) {
    const cap = st.spots[n - 1].bush.querySelector('.keycap');
    cap.classList.add('pressed-anim');
    setTimeout(() => cap.classList.remove('pressed-anim'), 150);
    duckPickSpot(n - 1);
    return;
  }
  if (key === ' ' && st.phase === 'ready' && !duckTalking()) { duckAsk(); return; }
  duckMamaQuack();
}

/** Sends the next waiting duckling (left to right); with none left, mama quacks. */
function duckSendNext() {
  const st = duckState;
  const d = st.ducks.find(x => x.state === 'wait');
  if (d) duckSend(d);
  else duckMamaQuack();
}

/** Small instant reaction for taps while a duckling is busy: a wiggle and a tick. */
function duckFidget(el) {
  duckRestart(el, 'wiggle', 400);
  Audio_.tap();
}

/**
 * A duckling leaves the bank (or its bush): it hops in an arc into the next
 * free place on the pond. While another one is still being counted, extra
 * taps only get a wiggle, so no number is ever cut off.
 * @param {object} d - The duckling
 * @param {boolean} [peek=false] - Found behind a bush ("Peekaboo!")
 */
function duckSend(d, peek = false) {
  const st = duckState;
  if (st.phase !== 'ready') { duckFidget(d.el); return; }
  st.phase = 'busy';
  d.state = 'jump';
  d.el.classList.remove('waiting', 'hiding');
  d.el.classList.add('jump');
  Audio_.tone(520, 0.1, 'sine', 0.12);
  duckLater(() => Audio_.tone(780, 0.12, 'sine', 0.1), 70);
  duckJump(d, duckSlotX(st.count, st.n, st.lay), st.lay.pondY, () => duckLanded(d, peek));
}

/**
 * Hops a duckling along an arc to a new place (Web Animations API). The
 * element is moved to the target right away and animated back from where
 * it was, so a cancelled jump still ends in the right spot.
 * @param {object} d
 * @param {number} xPct - Target x (% of the field)
 * @param {number} yPct - Target y of its feet (% of the field)
 * @param {() => void} done
 */
function duckJump(d, xPct, yPct, done) {
  const st = duckState;
  const el = d.el, field = st.field;
  const r = el.getBoundingClientRect();
  const from = duckFieldPoint(r.left + r.width / 2, r.bottom);
  const to = { x: field.clientWidth * xPct / 100, y: field.clientHeight * yPct / 100 };
  const dx = from.x - to.x, dy = from.y - to.y;
  const lift = Math.max(50, field.clientHeight * 0.22);
  const frames = [];
  const N = 12;
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const x = dx * (1 - u), y = dy * (1 - u) - lift * 4 * u * (1 - u);
    frames.push({ transform: `translate(-50%, -100%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(-16 * Math.sin(u * Math.PI)).toFixed(1)}deg)` });
  }
  el.style.left = xPct + '%';
  el.style.top = yPct + '%';
  const anim = el.animate(frames, { duration: 720, easing: 'ease-in-out' });
  st.anims.push(anim);
  anim.onfinish = () => {
    st.anims = st.anims.filter(a => a !== anim);
    if (duckState === st) done();
  };
}

/**
 * SPLASH — the duckling is in the pond and gets counted: it quacks, wears
 * its number, the sign lights up, a big numeral pops and the number is
 * spoken. The next duckling can go once the voice has finished.
 * @param {object} d
 * @param {boolean} peek
 */
function duckLanded(d, peek) {
  const st = duckState;
  d.state = 'swim';
  d.el.classList.remove('jump');
  d.el.classList.add('swim');
  st.count++;
  d.num = st.count;
  const num = DUCK_NUMS[d.num - 1];

  const r = d.el.getBoundingClientRect();
  duckSplash(duckFieldPoint(r.left + r.width / 2, r.bottom - r.height * 0.12));
  duckPeep(d);
  duckLater(() => Audio_.tone(DUCK_SCALE[d.num - 1], 0.3, 'triangle', 0.16), 140);

  const badge = d.el.querySelector('.duck-num');
  badge.textContent = String(d.num);
  badge.style.setProperty('--nc', num.color);
  badge.classList.add('on');
  const slot = st.field.querySelectorAll('.duck-slot')[d.num - 1];
  if (slot) slot.classList.add('filled');
  duckPop(d.num);

  duckSay(`${peek ? t('duckPeek') + ' ' : ''}${duckNumWord(d.num)}!`);
  const last = st.count >= st.n;
  duckAfterSpeech(() => {
    if (last) duckAllIn();
    else st.phase = 'ready';
  }, last ? 900 : 550, 2600);
}

/** A big numeral pops up over the pond for a moment. */
function duckPop(n) {
  const st = duckState;
  st.field.querySelectorAll('.duck-pop').forEach(el => el.remove());
  const el = document.createElement('span');
  el.className = 'duck-pop';
  el.textContent = String(n);
  el.style.setProperty('--nc', DUCK_NUMS[n - 1].color);
  st.field.appendChild(el);
  setTimeout(() => el.remove(), 1500);
}

/** Tapping a duckling that is already swimming: a quack, and its number again. */
function duckSayNumber(d) {
  const st = duckState;
  duckPeep(d);
  duckRestart(d.el, 'nudge', 600);
  if (st.phase === 'ready' && !duckTalking()) {
    duckPop(d.num);
    Audio_.tone(DUCK_SCALE[d.num - 1], 0.3, 'triangle', 0.14);
    duckSay(`${duckNumWord(d.num)}!`);
  }
}

/** Water drops and rings where a duckling lands. */
function duckSplash(p) {
  const st = duckState;
  for (let i = 0; i < 8; i++) {
    const drop = document.createElement('span');
    drop.className = 'duck-drop';
    drop.style.left = p.x + 'px';
    drop.style.top = p.y + 'px';
    const ang = Math.PI * (0.12 + 0.76 * (i / 7));
    const far = 34 + Math.random() * 30;
    drop.style.setProperty('--dx', (Math.cos(ang) * far).toFixed(0) + 'px');
    drop.style.setProperty('--dy', (-Math.sin(ang) * far * 1.25).toFixed(0) + 'px');
    st.field.appendChild(drop);
    setTimeout(() => drop.remove(), 800);
  }
  duckRing(p, true);
  duckSplashSound();
}

/** An expanding ring on the water. */
function duckRing(p, big) {
  const st = duckState;
  const ring = document.createElement('span');
  ring.className = 'duck-ring' + (big ? ' big' : '');
  ring.style.left = p.x + 'px';
  ring.style.top = p.y + 'px';
  st.field.appendChild(ring);
  setTimeout(() => ring.remove(), 1000);
}

/** A tap on the open water: a ripple and a soft plink. */
function duckRipple(p) {
  duckRing(p, false);
  Audio_.tone(1175 + Math.random() * 400, 0.12, 'sine', 0.07);
}

// ── Peekaboo Ducks ──

/**
 * A bush was picked. A hiding duckling pops out ("Peekaboo!") and jumps
 * into the pond to be counted. Another little friend hops up and says
 * hello — "That's a frog! Ribbit! Where are the ducks?" — and stays out, so
 * each one is a mistake only once (one resetStreak(), no buzzer).
 * @param {number} i - Spot index
 */
function duckPickSpot(i) {
  const st = duckState;
  const s = st.spots[i];
  if (st.phase !== 'ready') { duckFidget(s.bush); return; }
  duckRestart(s.bush, 'wiggle', 400);

  if (!s.other) {
    const d = st.ducks[s.duck];
    if (d.state === 'hide') duckSend(d, true);
    else Audio_.tap(); // an empty bush: its duckling is already swimming
    return;
  }
  const o = s.other;
  Audio_.tone(o.tone, 0.12, 'triangle', 0.14);
  duckLater(() => Audio_.tone(o.tone * 1.26, 0.14, 'triangle', 0.12), 130);
  duckRestart(s.critter, 'hop', 600);
  const sound = lang === 'pt' ? o.ptSound : o.sound;
  if (s.out) {
    // Already found: it just says hello again
    if (!duckTalking()) duckSay(sound);
    return;
  }
  s.out = true;
  s.critter.classList.add('out');
  st.phase = 'busy';
  resetStreak();
  duckSay(`${t('duckThats').replace('%s', lang === 'pt' ? o.pt : o.en)} ${sound} ${t('duckWhere')}`);
  duckAfterSpeech(() => { st.phase = 'ready'; }, 700, 5000);
}

// ── Everyone is in ──

/**
 * All the ducklings are counted: they bounce one after another, the voice
 * says how many ("Three little ducks! Quack, quack, quack!"), a star is
 * earned, and they follow mama off across the pond.
 */
function duckAllIn() {
  const st = duckState;
  st.phase = 'done';
  st.ducks.forEach(d => {
    d.el.style.setProperty('--cd', ((d.num - 1) * 0.16).toFixed(2) + 's');
    d.el.classList.add('cheer');
  });
  st.field.querySelector('.duck-sign').classList.add('full');
  duckRenderPrompt();
  Audio_.correct();
  duckLater(() => Audio_.melody(OLD_MACDONALD_TUNE.slice(7), 0.2, 0.14), 250); // "E-I-E-I-O"
  duckSay(duckTotalLine(st.n));
  showCelebration();

  // The final star hands over to the engine's grand finale, which speaks
  // too — so let the count finish first.
  if (stars + 1 >= MAX_STARS) {
    inputLocked = true;
    duckAfterSpeech(() => { earnStar(); duckLeave(false); }, 1600, 6000);
    return;
  }
  earnStar();
  duckAfterSpeech(() => duckLeave(true), 2200, 6000);
}

/**
 * Mama turns around, quacks, and leads her ducklings off across the pond.
 * @param {boolean} next - Start the next round afterwards
 */
function duckLeave(next) {
  const st = duckState;
  st.mama.classList.add('lead');
  duckMamaQuack();
  duckLater(() => {
    st.mama.classList.add('leaving');
    st.ducks.forEach(d => { d.el.classList.remove('cheer'); d.el.classList.add('leaving'); });
    st.ducks.forEach((d, i) => duckLater(() => duckQuack(720 + (i % 3) * 50, 0.2), 250 + i * 190));
  }, 450);
  if (next) duckLater(() => nextRound(), 2700);
}

/**
 * Once a second: when nobody has touched anything for a while, a waiting
 * duckling does a little hop and quacks (an invitation to tap), and
 * Peekaboo Ducks asks its question again.
 */
function duckIdleCheck() {
  const st = duckState;
  if (!st || st.phase !== 'ready' || currentGame !== 'ducks') return;
  const idle = performance.now() - st.lastTouch;
  if (st.level < 2 && idle > 8000) {
    st.lastTouch = performance.now();
    const d = st.ducks.find(x => x.state === 'wait');
    if (d) { duckRestart(d.el, 'nudge', 600); duckPeep(d); }
  } else if (st.level === 2 && idle > 12000 && !duckTalking()) {
    duckAsk();
  }
}

updateHomeLevelBadges();
