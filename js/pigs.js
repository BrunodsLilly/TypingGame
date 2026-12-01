// ============================================
// THREE LITTLE PIGS — build a sturdy house, then the wolf huffs and puffs
// ============================================
//
// A little pig builds a house in a sunny meadow while its two friends watch
// from the hill. When the house is ready the Big Bad Wolf strolls in — a
// goofy, rosy-cheeked wolf in a red bandana who just loves to blow — and the
// child helps him: Huff! Puff! Whoosh! A straw house flies away (whee!), a
// stick house tumbles down, and a brick or stone house does not move at all:
// the wolf blows himself dizzy and plops down, all out of puff. Nobody is
// ever in danger: a blown-down house makes the pig giggle ("Let's build a
// stronger one!"), and after the fifth star the pigs invite the wolf in for
// pie.
//
// Levels:
//   1 "Huff and Puff"      — free building: pick straw, sticks or bricks and
//                            tap, tap, tap to build. No wrong answers: the
//                            wolf's test shows what is strong. A star when
//                            the house stays up.
//   2 "Strong or Wobbly?"  — pick something strong for the walls, the roof
//                            and the chimney (bricks or stones, not pudding,
//                            clouds or socks).
//   3 "Bottom to Top"      — build in order: floor, walls, roof, chimney.
//   4 "Patch the Holes"    — the wind gets in through holes: find the shape
//                            that fits each one.
//
// Every round is generated synchronously in pigsRound() (inside the engine's
// seeded Math.random window), so Progress-screen replays rebuild it exactly.
// Wrong picks on levels 2-4 call resetStreak() once each and never buzz.

// ── Strings ──

Object.assign(I18N.en, {
  pigsAskBuild: 'What will you build with?',
  pigsTapBuild: 'Tap, tap, tap! Build the house!',
  pigsHouseOf: 'A house of %s!',
  pigsAskStrong: 'Pick something %1 for %2!',
  pigsStrongWord: 'strong',
  pigsPickStrong: 'Pick something strong!',
  pigsAskFirst: 'What goes first?',
  pigsAskNext: 'What comes next?',
  pigsAskFits: 'Which shape fits the hole?',
  pigsHoles: 'Oh no, holes! The wind will get in!',
  pigsFits: '%s! It fits!',
  pigsThatIs: "That's %s.",
  pigsTryOther: 'Try another one!',
  pigsReady: 'The house is ready!',
  pigsWolfComes: 'Here comes the wolf!',
  pigsHelpWolf: 'Help the wolf huff and puff!',
  pigsLetMeIn: 'Little pig, little pig, let me come in!',
  pigsNoWay: 'Not by the hair of my chinny chin chin!',
  pigsThenHuff: "Then I'll huff, and I'll puff!",
  pigsShortIn: "Little pig, let me in! Or I'll huff, and I'll puff!",
  pigsHuffWords: ['Huff!', 'Puff!', 'Whoosh!'],
  pigsHee: 'Hee hee hee!',
  pigsStronger: "Let's build a stronger house!",
  pigsHooray: 'Hooray!',
  pigsWolfLost: ['Phew! I am all out of puff!', 'Oof! That house is too strong!', 'I huffed, and I puffed, and now I need a nap!'],
  pigsParty: "You can't blow it down! Come and have some pie, Mister Wolf!",
  pigsThanks: 'Yum! Thank you, little pigs!',
  pigsOink: 'Oink oink!',
  pigsHintPick: 'Tap one or press 1-%d · Space = say it again',
  pigsHintBuild: 'Tap anywhere or press any key to build!',
  pigsHintWolf: 'Tap the wolf or press any key: huff, puff, blow!',
  pigsHintWatch: 'Watch what happens!',
});
Object.assign(I18N.pt, {
  pigsAskBuild: 'Com o que vamos construir?',
  pigsTapBuild: 'Toque, toque, toque! Construa a casa!',
  pigsHouseOf: 'Uma casa de %s!',
  pigsAskStrong: 'Escolha algo %1 para %2!',
  pigsStrongWord: 'forte',
  pigsPickStrong: 'Escolha algo forte!',
  pigsAskFirst: 'O que vem primeiro?',
  pigsAskNext: 'O que vem agora?',
  pigsAskFits: 'Qual forma encaixa no buraco?',
  pigsHoles: 'Xi, buracos! O vento vai entrar!',
  pigsFits: '%s! Encaixou!',
  pigsThatIs: 'Isso é %s.',
  pigsTryOther: 'Tente outra!',
  pigsReady: 'A casa está pronta!',
  pigsWolfComes: 'Lá vem o lobo!',
  pigsHelpWolf: 'Ajude o lobo a soprar!',
  pigsLetMeIn: 'Porquinho, porquinho, me deixa entrar!',
  pigsNoWay: 'Não, não, não! Aqui você não vai entrar!',
  pigsThenHuff: 'Então eu vou soprar, e vou bufar!',
  pigsShortIn: 'Porquinho, me deixa entrar! Senão eu vou soprar, e vou bufar!',
  pigsHuffWords: ['Sopra!', 'Bufa!', 'Vuuush!'],
  pigsHee: 'Hi hi hi!',
  pigsStronger: 'Vamos fazer uma casa mais forte!',
  pigsHooray: 'Viva!',
  pigsWolfLost: ['Ufa! Acabou o meu sopro!', 'Puxa! Essa casa é forte demais!', 'Soprei, bufei, e agora preciso de uma soneca!'],
  pigsParty: 'Você não consegue derrubar! Vem comer torta com a gente, seu Lobo!',
  pigsThanks: 'Oba! Obrigado, porquinhos!',
  pigsOink: 'Oinc oinc!',
  pigsHintPick: 'Toque em um ou aperte 1-%d · Espaço = repetir',
  pigsHintBuild: 'Toque em qualquer lugar ou aperte qualquer tecla para construir!',
  pigsHintWolf: 'Toque no lobo ou aperte qualquer tecla: sopra, bufa, vuuush!',
  pigsHintWatch: 'Veja o que acontece!',
});

GAME_LEVELS.pigs = [
  { name: 'Huff and Puff', ptName: 'Sopra, Lobo!', desc: 'Build a house. Will it stay up?', ptDesc: 'Construa uma casa. Será que aguenta?', emoji: '🏠' },
  { name: 'Strong or Wobbly?', ptName: 'Forte ou Molenga?', desc: 'Bricks or pudding? Pick the strong one', ptDesc: 'Tijolo ou pudim? Escolha o forte', emoji: '🧱' },
  { name: 'Bottom to Top', ptName: 'De Baixo pra Cima', desc: 'Floor, walls, roof: what comes next?', ptDesc: 'Chão, paredes, telhado: o que vem agora?', emoji: '🪜' },
  { name: 'Patch the Holes', ptName: 'Tape os Buracos', desc: 'Which shape fits the hole?', ptDesc: 'Qual forma encaixa no buraco?', emoji: '🔷' },
];

// ── Data ──

/**
 * Building materials. `strong` ones survive the wolf. `of`/`ofPt` complete
 * "A house of ___!"; `yes` is what the pig cheers when it stands; `why` is
 * the gentle explanation for a weak one and `fail` what the pig giggles when
 * the wolf blows it over. `fx` is how a weak one misbehaves when tried on a
 * house ('float' away, 'wobble' and slide off, 'melt' into a puddle);
 * `fall` is what the wolf does to a whole house of it. Materials without an
 * `emoji` have a drawn icon (pigsMatIcon).
 * @type {Object<string, object>}
 */
const PIGS_MATERIALS = {
  straw: { en: 'straw', pt: 'palha', of: 'straw', ofPt: 'palha', strong: false, fall: 'away', fx: 'float',
    why: 'Straw is too light!', whyPt: 'A palha é leve demais!',
    fail: 'Whee! The straw blew away!', failPt: 'Uiii! A palha saiu voando!' },
  sticks: { en: 'sticks', pt: 'gravetos', of: 'sticks', ofPt: 'gravetos', strong: false, fall: 'down', fx: 'wobble',
    why: 'Sticks are too wobbly!', whyPt: 'Os gravetos são fracos demais!',
    fail: 'Oopsie! The sticks fell down!', failPt: 'Opa! Os gravetos caíram!' },
  brick: { en: 'bricks', pt: 'tijolos', of: 'bricks', ofPt: 'tijolos', strong: true,
    yes: 'Bricks are strong!', yesPt: 'Tijolo é forte!' },
  stone: { en: 'stones', pt: 'pedras', of: 'stones', ofPt: 'pedra', strong: true,
    yes: 'Stones are strong!', yesPt: 'Pedra é forte!' },
  cloud: { emoji: '☁️', en: 'clouds', pt: 'nuvens', strong: false, fx: 'float',
    why: 'Clouds are too fluffy!', whyPt: 'As nuvens são fofas demais!' },
  feathers: { emoji: '🪶', en: 'feathers', pt: 'penas', strong: false, fx: 'float',
    why: 'Feathers are too light!', whyPt: 'As penas são leves demais!' },
  paper: { emoji: '📄', en: 'paper', pt: 'papel', strong: false, fx: 'float',
    why: 'Paper is too thin!', whyPt: 'O papel é fino demais!' },
  balloons: { emoji: '🎈', en: 'balloons', pt: 'balões', strong: false, fx: 'float',
    why: 'Balloons float away!', whyPt: 'Os balões saem voando!' },
  leaves: { emoji: '🍃', en: 'leaves', pt: 'folhas', strong: false, fx: 'float',
    why: 'Leaves are too light!', whyPt: 'As folhas são leves demais!' },
  pudding: { emoji: '🍮', en: 'pudding', pt: 'pudim', strong: false, fx: 'wobble',
    why: 'Pudding is too wobbly!', whyPt: 'O pudim é mole demais!' },
  noodles: { emoji: '🍝', en: 'noodles', pt: 'macarrão', strong: false, fx: 'wobble',
    why: 'Noodles are too floppy!', whyPt: 'O macarrão é mole demais!' },
  socks: { emoji: '🧦', en: 'socks', pt: 'meias', strong: false, fx: 'wobble',
    why: 'Socks are too soft!', whyPt: 'As meias são moles demais!' },
  bananas: { emoji: '🍌', en: 'bananas', pt: 'bananas', strong: false, fx: 'wobble',
    why: 'Bananas are too squishy!', whyPt: 'As bananas são moles demais!' },
  icecream: { emoji: '🍦', en: 'ice cream', pt: 'sorvete', strong: false, fx: 'melt',
    why: 'Ice cream melts!', whyPt: 'O sorvete derrete!' },
  cake: { emoji: '🍰', en: 'cake', pt: 'bolo', strong: false, fx: 'melt',
    why: 'Cake is too squishy!', whyPt: 'O bolo é fofo demais!' },
};

/** Everything that is not strong (the wrong choices on Strong or Wobbly?). */
const PIGS_WEAK = Object.keys(PIGS_MATERIALS).filter(id => !PIGS_MATERIALS[id].strong);

/**
 * House parts. `the`/`thePt` are used in sentences ("for the walls"), `need`
 * explains why a part cannot go on yet (Bottom to Top).
 * @type {Object<string, object>}
 */
const PIGS_PARTS = {
  floor: { en: 'floor', pt: 'chão', the: 'the floor', thePt: 'o chão' },
  walls: { en: 'walls', pt: 'paredes', the: 'the walls', thePt: 'as paredes',
    need: 'The walls need a floor first!', needPt: 'As paredes precisam do chão primeiro!' },
  roof: { en: 'roof', pt: 'telhado', the: 'the roof', thePt: 'o telhado',
    need: 'The roof needs walls first!', needPt: 'O telhado precisa das paredes primeiro!' },
  chimney: { en: 'chimney', pt: 'chaminé', the: 'the chimney', thePt: 'a chaminé',
    need: 'The chimney goes on top of the roof!', needPt: 'A chaminé fica em cima do telhado!' },
  smoke: { en: 'smoke', pt: 'fumaça', the: 'the smoke', thePt: 'a fumaça',
    need: 'Smoke comes out of the chimney!', needPt: 'A fumaça sai da chaminé!' },
};

/** Build order on Bottom to Top (smoke is only ever a wrong choice; it puffs out by itself at the end). */
const PIGS_CHAIN = ['floor', 'walls', 'roof', 'chimney', 'smoke'];

/** The pieces of a tap-built house (Huff and Puff), in tapping order. */
const PIGS_PIECES = [['walls0'], ['walls1'], ['walls2'], ['roof'], ['door', 'windows'], ['chimney']];

/** Part groups of the house drawing, back to front. */
const PIGS_LAYERS = ['floor', 'chimney', 'walls0', 'walls1', 'walls2', 'door', 'windows', 'holes', 'roof', 'smoke'];

/**
 * Shapes for Patch the Holes. `like` lists look-alikes (offered as wrong
 * choices at 3+ stars).
 * @type {Object<string, {en: string, pt: string, like: string[]}>}
 */
const PIGS_SHAPES = {
  circle: { en: 'a circle', pt: 'um círculo', like: ['oval'] },
  square: { en: 'a square', pt: 'um quadrado', like: ['rectangle', 'diamond'] },
  triangle: { en: 'a triangle', pt: 'um triângulo', like: ['diamond'] },
  star: { en: 'a star', pt: 'uma estrela', like: [] },
  heart: { en: 'a heart', pt: 'um coração', like: [] },
  oval: { en: 'an oval', pt: 'um oval', like: ['circle'] },
  rectangle: { en: 'a rectangle', pt: 'um retângulo', like: ['square'] },
  diamond: { en: 'a diamond', pt: 'um losango', like: ['square', 'triangle'] },
};

/** Clearly different shapes, used before 3 stars. */
const PIGS_EASY_SHAPES = ['circle', 'square', 'triangle', 'star', 'heart'];

/** Where the three holes are in the wall: [cx, cy] in house units. */
const PIGS_SLOTS = [[63, 126], [137, 126], [100, 108]];

/** Hole radius in house units. */
const PIGS_HOLE_R = 16;

/** Bright colors for the patches. */
const PIGS_PLUG_COLORS = ['#f6c343', '#4dc9f6', '#7bd389', '#ff8fab', '#b48cf2', '#ff9f43'];

/** Tile-roof and door colors (picked per round). */
const PIGS_ROOFS = ['#2a9d8f', '#3a7ca5', '#7b5ea7', '#4f9d4a', '#d1603d'];
const PIGS_DOORS = ['#f4a261', '#4dc9f6', '#f6c343', '#b48cf2', '#7bd389'];

/**
 * The three little pigs: body color and a hat drawn into the pig's head group
 * (straw hat, cap, builder's hard hat).
 * @type {Array<{c: string, svg: string}>}
 */
const PIGS_HATS = [
  { c: '#ffb3c6', svg: `<ellipse cx="91" cy="32" rx="26" ry="5.5" fill="#f4d35e" ${FARM_S}/>` +
    `<path d="M77 31 Q78 14 91 14 Q104 14 105 31 Z" fill="#f4d35e" ${FARM_S}/>` +
    '<path d="M77.6 26.5 Q91 30.5 104.4 26.5" fill="none" stroke="#e74c3c" stroke-width="4"/>' },
  { c: '#ffc4b0', svg: `<path d="M75 33 Q76 15 92 15 Q107 15 108 33 Z" fill="#3498db" ${FARM_S}/>` +
    `<path d="M104 28 Q118 28 121 35 L104 35 Z" fill="#2176ae" ${FARM_S}/>` +
    `<circle cx="92" cy="15" r="2.6" fill="#f1c40f" stroke="${FARM_OL}" stroke-width="1.5"/>` },
  { c: '#f7a8c4', svg: `<path d="M74 33 Q75 13 91 13 Q107 13 108 33 Z" fill="#ffd43b" ${FARM_S}/>` +
    `<rect x="70" y="30" width="43" height="6" rx="3" fill="#fab005" ${FARM_S}/>` +
    `<path d="M91 13 V30" stroke="${FARM_OL}" stroke-width="2"/>` },
];

/** Speech rate: slow and clear. */
const PIGS_RATE = 0.8;

/** Voice pitch per speaker: a squeaky pig, a goofy deep wolf, the usual narrator. */
const PIGS_PITCH = { pig: 1.65, wolf: 0.7, tell: 1.15 };

/** The wolf starts huffing by himself if nobody helps for this long (ms). */
const PIGS_AUTO_HUFF_MS = 7000;

// ── State ──

/**
 * State for the current round (one house and one visit from the wolf).
 * phase: 'intro' → 'choose' (level 1: pick a material) → 'build' (level 1:
 * tap to add pieces) or 'pick' (levels 2-4: waiting for a choice) ⇄ 'busy'
 * → 'wolf' (he walks in and talks) → 'huff' (waiting for three puffs) →
 * 'blow' → 'end'.
 * @type {{field: HTMLElement, stage: HTMLElement, house: HTMLElement, pig: HTMLElement, wolf: HTMLElement, tray: HTMLElement, fx: HTMLElement, round: object, level: number, phase: string, step: number, pieces: number, mat: string|null, wallMat: string, huffs: number, lockUntil: number, autoHuff: number|null, trayPhase: string, promptPhase: string, note: (() => string)|null, noteIcon: string, ask: string}|null}
 */
let pigsState = null;

/** Pending timeouts of the current session (cleared on goHome / new round). */
let pigsTimers = [];

/** Session flags: has the wolf already said his whole rhyme, did the jingle play. */
let pigsSession = null;

/** Counts speech bubbles, so a line that ends late never hides a newer one. */
let pigsBubbleSeq = 0;

// ── Helpers ──

/**
 * Runs fn after ms, but only if the same round is still on screen.
 * @param {() => void} fn
 * @param {number} ms
 * @returns {number} Timer id (for pigsCancel)
 */
function pigsLater(fn, ms) {
  const st = pigsState;
  const id = setTimeout(() => {
    pigsTimers = pigsTimers.filter(x => x !== id);
    if (st && pigsState === st) fn();
  }, ms);
  pigsTimers.push(id);
  return id;
}

/** Cancels one pigsLater timer. */
function pigsCancel(id) {
  clearTimeout(id);
  pigsTimers = pigsTimers.filter(x => x !== id);
}

/** Cancels every pending timeout. */
function pigsClearTimers() {
  pigsTimers.forEach(clearTimeout);
  pigsTimers = [];
}

/** True while the speech synthesizer is still talking. */
function pigsTalking() {
  return Audio_.enabled && typeof speechSynthesis !== 'undefined' && speechSynthesis.speaking;
}

/**
 * Speaks in a character's voice.
 * @param {string} text
 * @param {'pig'|'wolf'|'tell'} [who='tell']
 */
function pigsSay(text, who = 'tell') {
  Audio_.speak(text, PIGS_RATE, undefined, PIGS_PITCH[who]);
}

/**
 * Runs fn once the speaker has finished: after at least minMs, then as soon
 * as speech ends, but never later than maxMs.
 */
function pigsAfterSpeech(fn, minMs, maxMs) {
  const start = performance.now();
  const check = () => {
    if (performance.now() - start >= maxMs || !pigsTalking()) fn();
    else pigsLater(check, 120);
  };
  pigsLater(check, minMs);
}

/**
 * Shows (or, with no text, hides) a character's speech bubble.
 * @param {'pig'|'wolf'} who
 * @param {string|null} text
 * @param {boolean} [big=false] - Short shout ("Huff!")
 */
function pigsBubble(who, text, big = false) {
  const st = pigsState;
  if (!st) return;
  const el = st.stage.querySelector('.pigs-bubble.for-' + who);
  if (!text) { el.classList.remove('show'); return; }
  el.dataset.seq = String(++pigsBubbleSeq);
  el.textContent = text;
  el.classList.toggle('big', big);
  el.classList.remove('show');
  void el.offsetWidth;
  el.classList.add('show');
}

/**
 * A character says a line: speech bubble plus voice. `then` runs when the
 * line is over (the bubble stays long enough to be read even with sound off).
 * @param {'pig'|'wolf'} who
 * @param {string} text
 * @param {(() => void)|null} [then]
 * @param {boolean} [keep=false] - Leave the bubble up afterwards
 */
function pigsLine(who, text, then = null, keep = false) {
  pigsBubble(who, text);
  const seq = pigsBubbleSeq;
  pigsSay(text, who);
  pigsAfterSpeech(() => {
    // Leave the bubble alone if a newer line has taken it over
    const el = pigsState.stage.querySelector('.pigs-bubble.for-' + who);
    if (!keep && el.dataset.seq === String(seq)) pigsBubble(who, null);
    if (then) then();
  }, 500 + 32 * text.length, 2600 + 95 * text.length);
}

/** A material's or part's or shape's word in the current language. */
function pigsWord(obj, key = 'en') {
  if (lang !== 'pt') return obj[key];
  const ptKey = key === 'en' ? 'pt' : key + 'Pt';
  return obj[ptKey] !== undefined ? obj[ptKey] : obj[key];
}

/** Capitalizes the first letter. */
function pigsCap(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Ends a session: stops every timer and voice line of this game. */
function pigsEndSession() {
  pigsSession = null;
  if (!pigsState) return;
  pigsClearTimers();
  if (pigsState.field && pigsState.field.isConnected) pigsState.field.remove();
  pigsState = null;
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
}

// ── Sounds (playful, never a buzzer) ──

/** A piece lands: a woody thunk and a note that climbs as the house grows. */
function pigsThunk(n) {
  Audio_.pop(260, 0.5);
  Audio_.tone(330 + n * 44, 0.12, 'triangle', 0.12);
}

/** A soft springy "boing" for a piece that will not stay. */
function pigsBoing() {
  Audio_.tone(392, 0.12, 'sine', 0.14);
  pigsLater(() => Audio_.tone(523, 0.16, 'sine', 0.12), 90);
  pigsLater(() => Audio_.tone(440, 0.2, 'sine', 0.1), 190);
}

/** A slide whistle going up: something flies away. */
function pigsWhee() {
  for (let i = 0; i < 9; i++) pigsLater(() => Audio_.tone(440 + i * 95, 0.09, 'sine', 0.1), i * 55);
}

/** Sticks clattering down like a xylophone. */
function pigsClatter() {
  for (let i = 0; i < 8; i++) {
    pigsLater(() => {
      Audio_.pop(500 + Math.random() * 900, 0.35);
      Audio_.tone(880 - i * 70, 0.08, 'triangle', 0.1);
    }, i * 85 + Math.random() * 40);
  }
}

/** Oink oink. */
function pigsOinkTone() {
  Audio_.tone(196, 0.09, 'sawtooth', 0.07);
  pigsLater(() => Audio_.tone(233, 0.12, 'sawtooth', 0.07), 130);
}

/** A tickly giggle made of tones (high for pigs, lower for the wolf). */
function pigsGiggle(low = false) {
  const base = low ? 0.5 : 1;
  [988, 880, 1047, 880].forEach((f, i) => pigsLater(() => Audio_.tone(f * base, 0.07, 'triangle', 0.1), i * 80));
}

/** A big breath in: two rising notes and a little wind. */
function pigsInhale(n) {
  Audio_.whoosh(0.3, 0.14);
  Audio_.tone(196 + n * 50, 0.14, 'sine', 0.14);
  pigsLater(() => Audio_.tone(262 + n * 60, 0.16, 'sine', 0.14), 110);
}

/** The cuckoo wobble of a dizzy wolf. */
function pigsDizzyTone() {
  for (let i = 0; i < 6; i++) pigsLater(() => Audio_.tone(i % 2 ? 494 : 622, 0.1, 'sine', 0.1), i * 120);
}

/** Tippy-toe footsteps. */
function pigsSteps(n, low = 196) {
  for (let i = 0; i < n; i++) pigsLater(() => Audio_.tone(i % 2 ? low * 1.2 : low, 0.07, 'sine', 0.1), i * 240);
}

// ── Drawing ──

/**
 * A little pig in its hat (the farm's pig drawing; the hat is slipped into
 * the fa-head group so it nods along).
 * @param {number} hatIdx - PIGS_HATS index
 * @returns {string} SVG markup
 */
function pigsPigSVG(hatIdx) {
  const hat = PIGS_HATS[hatIdx];
  const svg = farmPigSVG(hat.c, farmShade(hat.c, -0.2), farmShade(hat.c, 0.5))
    .replace('<svg ', '<svg preserveAspectRatio="xMidYMax meet" ');
  const at = svg.lastIndexOf('</g>');
  return svg.slice(0, at) + hat.svg + svg.slice(at);
}

/**
 * The Big Bad Wolf, in the farm drawings' style and not bad at all: fluffy
 * and gray with rosy cheeks, one goofy tooth and a red bandana. Drawn facing
 * right (CSS flips him to face the house). Hidden extras: cheeks that puff
 * up (.pigs-wpuff), an "O" mouth for blowing (.pigs-wmouth), and swirly eyes
 * and a tongue for when he is dizzy.
 * @returns {string} SVG markup
 */
function pigsWolfSVG() {
  const c = '#a7b1c0', d = '#7b8697', l = '#f3f5f8';
  const swirl = (x, y) => `<circle cx="${x}" cy="${y}" r="5.6" fill="#fff" stroke="${FARM_OL}" stroke-width="1.5"/>` +
    `<path d="M${x} ${y} a1.4 1.4 0 1 1 2.8 0 a2.8 2.8 0 1 1 -5.6 0 a4 4 0 1 1 8 0" fill="none" stroke="${FARM_OL}" stroke-width="1.3" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 130 100" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <g class="fa-tail" style="transform-origin:30px 58px">
      <path d="M32 60 Q12 60 8 40 Q6 26 15 17 Q18 30 25 35 Q30 44 36 50 Z" fill="${c}" ${FARM_S}/>
      <path d="M15 17 Q8 24 8.5 34 Q14 31 19.5 27 Q16 22 15 17 Z" fill="${l}" stroke="${FARM_OL}" stroke-width="1.5" stroke-linejoin="round"/>
    </g>
    ${farmLeg(38, 64, 94, 10, d, 'fa-leg-b')}${farmLeg(72, 64, 94, 10, d, 'fa-leg-a')}
    ${farmLeg(46, 64, 94, 10, c, 'fa-leg-a')}${farmLeg(80, 64, 94, 10, c, 'fa-leg-b')}
    <g class="pigs-wchest">
      <ellipse cx="58" cy="60" rx="32" ry="19" fill="${c}" ${FARM_S}/>
      <ellipse cx="62" cy="69" rx="19" ry="7" fill="${l}"/>
    </g>
    <path d="M68 47 Q78 60 91 61 L83 75 Q76 66 67 56 Z" fill="#e74c3c" ${FARM_S}/>
    <circle cx="76" cy="58" r="1.5" fill="#fff"/><circle cx="82" cy="65" r="1.5" fill="#fff"/><circle cx="72.5" cy="53.5" r="1.3" fill="#fff"/>
    <g class="fa-head" style="transform-origin:86px 58px">
      <path d="M73 30 L70 7 L88 21 Z" fill="${c}" ${FARM_S}/><path d="M75.5 26 L74 14 L83 22 Z" fill="#ffb3c6"/>
      <path d="M93 21 L106 6 L108 29 Z" fill="${c}" ${FARM_S}/><path d="M97 22 L104 13 L105 26 Z" fill="#ffb3c6"/>
      <path d="M73 38 L61 42 L70 47 L62 53 L75 55 Z" fill="${c}" ${FARM_S}/>
      <circle cx="90" cy="40" r="20" fill="${c}" ${FARM_S}/>
      <ellipse cx="108" cy="50" rx="15" ry="9.5" fill="${l}" ${FARM_S}/>
      <ellipse cx="120.5" cy="45" rx="4.8" ry="3.8" fill="#2d1b12"/>
      <g class="pigs-wsmile">
        <path d="M99 55 Q108 62 118 54" fill="none" stroke="${FARM_OL}" stroke-width="2" stroke-linecap="round"/>
        <rect x="104" y="57.6" width="4.6" height="4.6" rx="1.4" fill="#fff" stroke="${FARM_OL}" stroke-width="1.2"/>
      </g>
      <g class="pigs-wtongue"><path d="M107 57 Q106 69 111.5 69 Q116 68 114 56.5 Z" fill="#ff6b8a" stroke="${FARM_OL}" stroke-width="1.5" stroke-linejoin="round"/></g>
      <g class="pigs-wmouth"><ellipse cx="119.5" cy="53" rx="4.2" ry="5" fill="#6b1d2a" stroke="${FARM_OL}" stroke-width="1.5"/></g>
      <g class="pigs-wpuff"><circle cx="98" cy="51" r="9.5" fill="${l}" ${FARM_S}/><ellipse cx="97" cy="53" rx="5" ry="3" fill="#ff8fab" opacity="0.8"/></g>
      ${farmEye(85, 36)}${farmEye(97, 35)}${farmCheek(81, 48)}
      <g class="pigs-wswirl">${swirl(85, 36)}${swirl(97, 35)}</g>
      <path d="M79 27.5 q5 -3.5 9 -0.5 M94 26.5 q5 -3 9 0.5" fill="none" stroke="${FARM_OL}" stroke-width="2.2" stroke-linecap="round"/>
    </g>
  </svg>`;
}

/**
 * The (empty) house: texture patterns plus one group per part, filled in by
 * pigsPlace() as the house is built. viewBox 0 0 200 190, ground at y 182.
 * @param {{roof: string, door: string}} pal - The round's colors
 * @returns {string} SVG markup
 */
function pigsHouseSVG(pal) {
  const roofD = farmShade(pal.roof, -0.3);
  const sticks = '<rect width="44" height="9" fill="#b9814e"/><path d="M0 0 H44" stroke="#6e4423" stroke-width="1.6"/>' +
    '<path d="M6 4.6 h9 M27 5 h7" stroke="#8d5a3b" stroke-width="1.3" stroke-linecap="round"/><circle cx="21" cy="4.6" r="1.3" fill="#8d5a3b"/>';
  return `<svg class="pigs-house-svg" viewBox="0 0 200 190" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <defs>
      <pattern id="pigs-pat-straw" width="14" height="27" y="8" patternUnits="userSpaceOnUse">
        <rect width="14" height="27" fill="#f4d35e"/>
        <path d="M2.5 0 L3.5 27 M7 3 L6.2 24 M11 0 L11.8 27" stroke="#d6a62c" stroke-width="1.3" stroke-linecap="round"/>
      </pattern>
      <pattern id="pigs-pat-sticks" width="44" height="9" y="8" patternUnits="userSpaceOnUse">${sticks}</pattern>
      <pattern id="pigs-pat-sticksroof" width="44" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-52)">${sticks}</pattern>
      <pattern id="pigs-pat-brick" width="24" height="18" y="17" patternUnits="userSpaceOnUse">
        <rect width="24" height="18" fill="#c9553f"/>
        <path d="M0 0 H24 M0 9 H24 M0 0 V9 M12 9 V18" stroke="#f0d6c2" stroke-width="1.6"/>
        <path d="M3 3.5 h5 M15 12.5 h5" stroke="#de7a63" stroke-width="1.4" stroke-linecap="round"/>
      </pattern>
      <pattern id="pigs-pat-stone" width="30" height="27" y="8" patternUnits="userSpaceOnUse">
        <rect width="30" height="27" fill="#8795a3"/>
        <rect x="1" y="1" width="13" height="11.5" rx="4.5" fill="#c5ced8"/><rect x="16" y="1" width="13" height="11.5" rx="4.5" fill="#b3bec9"/>
        <rect x="-6" y="14.5" width="13" height="11.5" rx="4.5" fill="#b3bec9"/><rect x="9" y="14.5" width="13" height="11.5" rx="4.5" fill="#d2d9e1"/><rect x="24" y="14.5" width="13" height="11.5" rx="4.5" fill="#b3bec9"/>
      </pattern>
      <pattern id="pigs-pat-tile" width="16" height="11" patternUnits="userSpaceOnUse">
        <rect width="16" height="11" fill="${pal.roof}"/>
        <path d="M0 0 Q8 13 16 0" fill="none" stroke="${roofD}" stroke-width="1.6"/>
      </pattern>
    </defs>
    ${PIGS_LAYERS.map(p => `<g class="pigs-part" data-part="${p}"></g>`).join('')}
  </svg>`;
}

/** The pattern that fills a roof made of each material. */
const PIGS_ROOF_FILL = { straw: 'straw', sticks: 'sticksroof', brick: 'tile', stone: 'tile' };

/**
 * Markup for one part of the house in a material.
 * @param {string} part - PIGS_LAYERS name
 * @param {string} mat - 'straw' | 'sticks' | 'brick' | 'stone'
 * @param {{roof: string, door: string}} pal
 * @returns {string} SVG markup (house units)
 */
function pigsPartSVG(part, mat, pal) {
  const fill = `url(#pigs-pat-${mat})`;
  switch (part) {
    case 'floor':
      return `<rect x="26" y="170" width="148" height="12" rx="4" fill="#b8b0a4" ${FARM_S}/>` +
        '<path d="M42 176 h14 M72 176 h20 M112 176 h12 M142 176 h16" stroke="#8f877c" stroke-width="1.6" stroke-linecap="round"/>';
    case 'walls0': case 'walls1': case 'walls2': {
      const y = 143 - parseInt(part.slice(5)) * 27;
      return `<rect x="38" y="${y}" width="124" height="27" fill="${fill}" ${FARM_S}/>`;
    }
    case 'roof': {
      let d = 'M20 95 L100 28 L180 95 Z';
      let extra = '';
      if (mat === 'straw') {
        // A shaggy thatched edge
        d = 'M20 95 L100 28 L180 95';
        for (let x = 170, i = 0; x >= 30; x -= 10, i++) d += ` L${x} ${i % 2 ? 94 : 101}`;
        d += ' Z';
      } else if (mat === 'sticks') {
        extra = `<path d="M90 41 L112 14 M110 41 L88 14" stroke="${FARM_OL}" stroke-width="7.5" stroke-linecap="round"/>` +
          '<path d="M90 41 L112 14 M110 41 L88 14" stroke="#b9814e" stroke-width="3.5" stroke-linecap="round"/>';
      }
      return `<path d="${d}" fill="url(#pigs-pat-${PIGS_ROOF_FILL[mat]})" ${FARM_S}/>${extra}`;
    }
    case 'chimney':
      return `<rect x="134" y="38" width="20" height="46" fill="${fill}" ${FARM_S}/>` +
        `<rect x="130" y="32" width="28" height="8" rx="2.5" fill="#8f877c" ${FARM_S}/>`;
    case 'door':
      return `<path d="M88 170 V141 Q88 128 100 128 Q112 128 112 141 V170 Z" fill="${pal.door}" ${FARM_S}/>` +
        `<circle cx="107" cy="152" r="2.2" fill="#fff8e1" stroke="${FARM_OL}" stroke-width="1.2"/>`;
    case 'windows':
      return [62, 138].map(cx =>
        `<rect x="${cx - 11}" y="106" width="22" height="22" rx="4" fill="#bfe9ff" ${FARM_S}/>` +
        `<path d="M${cx} 106 V128 M${cx - 11} 117 H${cx + 11}" stroke="${FARM_OL}" stroke-width="2"/>`).join('');
    case 'smoke':
      return '<circle class="pigs-smoke s1" cx="144" cy="24" r="5.5"/><circle class="pigs-smoke s2" cx="149" cy="14" r="7"/><circle class="pigs-smoke s3" cx="143" cy="4" r="8.5"/>';
  }
  return '';
}

/**
 * An SVG path for a shape centered on (cx, cy) with "radius" r.
 * @param {string} id - PIGS_SHAPES key
 * @returns {string} Path data
 */
function pigsShapePath(id, cx, cy, r) {
  const poly = pts => 'M' + pts.map(([x, y]) => `${(cx + x * r).toFixed(1)} ${(cy + y * r).toFixed(1)}`).join(' L') + ' Z';
  const round = ry => `M${cx - r} ${cy} a${r} ${ry} 0 1 0 ${2 * r} 0 a${r} ${ry} 0 1 0 ${-2 * r} 0 Z`;
  switch (id) {
    case 'circle': return round(r);
    case 'oval': return round(r * 0.6);
    case 'square': return poly([[-0.85, -0.85], [0.85, -0.85], [0.85, 0.85], [-0.85, 0.85]]);
    case 'rectangle': return poly([[-1, -0.56], [1, -0.56], [1, 0.56], [-1, 0.56]]);
    case 'triangle': return poly([[0, -0.95], [1, 0.8], [-1, 0.8]]);
    case 'diamond': return poly([[0, -1], [0.7, 0], [0, 1], [-0.7, 0]]);
    case 'star': {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const a = (-90 + i * 36) * Math.PI / 180, k = i % 2 ? 0.45 : 1.05;
        pts.push([Math.cos(a) * k, Math.sin(a) * k + 0.06]);
      }
      return poly(pts);
    }
    case 'heart':
      return `M${cx} ${cy + 0.92 * r} C${cx - 1.75 * r} ${cy - 0.1 * r} ${cx - 0.75 * r} ${cy - 1.4 * r} ${cx} ${cy - 0.42 * r} ` +
        `C${cx + 0.75 * r} ${cy - 1.4 * r} ${cx + 1.75 * r} ${cy - 0.1 * r} ${cx} ${cy + 0.92 * r} Z`;
  }
  return '';
}

/** Drawn tray icons for the four real building materials (viewBox 0 0 60 60). */
function pigsMatIcon(id) {
  const S = FARM_S;
  let inner = '';
  if (id === 'straw') {
    inner = `<path d="M14 18 l-3 -8 M24 17 l1 -9 M36 17 l3 -8 M46 18 l4 -7" stroke="#d6a62c" stroke-width="2.4" stroke-linecap="round"/>` +
      `<rect x="7" y="17" width="46" height="32" rx="8" fill="url(#pigs-pat-straw)" ${S}/>` +
      '<path d="M22 17 V49 M38 17 V49" stroke="#b5651d" stroke-width="3.2"/>';
  } else if (id === 'sticks') {
    const log = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="11" rx="5.5" fill="#b9814e" ${S}/>` +
      `<circle cx="${x + w - 5.5}" cy="${y + 5.5}" r="3" fill="#e2b98a" stroke="${FARM_OL}" stroke-width="1.2"/>` +
      `<path d="M${x + 8} ${y + 5.5} h${w * 0.35}" stroke="#8d5a3b" stroke-width="1.4" stroke-linecap="round"/>`;
    inner = log(5, 37, 46) + log(10, 26, 46) + log(6, 15, 44) +
      '<path d="M24 13 V50" stroke="#e74c3c" stroke-width="3" stroke-linecap="round"/>';
  } else if (id === 'brick') {
    const b = (x, y) => `<rect x="${x}" y="${y}" width="25" height="14" rx="2.5" fill="#c9553f" ${S}/>` +
      `<path d="M${x + 4} ${y + 4.5} h8" stroke="#e58a73" stroke-width="2" stroke-linecap="round"/>`;
    inner = b(5, 35) + b(30, 35) + b(17.5, 21) ;
  } else {
    const r = (x, y, rx, ry, f) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${S}/>` +
      `<path d="M${x - rx * 0.5} ${y - ry * 0.35} q${rx * 0.4} -${ry * 0.4} ${rx * 0.8} -${ry * 0.2}" fill="none" stroke="#eef2f6" stroke-width="2" stroke-linecap="round"/>`;
    inner = r(19, 41, 14, 10, '#b3bec9') + r(42, 42, 13, 9, '#c5ced8') + r(31, 25, 14, 10.5, '#c5ced8');
  }
  return `<svg class="pigs-icon" viewBox="0 0 60 60" aria-hidden="true">${inner}</svg>`;
}

/** Tray icons for house parts in the round's material (Bottom to Top). */
function pigsPartIcon(part, mat) {
  const S = FARM_S;
  const fill = `url(#pigs-pat-${mat})`;
  let inner = '';
  if (part === 'floor') {
    inner = `<rect x="5" y="34" width="50" height="13" rx="4" fill="#b8b0a4" ${S}/>` +
      '<path d="M12 40.5 h9 M28 40.5 h12 M46 40.5 h4" stroke="#8f877c" stroke-width="1.8" stroke-linecap="round"/>';
  } else if (part === 'walls') {
    inner = `<rect x="9" y="13" width="42" height="36" fill="${fill}" ${S}/>`;
  } else if (part === 'roof') {
    inner = `<path d="M4 46 L30 13 L56 46 Z" fill="url(#pigs-pat-tile)" ${S}/>`;
  } else if (part === 'chimney') {
    inner = `<rect x="21" y="19" width="18" height="32" fill="${fill}" ${S}/><rect x="16" y="12" width="28" height="9" rx="2.5" fill="#8f877c" ${S}/>`;
  } else {
    inner = `<circle cx="22" cy="42" r="8" fill="#fff" ${S}/><circle cx="34" cy="30" r="10" fill="#fff" ${S}/><circle cx="24" cy="16" r="11" fill="#fff" ${S}/>`;
  }
  return `<svg class="pigs-icon" viewBox="0 0 60 60" aria-hidden="true">${inner}</svg>`;
}

/** Tray icon for a shape patch. */
function pigsShapeIcon(shape, color) {
  return `<svg class="pigs-icon" viewBox="0 0 60 60" aria-hidden="true"><path d="${pigsShapePath(shape, 30, 30, 23)}" fill="${color}" ${FARM_S}/></svg>`;
}

/** The meadow: sky, sun, clouds, far hills and grass. Nothing here is random, so it never jumps between rounds. */
function pigsSceneHTML() {
  return '<div class="pigs-sky"></div><div class="pigs-sun"></div>' +
    '<div class="farm-cloud fc1"></div><div class="farm-cloud fc2"></div>' +
    `<svg class="pigs-hills" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 20 L0 9 Q16 0 34 8 Q50 15 66 6 Q84 -3 100 7 L100 20 Z" fill="#9bd98a"/>
      <path d="M0 20 L0 14 Q22 7 44 13 Q62 18 80 11 Q92 7 100 11 L100 20 Z" fill="#7fcb6c"/></svg>` +
    '<div class="pigs-grass"></div>';
}

// ── Round ──

/**
 * Sets up a round: one pig, one house to build, one visit from the wolf.
 * Everything random (which pig, colors, tray orders, wrong choices, which
 * holes) is decided here so a replay rebuilds the very same round.
 */
function pigsRound() {
  pigsClearTimers();
  if (!pigsSession) pigsSession = { met: false, tune: false };
  const level = getLevel('pigs');
  const hard = stars >= 3;
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const strong = () => (Math.random() < 0.5 ? 'brick' : 'stone');

  const round = {
    level,
    hat: Math.floor(Math.random() * PIGS_HATS.length),
    pal: { roof: pick(PIGS_ROOFS), door: pick(PIGS_DOORS) },
    lost: Math.floor(Math.random() * 3),
    steps: [],
  };

  if (level === 0) {
    round.piles = shuffle(hard ? ['straw', 'sticks', 'brick', 'stone'] : ['straw', 'sticks', 'brick']);
  } else if (level === 1) {
    const weak = shuffle(PIGS_WEAK);
    const n = hard ? 2 : 1;
    ['walls', 'roof', 'chimney'].forEach((part, i) => {
      const answer = strong();
      round.steps.push({ kind: 'mat', part, answer, options: shuffle([answer, ...weak.slice(i * n, i * n + n)]) });
    });
  } else if (level === 2) {
    round.mat = strong();
    for (let i = 0; i < 4; i++) {
      round.steps.push({ kind: 'part', part: PIGS_CHAIN[i], answer: PIGS_CHAIN[i],
        options: shuffle(PIGS_CHAIN.slice(i, i + (hard ? 3 : 2))) });
    }
  } else {
    round.mat = strong();
    const pool = hard ? Object.keys(PIGS_SHAPES) : PIGS_EASY_SHAPES;
    const targets = shuffle(pool).slice(0, 3);
    const slots = shuffle([0, 1, 2]);
    const colors = shuffle(PIGS_PLUG_COLORS);
    targets.forEach((shape, i) => {
      let wrong;
      if (hard) {
        const like = shuffle(PIGS_SHAPES[shape].like).slice(0, 1);
        wrong = [...like, ...shuffle(pool.filter(s => s !== shape && !like.includes(s)))].slice(0, 3);
      } else {
        wrong = shuffle(pool.filter(s => s !== shape)).slice(0, 2);
      }
      round.steps.push({ kind: 'shape', slot: slots[i], answer: shape, color: colors[i], options: shuffle([shape, ...wrong]) });
    });
  }

  // Build the scene
  const friends = [0, 1, 2].filter(h => h !== round.hat);
  let html = `<div class="pigs-field level-${level + 1}" id="pigs-field">${pigsSceneHTML()}`;
  html += '<div class="pigs-stage">';
  html += '<div class="pigs-mound"></div>';
  friends.forEach((h, i) => { html += `<div class="pigs-friend f${i + 1}" style="--blink:${-1.1 - i * 1.3}s"><div class="pigs-jiggle">${pigsPigSVG(h)}</div></div>`; });
  html += '<span class="pigs-flower" style="left:27.5%;bottom:1%">🌼</span><span class="pigs-flower" style="left:65%;bottom:5%">🌷</span>' +
    '<span class="pigs-flower" style="left:98.5%;bottom:7%">🌸</span>';
  html += `<div class="pigs-house">${pigsHouseSVG(round.pal)}</div>`;
  html += `<div class="pigs-pig"><div class="pigs-shadow"></div><div class="pigs-body"><div class="pigs-jiggle">${pigsPigSVG(round.hat)}</div></div></div>`;
  html += '<div class="pigs-wolf" style="--blink:-0.6s"><div class="pigs-walker"><div class="pigs-shadow"></div><div class="pigs-body"><div class="pigs-jiggle">' +
    `<div class="pigs-flip">${pigsWolfSVG()}</div></div></div></div></div>`;
  html += '<div class="pigs-bubble for-pig"></div><div class="pigs-bubble for-wolf"></div><div class="pigs-fx"></div>';
  html += '</div><div class="pigs-tray"></div></div>';
  extraArea.innerHTML = html;

  const field = extraArea.querySelector('#pigs-field');
  pigsState = {
    field, round, level,
    stage: field.querySelector('.pigs-stage'),
    house: field.querySelector('.pigs-house'),
    pig: field.querySelector('.pigs-pig'),
    wolf: field.querySelector('.pigs-wolf'),
    tray: field.querySelector('.pigs-tray'),
    fx: field.querySelector('.pigs-fx'),
    phase: 'intro', step: 0, pieces: 0, mat: null, wallMat: round.mat || 'brick',
    huffs: 0, lockUntil: 0, autoHuff: null, trayPhase: 'none', promptPhase: 'none', note: null, noteIcon: '🏠', ask: '',
  };
  field.addEventListener('pointerdown', pigsPointer);

  // What is already standing when the round starts
  if (level < 2) pigsPlace('floor', 'brick', true);
  if (level === 3) {
    ['floor', 'walls0', 'walls1', 'walls2', 'door', 'roof', 'chimney'].forEach(p => pigsPlace(p, round.mat, true));
    const holes = field.querySelector('[data-part="holes"]');
    holes.innerHTML = round.steps.map((s, i) =>
      `<g class="pigs-hole" data-step="${i}"><path d="${pigsShapePath(s.answer, PIGS_SLOTS[s.slot][0], PIGS_SLOTS[s.slot][1], PIGS_HOLE_R)}"/></g>`).join('');
  }

  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';
  pigsState.phase = level === 0 ? 'choose' : 'pick';
  pigsRenderTray();
  pigsRenderPrompt();
  pigsMarkHole();

  // A bouncy little building jingle opens the session
  let wait = 350;
  if (!pigsSession.tune) {
    pigsSession.tune = true;
    Audio_.melody([[392, 1], [523, 1], [659, 1], [523, 1], [659, 1], [784, 2]], 0.13, 0.14);
    wait = 1100;
  }
  pigsLater(() => {
    if (level === 3) pigsLine('pig', t('pigsHoles'), pigsAsk);
    else pigsAsk();
  }, wait);
}

/** The options on the tray right now: [{icon, label}] built from the round data. */
function pigsOptions(phase) {
  const st = pigsState;
  const r = st.round;
  if (phase === 'choose') {
    return r.piles.map(id => ({ icon: pigsMatIcon(id), label: pigsWord(PIGS_MATERIALS[id]) }));
  }
  const step = r.steps[st.step];
  if (!step) return [];
  return step.options.map(id => {
    if (step.kind === 'mat') {
      const m = PIGS_MATERIALS[id];
      return { icon: m.emoji ? `<span class="pigs-emo">${m.emoji}</span>` : pigsMatIcon(id), label: pigsWord(m) };
    }
    if (step.kind === 'part') return { icon: pigsPartIcon(id, r.mat), label: pigsWord(PIGS_PARTS[id]) };
    return { icon: pigsShapeIcon(id, step.color), label: '' };
  });
}

/**
 * Draws the tray for a phase: choices, the build pile, or the big blow
 * button (nothing for the phases in between).
 * @param {string} [phase] - Defaults to the current phase; a language switch
 *   redraws the phase the tray was last drawn for
 */
function pigsRenderTray(phase = pigsState.phase) {
  const st = pigsState;
  st.trayPhase = phase;
  let html = '';
  let n = 1;
  if (phase === 'choose' || phase === 'pick') {
    const opts = pigsOptions(phase);
    n = opts.length;
    opts.forEach((o, i) => {
      html += `<button class="pigs-opt" data-idx="${i}" aria-label="${i + 1}">${o.icon}` +
        (o.label ? `<span class="pigs-opt-label">${o.label}</span>` : '') +
        `<span class="pigs-key">${keycapHTML(String(i + 1))}</span></button>`;
    });
  } else if (phase === 'build') {
    html = `<button class="pigs-opt pigs-wide pigs-pulse" data-act="build" aria-label="build">${pigsMatIcon(st.mat)}` +
      `<span class="pigs-opt-label">${pigsWord(PIGS_MATERIALS[st.mat])}</span><span class="pigs-tap">👆</span></button>`;
  } else if (phase === 'wolf' || phase === 'huff') {
    html = `<button class="pigs-opt pigs-wide pigs-blow${phase === 'huff' ? ' pigs-pulse' : ' waiting'}" data-act="blow" aria-label="blow">` +
      '<span class="pigs-emo">💨</span><span class="pigs-tap">👆</span></button>';
  }
  st.tray.className = `pigs-tray n${n}`;
  st.tray.innerHTML = html;
}

/**
 * Renders the prompt line and the adult-facing key hint for a phase in the
 * current language, and remembers the plain text for the voice.
 * @param {string} [phase] - Defaults to the current phase; 'note' shows the
 *   statement set by pigsNote()
 */
function pigsRenderPrompt(phase = pigsState.phase) {
  const st = pigsState;
  if (!st) return;
  st.promptPhase = phase;
  const step = st.round.steps[st.step];
  let icon = '🐷', html = '', plain = '', hint = t('pigsHintWatch');
  if (phase === 'choose') {
    plain = html = t('pigsAskBuild');
    hint = t('pigsHintPick').replace('%d', st.round.piles.length);
  } else if (phase === 'build') {
    plain = html = t('pigsTapBuild');
    hint = t('pigsHintBuild');
  } else if (phase === 'pick' && step) {
    if (step.kind === 'mat') {
      const where = pigsWord(PIGS_PARTS[step.part], 'the');
      plain = t('pigsAskStrong').replace('%1', t('pigsStrongWord')).replace('%2', where);
      html = t('pigsAskStrong').replace('%1', `<span class="prompt-highlight pigs-hl">${t('pigsStrongWord')}</span>`).replace('%2', where);
    } else if (step.kind === 'part') {
      plain = html = t(st.step === 0 ? 'pigsAskFirst' : 'pigsAskNext');
    } else {
      plain = html = t('pigsAskFits');
    }
    hint = t('pigsHintPick').replace('%d', step.options.length);
  } else if (phase === 'wolf') {
    icon = '🐺';
    plain = html = t('pigsWolfComes');
  } else if (phase === 'huff' || phase === 'blow') {
    icon = '🐺';
    plain = html = t('pigsHelpWolf');
    if (phase === 'huff') hint = t('pigsHintWolf');
  } else if (phase === 'note' && st.note) {
    icon = st.noteIcon;
    plain = html = st.note();
  }
  st.ask = plain;
  promptEmoji.textContent = '';
  promptText.innerHTML = `<span class="pigs-prompt-emoji">${icon}</span> ${html} <button class="pigs-say" aria-label="say again"></button>`;
  promptText.querySelector('.pigs-say').addEventListener('click', pigsAsk);
  setKeyHint(hint);
}

/**
 * Shows a statement in the prompt line ("A house of straw!").
 * @param {() => string} text - Returns the text in the current language
 * @param {string} [icon='🏠']
 */
function pigsNote(text, icon = '🏠') {
  const st = pigsState;
  st.note = text;
  st.noteIcon = icon;
  pigsRenderPrompt('note');
}

/** Asks the current question aloud (speaker button / Space). Never talks over a character. */
function pigsAsk() {
  const st = pigsState;
  if (!st || !st.ask) return;
  if (st.phase === 'choose' || st.phase === 'build') pigsLine('pig', st.ask);
  else if (st.phase === 'pick' || st.phase === 'huff') pigsSay(st.ask, 'tell');
}

/** Re-labels the round in place after a language switch (no restart). */
function pigsRelabel() {
  const st = pigsState;
  if (!st) return;
  pigsBubble('pig', null);
  pigsBubble('wolf', null);
  pigsRenderTray(st.trayPhase);
  pigsRenderPrompt(st.promptPhase);
  if (['choose', 'build', 'pick', 'huff'].includes(st.phase)) pigsAsk();
}

/** Describes the round for the Progress log. */
function pigsDescribe() {
  const st = pigsState;
  const lvl = GAME_LEVELS.pigs[st.level];
  return { label: (st.ask || (lang === 'pt' ? lvl.ptName : lvl.name)).slice(0, 60), emoji: lvl.emoji };
}

// ── House building ──

/**
 * Puts a part on the house.
 * @param {string} part - PIGS_LAYERS name
 * @param {string} mat
 * @param {boolean} [quiet=false] - Already standing: no drop-in, no sound
 */
function pigsPlace(part, mat, quiet = false) {
  const st = pigsState;
  const g = st.house.querySelector(`[data-part="${part}"]`);
  g.innerHTML = pigsPartSVG(part, mat, st.round.pal);
  g.setAttribute('class', 'pigs-part' + (quiet ? '' : ' on'));
  g.dataset.mat = mat;
  if (part === 'walls0') st.wallMat = mat;
  if (!quiet) pigsThunk(st.house.querySelectorAll('.pigs-part[data-mat]').length);
}

/** Builds all three rows of wall, one after the other. */
function pigsPlaceWalls(mat) {
  pigsPlace('walls0', mat);
  pigsLater(() => pigsPlace('walls1', mat), 150);
  pigsLater(() => pigsPlace('walls2', mat), 300);
}

/** True once a part is on the house. */
function pigsHas(part) {
  return !!pigsState.house.querySelector(`[data-part="${part}"][data-mat]`);
}

/** Makes the hole being patched sparkle (Patch the Holes). */
function pigsMarkHole() {
  const st = pigsState;
  st.house.querySelectorAll('.pigs-hole').forEach(h => {
    h.classList.toggle('active', st.phase === 'pick' && parseInt(h.dataset.step) === st.step);
  });
}

/** Level 1: a material pile was chosen — now every tap adds a piece. */
function pigsChooseMaterial(idx) {
  const st = pigsState;
  st.mat = st.round.piles[idx];
  st.phase = 'build';
  Audio_.tap();
  pigsRenderTray();
  pigsRenderPrompt();
  pigsLine('pig', `${pigsCap(pigsWord(PIGS_MATERIALS[st.mat]))}! ${t('pigsTapBuild')}`);
}

/** Level 1: one more piece of the house (any tap, any key). */
function pigsAddPiece() {
  const st = pigsState;
  if (st.phase !== 'build') return;
  const now = performance.now();
  if (now < st.lockUntil) return;
  st.lockUntil = now + 230;
  PIGS_PIECES[st.pieces].forEach(p => pigsPlace(p, st.mat));
  st.pieces++;
  const btn = st.tray.querySelector('.pigs-opt');
  if (btn) {
    btn.classList.remove('bump');
    void btn.offsetWidth;
    btn.classList.add('bump');
  }
  if (st.pieces >= PIGS_PIECES.length) pigsHouseDone();
}

/**
 * A tray choice (levels 2-4).
 * @param {number} idx - Option index
 */
function pigsPick(idx) {
  const st = pigsState;
  const step = st.round.steps[st.step];
  const id = step.options[idx];
  const btn = st.tray.querySelector(`.pigs-opt[data-idx="${idx}"]`);
  st.phase = 'busy';
  pigsMarkHole();
  if (id === step.answer) pigsRight(step, btn);
  else pigsWrong(step, id, btn);
}

/** The right choice: the part goes on, the pig names it, and the next step comes up. */
function pigsRight(step, btn) {
  const st = pigsState;
  if (btn) btn.classList.add('picked');
  let line;
  if (step.kind === 'mat') {
    if (step.part === 'walls') pigsPlaceWalls(step.answer);
    else pigsPlace(step.part, step.answer);
    line = pigsWord(PIGS_MATERIALS[step.answer], 'yes');
  } else if (step.kind === 'part') {
    if (step.part === 'walls') pigsPlaceWalls(st.round.mat);
    else pigsPlace(step.part, st.round.mat);
    line = pigsCap(pigsWord(PIGS_PARTS[step.part], 'the')) + '!';
  } else {
    const [cx, cy] = PIGS_SLOTS[step.slot];
    const hole = st.house.querySelector(`.pigs-hole[data-step="${st.step}"]`);
    hole.insertAdjacentHTML('beforeend',
      `<path class="pigs-plug" d="${pigsShapePath(step.answer, cx, cy, PIGS_HOLE_R)}" fill="${step.color}" ${FARM_S}/>`);
    hole.classList.add('filled');
    pigsThunk(st.step + 2);
    line = t('pigsFits').replace('%s', pigsCap(pigsWord(PIGS_SHAPES[step.answer])));
  }
  Audio_.tone(784, 0.12, 'triangle', 0.12);
  st.pig.classList.add('hop');
  pigsLater(() => st.pig.classList.remove('hop'), 600);
  pigsLine('pig', line, () => {
    st.step++;
    if (st.step >= st.round.steps.length) { pigsHouseDone(); return; }
    st.phase = 'pick';
    pigsRenderTray();
    pigsRenderPrompt();
    pigsMarkHole();
    pigsAsk();
  });
}

/**
 * The wrong choice: it is tried on the house and misbehaves (pudding slides
 * off, a roof with no walls falls down, a star bonks off a round hole), the
 * pig explains, and the same tray waits again. One resetStreak() per pick.
 */
function pigsWrong(step, id, btn) {
  const st = pigsState;
  resetStreak();
  if (btn) {
    btn.classList.remove('wiggle');
    void btn.offsetWidth;
    btn.classList.add('wiggle');
  }
  pigsBoing();
  let line;
  if (step.kind === 'mat') {
    const m = PIGS_MATERIALS[id];
    const el = document.createElement('div');
    el.className = `pigs-try at-${step.part} fx-${m.fx}`;
    el.innerHTML = m.emoji ? `<span class="pigs-emo">${m.emoji}</span>` : pigsMatIcon(id);
    st.house.appendChild(el);
    setTimeout(() => el.remove(), 1900);
    line = `${pigsWord(m, 'why')} ${t('pigsPickStrong')}`;
  } else if (step.kind === 'part') {
    // The part hangs in the air where it belongs… with nothing to sit on
    const g = st.house.querySelector(`[data-part="${id === 'walls' ? 'walls1' : id}"]`);
    g.innerHTML = pigsPartSVG(id === 'walls' ? 'walls1' : id, st.round.mat, st.round.pal);
    g.setAttribute('class', 'pigs-part ' + (id === 'smoke' ? 'ghost-float' : 'ghost-fall'));
    pigsLater(() => { g.innerHTML = ''; g.setAttribute('class', 'pigs-part'); }, 1500);
    line = pigsWord(PIGS_PARTS[id], 'need');
  } else {
    const [cx, cy] = PIGS_SLOTS[step.slot];
    const holes = st.house.querySelector('[data-part="holes"]');
    holes.insertAdjacentHTML('beforeend',
      `<path class="pigs-bonk" d="${pigsShapePath(id, cx, cy, PIGS_HOLE_R)}" fill="${step.color}" ${FARM_S}/>`);
    const bonk = holes.lastElementChild;
    setTimeout(() => bonk.remove(), 1300);
    line = `${t('pigsThatIs').replace('%s', pigsWord(PIGS_SHAPES[id]))} ${t('pigsTryOther')}`;
  }
  st.pig.classList.add('nope');
  pigsLater(() => st.pig.classList.remove('nope'), 900);
  pigsLine('pig', line, () => {
    st.phase = 'pick';
    pigsMarkHole();
  });
}

/** The house is finished: door, windows and a puff of smoke, then here comes the wolf. */
function pigsHouseDone() {
  const st = pigsState;
  st.phase = 'busy';
  pigsRenderTray();
  let wait = 250;
  if (st.level !== 3) {
    if (!pigsHas('door')) { pigsLater(() => pigsPlace('door', st.wallMat), wait); wait += 180; }
    if (!pigsHas('windows')) { pigsLater(() => pigsPlace('windows', st.wallMat), wait); wait += 180; }
  }
  pigsLater(() => pigsPlace('smoke', st.wallMat), wait);
  const line = () => (st.level === 0
    ? t('pigsHouseOf').replace('%s', pigsWord(PIGS_MATERIALS[st.mat], 'of'))
    : t('pigsReady'));
  pigsLater(() => {
    st.pig.classList.add('hop');
    pigsLater(() => st.pig.classList.remove('hop'), 600);
    Audio_.correct();
    pigsNote(line);
    pigsLine('pig', line(), pigsWolfArrives);
  }, wait + 250);
}

// ── The wolf ──

/** The wolf tippy-toes in and says his rhyme (the whole rhyme only on his first visit). */
function pigsWolfArrives() {
  const st = pigsState;
  st.phase = 'wolf';
  st.huffs = 0;
  pigsRenderTray();
  pigsRenderPrompt();
  st.wolf.classList.add('in', 'walking');
  pigsSteps(6, 147);
  pigsLater(() => {
    st.wolf.classList.remove('walking');
    if (!pigsSession.met) {
      pigsSession.met = true;
      pigsLine('wolf', t('pigsLetMeIn'), () => {
        st.pig.classList.add('nope');
        pigsLater(() => st.pig.classList.remove('nope'), 900);
        pigsLine('pig', t('pigsNoWay'), () => pigsLine('wolf', t('pigsThenHuff'), pigsReadyToHuff));
      });
    } else {
      pigsLine('wolf', t('pigsShortIn'), pigsReadyToHuff);
    }
  }, 1500);
}

/** The wolf waits for help: three taps (or keys) make him huff, puff and blow. */
function pigsReadyToHuff() {
  const st = pigsState;
  st.phase = 'huff';
  pigsRenderTray();
  pigsRenderPrompt();
  st.wolf.classList.add('ready');
  st.autoHuff = pigsLater(pigsHuff, PIGS_AUTO_HUFF_MS);
}

/** One breath: Huff! (cheeks out) … Puff! (even bigger) … and the third one blows. */
function pigsHuff() {
  const st = pigsState;
  if (!st || st.phase !== 'huff') return;
  const now = performance.now();
  if (now < st.lockUntil) { pigsFidget(); return; }
  st.lockUntil = now + 480;
  if (st.autoHuff) pigsCancel(st.autoHuff);
  st.huffs++;
  const word = t('pigsHuffWords')[st.huffs - 1];
  pigsBubble('wolf', word, true);
  pigsSay(word, 'wolf');
  const btn = st.tray.querySelector('.pigs-opt');
  if (btn) {
    btn.classList.remove('bump');
    void btn.offsetWidth;
    btn.classList.add('bump');
  }
  if (st.huffs < 3) {
    st.wolf.classList.remove('ready', 'huff1', 'huff2');
    st.wolf.classList.add('huff' + st.huffs);
    pigsInhale(st.huffs);
    st.autoHuff = pigsLater(pigsHuff, 3200);
    return;
  }
  pigsBlow();
}

/** WHOOSH. Then the house does what its material does. */
function pigsBlow() {
  const st = pigsState;
  st.phase = 'blow';
  st.autoHuff = null;
  pigsRenderTray();
  pigsRenderPrompt();
  st.wolf.classList.remove('ready', 'huff1', 'huff2');
  st.wolf.classList.add('blowing');
  Audio_.whoosh(1.0, 0.5);
  pigsGusts(7);
  const fall = st.level === 0 ? (PIGS_MATERIALS[st.mat].fall || 'stand') : 'stand';
  pigsLater(() => {
    if (fall === 'away') pigsBlownAway();
    else if (fall === 'down') pigsFellDown();
    else pigsStoodStrong();
  }, 600);
}

/** A point in the stage's own coordinates. */
function pigsStagePoint(cx, cy) {
  const r = pigsState.stage.getBoundingClientRect();
  return { x: cx - r.left, y: cy - r.top };
}

/** Streaks of wind (and a few leaves) fly from the wolf's mouth across the house. */
function pigsGusts(n) {
  const st = pigsState;
  const m = st.wolf.querySelector('.pigs-wmouth').getBoundingClientRect();
  const from = pigsStagePoint(m.left + m.width / 2, m.top + m.height / 2);
  const h = st.house.getBoundingClientRect();
  const dist = from.x - pigsStagePoint(h.left, 0).x + h.width * 0.15;
  for (let i = 0; i < n; i++) {
    const g = document.createElement('span');
    const leaf = i % 3 === 2;
    g.className = 'pigs-gust' + (leaf ? ' leaf' : '');
    if (leaf) g.textContent = '🍃';
    g.style.left = from.x + 'px';
    g.style.top = (from.y + (Math.random() - 0.5) * h.height * 0.5) + 'px';
    g.style.setProperty('--dist', (-dist * (0.8 + Math.random() * 0.4)).toFixed(0) + 'px');
    g.style.setProperty('--rise', ((Math.random() - 0.6) * h.height * 0.3).toFixed(0) + 'px');
    g.style.animationDelay = (i * 0.07) + 's';
    st.fx.appendChild(g);
    setTimeout(() => g.remove(), 1500 + i * 70);
  }
}

/** Pops an emoji up from somewhere on the stage (💪 over the house, 💫 over the wolf…). */
function pigsEmoji(emoji, el, fx = 0.5, fy = 0.2, cls = '') {
  const st = pigsState;
  const r = el.getBoundingClientRect();
  const p = pigsStagePoint(r.left + r.width * fx, r.top + r.height * fy);
  const s = document.createElement('span');
  s.className = 'pigs-pop ' + cls;
  s.textContent = emoji;
  s.style.left = p.x + 'px';
  s.style.top = p.y + 'px';
  st.fx.appendChild(s);
  if (!cls.includes('stay')) setTimeout(() => s.remove(), 1700);
  return s;
}

/**
 * Straw: the whole house lifts off and tumbles away on the wind, the pig
 * spins around giggling, and everyone decides to build a stronger one.
 */
function pigsBlownAway() {
  const st = pigsState;
  st.house.querySelectorAll('.pigs-part[data-mat]').forEach((g, i) => {
    if (g.dataset.part === 'floor') return;
    g.style.setProperty('--dx', (-(260 + Math.random() * 180)).toFixed(0) + 'px');
    g.style.setProperty('--dy', (-(40 + Math.random() * 150)).toFixed(0) + 'px');
    g.style.setProperty('--rot', (-(200 + Math.random() * 420)).toFixed(0) + 'deg');
    g.style.animationDelay = ((PIGS_LAYERS.length - i) * 0.035) + 's';
    g.setAttribute('class', 'pigs-part fly');
  });
  // Loose straw swirls after it
  const h = st.house.getBoundingClientRect();
  for (let i = 0; i < 12; i++) {
    const p = pigsStagePoint(h.left + h.width * (0.2 + Math.random() * 0.6), h.top + h.height * (0.3 + Math.random() * 0.6));
    const b = document.createElement('span');
    b.className = 'pigs-bit';
    b.style.left = p.x + 'px';
    b.style.top = p.y + 'px';
    b.style.setProperty('--dx', (-(h.width * (0.8 + Math.random()))).toFixed(0) + 'px');
    b.style.setProperty('--dy', (-(Math.random() * h.height * 0.6)).toFixed(0) + 'px');
    b.style.animationDelay = (Math.random() * 0.3) + 's';
    st.fx.appendChild(b);
    setTimeout(() => b.remove(), 1800);
  }
  pigsWhee();
  st.pig.classList.add('spin');
  pigsLater(() => st.pig.classList.remove('spin'), 1000);
  pigsLater(pigsTooWeak, 1300);
}

/** Sticks: the house wobbles, then clatters down into a heap. */
function pigsFellDown() {
  const st = pigsState;
  const drop = { roof: [-12, 60, -9], chimney: [30, 98, 78], walls2: [10, 46, 11], walls1: [-8, 22, -7], walls0: [0, 0, 0], smoke: [0, 0, 0] };
  st.house.classList.add('wobble');
  pigsLater(() => {
    st.house.classList.remove('wobble');
    st.house.querySelectorAll('.pigs-part[data-mat]').forEach(g => {
      const part = g.dataset.part;
      if (part === 'floor') return;
      const d = drop[part];
      if (!d || part === 'smoke') { g.setAttribute('class', 'pigs-part gone'); return; }
      g.style.setProperty('--dx', d[0] + 'px');
      g.style.setProperty('--dy', d[1] + 'px');
      g.style.setProperty('--rot', d[2] + 'deg');
      g.setAttribute('class', 'pigs-part fall');
    });
    pigsClatter();
    st.pig.classList.add('hop');
    pigsLater(() => st.pig.classList.remove('hop'), 600);
  }, 550);
  pigsLater(pigsTooWeak, 1700);
}

/** After a house blew over: giggles all round, no star, and a new try. */
function pigsTooWeak() {
  const st = pigsState;
  st.phase = 'end';
  const m = PIGS_MATERIALS[st.mat];
  st.wolf.classList.remove('blowing');
  st.wolf.classList.add('laugh');
  pigsBubble('wolf', t('pigsHee'), true);
  pigsGiggle(true);
  pigsLater(() => pigsGiggle(), 350);
  st.field.querySelectorAll('.pigs-friend').forEach(f => f.classList.add('hop'));
  pigsNote(() => pigsWord(m, 'why'), '🐷');
  pigsLater(() => {
    pigsBubble('wolf', null);
    pigsLine('pig', `${pigsWord(m, 'fail')} ${pigsWord(m, 'why')}`, () => {
      pigsWolfLeaves();
      pigsLine('pig', t('pigsStronger'), () => nextRound());
    });
  }, 900);
}

/**
 * Bricks and stones: the house does not budge. The wolf tries once more,
 * blows himself dizzy and plops down, all out of puff.
 */
function pigsStoodStrong() {
  const st = pigsState;
  st.house.classList.add('flex');
  pigsEmoji('💪', st.house, 0.5, 0.05);
  Audio_.bell(880, 0.8, 0.16);
  pigsLater(() => {
    st.house.classList.remove('flex');
    st.wolf.classList.remove('blowing');
    void st.wolf.offsetWidth;
    st.wolf.classList.add('blowing');
    pigsBubble('wolf', t('pigsHuffWords')[2], true);
    Audio_.whoosh(0.7, 0.4);
    pigsGusts(5);
    pigsEmoji('💦', st.wolf, 0.3, 0.3);
  }, 1000);
  pigsLater(() => {
    st.phase = 'end';
    st.house.classList.add('flex');
    st.wolf.classList.remove('blowing');
    st.wolf.classList.add('dizzy');
    pigsDizzyTone();
    pigsEmoji('💫', st.wolf, 0.45, 0.3);
    pigsNote(() => pigsWord(PIGS_MATERIALS[st.wallMat], 'yes'), '🏠');
    pigsLine('wolf', t('pigsWolfLost')[st.round.lost], pigsWin);
  }, 1900);
}

/** The house stood: cheers, a star, and off goes the wolf (or, on the last star, in he comes for pie). */
function pigsWin() {
  const st = pigsState;
  st.phase = 'end';
  st.pig.classList.add('cheer');
  st.field.querySelectorAll('.pigs-friend').forEach(f => f.classList.add('hop'));
  Audio_.correct();
  showCelebration();
  const line = `${t('pigsHooray')} ${pigsWord(PIGS_MATERIALS[st.wallMat], 'yes')}`;
  // The final star hands over to the engine's grand finale, which speaks
  // too — so the party comes first.
  if (stars + 1 >= MAX_STARS) {
    inputLocked = true;
    pigsLine('pig', line, pigsParty);
    return;
  }
  earnStar();
  pigsLine('pig', line, () => {
    pigsWolfLeaves();
    pigsLater(() => nextRound(), 1400);
  });
}

/** The wolf trots off the way he came. */
function pigsWolfLeaves() {
  const st = pigsState;
  pigsBubble('wolf', null);
  st.wolf.classList.remove('dizzy', 'laugh', 'blowing', 'ready');
  st.wolf.classList.add('leaving');
  pigsSteps(5, 147);
}

/** The happy ending: pie for everyone, the wolf included. */
function pigsParty() {
  const st = pigsState;
  st.wolf.classList.remove('dizzy');
  pigsEmoji('🥧', st.house, 1.02, 0.78, 'stay pie');
  Audio_.bell(1047, 0.8, 0.16);
  pigsNote(() => t('pigsParty'), '🥧');
  pigsLine('pig', t('pigsParty'), () => {
    st.wolf.classList.add('dance');
    st.pig.classList.remove('cheer');
    st.pig.classList.add('dance');
    ['💖', '💛', '💚', '💙', '💜'].forEach((h, i) => pigsLater(() => pigsEmoji(h, i % 2 ? st.wolf : st.pig, 0.3 + Math.random() * 0.4, 0.1), i * 160));
    Audio_.melody([[523, 1], [659, 1], [784, 1], [659, 1], [784, 1], [1047, 2]], 0.13, 0.14);
    pigsLine('wolf', t('pigsThanks'), earnStar, true);
  });
}

// ── Input ──

/** Small instant reaction for taps that cannot do anything right now. */
function pigsFidget() {
  const st = pigsState;
  const el = st.pig.querySelector('.pigs-jiggle');
  el.classList.remove('wiggle');
  void el.offsetWidth;
  el.classList.add('wiggle');
  Audio_.tap();
}

/** Tapping a pig: it wiggles and oinks (and says so, unless someone is talking). */
function pigsTickle(el) {
  const st = pigsState;
  const j = (el || st.pig).querySelector('.pigs-jiggle');
  j.classList.remove('wiggle');
  void j.offsetWidth;
  j.classList.add('wiggle');
  pigsOinkTone();
  if (['choose', 'pick'].includes(st.phase) && !pigsTalking()) pigsSay(t('pigsOink'), 'pig');
}

/** Tapping the wolf when it is not his turn: a wiggle and a tiny "awoo". */
function pigsWolfTickle() {
  const st = pigsState;
  const j = st.wolf.querySelector('.pigs-jiggle');
  j.classList.remove('wiggle');
  void j.offsetWidth;
  j.classList.add('wiggle');
  [330, 440, 554].forEach((f, i) => pigsLater(() => Audio_.tone(f, 0.16, 'sine', 0.1), i * 110));
}

/** A twinkle where the meadow was tapped. */
function pigsSparkle(cx, cy) {
  const st = pigsState;
  const p = pigsStagePoint(cx, cy);
  const s = document.createElement('span');
  s.className = 'pigs-pop sparkle';
  s.textContent = ['✨', '⭐', '💫'][Math.floor(Math.random() * 3)];
  s.style.left = p.x + 'px';
  s.style.top = p.y + 'px';
  st.fx.appendChild(s);
  Audio_.tone(1175 + Math.random() * 400, 0.12, 'sine', 0.08);
  setTimeout(() => s.remove(), 800);
}

/** A tray button (or its number key) was chosen. */
function pigsChoose(idx) {
  const st = pigsState;
  if (st.phase === 'choose') pigsChooseMaterial(idx);
  else if (st.phase === 'pick') pigsPick(idx);
  else pigsFidget();
}

/**
 * Touch/click anywhere on the meadow. Tray buttons choose; while building,
 * any tap adds a piece; while the wolf waits, any tap makes him huff. Pigs
 * oink, the wolf wiggles, and the empty meadow sparkles.
 * @param {PointerEvent} e
 */
function pigsPointer(e) {
  const st = pigsState;
  if (!st || inputLocked) return;
  e.preventDefault();
  const opt = e.target.closest('.pigs-opt');
  if (opt) {
    if (opt.dataset.act === 'build') pigsAddPiece();
    else if (opt.dataset.act === 'blow') { if (st.phase === 'huff') pigsHuff(); else pigsFidget(); }
    else pigsChoose(parseInt(opt.dataset.idx));
    return;
  }
  if (st.phase === 'build') { pigsAddPiece(); return; }
  if (st.phase === 'huff') { pigsHuff(); return; }
  if (e.target.closest('.pigs-wolf')) { pigsWolfTickle(); return; }
  const pig = e.target.closest('.pigs-pig, .pigs-friend');
  if (pig) { pigsTickle(pig); return; }
  pigsSparkle(e.clientX, e.clientY);
}

/**
 * Handles every keypress (the engine forwards all keys but Escape), so
 * keyboard mashing always does something: number keys choose from the tray,
 * Space repeats the question, and any key builds the next piece or makes the
 * wolf huff and puff when it is time for that.
 * @param {string} key
 */
function handlePigsKey(key) {
  const st = pigsState;
  if (!st) return;
  if (st.phase === 'build') { pigsAddPiece(); return; }
  if (st.phase === 'huff') { pigsHuff(); return; }
  if (st.phase === 'choose' || st.phase === 'pick') {
    const n = parseInt(key);
    const count = st.tray.querySelectorAll('.pigs-opt').length;
    if (n >= 1 && n <= count) {
      const cap = st.tray.querySelector(`.pigs-opt[data-idx="${n - 1}"] .keycap`);
      if (cap) {
        cap.classList.add('pressed-anim');
        setTimeout(() => cap.classList.remove('pressed-anim'), 150);
      }
      pigsChoose(n - 1);
    } else if (key === ' ') {
      pigsAsk();
    } else {
      pigsTickle(null);
    }
    return;
  }
  pigsFidget();
}

updateHomeLevelBadges();
