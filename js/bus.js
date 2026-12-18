// ============================================
// WHEELS ON THE BUS — tap a part of the bus and sing its verse
// ============================================
// A toddler game (built for the youngest players): a big cartoon bus drives
// along a scrolling road. Every tap and every key does something nice.
// Tapping a part (wheels, wipers, horn, doors, lights, or a passenger in a
// window) plays its verse: the part animates with its own sound, the line
// is spoken slowly, then the music box sings "round and round, round and
// round, all through the town" with the words lighting up. Each finished
// verse earns a star.
//
// Level 1 "Sing Along": free play. Number keys 1-9 sing a given part, any
// other key sings the next verse in order.
// Level 2 "Where's the...?": "Where are the wipers?" The right part sings
// its verse; any other part plays its own little sound and the question is
// gently asked again (no buzzer).
//
// The whole game is one persistent scene (like Puzzles): busRound() builds
// it once inside nextRound()'s seeded window (passengers and the Level 2
// question order), and stars are earned without rebuilding it.

Object.assign(I18N.en, {
  busTap: 'Tap the bus!',
  busHint1: 'Tap the bus, or press 1-%d! Any other key sings the next verse.',
  busHint2: 'Tap the part I ask for, or press its number 1-%d!',
  busIntro: 'The wheels on the bus go round and round',
  busTown: 'all through the town!',
});

Object.assign(I18N.pt, {
  busTap: 'Toque no ônibus!',
  busHint1: 'Toque no ônibus ou aperte 1-%d! Qualquer outra tecla canta o próximo verso.',
  busHint2: 'Toque na parte que eu pedir, ou aperte o número 1-%d!',
  busIntro: 'As rodas do ônibus giram e giram',
  busTown: 'pela cidade!',
});

GAME_LEVELS.bus = [
  { name: 'Sing Along', ptName: 'Cante Junto', desc: 'Tap the bus, hear the song!', ptDesc: 'Toque no ônibus e ouça!', emoji: '🎶' },
  { name: "Where's the...?", ptName: 'Cadê...?', desc: 'Find the part I name', ptDesc: 'Ache a parte que eu falar', emoji: '🔍' },
];

// ── Tune (traditional, public domain), in F major ──

const BUS_C4 = 261.63, BUS_E4 = 329.63, BUS_F4 = 349.23, BUS_G4 = 392, BUS_A4 = 440, BUS_C5 = 523.25;

/** Seconds per beat for the music box. */
const BUS_BEAT = 0.3;

/** "The wheels on the bus go round and round" as [frequency Hz, beats]. */
const BUS_TUNE_LINE = [
  [BUS_C4, 0.5], [BUS_F4, 1], [BUS_F4, 0.5], [BUS_F4, 0.5], [BUS_F4, 1], [BUS_A4, 1],
  [BUS_C5, 1], [BUS_A4, 1], [BUS_F4, 2],
];

/** "round and round, round and round" — the part's three words, twice. */
const BUS_TUNE_CHORUS = [
  [BUS_G4, 1], [BUS_E4, 1], [BUS_C4, 1.6], [0, 0.4],
  [BUS_C5, 1], [BUS_A4, 1], [BUS_F4, 1.6], [0, 0.4],
];

/** "all through the town!" */
const BUS_TUNE_END = [[BUS_G4, 1.5], [BUS_C4, 0.75], [BUS_C4, 0.75], [BUS_F4, 2.5]];

// ── Bus geometry (SVG user units, viewBox 0 0 460 240, bus faces right) ──

/** Outline of the bus body. */
const BUS_BODY = 'M39 34 H405 Q445 34 445 74 V190 Q445 200 435 200 H25 Q15 200 15 190 V58 Q15 34 39 34 Z';

/** Passenger windows, back to front. */
const BUS_WINDOWS = [36, 102, 168, 234].map(x => ({ x, y: 60, w: 58, h: 62 }));

/** Wheel centers and radius. */
const BUS_WHEELS = [100, 360];
const BUS_WHEEL_Y = 205;
const BUS_WHEEL_R = 32;

/** A tap further than this (in bus units) from every part misses the bus. */
const BUS_REACH = 62;

/** Where each animal's head sits in its 120×100 farm drawing (window crop center). */
const BUS_HEADS = {
  dog: [90, 42], cat: [90, 38], pig: [92, 44], cow: [91, 36],
  duck: [88, 32], sheep: [93, 46], chicken: [79, 32],
};

/** The animal noises sung on the bus (one syllable, sung three times). */
const BUS_NOISES = {
  dog: ['woof', 'au'], cat: ['meow', 'miau'], pig: ['oink', 'oinc'], cow: ['moo', 'muu'],
  duck: ['quack', 'quá'], sheep: ['baa', 'bé'], chicken: ['cluck', 'có'],
};

/**
 * State for the bus scene.
 * @type {{level: number, parts: Array<object>, field: HTMLElement, svg: SVGSVGElement, bus: HTMLElement,
 *   lyric: HTMLElement, layers: Array<{el: HTMLElement, k: number, aspect: number}>, spins: Element[],
 *   speed: number, targetSpeed: number, dist: number, wheelDeg: number, raf: number|null, last: number,
 *   timers: number[], introTimers: number[], intervals: number[], busy: number|null, nextIdx: number,
 *   questions: number[], q: number, done: boolean, intro: boolean, lastTouch: number, lastAsk: number,
 *   oops: Object<number, boolean>, fw: number, fh: number}|null}
 */
let busState = null;

// ── Small helpers ──

/**
 * Runs fn after ms, unless the scene was left or rebuilt in the meantime.
 * @param {() => void} fn
 * @param {number} ms
 * @param {string} [bucket='timers'] - 'timers' or 'introTimers'
 */
function busLater(fn, ms, bucket = 'timers') {
  const st = busState;
  if (!st) return;
  const id = setTimeout(() => {
    st[bucket] = st[bucket].filter(x => x !== id);
    if (busState === st) fn();
  }, ms);
  st[bucket].push(id);
}

/** Restarts a CSS animation by toggling a class off and on. */
function busRestartClass(el, cls) {
  if (!el) return;
  el.classList.remove(cls);
  void el.getBoundingClientRect();
  el.classList.add(cls);
}

/** Builds an outlined 5-point star path centered on 0,0. */
function busStarPath(ro, ri) {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? ri : ro;
    const a = -Math.PI / 2 + i * Math.PI / 5;
    d += (i ? 'L' : 'M') + (r * Math.cos(a)).toFixed(1) + ' ' + (r * Math.sin(a)).toFixed(1);
  }
  return d + 'Z';
}

/** Returns the text of a part in the current language. */
function busTxt(p) {
  return lang === 'pt' ? p.pt : p.en;
}

/** The full sung line of a part, e.g. "The horn on the bus goes beep beep beep". */
function busLine(p) {
  const x = busTxt(p);
  return [x.subj, x.verb, x.words].filter(Boolean).join(' ');
}

// ── Sound effects ──

/** A friendly two-tone "beep" honk. */
function busHonk(f = 415, vol = 0.06) {
  Audio_.tone(f, 0.2, 'square', vol);
  Audio_.tone(f * 1.26, 0.2, 'square', vol * 0.7);
}

/** A soft "swish" of the wipers. */
function busSwish(hi) {
  Audio_.pop(hi ? 2600 : 1800, 0.28);
}

/** A cheerful sparkle chime for taps that miss the bus. */
function busChime() {
  const f = [1047, 1175, 1319, 1568][Math.floor(Math.random() * 4)];
  Audio_.tone(f, 0.18, 'sine', 0.12);
  setTimeout(() => Audio_.tone(f * 1.5, 0.2, 'sine', 0.08), 70);
}

// ── Passengers ──

/** A cartoon baby in the window (calm face, plus a crying face for "wah wah wah"). */
function busBabySVG() {
  const S = FARM_S;
  return `<ellipse cx="78" cy="98" rx="34" ry="22" fill="#9be7e3" ${S}/>
    <path d="M62 82 q16 10 32 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    <circle cx="57" cy="50" r="6" fill="#ffd9b8" ${S}/>
    <circle cx="80" cy="48" r="24" fill="#ffd9b8" ${S}/>
    <path d="M77 25 q2 -11 11 -6 q4 4 -2 7" fill="none" stroke="${FARM_OL}" stroke-width="2.5" stroke-linecap="round"/>
    <g class="bus-calm">${farmEye(73, 46, 0.85)}${farmEye(89, 46, 0.85)}${farmCheek(67, 56)}${farmCheek(95, 56)}
      <path d="M76 59 q5 5 10 0" fill="none" stroke="${FARM_OL}" stroke-width="2.2" stroke-linecap="round"/></g>
    <g class="bus-cry">
      <path d="M68 47 q5 -5 10 0 M84 47 q5 -5 10 0" fill="none" stroke="${FARM_OL}" stroke-width="2.5" stroke-linecap="round"/>
      ${farmCheek(67, 55)}${farmCheek(95, 55)}
      <ellipse cx="81" cy="61" rx="6" ry="7" fill="#c0392b" ${S}/><ellipse cx="81" cy="65" rx="3.5" ry="2.3" fill="#ff8fab"/>
      <path class="bus-tear" d="M70 50 q-3.5 6 0 8 q3.5 -2 0 -8 Z" fill="#74b9ff" stroke="#2d7dd2" stroke-width="1"/>
      <path class="bus-tear t2" d="M93 50 q-3.5 6 0 8 q3.5 -2 0 -8 Z" fill="#74b9ff" stroke="#2d7dd2" stroke-width="1"/>
    </g>`;
}

/** A cartoon mommy in the window (smiling, plus a finger-on-lips "shh" face). */
function busMommySVG() {
  const S = FARM_S;
  const skin = '#f1c27d';
  return `<ellipse cx="80" cy="100" rx="34" ry="22" fill="#a29bfe" ${S}/>
    <circle cx="58" cy="22" r="11" fill="#6d4c41" ${S}/>
    <circle cx="80" cy="42" r="27" fill="#6d4c41" ${S}/>
    <circle cx="84" cy="47" r="22" fill="${skin}" ${S}/>
    <path d="M62 42 Q66 20 88 22 Q104 24 107 42 Q94 32 78 34 Q68 36 62 42 Z" fill="#6d4c41"/>
    <circle cx="65" cy="50" r="4.5" fill="${skin}" ${S}/>
    <circle cx="65" cy="58" r="2.2" fill="#f1c40f"/>
    <g class="bus-calm">${farmEye(78, 47, 0.85)}${farmEye(93, 47, 0.85)}${farmCheek(74, 57)}${farmCheek(98, 56)}
      <path d="M81 59 q5 5 10 0" fill="#e17055" stroke="${FARM_OL}" stroke-width="2" stroke-linecap="round"/></g>
    <g class="bus-cry">
      <path d="M73 47 q5 -4 10 0 M88 47 q5 -4 10 0" fill="none" stroke="${FARM_OL}" stroke-width="2.4" stroke-linecap="round"/>
      ${farmCheek(74, 56)}
      <circle cx="87" cy="60" r="3.2" fill="#c0392b" ${S}/>
      <rect x="93" y="42" width="6" height="21" rx="3" fill="${skin}" ${S}/>
      <ellipse cx="96" cy="67" rx="8" ry="7" fill="${skin}" ${S}/>
    </g>`;
}

/**
 * Wraps a passenger drawing (120×100 user space) for a window: the
 * drawing is cropped around the head so a face peeks out of the window.
 * @param {string} inner - SVG markup in the 120×100 drawing space
 * @param {number[]} head - [x, y] crop center
 * @param {number} w - Window index
 */
function busPaxSVG(inner, head, w) {
  const win = BUS_WINDOWS[w];
  const vb = `${head[0] - 32} ${head[1] - 30} 64 68`;
  return `<g clip-path="url(#bus-win-clip-${w})"><svg class="bus-pax" x="${win.x}" y="${win.y}" width="${win.w}" height="${win.h}" viewBox="${vb}" style="--blink:-${(w * 1.1).toFixed(1)}s">` +
    `<g class="bus-pax-in">${inner}</g></svg></g>`;
}

/** Strips the outer <svg> wrapper from a farm animal drawing. */
function busInnerSVG(svg) {
  return svg.replace(/^\s*<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
}

// ── Parts ──

/**
 * The fixed parts of the bus. Each has its verse words in both languages,
 * its tap regions (circles [cx, cy, r] or rects [x1, y1, x2, y2]), where
 * its keycap sits, and its animation/sound hooks:
 * start (verse begins), beat (each sung chorus note), stop (verse ends),
 * mini (a quick poke while busy, or a wrong pick in Level 2).
 */
function busFixedParts() {
  return [
    {
      id: 'wheels', key: [100, 205],
      circles: BUS_WHEELS.map(x => [x, BUS_WHEEL_Y, 36]), rects: [],
      en: { subj: 'The wheels on the bus', verb: 'go', words: 'round and round', where: 'Where are the wheels?', thats: 'Those are the wheels!' },
      pt: { subj: 'As rodas do ônibus', verb: '', words: 'giram e giram', where: 'Cadê as rodas?', thats: 'Essas são as rodas!' },
      start(st) {
        st.targetSpeed = 3.2;
        [0, 90, 180].forEach((ms, i) => setTimeout(() => Audio_.tone(110 + i * 30, 0.14, 'triangle', 0.14), ms));
      },
      beat(st, i, f) { Audio_.tone(f / 2, 0.16, 'triangle', 0.12); },
      stop(st) { st.targetSpeed = 1; },
      mini() { Audio_.tone(150, 0.1, 'triangle', 0.14); },
    },
    {
      id: 'wipers', key: [368, 64],
      circles: [], rects: [[356, 50, 439, 128]],
      en: { subj: 'The wipers on the bus', verb: 'go', words: 'swish swish swish', where: 'Where are the wipers?', thats: 'Those are the wipers!' },
      pt: { subj: 'O limpador do ônibus', verb: '', words: 'vai e vem', where: 'Cadê o limpador?', thats: 'Esse é o limpador!' },
      start() { busSwish(true); },
      beat(st, i) { busSwish(i % 2 === 0); },
      stop() {},
      mini() { busSwish(true); },
    },
    {
      id: 'horn', key: [358, 10],
      circles: [], rects: [[366, 2, 456, 40]],
      en: { subj: 'The horn on the bus', verb: 'goes', words: 'beep beep beep', where: "Where's the horn?", thats: "That's the horn!" },
      pt: { subj: 'A buzina do ônibus', verb: 'faz', words: 'bi bi bi', where: 'Cadê a buzina?', thats: 'Essa é a buzina!' },
      start(st) {
        [0, 260, 520].forEach(ms => busLater(() => {
          busHonk();
          busRestartClass(st.field.querySelector('.bus-horn'), 'honk');
        }, ms));
      },
      beat(st, i, f) {
        busHonk(f, 0.05);
        busRestartClass(st.field.querySelector('.bus-horn'), 'honk');
      },
      stop() {},
      mini(st) {
        busHonk(466, 0.04);
        busRestartClass(st.field.querySelector('.bus-horn'), 'honk');
      },
    },
    {
      id: 'doors', key: [325, 152],
      circles: [], rects: [[302, 58, 348, 198]],
      en: { subj: 'The doors on the bus', verb: 'go', words: 'open and shut', where: 'Where are the doors?', thats: 'Those are the doors!' },
      pt: { subj: 'A porta do ônibus', verb: '', words: 'abre e fecha', where: 'Cadê a porta?', thats: 'Essa é a porta!' },
      start(st) {
        st.targetSpeed = 0;
        busLater(() => busDoor(st, true), 500);
        busLater(() => busDoor(st, false), 1400);
        busLater(() => busDoor(st, true), 2300);
      },
      beat(st, i) {
        if (i % 3 === 0) busDoor(st, true);
        else if (i % 3 === 2) busDoor(st, false);
      },
      stop(st) {
        busDoor(st, false);
        st.targetSpeed = 1;
      },
      mini(st) {
        busDoor(st, true);
        busLater(() => busDoor(st, false), 350);
      },
    },
    {
      id: 'lights', key: [410, 162],
      circles: [[433, 160, 16], [433, 141, 12], [17, 153, 16]], rects: [],
      en: { subj: 'The lights on the bus', verb: 'go', words: 'blink blink blink', where: 'Where are the lights?', thats: 'Those are the lights!' },
      pt: { subj: 'As luzes do ônibus', verb: '', words: 'piscam, piscam, piscam', where: 'Cadê as luzes?', thats: 'Essas são as luzes!' },
      start() { Audio_.tone(1500, 0.05, 'square', 0.05); },
      beat(st, i) {
        Audio_.tone(i % 2 ? 1200 : 1500, 0.05, 'square', 0.05);
        busRestartClass(st.field.querySelector('.bus-lights'), 'flash');
      },
      stop() {},
      mini(st) {
        Audio_.tone(1500, 0.05, 'square', 0.05);
        busRestartClass(st.field.querySelector('.bus-lights'), 'flash');
      },
    },
  ];
}

/**
 * Opens or shuts the bus doors, with a "pssh" or a soft thunk.
 * @param {object} st - busState
 * @param {boolean} open
 */
function busDoor(st, open) {
  const door = st.field.querySelector('.bus-door');
  if (!door || door.classList.contains('open') === open) return;
  door.classList.toggle('open', open);
  if (open) Audio_.pop(500, 0.32);
  else Audio_.tone(140, 0.12, 'triangle', 0.2);
}

/** Shared hooks for a passenger in window w (bubble + hop while singing). */
function busPaxHooks(w, sfx) {
  return {
    circles: [], rects: [[BUS_WINDOWS[w].x, BUS_WINDOWS[w].y, BUS_WINDOWS[w].x + BUS_WINDOWS[w].w, BUS_WINDOWS[w].y + BUS_WINDOWS[w].h]],
    key: [BUS_WINDOWS[w].x + BUS_WINDOWS[w].w / 2, 130],
    win: w,
    start(st) { sfx(0); },
    beat(st, i) {
      sfx(i);
      busRestartClass(st.field.querySelector(`.bus-bubble[data-win="${w}"]`), 'pulse');
    },
    stop() {},
    mini() { sfx(0); },
  };
}

/**
 * A farm animal passenger ("The cow on the bus goes moo moo moo").
 * @param {object} kind - FARM_ANIMALS entry
 * @param {object} color - FARM_COLORS entry
 * @param {number} w - Window index
 */
function busAnimalPart(kind, color, w) {
  const [en, pt] = BUS_NOISES[kind.name];
  const art = kind.g === 'f' ? 'A' : 'O';
  const c = color.hex;
  const pitch = { dog: 520, cat: 700, pig: 330, cow: 196, duck: 600, sheep: 440, chicken: 780 }[kind.name] || 500;
  return Object.assign(busPaxHooks(w, i => {
    Audio_.tone(pitch * (i % 2 ? 1.12 : 1), 0.14, 'sine', 0.1);
  }), {
    id: kind.name, emoji: kind.emoji,
    art: busPaxSVG(busInnerSVG(kind.draw(c, farmShade(c, -0.28), farmShade(c, 0.5))), BUS_HEADS[kind.name] || [90, 40], w),
    en: {
      subj: `The ${kind.name} on the bus`, verb: 'goes', words: `${en} ${en} ${en}`, bubble: en,
      where: `Where's the ${kind.name}?`, thats: `That's the ${kind.name}!`,
    },
    pt: {
      subj: `${art} ${kind.pt} no ônibus`, verb: 'faz', words: `${pt} ${pt} ${pt}`, bubble: pt,
      where: `Cadê ${art.toLowerCase()} ${kind.pt}?`, thats: `${kind.g === 'f' ? 'Essa é a' : 'Esse é o'} ${kind.pt}!`,
    },
  });
}

/** The baby passenger ("wah wah wah"). */
function busBabyPart(w) {
  return Object.assign(busPaxHooks(w, i => {
    Audio_.tone(i % 2 ? 560 : 620, 0.12, 'sine', 0.08);
    setTimeout(() => Audio_.tone(i % 2 ? 420 : 470, 0.2, 'sine', 0.07), 110);
  }), {
    id: 'baby', emoji: '👶',
    art: busPaxSVG(busBabySVG(), [80, 50], w),
    en: { subj: 'The baby on the bus', verb: 'goes', words: 'wah wah wah', bubble: 'wah', where: "Where's the baby?", thats: "That's the baby!" },
    pt: { subj: 'O bebê no ônibus', verb: 'faz', words: 'buá buá buá', bubble: 'buá', where: 'Cadê o bebê?', thats: 'Esse é o bebê!' },
  });
}

/** The mommy passenger ("shh shh shh"). */
function busMommyPart(w) {
  return Object.assign(busPaxHooks(w, () => Audio_.pop(3800, 0.16)), {
    id: 'mommy', emoji: '👩',
    art: busPaxSVG(busMommySVG(), [83, 48], w),
    en: { subj: 'The mommy on the bus', verb: 'goes', words: 'shh shh shh', bubble: 'shh', where: "Where's the mommy?", thats: "That's the mommy!" },
    pt: { subj: 'A mamãe no ônibus', verb: 'faz', words: 'psiu psiu psiu', bubble: 'psiu', where: 'Cadê a mamãe?', thats: 'Essa é a mamãe!' },
  });
}

// ── Drawing ──

/** The big cartoon bus (passengers in the windows, a driver, wheels outside the bouncing body). */
function busBusSVG(parts) {
  const S = FARM_S;
  const OL = FARM_OL;
  const glass = '#cdeffd';
  let s = `<svg class="bus-svg" viewBox="0 0 460 240" aria-hidden="true"><defs>
      <clipPath id="bus-clip"><path d="${BUS_BODY}"/></clipPath>
      ${BUS_WINDOWS.map((w, i) => `<clipPath id="bus-win-clip-${i}"><rect x="${w.x}" y="${w.y}" width="${w.w}" height="${w.h}" rx="9"/></clipPath>`).join('')}
      <radialGradient id="bus-beam-g" cx="0" cy="0.5" r="1"><stop offset="0" stop-color="#fff59d" stop-opacity="0.95"/><stop offset="1" stop-color="#fff59d" stop-opacity="0"/></radialGradient>
    </defs>`;

  // Behind the bus: exhaust puffs, speed lines, headlight beam
  s += `<g class="bus-puffs">${[0, 1, 2].map(i => `<circle class="bus-puff" cx="4" cy="190" r="${6 + i}" style="animation-delay:-${(i * 0.4).toFixed(1)}s"/>`).join('')}</g>`;
  s += `<g class="bus-speed" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.9">
      <path d="M-14 110 H-70"/><path d="M-24 142 H-100"/><path d="M-12 174 H-64"/></g>`;
  s += `<path class="bus-beam" d="M442 160 L590 118 L590 206 Z" fill="url(#bus-beam-g)"/>`;

  s += '<g class="bus-bob">';
  // Body with roof highlight, stripe, skirt and wheel arches
  s += `<path d="${BUS_BODY}" fill="#ffc93c"/>
    <g clip-path="url(#bus-clip)">
      <rect x="0" y="30" width="460" height="16" fill="#ffe08a"/>
      <rect x="0" y="130" width="460" height="10" fill="#ff6b4a"/>
      <rect x="0" y="170" width="460" height="30" fill="#f2a900"/>
      <rect x="0" y="168" width="460" height="3" fill="${OL}" opacity="0.25"/>
      ${BUS_WHEELS.map(x => `<circle cx="${x}" cy="${BUS_WHEEL_Y}" r="41" fill="#3d2b1f"/>`).join('')}
    </g>
    <path d="${BUS_BODY}" fill="none" ${S} stroke-width="3"/>`;

  // Passenger windows
  parts.forEach((p, i) => {
    if (p.win === undefined) return;
    const w = BUS_WINDOWS[p.win];
    s += `<g class="bus-part bus-win" data-part="${i}" data-win="${p.win}">
      <rect x="${w.x}" y="${w.y}" width="${w.w}" height="${w.h}" rx="9" fill="${glass}"/>
      ${p.art}
      <path d="M${w.x + 40} ${w.y + 3} h12 l-26 ${w.h - 6} h-12 Z" fill="#fff" opacity="0.3"/>
      <rect x="${w.x}" y="${w.y}" width="${w.w}" height="${w.h}" rx="9" fill="none" stroke="${OL}" stroke-width="3"/>
    </g>`;
  });

  // Door (two glass panels that fold open)
  s += `<g class="bus-part bus-door" data-part="${parts.findIndex(p => p.id === 'doors')}">
      <rect x="302" y="58" width="46" height="140" rx="4" fill="#6b4532" ${S}/>
      <rect x="306" y="182" width="38" height="8" rx="2" fill="#a1887f"/>
      <circle cx="325" cy="76" r="5" fill="#fff59d"/>
      ${['l', 'r'].map((side, k) => {
        const x = 302 + k * 23;
        return `<g class="bus-door-${side}"><rect x="${x}" y="58" width="23" height="140" rx="3" fill="#ffd45c" ${S}/>
          <rect x="${x + 4}" y="64" width="15" height="62" rx="3" fill="${glass}" stroke="${OL}" stroke-width="2"/>
          <rect x="${x + 4}" y="132" width="15" height="56" rx="3" fill="${glass}" stroke="${OL}" stroke-width="2"/></g>`;
      }).join('')}
    </g>`;

  // Windshield with a friendly driver, rain cloud and the wiper
  s += `<g class="bus-part bus-wind" data-part="${parts.findIndex(p => p.id === 'wipers')}">
      <path d="M356 50 H402 Q432 50 435 80 L439 128 H356 Z" fill="${glass}" ${S}/>
      <path d="M368 128 Q370 108 392 106 Q414 108 416 128 Z" fill="#2e86de" ${S}/>
      <circle cx="394" cy="90" r="15" fill="#e0ac69" ${S}/>
      ${farmEye(398, 88, 0.7)}${farmCheek(391, 97)}
      <path d="M396 99 q4 3 8 0" fill="none" stroke="${OL}" stroke-width="2" stroke-linecap="round"/>
      <path d="M378 86 Q380 70 396 70 Q410 71 410 84 Z" fill="#2e86de" ${S}/>
      <path d="M404 82 L420 85 L405 88 Z" fill="#1b5fa8" ${S}/>
      <ellipse cx="424" cy="112" rx="3.5" ry="12" fill="#57606f" ${S}/>
      <path d="M418 54 l10 0 l-18 70 l-10 0 Z" fill="#fff" opacity="0.3"/>
      <g class="bus-wiper">
        <path d="M364 124 L424 115" stroke="${OL}" stroke-width="7" stroke-linecap="round"/>
        <path d="M372 123 L424 115" stroke="#57606f" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="364" cy="124" r="4.5" fill="${OL}"/>
      </g>
      <g class="bus-rain">
        <g fill="#e9eef3" ${S}><circle cx="374" cy="-30" r="18"/><circle cx="400" cy="-46" r="25"/><circle cx="428" cy="-30" r="18"/>
          <rect x="358" y="-34" width="86" height="24" rx="12" stroke="none"/></g>
        <path d="M360 -12 H442" stroke="#e9eef3" stroke-width="7"/>
        <circle cx="391" cy="-30" r="2.6" fill="${OL}"/><circle cx="409" cy="-30" r="2.6" fill="${OL}"/>
        <path d="M394 -22 q6 5 12 0" fill="none" stroke="${OL}" stroke-width="2.2" stroke-linecap="round"/>
        ${farmCheek(384, -23)}${farmCheek(416, -23)}
        ${[368, 384, 400, 416, 432].map((x, i) => `<path class="bus-drop" style="animation-delay:-${(i * 0.23).toFixed(2)}s" d="M${x} -4 q-3.5 7 0 9 q3.5 -2 0 -9 Z" fill="#74b9ff" stroke="#2d7dd2" stroke-width="1"/>`).join('')}
      </g>
    </g>`;

  // Lights: headlight, front blinker and back light (with glows for blinking)
  s += `<g class="bus-part bus-lights" data-part="${parts.findIndex(p => p.id === 'lights')}">
      <circle class="bus-glow" cx="433" cy="160" r="22" fill="#fff59d"/>
      <circle class="bus-glow amber" cx="433" cy="141" r="15" fill="#ffb142"/>
      <circle class="bus-glow amber" cx="17" cy="153" r="19" fill="#ff7f50"/>
      <circle cx="433" cy="160" r="11" fill="#fffbe6" ${S}/><circle cx="430" cy="157" r="4" fill="#fff"/>
      <rect x="424" y="136" width="18" height="10" rx="5" fill="#ff9f1a" ${S}/>
      <rect x="11" y="140" width="11" height="26" rx="5" fill="#ff5e3a" ${S}/>
    </g>`;

  // Bumpers
  s += `<rect x="432" y="182" width="22" height="16" rx="6" fill="#c8d6e5" ${S}/>
    <rect x="6" y="182" width="22" height="16" rx="6" fill="#c8d6e5" ${S}/>`;

  // Horn: brass trumpet with a red squeeze bulb, on the roof
  s += `<g class="bus-part bus-horn" data-part="${parts.findIndex(p => p.id === 'horn')}">
      <rect x="397" y="26" width="10" height="10" fill="#95a5a6" ${S}/>
      <g class="bus-horn-body">
        <rect x="384" y="20" width="36" height="8" rx="4" fill="#f6c344" ${S}/>
        <path d="M416 22 L444 8 Q452 24 444 40 L416 28 Z" fill="#f6c344" ${S}/>
        <ellipse cx="446" cy="24" rx="3.5" ry="13" fill="#c8901a"/>
        <circle class="bus-bulb" cx="378" cy="24" r="10" fill="#e74c3c" ${S}/>
        <circle cx="375" cy="20" r="3" fill="#fff" opacity="0.6"/>
      </g>
      <g class="bus-waves" fill="none" stroke="#ff6b4a" stroke-width="4" stroke-linecap="round">
        <path d="M458 14 q8 10 0 20"/><path d="M468 6 q13 18 0 36"/>
      </g>
    </g>`;

  // Speech bubbles above the passenger windows (filled in when they sing)
  BUS_WINDOWS.forEach((w, i) => {
    s += `<g class="bus-bubble" data-win="${i}" style="transform-origin:${w.x + w.w / 2}px 40px"></g>`;
  });
  s += '</g>';

  // Wheels (outside the bounce so they stay on the road)
  const star = busStarPath(12, 5);
  s += `<g class="bus-part bus-wheels" data-part="${parts.findIndex(p => p.id === 'wheels')}">`;
  BUS_WHEELS.forEach(x => {
    s += `<g transform="translate(${x} ${BUS_WHEEL_Y})"><g class="bus-spin">
        <circle r="${BUS_WHEEL_R}" fill="#2f3542" ${S}/>
        <circle r="26" fill="none" stroke="#57606f" stroke-width="2.5" stroke-dasharray="5 7"/>
        <circle r="18" fill="#dfe4ea" ${S}/>
        <path d="${star}" fill="#ffc93c" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>
        <circle r="4" fill="#ff6b4a" stroke="${OL}" stroke-width="1.5"/>
      </g></g>`;
  });
  s += '</g></svg>';
  return s;
}

/**
 * Builds one seamless, horizontally tiling scenery strip as an SVG data
 * URL. Returns the URL and the tile's width/height ratio.
 * @param {'clouds'|'hills'|'near'|'road'|'front'} kind
 * @returns {{url: string, aspect: number}}
 */
function busTile(kind) {
  const OL = FARM_OL;
  const NS = `stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"`;
  let w, h, body;
  if (kind === 'clouds') {
    w = 1200; h = 200;
    const cloud = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">
        <ellipse cx="2" cy="22" rx="60" ry="14" fill="#d6ecfa"/>
        <circle cx="-30" cy="6" r="24" fill="#fff"/><circle cx="4" cy="-8" r="32" fill="#fff"/><circle cx="36" cy="6" r="22" fill="#fff"/>
        <rect x="-56" y="4" width="110" height="24" rx="12" fill="#fff"/></g>`;
    body = cloud(170, 70, 1) + cloud(560, 130, 0.7) + cloud(930, 64, 0.9);
  } else if (kind === 'hills') {
    w = 1000; h = 200;
    const tree = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-2" y="0" width="4" height="10" fill="#6d8b4f"/><circle cx="0" cy="-4" r="9" fill="#5a9e4b"/></g>`;
    body = `<path d="M0 200 L0 110 Q125 40 250 110 T500 110 T750 110 T1000 110 L1000 200 Z" fill="#a8dc8c"/>
      <path d="M0 200 L0 150 Q250 92 500 150 T1000 150 L1000 200 Z" fill="#8fd16f"/>
      ${tree(120, 70, 1)}${tree(140, 74, 0.8)}${tree(640, 72, 1)}${tree(210, 116, 1.1)}${tree(290, 116, 0.9)}${tree(560, 150, 1)}`;
  } else if (kind === 'near') {
    w = 1200; h = 240;
    const roundTree = (x) => `<rect x="${x - 10}" y="150" width="20" height="80" rx="4" fill="#8d5a3b" ${NS}/>
        <circle cx="${x - 22}" cy="132" r="32" fill="#43a047" ${NS}/><circle cx="${x + 22}" cy="132" r="32" fill="#43a047" ${NS}/>
        <circle cx="${x}" cy="100" r="40" fill="#4caf50" ${NS}/><circle cx="${x}" cy="136" r="28" fill="#4caf50"/>
        <circle cx="${x - 18}" cy="112" r="5" fill="#e53935"/><circle cx="${x + 14}" cy="96" r="5" fill="#e53935"/><circle cx="${x + 24}" cy="128" r="5" fill="#e53935"/>`;
    const pine = (x, k) => `<g transform="translate(${x} 230) scale(${k})"><rect x="-6" y="-26" width="12" height="26" fill="#8d5a3b" ${NS}/>
        <path d="M-40 -24 L0 -84 L40 -24 Z M-32 -60 L0 -112 L32 -60 Z M-24 -94 L0 -136 L24 -94 Z" fill="#2e7d32" ${NS}/></g>`;
    const flowers = [[40, '#ff6b9d'], [190, '#ffd93d'], [470, '#fff'], [575, '#ff6b9d'], [820, '#ffd93d'], [1010, '#a29bfe'], [1160, '#fff']]
      .map(([x, c]) => `<circle cx="${x}" cy="222" r="6" fill="${c}" stroke="${OL}" stroke-width="2"/><circle cx="${x}" cy="222" r="2" fill="#f39c12"/>`).join('');
    body = `<rect x="0" y="206" width="1200" height="34" fill="#8bd16b"/>
      ${roundTree(110)}
      <g><rect x="270" y="140" width="110" height="90" fill="#d63031" ${NS}/>
        <path d="M286 146 V228 M300 146 V228 M350 146 V228 M364 146 V228" stroke="#b02525" stroke-width="3"/>
        <path d="M258 148 L325 92 L392 148 Z" fill="#8e1b1b" ${NS}/>
        <rect x="312" y="108" width="26" height="20" fill="#ffe8a3" ${NS}/>
        <rect x="305" y="170" width="40" height="60" fill="#a51e1e" stroke="#fff" stroke-width="4"/>
        <path d="M305 170 L345 230 M345 170 L305 230" stroke="#fff" stroke-width="4"/></g>
      <g><circle cx="452" cy="212" r="22" fill="#5fb85a" ${NS}/><circle cx="508" cy="212" r="22" fill="#5fb85a" ${NS}/><circle cx="480" cy="200" r="28" fill="#66bb6a" ${NS}/></g>
      <g><rect x="700" y="96" width="16" height="40" fill="#b0605a" ${NS}/>
        <rect x="612" y="150" width="120" height="80" fill="#fff3d6" ${NS}/>
        <path d="M598 156 L672 98 L746 156 Z" fill="#e17055" ${NS}/>
        <rect x="628" y="168" width="32" height="28" fill="#cdeffd" ${NS}/><path d="M644 168 V196 M628 182 H660" stroke="${OL}" stroke-width="2.5"/>
        <rect x="684" y="178" width="28" height="52" rx="3" fill="#6c5ce7" ${NS}/><circle cx="706" cy="206" r="2.5" fill="#ffd93d"/></g>
      ${pine(880, 1)}${pine(950, 0.8)}
      <g><rect x="1076" y="128" width="8" height="102" fill="#95a5a6" ${NS}/>
        <circle cx="1080" cy="120" r="22" fill="#3498db" ${NS}/>
        <rect x="1066" y="108" width="28" height="20" rx="5" fill="#ffc93c" stroke="${OL}" stroke-width="2"/>
        <rect x="1070" y="111" width="20" height="7" rx="1.5" fill="#cdeffd"/>
        <circle cx="1072" cy="129" r="3" fill="${OL}"/><circle cx="1088" cy="129" r="3" fill="${OL}"/></g>
      ${flowers}`;
  } else if (kind === 'road') {
    w = 300; h = 100;
    body = `<rect x="0" y="0" width="300" height="12" fill="#d5dde3"/><rect x="0" y="11" width="300" height="3" fill="#9aa6b0"/>
      <rect x="0" y="14" width="300" height="78" fill="#6b7785"/>
      <rect x="25" y="48" width="100" height="7" rx="3.5" fill="#ffd93d"/><rect x="175" y="48" width="100" height="7" rx="3.5" fill="#ffd93d"/>
      <rect x="0" y="90" width="300" height="10" fill="#c3ccd4"/>`;
  } else {
    w = 400; h = 40;
    const tuft = x => `<path d="M${x} 16 l4 -12 l3 12 l5 -9 l2 9" fill="none" stroke="#3f8f2c" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    body = `<rect x="0" y="8" width="400" height="32" fill="#5cae3d"/><rect x="0" y="8" width="400" height="4" fill="#4a9a31"/>
      ${[20, 110, 230, 330].map(tuft).join('')}
      ${[[70, '#ff6b9d'], [170, '#ffd93d'], [280, '#fff'], [370, '#a29bfe']].map(([x, c]) =>
        `<circle cx="${x}" cy="24" r="5" fill="${c}" stroke="${OL}" stroke-width="1.5"/><circle cx="${x}" cy="24" r="1.8" fill="#f39c12"/>`).join('')}`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${body}</svg>`;
  return { url: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`, aspect: w / h };
}

/** Scenery strips, back to front: [kind, parallax speed]. */
const BUS_LAYERS = [['clouds', 0.08], ['hills', 0.22], ['near', 0.5], ['road', 1], ['front', 1.25]];

/** Builds the scene HTML: sky, sun, scrolling scenery, the bus and its keycaps, the lyric card. */
function busSceneHTML(parts) {
  let html = '<div class="bus-sky"></div><div class="bus-sun"></div><div class="bus-ground"></div>';
  BUS_LAYERS.forEach(([kind]) => { html += `<div class="bus-layer bus-l-${kind}"></div>`; });
  html += `<div class="bus-bus">${busBusSVG(parts)}`;
  parts.forEach((p, i) => {
    html += `<span class="bus-key" style="left:${(p.key[0] / 460 * 100).toFixed(2)}%;top:${(p.key[1] / 240 * 100).toFixed(2)}%">${keycapHTML(String(i + 1))}</span>`;
  });
  html += '</div><div class="bus-lyric" aria-live="polite"></div>';
  return html;
}

// ── Round setup ──

/**
 * Builds the Wheels on the Bus scene. Runs inside nextRound()'s seeded
 * window: the two animal passengers (kind and color) and the Level 2
 * question order come from Math.random, and the first question is picked
 * by the current star count, so a replayed mistake rebuilds the same bus
 * and asks the same question.
 */
function busRound() {
  busEndSession();
  const level = getLevel('bus');

  const kinds = shuffle(FARM_ANIMALS).slice(0, 2);
  const colors = shuffle(FARM_COLORS).slice(0, 2);
  // Keys 1-5 are the bus itself, 6-9 the windows from back to front
  const parts = busFixedParts().concat([
    busAnimalPart(kinds[0], colors[0], 0),
    busBabyPart(1),
    busMommyPart(2),
    busAnimalPart(kinds[1], colors[1], 3),
  ]);

  // Level 2: a long question order with no part asked twice in a row
  const questions = [];
  while (questions.length < 16) {
    shuffle(parts.map((_, i) => i)).forEach(i => {
      if (questions[questions.length - 1] !== i) questions.push(i);
    });
  }

  extraArea.innerHTML = `<div class="bus-field" id="bus-field">${busSceneHTML(parts)}</div>`;
  const field = extraArea.querySelector('#bus-field');
  const layers = BUS_LAYERS.map(([kind, k]) => {
    const el = field.querySelector(`.bus-l-${kind}`);
    const tile = busTile(kind);
    el.style.backgroundImage = tile.url;
    return { el, k, aspect: tile.aspect };
  });

  const now = performance.now();
  busState = {
    level, parts, field, layers,
    svg: field.querySelector('.bus-svg'),
    bus: field.querySelector('.bus-bus'),
    lyric: field.querySelector('.bus-lyric'),
    spins: Array.from(field.querySelectorAll('.bus-spin')),
    speed: 1, targetSpeed: 1, dist: 0, wheelDeg: 0, raf: null, last: now, fw: 0, fh: 0,
    timers: [], introTimers: [], intervals: [],
    busy: null, nextIdx: 0, questions, q: stars, done: false, intro: true,
    lastTouch: now, lastAsk: 0, oops: {},
  };
  field.addEventListener('pointerdown', busPointer);
  field.addEventListener('contextmenu', e => e.preventDefault());

  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';
  busRenderPrompt();
  busIntro();

  busState.intervals.push(setInterval(busIdleCheck, 1000));
  busState.raf = requestAnimationFrame(busTick);
}

/** The Level 2 part currently asked for. */
function busTarget() {
  const st = busState;
  return st.questions[st.q % st.questions.length];
}

/** Writes the prompt ("Tap the bus!" / "Where are the wipers?") and the adult's key hint. */
function busRenderPrompt() {
  const st = busState;
  if (!st) return;
  const asking = st.level === 1 && !st.done;
  const text = asking ? '🔍 ' + busTxt(st.parts[busTarget()]).where : '🚌 ' + t('busTap');
  promptEmoji.textContent = '';
  promptText.innerHTML = `<span class="bus-prompt">${text}</span> <button class="farm-say bus-say" aria-label="say again"></button>`;
  promptText.querySelector('.bus-say').addEventListener('click', busSayPrompt);
  setKeyHint(t(st.level === 1 ? 'busHint2' : 'busHint1').replace('%d', st.parts.length));
}

/** Speaks the prompt again (speaker button). Never interrupts a verse. */
function busSayPrompt() {
  const st = busState;
  if (!st || st.busy !== null) return;
  busCancelIntro();
  if (st.level === 1 && !st.done) busAsk();
  else Audio_.speak(t('busTap'), 0.75);
}

/**
 * Session opener: the music box plays "The wheels on the bus go round and
 * round" with the words lighting up, then the prompt is spoken. Any tap or
 * key cuts it short.
 */
function busIntro() {
  const st = busState;
  busLyricSet(t('busIntro'), '');
  const words = Array.from(st.lyric.querySelectorAll('.bus-ly-line .bus-w'));
  const dur = Audio_.melody(BUS_TUNE_LINE, BUS_BEAT, 0.18);
  busKaraoke(words, BUS_TUNE_LINE, null, 'introTimers');
  busLater(() => {
    st.intro = false;
    busLyricHide();
    if (st.level === 1) busAsk();
    else Audio_.speak(t('busTap'), 0.75);
  }, dur * 1000 + 300, 'introTimers');
}

/** Stops the opening tune early (the child already wants to play). */
function busCancelIntro() {
  const st = busState;
  if (!st || !st.intro) return;
  st.intro = false;
  st.introTimers.forEach(clearTimeout);
  st.introTimers = [];
  Audio_.stopMusic();
  busLyricHide();
}

/** Level 2: asks for the current target part, out loud. */
function busAsk() {
  const st = busState;
  if (!st || st.level !== 1 || st.done) return;
  // Record which question this is, so a mistake replays this exact question
  if (currentRoundMeta && currentRoundMeta.game === 'bus') currentRoundMeta.stars = st.q;
  busRenderPrompt();
  st.lastAsk = performance.now();
  Audio_.speak(busTxt(st.parts[busTarget()]).where, 0.75);
}

// ── Lyric card ──

/**
 * Fills the lyric card: the spoken line on top and the sung words below,
 * each word in its own span for the karaoke highlight.
 * @param {string} line
 * @param {string} sing
 */
function busLyricSet(line, sing) {
  const st = busState;
  st.lyric.innerHTML = `<div class="bus-ly-line">🎵 ${busWordSpans(line)}</div>` + (sing ? `<div class="bus-ly-sing">${busWordSpans(sing)}</div>` : '');
  st.lyric.classList.add('show');
}

/** Wraps each word of a lyric in a span (for the karaoke highlight). */
function busWordSpans(text) {
  return text.split(' ').filter(Boolean).map(w => `<span class="bus-w">${w}</span>`).join(' ');
}

/**
 * Replaces the sung line of the lyric card and returns its word spans.
 * @param {string} text
 * @returns {HTMLElement[]}
 */
function busLyricSing(text) {
  const el = busState.lyric.querySelector('.bus-ly-sing');
  if (!el) return [];
  el.innerHTML = busWordSpans(text);
  return Array.from(el.querySelectorAll('.bus-w'));
}

/** Hides the lyric card. */
function busLyricHide() {
  if (busState) busState.lyric.classList.remove('show');
}

/**
 * Lights up words in time with a tune. When there is one word per note
 * they move together; otherwise the words are spread evenly over the tune.
 * @param {HTMLElement[]} spans
 * @param {Array<[number, number]>} notes
 * @param {((i: number, freq: number) => void)|null} onNote - Called on every sounding note
 * @param {string} [bucket='timers']
 */
function busKaraoke(spans, notes, onNote, bucket = 'timers') {
  const times = [];
  let at = 0;
  notes.forEach(([f, b]) => {
    if (f > 0) times.push({ at, f });
    at += b * BUS_BEAT;
  });
  const wordAt = spans.length === times.length
    ? times.map(x => x.at)
    : spans.map((_, i) => i / spans.length * at * 0.9);
  spans.forEach((el, i) => busLater(() => {
    if (i > 0) spans[i - 1].classList.replace('on', 'done');
    el.classList.add('on');
  }, wordAt[i] * 1000, bucket));
  if (onNote) times.forEach((x, i) => busLater(() => onNote(i, x.f), x.at * 1000, bucket));
}

/**
 * Speaks text slowly, then calls cb once the voice has finished (polled,
 * with a time estimate as the fallback when speech is off or unavailable).
 * @param {string} text
 * @param {() => void} cb
 * @param {HTMLElement[]} [spans] - Words to light up while speaking
 */
function busSpeakThen(text, cb, spans = []) {
  const st = busState;
  Audio_.speak(text, 0.75);
  const est = 0.6 + text.length * 0.08;
  spans.forEach((el, i) => busLater(() => {
    if (i > 0) spans[i - 1].classList.replace('on', 'done');
    el.classList.add('on');
  }, i / spans.length * est * 900));
  const t0 = performance.now();
  const id = setInterval(() => {
    if (busState !== st) { clearInterval(id); return; }
    const el = (performance.now() - t0) / 1000;
    const talking = Audio_.enabled && (speechSynthesis.speaking || speechSynthesis.pending);
    if ((el > est * 0.6 && !talking) || el > est * 2 + 1) {
      clearInterval(id);
      st.intervals = st.intervals.filter(x => x !== id);
      spans.forEach(s => { s.classList.remove('on'); s.classList.add('done'); });
      cb();
    }
  }, 100);
  st.intervals.push(id);
}

// ── Verses ──

/**
 * Sings a part's verse: the part animates with its sound, the line is
 * spoken slowly ("The horn on the bus goes beep beep beep!"), then the
 * music box sings the three words twice and "all through the town" with
 * the words lighting up and the part acting on every note. Ends with a star.
 * @param {number} idx - Part index
 */
function busSing(idx) {
  const st = busState;
  if (!st || st.busy !== null || !st.parts[idx]) return;
  busCancelIntro();
  const p = st.parts[idx];
  st.busy = idx;
  st.nextIdx = (idx + 1) % st.parts.length;
  st.lastTouch = performance.now();

  // Start the action
  st.field.classList.add('act-' + p.id, 'singing');
  const winEl = p.win !== undefined ? st.field.querySelector(`.bus-win[data-win="${p.win}"]`) : null;
  if (winEl) {
    winEl.classList.add('singing');
    busBubble(p);
  }
  p.start(st);

  const x = busTxt(p);
  const chorus = `${x.words}, ${x.words}`;
  busLyricSet(busLine(p), chorus);
  const lineSpans = Array.from(st.lyric.querySelectorAll('.bus-ly-line .bus-w'));
  const chorusSpans = Array.from(st.lyric.querySelectorAll('.bus-ly-sing .bus-w'));

  busSpeakThen(busLine(p) + '!', () => {
    const dur = Audio_.melody(BUS_TUNE_CHORUS, BUS_BEAT, 0.2);
    busKaraoke(chorusSpans, BUS_TUNE_CHORUS, (i, f) => p.beat(st, i, f));
    busLater(() => {
      const d2 = Audio_.melody(BUS_TUNE_END, BUS_BEAT, 0.2);
      busKaraoke(busLyricSing(t('busTown')), BUS_TUNE_END, null);
      busLater(() => busVerseDone(idx), d2 * 1000 + 200);
    }, dur * 1000);
  }, lineSpans);
}

/** Shows a passenger's speech bubble ("Moo!") above its window. */
function busBubble(p) {
  const st = busState;
  const g = st.field.querySelector(`.bus-bubble[data-win="${p.win}"]`);
  if (!g) return;
  const w = BUS_WINDOWS[p.win];
  const word = busTxt(p).bubble;
  const text = word.charAt(0).toUpperCase() + word.slice(1) + '!';
  const bw = 24 + text.length * 13;
  const cx = w.x + w.w / 2;
  g.innerHTML = `<path d="M${cx - bw / 2 + 12} -10 H${cx + bw / 2 - 12} Q${cx + bw / 2} -10 ${cx + bw / 2} 2 V14 Q${cx + bw / 2} 26 ${cx + bw / 2 - 12} 26 H${cx + 8} L${cx - 2} 40 L${cx - 2} 26 H${cx - bw / 2 + 12} Q${cx - bw / 2} 26 ${cx - bw / 2} 14 V2 Q${cx - bw / 2} -10 ${cx - bw / 2 + 12} -10 Z" fill="#fff" ${FARM_S}/>` +
    `<text x="${cx}" y="15" text-anchor="middle" class="bus-bubble-text">${text}</text>`;
  g.classList.add('show');
}

/** Ends a verse: the part settles down and the star is earned. */
function busVerseDone(idx) {
  const st = busState;
  const p = st.parts[idx];
  st.field.classList.remove('act-' + p.id, 'singing');
  st.field.querySelectorAll('.bus-win.singing, .bus-bubble.show').forEach(el => el.classList.remove('singing', 'show'));
  p.stop(st);
  st.busy = null;
  st.lastTouch = performance.now();
  busLater(() => { if (st.busy === null) busLyricHide(); }, 1500);

  if (st.done) return;
  Audio_.correct();
  showCelebration();
  busFx(busPartPoint(idx), '⭐', 'bus-star');
  earnStar();
  if (stars >= MAX_STARS) {
    st.done = true;
    return;
  }
  if (st.level === 1) {
    st.q++;
    busRenderPrompt();
    busLater(busAsk, 1400);
  }
}

// ── Little reactions ──

/**
 * A quick, small reaction that never interrupts a verse: the part (or the
 * whole bus) boings and plays its little sound.
 * @param {number|null} idx
 */
function busPoke(idx) {
  const st = busState;
  if (!st) return;
  if (idx === null || !st.parts[idx]) {
    busRestartClass(st.bus, 'boing');
    Audio_.tone(523 + Math.floor(Math.random() * 4) * 66, 0.08, 'sine', 0.12);
    return;
  }
  const el = st.field.querySelector(`.bus-part[data-part="${idx}"]`);
  busRestartClass(el, 'boing');
  st.parts[idx].mini(st);
}

/** Presses the keycap on a part (keyboard feedback). */
function busPressKeycap(idx) {
  const cap = busState.field.querySelectorAll('.bus-key .keycap')[idx];
  if (!cap) return;
  cap.classList.add('pressed-anim');
  setTimeout(() => cap.classList.remove('pressed-anim'), 150);
}

/**
 * Floats an emoji up from a point in the field (stars, sparkles).
 * @param {{x: number, y: number}} pt - Client coordinates
 * @param {string} text
 * @param {string} cls
 */
function busFx(pt, text, cls) {
  const st = busState;
  if (!st || !pt) return;
  const fr = st.field.getBoundingClientRect();
  const el = document.createElement('span');
  el.className = 'bus-fx ' + cls;
  el.textContent = text;
  el.style.left = (pt.x - fr.left) + 'px';
  el.style.top = (pt.y - fr.top) + 'px';
  st.field.appendChild(el);
  setTimeout(() => el.remove(), 1400);
}

/** The client-space center of a part's first region. */
function busPartPoint(idx) {
  const st = busState;
  const p = st.parts[idx];
  const [ux, uy] = p.circles.length ? p.circles[0] : [(p.rects[0][0] + p.rects[0][2]) / 2, (p.rects[0][1] + p.rects[0][3]) / 2];
  const m = st.svg.getScreenCTM();
  if (!m) return null;
  return { x: m.a * ux + m.c * uy + m.e, y: m.b * ux + m.d * uy + m.f };
}

// ── Input ──

/**
 * Finds the part under (or nearest to) a point in bus units. Inside a
 * region counts as distance 0; ties go to the smaller region (a window
 * beats the body around it). Returns -1 when every part is out of reach.
 * @param {number} x
 * @param {number} y
 */
function busHitPart(x, y) {
  let best = -1, bestD = Infinity, bestA = Infinity;
  busState.parts.forEach((p, i) => {
    const regions = p.circles.map(([cx, cy, r]) => ({ d: Math.max(0, Math.hypot(x - cx, y - cy) - r), a: Math.PI * r * r }))
      .concat(p.rects.map(([x1, y1, x2, y2]) => ({
        d: Math.hypot(Math.max(x1 - x, 0, x - x2), Math.max(y1 - y, 0, y - y2)),
        a: (x2 - x1) * (y2 - y1),
      })));
    regions.forEach(r => {
      if (r.d < bestD - 0.01 || (Math.abs(r.d - bestD) <= 0.01 && r.a < bestA)) {
        best = i; bestD = r.d; bestA = r.a;
      }
    });
  });
  return bestD <= BUS_REACH ? best : -1;
}

/**
 * Touch/click anywhere on the scene. Taps on (or near) the bus go to the
 * nearest part; taps out in the scenery make a little sparkle.
 * @param {PointerEvent} e
 */
function busPointer(e) {
  const st = busState;
  if (!st) return;
  e.preventDefault();
  st.lastTouch = performance.now();
  const m = st.svg.getScreenCTM();
  let idx = -1;
  if (m) {
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    idx = busHitPart(pt.x, pt.y);
  }
  if (idx < 0) {
    busFx({ x: e.clientX, y: e.clientY }, ['✨', '⭐', '💛', '🎵'][Math.floor(Math.random() * 4)], 'bus-spark');
    busChime();
    if (st.level === 1 && st.busy === null && !st.done && performance.now() - st.lastAsk > 3000) {
      busCancelIntro();
      busAsk();
    }
    return;
  }
  if (st.level === 0) {
    if (st.busy !== null || st.done) busPoke(idx);
    else busSing(idx);
  } else {
    busPick(idx);
  }
}

/**
 * Level 2: the child picked a part. The asked-for part sings its verse;
 * any other part plays its own little sound and the question is gently
 * asked again (one resetStreak() per wrong pick, no buzzer).
 * @param {number} idx
 */
function busPick(idx) {
  const st = busState;
  if (st.busy !== null || st.done) { busPoke(idx); return; }
  if (st.intro) {
    busCancelIntro();
    busPoke(idx);
    busAsk();
    return;
  }
  if (idx === busTarget()) {
    st.oops = {};
    busSing(idx);
    return;
  }
  busPoke(idx);
  if (st.oops[idx]) return; // the same wrong part tapped again right away
  st.oops[idx] = true;
  busLater(() => { delete st.oops[idx]; }, 1200);
  resetStreak();
  if (performance.now() - st.lastAsk > 1800) {
    st.lastAsk = performance.now();
    Audio_.speak(`${busTxt(st.parts[idx]).thats} ${busTxt(st.parts[busTarget()]).where}`, 0.75);
  }
}

/**
 * Handles every key in bus mode. Level 1: 1-9 sing that part, any other
 * key sings the next verse. Level 2: 1-9 pick a part, Space (or any other
 * key) asks the question again. While a verse plays, keys just give a
 * little boing so the song is never cut off.
 * @param {string} key
 */
function handleBusKey(key) {
  const st = busState;
  if (!st) return;
  st.lastTouch = performance.now();
  const n = /^[1-9]$/.test(key) ? parseInt(key) - 1 : -1;
  const idx = n >= 0 && n < st.parts.length ? n : -1;
  if (idx >= 0) busPressKeycap(idx);

  if (st.level === 0) {
    if (st.busy !== null || st.done) busPoke(idx >= 0 ? idx : null);
    else busSing(idx >= 0 ? idx : st.nextIdx);
    return;
  }
  if (idx >= 0) { busPick(idx); return; }
  busPoke(null);
  if (st.busy !== null || st.done) return;
  if (st.intro) busCancelIntro();
  if (key === ' ' || performance.now() - st.lastAsk > 2500) busAsk();
}

/**
 * Once a second: when nobody has touched anything for a while, Level 1
 * gives a random part a little boing (an invitation to tap), and Level 2
 * asks the question again.
 */
function busIdleCheck() {
  const st = busState;
  if (!st || st.busy !== null || st.intro || st.done) return;
  const idle = performance.now() - st.lastTouch;
  if (st.level === 0 && idle > 8000) {
    st.lastTouch = performance.now();
    const idx = Math.floor(Math.random() * st.parts.length);
    busRestartClass(st.field.querySelector(`.bus-part[data-part="${idx}"]`), 'boing');
    busFx(busPartPoint(idx), '✨', 'bus-spark');
  } else if (st.level === 1 && idle > 12000) {
    st.lastTouch = performance.now();
    busAsk();
  }
}

// ── Animation loop ──

/**
 * Scrolls the scenery (each strip at its own parallax speed) and turns the
 * wheels to match the road. The speed eases toward its target, so the bus
 * speeds up for "round and round" and pulls over for "open and shut".
 * @param {number} now
 */
function busTick(now) {
  const st = busState;
  if (!st || !st.field.isConnected) return;
  const dt = Math.min(0.05, (now - st.last) / 1000);
  st.last = now;
  st.speed += (st.targetSpeed - st.speed) * Math.min(1, dt * 2.2);

  const fw = st.field.clientWidth, fh = st.field.clientHeight;
  if (fw !== st.fw || fh !== st.fh) {
    st.fw = fw;
    st.fh = fh;
    st.layers.forEach(L => {
      L.tw = L.el.clientHeight * L.aspect;
      L.el.style.width = Math.ceil(fw + L.tw + 4) + 'px';
      L.el.style.backgroundSize = `${L.tw}px 100%`;
    });
    st.wheelPx = BUS_WHEEL_R / 460 * st.bus.clientWidth;
  }

  const v = fw * 0.15 * st.speed; // road speed, px per second
  st.dist += v * dt;
  st.layers.forEach(L => {
    if (L.tw > 0) L.el.style.transform = `translate3d(${(-(st.dist * L.k) % L.tw).toFixed(1)}px,0,0)`;
  });
  if (st.wheelPx > 0) {
    st.wheelDeg = (st.wheelDeg + v * dt / st.wheelPx * 180 / Math.PI) % 360;
    st.spins.forEach(el => el.setAttribute('transform', `rotate(${st.wheelDeg.toFixed(1)})`));
  }
  st.field.classList.toggle('stopped', st.speed < 0.15);
  st.raf = requestAnimationFrame(busTick);
}

// ── Session ──

/** Language switch mid-game: re-label in place (a verse in progress finishes as it started). */
function busRelabel() {
  const st = busState;
  if (!st) return;
  busRenderPrompt();
  if (st.busy !== null || st.intro) return;
  if (st.level === 1 && !st.done) busAsk();
  else Audio_.speak(t('busTap'), 0.75);
}

/** Stops everything (called from goHome and before a new scene is built). */
function busEndSession() {
  const st = busState;
  if (!st) return;
  if (st.raf) cancelAnimationFrame(st.raf);
  st.timers.forEach(clearTimeout);
  st.introTimers.forEach(clearTimeout);
  st.intervals.forEach(clearInterval);
  if (st.busy !== null || st.intro) {
    Audio_.stopMusic();
    try { speechSynthesis.cancel(); } catch (_) { /* ignore */ }
  }
  st.field.removeEventListener('pointerdown', busPointer);
  busState = null;
}

updateHomeLevelBadges();
