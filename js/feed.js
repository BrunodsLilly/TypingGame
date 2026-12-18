// ============================================
// FEED THE ANIMALS — tap the food, the hungry animal chomps it up
// ============================================
//
// A toddler game (built for the youngest players): a hungry farm friend walks in
// and waits with its mouth open. Tapping a food (or pressing a key) flies it
// in an arc into the animal's mouth: chomp chomp, crunchy pops, puffed
// cheeks, "Yum yum!" and the animal's sound. Three bites fill the tummy
// meter; the full animal dances, says "Thank you!", earns a star and walks
// off, and the next hungry friend walks in.
//
// Levels: 1 "Yum Yum" is pure cause and effect (only the favorite food, every
// tap and every key feeds). 2 "What do I eat?" and 3 "Picky Eaters" offer 2
// or 3 foods; a wrong one gets a gentle head shake and "No thank you!"
// (resetStreak() once per wrong pick, never a buzzer). Level 2 shows the
// wanted food in a thought bubble (picture matching); level 3 only says it.
//
// Every round is generated synchronously in feedRound() (inside the engine's
// seeded Math.random window), so Progress-screen replays rebuild it exactly.

// ── Strings ──

Object.assign(I18N.en, {
  feedFeed: 'Feed the %s!',
  feedHungry: "I'm hungry!",
  feedWant: 'I want %s!',
  feedYum: 'Yum yum!',
  feedNoThanks: 'No thank you!',
  feedNoThanksF: 'No thank you!',
  feedFull: "I'm full! Thank you!",
  feedFullF: "I'm full! Thank you!",
  feedHint1: 'Tap the food, or press any key to feed!',
  feedHint2: 'Tap the food or press 1-%d · Space = say it again',
});
Object.assign(I18N.pt, {
  feedFeed: 'Dê comida para %s!',
  feedHungry: 'Estou com fome!',
  feedWant: 'Eu quero %s!',
  feedYum: 'Nham nham!',
  feedNoThanks: 'Não, obrigado!',
  feedNoThanksF: 'Não, obrigada!',
  feedFull: 'Estou cheio! Obrigado!',
  feedFullF: 'Estou cheia! Obrigada!',
  feedHint1: 'Toque na comida, ou aperte qualquer tecla!',
  feedHint2: 'Toque na comida ou aperte 1-%d · Espaço = repetir',
});

GAME_LEVELS.feed = [
  { name: 'Yum Yum', ptName: 'Nham Nham', desc: 'Every tap feeds!', ptDesc: 'Todo toque dá comida!', emoji: '😋' },
  { name: 'What do I eat?', ptName: 'O que eu como?', desc: 'Pick the food (2)', ptDesc: 'Escolha a comida (2)', emoji: '🤔' },
  { name: 'Picky Eaters', ptName: 'Comilões Exigentes', desc: '3 foods, just listen!', ptDesc: '3 comidas, só escute!', emoji: '🧐' },
];

// ── Data ──

/**
 * Foods. `en`/`pt` are the phrases used in "I want ___!" (with the right
 * article, or none for mass nouns: "Eu quero milho!"); `crumb` tints the
 * crumbs that fall while chewing.
 * @type {Object<string, {emoji: string, en: string, pt: string, crumb: string}>}
 */
const FEED_FOODS = {
  bone: { emoji: '🦴', en: 'a bone', pt: 'um osso', crumb: '#f3e6c8' },
  fish: { emoji: '🐟', en: 'a fish', pt: 'um peixe', crumb: '#5dade2' },
  apple: { emoji: '🍎', en: 'an apple', pt: 'uma maçã', crumb: '#e74c3c' },
  hay: { emoji: '🌾', en: 'some hay', pt: 'feno', crumb: '#e1b12c' },
  grass: { emoji: '🌿', en: 'some grass', pt: 'capim', crumb: '#4cd137' },
  lettuce: { emoji: '🥬', en: 'some lettuce', pt: 'alface', crumb: '#7bed9f' },
  corn: { emoji: '🌽', en: 'some corn', pt: 'milho', crumb: '#f9ca24' },
  carrot: { emoji: '🥕', en: 'a carrot', pt: 'uma cenoura', crumb: '#e67e22' },
  banana: { emoji: '🍌', en: 'a banana', pt: 'uma banana', crumb: '#fbc531' },
  honey: { emoji: '🍯', en: 'some honey', pt: 'mel', crumb: '#e1a32b' },
};

// New friends in the farm drawings' style: side view facing right,
// viewBox 0 0 120 100, feet at ~y 94, and the fa-head group drawn LAST
// (feedAnimalSVG() slips the chewing mouth into it).

/** A fluffy bunny with long ears and buck teeth. */
function feedBunnySVG(c, d, l) {
  return `<svg viewBox="0 0 120 100" aria-hidden="true">
    <g class="fa-tail" style="transform-origin:30px 62px"><circle cx="27" cy="60" r="8" fill="#fff" ${FARM_S}/></g>
    ${farmLeg(72, 72, 94, 8, d, 'fa-leg-b')}${farmLeg(80, 72, 94, 8, c, 'fa-leg-a')}
    <ellipse cx="55" cy="68" rx="27" ry="20" fill="${c}" ${FARM_S}/>
    <ellipse cx="46" cy="90" rx="15" ry="5.5" fill="${c}" ${FARM_S}/>
    <circle cx="42" cy="73" r="15" fill="${c}" ${FARM_S}/>
    <ellipse cx="62" cy="80" rx="12" ry="5" fill="${l}"/>
    <g class="fa-head" style="transform-origin:82px 64px">
      <g class="feed-ear" style="transform-origin:84px 34px">
        <ellipse cx="82" cy="19" rx="6.5" ry="17" transform="rotate(-12 82 19)" fill="${c}" ${FARM_S}/>
        <ellipse cx="82" cy="21" rx="3" ry="12" transform="rotate(-12 82 21)" fill="#ffb3c6"/>
      </g>
      <g class="feed-ear" style="transform-origin:94px 34px">
        <ellipse cx="97" cy="18" rx="6.5" ry="17" transform="rotate(14 97 18)" fill="${c}" ${FARM_S}/>
        <ellipse cx="97" cy="20" rx="3" ry="12" transform="rotate(14 97 20)" fill="#ffb3c6"/>
      </g>
      <circle cx="90" cy="46" r="17" fill="${c}" ${FARM_S}/>
      ${farmEye(85, 42)}${farmEye(97, 41)}${farmCheek(84, 53)}
      <circle cx="100" cy="53" r="5" fill="${l}"/><circle cx="107" cy="53" r="5" fill="${l}"/>
      <rect x="101" y="56" width="5.5" height="5" rx="1.2" fill="#fff" stroke="${FARM_OL}" stroke-width="1.3"/>
      <ellipse cx="104" cy="49" rx="3.6" ry="2.6" fill="#ff8fab" stroke="${FARM_OL}" stroke-width="1.2"/>
      <path d="M98 51 L88 49 M98 54 L89 56 M110 51 L118 48 M110 54 L118 56" stroke="${FARM_OL}" stroke-width="1.1" stroke-linecap="round"/>
    </g>
  </svg>`;
}

/** A cheeky monkey with a curly tail and a peachy face. */
function feedMonkeySVG(c, d, l) {
  const face = '#f6cf9f';
  return `<svg viewBox="0 0 120 100" aria-hidden="true">
    ${farmStrokeTail('M30 64 Q8 68 10 48 Q12 34 24 38 Q31 42 25 49', 30, 64, 5, c)}
    ${farmLeg(40, 70, 94, 9, d, 'fa-leg-b')}${farmLeg(72, 70, 94, 9, d, 'fa-leg-a')}
    ${farmLeg(48, 70, 94, 9, c, 'fa-leg-a')}${farmLeg(80, 70, 94, 9, c, 'fa-leg-b')}
    <ellipse cx="58" cy="63" rx="28" ry="17" fill="${c}" ${FARM_S}/>
    <ellipse cx="62" cy="71" rx="15" ry="5.5" fill="${face}"/>
    <g class="fa-head" style="transform-origin:84px 58px">
      <circle cx="75" cy="42" r="8" fill="${c}" ${FARM_S}/><circle cx="75" cy="42" r="4.5" fill="${face}"/>
      <circle cx="91" cy="40" r="19" fill="${c}" ${FARM_S}/>
      <path d="M86 21 q2 -6 7 -4 q-4 1 -3 5" fill="${c}" ${FARM_S}/>
      <ellipse cx="97" cy="48" rx="14" ry="10.5" fill="${face}" ${FARM_S}/>
      <circle cx="90" cy="38" r="7.5" fill="${face}"/><circle cx="101" cy="38" r="7.5" fill="${face}"/>
      ${farmEye(90, 38, 0.9)}${farmEye(101, 38, 0.9)}${farmCheek(89, 50)}
      <ellipse cx="102" cy="46" rx="1.3" ry="1.8" fill="${FARM_OL}"/><ellipse cx="106" cy="46" rx="1.3" ry="1.8" fill="${FARM_OL}"/>
      <path d="M95 52 q6 5 12 0" fill="none" stroke="${FARM_OL}" stroke-width="2" stroke-linecap="round"/>
    </g>
  </svg>`;
}

/** A round, cuddly brown bear. */
function feedBearSVG(c, d, l) {
  const muzzle = '#f1d3a9';
  return `<svg viewBox="0 0 120 100" aria-hidden="true">
    <g class="fa-tail" style="transform-origin:27px 56px"><circle cx="25" cy="55" r="5.5" fill="${c}" ${FARM_S}/></g>
    ${farmLeg(38, 68, 94, 13, d, 'fa-leg-b')}${farmLeg(71, 68, 94, 13, d, 'fa-leg-a')}
    ${farmLeg(47, 68, 94, 13, c, 'fa-leg-a')}${farmLeg(80, 68, 94, 13, c, 'fa-leg-b')}
    <ellipse cx="57" cy="60" rx="33" ry="22" fill="${c}" ${FARM_S}/>
    <ellipse cx="60" cy="73" rx="18" ry="6.5" fill="${l}"/>
    <g class="fa-head" style="transform-origin:86px 58px">
      <circle cx="77" cy="24" r="7.5" fill="${c}" ${FARM_S}/><circle cx="77" cy="24" r="3.8" fill="${muzzle}"/>
      <circle cx="98" cy="22" r="7.5" fill="${c}" ${FARM_S}/><circle cx="98" cy="22" r="3.8" fill="${muzzle}"/>
      <circle cx="89" cy="40" r="20" fill="${c}" ${FARM_S}/>
      <ellipse cx="102" cy="49" rx="11.5" ry="9" fill="${muzzle}" ${FARM_S}/>
      <ellipse cx="109" cy="45" rx="4.6" ry="3.6" fill="#2d1b12"/>
      <path d="M100 54 Q105 57.5 110 53.5" fill="none" stroke="${FARM_OL}" stroke-width="2" stroke-linecap="round"/>
      ${farmEye(85, 36)}${farmEye(97, 35)}${farmCheek(83, 48)}
    </g>
  </svg>`;
}

/**
 * Builds a feeding friend from a FARM_ANIMALS drawing (same names, sounds and
 * Portuguese gender) plus its natural colors and feeding details.
 * @param {string} name - FARM_ANIMALS name
 * @param {object} extra - Colors, favorite food, mouth and cheek positions
 * @returns {object}
 */
function feedFarmFriend(name, extra) {
  const a = FARM_ANIMALS.find(k => k.name === name);
  return Object.assign({ id: name, name: a.name, pt: a.pt, g: a.g, emoji: a.emoji,
    sound: a.sound, ptSound: a.ptSound, bird: !!a.bird, draw: a.draw }, extra);
}

/**
 * The hungry friends. `c`/`d`/`l` = body color and optional darker/lighter
 * shades; `food` = favorite food; `no` = foods it clearly would not eat (the
 * wrong choices); `mouth` = [cx, cy, rx, ry] of the open mouth and `puffs` =
 * [cx, cy, r] cheeks that puff up while chewing (SVG units). `spots` recolors
 * the cow's white patches.
 * @type {Array<object>}
 */
const FEED_FRIENDS = [
  feedFarmFriend('dog', { c: '#d9a066', food: 'bone', no: ['hay', 'grass', 'lettuce', 'corn'],
    mouth: [106, 58, 6, 5], puffs: [[93, 51, 8]] }),
  feedFarmFriend('cat', { c: '#f5a04a', food: 'fish', no: ['hay', 'grass', 'corn', 'carrot', 'banana'],
    mouth: [91, 55.5, 5, 4.5], puffs: [[80, 51, 6], [102, 51, 6]] }),
  feedFarmFriend('pig', { c: '#ffb3c6', food: 'apple', no: ['bone', 'fish', 'hay'],
    mouth: [92, 64, 6, 4.5], puffs: [[80, 57, 7]] }),
  feedFarmFriend('cow', { c: '#fffaf0', d: '#d8cfc0', l: '#ffffff', spots: '#4a3b34', food: 'hay',
    no: ['bone', 'fish', 'honey', 'banana'], mouth: [91, 60, 7, 4.5], puffs: [[77, 48, 5.5], [105, 48, 5.5]] }),
  feedFarmFriend('duck', { c: '#ffd43b', food: 'lettuce', no: ['bone', 'honey', 'banana'],
    mouth: [106, 40.5, 7, 3.2], puffs: [[80, 41, 5.5]] }),
  feedFarmFriend('sheep', { c: '#fbf5e6', d: '#5d4c46', l: '#ffffff', puffC: '#5d4c46', food: 'grass',
    no: ['bone', 'fish', 'honey', 'banana'], mouth: [92.5, 62, 4.5, 3.5], puffs: [[84, 57, 4.5], [101, 57, 4.5]] }),
  feedFarmFriend('chicken', { c: '#fffdf8', d: '#eadcc2', l: '#ffffff', food: 'corn',
    no: ['bone', 'fish', 'honey', 'banana'], mouth: [95, 39.5, 5, 3], puffs: [[73, 42, 4.5]] }),
  { id: 'bunny', name: 'bunny', pt: 'coelho', g: 'm', emoji: '🐰', sound: 'sniff sniff', ptSound: 'snif snif',
    draw: feedBunnySVG, c: '#ece6ef', l: '#ffffff', food: 'carrot', no: ['bone', 'fish', 'honey', 'banana'],
    mouth: [104, 59, 4.5, 4], puffs: [[92, 54, 6]] },
  { id: 'monkey', name: 'monkey', pt: 'macaco', g: 'm', emoji: '🐵', sound: 'ooh ooh ah ah', ptSound: 'u u a a',
    draw: feedMonkeySVG, c: '#9a6440', puffC: '#f6cf9f', food: 'banana', no: ['bone', 'fish', 'hay', 'grass'],
    mouth: [101, 54, 6, 4.5], puffs: [[88, 50, 6]] },
  { id: 'bear', name: 'bear', pt: 'urso', g: 'm', emoji: '🐻', sound: 'grr grr', ptSound: 'grr grr',
    draw: feedBearSVG, c: '#a8703f', food: 'honey', no: ['hay', 'lettuce', 'carrot'],
    mouth: [105, 56, 6, 4.5], puffs: [[90, 51, 7]] },
];

/** Bites that fill a tummy. */
const FEED_BITES = 3;

/** Speech rate for this game: slow and clear for a toddler. */
const FEED_RATE = 0.75;

// ── State ──

/**
 * State for the current round (one hungry animal).
 * phase: 'enter' (walking in) → 'ready' ⇄ 'busy' (a bite or a "no thank
 * you" in progress) → 'full' (dancing, then walking off).
 * @type {{field: HTMLElement, animal: HTMLElement, friend: object, level: number, plates: Array<{food: string, eaten: boolean}>, arrangements: string[][], bites: number, phase: string, anims: Animation[], tickles: number}|null}
 */
let feedState = null;

/** Pending timeouts of the current session (cleared on goHome / new round). */
let feedTimers = [];

/** Id of the previous round's animal, so the same friend doesn't come twice in a row. */
let feedLastId = null;

// ── Helpers ──

/**
 * Runs fn after ms, but only if the same round is still on screen.
 * @param {() => void} fn
 * @param {number} ms
 */
function feedLater(fn, ms) {
  const st = feedState;
  const id = setTimeout(() => {
    feedTimers = feedTimers.filter(x => x !== id);
    if (st && feedState === st) fn();
  }, ms);
  feedTimers.push(id);
}

/** Cancels every pending timeout and running flight animation. */
function feedClearTimers() {
  feedTimers.forEach(clearTimeout);
  feedTimers = [];
  if (feedState) {
    feedState.anims.forEach(a => { try { a.cancel(); } catch (_) { /* ignore */ } });
    feedState.anims = [];
  }
}

/** True while the speech synthesizer is still talking. */
function feedTalking() {
  return Audio_.enabled && typeof speechSynthesis !== 'undefined' && speechSynthesis.speaking;
}

/** Speaks slowly for little ears. */
function feedSay(text) {
  Audio_.speak(text, FEED_RATE);
}

/**
 * Runs fn once the animal has finished talking: after at least minMs, then
 * as soon as speech ends, but never later than maxMs.
 * @param {() => void} fn
 * @param {number} minMs
 * @param {number} maxMs
 */
function feedAfterSpeech(fn, minMs, maxMs) {
  const start = performance.now();
  const check = () => {
    if (performance.now() - start >= maxMs || !feedTalking()) fn();
    else feedLater(check, 120);
  };
  feedLater(check, minMs);
}

/** The animal's sound in the current language ("woof woof" / "au au"). */
function feedSound(f) {
  return lang === 'pt' ? f.ptSound : f.sound;
}

/** "the dog" / "o cachorro" / "a vaca". */
function feedTheName(f) {
  if (lang === 'pt') return `${f.g === 'f' ? 'a' : 'o'} ${f.pt}`;
  return `the ${f.name}`;
}

/** A gender-agreeing string: the feminine variant for female animals in PT. */
function feedT(key, f) {
  return (lang === 'pt' && f.g === 'f') ? t(key + 'F') : t(key);
}

/** "I want a carrot!" in the current language. */
function feedWantText(food) {
  return t('feedWant').replace('%s', lang === 'pt' ? FEED_FOODS[food].pt : FEED_FOODS[food].en);
}

/** Ends a session: stops every timer, animation and voice line of this game. */
function feedEndSession() {
  if (!feedState) return;
  feedClearTimers();
  if (feedState.field && feedState.field.isConnected) feedState.field.remove();
  feedState = null;
  feedLastId = null;
  if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
}

// ── Sounds (no failure buzzer anywhere) ──

/** A rising "whee" as food takes off. */
function feedWhoosh() {
  Audio_.tone(520, 0.1, 'sine', 0.12);
  feedLater(() => Audio_.tone(780, 0.12, 'sine', 0.1), 70);
}

/** One crunchy chomp: a short low noise burst. */
function feedCrunch(i) {
  Audio_.pop(220 + (i % 2) * 90, 0.55);
}

/** A cartoon "gulp". */
function feedGulp() {
  Audio_.tone(240, 0.08, 'sine', 0.22);
  feedLater(() => Audio_.tone(150, 0.14, 'sine', 0.22), 85);
}

/** A tickly "hee-hee-hee" made of tones (does not interrupt speech). */
function feedGiggleTone() {
  [988, 880, 1047, 880].forEach((f, i) => feedLater(() => Audio_.tone(f, 0.07, 'triangle', 0.1), i * 75));
}

/** A soft springy "boing" for food bouncing back to its plate. */
function feedBoing() {
  Audio_.tone(392, 0.12, 'sine', 0.14);
  feedLater(() => Audio_.tone(523, 0.16, 'sine', 0.12), 90);
}

// ── Drawing ──

/**
 * The friend's drawing in natural colors, with an open mouth and puffable
 * cheeks slipped into its fa-head group so they nod along when it chews.
 * @param {object} f - FEED_FRIENDS entry
 * @returns {string} SVG markup
 */
function feedAnimalSVG(f) {
  const d = f.d || farmShade(f.c, -0.28);
  const l = f.l || farmShade(f.c, 0.5);
  let svg = f.draw(f.c, d, l).replace('<svg ', '<svg preserveAspectRatio="xMidYMax meet" ');
  if (f.spots) svg = svg.replace(/fill="#fff" opacity="0\.92"/g, `fill="${f.spots}" opacity="0.9"`);
  const [mx, my, rx, ry] = f.mouth;
  const puffC = f.puffC || f.c;
  const extra =
    f.puffs.map(([x, y, r]) => `<g class="feed-puff"><circle cx="${x}" cy="${y}" r="${r}" fill="${puffC}" stroke="${FARM_OL}" stroke-width="1.5"/>` +
      `<ellipse cx="${x}" cy="${y + r * 0.2}" rx="${r * 0.6}" ry="${r * 0.4}" fill="#ff8fab" opacity="0.8"/></g>`).join('') +
    `<g class="feed-mouth"><ellipse cx="${mx}" cy="${my}" rx="${rx}" ry="${ry}" fill="#6b1d2a" stroke="${FARM_OL}" stroke-width="1.5"/>` +
    `<ellipse cx="${mx}" cy="${my + ry * 0.45}" rx="${rx * 0.62}" ry="${ry * 0.42}" fill="#ff7a93"/></g>`;
  const at = svg.lastIndexOf('</g>');
  return svg.slice(0, at) + extra + svg.slice(at);
}

/** The picnic backdrop: sky, sun, clouds, hills, apple tree, grass, flowers, blanket. */
function feedSceneHTML() {
  let html = '<div class="feed-sky"></div><div class="feed-sun"></div>';
  html += '<div class="farm-cloud fc1"></div><div class="farm-cloud fc2"></div>';
  html += `<svg class="feed-hills" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 20 L0 8 Q18 -1 36 7 Q52 14 68 5 Q84 -2 100 6 L100 20 Z" fill="#8fd17c"/>
      <path d="M0 20 L0 13 Q22 6 44 12 Q62 17 80 10 Q92 6 100 10 L100 20 Z" fill="#6cc35f"/></svg>`;
  html += `<svg class="feed-tree" viewBox="0 0 60 80" aria-hidden="true">
      <rect x="25" y="44" width="10" height="34" rx="3" fill="#8d5a3b" ${FARM_S}/>
      <circle cx="18" cy="34" r="15" fill="#43a047" ${FARM_S}/><circle cx="42" cy="34" r="15" fill="#43a047" ${FARM_S}/>
      <circle cx="30" cy="20" r="17" fill="#4caf50" ${FARM_S}/><circle cx="30" cy="38" r="12" fill="#4caf50"/>
      <circle cx="20" cy="30" r="3" fill="#e53935"/><circle cx="38" cy="22" r="3" fill="#e53935"/><circle cx="42" cy="38" r="3" fill="#e53935"/><circle cx="27" cy="40" r="3" fill="#e53935"/>
    </svg>`;
  html += '<div class="feed-grass"></div>';
  const flowers = ['🌼', '🌷', '🌸', '🌻'];
  for (let i = 0; i < 7; i++) {
    const x = 3 + Math.random() * 94;
    const y = 50 + Math.random() * 14;
    html += `<span class="feed-flower" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%">${flowers[i % flowers.length]}</span>`;
  }
  html += '<div class="feed-blanket"></div><span class="feed-basket">🧺</span>';
  return html;
}

// ── Round ──

/**
 * Sets up a round: picks the hungry friend and the foods (and, for the
 * choice levels, a fresh plate order for each of the three bites), builds
 * the picnic, and walks the animal in.
 */
function feedRound() {
  feedClearTimers();
  const level = getLevel('feed');

  // Don't send the same friend twice in a row. The round must stay
  // reproducible from its seed, so instead of re-rolling inside the round we
  // pick a nearby seed whose first draw is a different friend, and record
  // that seed. Replays (retryId) always keep their recorded seed.
  const meta = currentRoundMeta;
  if (meta && meta.game === 'feed' && !meta.retryId && feedLastId) {
    let s = meta.seed;
    for (let i = 0; i < 16; i++) {
      if (FEED_FRIENDS[Math.floor(mulberry32(s)() * FEED_FRIENDS.length)].id !== feedLastId) break;
      s = (s * 31 + 7 + i) % 0x7fffffff;
    }
    if (s !== meta.seed) {
      meta.seed = s;
      Math.random = mulberry32(s);
    }
  }

  const friend = FEED_FRIENDS[Math.floor(Math.random() * FEED_FRIENDS.length)];
  feedLastId = friend.id;

  let plates;
  const arrangements = [];
  if (level === 0) {
    plates = Array.from({ length: FEED_BITES }, () => ({ food: friend.food, eaten: false }));
  } else {
    const foods = [friend.food, ...shuffle(friend.no).slice(0, level)];
    for (let b = 0; b < FEED_BITES; b++) arrangements.push(shuffle(foods));
    plates = arrangements[0].map(food => ({ food, eaten: false }));
  }

  let html = `<div class="feed-field level-${level + 1}" id="feed-field">${feedSceneHTML()}`;
  html += '<div class="feed-tummy">';
  for (let i = 0; i < FEED_BITES; i++) html += `<span class="feed-slot">${FEED_FOODS[friend.food].emoji}</span>`;
  html += '</div>';
  html += `<div class="feed-animal walking${friend.bird ? ' bird' : ''}">` +
    `<div class="feed-walker"><div class="feed-shadow"></div><div class="feed-body"><div class="feed-jiggle">${feedAnimalSVG(friend)}</div></div></div>` +
    `<div class="feed-bubble"><span>${FEED_FOODS[friend.food].emoji}</span></div></div>`;
  html += `<div class="feed-plates n${plates.length}">`;
  plates.forEach((p, i) => {
    html += `<button class="feed-plate" data-idx="${i}" aria-label="food ${i + 1}">` +
      `<span class="feed-dish"></span><span class="feed-food">${FEED_FOODS[p.food].emoji}</span>` +
      (level > 0 ? `<span class="feed-key">${keycapHTML(String(i + 1))}</span>` : '') + '</button>';
  });
  html += '</div></div>';
  extraArea.innerHTML = html;

  const field = extraArea.querySelector('#feed-field');
  feedState = {
    field, animal: field.querySelector('.feed-animal'), friend, level, plates, arrangements,
    bites: 0, phase: 'enter', anims: [], tickles: 0,
  };
  field.addEventListener('pointerdown', feedPointer);

  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';
  feedRenderPrompt();

  // Pitter-patter footsteps while it walks in
  for (let i = 0; i < 5; i++) feedLater(() => Audio_.tone(i % 2 ? 330 : 262, 0.07, 'sine', 0.1), 150 + i * 280);
  feedLater(feedArrive, 1600);
}

/** Renders the prompt line and the adult-facing key hint for the current language. */
function feedRenderPrompt() {
  const st = feedState;
  if (!st) return;
  const f = st.friend;
  let text;
  if (st.level === 0) {
    text = t('feedFeed').replace('%s', lang === 'pt' ? `${f.g === 'f' ? 'a' : 'o'} ${f.pt}` : f.name);
  } else {
    const food = FEED_FOODS[f.food];
    const phrase = lang === 'pt' ? food.pt : food.en;
    const hl = `<span class="prompt-highlight feed-want">${st.level === 1 ? food.emoji + ' ' : ''}${phrase}</span>`;
    text = t('feedWant').replace('%s', hl);
  }
  promptEmoji.textContent = '';
  promptText.innerHTML = `<span class="feed-prompt-emoji">${f.emoji}</span> ${text} <button class="feed-say" aria-label="say again"></button>`;
  promptText.querySelector('.feed-say').addEventListener('click', feedAsk);
  setKeyHint(st.level === 0 ? t('feedHint1') : t('feedHint2').replace('%d', st.plates.length));
}

/** Re-labels the round in place after a language switch (no restart). */
function feedRelabel() {
  if (!feedState) return;
  feedRenderPrompt();
  if (feedState.phase === 'ready') feedAsk();
}

/** The animal has walked in: it stops, opens its mouth and asks for food. */
function feedArrive() {
  const st = feedState;
  st.animal.classList.remove('walking');
  st.animal.classList.add('hungry');
  if (st.level < 2) st.animal.classList.add('thinking');
  st.phase = 'ready';
  feedAsk();
}

/** Says what the animal wants (speaker button / Space / tapping the bubble). */
function feedAsk() {
  const st = feedState;
  if (!st) return;
  const f = st.friend;
  if (st.level === 0) feedSay(`${t('feedHungry')} ${feedSound(f)}!`);
  else feedSay(`${t('feedHungry')} ${feedWantText(f.food)}`);
}

// ── Input ──

/**
 * Touch/click anywhere on the picnic. Plates feed (or offer) their food, the
 * animal giggles, the thought bubble repeats the wish, and the empty grass
 * sparkles (on Yum Yum it feeds too: every tap feeds).
 * @param {PointerEvent} e
 */
function feedPointer(e) {
  const st = feedState;
  if (!st || inputLocked) return;
  e.preventDefault();
  const plate = e.target.closest('.feed-plate');
  if (plate) { feedChoose(parseInt(plate.dataset.idx), plate); return; }
  if (e.target.closest('.feed-bubble') && st.phase === 'ready' && !feedTalking()) { feedAsk(); return; }
  if (e.target.closest('.feed-animal')) { feedTickle(); return; }
  feedSparkle(e.clientX, e.clientY);
  if (st.level === 0) feedChoose(-1, null);
}

/**
 * Handles every keypress (the engine forwards all keys but Escape).
 * Yum Yum: any key feeds. Choice levels: number keys pick a plate, Space
 * repeats the wish, any other key makes the animal giggle.
 * @param {string} key
 */
function handleFeedKey(key) {
  const st = feedState;
  if (!st) return;
  if (st.level === 0) { feedChoose(-1, null); return; }
  const n = parseInt(key);
  if (n >= 1 && n <= st.plates.length) {
    const plate = st.field.querySelector(`.feed-plate[data-idx="${n - 1}"]`);
    const cap = plate && plate.querySelector('.keycap');
    if (cap) {
      cap.classList.add('pressed-anim');
      setTimeout(() => cap.classList.remove('pressed-anim'), 150);
    }
    feedChoose(n - 1, plate);
    return;
  }
  if (key === ' ') {
    if (st.phase === 'ready') feedAsk();
    else feedFidget(null);
    return;
  }
  feedTickle();
}

/**
 * A plate was chosen (idx -1 = "feed me the next food" on Yum Yum). While the
 * animal is busy, extra taps only get a small instant wiggle.
 * @param {number} idx
 * @param {HTMLElement|null} plateEl
 */
function feedChoose(idx, plateEl) {
  const st = feedState;
  if (st.phase !== 'ready') { feedFidget(plateEl); return; }
  if (st.level === 0) {
    // Every tap feeds: an empty plate (or the grass) serves the next food left
    if (idx < 0 || st.plates[idx].eaten) idx = st.plates.findIndex(p => !p.eaten);
    if (idx < 0) { feedFidget(plateEl); return; }
    feedBite(idx);
    return;
  }
  if (st.plates[idx].food === st.friend.food) feedBite(idx);
  else feedNope(idx);
}

/** Small instant reaction for taps while the animal is busy: a wiggle and a tick. */
function feedFidget(plateEl) {
  const el = plateEl || feedState.animal.querySelector('.feed-jiggle');
  el.classList.remove('wiggle');
  void el.offsetWidth;
  el.classList.add('wiggle');
  Audio_.tap();
}

/**
 * Tapping the animal: it giggles and wiggles, and says its sound unless it
 * is already talking (speech is never cut off).
 */
function feedTickle() {
  const st = feedState;
  const a = st.animal;
  a.classList.remove('giggle');
  void a.offsetWidth;
  a.classList.add('giggle');
  feedGiggleTone();
  if (st.phase === 'ready' && !feedTalking()) {
    st.tickles++;
    feedSay(`${feedSound(st.friend)}!`);
  }
  feedLater(() => a.classList.remove('giggle'), 600);
}

/** A twinkle where the grass was tapped. */
function feedSparkle(cx, cy) {
  const st = feedState;
  const p = feedFieldPoint(cx, cy);
  const s = document.createElement('span');
  s.className = 'feed-sparkle';
  s.textContent = ['✨', '⭐', '💫'][Math.floor(Math.random() * 3)];
  s.style.left = p.x + 'px';
  s.style.top = p.y + 'px';
  st.field.appendChild(s);
  Audio_.tone(1175 + Math.random() * 400, 0.12, 'sine', 0.08);
  setTimeout(() => s.remove(), 800);
}

// ── Geometry ──

/** Converts viewport coordinates to the field's positioning box. */
function feedFieldPoint(cx, cy) {
  const field = feedState.field;
  const r = field.getBoundingClientRect();
  return { x: cx - r.left - field.clientLeft, y: cy - r.top - field.clientTop };
}

/** The open mouth's center, in field coordinates. */
function feedMouthPoint() {
  const st = feedState;
  const svg = st.animal.querySelector('.feed-body svg');
  const r = svg.getBoundingClientRect();
  const s = Math.min(r.width / 120, r.height / 100);
  const ox = (r.width - 120 * s) / 2, oy = r.height - 100 * s; // xMidYMax meet
  return feedFieldPoint(r.left + ox + st.friend.mouth[0] * s, r.top + oy + st.friend.mouth[1] * s);
}

/**
 * Flies a copy of a plate's food along an arc (Web Animations API).
 * @param {HTMLElement} foodEl - The food on its plate
 * @param {{x: number, y: number}} to - Target in field coordinates
 * @param {number} reach - How far along the arc to go (1 = all the way; less = hop and come back)
 * @param {number} ms - Duration
 * @param {() => void} done
 */
function feedFly(foodEl, to, reach, ms, done) {
  const st = feedState;
  const r = foodEl.getBoundingClientRect();
  const from = feedFieldPoint(r.left + r.width / 2, r.top + r.height / 2);
  const fly = document.createElement('span');
  fly.className = 'feed-fly';
  fly.textContent = foodEl.textContent;
  fly.style.fontSize = getComputedStyle(foodEl).fontSize;
  fly.style.left = from.x + 'px';
  fly.style.top = from.y + 'px';
  st.field.appendChild(fly);

  const lift = Math.max(60, st.field.clientHeight * 0.18);
  const cx = (from.x + to.x) / 2, cy = Math.min(from.y, to.y) - lift;
  const point = u => ({
    x: (1 - u) * (1 - u) * from.x + 2 * (1 - u) * u * cx + u * u * to.x - from.x,
    y: (1 - u) * (1 - u) * from.y + 2 * (1 - u) * u * cy + u * u * to.y - from.y,
  });
  const frames = [];
  const N = 12;
  if (reach >= 1) {
    for (let i = 0; i <= N; i++) {
      const u = i / N, p = point(u);
      frames.push({ transform: `translate(-50%, -50%) translate(${p.x}px, ${p.y}px) scale(${1 - 0.6 * u}) rotate(${-25 * u}deg)` });
    }
  } else {
    // Hop toward the animal, then bounce back home with a little squash
    for (let i = 0; i <= N; i++) {
      const u = reach * Math.sin((i / N) * Math.PI), p = point(u);
      frames.push({ transform: `translate(-50%, -50%) translate(${p.x}px, ${p.y}px) scale(${1 - 0.25 * u}) rotate(${(i % 2 ? 12 : -12) * u}deg)` });
    }
    frames.push({ transform: 'translate(-50%, -50%) scale(1.15, 0.85)' });
    frames.push({ transform: 'translate(-50%, -50%) scale(1)' });
  }
  const anim = fly.animate(frames, { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
  st.anims.push(anim);
  anim.onfinish = () => {
    st.anims = st.anims.filter(a => a !== anim);
    fly.remove();
    if (feedState === st) done();
  };
  anim.oncancel = () => fly.remove();
}

// ── Eating ──

/**
 * The right food: it flies into the open mouth, the animal chomps it with
 * crunchy pops and puffed cheeks, says "Yum yum!" and its sound, and a slot
 * of the tummy meter fills. Three bites make it full.
 * @param {number} idx - Plate index
 */
function feedBite(idx) {
  const st = feedState;
  st.phase = 'busy';
  const plate = st.field.querySelector(`.feed-plate[data-idx="${idx}"]`);
  const foodEl = plate.querySelector('.feed-food');
  st.plates[idx].eaten = true;
  foodEl.classList.add('gone');
  const a = st.animal;
  a.classList.remove('hungry', 'giggle');
  a.classList.add('open');
  feedWhoosh();

  feedFly(foodEl, feedMouthPoint(), 1, 650, () => {
    a.classList.remove('open');
    a.classList.add('chomp');
    for (let i = 0; i < 4; i++) feedLater(() => feedCrunch(i), i * 260);
    feedCrumbs();
    st.bites++;
    const slot = st.field.querySelectorAll('.feed-slot')[st.bites - 1];
    feedLater(() => {
      if (slot) slot.classList.add('filled');
      Audio_.tone(660 + st.bites * 110, 0.14, 'triangle', 0.14);
    }, 300);
    if (st.level === 0) plate.classList.add('empty');

    const last = st.bites >= FEED_BITES;
    if (!last) feedLater(() => feedSay(`${t('feedYum')} ${feedSound(st.friend)}!`), 350);
    feedLater(() => {
      a.classList.remove('chomp');
      feedGulp();
      if (last) { feedFull(); return; }
      if (st.level > 0) feedRefill();
      a.classList.add('hungry');
      // The next bite waits until the animal has finished talking
      feedAfterSpeech(() => { st.phase = 'ready'; }, 150, 2600);
    }, 1100);
  });
}

/** Choice levels: the eaten food reappears and the plates take the next bite's order. */
function feedRefill() {
  const st = feedState;
  const order = st.arrangements[Math.min(st.bites, FEED_BITES - 1)];
  st.plates = order.map(food => ({ food, eaten: false }));
  st.field.querySelectorAll('.feed-plate').forEach((plate, i) => {
    const el = plate.querySelector('.feed-food');
    el.textContent = FEED_FOODS[order[i]].emoji;
    el.classList.remove('gone', 'refill');
    void el.offsetWidth;
    el.classList.add('refill');
  });
}

/** A few crumbs tumble from the mouth while chewing. */
function feedCrumbs() {
  const st = feedState;
  const m = feedMouthPoint();
  const color = FEED_FOODS[st.friend.food].crumb;
  for (let i = 0; i < 6; i++) {
    const c = document.createElement('span');
    c.className = 'feed-crumb';
    c.style.left = (m.x + (Math.random() - 0.5) * 16) + 'px';
    c.style.top = m.y + 'px';
    c.style.background = color;
    c.style.setProperty('--dx', ((Math.random() - 0.5) * 60).toFixed(0) + 'px');
    c.style.animationDelay = (i * 0.12) + 's';
    st.field.appendChild(c);
    setTimeout(() => c.remove(), 1600);
  }
}

/**
 * The wrong food (choice levels): it hops toward the animal, which gently
 * shakes its head — "No thank you! I want a carrot!" — and bounces back to
 * its plate. One resetStreak() per wrong pick; no buzzer.
 * @param {number} idx - Plate index
 */
function feedNope(idx) {
  const st = feedState;
  st.phase = 'busy';
  resetStreak();
  const plate = st.field.querySelector(`.feed-plate[data-idx="${idx}"]`);
  const foodEl = plate.querySelector('.feed-food');
  foodEl.classList.add('gone');
  const a = st.animal;
  a.classList.remove('hungry', 'giggle');
  Audio_.tone(600, 0.1, 'sine', 0.1);

  feedLater(() => {
    a.classList.add('nope');
    const bubble = a.querySelector('.feed-bubble');
    bubble.classList.remove('wiggle');
    void bubble.offsetWidth;
    bubble.classList.add('wiggle');
  }, 300);
  feedLater(() => feedSay(`${feedT('feedNoThanks', st.friend)} ${feedWantText(st.friend.food)}`), 250);
  feedFly(foodEl, feedMouthPoint(), 0.45, 900, () => {
    foodEl.classList.remove('gone');
    feedBoing();
  });
  feedLater(() => {
    a.classList.remove('nope');
    a.classList.add('hungry');
    feedAfterSpeech(() => { st.phase = 'ready'; }, 100, 3000);
  }, 1000);
}

/** Floats hearts up from the animal. */
function feedHearts(n) {
  const st = feedState;
  const r = st.animal.getBoundingClientRect();
  const hearts = ['💖', '💛', '💚', '💙', '💜', '🧡'];
  for (let i = 0; i < n; i++) {
    const p = feedFieldPoint(r.left + r.width * (0.2 + 0.6 * Math.random()), r.top + r.height * (0.15 + 0.3 * Math.random()));
    const h = document.createElement('span');
    h.className = 'feed-heart';
    h.textContent = hearts[i % hearts.length];
    h.style.left = p.x + 'px';
    h.style.top = p.y + 'px';
    h.style.animationDelay = (i * 0.12) + 's';
    st.field.appendChild(h);
    setTimeout(() => h.remove(), 2000 + i * 120);
  }
}

/**
 * Tummy full: a happy dance, hearts, "Yum yum! I'm full! Thank you! Moo!",
 * a star, and the animal walks off so the next hungry friend can come.
 */
function feedFull() {
  const st = feedState;
  st.phase = 'full';
  const a = st.animal;
  a.classList.remove('hungry', 'thinking', 'giggle');
  a.classList.add('full');
  st.field.querySelector('.feed-tummy').classList.add('full');
  feedHearts(8);
  Audio_.correct();
  feedLater(() => Audio_.melody([[523, 1], [659, 1], [784, 1], [659, 1], [784, 1], [1047, 2]], 0.13, 0.14), 250);
  feedSay(`${t('feedYum')} ${feedT('feedFull', st.friend)} ${feedSound(st.friend)}!`);
  showCelebration();

  // The final star hands over to the engine's grand finale, which speaks
  // too — so let the animal finish its thank-you first.
  if (stars + 1 >= MAX_STARS) {
    inputLocked = true;
    feedAfterSpeech(earnStar, 1600, 3800);
    return;
  }
  earnStar();
  feedAfterSpeech(() => {
    a.classList.remove('full');
    a.classList.add('leaving');
    for (let i = 0; i < 4; i++) feedLater(() => Audio_.tone(i % 2 ? 330 : 262, 0.07, 'sine', 0.1), i * 280);
    feedLater(() => nextRound(), 1300);
  }, 2200, 4500);
}

updateHomeLevelBadges();
