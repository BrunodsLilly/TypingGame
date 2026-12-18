// ============================================
// CHRISTMAS — a snowy Christmas village (key C)
// ============================================
//
// Five levels, each a different Christmas activity in the same snowy night
// scene. Whatever the child makes stays put for the whole session —
// ornaments, lights and bells pile up on the tree, snowmen line up, houses
// light up — and the tree's star glows brighter with every star earned. The
// fifth star sends Santa's sleigh across the moon to "Jingle Bells".
//
//   1. Trim the Tree   — colors + counting: "Hang 3 red ornaments!"
//                        (at 3+ stars: two colors at once, and an extra one
//                        is a mistake — knowing when to STOP counting)
//   2. Twinkle Lights  — patterns: which bulb comes next / is missing?
//   3. Build a Snowman — biggest, medium, smallest snowball, then find the
//                        carrot (silly noses get tried on and fall off)
//   4. Jingle Bells    — listen to the bells, then ring them back in order
//   5. Santa's Sleigh  — numbers: deliver the present to house number 4
//                        (at 3+ stars: up to 9, or count the dots on the tag)
//
// Every round is built synchronously inside xmasRound(), so a replayed
// mistake rebuilds the identical round. The session's decorations are
// cosmetic and live in xmasSession until goHome() calls xmasEndSession().

/** Scene size (SVG viewBox units). */
const XM_W = 480;
const XM_H = 300;

/** Level index → activity. */
const XM_LEVEL_KINDS = ['trim', 'lights', 'snowman', 'bells', 'sleigh'];

/** Ornament colors. Portuguese is feminine ("bolinha vermelha"). */
const XM_BAUBLES = [
  { name: 'red', pt: 'vermelha', ptPl: 'vermelhas', hex: '#e63946' },
  { name: 'yellow', pt: 'amarela', ptPl: 'amarelas', hex: '#ffc93c' },
  { name: 'blue', pt: 'azul', ptPl: 'azuis', hex: '#3a86ff' },
  { name: 'purple', pt: 'roxa', ptPl: 'roxas', hex: '#9b5de5' },
  { name: 'pink', pt: 'rosa', ptPl: 'rosa', hex: '#ff70a6' },
  { name: 'orange', pt: 'laranja', ptPl: 'laranja', hex: '#ff8c1a' },
];

/** Light bulb colors ("luzinha" is feminine too). */
const XM_BULBS = [
  { name: 'red', pt: 'vermelha', hex: '#ff4d4d' },
  { name: 'yellow', pt: 'amarela', hex: '#ffd23f' },
  { name: 'blue', pt: 'azul', hex: '#4dabff' },
  { name: 'green', pt: 'verde', hex: '#4dff88' },
  { name: 'pink', pt: 'rosa', hex: '#ff7ad9' },
];

/** The bells and their notes (C E G A — any order sounds pretty). */
const XM_BELLS = [
  { name: 'red', pt: 'vermelho', hex: '#e63946', freq: 523.25 },
  { name: 'gold', pt: 'dourado', hex: '#ffc93c', freq: 659.25 },
  { name: 'green', pt: 'verde', hex: '#43aa8b', freq: 783.99 },
  { name: 'blue', pt: 'azul', hex: '#4dabff', freq: 880 },
];

/** Silly things that are NOT a carrot nose. */
const XM_SILLY = [
  { emoji: '🍌', en: 'a banana', pt: 'uma banana' },
  { emoji: '🧦', en: 'a sock', pt: 'uma meia' },
  { emoji: '🐟', en: 'a fish', pt: 'um peixe' },
  { emoji: '👟', en: 'a shoe', pt: 'um tênis' },
  { emoji: '🧁', en: 'a cupcake', pt: 'um bolinho' },
  { emoji: '🥄', en: 'a spoon', pt: 'uma colher' },
  { emoji: '🍕', en: 'a pizza', pt: 'uma pizza' },
];

// Notes for the tunes (public domain carols)
const XM_G4 = 392, XM_A4 = 440, XM_B4 = 493.88;
const XM_C5 = 523.25, XM_D5 = 587.33, XM_E5 = 659.25, XM_G5 = 783.99, XM_A5 = 880;

/** "Jingle bells, jingle bells, jingle all the way!" */
const XM_JINGLE = [
  [XM_E5, 1], [XM_E5, 1], [XM_E5, 2], [XM_E5, 1], [XM_E5, 1], [XM_E5, 2],
  [XM_E5, 1], [XM_G5, 1], [XM_C5, 1.5], [XM_D5, 0.5], [XM_E5, 4],
];

/** "Jingle bells, jingle bells" — the short reward. */
const XM_JINGLE_SHORT = XM_JINGLE.slice(0, 6);

/** "We wish you a merry Christmas" — plays as a session starts. */
const XM_WISH = [
  [XM_G4, 1], [XM_C5, 1], [XM_C5, 0.5], [XM_D5, 0.5], [XM_C5, 0.5], [XM_B4, 0.5], [XM_A4, 1], [XM_A4, 2],
];

/** Rising notes for each ornament hung on the tree. */
const XM_PLACE_NOTES = [XM_C5, XM_D5, XM_E5, XM_G5, XM_A5, 1046.5];

/** The light-string "chase": one rising note per bulb. */
const XM_ARP = [XM_C5, XM_D5, XM_E5, XM_G5, XM_A5, 1046.5, 1174.66, 1318.51];

// ── The tree ───────────────────────────────────────────────────────
// Drawn around its own origin (trunk bottom center, y up is negative) and
// placed per level with translate + scale.

/** Tiers, bottom first (so each upper tier overlaps the one below). */
const XM_TIERS = [
  { apex: -130, base: -25, hw: 92 },
  { apex: -175, base: -90, hw: 66 },
  { apex: -210, base: -145, hw: 42 },
];

/** Where ornaments (and the little bells) hang, in tree coordinates. */
const XM_HOOKS = [
  [0, -180], [-18, -155], [18, -155], [-24, -126], [0, -126], [24, -126],
  [-42, -100], [-14, -100], [14, -100], [42, -100],
  [-45, -62], [-15, -62], [15, -62], [45, -62],
  [-64, -36], [-32, -36], [0, -36], [32, -36], [64, -36],
];

/** Fill order for the hooks, so the first ones spread around the tree. */
const XM_HOOK_ORDER = [11, 8, 3, 17, 14, 5, 9, 1, 16, 12, 6, 0, 18, 10, 4, 15, 2, 13, 7];

/** Light strings draped across the tree, top to bottom (quadratic curves). */
const XM_GARLANDS = [
  { a: [-25, -170], c: [3, -150], b: [31, -160] },
  { a: [-36, -128], c: [-5, -116], b: [27, -140] },
  { a: [-47, -114], c: [8, -84], b: [58, -100] },
  { a: [-61, -60], c: [-8, -46], b: [49, -74] },
  { a: [-78, -40], c: [8, -14], b: [86, -30] },
];

/** Snowman spots (x) along the front of the scene, and their snowballs. */
const XM_SNOW_X = [64, 152, 240, 328, 416];
const XM_SNOW_BALLS = [{ cy: 259, r: 27 }, { cy: 221, r: 20 }, { cy: 193, r: 14 }];

/** Santa's Sleigh houses: centers along the street, bottoms at y = XM_HOUSE_Y. */
const XM_HOUSE_X = [60, 180, 300, 420];
const XM_HOUSE_Y = 270;
const XM_HOUSE_LOOK = [
  { wall: '#f4a261', roof: '#9d2a2a' },
  { wall: '#8ecae6', roof: '#2a4d9d' },
  { wall: '#ffafcc', roof: '#7b2d8b' },
  { wall: '#b5e48c', roof: '#2d6a4f' },
];

// ── Session & round state ──────────────────────────────────────────

/**
 * What the child has made this session (cosmetic; reset by goHome).
 * @type {{rounds: number, song: boolean, baubles: Array<{spot: number, hex: string}>,
 *   garlands: string[][], bells: string[], snowmen: Array<{spot: number, hat: string, scarf: string}>,
 *   houses: number[]}|null}
 */
let xmasSession = null;

/** State for the current round (see xmasRound). @type {object|null} */
let xmasState = null;

function xmNewSession() {
  return { rounds: 0, song: false, baubles: [], garlands: [], bells: [], snowmen: [], houses: [0, 0, 0, 0] };
}

/** setTimeout that only fires if its round is still the current one. */
function xmLater(st, ms, fn) {
  st.timers.push(setTimeout(() => { if (xmasState === st) fn(); }, ms));
}

/** Stops the current round: cancels its timers and any piece in flight. */
function xmStop() {
  if (xmasState) xmasState.timers.forEach(clearTimeout);
  xmasState = null;
  document.querySelectorAll('.xm-fly').forEach(el => el.remove());
}

/** Ends the session (called from goHome). */
function xmasEndSession() {
  xmStop();
  xmasSession = null;
}

/** Fills each %s in a template with the next part. */
function xmFill(tmpl, parts) {
  let i = 0;
  return tmpl.replace(/%s/g, () => (parts[i++] ?? ''));
}

/** A random pick (uses Math.random, so it's seeded during round setup). */
function xmAny(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// ── Drawing: scenery ───────────────────────────────────────────────

/** Five-point star path centered on 0,0. */
function xmStarPath(r, ri) {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? ri : r;
    d += (i ? 'L' : 'M') + (Math.cos(a) * rr).toFixed(1) + ' ' + (Math.sin(a) * rr).toFixed(1);
  }
  return d + 'Z';
}

/** A little background cottage with glowing windows and chimney smoke. */
function xmMiniHouse(x, y, s, wall, roof) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <g class="xm-smoke"><circle cx="17" cy="-72" r="4" fill="#e6edf7" opacity=".55"/><circle cx="21" cy="-83" r="5.5" fill="#e6edf7" opacity=".4"/><circle cx="26" cy="-96" r="7" fill="#e6edf7" opacity=".25"/></g>
    <rect x="12" y="-62" width="10" height="22" fill="#7a5a4a"/><rect x="10" y="-65" width="14" height="5" rx="2" fill="#fff"/>
    <rect x="-26" y="-40" width="52" height="40" fill="${wall}"/>
    <path d="M-32 -38 L0 -64 L32 -38 Z" fill="${roof}"/>
    <path d="M-34 -36 L0 -67 L34 -36 L28 -34 L0 -58 L-28 -34 Z" fill="#fff"/>
    <circle cx="-11" cy="-23" r="11" fill="url(#xmWinGlow)"/><circle cx="11" cy="-23" r="11" fill="url(#xmWinGlow)"/>
    <rect x="-17" y="-28" width="11" height="10" rx="1" fill="#ffd36b"/><rect x="6" y="-28" width="11" height="10" rx="1" fill="#ffd36b"/>
    <rect x="-5" y="-17" width="10" height="17" rx="1" fill="#5a3a2a"/>
  </g>`;
}

/** A small snowy pine for the hills. */
function xmPine(x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-2.5" y="-4" width="5" height="6" fill="#5a3a2a"/>
    <path d="M0 -44 L13 -20 L6 -20 L17 -3 L-17 -3 L-6 -20 L-13 -20 Z" fill="#245a48"/>
    <path d="M0 -44 L6.5 -32 L2 -33.5 L0 -30 L-2 -33.5 L-6.5 -32 Z M-13 -20 L-6 -20 L-8 -18 Z M13 -20 L6 -20 L8 -18 Z" fill="#fff"/>
  </g>`;
}

const xmBackdropCache = {};

/**
 * The night sky, moon, hills, distant village and snowy ground. Built from a
 * fixed seed, so the scenery doesn't jump around between rounds.
 * @param {boolean} village - Draw the little cottages on the far hill
 */
function xmBackdropSVG(village) {
  const key = village ? 'v' : 'n';
  if (xmBackdropCache[key]) return xmBackdropCache[key];
  const rnd = mulberry32(1225);
  let s = `<defs>
    <linearGradient id="xmSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1736"/><stop offset="0.55" stop-color="#1c3570"/><stop offset="1" stop-color="#4b6ea6"/></linearGradient>
    <radialGradient id="xmMoonGlow"><stop offset="0" stop-color="#fff6c8" stop-opacity="0.55"/><stop offset="1" stop-color="#fff6c8" stop-opacity="0"/></radialGradient>
    <radialGradient id="xmGlow"><stop offset="0" stop-color="#fff6b0" stop-opacity="0.95"/><stop offset="0.4" stop-color="#ffd84a" stop-opacity="0.45"/><stop offset="1" stop-color="#ffd84a" stop-opacity="0"/></radialGradient>
    <radialGradient id="xmWinGlow"><stop offset="0" stop-color="#ffd36b" stop-opacity="0.55"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient>
    <radialGradient id="xmBall" cx="0.36" cy="0.3" r="0.78"><stop offset="0" stop-color="#ffffff"/><stop offset="0.6" stop-color="#f1f6fd"/><stop offset="1" stop-color="#c6d6ee"/></radialGradient>
    <linearGradient id="xmGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f9ff"/><stop offset="1" stop-color="#d3e1f4"/></linearGradient>
  </defs>`;
  s += `<rect width="${XM_W}" height="${XM_H}" fill="url(#xmSky)"/>`;
  for (let i = 0; i < 36; i++) {
    const x = rnd() * XM_W, y = rnd() * 160, r = 0.5 + rnd() * 1.2;
    s += `<circle class="xm-twinkle" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#fff" style="animation-delay:-${(rnd() * 2.4).toFixed(2)}s"/>`;
  }
  // Moon
  s += '<circle cx="418" cy="54" r="58" fill="url(#xmMoonGlow)"/>' +
    '<circle cx="418" cy="54" r="23" fill="#fdf3c4"/>' +
    '<circle cx="410" cy="47" r="4.5" fill="#efe1a6"/><circle cx="426" cy="61" r="3.2" fill="#efe1a6"/><circle cx="424" cy="44" r="2" fill="#efe1a6"/><circle cx="409" cy="62" r="2.2" fill="#efe1a6"/>';
  // Far hill, pines and (optionally) the village, then the near hill and ground
  s += '<path d="M0 214 Q70 188 140 204 T 280 198 T 410 196 T 480 206 L480 300 L0 300 Z" fill="#b9cbe8"/>';
  s += xmPine(122, 208, 0.75) + xmPine(140, 212, 0.6) + xmPine(336, 206, 0.7) + xmPine(354, 210, 0.55) + xmPine(196, 204, 0.5);
  if (village) {
    s += xmMiniHouse(36, 230, 0.46, '#f6bd60', '#9d2a2a') + xmMiniHouse(86, 224, 0.38, '#a8dadc', '#264653') +
      xmMiniHouse(398, 222, 0.4, '#ffafcc', '#6d2e46') + xmMiniHouse(448, 230, 0.46, '#cdb4db', '#2a4d9d');
  }
  s += '<path d="M0 234 Q90 214 190 228 T 360 224 T 480 230 L480 300 L0 300 Z" fill="#dce7f6"/>';
  s += '<path d="M0 250 Q120 238 240 246 T 480 244 L480 300 L0 300 Z" fill="url(#xmGround)"/>';
  for (let i = 0; i < 14; i++) {
    s += `<circle class="xm-twinkle" cx="${(rnd() * XM_W).toFixed(1)}" cy="${(256 + rnd() * 40).toFixed(1)}" r="0.9" fill="#9ec5ff" style="animation-delay:-${(rnd() * 2.4).toFixed(2)}s"/>`;
  }
  return (xmBackdropCache[key] = s);
}

let xmSnowCache = '';

/** Falling snowflakes (HTML over the scene). Heavier during the finale. */
function xmSnowHTML() {
  if (xmSnowCache) return xmSnowCache;
  const rnd = mulberry32(2512);
  let s = '<div class="xm-snow" aria-hidden="true">';
  for (let i = 0; i < 54; i++) {
    s += `<i${i >= 34 ? ' class="more"' : ''} style="--x:${(rnd() * 100).toFixed(1)}%;--s:${(2 + rnd() * 4).toFixed(1)}px;` +
      `--d:${(6 + rnd() * 7).toFixed(1)}s;--dl:-${(rnd() * 13).toFixed(1)}s;--dx:${Math.round(rnd() * 40 - 20)}px"></i>`;
  }
  return (xmSnowCache = s + '</div>');
}

// ── Drawing: the tree and its decorations ─────────────────────────

function xmScallops(tr) {
  return Math.max(3, Math.round(tr.hw / 16));
}

/** A tier: gently curved sides and a scalloped bottom edge. */
function xmTierPath(tr) {
  const { apex, base, hw } = tr, n = xmScallops(tr), mid = (apex + base) / 2;
  let d = `M0 ${apex} Q${(hw * 0.32).toFixed(1)} ${mid} ${hw} ${base}`;
  for (let j = 1; j <= n; j++) {
    const x0 = hw - (2 * hw * (j - 1)) / n, x1 = hw - (2 * hw * j) / n;
    d += ` Q${((x0 + x1) / 2).toFixed(1)} ${base + 10} ${x1.toFixed(1)} ${base}`;
  }
  return d + ` Q${(-hw * 0.32).toFixed(1)} ${mid} 0 ${apex} Z`;
}

/** The star on top. `glow` (0-1) grows with each star earned. */
function xmStarSVG(glow) {
  let rays = '';
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    rays += `<path d="M${(Math.cos(a) * 22).toFixed(1)} ${(Math.sin(a) * 22).toFixed(1)} L${(Math.cos(a) * 36).toFixed(1)} ${(Math.sin(a) * 36).toFixed(1)}"/>`;
  }
  return '<g transform="translate(0 -214)">' +
    `<g class="xm-star-glow" style="opacity:${glow.toFixed(2)}"><circle r="46" fill="url(#xmGlow)"/>` +
    `<g class="xm-rays" stroke="#fff1a8" stroke-width="3" stroke-linecap="round" opacity="0.8">${rays}</g></g>` +
    `<path class="xm-star" d="${xmStarPath(17, 7.5)}" fill="#ffd84a" stroke="#c8961e" stroke-width="2" stroke-linejoin="round"/>` +
    '<path d="M-3 -9 L-1.5 -3.5 L-7 -2.5" fill="none" stroke="#fff6c8" stroke-width="1.6" stroke-linecap="round" opacity=".85"/></g>';
}

/** An ornament centered on 0,0 (its hanger reaches up to y = -13). */
function xmBaubleShape(hex) {
  const d = farmShade(hex, -0.3), l = farmShade(hex, 0.5);
  return '<path d="M-1.6 -10 Q0 -14.5 1.6 -10" fill="none" stroke="#c9a227" stroke-width="1"/>' +
    '<rect x="-2.7" y="-10.2" width="5.4" height="3.6" rx="0.9" fill="#e0b84a" stroke="#9c7a1e" stroke-width="0.6"/>' +
    `<circle r="7.5" fill="${hex}" stroke="${d}" stroke-width="1.1"/>` +
    `<path d="M-7.2 1.6 Q0 5.2 7.2 1.6" fill="none" stroke="${l}" stroke-width="1.3" opacity="0.85"/>` +
    '<ellipse cx="-2.7" cy="-3" rx="2" ry="3" transform="rotate(35 -2.7 -3)" fill="#fff" opacity="0.6"/>';
}

/** An ornament hanging on hook `spot`. */
function xmBaubleOnTree(spot, hex, fresh = false) {
  const [x, y] = XM_HOOKS[spot];
  return `<g transform="translate(${x} ${y})"${fresh ? ' class="xm-new"' : ''}><g class="xm-swing">${xmBaubleShape(hex)}</g></g>`;
}

/** A Christmas light bulb hanging from its socket at 0,0 (bulb center ≈ 0,6). */
function xmBulbShape(hex, glow) {
  return (glow ? `<circle class="xm-bulb-glow" cx="0" cy="6" r="6.5" fill="${hex}"/>` : '') +
    '<rect x="-2" y="-1" width="4" height="3.6" rx="0.8" fill="#2d5a27" stroke="#1b3a17" stroke-width="0.4"/>' +
    `<path d="M0 2.4 C-3.4 2.4 -3 7 -2 8.6 C-1.2 10 1.2 10 2 8.6 C3 7 3.4 2.4 0 2.4 Z" fill="${hex}" stroke="${farmShade(hex, -0.35)}" stroke-width="0.4"/>` +
    '<ellipse cx="-0.9" cy="5" rx="0.6" ry="1.3" fill="#fff" opacity=".75"/>';
}

/** Light string number i on the tree, with its bulb colors. */
function xmGarlandSVG(i, hexes, fresh = false) {
  const g = XM_GARLANDS[i % XM_GARLANDS.length];
  const at = (t) => {
    const u = 1 - t;
    return [u * u * g.a[0] + 2 * u * t * g.c[0] + t * t * g.b[0], u * u * g.a[1] + 2 * u * t * g.c[1] + t * t * g.b[1]];
  };
  let s = `<g class="xm-garland${fresh ? ' xm-new-garland' : ''}"><path d="M${g.a} Q${g.c} ${g.b}" fill="none" stroke="#173d1c" stroke-width="1.2"/>`;
  hexes.forEach((hex, j) => {
    const [x, y] = at((j + 0.5) / hexes.length);
    s += `<g transform="translate(${x.toFixed(1)} ${(y - 1).toFixed(1)})" style="--i:${j}">${xmBulbShape(hex, true)}</g>`;
  });
  return s + '</g>';
}

/** A jingle bell (viewBox 0 0 60 64): loop on top, clapper below the rim. */
function xmBellShape(hex) {
  const d = farmShade(hex, -0.3), l = farmShade(hex, 0.55);
  return `<circle cx="30" cy="7" r="4" fill="none" stroke="${d}" stroke-width="2.5"/>` +
    `<circle cx="30" cy="57" r="5.5" fill="${d}"/>` +
    `<path d="M30 10 C17 10 13 21 13 32 C13 42 9 46 5 50 L55 50 C51 46 47 42 47 32 C47 21 43 10 30 10 Z" fill="${hex}" stroke="${d}" stroke-width="2.2" stroke-linejoin="round"/>` +
    `<rect x="3" y="48" width="54" height="7" rx="3.5" fill="${d}"/>` +
    `<path d="M21 17 C17 23 17 34 17 41" fill="none" stroke="${l}" stroke-width="4" stroke-linecap="round" opacity=".85"/>` +
    '<path d="M30 13 C22 5 17 15 30 14 C43 15 38 5 30 13 Z" fill="#d62828" stroke="#8a1414" stroke-width="1"/>' +
    '<path d="M28 14 L24 22 M32 14 L36 22" stroke="#d62828" stroke-width="2.5" stroke-linecap="round"/>' +
    '<circle cx="30" cy="13.5" r="2.4" fill="#b01e1e"/>';
}

/** Little bell number k hanging on the tree. */
function xmMiniBellOnTree(k, hex, fresh = false) {
  const [x, y] = XM_HOOKS[XM_HOOK_ORDER[k % XM_HOOK_ORDER.length]];
  return `<g transform="translate(${x} ${y - 11}) scale(0.38) translate(-30 -2)"${fresh ? ' class="xm-new"' : ''}><g class="xm-swing">${xmBellShape(hex)}</g></g>`;
}

/** The whole tree, wearing everything made so far this session. */
function xmTreeSVG(pos) {
  const ses = xmasSession;
  let g = `<g class="xm-tree" transform="translate(${pos.x} ${pos.y}) scale(${pos.s})">`;
  g += '<ellipse cx="0" cy="-3" rx="72" ry="10" fill="#f4f8ff"/>';
  g += '<rect x="-13" y="-34" width="26" height="32" rx="3" fill="#7a4a2a" stroke="#4a2c1d" stroke-width="2.5"/>';
  XM_TIERS.forEach((tr, i) => {
    const d = xmTierPath(tr);
    g += `<clipPath id="xm-tc${i}"><path d="${d}"/></clipPath>`;
    g += `<path d="${d}" fill="#27924f" stroke="#0e5229" stroke-width="2.5" stroke-linejoin="round"/>`;
    g += `<g clip-path="url(#xm-tc${i})"><rect x="3" y="${tr.apex}" width="${tr.hw + 10}" height="${tr.base - tr.apex + 14}" fill="#0b4d26" opacity="0.3"/>` +
      `<path d="M${(-tr.hw * 0.6).toFixed(1)} ${tr.base - 6} Q${(-tr.hw * 0.25).toFixed(1)} ${tr.base - 24} ${(-tr.hw * 0.05).toFixed(1)} ${tr.base - 5}" stroke="#56c47c" stroke-width="2.5" fill="none" opacity=".55"/></g>`;
    const n = xmScallops(tr);
    for (let j = 0; j <= n; j++) {
      const x = tr.hw - (2 * tr.hw * j) / n;
      g += `<ellipse cx="${x.toFixed(1)}" cy="${tr.base + 1}" rx="${j === 0 || j === n ? 6.5 : 4.5}" ry="3.4" fill="#fff"/>`;
    }
  });
  g += `<g class="xm-garlands">${ses.garlands.map((h, i) => xmGarlandSVG(i, h)).join('')}</g>`;
  g += `<g class="xm-baubles">${ses.baubles.map(b => xmBaubleOnTree(b.spot, b.hex)).join('')}` +
    `${ses.bells.map((h, k) => xmMiniBellOnTree(k, h)).join('')}</g>`;
  g += xmStarSVG(xmStarGlow());
  return g + '</g>';
}

/** How brightly the tree star glows: brighter with every star earned. */
function xmStarGlow() {
  return Math.min(1, xmasSession.rounds / 4) * 0.85;
}

// ── Drawing: Santa's sleigh ────────────────────────────────────────

/** A galloping reindeer facing right, body centered on x,y. */
function xmReindeerSVG(x, y) {
  return `<g transform="translate(${x} ${y})">
    <g class="xm-leg-b"><path d="M-11 4 L-20 15 M-6 5 L-13 17" stroke="#6b4423" stroke-width="3.2" stroke-linecap="round"/></g>
    <g class="xm-leg-a"><path d="M8 4 L16 15 M12 3 L22 11" stroke="#6b4423" stroke-width="3.2" stroke-linecap="round"/></g>
    <path d="M-16 -3 q-7 -5 -5 3 z" fill="#fff"/>
    <ellipse cx="0" cy="0" rx="17" ry="8" fill="#a0673a" stroke="#5c3a1e" stroke-width="1.8"/>
    <path d="M9 -3 L16 -14 L23 -11 L15 2 Z" fill="#a0673a" stroke="#5c3a1e" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M20 -20 L16 -32 M17.5 -27 L12 -30 M16 -32 L13 -36 M22 -20 L24 -33 M23.5 -28 L29 -31" stroke="#7a5230" stroke-width="2" stroke-linecap="round" fill="none"/>
    <ellipse cx="23" cy="-15" rx="8.5" ry="5.5" fill="#a0673a" stroke="#5c3a1e" stroke-width="1.8" transform="rotate(15 23 -15)"/>
    <path d="M17 -19 l-5 -4" stroke="#5c3a1e" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="30.5" cy="-12" r="2.5" fill="#3b2412"/>
    <circle cx="23.5" cy="-17" r="1.4" fill="#1a1a1a"/>
    <path d="M-7 -7 Q3 -3 12 -8" stroke="#d62828" stroke-width="3" fill="none"/>
    <circle cx="3" cy="-4.5" r="2.4" fill="#ffd84a" stroke="#b8860b" stroke-width=".8"/>
  </g>`;
}

/** Santa waving from his sleigh, pulled by two reindeer (viewBox 0 0 220 90). */
function xmSleighSVG() {
  return `<svg viewBox="0 0 220 90" aria-hidden="true">
    <path d="M60 33 Q100 30 125 36 M60 34 Q140 34 172 31" stroke="#4a2c1d" stroke-width="1.3" fill="none"/>
    ${xmReindeerSVG(122, 46)}${xmReindeerSVG(170, 42)}
    <path d="M13 46 Q6 24 20 17 Q33 12 38 26 L40 46 Z" fill="#7a5230" stroke="#4a2c1d" stroke-width="2"/>
    <rect x="15" y="12" width="11" height="10" rx="1" fill="#3a86ff" stroke="#1d4f9e" stroke-width="1.2"/><path d="M20.5 12 V22" stroke="#ffc93c" stroke-width="2"/>
    <rect x="27" y="7" width="10" height="13" rx="1" fill="#ff70a6" stroke="#b03a6a" stroke-width="1.2"/><path d="M27 13 H37" stroke="#fff" stroke-width="2"/>
    <path d="M38 48 Q36 27 50 25 Q63 25 63 48 Z" fill="#d62828" stroke="#8a1414" stroke-width="2"/>
    <path d="M44 33 L33 21" stroke="#d62828" stroke-width="6" stroke-linecap="round"/><circle cx="32" cy="20" r="3.6" fill="#fff"/>
    <circle cx="51" cy="18" r="7.5" fill="#ffd9b8"/>
    <path d="M43.5 18 Q44 31 51 32.5 Q58 31 58.5 18 Q55 23.5 51 23.5 Q47 23.5 43.5 18 Z" fill="#fff" stroke="#dfe7ef" stroke-width=".8"/>
    <circle cx="48.5" cy="16.5" r="1.1" fill="#2b2b2b"/><circle cx="54" cy="16.5" r="1.1" fill="#2b2b2b"/>
    <circle cx="51.3" cy="19.6" r="1.6" fill="#ff9b9b"/>
    <path d="M43.5 13 Q47 0 58 2.5 Q64 4.5 66 11 L59 13.5 Z" fill="#d62828"/>
    <rect x="42.5" y="11.5" width="17.5" height="4.5" rx="2.2" fill="#fff"/><circle cx="66" cy="12" r="3" fill="#fff"/>
    <path d="M5 46 L72 46 Q82 46 82 55 Q82 65 67 65 L21 65 Q5 65 5 52 Z" fill="#c1121f" stroke="#7a0b13" stroke-width="2.2"/>
    <path d="M9 52 L78 52" stroke="#ffd84a" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M22 65 L22 73 M62 65 L62 73" stroke="#ffd84a" stroke-width="2.4"/>
    <path d="M3 73 L74 73 Q88 73 88 61" stroke="#ffd84a" stroke-width="3.2" fill="none" stroke-linecap="round"/>
  </svg>`;
}

// ── The scene ──────────────────────────────────────────────────────

/** Per-level setup + where the tree stands. */
const XM_KINDS = {
  trim: { setup: xmTrimSetup, mount: xmTrimMount, tree: { x: 240, y: 254, s: 1 }, village: true },
  lights: { setup: xmLightsSetup, mount: xmLightsMount, tree: { x: 240, y: 250, s: 1 }, village: true },
  snowman: { setup: xmSnowSetup, mount: xmSnowMount, tree: { x: 240, y: 226, s: 0.6 }, village: false },
  bells: { setup: xmBellsSetup, mount: xmBellsMount, tree: { x: 240, y: 254, s: 1 }, village: true },
  sleigh: { setup: xmSleighSetup, mount: xmSleighMount, tree: { x: 240, y: 222, s: 0.5 }, village: false, big: true },
};

function xmSceneHTML(st, kind) {
  return `<div class="xm-frame${kind.big ? ' xm-big' : ''}" id="xm-frame"><div class="xm-scene">` +
    `<svg viewBox="0 0 ${XM_W} ${XM_H}" aria-hidden="true">` +
    xmBackdropSVG(kind.village) + xmTreeSVG(st.treePos) + st.front +
    '</svg>' + xmSnowHTML() +
    '<div class="xm-tally" id="xm-tally"></div>' +
    `<div class="xm-sleigh" id="xm-sleigh">${xmSleighSVG()}</div>` +
    '</div></div>';
}

/** Scene coordinates → screen pixels (k = pixels per scene unit). */
function xmScreen(st, x, y) {
  const r = st.svg.getBoundingClientRect();
  const k = r.width / XM_W;
  return { x: r.left + x * k, y: r.top + y * k, k };
}

/**
 * Flies a copy of srcEl from the tray so its center lands on scene point
 * (sx, sy) at sceneW scene units wide, then calls done.
 */
function xmFlyTo(st, srcEl, sx, sy, sceneW, done, ms = 480) {
  const r = srcEl.getBoundingClientRect();
  const dest = xmScreen(st, sx, sy);
  const clone = document.createElement('div');
  clone.className = 'xm-fly';
  clone.innerHTML = srcEl.outerHTML;
  Object.assign(clone.style, {
    left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px',
    transitionDuration: ms + 'ms',
  });
  document.body.appendChild(clone);
  const dx = dest.x - (r.left + r.width / 2);
  const dy = dest.y - (r.top + r.height / 2);
  const sc = (sceneW * dest.k) / (r.width || 1);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    clone.style.transform = `translate(${dx}px, ${dy}px) scale(${sc})`;
  }));
  xmLater(st, ms + 30, () => { clone.remove(); done(); });
}

/** A sparkle at (x, y) in scene-box pixels. */
function xmSpark(scene, x, y, cls, dx = 0, dy = 0) {
  const el = document.createElement('span');
  el.className = 'xm-spark ' + cls;
  el.textContent = Math.random() < 0.5 ? '✨' : '⭐';
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  el.style.setProperty('--dx', dx + 'px');
  el.style.setProperty('--dy', dy + 'px');
  scene.appendChild(el);
  setTimeout(() => el.remove(), 1100);
}

/** A burst of sparkles around scene point (sx, sy). */
function xmBurst(st, sx, sy, n = 9) {
  const scene = st.frame.querySelector('.xm-scene');
  const k = scene.clientWidth / XM_W;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.4;
    const dist = (18 + Math.random() * 16) * k;
    xmSpark(scene, sx * k, sy * k, 'xm-pop', Math.cos(a) * dist, Math.sin(a) * dist);
  }
}

// ── Tray, prompt and shared answer flow ────────────────────────────

/** Fills the tray with pictures and wires keys 1-N. */
function xmRenderTray(st, items) {
  choicesEl.className = 'choices xm-tray';
  choicesEl.innerHTML = '';
  activeKeyMap = {};
  items.forEach((it, i) => {
    const btn = document.createElement('button');
    btn.className = 'choice-btn xm-btn';
    if (it.tint) btn.style.setProperty('--bc', it.tint);
    btn.innerHTML = `<span class="xm-item">${it.html}</span>` +
      `<span class="choice-keycap">${keycapHTML(String(i + 1))}</span>`;
    btn.addEventListener('click', () => {
      if (xmasState === st && !st.done && !inputLocked) st.pick(i);
    });
    choicesEl.appendChild(btn);
    activeKeyMap[String(i + 1)] = i;
  });
}

function xmTrayBtn(i) {
  return choicesEl.querySelectorAll('.xm-btn')[i];
}

/** Writes the prompt line and key hint for the current round. */
function xmRenderPrompt() {
  const st = xmasState;
  if (!st) return;
  promptEmoji.textContent = '';
  if (st.finale) {
    promptText.innerHTML = `<span class="farm-prompt-emoji">🎅</span> ${Kids.fill(t('xmMerryText'))}`;
    setKeyHint('🎄 ' + Kids.fill(t('xmMerryText')));
    return;
  }
  const p = st.prompt();
  promptText.innerHTML = `<span class="farm-prompt-emoji">${p.emoji}</span> ${p.html} <button class="farm-say" aria-label="say again">🔊</button>`;
  promptText.querySelector('.farm-say').addEventListener('click', xmSayPrompt);
  setKeyHint(p.hint);
}

/** Speaks the question again (🔊 button / Space). Bells replay their tune. */
function xmSayPrompt() {
  const st = xmasState;
  if (!st || st.done) return;
  if (st.kind === 'bells') {
    if (!st.playing) {
      Audio_.speak(t('xmBellsListen'));
      xmBellsDemo(st, 1200);
    }
    return;
  }
  Audio_.speak(st.prompt().speech);
}

/** Re-labels the round after a language switch, without restarting it. */
function xmasRelabel() {
  const st = xmasState;
  if (!st) return;
  xmRenderPrompt();
  if (!st.done && !st.finale && st.kind !== 'bells') xmSayPrompt();
}

/** Describes the round for the progress log. */
function xmasDescribe() {
  return xmasState.describe();
}

/**
 * A wrong answer: low tone, streak reset (and mistake logged), the button
 * wiggles, and a gentle spoken hint.
 */
function xmWrong(st, btn, msg) {
  Audio_.wrong();
  resetStreak();
  if (btn) {
    btn.classList.add('wrong');
    btn.style.pointerEvents = 'none';
    setTimeout(() => {
      btn.classList.remove('wrong');
      btn.style.pointerEvents = '';
    }, 800);
  }
  if (msg) xmLater(st, 300, () => Audio_.speak(msg));
}

/**
 * The round is won: earn a star and move on — or, on the fifth star, the
 * Christmas finale.
 * @param {object} st
 * @param {{say?: string|false, sayDelay?: number, next?: number, chime?: boolean}} [opts]
 */
function xmWin(st, { say = null, sayDelay = 450, next = 2300, chime = true } = {}) {
  if (xmasState !== st || st.done) return;
  st.done = true;
  inputLocked = true;
  xmasSession.rounds++;
  const glow = st.svg.querySelector('.xm-star-glow');
  if (glow) glow.style.opacity = xmStarGlow().toFixed(2);
  showCelebration();
  if (chime) Audio_.correct();
  if (stars >= MAX_STARS - 1) {
    xmLater(st, 700, () => xmFinale(st));
    return;
  }
  earnStar();
  if (say !== false) {
    const enc = t('encouragements');
    xmLater(st, sayDelay, () => Audio_.speak(say || enc[Math.floor(Math.random() * enc.length)]));
  }
  xmLater(st, next, () => {
    inputLocked = false;
    nextRound();
  });
}

/**
 * The fifth star: the tree's star blazes, every light twinkles, the snow
 * thickens and Santa's sleigh flies across the moon to "Jingle Bells".
 * Then the shared grand finale takes over.
 */
function xmFinale(st) {
  st.finale = true;
  st.frame.classList.add('xm-finale');
  choicesEl.innerHTML = '';
  activeKeyMap = {};
  correctKey = null;
  xmRenderPrompt();

  const sl = st.frame.querySelector('#xm-sleigh');
  const scene = st.frame.querySelector('.xm-scene');
  sl.removeAttribute('style');
  sl.classList.add('show', 'xm-fly-moon');
  const trail = (n) => {
    if (n <= 0) return;
    xmSpark(scene, sl.offsetLeft + sl.offsetWidth * 0.05, sl.offsetTop + sl.offsetHeight * 0.75, 'xm-trail');
    xmLater(st, 110, () => trail(n - 1));
  };
  xmLater(st, 300, () => trail(40));

  Audio_.melody(XM_JINGLE, 0.2, 'bell');
  Audio_.jingle();
  xmLater(st, 1700, () => Audio_.jingle());
  xmLater(st, 900, () => Audio_.speak(Kids.fill(t('xmMerry'))));
  // The last star → the shared grand finale (and home)
  xmLater(st, 4600, () => { if (currentGame === 'xmas') earnStar(); });
}

// ── The round ──────────────────────────────────────────────────────

/**
 * Sets up a Christmas round for the current level. All randomness happens
 * here, synchronously (nextRound() seeds Math.random), so mistake replays
 * rebuild the identical round.
 */
function xmasRound() {
  xmStop();
  if (!xmasSession) xmasSession = xmNewSession();
  const kindName = XM_LEVEL_KINDS[getLevel('xmas')] || 'trim';
  const kind = XM_KINDS[kindName];
  const st = { kind: kindName, hard: stars >= 3, timers: [], done: false, finale: false, treePos: kind.tree, front: '' };
  xmasState = st;
  kind.setup(st);

  extraArea.innerHTML = xmSceneHTML(st, kind);
  st.frame = extraArea.querySelector('#xm-frame');
  st.svg = st.frame.querySelector('.xm-scene > svg');
  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';
  kind.mount(st);
  xmRenderPrompt();

  if (kindName === 'bells') return; // the bells start with their own "listen!"
  if (!xmasSession.song) {
    // First round of the session: a carol, then the question
    xmasSession.song = true;
    const len = Audio_.melody(XM_WISH, 0.27, 'bell');
    xmLater(st, len * 1000 + 300, xmSayPrompt);
  } else {
    xmLater(st, 300, xmSayPrompt);
  }
}

/**
 * Keypress in the Christmas game: Space repeats the question, number keys
 * pick from the tray (or, in Santa's Sleigh, pick the house by its number).
 * @param {string} key
 */
function handleXmasKey(key) {
  const st = xmasState;
  if (!st || st.done) return;
  if (key === ' ') {
    xmSayPrompt();
    return;
  }
  if (st.kind === 'sleigh') {
    st.pickNumber(parseInt(key));
    return;
  }
  const idx = parseInt(key) - 1;
  const btn = xmTrayBtn(idx);
  if (!btn) return;
  btn.classList.add('key-active');
  const keycap = btn.querySelector('.keycap');
  if (keycap) keycap.classList.add('pressed-anim');
  setTimeout(() => {
    btn.classList.remove('key-active');
    if (keycap) keycap.classList.remove('pressed-anim');
  }, 150);
  st.pick(idx);
}

// ============================================
// Level 1 — Trim the Tree (colors + counting)
// ============================================

/** "3 red ornaments" / "3 bolinhas vermelhas", as display HTML and plain text. */
function xmBaublePhrase(n, c) {
  const orn = t('xmOrn')[n === 1 ? 0 : 1];
  const word = lang === 'pt' ? (n === 1 ? c.pt : c.ptPl) : c.name;
  const chip = `<span class="prompt-highlight farm-color-word" style="background:${c.hex}">${word}</span>`;
  const num = `<b class="xm-num">${n}</b>`;
  if (lang === 'pt') return { html: `${num} ${orn} ${chip}`, text: `${n} ${orn} ${word}` };
  return { html: `${num} ${chip} ${orn}`, text: `${n} ${word} ${orn}` };
}

/** "2 red" / "2 vermelhas" (for "We already have 2 red!"). */
function xmColorCountText(n, c) {
  return lang === 'pt' ? `${n} ${n === 1 ? c.pt : c.ptPl}` : `${n} ${c.name}`;
}

function xmTrimSetup(st) {
  const pool = st.hard ? XM_BAUBLES : XM_BAUBLES.slice(0, 4);
  if (st.hard && Math.random() < 0.5) {
    // Two colors at once — and one too many of a color is a mistake
    const [a, b] = shuffle(pool).slice(0, 2);
    const [na, nb] = xmAny([[1, 2], [2, 1], [2, 2]]);
    st.needs = [{ color: a, n: na }, { color: b, n: nb }];
  } else {
    st.needs = [{ color: xmAny(pool), n: st.hard ? 3 + Math.floor(Math.random() * 3) : 2 + Math.floor(Math.random() * 2) }];
  }
  const targets = st.needs.map(x => x.color);
  const others = shuffle(pool.filter(c => !targets.includes(c))).slice(0, (st.hard ? 4 : 3) - targets.length);
  st.tray = shuffle([...targets, ...others]);
  st.left = st.needs.map(x => x.n);
  st.placed = [];

  st.prompt = () => {
    const ph = st.needs.map(x => xmBaublePhrase(x.n, x.color));
    const tmpl = ph.length > 1 ? t('xmHang2') : t('xmHang');
    return {
      emoji: '🎄',
      html: xmFill(tmpl, ph.map(p => p.html)),
      speech: xmFill(tmpl, ph.map(p => p.text)),
      hint: t('xmHintTray').replace('%d', st.tray.length),
    };
  };
  st.describe = () => ({ label: st.prompt().speech, emoji: '🎄' });
  st.pick = (i) => xmTrimPick(st, i);
}

function xmTrimMount(st) {
  xmRenderTray(st, st.tray.map(c => ({ html: `<svg viewBox="-10 -14 20 24" aria-hidden="true">${xmBaubleShape(c.hex)}</svg>` })));
  let html = '';
  st.needs.forEach(x => {
    for (let j = 0; j < x.n; j++) html += `<span class="xm-slot" style="--c:${x.color.hex}"></span>`;
  });
  st.frame.querySelector('#xm-tally').innerHTML = html;
}

/** Hangs an ornament of the picked color — if the tree still needs one. */
function xmTrimPick(st, i) {
  const c = st.tray[i];
  const btn = xmTrayBtn(i);
  const ni = st.needs.findIndex(x => x.color === c);
  if (ni < 0 || st.left[ni] === 0) {
    const msg = ni >= 0
      ? t('xmTooMany').replace('%s', xmColorCountText(st.needs[ni].n, c))
      : t('xmOopsColor').replace('%s', lang === 'pt' ? c.pt : c.name);
    xmWrong(st, btn, msg);
    return;
  }

  st.left[ni]--;
  const got = st.needs[ni].n - st.left[ni];
  const slotIdx = st.needs.slice(0, ni).reduce((a, x) => a + x.n, 0) + got - 1;
  const placedBefore = st.placed.length;
  const spot = XM_HOOK_ORDER[(xmasSession.baubles.length + placedBefore) % XM_HOOK_ORDER.length];
  st.placed.push({ spot, hex: c.hex });
  const finished = st.left.every(x => x === 0);
  inputLocked = true;

  const pos = st.treePos, [hx, hy] = XM_HOOKS[spot];
  xmFlyTo(st, btn.querySelector('svg'), pos.x + hx * pos.s, pos.y + (hy - 2) * pos.s, 20 * pos.s, () => {
    st.svg.querySelector('.xm-baubles').insertAdjacentHTML('beforeend', xmBaubleOnTree(spot, c.hex, true));
    const slot = st.frame.querySelectorAll('.xm-slot')[slotIdx];
    if (slot) slot.classList.add('got');
    Audio_.bell(XM_PLACE_NOTES[Math.min(placedBefore, XM_PLACE_NOTES.length - 1)], 0.9, 0.16);
    // Count aloud: "One! Two!" — or "One red!" when two colors are needed
    Audio_.speak(st.needs.length > 1
      ? `${t('xmNums')[got - 1]} ${lang === 'pt' ? (got === 1 ? c.pt : c.ptPl) : c.name}!`
      : t('xmCount')[got - 1]);
    if (finished) {
      xmasSession.baubles.push(...st.placed);
      xmWin(st, { sayDelay: 1000, next: 2500 });
    } else {
      inputLocked = false;
    }
  });
}

// ============================================
// Level 2 — Twinkle Lights (patterns)
// ============================================

/** Bulbs on the big light string at the front. */
const XM_BIG_N = 8;
const XM_BIG_SCALE = 3.6;
function xmBigX(i) { return 44 + i * 56; }

function xmBigBulb(i, hex) {
  return `<g class="xm-bigbulb" transform="translate(${xmBigX(i)} 244) scale(${XM_BIG_SCALE})" style="--i:${i}">${xmBulbShape(hex, true)}</g>`;
}

/** The empty socket waiting for the right bulb. */
function xmMissingSVG(i) {
  return `<g class="xm-missing" transform="translate(${xmBigX(i)} 244)"><g class="xm-missing-in">` +
    '<rect x="-7.2" y="-3.6" width="14.4" height="13" rx="2.9" fill="#2d5a27" stroke="#1b3a17" stroke-width="1.4"/>' +
    '<circle cx="0" cy="22" r="20" fill="url(#xmGlow)"/>' +
    '<path d="M0 8.6 C-12.2 8.6 -10.8 25 -7.2 31 C-4.3 36 4.3 36 7.2 31 C10.8 25 12.2 8.6 0 8.6 Z" fill="rgba(28,53,112,0.18)" stroke="#1c3570" stroke-width="2.2" stroke-dasharray="4 3"/>' +
    '<text x="0" y="29" text-anchor="middle" font-size="17" font-weight="900" fill="#1c3570">?</text></g></g>';
}

function xmBigStringSVG(st) {
  let wire = `M4 236 Q${(4 + xmBigX(0)) / 2} 250 ${xmBigX(0)} 244`;
  for (let i = 1; i < XM_BIG_N; i++) wire += ` Q${(xmBigX(i - 1) + xmBigX(i)) / 2} 258 ${xmBigX(i)} 244`;
  wire += ` Q${(xmBigX(XM_BIG_N - 1) + 476) / 2} 250 476 236`;
  let s = `<g class="xm-string"><path d="${wire}" fill="none" stroke="#173d1c" stroke-width="2.6" stroke-linecap="round"/>`;
  st.seq.forEach((c, i) => { s += i === st.miss ? xmMissingSVG(i) : xmBigBulb(i, c.hex); });
  return s + '</g>';
}

function xmLightsSetup(st) {
  // Easy: AB. At 3+ stars: AB, AAB, ABB or ABC — and the gap can be in the middle.
  const unit = st.hard ? xmAny([[0, 1], [0, 0, 1], [0, 1, 1], [0, 1, 2]]) : [0, 1];
  const cols = shuffle(XM_BULBS).slice(0, Math.max(...unit) + 1);
  st.seq = Array.from({ length: XM_BIG_N }, (_, i) => cols[unit[i % unit.length]]);
  st.miss = st.hard ? 3 + Math.floor(Math.random() * 5) : XM_BIG_N - 1;
  st.opts = shuffle([...cols, ...shuffle(XM_BULBS.filter(c => !cols.includes(c)))].slice(0, 3));
  st.front = xmBigStringSVG(st);

  const name = c => (lang === 'pt' ? c.pt : c.name);
  st.prompt = () => {
    const q = st.miss === XM_BIG_N - 1 ? t('xmLightsNext') : t('xmLightsMissing');
    const said = st.seq.slice(0, Math.min(4, st.miss)).map(name).join(', ');
    return {
      emoji: '💡', html: q,
      speech: `${t('xmLightsLook')} ${said}… ${q}`,
      hint: t('xmHintTray').replace('%d', st.opts.length),
    };
  };
  st.describe = () => ({ label: st.seq.slice(0, 4).map(name).join(', ') + '…', emoji: '💡' });
  st.pick = (i) => xmLightsPick(st, i);
}

function xmLightsMount(st) {
  xmRenderTray(st, st.opts.map(c => ({ html: `<svg viewBox="-5 -2 10 13" aria-hidden="true">${xmBulbShape(c.hex, true)}</svg>` })));
}

function xmLightsPick(st, i) {
  const c = st.opts[i];
  const btn = xmTrayBtn(i);
  if (c !== st.seq[st.miss]) {
    xmWrong(st, btn, t('xmLightsOops'));
    return;
  }
  inputLocked = true;
  // The bulb screws into the socket, then the whole string lights up in a chase
  xmFlyTo(st, btn.querySelector('svg'), xmBigX(st.miss), 244 + 4.5 * XM_BIG_SCALE, 10 * XM_BIG_SCALE, () => {
    const hole = st.svg.querySelector('.xm-missing');
    if (hole) hole.outerHTML = xmBigBulb(st.miss, c.hex);
    const str = st.svg.querySelector('.xm-string');
    str.classList.add('xm-chase');
    Audio_.pop(2600, 0.2);
    XM_ARP.forEach((f, j) => xmLater(st, 120 + j * 95, () => Audio_.bell(f, 0.6, 0.11)));
    // ...then the string goes up onto the tree and stays there, twinkling
    xmLater(st, 1500, () => {
      str.classList.add('xm-lift');
      const hexes = st.seq.map(b => b.hex);
      st.svg.querySelector('.xm-garlands').insertAdjacentHTML('beforeend', xmGarlandSVG(xmasSession.garlands.length, hexes, true));
      xmasSession.garlands.push(hexes);
      xmWin(st, { sayDelay: 300 });
    });
  });
}

// ============================================
// Level 3 — Build a Snowman (sizes + vocabulary)
// ============================================

/** The pieces of a snowman standing at x = cx. */
function xmSnowmanParts(cx, hat, scarf) {
  const ball = b => `<circle cx="${cx}" cy="${b.cy}" r="${b.r}" fill="url(#xmBall)" stroke="#9fb4d3" stroke-width="2"/>`;
  const coal = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2b2b33"/>`;
  const arm = (dir) => `<path d="M${cx + 16 * dir} 216 L${cx + 40 * dir} 198 M${cx + 32 * dir} 204 L${cx + 35 * dir} 194 M${cx + 34 * dir} 203 L${cx + 44 * dir} 200" stroke="#6b4423" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
  const hd = farmShade(hat, -0.35), sd = farmShade(scarf, -0.35);
  return {
    bottom: `<ellipse cx="${cx}" cy="285" rx="31" ry="5" fill="#9fb4d3" opacity=".55"/>` + ball(XM_SNOW_BALLS[0]),
    middle: `<g class="xm-arm-l">${arm(-1)}</g><g class="xm-arm-r" style="transform-origin:${cx + 16}px 216px">${arm(1)}</g>` +
      ball(XM_SNOW_BALLS[1]) + coal(cx, 214, 2.3) + coal(cx, 224, 2.3) + coal(cx, 234, 2.3),
    head: ball(XM_SNOW_BALLS[2]) + coal(cx - 5, 189, 2.1) + coal(cx + 5, 189, 2.1) +
      [[-6, 198], [-3, 200.3], [0, 201], [3, 200.3], [6, 198]].map(([dx, y]) => coal(cx + dx, y, 1.1)).join('') +
      `<ellipse cx="${cx - 9}" cy="196" rx="2.6" ry="1.6" fill="#ffb3c1" opacity=".8"/><ellipse cx="${cx + 9}" cy="196" rx="2.6" ry="1.6" fill="#ffb3c1" opacity=".8"/>`,
    nose: `<path d="M${cx} 192.5 L${cx + 15} 195.5 L${cx} 198 Z" fill="#ff8c1a" stroke="#c25e00" stroke-width="0.8" stroke-linejoin="round"/>`,
    scarf: `<path d="M${cx - 14} 203 Q${cx} 209 ${cx + 14} 203 L${cx + 15} 209 Q${cx} 216 ${cx - 15} 209 Z" fill="${scarf}" stroke="${sd}" stroke-width="1.2"/>` +
      `<path d="M${cx + 5} 208 L${cx + 11} 228 L${cx + 4} 229 L${cx} 210 Z" fill="${scarf}" stroke="${sd}" stroke-width="1.2"/>` +
      `<path d="M${cx + 6} 216 L${cx + 11.5} 215 M${cx + 7.5} 222 L${cx + 12} 221" stroke="#fff" stroke-width="1.6" opacity=".8"/>`,
    hat: `<rect x="${cx - 11}" y="160" width="22" height="20" rx="2" fill="${hat}" stroke="${hd}" stroke-width="1.5"/>` +
      `<rect x="${cx - 11}" y="173" width="22" height="4" fill="#fff" opacity=".85"/>` +
      `<rect x="${cx - 17}" y="178" width="34" height="5" rx="2.5" fill="${hat}" stroke="${hd}" stroke-width="1.5"/>` +
      `<path d="M${cx + 4} 175 q-5 -4 -8 0 q4 2 8 0 z M${cx + 4} 175 q2 -5 7 -3 q-2 4 -7 3 z" fill="#2d8a4e"/><circle cx="${cx + 4}" cy="175" r="1.8" fill="#d62828"/>`,
  };
}

/** A finished snowman, all dressed up. */
function xmSnowmanSVG(s) {
  const p = xmSnowmanParts(XM_SNOW_X[s.spot], s.hat, s.scarf);
  return `<g class="xm-snowman">${p.bottom}${p.middle}${p.head}${p.nose}${p.scarf}${p.hat}</g>`;
}

/** A snowball for the tray (viewBox 0 0 100 100), resting on the bottom. */
function xmSnowballTraySVG(ratio) {
  const r = 46 * ratio;
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="97" rx="${(r * 0.85).toFixed(1)}" ry="3" fill="rgba(0,0,0,0.25)"/>` +
    `<circle cx="50" cy="${(96 - r).toFixed(1)}" r="${r.toFixed(1)}" fill="url(#xmBall)" stroke="#9fb4d3" stroke-width="2.5"/></svg>`;
}

function xmSnowSetup(st) {
  // Closer sizes at 3+ stars (harder to tell apart)
  st.ratios = st.hard ? [1, 0.8, 0.62] : [1, 0.7, 0.46];
  st.trays = [0, 1, 2].map(() => shuffle([0, 1, 2]));
  st.noseOpts = shuffle(['carrot', ...shuffle(XM_SILLY).slice(0, st.hard ? 3 : 2)]);
  const cols = shuffle(XM_BAUBLES);
  st.hat = cols[0];
  st.scarf = cols[1];
  st.step = 0;
  st.spot = xmasSession.snowmen.length % XM_SNOW_X.length;
  st.front = xmasSession.snowmen.map(xmSnowmanSVG).join('') + '<g class="xm-snowman" id="xm-sm-cur"></g>';

  st.prompt = () => ({
    emoji: '⛄', html: t('xmSnowSteps')[st.step], speech: t('xmSnowSteps')[st.step],
    hint: t('xmHintTray').replace('%d', st.step < 3 ? 3 : st.noseOpts.length),
  });
  st.describe = () => ({ label: t('xmSnowSteps')[st.step], emoji: '⛄' });
  st.pick = (i) => xmSnowPick(st, i);
}

function xmSnowMount(st) {
  xmSnowTray(st);
}

function xmSnowTray(st) {
  if (st.step < 3) {
    xmRenderTray(st, st.trays[st.step].map(si => ({ html: xmSnowballTraySVG(st.ratios[si]) })));
  } else {
    xmRenderTray(st, st.noseOpts.map(o => ({ html: `<span class="xm-emoji">${o === 'carrot' ? '🥕' : o.emoji}</span>` })));
  }
}

function xmSnowPick(st, i) {
  const btn = xmTrayBtn(i);
  const cx = XM_SNOW_X[st.spot];
  const cur = st.svg.querySelector('#xm-sm-cur');
  const parts = xmSnowmanParts(cx, st.hat.hex, st.scarf.hex);

  if (st.step < 3) {
    const si = st.trays[st.step][i];
    if (si !== st.step) {
      // Bigger index = smaller snowball
      xmWrong(st, btn, si > st.step ? t('xmTooSmall') : t('xmTooBig'));
      return;
    }
    inputLocked = true;
    const ball = XM_SNOW_BALLS[st.step];
    const R = 46 * st.ratios[si];        // tray ball radius (tray svg units)
    const sceneW = (100 * ball.r) / R;   // tray svg width that makes the radii match
    const svg = btn.querySelector('svg');
    svg.style.visibility = 'hidden';
    // The svg's center sits (46 - R) units above the ball's center
    xmFlyTo(st, svg, cx, ball.cy - ((46 - R) * sceneW) / 100, sceneW, () => {
      const html = [parts.bottom, parts.middle, parts.head][st.step];
      cur.insertAdjacentHTML('beforeend', `<g class="xm-part-in">${html}</g>`);
      Audio_.pop(500, 0.35);
      Audio_.bell(XM_PLACE_NOTES[st.step], 0.8, 0.14);
      st.step++;
      xmSnowTray(st);
      xmRenderPrompt();
      xmLater(st, 450, xmSayPrompt);
      inputLocked = false;
    });
    return;
  }

  const o = st.noseOpts[i];
  if (o !== 'carrot') {
    // Try the silly thing on for a moment... then it falls off
    cur.insertAdjacentHTML('beforeend', `<text class="xm-silly" x="${cx + 10}" y="203" font-size="21" text-anchor="middle">${o.emoji}</text>`);
    const silly = cur.lastElementChild;
    setTimeout(() => silly.remove(), 1700);
    xmWrong(st, btn, t('xmSilly').replace('%s', lang === 'pt' ? o.pt : o.en));
    return;
  }
  inputLocked = true;
  xmFlyTo(st, btn.querySelector('.xm-emoji'), cx + 8, 195, 16, () => {
    cur.insertAdjacentHTML('beforeend', `<g class="xm-pop-in">${parts.nose}</g>`);
    Audio_.pop(900, 0.25);
    xmLater(st, 350, () => {
      // All done: hat and scarf pop on, and he waves hello
      cur.insertAdjacentHTML('beforeend', `<g class="xm-pop-in">${parts.scarf}${parts.hat}</g>`);
      const armR = cur.querySelector('.xm-arm-r');
      if (armR) armR.classList.add('xm-wave');
      xmBurst(st, cx, 175);
      Audio_.melody(XM_JINGLE_SHORT, 0.16, 'bell');
      xmasSession.snowmen.push({ spot: st.spot, hat: st.hat.hex, scarf: st.scarf.hex });
      xmWin(st, { say: t('xmSnowHello'), sayDelay: 600, next: 2800, chime: false });
    });
  });
}

// ============================================
// Level 4 — Jingle Bells (listen, then ring them back)
// ============================================

function xmBellsSetup(st) {
  const n = st.hard ? 4 : 3, len = st.hard ? 3 : 2;
  st.bells = XM_BELLS.slice(0, n);
  st.seq = [];
  for (let i = 0; i < len; i++) {
    let b;
    do { b = Math.floor(Math.random() * n); } while (!st.hard && i > 0 && b === st.seq[i - 1]);
    st.seq.push(b);
  }
  st.pos = 0;
  st.playing = false;
  st.listening = true;

  st.prompt = () => ({
    emoji: '🔔',
    html: st.listening ? t('xmBellsListen') : t('xmBellsYour'),
    speech: st.listening ? t('xmBellsListen') : t('xmBellsYour'),
    hint: st.listening ? t('xmHintListen') : t('xmHintBells').replace('%d', st.bells.length),
  });
  st.describe = () => ({ label: st.seq.map(b => (lang === 'pt' ? st.bells[b].pt : st.bells[b].name)).join(' → '), emoji: '🔔' });
  st.pick = (i) => xmBellsPick(st, i);
}

function xmBellsMount(st) {
  xmRenderTray(st, st.bells.map(b => ({ html: `<svg class="xm-bell-svg" viewBox="0 0 60 64" aria-hidden="true">${xmBellShape(b.hex)}</svg>`, tint: b.hex })));
  st.frame.querySelector('#xm-tally').innerHTML = st.seq.map(() => '<span class="xm-dot"></span>').join('');
  xmLater(st, 300, () => Audio_.speak(t('xmBellsListen')));
  xmBellsDemo(st, 1500);
}

/** Rings bell b: it swings and glows (and sounds, unless a tune is playing). */
function xmRing(st, b, sound = true) {
  if (sound) Audio_.bell(st.bells[b].freq, 1.3, 0.22);
  const btn = xmTrayBtn(b);
  if (!btn) return;
  btn.classList.remove('xm-ring');
  void btn.offsetWidth;
  btn.classList.add('xm-ring');
  xmLater(st, 700, () => btn.classList.remove('xm-ring'));
}

/** Plays the bells' tune; the child's turn starts when it ends. */
function xmBellsDemo(st, lead = 300) {
  st.playing = true;
  st.listening = true;
  st.pos = 0;
  inputLocked = true;
  st.frame.querySelectorAll('.xm-dot').forEach(d => d.classList.remove('got'));
  xmRenderPrompt();
  st.seq.forEach((b, i) => xmLater(st, lead + i * 800, () => xmRing(st, b)));
  xmLater(st, lead + st.seq.length * 800 + 100, () => {
    st.playing = false;
    st.listening = false;
    inputLocked = false;
    xmRenderPrompt();
    Audio_.speak(t('xmBellsYour'));
  });
}

function xmBellsPick(st, i) {
  if (st.playing) return;
  xmRing(st, i);
  if (i !== st.seq[st.pos]) {
    st.pos = 0;
    st.playing = true;
    inputLocked = true;
    xmWrong(st, xmTrayBtn(i), t('xmBellsOops'));
    xmLater(st, 900, () => xmBellsDemo(st, 1100));
    return;
  }
  const dot = st.frame.querySelectorAll('.xm-dot')[st.pos];
  if (dot) {
    dot.style.setProperty('--c', st.bells[i].hex);
    dot.classList.add('got');
  }
  st.pos++;
  if (st.pos < st.seq.length) return;

  // The whole tune! The bells play "Jingle bells, jingle bells" and a little
  // bell goes up on the tree.
  inputLocked = true;
  xmLater(st, 650, () => {
    Audio_.melody(XM_JINGLE_SHORT, 0.17, 'bell');
    let at = 0;
    XM_JINGLE_SHORT.forEach(([f, beats]) => {
      const bi = st.bells.findIndex(b => Math.abs(b.freq - f) < 1);
      xmLater(st, at * 170, () => xmRing(st, bi >= 0 ? bi : 0, false));
      at += beats;
    });
    const hex = st.bells[st.seq[st.seq.length - 1]].hex;
    st.svg.querySelector('.xm-baubles').insertAdjacentHTML('beforeend', xmMiniBellOnTree(xmasSession.bells.length, hex, true));
    xmasSession.bells.push(hex);
    xmWin(st, { sayDelay: 1500, next: 3000, chime: false });
  });
}

// ============================================
// Level 5 — Santa's Sleigh (numbers)
// ============================================

/** Little presents piled by the door, one per delivery. */
function xmGiftsSVG(n) {
  const at = [[13, -8], [22, -8], [-21, -8], [-30, -8], [17.5, -15]];
  const cols = ['#e63946', '#3a86ff', '#ffc93c', '#9b5de5', '#2a9d8f'];
  let s = '';
  for (let j = 0; j < Math.min(n, at.length); j++) {
    const [x, y] = at[j], c = cols[j];
    s += `<g class="xm-gift"><rect x="${x}" y="${y}" width="8" height="7" rx="1" fill="${c}" stroke="${farmShade(c, -0.35)}" stroke-width=".8"/>` +
      `<path d="M${x + 4} ${y} V${y + 7} M${x} ${y + 3.5} H${x + 8}" stroke="#fff" stroke-width="1.3"/></g>`;
  }
  return s;
}

/** A house on Santa's street, with its number on a big round sign. */
function xmHouseSVG(i, num, deliveries) {
  const { wall, roof } = XM_HOUSE_LOOK[i];
  const ol = 'stroke="#4a2c1d" stroke-width="2.5" stroke-linejoin="round"';
  return `<g class="xm-house${deliveries ? ' lit' : ''}" data-idx="${i}" transform="translate(${XM_HOUSE_X[i]} ${XM_HOUSE_Y})">
    <g class="xm-house-body">
      <rect x="18" y="-100" width="13" height="32" fill="#8d5a3b" ${ol}/>
      <rect x="15.5" y="-104" width="18" height="6.5" rx="3" fill="#fff"/>
      <rect x="-40" y="-60" width="80" height="60" fill="${wall}" ${ol}/>
      <path d="M-50 -56 L0 -98 L50 -56 Z" fill="${roof}" ${ol}/>
      <path d="M-53 -54 L0 -101 L53 -54 L47 -51 Q43 -47 40 -52 L0 -90 L-38 -53 Q-42 -46 -46 -51 Z" fill="#fff"/>
      <circle class="xm-win-glow" cx="-25" cy="-39" r="16" fill="url(#xmWinGlow)"/><circle class="xm-win-glow" cx="25" cy="-39" r="16" fill="url(#xmWinGlow)"/>
      <rect class="xm-win" x="-33" y="-46" width="16" height="14" rx="2" stroke="#4a2c1d" stroke-width="2"/>
      <rect class="xm-win" x="17" y="-46" width="16" height="14" rx="2" stroke="#4a2c1d" stroke-width="2"/>
      <path d="M-25 -46 V-32 M-33 -39 H-17 M25 -46 V-32 M17 -39 H33" stroke="#4a2c1d" stroke-width="1.5"/>
      <path d="M-11 0 V-22 Q-11 -32 0 -32 Q11 -32 11 -22 V0 Z" fill="#7a4a2a" ${ol}/>
      <circle cx="6" cy="-14" r="1.6" fill="#ffd84a"/>
      <g class="xm-wreath"><circle cx="0" cy="-21" r="6.5" fill="none" stroke="#2d8a4e" stroke-width="4"/>
        <circle cx="-4" cy="-24" r="1.2" fill="#e63946"/><circle cx="4.5" cy="-19" r="1.2" fill="#e63946"/>
        <path d="M0 -15 l-4 4 l4 -1.5 l4 1.5 z" fill="#d62828"/></g>
      <circle cx="0" cy="-73" r="15" fill="#fffdf3" stroke="#4a2c1d" stroke-width="2.5"/>
      <text class="xm-house-num" x="0" y="-65.5" text-anchor="middle" font-size="22" font-weight="900" fill="#2b2b2b">${num}</text>
    </g>
    <g class="xm-gifts">${xmGiftsSVG(deliveries)}</g>
    <rect class="xm-house-hit" x="-52" y="-106" width="104" height="110" fill="transparent"/>
  </g>`;
}

/** The present tag for the prompt: a big numeral, or dots to count. */
function xmTagHTML(st) {
  if (!st.dots) return `<span class="xm-tag">${st.target}</span>`;
  return `<span class="xm-tag xm-dots">${'<i></i>'.repeat(st.target)}</span>`;
}

function xmSleighSetup(st) {
  // Easy: houses 1-5, the tag shows the number. At 3+ stars: up to 9, or
  // (half the time) the tag shows dots to count instead.
  st.dots = st.hard && Math.random() < 0.5;
  const max = !st.hard ? 5 : (st.dots ? 6 : 9);
  st.nums = shuffle(Array.from({ length: max }, (_, i) => i + 1)).slice(0, XM_HOUSE_X.length);
  st.targetIdx = Math.floor(Math.random() * st.nums.length);
  st.target = st.nums[st.targetIdx];
  st.front = st.nums.map((n, i) => xmHouseSVG(i, n, xmasSession.houses[i])).join('');

  st.prompt = () => ({
    emoji: '🎁',
    html: (st.dots ? t('xmSleighDotsQ') : t('xmSleighQ')).replace('%s', xmTagHTML(st)),
    speech: st.dots ? t('xmSleighDotsSpeak') : t('xmSleighSpeak').replace('%s', st.target),
    hint: t('xmHintHouse'),
  });
  st.describe = () => ({
    label: (st.dots ? t('xmSleighDotsQ') : t('xmSleighQ')).replace('%s', st.dots ? '●'.repeat(st.target) : st.target),
    emoji: '🛷',
  });
  st.pickNumber = (n) => {
    const idx = st.nums.indexOf(n);
    if (idx >= 0) xmSleighPick(st, idx);
  };
}

function xmSleighMount(st) {
  activeKeyMap = {};
  st.nums.forEach((n, i) => { activeKeyMap[String(n)] = i; });
  correctKey = String(st.target);
  st.svg.querySelectorAll('.xm-house').forEach(h => {
    h.addEventListener('click', () => {
      if (xmasState === st && !st.done && !inputLocked) xmSleighPick(st, parseInt(h.dataset.idx));
    });
  });
}

function xmSleighPick(st, idx) {
  const h = st.svg.querySelectorAll('.xm-house')[idx];
  if (idx !== st.targetIdx) {
    h.classList.remove('xm-no');
    void h.getBoundingClientRect();
    h.classList.add('xm-no');
    setTimeout(() => h.classList.remove('xm-no'), 600);
    xmWrong(st, null, t('xmSleighOops').replace('%s', st.nums[idx]));
    return;
  }
  inputLocked = true;
  h.classList.add('xm-yes');
  Audio_.correct();
  xmSleighDeliver(st, idx);
}

/** Santa flies over, drops the present down the chimney, and flies away. */
function xmSleighDeliver(st, idx) {
  const sl = st.frame.querySelector('#xm-sleigh');
  const chimX = ((XM_HOUSE_X[idx] + 24.5) / XM_W) * 100; // chimney, % of the scene width
  sl.classList.remove('xm-fly-moon');
  sl.style.transition = 'none';
  sl.style.left = '-30%';
  sl.style.top = '4%';
  sl.classList.add('show');
  void sl.offsetWidth;
  sl.style.transition = 'left 1.5s cubic-bezier(.25,.7,.35,1), top 1.5s ease-out';
  sl.style.left = (chimX - 24 * 0.18) + '%'; // the sack sits ~18% into the sleigh
  sl.style.top = '14%';
  Audio_.jingle();

  xmLater(st, 1550, () => {
    const drop = document.createElement('div');
    drop.className = 'xm-drop';
    drop.textContent = '🎁';
    drop.style.left = chimX + '%';
    drop.style.top = '23%';
    st.frame.querySelector('.xm-scene').appendChild(drop);
    void drop.offsetWidth;
    drop.style.top = ((XM_HOUSE_Y - 100) / XM_H) * 100 + '%';
    xmLater(st, 650, () => {
      drop.remove();
      xmasSession.houses[idx]++;
      const h = st.svg.querySelectorAll('.xm-house')[idx];
      h.classList.add('lit');
      h.querySelector('.xm-gifts').innerHTML = xmGiftsSVG(xmasSession.houses[idx]);
      xmBurst(st, XM_HOUSE_X[idx] + 24.5, XM_HOUSE_Y - 104);
      Audio_.bell(1046.5, 1, 0.18);
      Audio_.speak(t('xmHoHo'));
    });
    xmLater(st, 950, () => {
      sl.style.transition = 'left 1.3s ease-in, top 1.3s ease-in';
      sl.style.left = '115%';
      sl.style.top = '-12%';
      Audio_.jingle();
    });
    xmLater(st, 2100, () => xmWin(st, { say: false, next: 1900, chime: false }));
  });
}
