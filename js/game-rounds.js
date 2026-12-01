// ============================================
// Game Data & Round Functions
// ============================================

/**
 * Returns a bilingual choice label. In PT mode shows the PT name
 * with the EN name below; in EN mode shows only the EN name.
 * @param {string} en - English name
 * @param {string} [pt] - Portuguese name (optional)
 * @returns {string} HTML string for the label
 */
function bilingualLabel(en, pt) {
  if (lang === 'pt' && pt) {
    return `<span class="choice-label">${pt}<span class="choice-label-alt">${en}</span></span>`;
  }
  return `<span class="choice-label">${en}</span>`;
}

// ── COLORS ──

/**
 * Color data for the Colors game mode.
 * @type {Array<{name: string, hex: string}>}
 */
const COLORS_BASIC = [
  { name: 'red', pt: 'vermelho', hex: '#e74c3c' },
  { name: 'blue', pt: 'azul', hex: '#3498db' },
  { name: 'yellow', pt: 'amarelo', hex: '#f1c40f' },
  { name: 'green', pt: 'verde', hex: '#2ecc71' },
  { name: 'orange', pt: 'laranja', hex: '#e67e22' },
  { name: 'purple', pt: 'roxo', hex: '#9b59b6' },
  { name: 'pink', pt: 'rosa', hex: '#ff6b9d' },
  { name: 'brown', pt: 'marrom', hex: '#8B4513' },
];

/**
 * Advanced colors added at 5+ stars for extra challenge.
 * @type {Array<{name: string, hex: string}>}
 */
const COLORS_ADVANCED = [
  { name: 'teal', pt: 'azul-petr\u00F3leo', hex: '#008080' },
  { name: 'coral', pt: 'coral', hex: '#FF7F50' },
  { name: 'navy', pt: 'azul-marinho', hex: '#001F3F' },
  { name: 'lavender', pt: 'lavanda', hex: '#B57EDC' },
  { name: 'maroon', pt: 'bord\u00F4', hex: '#800000' },
  { name: 'lime', pt: 'lima', hex: '#32CD32' },
  { name: 'cyan', pt: 'ciano', hex: '#00BCD4' },
  { name: 'gold', pt: 'dourado', hex: '#FFD700' },
  { name: 'magenta', pt: 'magenta', hex: '#FF00FF' },
  { name: 'peach', pt: 'p\u00EAssego', hex: '#FFCBA4' },
  { name: 'olive', pt: 'oliva', hex: '#808000' },
  { name: 'salmon', pt: 'salm\u00E3o', hex: '#FA8072' },
  { name: 'indigo', pt: '\u00EDndigo', hex: '#4B0082' },
  { name: 'crimson', pt: 'carmesim', hex: '#DC143C' },
  { name: 'turquoise', pt: 'turquesa', hex: '#40E0D0' },
  { name: 'tan', pt: 'bege', hex: '#D2B48C' },
];

/**
 * Sets up a Colors round: picks a target color, shows 4 swatch choices,
 * maps keys 1-4 to choices, and speaks the prompt.
 * Level 0: 8 basic colors, Level 1: 24 colors, Level 2: 24 + reverse (show swatch, name the color)
 */
function colorsRound() {
  const level = getLevel('colors');
  const colorPool = level === 0 ? COLORS_BASIC : [...COLORS_BASIC, ...COLORS_ADVANCED];
  const correct = colorPool[Math.floor(Math.random() * colorPool.length)];
  const options = pickN(colorPool, 4, correct);
  const correctIdx = options.indexOf(correct);

  const displayName = lang === 'pt' ? correct.pt : correct.name;

  // Level 2: reverse mode — show the swatch, pick the name
  if (level === 2) {
    promptEmoji.textContent = '\uD83C\uDFA8';
    promptText.innerHTML = `${t('nameColor')}`;
    extraArea.innerHTML = `<div style="display:flex;justify-content:center;margin:8px 0 12px;"><div class="color-swatch-big" style="background:${correct.hex}"></div></div>`;

    activeKeyMap = {};
    choicesEl.className = 'choices';
    choicesEl.innerHTML = '';
    options.forEach((c, i) => {
      const keyNum = String(i + 1);
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.dataset.key = keyNum;
      btn.innerHTML = `${bilingualLabel(c.name, c.pt)}<span class="choice-keycap">${keycapHTML(keyNum)}</span>`;
      btn.addEventListener('click', () => handleAnswer(i, correctIdx));
      choicesEl.appendChild(btn);
      activeKeyMap[keyNum] = i;
    });
    correctKey = String(correctIdx + 1);

    setKeyHint(lang === 'pt' ? 'Qual \u00E9 essa cor?' : 'What color is this?');
    setTimeout(() => Audio_.speak(lang === 'pt' ? 'Qual \u00E9 essa cor?' : 'What color is this?'), 300);
    return;
  }

  // Level 0 & 1: standard — show name, pick the swatch
  promptEmoji.textContent = '\uD83C\uDFA8';
  promptText.innerHTML = `${t('find')} <span class="prompt-highlight" style="background:${correct.hex}; color:white;">${displayName}</span>!`;
  extraArea.innerHTML = '';

  activeKeyMap = {};
  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';
  options.forEach((c, i) => {
    const keyNum = String(i + 1);
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.dataset.key = keyNum;
    btn.innerHTML = `<div class="color-swatch" style="background:${c.hex}"></div>${bilingualLabel(c.name, c.pt)}<span class="choice-keycap">${keycapHTML(keyNum)}</span>`;
    btn.addEventListener('click', () => handleAnswer(i, correctIdx));
    choicesEl.appendChild(btn);
    activeKeyMap[keyNum] = i;
  });
  correctKey = String(correctIdx + 1);

  setKeyHint(`${t('find')} ${displayName}!`);
  setTimeout(() => Audio_.speak(`${t('find')} ${displayName}!`), 300);
}

// ── SHAPES ──

/**
 * Shape data for the Shapes game mode, each with an inline SVG.
 * @type {Array<{name: string, svg: string}>}
 */
const SHAPES_DATA = [
  { name: 'circle', pt: 'círculo', svg: `<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="35" fill="#4dc9f6"/></svg>` },
  { name: 'square', pt: 'quadrado', svg: `<svg viewBox="0 0 80 80"><rect x="8" y="8" width="64" height="64" rx="4" fill="#2ecc71"/></svg>` },
  { name: 'triangle', pt: 'triângulo', svg: `<svg viewBox="0 0 80 80"><polygon points="40,5 75,75 5,75" fill="#f1c40f"/></svg>` },
  { name: 'star', pt: 'estrela', svg: `<svg viewBox="0 0 80 80"><polygon points="40,5 50,30 78,30 55,48 63,75 40,58 17,75 25,48 2,30 30,30" fill="#e67e22"/></svg>` },
  { name: 'heart', pt: 'coração', svg: `<svg viewBox="0 0 80 80"><path d="M40,72 C20,50 5,35 5,22 C5,12 13,4 23,4 C30,4 36,8 40,14 C44,8 50,4 57,4 C67,4 75,12 75,22 C75,35 60,50 40,72Z" fill="#e74c3c"/></svg>` },
  { name: 'hexagon', pt: 'hexágono', svg: `<svg viewBox="0 0 80 80"><polygon points="20,10 60,10 70,40 60,70 20,70 10,40" fill="#9b59b6"/></svg>` },
];

/**
 * Sets up a Shapes round: picks a target shape, shows 4 SVG choices,
 * maps keys 1-4 to choices, and speaks the prompt.
 */
function shapesRound() {
  const correct = SHAPES_DATA[Math.floor(Math.random() * SHAPES_DATA.length)];
  const options = pickN(SHAPES_DATA, 4, correct);
  const correctIdx = options.indexOf(correct);

  const displayName = lang === 'pt' ? correct.pt : correct.name;
  const shapePrompt = lang === 'pt' ? `${t('find')} <b>${displayName}</b>!` : `${t('findThe')} <b>${displayName}</b>!`;
  promptEmoji.textContent = '\uD83D\uDD37';
  promptText.innerHTML = shapePrompt;
  extraArea.innerHTML = '';

  activeKeyMap = {};
  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';
  options.forEach((s, i) => {
    const keyNum = String(i + 1);
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.dataset.key = keyNum;
    btn.innerHTML = `<div class="shape-visual">${s.svg}</div>${bilingualLabel(s.name, s.pt)}<span class="choice-keycap">${keycapHTML(keyNum)}</span>`;
    btn.addEventListener('click', () => handleAnswer(i, correctIdx));
    choicesEl.appendChild(btn);
    activeKeyMap[keyNum] = i;
  });
  correctKey = String(correctIdx + 1);

  const shapeHint = lang === 'pt' ? `${t('find')} ${displayName}!` : `${t('findThe')} ${displayName}?`;
  setKeyHint(shapeHint);
  setTimeout(() => Audio_.speak(lang === 'pt' ? `${t('find')} ${displayName}!` : `${t('findThe')} ${displayName}!`), 300);
}

// ── COUNTING ──

/**
 * Emoji pool for the counting game's visual items.
 * @type {string[]}
 */
const COUNT_EMOJIS = ['🍎', '🐱', '⭐', '🌸', '🐟', '🎈', '🍪', '🦋', '🐸', '🍌'];

/**
 * Target + distractor emoji sets for Count Level 1 (moving mix).
 */
const COUNT_MOVING_SETS = [
  { target: '🦋', targetName: 'butterflies', targetPt: 'borboletas', distractor: '🐝' },
  { target: '🐟', targetName: 'fish', targetPt: 'peixes', distractor: '🐙' },
  { target: '⭐', targetName: 'stars', targetPt: 'estrelas', distractor: '🌙' },
  { target: '🍎', targetName: 'apples', targetPt: 'maçãs', distractor: '🍊' },
  { target: '🐱', targetName: 'cats', targetPt: 'gatos', distractor: '🐕' },
  { target: '🌸', targetName: 'flowers', targetPt: 'flores', distractor: '🍃' },
  { target: '🐸', targetName: 'frogs', targetPt: 'sapos', distractor: '🐢' },
  { target: '🎈', targetName: 'balloons', targetPt: 'balões', distractor: '🪁' },
];

/**
 * Geometry shape data shared between Count Level 2 and Geometry game.
 */
const GEOMETRY_SHAPES = [
  {
    name: 'circle', pt: 'círculo', sides: 0, corners: 0, color: '#4dc9f6',
    svg: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="#4dc9f6" stroke="#fff" stroke-width="2"/></svg>',
    svgVertices: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="#4dc9f6" stroke="#fff" stroke-width="2"/></svg>',
    factEn: 'A circle has no straight sides — it curves forever!',
    factPt: 'Um círculo não tem lados retos — ele curva para sempre!',
  },
  {
    name: 'triangle', pt: 'triângulo', sides: 3, corners: 3, color: '#f1c40f',
    svg: '<svg viewBox="0 0 100 100"><polygon points="50,8 92,88 8,88" fill="#f1c40f" stroke="#fff" stroke-width="2"/></svg>',
    svgVertices: '<svg viewBox="0 0 100 100"><polygon points="50,8 92,88 8,88" fill="#f1c40f" stroke="#fff" stroke-width="2"/><circle cx="50" cy="8" r="5" fill="white"/><circle cx="92" cy="88" r="5" fill="white"/><circle cx="8" cy="88" r="5" fill="white"/></svg>',
    factEn: 'Tri means 3 — a triangle has 3 sides and 3 corners!',
    factPt: 'Tri quer dizer 3 — um triângulo tem 3 lados e 3 cantos!',
  },
  {
    name: 'square', pt: 'quadrado', sides: 4, corners: 4, color: '#2ecc71',
    svg: '<svg viewBox="0 0 100 100"><rect x="12" y="12" width="76" height="76" rx="2" fill="#2ecc71" stroke="#fff" stroke-width="2"/></svg>',
    svgVertices: '<svg viewBox="0 0 100 100"><rect x="12" y="12" width="76" height="76" rx="2" fill="#2ecc71" stroke="#fff" stroke-width="2"/><circle cx="12" cy="12" r="5" fill="white"/><circle cx="88" cy="12" r="5" fill="white"/><circle cx="88" cy="88" r="5" fill="white"/><circle cx="12" cy="88" r="5" fill="white"/></svg>',
    factEn: 'All 4 sides of a square are exactly the same length!',
    factPt: 'Todos os 4 lados de um quadrado são do mesmo tamanho!',
  },
  {
    name: 'rectangle', pt: 'retângulo', sides: 4, corners: 4, color: '#e67e22',
    svg: '<svg viewBox="0 0 100 100"><rect x="8" y="22" width="84" height="56" rx="2" fill="#e67e22" stroke="#fff" stroke-width="2"/></svg>',
    svgVertices: '<svg viewBox="0 0 100 100"><rect x="8" y="22" width="84" height="56" rx="2" fill="#e67e22" stroke="#fff" stroke-width="2"/><circle cx="8" cy="22" r="5" fill="white"/><circle cx="92" cy="22" r="5" fill="white"/><circle cx="92" cy="78" r="5" fill="white"/><circle cx="8" cy="78" r="5" fill="white"/></svg>',
    factEn: 'A rectangle has 2 long sides and 2 short sides!',
    factPt: 'Um retângulo tem 2 lados longos e 2 lados curtos!',
  },
  {
    name: 'pentagon', pt: 'pentágono', sides: 5, corners: 5, color: '#9b59b6',
    svg: '<svg viewBox="0 0 100 100"><polygon points="50,8 95,38 77,88 23,88 5,38" fill="#9b59b6" stroke="#fff" stroke-width="2"/></svg>',
    svgVertices: '<svg viewBox="0 0 100 100"><polygon points="50,8 95,38 77,88 23,88 5,38" fill="#9b59b6" stroke="#fff" stroke-width="2"/><circle cx="50" cy="8" r="5" fill="white"/><circle cx="95" cy="38" r="5" fill="white"/><circle cx="77" cy="88" r="5" fill="white"/><circle cx="23" cy="88" r="5" fill="white"/><circle cx="5" cy="38" r="5" fill="white"/></svg>',
    factEn: 'Penta means 5 — like the Pentagon building in Washington!',
    factPt: 'Penta quer dizer 5 — como o prédio Pentágono!',
  },
  {
    name: 'diamond', pt: 'diamante', sides: 4, corners: 4, color: '#a855f7',
    svg: '<svg viewBox="0 0 100 100"><polygon points="50,8 92,50 50,92 8,50" fill="#a855f7" stroke="#fff" stroke-width="2"/></svg>',
    svgVertices: '<svg viewBox="0 0 100 100"><polygon points="50,8 92,50 50,92 8,50" fill="#a855f7" stroke="#fff" stroke-width="2"/><circle cx="50" cy="8" r="5" fill="white"/><circle cx="92" cy="50" r="5" fill="white"/><circle cx="50" cy="92" r="5" fill="white"/><circle cx="8" cy="50" r="5" fill="white"/></svg>',
    factEn: 'A diamond is a square turned sideways — 4 equal sides!',
    factPt: 'Um diamante é um quadrado virado de lado — 4 lados iguais!',
  },
  {
    name: 'hexagon', pt: 'hexágono', sides: 6, corners: 6, color: '#e74c3c',
    svg: '<svg viewBox="0 0 100 100"><polygon points="50,5 93,27 93,73 50,95 7,73 7,27" fill="#e74c3c" stroke="#fff" stroke-width="2"/></svg>',
    svgVertices: '<svg viewBox="0 0 100 100"><polygon points="50,5 93,27 93,73 50,95 7,73 7,27" fill="#e74c3c" stroke="#fff" stroke-width="2"/><circle cx="50" cy="5" r="5" fill="white"/><circle cx="93" cy="27" r="5" fill="white"/><circle cx="93" cy="73" r="5" fill="white"/><circle cx="50" cy="95" r="5" fill="white"/><circle cx="7" cy="73" r="5" fill="white"/><circle cx="7" cy="27" r="5" fill="white"/></svg>',
    factEn: 'Hexa means 6 — honeycombs are hexagons!',
    factPt: 'Hexa quer dizer 6 — favos de mel são hexágonos!',
  },
];

/** Count round dispatcher. */
function countRound() {
  const level = getLevel('count');
  if (level === 0) return countRoundStatic();
  if (level === 1) return countRoundMoving();
  return countRoundShapes();
}

/** Count Level 0: Static single-emoji counting 1-10. */
function countRoundStatic() {
  const correctCount = Math.floor(Math.random() * 10) + 1;
  const emoji = COUNT_EMOJIS[Math.floor(Math.random() * COUNT_EMOJIS.length)];

  const allNums = [];
  const lo = Math.max(1, correctCount - 2);
  const hi = Math.min(10, correctCount + 2);
  for (let i = lo; i <= hi; i++) allNums.push(i);
  if (!allNums.includes(correctCount)) allNums.push(correctCount);
  const options = pickN(allNums, 4, correctCount);
  const correctIdx = options.indexOf(correctCount);

  promptEmoji.textContent = '🔢';
  promptText.innerHTML = `${t('howMany')}?`;

  extraArea.innerHTML = '<div class="count-items" id="count-items"></div>';
  const container = document.getElementById('count-items');
  for (let i = 0; i < correctCount; i++) {
    const item = document.createElement('span');
    item.className = 'count-item';
    item.textContent = emoji;
    item.style.animationDelay = (i * 0.05) + 's';
    container.appendChild(item);
  }

  activeKeyMap = {};
  choicesEl.className = 'choices number-choices';
  choicesEl.innerHTML = '';

  const useDirectKeys = options.every(n => n <= 9);
  options.forEach((n, i) => {
    const keyStr = useDirectKeys ? String(n) : String(i + 1);
    const btn = document.createElement('button');
    btn.className = 'choice-btn number-btn';
    btn.dataset.key = keyStr;
    btn.innerHTML = `<span class="choice-visual">${n}</span><span class="choice-keycap">${keycapHTML(keyStr)}</span>`;
    btn.addEventListener('click', () => handleAnswer(i, correctIdx));
    choicesEl.appendChild(btn);
    activeKeyMap[keyStr] = i;
  });
  correctKey = useDirectKeys ? String(correctCount) : String(correctIdx + 1);

  setKeyHint(t('countThem'));
  setTimeout(() => Audio_.speak(t('countSpeak')), 300);
}

/** Count Level 1: Moving mixed icons — count one kind with distractors. */
function countRoundMoving() {
  const set = COUNT_MOVING_SETS[Math.floor(Math.random() * COUNT_MOVING_SETS.length)];
  const targetCount = Math.floor(Math.random() * 5) + 2; // 2-6
  const distractorCount = Math.floor(Math.random() * 3) + 1; // 1-3
  const targetName = lang === 'pt' ? set.targetPt : set.targetName;

  const allNums = [];
  const lo = Math.max(1, targetCount - 2);
  const hi = Math.min(9, targetCount + 2);
  for (let i = lo; i <= hi; i++) allNums.push(i);
  if (!allNums.includes(targetCount)) allNums.push(targetCount);
  const options = pickN(allNums, 4, targetCount);
  const correctIdx = options.indexOf(targetCount);

  promptEmoji.textContent = set.target;
  promptText.innerHTML = t('howManyShapes').replace('%s', targetName) + '?';

  const floatClasses = ['countFloat1','countFloat2','countFloat3','countFloat4','countFloat5','countFloat6'];
  let arenaHTML = '<div class="count-target-label"><span class="target-emoji">' + set.target + '</span> ' + t('countMovingHint').replace('%s', targetName) + '</div>';
  arenaHTML += '<div class="count-arena">';
  for (let i = 0; i < targetCount; i++) {
    const left = 10 + Math.random() * 70;
    const top = 10 + Math.random() * 60;
    const anim = floatClasses[i % floatClasses.length];
    const delay = (Math.random() * 2).toFixed(1);
    const dur = (2.5 + Math.random() * 1.5).toFixed(1);
    arenaHTML += '<span class="count-arena-item" style="left:' + left + '%;top:' + top + '%;animation-name:' + anim + ';animation-delay:' + delay + 's;animation-duration:' + dur + 's">' + set.target + '</span>';
  }
  for (let i = 0; i < distractorCount; i++) {
    const left = 10 + Math.random() * 70;
    const top = 10 + Math.random() * 60;
    const anim = floatClasses[(targetCount + i) % floatClasses.length];
    const delay = (Math.random() * 2).toFixed(1);
    const dur = (2.5 + Math.random() * 1.5).toFixed(1);
    arenaHTML += '<span class="count-arena-item distractor" style="left:' + left + '%;top:' + top + '%;animation-name:' + anim + ';animation-delay:' + delay + 's;animation-duration:' + dur + 's">' + set.distractor + '</span>';
  }
  arenaHTML += '</div>';
  extraArea.innerHTML = arenaHTML;

  activeKeyMap = {};
  choicesEl.className = 'choices number-choices';
  choicesEl.innerHTML = '';
  options.forEach((n, i) => {
    const keyStr = String(n);
    const btn = document.createElement('button');
    btn.className = 'choice-btn number-btn';
    btn.dataset.key = keyStr;
    btn.innerHTML = `<span class="choice-visual">${n}</span><span class="choice-keycap">${keycapHTML(keyStr)}</span>`;
    btn.addEventListener('click', () => handleAnswer(i, correctIdx));
    choicesEl.appendChild(btn);
    activeKeyMap[keyStr] = i;
  });
  correctKey = String(targetCount);

  setKeyHint(t('countMovingHint').replace('%s', targetName));
  setTimeout(() => Audio_.speak(t('countMovingSpeak').replace('%s', targetName)), 300);
}

/** Count Level 2: Shape counting + sides questions. */
function countRoundShapes() {
  if (Math.random() < 0.5) {
    // Mode A: Count shapes
    const shapesWithSides = GEOMETRY_SHAPES.filter(s => s.sides > 0);
    const target = shapesWithSides[Math.floor(Math.random() * shapesWithSides.length)];
    const targetCount = Math.floor(Math.random() * 4) + 2;
    const otherShapes = shapesWithSides.filter(s => s.name !== target.name);
    const distractorCount = Math.floor(Math.random() * 3) + 1;
    const targetName = lang === 'pt' ? target.pt + 's' : target.name + 's';

    let items = [];
    for (let i = 0; i < targetCount; i++) items.push({ svg: target.svg, isTarget: true });
    for (let i = 0; i < distractorCount; i++) {
      const d = otherShapes[Math.floor(Math.random() * otherShapes.length)];
      items.push({ svg: d.svg, isTarget: false });
    }
    items = shuffle(items);

    let html = '<div class="count-shapes-area">';
    items.forEach((item, i) => {
      html += '<div class="count-shape-item" style="animation-delay:' + (i * 0.06) + 's">' + item.svg + '</div>';
    });
    html += '</div>';

    promptEmoji.textContent = '📐';
    promptText.innerHTML = t('howManyShapes').replace('%s', targetName) + '?';
    extraArea.innerHTML = html;

    const allNums = [];
    const lo = Math.max(1, targetCount - 2);
    const hi = Math.min(9, targetCount + 2);
    for (let i = lo; i <= hi; i++) allNums.push(i);
    if (!allNums.includes(targetCount)) allNums.push(targetCount);
    const options = pickN(allNums, 4, targetCount);
    const correctIdx = options.indexOf(targetCount);

    activeKeyMap = {};
    choicesEl.className = 'choices number-choices';
    choicesEl.innerHTML = '';
    options.forEach((n, i) => {
      const keyStr = String(n);
      const btn = document.createElement('button');
      btn.className = 'choice-btn number-btn';
      btn.dataset.key = keyStr;
      btn.innerHTML = `<span class="choice-visual">${n}</span><span class="choice-keycap">${keycapHTML(keyStr)}</span>`;
      btn.addEventListener('click', () => handleAnswer(i, correctIdx));
      choicesEl.appendChild(btn);
      activeKeyMap[keyStr] = i;
    });
    correctKey = String(targetCount);

    setKeyHint(t('howManyShapes').replace('%s', targetName) + '?');
    setTimeout(() => Audio_.speak(t('countShapesSpeak').replace('%s', targetName)), 300);
  } else {
    // Mode B: How many sides?
    const shape = GEOMETRY_SHAPES[Math.floor(Math.random() * GEOMETRY_SHAPES.length)];
    const correctSides = shape.sides;

    promptEmoji.textContent = '📐';
    promptText.innerHTML = t('howManySides');
    extraArea.innerHTML = '<div class="geometry-display"><div class="geometry-shape-big">' + shape.svg + '</div></div>';

    const sideOptions = pickN([0, 3, 4, 5, 6], 4, correctSides);
    const correctIdx = sideOptions.indexOf(correctSides);

    activeKeyMap = {};
    choicesEl.className = 'choices number-choices';
    choicesEl.innerHTML = '';
    sideOptions.forEach((n, i) => {
      const keyStr = String(n);
      const btn = document.createElement('button');
      btn.className = 'choice-btn number-btn';
      btn.dataset.key = keyStr;
      btn.innerHTML = `<span class="choice-visual">${n}</span><span class="choice-keycap">${keycapHTML(keyStr)}</span>`;
      btn.addEventListener('click', () => handleAnswer(i, correctIdx, () => {
        const fact = lang === 'pt' ? shape.factPt : shape.factEn;
        const factDiv = document.createElement('div');
        factDiv.className = 'geometry-info';
        factDiv.textContent = fact;
        extraArea.appendChild(factDiv);
      }));
      choicesEl.appendChild(btn);
      activeKeyMap[keyStr] = i;
    });
    correctKey = String(correctSides);

    setKeyHint(t('howManySides'));
    setTimeout(() => Audio_.speak(t('sidesSpeak')), 300);
  }
}

// ── GEOMETRY GAME ──

/** Geometry round dispatcher. */
function geometryRound() {
  const level = getLevel('geometry');
  if (level === 0) return geoRoundSides();
  if (level === 1) return geoRoundCornersOrMatch();
  return geoRoundExpert();
}

/** Geometry Level 0: Show a shape, pick the side count. */
function geoRoundSides() {
  const shape = GEOMETRY_SHAPES[Math.floor(Math.random() * GEOMETRY_SHAPES.length)];
  const correctSides = shape.sides;

  promptEmoji.textContent = '📐';
  promptText.innerHTML = t('geoSides');
  extraArea.innerHTML = '<div class="geometry-display"><div class="geometry-shape-big">' + shape.svg + '</div></div>';

  const sideOptions = pickN([0, 3, 4, 5, 6], 4, correctSides);
  const correctIdx = sideOptions.indexOf(correctSides);

  activeKeyMap = {};
  choicesEl.className = 'choices number-choices';
  choicesEl.innerHTML = '';
  sideOptions.forEach((n, i) => {
    const keyStr = String(n);
    const btn = document.createElement('button');
    btn.className = 'choice-btn number-btn';
    btn.dataset.key = keyStr;
    btn.innerHTML = `<span class="choice-visual">${n}</span><span class="choice-keycap">${keycapHTML(keyStr)}</span>`;
    btn.addEventListener('click', () => handleAnswer(i, correctIdx, () => {
      const fact = lang === 'pt' ? shape.factPt : shape.factEn;
      const factDiv = document.createElement('div');
      factDiv.className = 'geometry-info';
      factDiv.textContent = fact;
      extraArea.appendChild(factDiv);
    }));
    choicesEl.appendChild(btn);
    activeKeyMap[keyStr] = i;
  });
  correctKey = String(correctSides);

  setKeyHint(t('geoSides'));
  setTimeout(() => Audio_.speak(t('sidesSpeak')), 300);
}

/** Geometry Level 1: corners question OR "which shape has N sides?" */
function geoRoundCornersOrMatch() {
  if (Math.random() < 0.5) {
    const shape = GEOMETRY_SHAPES[Math.floor(Math.random() * GEOMETRY_SHAPES.length)];
    const correctCorners = shape.corners;

    promptEmoji.textContent = '🔶';
    promptText.innerHTML = t('geoCorners');
    extraArea.innerHTML = '<div class="geometry-display"><div class="geometry-shape-big">' + shape.svgVertices + '</div></div>';

    const cornerOptions = pickN([0, 3, 4, 5, 6], 4, correctCorners);
    const correctIdx = cornerOptions.indexOf(correctCorners);

    activeKeyMap = {};
    choicesEl.className = 'choices number-choices';
    choicesEl.innerHTML = '';
    cornerOptions.forEach((n, i) => {
      const keyStr = String(n);
      const btn = document.createElement('button');
      btn.className = 'choice-btn number-btn';
      btn.dataset.key = keyStr;
      btn.innerHTML = `<span class="choice-visual">${n}</span><span class="choice-keycap">${keycapHTML(keyStr)}</span>`;
      btn.addEventListener('click', () => handleAnswer(i, correctIdx, () => {
        const fact = lang === 'pt' ? shape.factPt : shape.factEn;
        const factDiv = document.createElement('div');
        factDiv.className = 'geometry-info';
        factDiv.textContent = fact;
        extraArea.appendChild(factDiv);
      }));
      choicesEl.appendChild(btn);
      activeKeyMap[keyStr] = i;
    });
    correctKey = String(correctCorners);

    setKeyHint(t('geoCorners'));
    setTimeout(() => Audio_.speak(t('cornersSpeak')), 300);
  } else {
    const correct = GEOMETRY_SHAPES[Math.floor(Math.random() * GEOMETRY_SHAPES.length)];
    const options = pickN(GEOMETRY_SHAPES, 4, correct);
    const correctIdx = options.indexOf(correct);

    const sidesText = t('geoWhichShape').replace('%d', correct.sides);
    promptEmoji.textContent = '🔶';
    promptText.innerHTML = sidesText;
    extraArea.innerHTML = '';

    activeKeyMap = {};
    choicesEl.className = 'choices';
    choicesEl.innerHTML = '';
    options.forEach((s, i) => {
      const keyNum = String(i + 1);
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.dataset.key = keyNum;
      btn.innerHTML = '<div class="shape-visual">' + s.svg + '</div>' + bilingualLabel(s.name, s.pt) + '<span class="choice-keycap">' + keycapHTML(keyNum) + '</span>';
      btn.addEventListener('click', () => handleAnswer(i, correctIdx, () => {
        const fact = lang === 'pt' ? correct.factPt : correct.factEn;
        const factDiv = document.createElement('div');
        factDiv.className = 'geometry-info';
        factDiv.textContent = fact;
        extraArea.appendChild(factDiv);
      }));
      choicesEl.appendChild(btn);
      activeKeyMap[keyNum] = i;
    });
    correctKey = String(correctIdx + 1);

    setKeyHint(sidesText);
    setTimeout(() => Audio_.speak(sidesText), 300);
  }
}

/** Geometry Level 2: Expert — mix of all question types. */
function geoRoundExpert() {
  const questionType = Math.floor(Math.random() * 4);

  if (questionType === 0) {
    geoRoundSides();
  } else if (questionType === 1) {
    // Corners
    const shape = GEOMETRY_SHAPES[Math.floor(Math.random() * GEOMETRY_SHAPES.length)];
    const correctCorners = shape.corners;

    promptEmoji.textContent = '🏆';
    promptText.innerHTML = t('geoCorners');
    extraArea.innerHTML = '<div class="geometry-display"><div class="geometry-shape-big">' + shape.svgVertices + '</div></div>';

    const cornerOptions = pickN([0, 3, 4, 5, 6], 4, correctCorners);
    const correctIdx = cornerOptions.indexOf(correctCorners);

    activeKeyMap = {};
    choicesEl.className = 'choices number-choices';
    choicesEl.innerHTML = '';
    cornerOptions.forEach((n, i) => {
      const keyStr = String(n);
      const btn = document.createElement('button');
      btn.className = 'choice-btn number-btn';
      btn.dataset.key = keyStr;
      btn.innerHTML = `<span class="choice-visual">${n}</span><span class="choice-keycap">${keycapHTML(keyStr)}</span>`;
      btn.addEventListener('click', () => handleAnswer(i, correctIdx, () => {
        const fact = lang === 'pt' ? shape.factPt : shape.factEn;
        const factDiv = document.createElement('div');
        factDiv.className = 'geometry-info';
        factDiv.textContent = fact;
        extraArea.appendChild(factDiv);
      }));
      choicesEl.appendChild(btn);
      activeKeyMap[keyStr] = i;
    });
    correctKey = String(correctCorners);

    setKeyHint(t('geoCorners'));
    setTimeout(() => Audio_.speak(t('cornersSpeak')), 300);
  } else if (questionType === 2) {
    // Which has more sides?
    const pair = shuffle([...GEOMETRY_SHAPES]).slice(0, 2);
    if (pair[0].sides === pair[1].sides) {
      pair[0] = GEOMETRY_SHAPES.find(s => s.sides === 0); // circle
      pair[1] = GEOMETRY_SHAPES.find(s => s.sides === 6); // hexagon
    }
    const correct = pair[0].sides > pair[1].sides ? pair[0] : pair[1];
    const options = shuffle([...pair]);
    const correctIdx = options.indexOf(correct);

    promptEmoji.textContent = '🏆';
    promptText.innerHTML = t('geoWhichHasMore');
    extraArea.innerHTML = '<div class="geometry-display">' +
      '<div class="geometry-shape-big">' + options[0].svg + '</div>' +
      '<span class="geometry-vs">VS</span>' +
      '<div class="geometry-shape-big">' + options[1].svg + '</div>' +
      '</div>';

    activeKeyMap = {};
    choicesEl.className = 'choices';
    choicesEl.innerHTML = '';
    options.forEach((s, i) => {
      const keyNum = String(i + 1);
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.dataset.key = keyNum;
      btn.innerHTML = '<div class="shape-visual">' + s.svg + '</div>' + bilingualLabel(s.name, s.pt) + '<span class="choice-keycap">' + keycapHTML(keyNum) + '</span>';
      btn.addEventListener('click', () => handleAnswer(i, correctIdx, () => {
        const fact = lang === 'pt' ? correct.factPt : correct.factEn;
        const factDiv = document.createElement('div');
        factDiv.className = 'geometry-info';
        factDiv.textContent = correct.sides + ' ' + (lang === 'pt' ? 'lados' : 'sides') + '! ' + fact;
        extraArea.appendChild(factDiv);
      }));
      choicesEl.appendChild(btn);
      activeKeyMap[keyNum] = i;
    });
    correctKey = String(correctIdx + 1);

    setKeyHint(t('geoWhichHasMore'));
    setTimeout(() => Audio_.speak(t('geoWhichHasMore')), 300);
  } else {
    // Name this shape
    const correct = GEOMETRY_SHAPES[Math.floor(Math.random() * GEOMETRY_SHAPES.length)];
    const options = pickN(GEOMETRY_SHAPES, 4, correct);
    const correctIdx = options.indexOf(correct);

    promptEmoji.textContent = '🏆';
    promptText.innerHTML = t('geoNameShape');
    extraArea.innerHTML = '<div class="geometry-display"><div class="geometry-shape-big">' + correct.svg + '</div></div>';

    activeKeyMap = {};
    choicesEl.className = 'choices';
    choicesEl.innerHTML = '';
    options.forEach((s, i) => {
      const keyNum = String(i + 1);
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.dataset.key = keyNum;
      btn.innerHTML = bilingualLabel(s.name, s.pt) + '<span class="choice-keycap">' + keycapHTML(keyNum) + '</span>';
      btn.addEventListener('click', () => handleAnswer(i, correctIdx, () => {
        const fact = lang === 'pt' ? correct.factPt : correct.factEn;
        const factDiv = document.createElement('div');
        factDiv.className = 'geometry-info';
        factDiv.textContent = fact;
        extraArea.appendChild(factDiv);
      }));
      choicesEl.appendChild(btn);
      activeKeyMap[keyNum] = i;
    });
    correctKey = String(correctIdx + 1);

    setKeyHint(t('geoNameShape'));
    setTimeout(() => Audio_.speak(t('geoNameShape')), 300);
  }
}


// ── LETTERS ──

/**
 * All 26 uppercase letters.
 * @type {string[]}
 */
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

/**
 * Maps each letter to an emoji + word hint (e.g. A -> "Apple").
 * @type {Object<string, string>}
 */
const LETTER_WORDS = {
  A: '\uD83C\uDF4E Apple', B: '\uD83D\uDC3B Bear', C: '\uD83D\uDC31 Cat', D: '\uD83D\uDC15 Dog', E: '\uD83D\uDC18 Elephant',
  F: '\uD83D\uDC1F Fish', G: '\uD83E\uDD92 Giraffe', H: '\uD83C\uDFA9 Hat', I: '\uD83C\uDF66 Ice cream', J: '\uD83E\uDD39 Juggle',
  K: '\uD83E\uDE81 Kite', L: '\uD83E\uDD81 Lion', M: '\uD83C\uDF19 Moon', N: '\uD83D\uDC43 Nose', O: '\uD83D\uDC19 Octopus',
  P: '\uD83D\uDC37 Pig', Q: '\uD83D\uDC78 Queen', R: '\uD83C\uDF08 Rainbow', S: '\u2600\uFE0F Sun', T: '\uD83C\uDF33 Tree',
  U: '\u2602\uFE0F Umbrella', V: '\uD83C\uDFBB Violin', W: '\uD83D\uDC0B Whale', X: '\u274C X-ray', Y: '\uD83D\uDC9B Yellow',
  Z: '\uD83E\uDD93 Zebra'
};

/**
 * Sets up a Letters round: picks a target letter, shows its mnemonic word's
 * emoji, and asks what letter it starts with — the 4 letter choices double
 * as the physical keys to press (the correct letter is never named aloud).
 */
function lettersRound() {
  const correct = LETTERS[Math.floor(Math.random() * LETTERS.length)];
  const options = pickN(LETTERS, 4, correct);
  const correctIdx = options.indexOf(correct);

  const wordHint = LETTER_WORDS[correct] || '';
  const wordName = wordHint.split(' ').slice(1).join(' ');
  promptEmoji.textContent = wordHint.split(' ')[0] || '\uD83D\uDD24';
  promptText.innerHTML = `${t('whatStarts')} <b>${wordName}</b>?`;
  extraArea.innerHTML = '';

  // For letters, the key IS the letter itself
  activeKeyMap = {};
  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';
  options.forEach((l, i) => {
    const keyStr = l.toLowerCase();
    const btn = document.createElement('button');
    btn.className = 'choice-btn letter-btn';
    btn.dataset.key = keyStr;
    btn.innerHTML = `<span class="choice-visual">${l}</span><span class="choice-keycap">${keycapHTML(l)}</span>`;
    btn.addEventListener('click', () => handleAnswer(i, correctIdx, () => {
      setTimeout(() => Audio_.speak(`${t('letterFor').replace('%s', correct).replace('%s', wordName)}!`), 200);
    }));
    choicesEl.appendChild(btn);
    activeKeyMap[keyStr] = i;
  });
  correctKey = correct.toLowerCase();

  setKeyHint(`${t('whatStarts')} ${wordName}?`);
  setTimeout(() => Audio_.speak(`${t('whatStarts')} ${wordName}?`), 300);
}

// ── ANIMALS ──

/**
 * Animal data for the Animals game mode: name, emoji, and characteristic sound.
 * @type {Array<{name: string, emoji: string, sound: string}>}
 */
const ANIMALS_DATA = [
  { name: 'cat', pt: 'gato', emoji: '\uD83D\uDC31', sound: 'meow', ptSound: 'miau' },
  { name: 'dog', pt: 'cachorro', emoji: '\uD83D\uDC15', sound: 'woof woof', ptSound: 'au au' },
  { name: 'cow', pt: 'vaca', emoji: '\uD83D\uDC04', sound: 'moo', ptSound: 'mu' },
  { name: 'pig', pt: 'porco', emoji: '\uD83D\uDC37', sound: 'oink oink', ptSound: 'oinc oinc' },
  { name: 'duck', pt: 'pato', emoji: '\uD83E\uDD86', sound: 'quack quack', ptSound: 'qu\u00E1 qu\u00E1' },
  { name: 'frog', pt: 'sapo', emoji: '\uD83D\uDC38', sound: 'ribbit', ptSound: 'croac' },
  { name: 'bird', pt: 'p\u00E1ssaro', emoji: '\uD83D\uDC26', sound: 'tweet tweet', ptSound: 'piu piu' },
  { name: 'bee', pt: 'abelha', emoji: '\uD83D\uDC1D', sound: 'buzz buzz', ptSound: 'bzz bzz' },
  { name: 'lion', pt: 'le\u00E3o', emoji: '\uD83E\uDD81', sound: 'roar', ptSound: 'roar' },
  { name: 'snake', pt: 'cobra', emoji: '\uD83D\uDC0D', sound: 'hiss', ptSound: 'sss' },
  { name: 'horse', pt: 'cavalo', emoji: '\uD83D\uDC34', sound: 'neigh', ptSound: 'irrr' },
  { name: 'sheep', pt: 'ovelha', emoji: '\uD83D\uDC11', sound: 'baa baa', ptSound: 'b\u00E9 b\u00E9' },
];

/**
 * Sets up an Animals round. Level 1 ("Who Says?") is the classic four-choice
 * quiz; level 2 ("Animal Farm") sends Old MacDonald's cartoon animals
 * wandering the farm and the child touches the one that makes the sound.
 */
function animalsRound() {
  if (getLevel('animals') === 1) { animalSoundsRound(); return; }
  // Classic quiz: make sure no farm from an earlier round is still running
  if (typeof farmStop === 'function') { farmStop(); farmState = null; }
  animalsQuizRound();
}

/**
 * "Who Says?" level: picks a target animal by its sound,
 * shows 4 emoji choices, maps keys 1-4, and speaks the prompt.
 */
function animalsQuizRound() {
  const correct = ANIMALS_DATA[Math.floor(Math.random() * ANIMALS_DATA.length)];
  const options = pickN(ANIMALS_DATA, 4, correct);
  const correctIdx = options.indexOf(correct);

  const animalSound = lang === 'pt' ? correct.ptSound : correct.sound;
  promptEmoji.textContent = '\uD83D\uDD0A';
  promptText.innerHTML = `${t('whoSays')} <b>"${animalSound}"</b>?`;
  extraArea.innerHTML = '';

  activeKeyMap = {};
  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';
  options.forEach((a, i) => {
    const keyNum = String(i + 1);
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.dataset.key = keyNum;
    btn.innerHTML = `<span class="choice-visual">${a.emoji}</span>${bilingualLabel(a.name, a.pt)}<span class="choice-keycap">${keycapHTML(keyNum)}</span>`;
    btn.addEventListener('click', () => handleAnswer(i, correctIdx));
    choicesEl.appendChild(btn);
    activeKeyMap[keyNum] = i;
  });
  correctKey = String(correctIdx + 1);

  setKeyHint(`${t('whoSays')} "${animalSound}"?`);
  setTimeout(() => Audio_.speak(`${t('whoSays')} ${animalSound}?`), 300);
}

// ── MATH ──

/**
 * Emoji pool for the math game's visual item groups.
 * @type {string[]}
 */
const MATH_EMOJIS = ['\uD83C\uDF4E', '\u2B50', '\uD83C\uDF38', '\uD83D\uDC31', '\u2764\uFE0F', '\uD83C\uDF88', '\uD83C\uDF6A'];

/**
 * Sets up a Math round: generates an addition problem (1-4 + 1-4),
 * shows emoji groups and an equation, presents 4 number choices
 * where the key is the number itself, and speaks the prompt.
 */
function mathRound() {
  // Progressive: stars 0-4 use 1-2, stars 5+ use 1-4
  const maxN = stars < 3 ? 2 : 4;
  const n1 = Math.floor(Math.random() * maxN) + 1;
  const n2 = Math.floor(Math.random() * maxN) + 1;
  const answer = n1 + n2;
  const emoji = MATH_EMOJIS[Math.floor(Math.random() * MATH_EMOJIS.length)];

  const allNums = [];
  for (let i = Math.max(2, answer - 2); i <= Math.min(9, answer + 2); i++) allNums.push(i);
  if (!allNums.includes(answer)) allNums.push(answer);
  const options = pickN(allNums, 4, answer);
  const correctIdx = options.indexOf(answer);

  promptEmoji.textContent = '\u2795';
  promptText.innerHTML = '';

  extraArea.innerHTML = `
        <div class="math-items">
            <div class="math-group" id="mg1"></div>
            <span class="math-plus">+</span>
            <div class="math-group" id="mg2"></div>
        </div>
        <div class="math-equation">
            <span class="math-num">${n1}</span>
            <span class="math-op">+</span>
            <span class="math-num">${n2}</span>
            <span class="math-eq">=</span>
            <span class="math-answer-slot" id="math-answer-slot">?</span>
        </div>
    `;

  const mg1 = document.getElementById('mg1');
  const mg2 = document.getElementById('mg2');
  for (let i = 0; i < n1; i++) {
    const s = document.createElement('span');
    s.className = 'math-group-item';
    s.textContent = emoji;
    s.style.animationDelay = (i * 0.08) + 's';
    mg1.appendChild(s);
  }
  for (let i = 0; i < n2; i++) {
    const s = document.createElement('span');
    s.className = 'math-group-item';
    s.textContent = emoji;
    s.style.animationDelay = ((n1 + i) * 0.08) + 's';
    mg2.appendChild(s);
  }

  // For math, the key IS the number shown on the button
  activeKeyMap = {};
  choicesEl.className = 'choices number-choices';
  choicesEl.innerHTML = '';
  options.forEach((n, i) => {
    const keyStr = String(n);
    const btn = document.createElement('button');
    btn.className = 'choice-btn number-btn';
    btn.dataset.key = keyStr;
    btn.innerHTML = `<span class="choice-visual">${n}</span><span class="choice-keycap">${keycapHTML(keyStr)}</span>`;
    btn.addEventListener('click', () => handleAnswer(i, correctIdx, () => {
      const slot = document.getElementById('math-answer-slot');
      if (slot) {
        slot.textContent = answer;
        slot.style.background = 'linear-gradient(135deg, #2ecc71, #27ae60)';
        slot.style.animation = 'none';
      }
    }));
    choicesEl.appendChild(btn);
    activeKeyMap[keyStr] = i;
  });
  correctKey = String(answer);


  setKeyHint(t('mathHint').replace('%d', n1).replace('%d', n2));
  setTimeout(() => Audio_.speak(`${n1} ${t('plus')} ${n2} ${t('equalsWhat')}`), 300);
}

// ── MORE & LESS ──

/**
 * Emoji sets shared by the More & Less game modes.
 * @type {Array<{emoji: string, name: string, pt: string}>}
 */
const COMPARE_SETS = [
  { emoji: '🍎', name: 'apples', pt: 'maçãs' },
  { emoji: '🐱', name: 'cats', pt: 'gatos' },
  { emoji: '⭐', name: 'stars', pt: 'estrelas' },
  { emoji: '🌸', name: 'flowers', pt: 'flores' },
  { emoji: '🎈', name: 'balloons', pt: 'balões' },
  { emoji: '🍪', name: 'cookies', pt: 'biscoitos' },
];

/** More & Less round dispatcher. */
function numberfunRound() {
  const level = getLevel('numberfun');
  if (level === 0) return compareRound();
  if (level === 1) return oneMoreLessRound();
  return makeFrameRound();
}

/**
 * More & Less Level 0: two groups side by side — which has more (or fewer)?
 * Builds the comparison sense that addition/subtraction grow from.
 */
function compareRound() {
  const set = COMPARE_SETS[Math.floor(Math.random() * COMPARE_SETS.length)];
  const max = stars < 3 ? 5 : 8;
  const a = Math.floor(Math.random() * max) + 1;
  let b;
  do { b = Math.floor(Math.random() * max) + 1; } while (b === a);
  const counts = [a, b];
  const askMore = Math.random() < 0.5;
  const correctIdx = askMore ? (a > b ? 0 : 1) : (a < b ? 0 : 1);

  const itemName = lang === 'pt' ? set.pt : set.name;
  const promptStr = t(askMore ? 'whichMore' : 'whichFewer').replace('%s', itemName);
  promptEmoji.textContent = '⚖️';
  promptText.innerHTML = promptStr;
  extraArea.innerHTML = '';

  activeKeyMap = {};
  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';
  counts.forEach((n, i) => {
    const keyNum = String(i + 1);
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.dataset.key = keyNum;
    let group = '<div class="compare-group">';
    for (let j = 0; j < n; j++) group += `<span class="compare-item" style="animation-delay:${(j * 0.06).toFixed(2)}s">${set.emoji}</span>`;
    group += '</div>';
    btn.innerHTML = `${group}<span class="choice-keycap">${keycapHTML(keyNum)}</span>`;
    btn.addEventListener('click', () => handleAnswer(i, correctIdx, () => {
      // Reveal the counts so the child links the groups to numerals
      choicesEl.querySelectorAll('.compare-group').forEach((g, gi) => {
        const label = document.createElement('div');
        label.className = 'compare-count';
        label.textContent = counts[gi];
        g.parentElement.insertBefore(label, g.nextSibling);
      });
    }));
    choicesEl.appendChild(btn);
    activeKeyMap[keyNum] = i;
  });
  correctKey = String(correctIdx + 1);

  setKeyHint(promptStr);
  setTimeout(() => Audio_.speak(promptStr), 300);
}

/**
 * More & Less Level 1: one more / one less on a number line.
 * Counting on and counting back — the first real addition/subtraction strategy.
 */
function oneMoreLessRound() {
  const more = Math.random() < 0.5;
  const n = more
    ? Math.floor(Math.random() * 7) + 1   // 1-7, answer 2-8
    : Math.floor(Math.random() * 7) + 2;  // 2-8, answer 1-7
  const answer = more ? n + 1 : n - 1;
  const set = COMPARE_SETS[Math.floor(Math.random() * COMPARE_SETS.length)];

  const promptStr = t(more ? 'oneMoreQ' : 'oneLessQ').replace('%d', n);
  promptEmoji.textContent = more ? '⬆️' : '⬇️';
  promptText.innerHTML = promptStr;

  let itemsHTML = '<div class="count-items">';
  for (let i = 0; i < n; i++) {
    itemsHTML += `<span class="count-item count-item-small" style="animation-delay:${(i * 0.05).toFixed(2)}s">${set.emoji}</span>`;
  }
  itemsHTML += '</div>';
  let lineHTML = '<div class="number-line" id="number-line">';
  for (let i = 1; i <= 9; i++) {
    lineHTML += `<span class="${i === n ? 'nl-current' : ''}" data-num="${i}">${i}</span>`;
  }
  lineHTML += '</div>';
  extraArea.innerHTML = itemsHTML + lineHTML;

  const allNums = [];
  const lo = Math.max(1, answer - 2);
  const hi = Math.min(9, answer + 2);
  for (let i = lo; i <= hi; i++) allNums.push(i);
  const options = pickN(allNums, 4, answer);
  const correctIdx = options.indexOf(answer);

  activeKeyMap = {};
  choicesEl.className = 'choices number-choices';
  choicesEl.innerHTML = '';
  options.forEach((num, i) => {
    const keyStr = String(num);
    const btn = document.createElement('button');
    btn.className = 'choice-btn number-btn';
    btn.dataset.key = keyStr;
    btn.innerHTML = `<span class="choice-visual">${num}</span><span class="choice-keycap">${keycapHTML(keyStr)}</span>`;
    btn.addEventListener('click', () => handleAnswer(i, correctIdx, () => {
      const cell = extraArea.querySelector(`.number-line span[data-num="${answer}"]`);
      if (cell) cell.classList.add('nl-answer');
    }));
    choicesEl.appendChild(btn);
    activeKeyMap[keyStr] = i;
  });
  correctKey = String(answer);

  setKeyHint(promptStr);
  setTimeout(() => Audio_.speak(promptStr), 300);
}

/**
 * More & Less Level 2: number bonds on a five-frame (ten-frame at 3+ stars).
 * "3 dots — how many more to make 5?" teaches part + part = whole.
 */
function makeFrameRound() {
  const total = stars < 3 ? 5 : 10;
  const filled = Math.floor(Math.random() * (total - 1)) + 1; // 1..total-1
  const answer = total - filled;

  const promptStr = t('makeN').replace('%d', total);
  promptEmoji.textContent = total === 5 ? '🖐️' : '🙌';
  promptText.innerHTML = promptStr;

  let frameHTML = '<div class="bond-frame" id="bond-frame">';
  for (let i = 0; i < total; i++) {
    frameHTML += `<span class="bond-cell${i < filled ? ' filled' : ''}"></span>`;
  }
  frameHTML += '</div>';
  extraArea.innerHTML = frameHTML;

  const allNums = [];
  const lo = Math.max(1, answer - 2);
  const hi = Math.min(9, answer + 2);
  for (let i = lo; i <= hi; i++) allNums.push(i);
  const options = pickN(allNums, 4, answer);
  const correctIdx = options.indexOf(answer);

  activeKeyMap = {};
  choicesEl.className = 'choices number-choices';
  choicesEl.innerHTML = '';
  options.forEach((num, i) => {
    const keyStr = String(num);
    const btn = document.createElement('button');
    btn.className = 'choice-btn number-btn';
    btn.dataset.key = keyStr;
    btn.innerHTML = `<span class="choice-visual">${num}</span><span class="choice-keycap">${keycapHTML(keyStr)}</span>`;
    btn.addEventListener('click', () => handleAnswer(i, correctIdx, () => {
      // Fill the empty cells green and show the bond fact
      extraArea.querySelectorAll('.bond-cell:not(.filled)').forEach(cell => cell.classList.add('answer-fill'));
      const fact = document.createElement('div');
      fact.className = 'geometry-info';
      fact.textContent = t('bondFact').replace('%d', filled).replace('%d', answer).replace('%d', total);
      extraArea.appendChild(fact);
    }));
    choicesEl.appendChild(btn);
    activeKeyMap[keyStr] = i;
  });
  correctKey = String(answer);

  setKeyHint(promptStr);
  setTimeout(() => Audio_.speak(t('makeNSpeak').replace('%d', filled).replace('%d', total)), 300);
}

// ── TAKE AWAY ──

/**
 * Food + eater pairs for the Take Away story mode.
 * @type {Array<{food: string, name: string, pt: string, eater: string, eaterName: string, eaterPt: string}>}
 */
const MUNCH_SETS = [
  { food: '🍪', name: 'cookies', pt: 'biscoitos', eater: '🦖', eaterName: 'dinosaur', eaterPt: 'dinossauro' },
  { food: '🍎', name: 'apples', pt: 'maçãs', eater: '🐻', eaterName: 'bear', eaterPt: 'urso' },
  { food: '🐟', name: 'fish', pt: 'peixes', eater: '🐱', eaterName: 'cat', eaterPt: 'gato' },
  { food: '🍌', name: 'bananas', pt: 'bananas', eater: '🐵', eaterName: 'monkey', eaterPt: 'macaco' },
  { food: '🍓', name: 'strawberries', pt: 'morangos', eater: '👾', eaterName: 'monster', eaterPt: 'monstrinho' },
  { food: '🥕', name: 'carrots', pt: 'cenouras', eater: '🐰', eaterName: 'bunny', eaterPt: 'coelho' },
];

/** Take Away round dispatcher. */
function takeawayRound() {
  const level = getLevel('takeaway');
  if (level === 0) return munchRound();
  if (level === 1) return minusRound();
  return plusMinusRound();
}

/**
 * Take Away Level 0: story subtraction. A hungry animal eats some treats
 * (shown faded with an X) and the child counts how many are left.
 */
function munchRound() {
  const set = MUNCH_SETS[Math.floor(Math.random() * MUNCH_SETS.length)];
  const total = stars < 3
    ? Math.floor(Math.random() * 4) + 2   // 2-5
    : Math.floor(Math.random() * 5) + 3;  // 3-7
  const eaten = Math.floor(Math.random() * (total - 1)) + 1; // 1..total-1
  const left = total - eaten;

  const foodName = lang === 'pt' ? set.pt : set.name;
  const eaterName = lang === 'pt' ? set.eaterPt : set.eaterName;
  promptEmoji.textContent = set.eater;
  promptText.innerHTML = t('munchStory').replace('%s', eaterName).replace('%d', eaten);

  let itemsHTML = '<div class="munch-scene"><span class="muncher">' + set.eater + '</span><div class="count-items">';
  for (let i = 0; i < total; i++) {
    // Eaten treats sit next to the muncher; remaining ones stay bright for counting
    const isEaten = i < eaten;
    itemsHTML += `<span class="count-item count-item-small${isEaten ? ' ta-eaten' : ''}" style="animation-delay:${(i * 0.05).toFixed(2)}s">` +
      `<span class="ta-food">${set.food}</span>${isEaten ? '<span class="ta-x">✖</span>' : ''}</span>`;
  }
  itemsHTML += '</div></div>';
  extraArea.innerHTML = itemsHTML;

  const allNums = [];
  const lo = Math.max(1, left - 2);
  const hi = Math.min(9, left + 2);
  for (let i = lo; i <= hi; i++) allNums.push(i);
  const options = pickN(allNums, 4, left);
  const correctIdx = options.indexOf(left);

  activeKeyMap = {};
  choicesEl.className = 'choices number-choices';
  choicesEl.innerHTML = '';
  options.forEach((num, i) => {
    const keyStr = String(num);
    const btn = document.createElement('button');
    btn.className = 'choice-btn number-btn';
    btn.dataset.key = keyStr;
    btn.innerHTML = `<span class="choice-visual">${num}</span><span class="choice-keycap">${keycapHTML(keyStr)}</span>`;
    btn.addEventListener('click', () => handleAnswer(i, correctIdx));
    choicesEl.appendChild(btn);
    activeKeyMap[keyStr] = i;
  });
  correctKey = String(left);

  setKeyHint(t('howManyLeft'));
  const speech = t('munchSpeak').replace('%d', total).replace('%s', foodName).replace('%s', eaterName).replace('%d', eaten);
  setTimeout(() => Audio_.speak(speech), 300);
}

/**
 * Take Away Level 1: visual subtraction equation. Shows n1 items with n2
 * crossed out, plus the equation n1 − n2 = ?, mirroring the Math game.
 */
function minusRound() {
  const maxN = stars < 3 ? 5 : 9;
  const n1 = Math.floor(Math.random() * (maxN - 1)) + 2; // 2..maxN
  const n2 = Math.floor(Math.random() * (n1 - 1)) + 1;   // 1..n1-1
  const answer = n1 - n2;
  const emoji = MATH_EMOJIS[Math.floor(Math.random() * MATH_EMOJIS.length)];

  const allNums = [];
  for (let i = Math.max(1, answer - 2); i <= Math.min(9, answer + 2); i++) allNums.push(i);
  const options = pickN(allNums, 4, answer);
  const correctIdx = options.indexOf(answer);

  promptEmoji.textContent = '➖';
  promptText.innerHTML = '';

  let groupHTML = '<div class="math-items"><div class="math-group">';
  for (let i = 0; i < n1; i++) {
    // The last n2 items are the ones taken away
    const crossed = i >= answer;
    groupHTML += `<span class="math-group-item${crossed ? ' ta-eaten' : ''}" style="animation-delay:${(i * 0.08).toFixed(2)}s">` +
      `<span class="ta-food">${emoji}</span>${crossed ? '<span class="ta-x">✖</span>' : ''}</span>`;
  }
  groupHTML += '</div></div>';
  extraArea.innerHTML = groupHTML + `
        <div class="math-equation">
            <span class="math-num">${n1}</span>
            <span class="math-op">−</span>
            <span class="math-num">${n2}</span>
            <span class="math-eq">=</span>
            <span class="math-answer-slot" id="math-answer-slot">?</span>
        </div>
    `;

  activeKeyMap = {};
  choicesEl.className = 'choices number-choices';
  choicesEl.innerHTML = '';
  options.forEach((num, i) => {
    const keyStr = String(num);
    const btn = document.createElement('button');
    btn.className = 'choice-btn number-btn';
    btn.dataset.key = keyStr;
    btn.innerHTML = `<span class="choice-visual">${num}</span><span class="choice-keycap">${keycapHTML(keyStr)}</span>`;
    btn.addEventListener('click', () => handleAnswer(i, correctIdx, () => {
      const slot = document.getElementById('math-answer-slot');
      if (slot) {
        slot.textContent = answer;
        slot.style.background = 'linear-gradient(135deg, #2ecc71, #27ae60)';
        slot.style.animation = 'none';
      }
    }));
    choicesEl.appendChild(btn);
    activeKeyMap[keyStr] = i;
  });
  correctKey = String(answer);

  setKeyHint(t('takeHint').replace('%d', n1).replace('%d', n2));
  setTimeout(() => Audio_.speak(`${n1} ${t('minus')} ${n2} ${t('equalsWhat')}`), 300);
}

/**
 * Take Away Level 2: mixed practice — randomly an addition round (from the
 * Math game) or a subtraction round, so + and − must be told apart.
 */
function plusMinusRound() {
  if (Math.random() < 0.5) return mathRound();
  return minusRound();
}

// ── WORDS ──

/**
 * Word data for the Words spelling game.
 * @type {Array<{word: string, emoji: string, category: string}>}
 */
const WORDS_DATA = [
  // Family
  { word: 'LUA', emoji: '\uD83D\uDC67', category: 'family' },
  { word: 'SORA', emoji: '\uD83D\uDC76', category: 'family' },
  { word: 'MAMA', emoji: '\uD83D\uDC69', category: 'family' },
  { word: 'DADA', emoji: '\uD83D\uDC68', category: 'family' },

  // Animals
  { word: 'CAT', emoji: '\uD83D\uDC31', category: 'animal' },
  { word: 'DOG', emoji: '\uD83D\uDC15', category: 'animal' },
  { word: 'COW', emoji: '\uD83D\uDC04', category: 'animal' },
  { word: 'PIG', emoji: '\uD83D\uDC37', category: 'animal' },
  { word: 'BEE', emoji: '\uD83D\uDC1D', category: 'animal' },
  { word: 'FISH', emoji: '\uD83D\uDC1F', category: 'animal' },
  { word: 'BIRD', emoji: '\uD83D\uDC26', category: 'animal' },
  { word: 'FROG', emoji: '\uD83D\uDC38', category: 'animal' },
  { word: 'DUCK', emoji: '\uD83E\uDD86', category: 'animal' },
  { word: 'BEAR', emoji: '\uD83D\uDC3B', category: 'animal' },

  // Things
  { word: 'SUN', emoji: '\u2600\uFE0F', category: 'thing' },
  { word: 'HAT', emoji: '\uD83C\uDFA9', category: 'thing' },
  { word: 'BUS', emoji: '\uD83D\uDE8C', category: 'thing' },
  { word: 'CAR', emoji: '\uD83D\uDE97', category: 'thing' },
  { word: 'BALL', emoji: '\u26BD', category: 'thing' },
  { word: 'TREE', emoji: '\uD83C\uDF33', category: 'thing' },
  { word: 'STAR', emoji: '\u2B50', category: 'thing' },
  { word: 'MOON', emoji: '\uD83C\uDF19', category: 'thing' },
  { word: 'RAIN', emoji: '\uD83C\uDF27\uFE0F', category: 'thing' },
  { word: 'BOOK', emoji: '\uD83D\uDCD6', category: 'thing' },
  { word: 'DAY', emoji: '\uD83C\uDF1E', category: 'thing' },

  // Engineering & Space
  { word: 'ROCKET', emoji: '\uD83D\uDE80', category: 'engineering' },
  { word: 'GEAR', emoji: '\u2699\uFE0F', category: 'engineering' },
  { word: 'BOLT', emoji: '\uD83D\uDD29', category: 'engineering' },
  { word: 'TOWER', emoji: '\uD83D\uDDFC', category: 'engineering' },
  { word: 'BRIDGE', emoji: '\uD83C\uDF09', category: 'engineering' },
  { word: 'ROBOT', emoji: '\uD83E\uDD16', category: 'engineering' },
  { word: 'CRANE', emoji: '\uD83C\uDFD7\uFE0F', category: 'engineering' },
  { word: 'ENGINE', emoji: '\uD83D\uDD27', category: 'engineering' },
  { word: 'WIRE', emoji: '\uD83D\uDD0C', category: 'engineering' },

  // Cars & Vehicles
  { word: 'TIRE', emoji: '\uD83D\uDEDE', category: 'car' },
  { word: 'BRAKE', emoji: '\uD83D\uDED1', category: 'car' },
  { word: 'HORN', emoji: '\uD83D\uDCEF', category: 'car' },
  { word: 'TRUCK', emoji: '\uD83D\uDE9A', category: 'car' },
  { word: 'WHEEL', emoji: '\u2B55', category: 'car' },
  { word: 'FUEL', emoji: '\u26FD', category: 'car' },

  // Grown-up world
  { word: 'CLOCK', emoji: '\u23F0', category: 'world' },
  { word: 'KEY', emoji: '\uD83D\uDD11', category: 'world' },
  { word: 'PHONE', emoji: '\uD83D\uDCF1', category: 'world' },
  { word: 'MONEY', emoji: '\uD83D\uDCB5', category: 'world' },
  { word: 'MAIL', emoji: '\uD83D\uDCEC', category: 'world' },
  { word: 'BANK', emoji: '\uD83C\uDFE6', category: 'world' },
  { word: 'STORE', emoji: '\uD83C\uDFEA', category: 'world' },
  { word: 'TICKET', emoji: '\uD83C\uDFAB', category: 'world' },
  { word: 'SIGN', emoji: '\uD83E\uDEA7', category: 'world' },
  { word: 'LAMP', emoji: '\uD83D\uDCA1', category: 'world' },
  { word: 'LOCK', emoji: '\uD83D\uDD12', category: 'world' },
  { word: 'STAMP', emoji: '\uD83D\uDCEE', category: 'world' },
  { word: 'MAP', emoji: '\uD83D\uDDFA\uFE0F', category: 'world' },
  { word: 'RECEIPT', emoji: '\uD83E\uDDFE', category: 'world' },
  { word: 'BATTERY', emoji: '\uD83D\uDD0B', category: 'world' },
  { word: 'WIFI', emoji: '\uD83D\uDCF6', category: 'world' },
  { word: 'ELEVATOR', emoji: '\uD83D\uDED7', category: 'world' },
  { word: 'PROBABLY', emoji: '\uD83E\uDD14', category: 'world' },
  { word: 'GRATITUDE', emoji: '\uD83D\uDE4F', category: 'world' },

  // Feelings
  { word: 'HAPPY', emoji: '\uD83D\uDE0A', category: 'feeling' },
  { word: 'SAD', emoji: '\uD83D\uDE22', category: 'feeling' },
  { word: 'ANGRY', emoji: '\uD83D\uDE20', category: 'feeling' },
  { word: 'SCARED', emoji: '\uD83D\uDE28', category: 'feeling' },
  { word: 'BRAVE', emoji: '\uD83E\uDDB8', category: 'feeling' },
  { word: 'LOVE', emoji: '\u2764\uFE0F', category: 'feeling' },
  { word: 'PROUD', emoji: '\uD83C\uDF1F', category: 'feeling' },
  { word: 'SHY', emoji: '\uD83D\uDE33', category: 'feeling' },
  { word: 'CALM', emoji: '\uD83D\uDE0C', category: 'feeling' },
  { word: 'SILLY', emoji: '\uD83E\uDD2A', category: 'feeling' },
  { word: 'TIRED', emoji: '\uD83E\uDD71', category: 'feeling' },
  { word: 'HUNGRY', emoji: '\uD83E\uDD24', category: 'feeling' },
  { word: 'EXCITED', emoji: '\uD83E\uDD29', category: 'feeling' },
  { word: 'KIND', emoji: '\uD83E\uDD17', category: 'feeling' },
  { word: 'LONELY', emoji: '\uD83E\uDEE5', category: 'feeling' },
  { word: 'JEALOUS', emoji: '\uD83D\uDE12', category: 'feeling' },
  { word: 'CURIOUS', emoji: '\uD83E\uDDD0', category: 'feeling' },
  { word: 'THANKFUL', emoji: '\uD83D\uDE07', category: 'feeling' },

  // Fruits & Vegetables
  { word: 'APPLE', emoji: '\uD83C\uDF4E', category: 'food' },
  { word: 'BANANA', emoji: '\uD83C\uDF4C', category: 'food' },
  { word: 'GRAPE', emoji: '\uD83C\uDF47', category: 'food' },
  { word: 'LEMON', emoji: '\uD83C\uDF4B', category: 'food' },
  { word: 'PEACH', emoji: '\uD83C\uDF51', category: 'food' },
  { word: 'PEAR', emoji: '\uD83C\uDF50', category: 'food' },
  { word: 'CORN', emoji: '\uD83C\uDF3D', category: 'food' },
  { word: 'CARROT', emoji: '\uD83E\uDD55', category: 'food' },
  { word: 'TOMATO', emoji: '\uD83C\uDF45', category: 'food' },
  { word: 'ONION', emoji: '\uD83E\uDDC5', category: 'food' },
  { word: 'POTATO', emoji: '\uD83E\uDD54', category: 'food' },
  { word: 'MANGO', emoji: '\uD83E\uDD6D', category: 'food' },
  { word: 'CHERRY', emoji: '\uD83C\uDF52', category: 'food' },
  { word: 'MELON', emoji: '\uD83C\uDF48', category: 'food' },
  { word: 'AVOCADO', emoji: '\uD83E\uDD51', category: 'food' },
  { word: 'BROCCOLI', emoji: '\uD83E\uDD66', category: 'food' },
  { word: 'PEPPER', emoji: '\uD83C\uDF36\uFE0F', category: 'food' },
  { word: 'PUMPKIN', emoji: '\uD83C\uDF83', category: 'food' },

  // House & Household
  { word: 'BED', emoji: '\uD83D\uDECF\uFE0F', category: 'house' },
  { word: 'TUB', emoji: '\uD83D\uDEC1', category: 'house' },
  { word: 'DOOR', emoji: '\uD83D\uDEAA', category: 'house' },
  { word: 'CHAIR', emoji: '\uD83E\uDE91', category: 'house' },
  { word: 'COUCH', emoji: '\uD83D\uDECB\uFE0F', category: 'house' },
  { word: 'TABLE', emoji: '\uD83E\uDE91', category: 'house' },
  { word: 'WINDOW', emoji: '\uD83E\uDE9F', category: 'house' },
  { word: 'STAIRS', emoji: '\uD83E\uDDF1', category: 'house' },
  { word: 'KITCHEN', emoji: '\uD83C\uDF73', category: 'house' },
  { word: 'BATH', emoji: '\uD83D\uDEC0', category: 'house' },
  { word: 'ROOF', emoji: '\uD83C\uDFE0', category: 'house' },
  { word: 'FLOOR', emoji: '\uD83E\uDDF1', category: 'house' },
  { word: 'SINK', emoji: '\uD83D\uDEB0', category: 'house' },
  { word: 'SOAP', emoji: '\uD83E\uDDFC', category: 'house' },
  { word: 'TOWEL', emoji: '\uD83E\uDD9B', category: 'house' },
  { word: 'PILLOW', emoji: '\uD83D\uDECC', category: 'house' },
  { word: 'MIRROR', emoji: '\uD83E\uDE9E', category: 'house' },
  { word: 'BLANKET', emoji: '\uD83D\uDECC', category: 'house' },
  { word: 'FRIDGE', emoji: '\uD83E\uDDCA', category: 'house' },
  { word: 'OVEN', emoji: '\uD83C\uDF73', category: 'house' },

  // Nature
  { word: 'CLOUD', emoji: '\u2601\uFE0F', category: 'nature' },
  { word: 'SNOW', emoji: '\u2744\uFE0F', category: 'nature' },
  { word: 'LEAF', emoji: '\uD83C\uDF43', category: 'nature' },
  { word: 'ROCK', emoji: '\uD83E\uDEA8', category: 'nature' },
  { word: 'WAVE', emoji: '\uD83C\uDF0A', category: 'nature' },
  { word: 'FIRE', emoji: '\uD83D\uDD25', category: 'nature' },
  { word: 'GRASS', emoji: '\uD83C\uDF31', category: 'nature' },
  { word: 'BEACH', emoji: '\uD83C\uDFD6\uFE0F', category: 'nature' },
  { word: 'RAINBOW', emoji: '\uD83C\uDF08', category: 'nature' },

  // Body
  { word: 'HAND', emoji: '\u270B', category: 'body' },
  { word: 'FOOT', emoji: '\uD83E\uDDB6', category: 'body' },
  { word: 'NOSE', emoji: '\uD83D\uDC43', category: 'body' },
  { word: 'EAR', emoji: '\uD83D\uDC42', category: 'body' },
  { word: 'EYE', emoji: '\uD83D\uDC41\uFE0F', category: 'body' },
  { word: 'MOUTH', emoji: '\uD83D\uDC44', category: 'body' },
  { word: 'KNEE', emoji: '\uD83E\uDDB5', category: 'body' },
  { word: 'TOOTH', emoji: '\uD83E\uDDB7', category: 'body' },

  // Actions
  { word: 'RUN', emoji: '\uD83C\uDFC3', category: 'action' },
  { word: 'JUMP', emoji: '\uD83E\uDD38', category: 'action' },
  { word: 'HUG', emoji: '\uD83E\uDD17', category: 'action' },
  { word: 'KISS', emoji: '\uD83D\uDE18', category: 'action' },
  { word: 'CLAP', emoji: '\uD83D\uDC4F', category: 'action' },
  { word: 'SING', emoji: '\uD83C\uDFA4', category: 'action' },
  { word: 'DANCE', emoji: '\uD83D\uDC83', category: 'action' },
  { word: 'SWIM', emoji: '\uD83C\uDFCA', category: 'action' },
  { word: 'SLEEP', emoji: '\uD83D\uDE34', category: 'action' },
  { word: 'WALK', emoji: '\uD83D\uDEB6', category: 'action' },
  { word: 'EAT', emoji: '\uD83D\uDE0B', category: 'action' },
];

/**
 * Shuffled queue of words remaining in the current session.
 * Refilled when empty.
 * @type {Array<{word: string, emoji: string, category: string}>}
 */
let wordsQueue = [];

/**
 * The word data object for the current Words round.
 * @type {{word: string, emoji: string, category: string}|null}
 */
let currentWordData = null;

/**
 * Index of the next letter the player must type in the current word.
 * @type {number}
 */
let currentWordLetterIdx = 0;

/**
 * Refills and shuffles the words queue from WORDS_DATA, filtered
 * by current difficulty (star count).
 */
function shuffleWordsQueue() {
  // Progressive: stars 0-2 use words with ≤ 4 letters, stars 3+ use all
  const maxLen = stars < 3 ? 4 : Infinity;
  const pool = WORDS_DATA.filter(w => w.word.length <= maxLen);
  wordsQueue = shuffle([...pool]);
}

/** @type {boolean} True when the player is choosing a word, false when spelling */
let wordSelecting = true;

/** @type {number|null} Timer for auto-scrolling the random word display */
let wordCarouselTimer = null;

/** @type {Array<{word: string, emoji: string, category: string}>} Shuffled pool for random rotation */
let wordCarouselPool = [];

/** @type {number} Current index in the random rotation */
let wordCarouselIdx = 0;

/**
 * Quick-pick favorite words with dedicated number keys.
 * @type {Array<{key: string, word: string, emoji: string}>}
 */
const WORD_FAVORITES = [
  { key: '1', word: 'LUA', emoji: '\uD83D\uDC67' },
  { key: '2', word: 'SORA', emoji: '\uD83D\uDC76' },
  { key: '3', word: 'MAMA', emoji: '\uD83D\uDC69' },
  { key: '4', word: 'DADA', emoji: '\uD83D\uDC68' },
  { key: '5', word: 'LOVE', emoji: '\u2764\uFE0F' },
  { key: '6', word: 'CAT', emoji: '\uD83D\uDC31' },
  { key: '7', word: 'ROCKET', emoji: '\uD83D\uDE80' },
  { key: '8', word: 'HAPPY', emoji: '\uD83D\uDE0A' },
];

/**
 * Sets up a Words round: shows a random word rotating in the center
 * (Space to pick it) plus quick-pick favorites on number keys.
 */
function wordsRound() {
  wordSelecting = true;
  currentWordData = null;
  currentWordLetterIdx = 0;

  promptEmoji.textContent = '\uD83D\uDCDD';
  promptText.innerHTML = t('pickWord');

  // Build shuffled pool for random rotation (filtered by difficulty)
  const maxLen = stars < 3 ? 4 : Infinity;
  wordCarouselPool = shuffle(WORDS_DATA.filter(w => w.word.length <= maxLen));
  wordCarouselIdx = 0;

  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';
  activeKeyMap = {};

  TouchKB.hide(); // keyboard only appears in the spelling phase
  renderWordPicker();
  startWordCarouselTimer();

  setKeyHint(t('pickWordHint'));
  setTimeout(() => Audio_.speak(t('pickWord')), 300);
}

/** Renders the word picker: rotating random word + quick-pick favorites.
 * The rotating word and each favorite are tappable (touch support). */
function renderWordPicker() {
  const cur = wordCarouselPool[wordCarouselIdx];

  let html = '<div class="word-carousel">' +
    '<div class="carousel-current">' + cur.emoji + ' ' + cur.word + '</div>' +
    '</div>' +
    '<div class="carousel-controls">' +
    keycapHTML('Space', 'large active-key') + ' <span class="carousel-or">' + t('orPick') + '</span>' +
    '</div>' +
    '<div class="word-favorites">';

  WORD_FAVORITES.forEach(fav => {
    html += '<div class="fav-word">' + keycapHTML(fav.key, 'small') + ' ' + fav.emoji + ' ' + fav.word + '</div>';
  });

  html += '</div>';
  extraArea.innerHTML = html;

  // Tap the rotating word to pick it, or tap a favorite
  const curEl = extraArea.querySelector('.carousel-current');
  if (curEl) curEl.addEventListener('click', () => selectWord(wordCarouselPool[wordCarouselIdx]));
  extraArea.querySelectorAll('.fav-word').forEach((favEl, i) => {
    favEl.addEventListener('click', () => {
      const wordObj = WORDS_DATA.find(w => w.word === WORD_FAVORITES[i].word);
      if (wordObj) selectWord(wordObj);
    });
  });
}

/** Starts the auto-scroll timer for the random word display. */
function startWordCarouselTimer() {
  clearInterval(wordCarouselTimer);
  wordCarouselTimer = setInterval(() => {
    if (!wordSelecting) return;
    wordCarouselIdx = (wordCarouselIdx + 1) % wordCarouselPool.length;
    // Only update the rotating word, not the whole picker
    const curEl = extraArea.querySelector('.carousel-current');
    if (curEl) {
      const cur = wordCarouselPool[wordCarouselIdx];
      curEl.textContent = cur.emoji + ' ' + cur.word;
    }
  }, 1500);
}

/**
 * Selects a word (from carousel or quick-pick) and switches to spelling mode.
 * @param {{word: string, emoji: string, category: string}} wordObj
 */
function selectWord(wordObj) {
  if (inputLocked || !wordSelecting) return;
  clearInterval(wordCarouselTimer);
  wordSelecting = false;
  currentWordData = wordObj;
  currentWordLetterIdx = 0;

  Audio_.tap();
  promptEmoji.textContent = currentWordData.emoji;
  promptText.innerHTML = t('spellWord');

  renderWordLetters();

  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';

  updateWordKeyMap();
  TouchKB.show(); // spelling needs letters — show the tap keyboard on touch devices

  setTimeout(() => Audio_.speak(`${t('spell')} ${currentWordData.word}! ${t('press')} ${currentWordData.word[0]}!`), 300);
}

/**
 * Renders the word letter tiles in extraArea, highlighting the current
 * letter and showing a keycap hint for the expected key.
 */
function renderWordLetters() {
  const word = currentWordData.word;
  let html = '<div class="word-display">';
  for (let i = 0; i < word.length; i++) {
    let cls = 'word-letter ';
    if (i < currentWordLetterIdx) cls += 'completed';
    else if (i === currentWordLetterIdx) cls += 'current';
    else cls += 'pending';
    html += `<span class="${cls}">${word[i]}</span>`;
  }
  html += '</div>';

  // Key hint for current letter
  const currentLetter = word[currentWordLetterIdx];
  if (currentWordLetterIdx < word.length) {
    html += `<div class="word-key-hint"><span class="hint-label">Press:</span> ${keycapHTML(currentLetter, 'large active-key')}</div>`;
  }

  extraArea.innerHTML = html;
  if (currentWordLetterIdx < word.length) {
    setKeyHint(`${t('press')} ${currentLetter}!`);
  }
}

/**
 * Updates activeKeyMap for the current word letter. Maps the correct
 * letter to -1 (sentinel) and all other letters to -2 (wrong).
 */
function updateWordKeyMap() {
  activeKeyMap = {};
  if (!currentWordData || currentWordLetterIdx >= currentWordData.word.length) return;
  const expectedKey = currentWordData.word[currentWordLetterIdx].toLowerCase();
  // Map the correct key to a special handler index -1 (word mode)
  activeKeyMap[expectedKey] = -1; // sentinel for word mode
  correctKey = expectedKey;

  // Also map ALL letter keys so wrong presses give feedback
  for (const ch of 'abcdefghijklmnopqrstuvwxyz') {
    if (!activeKeyMap.hasOwnProperty(ch)) {
      activeKeyMap[ch] = -2; // sentinel for wrong letter
    }
  }
}

/**
 * Handles a keypress in Words mode. On correct letter: advances to the
 * next letter (or completes the word). On wrong letter: shakes the
 * current tile and resets the streak.
 * @param {string} key - Lowercase letter key pressed
 */
function handleWordKeyPress(key) {
  if (inputLocked || !currentWordData) return;
  const expected = currentWordData.word[currentWordLetterIdx].toLowerCase();

  if (key === expected) {
    // Correct letter!
    Audio_.correct();
    currentWordLetterIdx++;
    renderWordLetters();

    if (currentWordLetterIdx >= currentWordData.word.length) {
      // Word complete!
      inputLocked = true;
      Audio_.celebration();
      showCelebration();
      earnStar();

      const enc = t('encouragements');
      setTimeout(() => Audio_.speak(`${enc[Math.floor(Math.random() * enc.length)]} ${currentWordData.word}!`), 400);

      setTimeout(() => {
        if (stars < MAX_STARS) {
          inputLocked = false;
          nextRound();
        }
      }, 1600);
    } else {
      updateWordKeyMap();
      // Speak next letter (delay so the correct chime finishes first)
      setTimeout(() => Audio_.speak(`${currentWordData.word[currentWordLetterIdx]}!`, 1.0), 500);
    }
  } else {
    // Wrong letter
    Audio_.wrong();
    resetStreak();
    // Shake the current letter
    const currentEl = extraArea.querySelector('.word-letter.current');
    if (currentEl) {
      currentEl.style.animation = 'wrongShake 0.4s ease-out';
      setTimeout(() => currentEl.style.animation = '', 400);
    }
    // Speak the expected letter to help the child learn
    setTimeout(() => Audio_.speak(`${t('press')} ${expected.toUpperCase()}!`, 1.0), 500);
  }
}

// ============================================
// FIX THE WORD Game — type the missing letter(s)
// ============================================

/** @type {{word: string, emoji: string, category: string}|null} Word for the current Fix the Word round */
let fixWordData = null;

/** @type {number[]} Sorted indices of the blank (missing) letters */
let fixBlanks = [];

/** @type {number} How many blanks have been filled so far */
let fixFilledCount = 0;

/** @type {number} Wrong guesses on the current blank (drives escalating hints) */
let fixWrongCount = 0;

/**
 * Sets up a Fix the Word round: shows a word with one or two letters
 * hidden (per level) plus its emoji, and the child types what's missing.
 * Unlike the Words game there is no on-screen key hint — she has to
 * recall the letter from hearing the word.
 * Level 0: first letter hidden. Level 1: any one letter. Level 2: two letters.
 */
function fixwordRound() {
  const level = getLevel('fixword');
  // Progressive: short words first, longer words at 3+ stars
  const maxLen = stars < 3 ? 4 : 6;
  const minLen = level === 2 ? 4 : 3; // two blanks need at least 4 letters
  const pool = WORDS_DATA.filter(w => w.word.length >= minLen && w.word.length <= maxLen);
  fixWordData = pool[Math.floor(Math.random() * pool.length)];
  const word = fixWordData.word;

  if (level === 0) {
    fixBlanks = [0];
  } else if (level === 1) {
    fixBlanks = [Math.floor(Math.random() * word.length)];
  } else {
    const a = Math.floor(Math.random() * word.length);
    let b;
    do { b = Math.floor(Math.random() * word.length); } while (b === a);
    fixBlanks = [a, b].sort((x, y) => x - y);
  }
  fixFilledCount = 0;
  fixWrongCount = 0;

  promptEmoji.textContent = fixWordData.emoji;
  promptText.innerHTML = t('fixPrompt');

  renderFixWord();

  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';
  activeKeyMap = {};
  correctKey = word[fixBlanks[0]].toLowerCase();

  TouchKB.show(); // free typing — show the tap keyboard on touch devices
  setKeyHint(t('fixHint'));
  setTimeout(() => Audio_.speak(`${word}! ${t('fixPrompt')}`), 300);
}

/**
 * Renders the Fix the Word tiles: given letters are shown, filled blanks
 * turn green, the current blank pulses with a "?", later blanks show "?".
 */
function renderFixWord() {
  const word = fixWordData.word;
  let html = '<div class="word-display">';
  for (let i = 0; i < word.length; i++) {
    const blankPos = fixBlanks.indexOf(i);
    if (blankPos === -1) {
      html += `<span class="word-letter given">${word[i]}</span>`;
    } else if (blankPos < fixFilledCount) {
      html += `<span class="word-letter completed">${word[i]}</span>`;
    } else if (blankPos === fixFilledCount) {
      html += `<span class="word-letter current">?</span>`;
    } else {
      html += `<span class="word-letter pending">?</span>`;
    }
  }
  html += '</div>';
  extraArea.innerHTML = html;
}

/**
 * Handles a letter keypress in Fix the Word mode. Correct letter fills
 * the blank (round completes when all blanks are filled). Wrong letters
 * shake the tile; the word is re-spoken, and after two misses on the
 * same blank the expected letter is spoken as a rescue hint.
 * @param {string} key - Lowercase letter key pressed
 */
function handleFixWordKeyPress(key) {
  if (inputLocked || !fixWordData) return;
  const word = fixWordData.word;
  const expected = word[fixBlanks[fixFilledCount]].toLowerCase();

  if (key === expected) {
    Audio_.correct();
    fixFilledCount++;
    fixWrongCount = 0;
    renderFixWord();

    if (fixFilledCount >= fixBlanks.length) {
      // Word fixed!
      inputLocked = true;
      Audio_.celebration();
      showCelebration();
      earnStar();

      const enc = t('encouragements');
      setTimeout(() => Audio_.speak(`${enc[Math.floor(Math.random() * enc.length)]} ${word}!`), 400);

      setTimeout(() => {
        if (stars < MAX_STARS) {
          inputLocked = false;
          nextRound();
        }
      }, 1600);
    } else {
      correctKey = word[fixBlanks[fixFilledCount]].toLowerCase();
      setTimeout(() => Audio_.speak(word, 0.9), 500);
    }
  } else {
    Audio_.wrong();
    resetStreak();
    fixWrongCount++;
    const currentEl = extraArea.querySelector('.word-letter.current');
    if (currentEl) {
      currentEl.style.animation = 'wrongShake 0.4s ease-out';
      setTimeout(() => currentEl.style.animation = '', 400);
    }
    // First miss: re-speak the word. Two or more: rescue hint with the letter.
    if (fixWrongCount >= 2) {
      setTimeout(() => Audio_.speak(`${t('press')} ${expected.toUpperCase()}!`, 1.0), 500);
    } else {
      setTimeout(() => Audio_.speak(word, 0.85), 500);
    }
  }
}

// ============================================
// WORD SEARCH Game — find the hidden word's row/column
// ============================================

/**
 * State for the current Word Search round.
 * `line` is where the target word is hidden; `cells` are its grid positions.
 * @type {{target: {word: string, emoji: string}, grid: string[][], line: {type: 'row'|'col', idx: number}, cells: Array<{r: number, c: number}>, rows: number, cols: number, level: number}|null}
 */
let wsState = null;

/**
 * Counts how many rows/columns contain `word` reading left-to-right or
 * top-to-bottom. Used to guarantee the puzzle has exactly one answer.
 * @param {string[][]} grid
 * @param {string} word
 * @returns {number}
 */
function wsCountOccurrences(grid, word) {
  const lines = grid.map(row => row.join(''));
  for (let c = 0; c < grid[0].length; c++) {
    lines.push(grid.map(row => row[c]).join(''));
  }
  let count = 0;
  for (const s of lines) {
    let i = s.indexOf(word);
    while (i !== -1) { count++; i = s.indexOf(word, i + 1); }
  }
  return count;
}

/**
 * Builds a word search grid with `target` hidden in one row (or column when
 * `allowVertical`), optionally hiding a decoy word, filling the rest with
 * letters from `alphabet`. Regenerates until the target appears in exactly
 * one line so the puzzle is never ambiguous.
 * @param {string} target - Word to hide (uppercase)
 * @param {number} rows
 * @param {number} cols
 * @param {boolean} allowVertical - Allow the target/decoy in a column
 * @param {string|null} decoy - Optional look-alike word to hide too
 * @param {string} alphabet - Letters used to fill empty cells
 * @returns {{grid: string[][], line: {type: 'row'|'col', idx: number}, cells: Array<{r: number, c: number}>}|null}
 */
function wsBuildGrid(target, rows, cols, allowVertical, decoy, alphabet) {
  for (let attempt = 0; attempt < 60; attempt++) {
    const grid = Array.from({ length: rows }, () => new Array(cols).fill(null));
    const cells = [];
    let line;

    // Place the target word
    if (allowVertical && target.length <= rows && Math.random() < 0.5) {
      const c = Math.floor(Math.random() * cols);
      const start = Math.floor(Math.random() * (rows - target.length + 1));
      for (let i = 0; i < target.length; i++) {
        grid[start + i][c] = target[i];
        cells.push({ r: start + i, c });
      }
      line = { type: 'col', idx: c };
    } else {
      const r = Math.floor(Math.random() * rows);
      const start = Math.floor(Math.random() * (cols - target.length + 1));
      for (let i = 0; i < target.length; i++) {
        grid[r][start + i] = target[i];
        cells.push({ r, c: start + i });
      }
      line = { type: 'row', idx: r };
    }

    // Place the decoy word in a different line (crossing letters may overlap)
    if (decoy) {
      let placed = false;
      for (let tries = 0; tries < 40 && !placed; tries++) {
        const vertical = allowVertical && decoy.length <= rows && Math.random() < 0.5;
        if (vertical) {
          const c = Math.floor(Math.random() * cols);
          if (line.type === 'col' && c === line.idx) continue;
          const start = Math.floor(Math.random() * (rows - decoy.length + 1));
          let ok = true;
          for (let i = 0; i < decoy.length; i++) {
            const cur = grid[start + i][c];
            if (cur !== null && cur !== decoy[i]) { ok = false; break; }
          }
          if (!ok) continue;
          for (let i = 0; i < decoy.length; i++) grid[start + i][c] = decoy[i];
          placed = true;
        } else {
          if (decoy.length > cols) continue;
          const r = Math.floor(Math.random() * rows);
          if (line.type === 'row' && r === line.idx) continue;
          const start = Math.floor(Math.random() * (cols - decoy.length + 1));
          let ok = true;
          for (let i = 0; i < decoy.length; i++) {
            const cur = grid[r][start + i];
            if (cur !== null && cur !== decoy[i]) { ok = false; break; }
          }
          if (!ok) continue;
          for (let i = 0; i < decoy.length; i++) grid[r][start + i] = decoy[i];
          placed = true;
        }
      }
      if (!placed) continue;
    }

    // Fill remaining cells with random letters
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (grid[r][c] === null) {
          grid[r][c] = alphabet[Math.floor(Math.random() * alphabet.length)];
        }
      }
    }

    if (wsCountOccurrences(grid, target) === 1) return { grid, line, cells };
  }
  return null;
}

/**
 * Sets up a Word Search round: hides a word from WORDS_DATA in a letter
 * grid. The child sees the word + emoji clue and picks which row (level 1)
 * or row/column (levels 2-3) hides it. Level 3 adds a look-alike decoy word.
 * The word's location is never hinted at — only revealed after a correct pick.
 */
function wordsearchRound() {
  const level = getLevel('wordsearch');
  const rows = 4;
  // Progressive difficulty: longer words at 3+ stars
  const maxLen = level === 0 ? (stars >= 3 ? 5 : 3) : (stars >= 3 ? 4 : 3);
  const pool = WORDS_DATA.filter(w => w.word.length >= 3 && w.word.length <= maxLen);
  const target = pool[Math.floor(Math.random() * pool.length)];
  const cols = level === 0 ? Math.max(5, target.word.length + 2) : 4;
  const allowVertical = level > 0;

  // Level 3: hide a decoy that looks like the target (same first letter if possible)
  let decoy = null;
  if (level === 2) {
    const sameLen = pool.filter(w => w.word.length === target.word.length && w.word !== target.word);
    const sameFirst = sameLen.filter(w => w.word[0] === target.word[0]);
    const src = sameFirst.length ? sameFirst : sameLen;
    if (src.length) decoy = src[Math.floor(Math.random() * src.length)].word;
  }

  // Scaffold: while below 3 stars on level 1, filler letters avoid the
  // target's letters so its letters only appear inside the hidden word
  let alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (level === 0 && stars < 3) {
    alphabet = alphabet.split('').filter(ch => !target.word.includes(ch)).join('');
  }

  let built = wsBuildGrid(target.word, rows, cols, allowVertical, decoy, alphabet);
  if (!built) built = wsBuildGrid(target.word, rows, cols, allowVertical, null, alphabet);
  wsState = { target, grid: built.grid, line: built.line, cells: built.cells, rows, cols, level };

  promptEmoji.textContent = target.emoji;
  promptText.innerHTML = `${t('wsFind')} <span class="ws-target-word">${target.word}</span>`;
  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';
  renderWordSearch();

  setKeyHint(level === 0 ? t('wsRowHint') : t('wsLineHint'));
  setTimeout(() => Audio_.speak(t('wsSpeak').replace('%s', target.word)), 300);
}

/** Renders the word search board (badges + letter grid) into extraArea. */
function renderWordSearch() {
  const { grid, rows, cols, level } = wsState;
  const showCols = level > 0;
  let html = `<div class="ws-board" style="grid-template-columns: auto repeat(${cols}, auto);">`;
  if (showCols) {
    html += '<div class="ws-corner"></div>';
    for (let c = 0; c < cols; c++) {
      html += `<button class="ws-badge" data-type="col" data-idx="${c}">${keycapHTML(String(rows + c + 1), 'active-key')}</button>`;
    }
  }
  for (let r = 0; r < rows; r++) {
    html += `<button class="ws-badge" data-type="row" data-idx="${r}">${keycapHTML(String(r + 1), 'active-key')}</button>`;
    for (let c = 0; c < cols; c++) {
      html += `<div class="ws-cell${level === 0 ? ' ws-rowpick' : ''}" data-r="${r}" data-c="${c}">${grid[r][c]}</div>`;
    }
  }
  html += '</div>';
  extraArea.innerHTML = html;

  extraArea.querySelectorAll('.ws-badge').forEach(b => {
    b.addEventListener('click', () => selectWordSearchLine(b.dataset.type, parseInt(b.dataset.idx)));
  });
  // Level 1: tapping anywhere in a row picks that row
  if (level === 0) {
    extraArea.querySelectorAll('.ws-cell').forEach(cell => {
      cell.addEventListener('click', () => selectWordSearchLine('row', parseInt(cell.dataset.r)));
    });
  }
}

/**
 * Handles a number keypress in Word Search mode.
 * Keys 1-4 select rows; keys 5-8 select columns (levels 2-3 only).
 * @param {string} key - Key pressed ('1'-'8')
 */
function handleWordSearchKey(key) {
  if (!wsState) return;
  const n = parseInt(key);
  if (n >= 1 && n <= wsState.rows) {
    selectWordSearchLine('row', n - 1);
  } else if (wsState.level > 0 && n > wsState.rows && n <= wsState.rows + wsState.cols) {
    selectWordSearchLine('col', n - 1 - wsState.rows);
  }
}

/**
 * Checks whether the selected row/column hides the target word.
 * Correct: lights up the word's letters, spells it aloud, awards a star.
 * Wrong: shakes the selected line and encourages another try.
 * @param {'row'|'col'} type
 * @param {number} idx
 */
function selectWordSearchLine(type, idx) {
  if (inputLocked || !wsState) return;
  const { line, cells, target } = wsState;

  const badgeKeycap = extraArea.querySelector(`.ws-badge[data-type="${type}"][data-idx="${idx}"] .keycap`);
  if (badgeKeycap) {
    badgeKeycap.classList.add('pressed-anim');
    setTimeout(() => badgeKeycap.classList.remove('pressed-anim'), 150);
  }

  if (type === line.type && idx === line.idx) {
    inputLocked = true;
    cells.forEach(({ r, c }, i) => {
      const el = extraArea.querySelector(`.ws-cell[data-r="${r}"][data-c="${c}"]`);
      if (el) setTimeout(() => el.classList.add('ws-found'), i * 120);
    });
    Audio_.correct();
    showCelebration();
    earnStar();

    // Spell the found word aloud: "C, A, T. CAT!"
    const spell = `${target.word.split('').join(', ')}. ${target.word}!`;
    setTimeout(() => Audio_.speak(spell, 0.8, 'en'), 500);

    setTimeout(() => {
      Audio_.celebration();
      if (stars < MAX_STARS) {
        setTimeout(() => {
          inputLocked = false;
          nextRound();
        }, 1000);
      }
    }, 900);
  } else {
    const lineCells = extraArea.querySelectorAll(
      type === 'row' ? `.ws-cell[data-r="${idx}"]` : `.ws-cell[data-c="${idx}"]`);
    lineCells.forEach(el => el.classList.add('ws-miss'));
    Audio_.wrong();
    resetStreak();
    const ta = t('tryAgain');
    setTimeout(() => Audio_.speak(ta[Math.floor(Math.random() * ta.length)]), 300);
    setTimeout(() => lineCells.forEach(el => el.classList.remove('ws-miss')), 700);
  }
}

// ============================================
// PATTERNS Game — "What comes next?" press 1, 2, 3, 4
// ============================================

/**
 * Pattern templates. Each defines a repeating sequence and the display pool.
 * The pattern array indices refer into the pool for that round.
 * @type {Array<{name: string, pool: string[], pattern: number[]}>}
 */
const PATTERNS_DATA = [
  // AB patterns (simplest)
  { name: 'fruits', pool: ['🍎', '🍌'], pattern: [0, 1, 0, 1, 0, 1] },
  { name: 'animals', pool: ['🐱', '🐕'], pattern: [0, 1, 0, 1, 0, 1] },
  { name: 'sky', pool: ['⭐', '🌙'], pattern: [0, 1, 0, 1, 0, 1] },
  { name: 'nature', pool: ['🌸', '🌿'], pattern: [0, 1, 0, 1, 0, 1] },
  { name: 'food', pool: ['🍪', '🍩'], pattern: [0, 1, 0, 1, 0, 1] },
  { name: 'hearts', pool: ['❤️', '💙'], pattern: [0, 1, 0, 1, 0, 1] },
  // ABC patterns
  { name: 'trio', pool: ['🔴', '🟡', '🔵'], pattern: [0, 1, 2, 0, 1, 2] },
  { name: 'pets', pool: ['🐱', '🐕', '🐟'], pattern: [0, 1, 2, 0, 1, 2] },
  { name: 'weather', pool: ['☀️', '☁️', '🌧️'], pattern: [0, 1, 2, 0, 1, 2] },
  { name: 'shapes', pool: ['🔵', '🟢', '🟣'], pattern: [0, 1, 2, 0, 1, 2] },
  // AABB patterns
  { name: 'double', pool: ['🎈', '🎀'], pattern: [0, 0, 1, 1, 0, 0] },
  { name: 'paired', pool: ['🐻', '🐰'], pattern: [0, 0, 1, 1, 0, 0] },
  // ABB patterns
  { name: 'abb1', pool: ['🌟', '🌈'], pattern: [0, 1, 1, 0, 1, 1] },
  { name: 'abb2', pool: ['🍎', '🍊'], pattern: [0, 1, 1, 0, 1, 1] },
];

/**
 * Sets up a Patterns round: shows a sequence of emojis with the last
 * one hidden as "?", and 4 choices for what comes next. Keys 1-4.
 */
function patternsRound() {
  // Progressive: stars 0-4 use AB patterns only (first 6), stars 5+ use all patterns
  const pool = stars < 3 ? PATTERNS_DATA.slice(0, 6) : PATTERNS_DATA;
  const template = pool[Math.floor(Math.random() * pool.length)];
  const sequence = template.pattern.map(i => template.pool[i]);

  // The answer is the last item; show all but last, then "?"
  const shown = sequence.slice(0, -1);
  const answer = sequence[sequence.length - 1];

  // Build wrong choices from the pool + some random emojis
  const distractors = ['🎪', '🎭', '🎯', '🎲', '🦄', '🌻', '🍕', '🎸'];
  const wrongPool = [...template.pool.filter(e => e !== answer), ...distractors];
  const options = pickN([answer, ...wrongPool], 4, answer);
  const correctIdx = options.indexOf(answer);

  promptEmoji.textContent = '\uD83D\uDD01';
  promptText.innerHTML = t('whatNext');

  // Show the pattern sequence
  let patternHTML = '<div class="pattern-display">';
  shown.forEach((item, i) => {
    patternHTML += `<span class="pattern-item" style="animation-delay:${i * 0.08}s">${item}</span>`;
  });
  patternHTML += '<span class="pattern-item mystery">❓</span>';
  patternHTML += '</div>';
  extraArea.innerHTML = patternHTML;

  activeKeyMap = {};
  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';
  options.forEach((item, i) => {
    const keyNum = String(i + 1);
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.dataset.key = keyNum;
    btn.innerHTML = `<span class="choice-visual">${item}</span><span class="choice-keycap">${keycapHTML(keyNum)}</span>`;
    btn.addEventListener('click', () => handleAnswer(i, correctIdx, () => {
      // Reveal the answer in the pattern
      const mystery = extraArea.querySelector('.pattern-item.mystery');
      if (mystery) {
        mystery.textContent = answer;
        mystery.classList.remove('mystery');
        mystery.style.border = '3px solid var(--green)';
        mystery.style.background = 'linear-gradient(135deg, rgba(46, 204, 113, 0.2), rgba(46, 204, 113, 0.1))';
      }
    }));
    choicesEl.appendChild(btn);
    activeKeyMap[keyNum] = i;
  });
  correctKey = String(correctIdx + 1);


  setKeyHint(t('whatNext'));
  setTimeout(() => Audio_.speak(t('whatNextPattern')), 300);
}

// ============================================
// RHYMES Game — "What rhymes with ___?" press 1, 2, 3, 4
// ============================================

/**
 * Rhyme groups for the Rhymes game. Each group contains words that rhyme.
 * @type {Array<{words: Array<{word: string, emoji: string}>}>}
 */
const RHYMES_DATA = [
  { words: [{ word: 'CAT', emoji: '🐱' }, { word: 'HAT', emoji: '🎩' }, { word: 'BAT', emoji: '🦇' }, { word: 'MAT', emoji: '🟫' }] },
  { words: [{ word: 'DOG', emoji: '🐕' }, { word: 'LOG', emoji: '🪵' }, { word: 'FOG', emoji: '🌫️' }, { word: 'FROG', emoji: '🐸' }] },
  { words: [{ word: 'BEAR', emoji: '🐻' }, { word: 'HAIR', emoji: '💇' }, { word: 'CHAIR', emoji: '🪑' }, { word: 'PEAR', emoji: '🍐' }] },
  { words: [{ word: 'BEE', emoji: '🐝' }, { word: 'TREE', emoji: '🌳' }, { word: 'KEY', emoji: '🔑' }, { word: 'SEA', emoji: '🌊' }] },
  { words: [{ word: 'FISH', emoji: '🐟' }, { word: 'DISH', emoji: '🍽️' }, { word: 'WISH', emoji: '🌠' }] },
  { words: [{ word: 'CAKE', emoji: '🎂' }, { word: 'LAKE', emoji: '🏞️' }, { word: 'SNAKE', emoji: '🐍' }, { word: 'RAKE', emoji: '🧹' }] },
  { words: [{ word: 'MOON', emoji: '🌙' }, { word: 'SPOON', emoji: '🥄' }, { word: 'TUNE', emoji: '🎵' }, { word: 'BALLOON', emoji: '🎈' }] },
  { words: [{ word: 'STAR', emoji: '⭐' }, { word: 'CAR', emoji: '🚗' }, { word: 'JAR', emoji: '🏺' }, { word: 'FAR', emoji: '🔭' }] },
  { words: [{ word: 'KING', emoji: '🤴' }, { word: 'RING', emoji: '💍' }, { word: 'SING', emoji: '🎤' }, { word: 'WING', emoji: '🪽' }] },
  { words: [{ word: 'SUN', emoji: '☀️' }, { word: 'FUN', emoji: '🎉' }, { word: 'RUN', emoji: '🏃' }, { word: 'BUN', emoji: '🍔' }] },
  { words: [{ word: 'PIG', emoji: '🐷' }, { word: 'BIG', emoji: '🏔️' }, { word: 'DIG', emoji: '⛏️' }, { word: 'WIG', emoji: '👩' }] },
  { words: [{ word: 'BALL', emoji: '⚽' }, { word: 'TALL', emoji: '🦒' }, { word: 'WALL', emoji: '🧱' }, { word: 'FALL', emoji: '🍂' }] },
  { words: [{ word: 'BOAT', emoji: '⛵' }, { word: 'GOAT', emoji: '🐐' }, { word: 'COAT', emoji: '🧥' }] },
  { words: [{ word: 'RAIN', emoji: '🌧️' }, { word: 'TRAIN', emoji: '🚂' }, { word: 'BRAIN', emoji: '🧠' }, { word: 'PLANE', emoji: '✈️' }] },
  { words: [{ word: 'BUG', emoji: '🐛' }, { word: 'HUG', emoji: '🤗' }, { word: 'MUG', emoji: '☕' }, { word: 'RUG', emoji: '🟤' }] },
];

/**
 * Non-rhyming distractor words used when a rhyme group has fewer than 4 words.
 * @type {Array<{word: string, emoji: string}>}
 */
const RHYME_DISTRACTORS = [
  { word: 'BOOK', emoji: '📖' }, { word: 'DUCK', emoji: '🦆' }, { word: 'SHOE', emoji: '👟' },
  { word: 'LAMP', emoji: '💡' }, { word: 'DRUM', emoji: '🥁' }, { word: 'MILK', emoji: '🥛' },
  { word: 'SOCK', emoji: '🧦' }, { word: 'BELL', emoji: '🔔' }, { word: 'FROG', emoji: '🐸' },
  { word: 'NEST', emoji: '🪹' }, { word: 'CLOUD', emoji: '☁️' }, { word: 'BIRD', emoji: '🐦' },
];

/**
 * Sets up a Rhymes round: picks a prompt word from a rhyme group, shows
 * one correct rhyming word and 3 wrong choices. Keys 1-4.
 */
function rhymesRound() {
  const group = RHYMES_DATA[Math.floor(Math.random() * RHYMES_DATA.length)];
  // Pick a prompt word and a different rhyming answer
  const shuffledGroup = shuffle(group.words);
  const prompt = shuffledGroup[0];
  const answer = shuffledGroup[1];

  // Build wrong choices: pick from distractors that aren't in this rhyme group
  const groupWords = group.words.map(w => w.word);
  const wrongPool = RHYME_DISTRACTORS.filter(d => !groupWords.includes(d.word));
  const wrongChoices = shuffle(wrongPool).slice(0, 3);

  const options = shuffle([answer, ...wrongChoices]);
  const correctIdx = options.indexOf(answer);

  promptEmoji.textContent = prompt.emoji;
  promptText.innerHTML = `${t('whatRhymes')} <b>${prompt.word}</b>?`;
  extraArea.innerHTML = '';

  activeKeyMap = {};
  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';
  options.forEach((item, i) => {
    const keyNum = String(i + 1);
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.dataset.key = keyNum;
    btn.innerHTML = `<span class="choice-visual">${item.emoji}</span><span class="choice-label">${item.word}</span><span class="choice-keycap">${keycapHTML(keyNum)}</span>`;
    btn.addEventListener('click', () => handleAnswer(i, correctIdx));
    choicesEl.appendChild(btn);
    activeKeyMap[keyNum] = i;
  });
  correctKey = String(correctIdx + 1);


  setKeyHint(`${t('whatRhymes')} ${prompt.word}?`);
  setTimeout(() => Audio_.speak(`${t('whatRhymes')} ${prompt.word}?`), 300);
}


// ============================================
// READING Game — onset-rime blending for early readers
// ============================================

/**
 * Word families for the Reading game. Each family shares a rime (ending sound)
 * and has 4 words with distinct onsets (starting sounds).
 * @type {Array<{rime: string, words: Array<{onset: string, word: string, emoji: string}>}>}
 */
const WORD_FAMILIES = [
  { rime: 'at', words: [
    { onset: 'c', word: 'cat', emoji: '🐱' },
    { onset: 'h', word: 'hat', emoji: '🎩' },
    { onset: 'b', word: 'bat', emoji: '🦇' },
    { onset: 'r', word: 'rat', emoji: '🐀' },
  ]},
  { rime: 'an', words: [
    { onset: 'c', word: 'can', emoji: '🥫' },
    { onset: 'f', word: 'fan', emoji: '🪭' },
    { onset: 'm', word: 'man', emoji: '👨' },
    { onset: 'v', word: 'van', emoji: '🚐' },
  ]},
  { rime: 'og', words: [
    { onset: 'd', word: 'dog', emoji: '🐕' },
    { onset: 'l', word: 'log', emoji: '🪵' },
    { onset: 'f', word: 'fog', emoji: '🌫️' },
    { onset: 'h', word: 'hog', emoji: '🐗' },
  ]},
  { rime: 'ug', words: [
    { onset: 'b', word: 'bug', emoji: '🐛' },
    { onset: 'm', word: 'mug', emoji: '☕' },
    { onset: 'h', word: 'hug', emoji: '🤗' },
    { onset: 'j', word: 'jug', emoji: '🫗' },
  ]},
  { rime: 'un', words: [
    { onset: 's', word: 'sun', emoji: '☀️' },
    { onset: 'f', word: 'fun', emoji: '🎉' },
    { onset: 'r', word: 'run', emoji: '🏃' },
    { onset: 'b', word: 'bun', emoji: '🍞' },
  ]},
  { rime: 'en', words: [
    { onset: 'h', word: 'hen', emoji: '🐔' },
    { onset: 'p', word: 'pen', emoji: '🖊️' },
    { onset: 't', word: 'ten', emoji: '🔟' },
    { onset: 'd', word: 'den', emoji: '🏠' },
  ]},
  { rime: 'ig', words: [
    { onset: 'p', word: 'pig', emoji: '🐷' },
    { onset: 'b', word: 'big', emoji: '🐘' },
    { onset: 'd', word: 'dig', emoji: '⛏️' },
    { onset: 'w', word: 'wig', emoji: '💇' },
  ]},
  { rime: 'op', words: [
    { onset: 'h', word: 'hop', emoji: '🐸' },
    { onset: 'm', word: 'mop', emoji: '🧹' },
    { onset: 'p', word: 'pop', emoji: '💥' },
    { onset: 't', word: 'top', emoji: '🔝' },
  ]},
];

/**
 * Sets up a Reading round.
 * Stars 0-2: Onset-rime — show picture + rime, child presses the starting letter.
 * Stars 3-4: Full CVC blending — show letters sounded out, child picks the picture.
 */
function readingRound() {
  const family = WORD_FAMILIES[Math.floor(Math.random() * WORD_FAMILIES.length)];
  const target = family.words[Math.floor(Math.random() * family.words.length)];

  if (stars < 3) {
    // ---- Onset-rime mode ----
    promptEmoji.textContent = target.emoji;
    promptText.innerHTML = t('whatStarts') + ' <strong>' + target.word + '</strong>?';

    // Show the rime with a slot for the missing onset
    extraArea.innerHTML = '<div class="blend-display">' +
      '<span class="blend-slot">?</span>' +
      '<span class="blend-rime-text">' + family.rime + '</span>' +
      '</div>';

    // 4 letter choices from this word family (press actual letter keys!)
    const options = shuffle([...family.words]);
    const correctIdx = options.indexOf(target);

    activeKeyMap = {};
    choicesEl.className = 'choices';
    choicesEl.innerHTML = '';
    options.forEach((w, i) => {
      const key = w.onset.toLowerCase();
      const btn = document.createElement('button');
      btn.className = 'choice-btn blend-choice';
      btn.dataset.key = key;
      btn.innerHTML = '<span class="choice-visual blend-letter">' + w.onset.toUpperCase() +
        '</span><span class="choice-keycap">' + keycapHTML(key.toUpperCase()) + '</span>';
      btn.addEventListener('click', () => handleAnswer(i, correctIdx, () => {
        extraArea.innerHTML = '<div class="blend-result">' +
          '<span class="blend-onset-big">' + target.onset + '</span>' +
          '<span class="blend-rime-text">' + family.rime + '</span>' +
          '<span class="blend-arrow">→</span>' +
          '<span class="blend-word-big">' + target.word + '!</span></div>';
        setTimeout(() => Audio_.speak(target.onset + '...' + family.rime + '...' + target.word + '!'), 200);
      }));
      choicesEl.appendChild(btn);
      activeKeyMap[key] = i;
    });
    correctKey = target.onset.toLowerCase();

    setKeyHint(t('whatStarts') + ' ' + target.word + '?');
    setTimeout(() => Audio_.speak(target.word + '! What sound does ' + target.word + ' start with?'), 300);

  } else {
    // ---- Full CVC blending mode ----
    const letters = target.word.split('');
    promptEmoji.textContent = '📖';
    promptText.innerHTML = t('whatWordIs');

    // Show individual letters being sounded out
    extraArea.innerHTML = '<div class="blend-display">' +
      letters.map(l => '<span class="blend-letter-big">' + l + '</span>').join('<span class="blend-dot">·</span>') +
      '</div>';

    // 4 picture choices: correct + 3 from other families
    const otherWords = WORD_FAMILIES.filter(f => f !== family).flatMap(f => f.words);
    const distractors = shuffle(otherWords).slice(0, 3);
    const options = shuffle([target, ...distractors]);
    const correctIdx = options.indexOf(target);

    activeKeyMap = {};
    choicesEl.className = 'choices';
    choicesEl.innerHTML = '';
    options.forEach((w, i) => {
      const keyNum = String(i + 1);
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.dataset.key = keyNum;
      btn.innerHTML = '<span class="choice-visual">' + w.emoji +
        '</span><span class="choice-label">' + w.word +
        '</span><span class="choice-keycap">' + keycapHTML(keyNum) + '</span>';
      btn.addEventListener('click', () => handleAnswer(i, correctIdx, () => {
        setTimeout(() => Audio_.speak(letters.join('...') + '...' + target.word + '!'), 200);
      }));
      choicesEl.appendChild(btn);
      activeKeyMap[keyNum] = i;
    });
    correctKey = String(correctIdx + 1);

    setKeyHint(letters.join(' · ') + ' = ?');
    setTimeout(() => Audio_.speak(letters.join('...') + '... what word?'), 300);
  }
}

// ============================================
// OPPOSITES Game — find the opposite concept
// ============================================

/**
 * Opposite pairs for the Opposites game.
 * Each pair has two concepts with emoji visuals and bilingual names.
 * @type {Array<{a: {emoji: string, name: string, pt: string}, b: {emoji: string, name: string, pt: string}}>}
 */
const OPPOSITES_DATA = [
  { a: { emoji: '🐘', name: 'Big', pt: 'Grande' },     b: { emoji: '🐜', name: 'Small', pt: 'Pequeno' } },
  { a: { emoji: '🔥', name: 'Hot', pt: 'Quente' },     b: { emoji: '🧊', name: 'Cold', pt: 'Frio' } },
  { a: { emoji: '🐆', name: 'Fast', pt: 'Rápido' },    b: { emoji: '🐢', name: 'Slow', pt: 'Lento' } },
  { a: { emoji: '😊', name: 'Happy', pt: 'Feliz' },    b: { emoji: '😢', name: 'Sad', pt: 'Triste' } },
  { a: { emoji: '☀️', name: 'Day', pt: 'Dia' },        b: { emoji: '🌙', name: 'Night', pt: 'Noite' } },
  { a: { emoji: '⬆️', name: 'Up', pt: 'Cima' },        b: { emoji: '⬇️', name: 'Down', pt: 'Baixo' } },
  { a: { emoji: '🧸', name: 'Soft', pt: 'Macio' },     b: { emoji: '🪨', name: 'Hard', pt: 'Duro' } },
  { a: { emoji: '🌞', name: 'Light', pt: 'Claro' },    b: { emoji: '🌑', name: 'Dark', pt: 'Escuro' } },
  { a: { emoji: '📢', name: 'Loud', pt: 'Alto' },      b: { emoji: '🤫', name: 'Quiet', pt: 'Silêncio' } },
  { a: { emoji: '🏋️', name: 'Heavy', pt: 'Pesado' },   b: { emoji: '🪶', name: 'Light', pt: 'Leve' } },
  { a: { emoji: '🧓', name: 'Old', pt: 'Velho' },      b: { emoji: '👶', name: 'Young', pt: 'Novo' } },
  { a: { emoji: '🏔️', name: 'Tall', pt: 'Alto' },      b: { emoji: '🍄', name: 'Short', pt: 'Baixo' } },
  { a: { emoji: '📦', name: 'Full', pt: 'Cheio' },     b: { emoji: '🫙', name: 'Empty', pt: 'Vazio' } },
  { a: { emoji: '🌊', name: 'Wet', pt: 'Molhado' },    b: { emoji: '🏜️', name: 'Dry', pt: 'Seco' } },
];

/**
 * Sets up an Opposites round. Shows a concept (emoji + name spoken aloud),
 * asks the child to find its opposite from 4 emoji choices.
 */
function oppositesRound() {
  const pair = OPPOSITES_DATA[Math.floor(Math.random() * OPPOSITES_DATA.length)];
  // Randomly pick which side is the prompt and which is the answer
  const flip = Math.random() < 0.5;
  const prompt = flip ? pair.a : pair.b;
  const answer = flip ? pair.b : pair.a;

  // Build 4 choices: the correct opposite + 3 random distractors
  const otherSides = OPPOSITES_DATA
    .filter(p => p !== pair)
    .flatMap(p => [p.a, p.b]);
  const distractors = shuffle(otherSides).slice(0, 3);
  const options = shuffle([answer, ...distractors]);
  const correctIdx = options.indexOf(answer);

  // Show the prompt concept with large emoji
  promptEmoji.textContent = prompt.emoji;
  const promptName = lang === 'pt' ? prompt.pt : prompt.name;
  promptText.innerHTML = t('findOpposite') + ' <strong>' + promptName + '</strong>';
  extraArea.innerHTML = '';

  activeKeyMap = {};
  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';
  options.forEach((opt, i) => {
    const keyNum = String(i + 1);
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.dataset.key = keyNum;
    btn.innerHTML = '<span class="choice-visual">' + opt.emoji + '</span>' + bilingualLabel(opt.name, opt.pt) + '<span class="choice-keycap">' + keycapHTML(keyNum) + '</span>';
    btn.addEventListener('click', () => handleAnswer(i, correctIdx));
    choicesEl.appendChild(btn);
    activeKeyMap[keyNum] = i;
  });
  correctKey = String(correctIdx + 1);

  const speakName = lang === 'pt' ? prompt.pt : prompt.name;
  setKeyHint(t('findOpposite') + ' ' + speakName);
  setTimeout(() => Audio_.speak(t('oppositeOf') + ' ' + speakName + '?'), 300);
}

// ============================================
// MEMORY Game — flip matching pairs with keys 1-8
// ============================================

/**
 * Emoji pool for memory cards.
 * @type {string[]}
 */
const MEMORY_EMOJIS = ['🐱', '🐕', '🌟', '🎈', '🍎', '🐸', '🌈', '🎂', '🦋', '🐻', '🌻', '🍕', '🚀', '🐝', '🎵', '🐷'];

/**
 * State for the current memory game.
 * @type {{cards: string[], revealed: boolean[], matched: boolean[], firstFlip: number|null, pairsLeft: number}}
 */
let memoryState = { cards: [], revealed: [], matched: [], firstFlip: null, pairsLeft: 0 };

/**
 * Sets up a Memory round: creates a 4x2 grid of 4 pairs (8 cards),
 * all face-down. Player presses 1-8 to flip cards and find matches.
 */
function memoryRound() {
  // Pick 4 random emojis, duplicate for pairs, shuffle
  const picked = shuffle(MEMORY_EMOJIS).slice(0, 4);
  const cards = shuffle([...picked, ...picked]);

  memoryState = {
    cards: cards,
    revealed: new Array(8).fill(false),
    matched: new Array(8).fill(false),
    firstFlip: null,
    pairsLeft: 4,
  };

  promptEmoji.textContent = '\uD83E\uDDE0';
  promptText.innerHTML = t('remember');
  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';

  // Peek: briefly show all cards face-up so the child can memorize
  inputLocked = true;
  memoryState.revealed.fill(true);
  renderMemoryGrid();
  setKeyHint(t('rememberHint'));
  setTimeout(() => Audio_.speak(t('lookRemember')), 300);

  // Flip cards back after peek duration (progressive: less time at higher stars)
  const peekTime = stars < 3 ? 2500 : 1500;
  setTimeout(() => {
    memoryState.revealed.fill(false);
    renderMemoryGrid();
    inputLocked = false;
    promptText.innerHTML = t('findPairs');
    setKeyHint(t('flipCard'));
  }, peekTime);
}

/** Renders the 4x2 memory card grid into extraArea. */
function renderMemoryGrid() {
  let html = '<div class="memory-grid">';
  for (let i = 0; i < 8; i++) {
    const keyNum = String(i + 1);
    if (memoryState.matched[i]) {
      html += `<div class="memory-card matched"><span>${memoryState.cards[i]}</span><span class="memory-keycap">${keycapHTML(keyNum)}</span></div>`;
    } else if (memoryState.revealed[i]) {
      html += `<div class="memory-card face-up"><span>${memoryState.cards[i]}</span><span class="memory-keycap">${keycapHTML(keyNum)}</span></div>`;
    } else {
      html += `<div class="memory-card face-down" data-idx="${i}"><span class="memory-keycap">${keycapHTML(keyNum, 'active-key')}</span></div>`;
    }
  }
  html += '</div>';
  const pairsText = lang === 'pt'
    ? `${memoryState.pairsLeft} par${memoryState.pairsLeft !== 1 ? 'es' : ''} restante${memoryState.pairsLeft !== 1 ? 's' : ''}`
    : `${memoryState.pairsLeft} pair${memoryState.pairsLeft !== 1 ? 's' : ''} left`;
  html += `<div class="memory-pairs-left">${pairsText}</div>`;
  extraArea.innerHTML = html;

  // Add click handlers to cards
  extraArea.querySelectorAll('.memory-card[data-idx]').forEach(card => {
    card.addEventListener('click', () => {
      handleMemoryKeyPress(String(parseInt(card.dataset.idx) + 1));
    });
  });
}

/**
 * Handles a keypress in Memory mode. Flips cards, checks for matches,
 * and awards a star for each matched pair.
 * @param {string} key - Key pressed ('1'-'8')
 */
function handleMemoryKeyPress(key) {
  if (inputLocked) return;
  const idx = parseInt(key) - 1;
  if (idx < 0 || idx >= 8) return;
  if (memoryState.matched[idx] || memoryState.revealed[idx]) return;

  Audio_.tap();
  memoryState.revealed[idx] = true;
  renderMemoryGrid();

  if (memoryState.firstFlip === null) {
    // First card of a pair
    memoryState.firstFlip = idx;
    setKeyHint(t('flipAnother'));
  } else {
    // Second card
    const first = memoryState.firstFlip;
    memoryState.firstFlip = null;
    inputLocked = true;

    if (memoryState.cards[first] === memoryState.cards[idx]) {
      // Match!
      setTimeout(() => {
        memoryState.matched[first] = true;
        memoryState.matched[idx] = true;
        memoryState.pairsLeft--;
        renderMemoryGrid();

        Audio_.correct();
        showCelebration();

        const matchEnc = t('match');
        setTimeout(() => Audio_.speak(matchEnc[Math.floor(Math.random() * matchEnc.length)]), 400);

        setTimeout(() => {
          inputLocked = false;
          if (memoryState.pairsLeft <= 0) {
            // All pairs found — award one star for completing the minigame
            earnStar();
            if (stars < MAX_STARS) {
              nextRound();
            }
          } else {
            setKeyHint(t('flipCard'));
          }
        }, 800);
      }, 300);
    } else {
      // No match — flip both back after a delay
      Audio_.wrong();
      resetStreak();
      setTimeout(() => Audio_.speak(t('notMatch')), 300);
      setTimeout(() => {
        memoryState.revealed[first] = false;
        memoryState.revealed[idx] = false;
        renderMemoryGrid();
        inputLocked = false;
        setKeyHint(t('tryAgainFlip'));
      }, 1200);
    }
  }
}

// ── KOREAN ──

/**
 * Korean vocabulary: each entry has an emoji fallback, English name,
 * Korean word (Hangul), romanization, and optional Wikipedia article title
 * used to fetch a real photo thumbnail.
 */
const KOREAN_WORDS = [
  { emoji: '🍎', en: 'apple',     kr: '사과',   rom: 'sagwa',   wiki: 'Apple' },
  { emoji: '🍌', en: 'banana',    kr: '바나나',  rom: 'banana',  wiki: 'Banana' },
  { emoji: '🐱', en: 'cat',       kr: '고양이',  rom: 'goyangi', wiki: 'Cat' },
  { emoji: '🐶', en: 'dog',       kr: '강아지',  rom: 'gangaji', wiki: 'Dog' },
  { emoji: '🐰', en: 'rabbit',    kr: '토끼',   rom: 'tokki',   wiki: 'Rabbit' },
  { emoji: '🐟', en: 'fish',      kr: '물고기',  rom: 'mulgogi', wiki: 'Fish' },
  { emoji: '🦋', en: 'butterfly', kr: '나비',   rom: 'nabi',    wiki: 'Butterfly' },
  { emoji: '⭐', en: 'star',      kr: '별',    rom: 'byeol',   wiki: 'Star' },
  { emoji: '🌙', en: 'moon',      kr: '달',    rom: 'dal',     wiki: 'Moon' },
  { emoji: '☀️', en: 'sun',       kr: '해',    rom: 'hae',     wiki: 'Sun' },
  { emoji: '🌸', en: 'flower',    kr: '꽃',    rom: 'kkot',    wiki: 'Flower' },
  { emoji: '💧', en: 'water',     kr: '물',    rom: 'mul',     wiki: 'Water' },
  { emoji: '📚', en: 'book',      kr: '책',    rom: 'chaek',   wiki: 'Book' },
  { emoji: '⚽', en: 'ball',      kr: '공',    rom: 'gong',    wiki: 'Ball_(association_football)' },
  { emoji: '🏠', en: 'house',     kr: '집',    rom: 'jip',     wiki: 'House' },
  { emoji: '🐦', en: 'bird',      kr: '새',    rom: 'sae',     wiki: 'Bird' },
  { emoji: '🐻', en: 'bear',      kr: '곰',    rom: 'gom',     wiki: 'Bear' },
  { emoji: '🌳', en: 'tree',      kr: '나무',   rom: 'namu',    wiki: 'Tree' },
  { emoji: '🚗', en: 'car',       kr: '자동차',  rom: 'jadongcha', wiki: 'Car' },
  { emoji: '👟', en: 'shoes',     kr: '신발',   rom: 'sinbal',  wiki: 'Shoe' },
  { emoji: '🧢', en: 'hat',       kr: '모자',   rom: 'moja',    wiki: 'Hat' },
  { emoji: '☂️', en: 'umbrella',  kr: '우산',   rom: 'usan',    wiki: 'Umbrella' },
  { emoji: '🍓', en: 'strawberry', kr: '딸기',  rom: 'ttalgi',  wiki: 'Strawberry' },
  { emoji: '🍇', en: 'grapes',    kr: '포도',   rom: 'podo',    wiki: 'Grape' },
];

/**
 * Daily family phrases a toddler uses when talking to family.
 * Each: composite-emoji "scene", English meaning, Korean (Hangul),
 * and romanization. Used by the "What It Means" comprehension level.
 */
const KOREAN_PHRASES = [
  { emoji: '🥰❤️', en: 'I love you',      kr: '사랑해요',         rom: 'saranghaeyo' },
  { emoji: '🙏😊', en: 'thank you',       kr: '고마워요',         rom: 'gomawoyo' },
  { emoji: '😋🍚', en: "I'm hungry",      kr: '배고파요',         rom: 'baegopayo', img: 'img/korean/hungry.jpg' },
  { emoji: '😴💤', en: "I'm sleepy",      kr: '졸려요',          rom: 'jollyeoyo' },
  { emoji: '🤗',   en: 'hug me please',   kr: '안아 주세요',       rom: 'ana juseyo' },
  { emoji: '😋👍', en: "it's yummy",      kr: '맛있어요',         rom: 'masisseoyo' },
  { emoji: '😨',   en: "I'm scared",      kr: '무서워요',         rom: 'museowoyo' },
  { emoji: '🤕',   en: 'it hurts / ouch', kr: '아파요',          rom: 'apayo', img: 'img/korean/hurts.jpg' },
  { emoji: '👋😊', en: 'hello',           kr: '안녕하세요',       rom: 'annyeonghaseyo' },
  { emoji: '👋🚪', en: 'goodbye',         kr: '안녕히 가세요',    rom: 'annyeonghi gaseyo' },
  { emoji: '😔🙏', en: "I'm sorry",       kr: '미안해요',         rom: 'mianhaeyo' },
  { emoji: '🚽',   en: 'I need potty',    kr: '화장실 가고 싶어요', rom: 'hwajangsil gago sipeoyo' },
  { emoji: '🧸😄', en: 'I want to play',  kr: '놀고 싶어요',       rom: 'nolgo sipeoyo', img: 'img/korean/play.jpg' },
  { emoji: '🚶‍♀️🚶', en: "let's go together", kr: '같이 가요', rom: 'gachi gayo' },
  { emoji: '🤝',   en: 'hold my hand',    kr: '손 잡아요',        rom: 'son jabayo' },
  { emoji: '👩‍👧', en: 'mommy',           kr: '엄마',           rom: 'eomma', img: 'img/korean/mommy.jpg' },
  { emoji: '👨‍👧', en: 'daddy',           kr: '아빠',           rom: 'appa', img: 'img/korean/daddy.jpg' },
  { emoji: '➕🍽️', en: 'more please',     kr: '더 주세요',        rom: 'deo juseyo' },
  { emoji: '💧🥤', en: 'water please',    kr: '물 주세요',        rom: 'mul juseyo' },
  { emoji: '🆘🙏', en: 'help me',         kr: '도와주세요',       rom: 'dowajuseyo' },
];

/**
 * Things a toddler can politely ask for with the "___ 주세요" frame.
 * Used by the "Ask Nicely" build level. The child picks the right word
 * and the app speaks the full polite request.
 */
const KOREAN_REQUEST_ITEMS = [
  { emoji: '💧', en: 'water',  kr: '물',    rom: 'mul',    wiki: 'Bottled_water' },
  { emoji: '🥛', en: 'milk',   kr: '우유',   rom: 'uyu',    wiki: 'Milk' },
  { emoji: '🍚', en: 'rice',   kr: '밥',    rom: 'bap',    wiki: 'Cooked_rice' },
  { emoji: '🍪', en: 'snack',  kr: '과자',   rom: 'gwaja',  wiki: 'Cookie' },
  { emoji: '🍞', en: 'bread',  kr: '빵',    rom: 'ppang',  wiki: 'Bread' },
  { emoji: '🍎', en: 'apple',  kr: '사과',   rom: 'sagwa',  wiki: 'Apple' },
  { emoji: '🍌', en: 'banana', kr: '바나나',  rom: 'banana', wiki: 'Banana' },
  { emoji: '🧃', en: 'juice',  kr: '주스',   rom: 'juseu',  wiki: 'Juice' },
];

/**
 * Korean color words for the "Colors & Numbers" level.
 * @type {Array<{en: string, kr: string, rom: string, hex: string}>}
 */
const KOREAN_COLORS = [
  { en: 'red',    kr: '빨간색', rom: 'ppalgansaek',  hex: '#e74c3c' },
  { en: 'blue',   kr: '파란색', rom: 'paransaek',    hex: '#3498db' },
  { en: 'yellow', kr: '노란색', rom: 'noransaek',    hex: '#f1c40f' },
  { en: 'green',  kr: '초록색', rom: 'choroksaek',   hex: '#2ecc71' },
  { en: 'purple', kr: '보라색', rom: 'borasaek',     hex: '#9b59b6' },
  { en: 'pink',   kr: '분홍색', rom: 'bunhongsaek',  hex: '#ff6b9d' },
  { en: 'orange', kr: '주황색', rom: 'juhwangsaek',  hex: '#e67e22' },
  { en: 'white',  kr: '하얀색', rom: 'hayansaek',    hex: '#f5f5f5' },
  { en: 'black',  kr: '검은색', rom: 'geomeunsaek',  hex: '#111111' },
  { en: 'brown',  kr: '갈색',  rom: 'galsaek',      hex: '#8B4513' },
];

/**
 * Native Korean numbers 1-5 (the ones used for counting things).
 * Index i holds the word for i+1.
 * @type {Array<{kr: string, rom: string}>}
 */
const KOREAN_NUMBERS = [
  { kr: '하나', rom: 'hana' },
  { kr: '둘',  rom: 'dul' },
  { kr: '셋',  rom: 'set' },
  { kr: '넷',  rom: 'net' },
  { kr: '다섯', rom: 'daseot' },
];

/**
 * Body-part words for the "My Body & Actions" level.
 * @type {Array<{emoji: string, en: string, kr: string, rom: string}>}
 */
const KOREAN_BODY = [
  { emoji: '👀', en: 'eyes',  kr: '눈',  rom: 'nun' },
  { emoji: '👃', en: 'nose',  kr: '코',  rom: 'ko' },
  { emoji: '👄', en: 'mouth', kr: '입',  rom: 'ip' },
  { emoji: '👂', en: 'ears',  kr: '귀',  rom: 'gwi' },
  { emoji: '✋', en: 'hand',  kr: '손',  rom: 'son' },
  { emoji: '🦶', en: 'foot',  kr: '발',  rom: 'bal' },
  { emoji: '🦵', en: 'leg',   kr: '다리', rom: 'dari' },
  { emoji: '🦷', en: 'teeth', kr: '이',  rom: 'i' },
];

/**
 * Everyday action verbs (polite -요 form) for "My Body & Actions".
 * @type {Array<{emoji: string, en: string, kr: string, rom: string}>}
 */
const KOREAN_ACTIONS = [
  { emoji: '😋🍚', en: 'eat',   kr: '먹어요', rom: 'meogeoyo' },
  { emoji: '🥤',   en: 'drink', kr: '마셔요', rom: 'masyeoyo' },
  { emoji: '😴',   en: 'sleep', kr: '자요',  rom: 'jayo' },
  { emoji: '🏃',   en: 'run',   kr: '뛰어요', rom: 'ttwieoyo' },
  { emoji: '💃',   en: 'dance', kr: '춤춰요', rom: 'chumchwoyo' },
  { emoji: '😄',   en: 'laugh', kr: '웃어요', rom: 'useoyo' },
  { emoji: '😢',   en: 'cry',   kr: '울어요', rom: 'ureoyo' },
  { emoji: '🛁',   en: 'wash',  kr: '씻어요', rom: 'ssiseoyo' },
];

/**
 * Image cache: wiki title → URL string, or null if the fetch failed.
 * @type {Object<string, string|null>}
 */
const KOREAN_IMAGE_CACHE = {};

/**
 * Fetch a Wikipedia thumbnail for a single KOREAN_WORDS entry and
 * store the result in KOREAN_IMAGE_CACHE keyed by wiki title.
 */
async function fetchKoreanImage(word) {
  if (word.wiki in KOREAN_IMAGE_CACHE) return;
  try {
    const res = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(word.wiki)}`
    );
    if (!res.ok) throw new Error('bad response');
    const data = await res.json();
    KOREAN_IMAGE_CACHE[word.wiki] = data.thumbnail?.source ?? null;
  } catch {
    KOREAN_IMAGE_CACHE[word.wiki] = null;
  }
}

/** Pre-warm the image cache for a list of items that have a `wiki` field
 * (fire-and-forget). */
function preloadKoreanImagesFor(items) {
  items.forEach(w => fetchKoreanImage(w));
}

/** Pre-warm the image cache for all Match Picture vocabulary words. */
function preloadKoreanImages() {
  preloadKoreanImagesFor(KOREAN_WORDS);
}

/** Builds a big tappable 🔊 button that re-speaks the prompt. Essential on
 * iPad/touch devices, where the auto-spoken prompt may be suppressed and
 * there is no keyboard. Speaking happens directly inside the tap handler so
 * iOS allows it. Returns the element; caller appends it to extraArea. */
function koreanSpeakerButton(text, langCode) {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'text-align:center;margin:6px 0 2px;';
  const b = document.createElement('button');
  b.className = 'choice-btn';
  b.style.cssText = 'display:inline-flex;flex-direction:row;align-items:center;gap:8px;padding:10px 20px;min-width:0;';
  b.innerHTML = '<span style="font-size:1.6em;">🔊</span><span style="font-size:0.8em;color:#666;">tap to hear</span>';
  const replay = () => Audio_.speak(text, 0.75, langCode);
  b.addEventListener('click', replay);
  wrap.appendChild(b);
  return wrap;
}

/** Dispatches to the correct Korean sub-round based on current level. */
function koreanRound() {
  const level = getLevel('korean');
  if (level === 1) return koreanPhraseRound();
  if (level === 2) return koreanAskRound();
  if (level === 3) return koreanColorNumberRound();
  if (level === 4) return koreanBodyActionRound();
  if (level === 5) return koreanSayItRound();
  return koreanMatchPicture();
}

/** Korean Level 0 – "Match the Picture!"
 * Speaks the Korean word aloud; player picks the matching real-photo
 * choice from 4 buttons (keys 1–4). Falls back to emoji when no image
 * has been cached yet.
 */
function koreanMatchPicture() {
  preloadKoreanImages();

  const correct = KOREAN_WORDS[Math.floor(Math.random() * KOREAN_WORDS.length)];
  const options = pickN(KOREAN_WORDS, 4, correct);
  const correctIdx = options.indexOf(correct);

  promptEmoji.textContent = '🇰🇷';
  promptText.innerHTML =
    `<span style="font-size:1.8em;font-weight:bold;">${correct.kr}</span>` +
    `<br><span style="font-size:0.85em;color:#888;">${correct.rom}</span>`;
  extraArea.innerHTML = '';
  extraArea.appendChild(koreanSpeakerButton(correct.kr, 'ko'));

  activeKeyMap = {};
  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';

  options.forEach((w, i) => {
    const keyNum = String(i + 1);
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.dataset.key = keyNum;

    const imgUrl = KOREAN_IMAGE_CACHE[w.wiki];
    const visualHTML = imgUrl
      ? `<img src="${imgUrl}" alt="${w.en}"
             style="width:90px;height:90px;object-fit:cover;border-radius:10px;display:block;margin:0 auto 4px;">`
      : `<span style="font-size:2em;">${w.emoji}</span>`;

    btn.innerHTML =
      `<span class="choice-visual">${visualHTML}</span>` +
      `<span class="choice-subtext" style="font-size:0.75em;color:#888;">${w.en}</span>` +
      `<span class="choice-keycap">${keycapHTML(keyNum)}</span>`;

    btn.addEventListener('click', () => handleAnswer(i, correctIdx));
    choicesEl.appendChild(btn);
    activeKeyMap[keyNum] = i;
  });

  correctKey = String(correctIdx + 1);
  setKeyHint(`${correct.kr} (${correct.rom}) — find the picture!`);
  setTimeout(() => Audio_.speak(correct.kr, 0.75, 'ko'), 300);
  setTimeout(() => Audio_.speak(correct.kr, 0.75, 'ko'), 1600);
}

/** Korean Level 1 – "What It Means!"
 * Speaks a daily family phrase in Korean; player picks the emoji scene
 * that matches its meaning (keys 1–4). English meaning shown as subtext.
 */
function koreanPhraseRound() {
  const correct = KOREAN_PHRASES[Math.floor(Math.random() * KOREAN_PHRASES.length)];
  const options = pickN(KOREAN_PHRASES, 4, correct);
  const correctIdx = options.indexOf(correct);

  promptEmoji.textContent = '🇰🇷';
  promptText.innerHTML =
    `<span style="font-size:1.6em;font-weight:bold;">${correct.kr}</span>` +
    `<br><span style="font-size:0.8em;color:#888;">${correct.rom}</span>`;
  extraArea.innerHTML = '';
  extraArea.appendChild(koreanSpeakerButton(correct.kr, 'ko'));

  activeKeyMap = {};
  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';

  options.forEach((p, i) => {
    const keyNum = String(i + 1);
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.dataset.key = keyNum;
    const visualHTML = p.img
      ? `<img src="${p.img}" alt="${p.en}"
             style="width:84px;height:84px;object-fit:cover;border-radius:10px;display:block;margin:0 auto 4px;">`
      : `<span style="font-size:2em;">${p.emoji}</span>`;
    btn.innerHTML =
      `<span class="choice-visual">${visualHTML}</span>` +
      `<span class="choice-subtext" style="font-size:0.75em;color:#888;">${p.en}</span>` +
      `<span class="choice-keycap">${keycapHTML(keyNum)}</span>`;
    btn.addEventListener('click', () => handleAnswer(i, correctIdx));
    choicesEl.appendChild(btn);
    activeKeyMap[keyNum] = i;
  });

  correctKey = String(correctIdx + 1);
  setKeyHint(`${correct.kr} (${correct.rom}) = “${correct.en}”`);
  setTimeout(() => Audio_.speak(correct.kr, 0.8, 'ko'), 300);
  setTimeout(() => Audio_.speak(correct.kr, 0.8, 'ko'), 1800);
}

/** Korean Level 2 – "Ask Nicely!"
 * Shows what the toddler wants (emoji) and the polite frame "___ 주세요".
 * Player picks the right Korean word (keys 1–4); on success the full
 * polite request "<word> 주세요" is spoken back in Korean.
 */
function koreanAskRound() {
  preloadKoreanImagesFor(KOREAN_REQUEST_ITEMS);

  const correct = KOREAN_REQUEST_ITEMS[Math.floor(Math.random() * KOREAN_REQUEST_ITEMS.length)];
  const options = pickN(KOREAN_REQUEST_ITEMS, 4, correct);
  const correctIdx = options.indexOf(correct);
  const fullSentence = `${correct.kr} 주세요`;

  promptEmoji.textContent = correct.emoji;
  promptText.innerHTML =
    `Ask for <b>${correct.en}</b> nicely!` +
    `<br><span style="font-size:0.9em;color:#888;">___ 주세요 (please)</span>`;
  extraArea.innerHTML = '';
  extraArea.appendChild(koreanSpeakerButton(`Ask for ${correct.en}`, 'en'));

  activeKeyMap = {};
  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';

  options.forEach((item, i) => {
    const keyNum = String(i + 1);
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.dataset.key = keyNum;

    const imgUrl = KOREAN_IMAGE_CACHE[item.wiki];
    const visualHTML = imgUrl
      ? `<img src="${imgUrl}" alt="${item.en}"
             style="width:72px;height:72px;object-fit:cover;border-radius:10px;display:block;margin:0 auto 4px;">`
      : `<span style="font-size:1.5em;">${item.emoji}</span>`;

    btn.innerHTML =
      `<span class="choice-visual">${visualHTML}</span>` +
      `<span class="choice-visual" style="font-size:1.4em;font-weight:bold;">${item.kr}</span>` +
      `<span class="choice-subtext" style="font-size:0.7em;color:#888;">${item.rom}</span>` +
      `<span class="choice-keycap">${keycapHTML(keyNum)}</span>`;
    btn.addEventListener('click', () => handleAnswer(i, correctIdx, speakReward));
    choicesEl.appendChild(btn);
    activeKeyMap[keyNum] = i;
  });

  correctKey = String(correctIdx + 1);
  setKeyHint(`${correct.en} → ${fullSentence} (${correct.rom} juseyo)`);
  setTimeout(() => Audio_.speak(`Ask for ${correct.en}`, 0.85, 'en'), 300);
  // On a correct pick, speak the whole polite sentence so the child hears
  // it assembled: "<word> 주세요".
  function speakReward() {
    setTimeout(() => Audio_.speak(fullSentence, 0.75, 'ko'), 1100);
  }
}

/** Korean Level 3 – "Colors & Numbers!"
 * Alternates between color rounds (hear the Korean color, pick the
 * swatch) and number rounds (hear a native Korean number 1-5, press it).
 */
function koreanColorNumberRound() {
  if (Math.random() < 0.5) return koreanColorRound();
  return koreanNumberRound();
}

/** Colors half of Level 3: Korean color word → pick the color swatch. */
function koreanColorRound() {
  const correct = KOREAN_COLORS[Math.floor(Math.random() * KOREAN_COLORS.length)];
  const options = pickN(KOREAN_COLORS, 4, correct);
  const correctIdx = options.indexOf(correct);

  promptEmoji.textContent = '🎨';
  promptText.innerHTML =
    `<span style="font-size:1.8em;font-weight:bold;">${correct.kr}</span>` +
    `<br><span style="font-size:0.85em;color:#888;">${correct.rom}</span>`;
  extraArea.innerHTML = '';
  extraArea.appendChild(koreanSpeakerButton(correct.kr, 'ko'));

  activeKeyMap = {};
  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';
  options.forEach((c, i) => {
    const keyNum = String(i + 1);
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.dataset.key = keyNum;
    btn.innerHTML =
      `<div class="color-swatch" style="background:${c.hex}; border:2px solid rgba(255,255,255,0.35);"></div>` +
      `<span class="choice-subtext" style="font-size:0.75em;color:#888;">${c.en}</span>` +
      `<span class="choice-keycap">${keycapHTML(keyNum)}</span>`;
    btn.addEventListener('click', () => handleAnswer(i, correctIdx, () => {
      setTimeout(() => Audio_.speak(correct.kr, 0.75, 'ko'), 1100);
    }));
    choicesEl.appendChild(btn);
    activeKeyMap[keyNum] = i;
  });

  correctKey = String(correctIdx + 1);
  setKeyHint(`${correct.kr} (${correct.rom}) = ${correct.en} — find the color!`);
  setTimeout(() => Audio_.speak(correct.kr, 0.75, 'ko'), 300);
  setTimeout(() => Audio_.speak(correct.kr, 0.75, 'ko'), 1600);
}

/** Numbers half of Level 3: hear a native Korean number, press 1-5.
 * On success a matching group of emoji pops in so the child sees the
 * quantity the word names.
 */
function koreanNumberRound() {
  const n = Math.floor(Math.random() * 5) + 1; // 1-5
  const word = KOREAN_NUMBERS[n - 1];
  const emoji = COUNT_EMOJIS[Math.floor(Math.random() * COUNT_EMOJIS.length)];

  promptEmoji.textContent = '🔢';
  promptText.innerHTML =
    `<span style="font-size:1.8em;font-weight:bold;">${word.kr}</span>` +
    `<br><span style="font-size:0.85em;color:#888;">${word.rom}</span>`;
  extraArea.innerHTML = '';
  extraArea.appendChild(koreanSpeakerButton(word.kr, 'ko'));

  const options = pickN([1, 2, 3, 4, 5], 4, n);
  const correctIdx = options.indexOf(n);

  activeKeyMap = {};
  choicesEl.className = 'choices number-choices';
  choicesEl.innerHTML = '';
  options.forEach((num, i) => {
    const keyStr = String(num);
    const btn = document.createElement('button');
    btn.className = 'choice-btn number-btn';
    btn.dataset.key = keyStr;
    btn.innerHTML = `<span class="choice-visual">${num}</span><span class="choice-keycap">${keycapHTML(keyStr)}</span>`;
    btn.addEventListener('click', () => handleAnswer(i, correctIdx, () => {
      // Show the quantity the word names, then re-speak the word
      let itemsHTML = '<div class="count-items">';
      for (let j = 0; j < n; j++) {
        itemsHTML += `<span class="count-item count-item-small" style="animation-delay:${(j * 0.08).toFixed(2)}s">${emoji}</span>`;
      }
      itemsHTML += '</div>';
      const div = document.createElement('div');
      div.innerHTML = itemsHTML;
      extraArea.appendChild(div);
      setTimeout(() => Audio_.speak(word.kr, 0.75, 'ko'), 1100);
    }));
    choicesEl.appendChild(btn);
    activeKeyMap[keyStr] = i;
  });

  correctKey = String(n);
  setKeyHint(`${word.kr} (${word.rom}) — press the number!`);
  setTimeout(() => Audio_.speak(word.kr, 0.75, 'ko'), 300);
  setTimeout(() => Audio_.speak(word.kr, 0.75, 'ko'), 1600);
}

/** Korean Level 4 – "My Body & Actions!"
 * Alternates between body parts and everyday action verbs: hear the
 * Korean word, pick the matching emoji (keys 1-4).
 */
function koreanBodyActionRound() {
  const pool = Math.random() < 0.5 ? KOREAN_BODY : KOREAN_ACTIONS;
  const correct = pool[Math.floor(Math.random() * pool.length)];
  const options = pickN(pool, 4, correct);
  const correctIdx = options.indexOf(correct);

  promptEmoji.textContent = '🇰🇷';
  promptText.innerHTML =
    `<span style="font-size:1.8em;font-weight:bold;">${correct.kr}</span>` +
    `<br><span style="font-size:0.85em;color:#888;">${correct.rom}</span>`;
  extraArea.innerHTML = '';
  extraArea.appendChild(koreanSpeakerButton(correct.kr, 'ko'));

  activeKeyMap = {};
  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';
  options.forEach((w, i) => {
    const keyNum = String(i + 1);
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.dataset.key = keyNum;
    btn.innerHTML =
      `<span class="choice-visual" style="font-size:2em;">${w.emoji}</span>` +
      `<span class="choice-subtext" style="font-size:0.75em;color:#888;">${w.en}</span>` +
      `<span class="choice-keycap">${keycapHTML(keyNum)}</span>`;
    btn.addEventListener('click', () => handleAnswer(i, correctIdx, () => {
      setTimeout(() => Audio_.speak(correct.kr, 0.75, 'ko'), 1100);
    }));
    choicesEl.appendChild(btn);
    activeKeyMap[keyNum] = i;
  });

  correctKey = String(correctIdx + 1);
  setKeyHint(`${correct.kr} (${correct.rom}) = ${correct.en}`);
  setTimeout(() => Audio_.speak(correct.kr, 0.75, 'ko'), 300);
  setTimeout(() => Audio_.speak(correct.kr, 0.75, 'ko'), 1600);
}

/** Korean Level 5 – "Say It in Korean!"
 * The reverse of Match Picture and the hardest level: shows a picture
 * and its English name; player picks the Korean word (Hangul, keys 1-4).
 * Recognition of the written word, production direction.
 */
function koreanSayItRound() {
  preloadKoreanImages();

  const correct = KOREAN_WORDS[Math.floor(Math.random() * KOREAN_WORDS.length)];
  const options = pickN(KOREAN_WORDS, 4, correct);
  const correctIdx = options.indexOf(correct);

  promptEmoji.textContent = correct.emoji;
  promptText.innerHTML =
    `How do you say <b>${correct.en}</b> in Korean?`;
  extraArea.innerHTML = '';
  const imgUrl = KOREAN_IMAGE_CACHE[correct.wiki];
  if (imgUrl) {
    const pic = document.createElement('div');
    pic.style.cssText = 'text-align:center;margin:4px 0;';
    pic.innerHTML = `<img src="${imgUrl}" alt="${correct.en}"
        style="width:110px;height:110px;object-fit:cover;border-radius:14px;">`;
    extraArea.appendChild(pic);
  }
  extraArea.appendChild(koreanSpeakerButton(`How do you say ${correct.en} in Korean?`, 'en'));

  activeKeyMap = {};
  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';
  options.forEach((w, i) => {
    const keyNum = String(i + 1);
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.dataset.key = keyNum;
    btn.innerHTML =
      `<span class="choice-visual" style="font-size:1.5em;font-weight:bold;">${w.kr}</span>` +
      `<span class="choice-subtext" style="font-size:0.7em;color:#888;">${w.rom}</span>` +
      `<span class="choice-keycap">${keycapHTML(keyNum)}</span>`;
    btn.addEventListener('click', () => handleAnswer(i, correctIdx, () => {
      // Reward: hear the word she just "said"
      setTimeout(() => Audio_.speak(correct.kr, 0.75, 'ko'), 1100);
    }));
    choicesEl.appendChild(btn);
    activeKeyMap[keyNum] = i;
  });

  correctKey = String(correctIdx + 1);
  setKeyHint(`${correct.en} = ${correct.kr} (${correct.rom})`);
  setTimeout(() => Audio_.speak(`How do you say ${correct.en} in Korean?`, 0.85, 'en'), 300);
}

// ── PORTUGUESE ──

/**
 * Portuguese vocabulary for the Match Picture / Say It levels.
 * Mirrors KOREAN_WORDS (same wiki titles, so photo thumbnails are
 * shared via KOREAN_IMAGE_CACHE, which is keyed by wiki title).
 * @type {Array<{emoji: string, en: string, pt: string, wiki: string}>}
 */
const PT_WORDS = [
  { emoji: '🍎', en: 'apple',      pt: 'maçã',         wiki: 'Apple' },
  { emoji: '🍌', en: 'banana',     pt: 'banana',       wiki: 'Banana' },
  { emoji: '🐱', en: 'cat',        pt: 'gato',         wiki: 'Cat' },
  { emoji: '🐶', en: 'dog',        pt: 'cachorro',     wiki: 'Dog' },
  { emoji: '🐰', en: 'rabbit',     pt: 'coelho',       wiki: 'Rabbit' },
  { emoji: '🐟', en: 'fish',       pt: 'peixe',        wiki: 'Fish' },
  { emoji: '🦋', en: 'butterfly',  pt: 'borboleta',    wiki: 'Butterfly' },
  { emoji: '⭐', en: 'star',       pt: 'estrela',      wiki: 'Star' },
  { emoji: '🌙', en: 'moon',       pt: 'lua',          wiki: 'Moon' },
  { emoji: '☀️', en: 'sun',        pt: 'sol',          wiki: 'Sun' },
  { emoji: '🌸', en: 'flower',     pt: 'flor',         wiki: 'Flower' },
  { emoji: '💧', en: 'water',      pt: 'água',         wiki: 'Water' },
  { emoji: '📚', en: 'book',       pt: 'livro',        wiki: 'Book' },
  { emoji: '⚽', en: 'ball',       pt: 'bola',         wiki: 'Ball_(association_football)' },
  { emoji: '🏠', en: 'house',      pt: 'casa',         wiki: 'House' },
  { emoji: '🐦', en: 'bird',       pt: 'pássaro',      wiki: 'Bird' },
  { emoji: '🐻', en: 'bear',       pt: 'urso',         wiki: 'Bear' },
  { emoji: '🌳', en: 'tree',       pt: 'árvore',       wiki: 'Tree' },
  { emoji: '🚗', en: 'car',        pt: 'carro',        wiki: 'Car' },
  { emoji: '👟', en: 'shoes',      pt: 'sapatos',      wiki: 'Shoe' },
  { emoji: '🧢', en: 'hat',        pt: 'chapéu',       wiki: 'Hat' },
  { emoji: '☂️', en: 'umbrella',   pt: 'guarda-chuva', wiki: 'Umbrella' },
  { emoji: '🍓', en: 'strawberry', pt: 'morango',      wiki: 'Strawberry' },
  { emoji: '🍇', en: 'grapes',     pt: 'uvas',         wiki: 'Grape' },
];

/**
 * Daily family phrases in Brazilian Portuguese (toddler register).
 * @type {Array<{emoji: string, en: string, pt: string}>}
 */
const PT_PHRASES = [
  { emoji: '🥰❤️', en: 'I love you',        pt: 'eu te amo' },
  { emoji: '🙏😊', en: 'thank you',         pt: 'obrigada' },
  { emoji: '😋🍚', en: "I'm hungry",        pt: 'estou com fome' },
  { emoji: '😴💤', en: "I'm sleepy",        pt: 'estou com sono' },
  { emoji: '🤗',   en: 'hug me please',     pt: 'me abraça' },
  { emoji: '😋👍', en: "it's yummy",        pt: 'que gostoso' },
  { emoji: '😨',   en: "I'm scared",        pt: 'estou com medo' },
  { emoji: '🤕',   en: 'it hurts / ouch',   pt: 'está doendo' },
  { emoji: '👋😊', en: 'hello',             pt: 'oi' },
  { emoji: '👋🚪', en: 'goodbye',           pt: 'tchau' },
  { emoji: '😔🙏', en: "I'm sorry",         pt: 'desculpa' },
  { emoji: '🚽',   en: 'I need potty',      pt: 'quero fazer xixi' },
  { emoji: '🧸😄', en: 'I want to play',    pt: 'quero brincar' },
  { emoji: '🚶‍♀️🚶', en: "let's go together", pt: 'vamos juntos' },
  { emoji: '🤝',   en: 'hold my hand',      pt: 'me dá a mão' },
  { emoji: '👩‍👧', en: 'mommy',             pt: 'mamãe' },
  { emoji: '👨‍👧', en: 'daddy',             pt: 'papai' },
  { emoji: '➕🍽️', en: 'more please',       pt: 'mais, por favor' },
  { emoji: '💧🥤', en: 'water please',      pt: 'água, por favor' },
  { emoji: '🆘🙏', en: 'help me',           pt: 'me ajuda' },
];

/**
 * Things to politely ask for with the "___, por favor" frame.
 * @type {Array<{emoji: string, en: string, pt: string, wiki: string}>}
 */
const PT_REQUEST_ITEMS = [
  { emoji: '💧', en: 'water',  pt: 'água',     wiki: 'Bottled_water' },
  { emoji: '🥛', en: 'milk',   pt: 'leite',    wiki: 'Milk' },
  { emoji: '🍚', en: 'rice',   pt: 'arroz',    wiki: 'Cooked_rice' },
  { emoji: '🍪', en: 'snack',  pt: 'biscoito', wiki: 'Cookie' },
  { emoji: '🍞', en: 'bread',  pt: 'pão',      wiki: 'Bread' },
  { emoji: '🍎', en: 'apple',  pt: 'maçã',     wiki: 'Apple' },
  { emoji: '🍌', en: 'banana', pt: 'banana',   wiki: 'Banana' },
  { emoji: '🧃', en: 'juice',  pt: 'suco',     wiki: 'Juice' },
];

/**
 * Portuguese color words.
 * @type {Array<{en: string, pt: string, hex: string}>}
 */
const PT_COLORS = [
  { en: 'red',    pt: 'vermelho', hex: '#e74c3c' },
  { en: 'blue',   pt: 'azul',     hex: '#3498db' },
  { en: 'yellow', pt: 'amarelo',  hex: '#f1c40f' },
  { en: 'green',  pt: 'verde',    hex: '#2ecc71' },
  { en: 'purple', pt: 'roxo',     hex: '#9b59b6' },
  { en: 'pink',   pt: 'rosa',     hex: '#ff6b9d' },
  { en: 'orange', pt: 'laranja',  hex: '#e67e22' },
  { en: 'white',  pt: 'branco',   hex: '#f5f5f5' },
  { en: 'black',  pt: 'preto',    hex: '#111111' },
  { en: 'brown',  pt: 'marrom',   hex: '#8B4513' },
];

/**
 * Portuguese numbers 1-5. Index i holds the word for i+1.
 * @type {string[]}
 */
const PT_NUMBERS = ['um', 'dois', 'três', 'quatro', 'cinco'];

/**
 * Body-part words for "My Body & Actions".
 * @type {Array<{emoji: string, en: string, pt: string}>}
 */
const PT_BODY = [
  { emoji: '👀', en: 'eyes',  pt: 'olhos' },
  { emoji: '👃', en: 'nose',  pt: 'nariz' },
  { emoji: '👄', en: 'mouth', pt: 'boca' },
  { emoji: '👂', en: 'ear',   pt: 'orelha' },
  { emoji: '✋', en: 'hand',  pt: 'mão' },
  { emoji: '🦶', en: 'foot',  pt: 'pé' },
  { emoji: '🦵', en: 'leg',   pt: 'perna' },
  { emoji: '🦷', en: 'tooth', pt: 'dente' },
];

/**
 * Everyday action verbs for "My Body & Actions".
 * @type {Array<{emoji: string, en: string, pt: string}>}
 */
const PT_ACTIONS = [
  { emoji: '😋🍚', en: 'eat',   pt: 'comer' },
  { emoji: '🥤',   en: 'drink', pt: 'beber' },
  { emoji: '😴',   en: 'sleep', pt: 'dormir' },
  { emoji: '🏃',   en: 'run',   pt: 'correr' },
  { emoji: '💃',   en: 'dance', pt: 'dançar' },
  { emoji: '😄',   en: 'laugh', pt: 'rir' },
  { emoji: '😢',   en: 'cry',   pt: 'chorar' },
  { emoji: '🛁',   en: 'bathe', pt: 'tomar banho' },
];

/** Dispatches to the correct Portuguese sub-round based on current level. */
function portugueseRound() {
  const level = getLevel('portuguese');
  if (level === 1) return ptPhraseRound();
  if (level === 2) return ptAskRound();
  if (level === 3) return ptColorNumberRound();
  if (level === 4) return ptBodyActionRound();
  if (level === 5) return ptSayItRound();
  return ptMatchPicture();
}

/**
 * Shared "hear Portuguese, pick the picture" round used by the Match
 * Picture, What It Means, and My Body & Actions levels. Speaks the
 * Portuguese word/phrase; the child picks the matching visual (keys 1-4).
 * @param {Array<{emoji: string, en: string, pt: string, wiki?: string}>} pool
 * @param {boolean} useImages - Whether to try wiki photos for choices
 */
function ptHearPickRound(pool, useImages) {
  if (useImages) preloadKoreanImagesFor(pool);

  const correct = pool[Math.floor(Math.random() * pool.length)];
  const options = pickN(pool, 4, correct);
  const correctIdx = options.indexOf(correct);

  promptEmoji.textContent = '🇧🇷';
  promptText.innerHTML =
    `<span style="font-size:1.7em;font-weight:bold;">${correct.pt}</span>`;
  extraArea.innerHTML = '';
  extraArea.appendChild(koreanSpeakerButton(correct.pt, 'pt'));

  activeKeyMap = {};
  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';
  options.forEach((w, i) => {
    const keyNum = String(i + 1);
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.dataset.key = keyNum;

    const imgUrl = useImages && w.wiki ? KOREAN_IMAGE_CACHE[w.wiki] : null;
    const visualHTML = imgUrl
      ? `<img src="${imgUrl}" alt="${w.en}"
             style="width:90px;height:90px;object-fit:cover;border-radius:10px;display:block;margin:0 auto 4px;">`
      : `<span style="font-size:2em;">${w.emoji}</span>`;

    btn.innerHTML =
      `<span class="choice-visual">${visualHTML}</span>` +
      `<span class="choice-subtext" style="font-size:0.75em;color:#888;">${w.en}</span>` +
      `<span class="choice-keycap">${keycapHTML(keyNum)}</span>`;
    btn.addEventListener('click', () => handleAnswer(i, correctIdx, () => {
      setTimeout(() => Audio_.speak(correct.pt, 0.8, 'pt'), 1100);
    }));
    choicesEl.appendChild(btn);
    activeKeyMap[keyNum] = i;
  });

  correctKey = String(correctIdx + 1);
  setKeyHint(`${correct.pt} = "${correct.en}"`);
  setTimeout(() => Audio_.speak(correct.pt, 0.8, 'pt'), 300);
  setTimeout(() => Audio_.speak(correct.pt, 0.8, 'pt'), 1700);
}

/** Portuguese Level 0 – "Match the Picture!" (vocabulary, real photos). */
function ptMatchPicture() {
  ptHearPickRound(PT_WORDS, true);
}

/** Portuguese Level 1 – "What It Means!" (daily family phrases). */
function ptPhraseRound() {
  ptHearPickRound(PT_PHRASES, false);
}

/** Portuguese Level 2 – "Ask Nicely!" — build a "___, por favor" request.
 * Shows what she wants; player picks the Portuguese word (keys 1-4); on
 * success the full polite request is spoken back in Portuguese.
 */
function ptAskRound() {
  preloadKoreanImagesFor(PT_REQUEST_ITEMS);

  const correct = PT_REQUEST_ITEMS[Math.floor(Math.random() * PT_REQUEST_ITEMS.length)];
  const options = pickN(PT_REQUEST_ITEMS, 4, correct);
  const correctIdx = options.indexOf(correct);
  const fullSentence = `${correct.pt}, por favor`;

  promptEmoji.textContent = correct.emoji;
  promptText.innerHTML =
    `Ask for <b>${correct.en}</b> nicely!` +
    `<br><span style="font-size:0.9em;color:#888;">___, por favor (please)</span>`;
  extraArea.innerHTML = '';
  extraArea.appendChild(koreanSpeakerButton(`Ask for ${correct.en}`, 'en'));

  activeKeyMap = {};
  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';
  options.forEach((item, i) => {
    const keyNum = String(i + 1);
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.dataset.key = keyNum;

    const imgUrl = KOREAN_IMAGE_CACHE[item.wiki];
    const visualHTML = imgUrl
      ? `<img src="${imgUrl}" alt="${item.en}"
             style="width:72px;height:72px;object-fit:cover;border-radius:10px;display:block;margin:0 auto 4px;">`
      : `<span style="font-size:1.5em;">${item.emoji}</span>`;

    btn.innerHTML =
      `<span class="choice-visual">${visualHTML}</span>` +
      `<span class="choice-visual" style="font-size:1.3em;font-weight:bold;">${item.pt}</span>` +
      `<span class="choice-subtext" style="font-size:0.7em;color:#888;">${item.en}</span>` +
      `<span class="choice-keycap">${keycapHTML(keyNum)}</span>`;
    btn.addEventListener('click', () => handleAnswer(i, correctIdx, () => {
      setTimeout(() => Audio_.speak(fullSentence, 0.8, 'pt'), 1100);
    }));
    choicesEl.appendChild(btn);
    activeKeyMap[keyNum] = i;
  });

  correctKey = String(correctIdx + 1);
  setKeyHint(`${correct.en} → ${fullSentence}`);
  setTimeout(() => Audio_.speak(`Ask for ${correct.en}`, 0.85, 'en'), 300);
}

/** Portuguese Level 3 – "Colors & Numbers!" (50/50 mix). */
function ptColorNumberRound() {
  if (Math.random() < 0.5) return ptColorRound();
  return ptNumberRound();
}

/** Colors half of Level 3: Portuguese color word → pick the swatch. */
function ptColorRound() {
  const correct = PT_COLORS[Math.floor(Math.random() * PT_COLORS.length)];
  const options = pickN(PT_COLORS, 4, correct);
  const correctIdx = options.indexOf(correct);

  promptEmoji.textContent = '🎨';
  promptText.innerHTML =
    `<span style="font-size:1.8em;font-weight:bold;">${correct.pt}</span>`;
  extraArea.innerHTML = '';
  extraArea.appendChild(koreanSpeakerButton(correct.pt, 'pt'));

  activeKeyMap = {};
  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';
  options.forEach((c, i) => {
    const keyNum = String(i + 1);
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.dataset.key = keyNum;
    btn.innerHTML =
      `<div class="color-swatch" style="background:${c.hex}; border:2px solid rgba(255,255,255,0.35);"></div>` +
      `<span class="choice-subtext" style="font-size:0.75em;color:#888;">${c.en}</span>` +
      `<span class="choice-keycap">${keycapHTML(keyNum)}</span>`;
    btn.addEventListener('click', () => handleAnswer(i, correctIdx, () => {
      setTimeout(() => Audio_.speak(correct.pt, 0.8, 'pt'), 1100);
    }));
    choicesEl.appendChild(btn);
    activeKeyMap[keyNum] = i;
  });

  correctKey = String(correctIdx + 1);
  setKeyHint(`${correct.pt} = ${correct.en} — find the color!`);
  setTimeout(() => Audio_.speak(correct.pt, 0.8, 'pt'), 300);
  setTimeout(() => Audio_.speak(correct.pt, 0.8, 'pt'), 1600);
}

/** Numbers half of Level 3: hear a Portuguese number, press 1-5. */
function ptNumberRound() {
  const n = Math.floor(Math.random() * 5) + 1; // 1-5
  const word = PT_NUMBERS[n - 1];
  const emoji = COUNT_EMOJIS[Math.floor(Math.random() * COUNT_EMOJIS.length)];

  promptEmoji.textContent = '🔢';
  promptText.innerHTML =
    `<span style="font-size:1.8em;font-weight:bold;">${word}</span>`;
  extraArea.innerHTML = '';
  extraArea.appendChild(koreanSpeakerButton(word, 'pt'));

  const options = pickN([1, 2, 3, 4, 5], 4, n);
  const correctIdx = options.indexOf(n);

  activeKeyMap = {};
  choicesEl.className = 'choices number-choices';
  choicesEl.innerHTML = '';
  options.forEach((num, i) => {
    const keyStr = String(num);
    const btn = document.createElement('button');
    btn.className = 'choice-btn number-btn';
    btn.dataset.key = keyStr;
    btn.innerHTML = `<span class="choice-visual">${num}</span><span class="choice-keycap">${keycapHTML(keyStr)}</span>`;
    btn.addEventListener('click', () => handleAnswer(i, correctIdx, () => {
      let itemsHTML = '<div class="count-items">';
      for (let j = 0; j < n; j++) {
        itemsHTML += `<span class="count-item count-item-small" style="animation-delay:${(j * 0.08).toFixed(2)}s">${emoji}</span>`;
      }
      itemsHTML += '</div>';
      const div = document.createElement('div');
      div.innerHTML = itemsHTML;
      extraArea.appendChild(div);
      setTimeout(() => Audio_.speak(word, 0.8, 'pt'), 1100);
    }));
    choicesEl.appendChild(btn);
    activeKeyMap[keyStr] = i;
  });

  correctKey = String(n);
  setKeyHint(`${word} — press the number!`);
  setTimeout(() => Audio_.speak(word, 0.8, 'pt'), 300);
  setTimeout(() => Audio_.speak(word, 0.8, 'pt'), 1600);
}

/** Portuguese Level 4 – "My Body & Actions!" (50/50 mix). */
function ptBodyActionRound() {
  const pool = Math.random() < 0.5 ? PT_BODY : PT_ACTIONS;
  ptHearPickRound(pool, false);
}

/** Portuguese Level 5 – "Say It in Portuguese!" — reverse mode: see a
 * picture and its English name, pick the written Portuguese word.
 */
function ptSayItRound() {
  preloadKoreanImagesFor(PT_WORDS);

  const correct = PT_WORDS[Math.floor(Math.random() * PT_WORDS.length)];
  const options = pickN(PT_WORDS, 4, correct);
  const correctIdx = options.indexOf(correct);

  promptEmoji.textContent = correct.emoji;
  promptText.innerHTML =
    `How do you say <b>${correct.en}</b> in Portuguese?`;
  extraArea.innerHTML = '';
  const imgUrl = KOREAN_IMAGE_CACHE[correct.wiki];
  if (imgUrl) {
    const pic = document.createElement('div');
    pic.style.cssText = 'text-align:center;margin:4px 0;';
    pic.innerHTML = `<img src="${imgUrl}" alt="${correct.en}"
        style="width:110px;height:110px;object-fit:cover;border-radius:14px;">`;
    extraArea.appendChild(pic);
  }
  extraArea.appendChild(koreanSpeakerButton(`How do you say ${correct.en} in Portuguese?`, 'en'));

  activeKeyMap = {};
  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';
  options.forEach((w, i) => {
    const keyNum = String(i + 1);
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.dataset.key = keyNum;
    btn.innerHTML =
      `<span class="choice-visual" style="font-size:1.4em;font-weight:bold;">${w.pt}</span>` +
      `<span class="choice-keycap">${keycapHTML(keyNum)}</span>`;
    btn.addEventListener('click', () => handleAnswer(i, correctIdx, () => {
      setTimeout(() => Audio_.speak(correct.pt, 0.8, 'pt'), 1100);
    }));
    choicesEl.appendChild(btn);
    activeKeyMap[keyNum] = i;
  });

  correctKey = String(correctIdx + 1);
  setKeyHint(`${correct.en} = ${correct.pt}`);
  setTimeout(() => Audio_.speak(`How do you say ${correct.en} in Portuguese?`, 0.85, 'en'), 300);
}

// ============================================
// OLD MACDONALD'S FARM — touch the colorful animal ("Touch the red dog!")
// ============================================

/** Cartoon outline color shared by every farm drawing. */
const FARM_OL = '#4a2c1d';

/** Standard cartoon outline attributes. */
const FARM_S = `stroke="${FARM_OL}" stroke-width="2.5" stroke-linejoin="round"`;

/**
 * Colors the farm animals come in. `ptF` is the feminine Portuguese form
 * (a vaca vermelha vs. o cachorro vermelho).
 * @type {Array<{name: string, pt: string, ptF: string, hex: string}>}
 */
const FARM_COLORS = [
  { name: 'red', pt: 'vermelho', ptF: 'vermelha', hex: '#e74c3c' },
  { name: 'blue', pt: 'azul', ptF: 'azul', hex: '#3498db' },
  { name: 'yellow', pt: 'amarelo', ptF: 'amarela', hex: '#f1c40f' },
  { name: 'green', pt: 'verde', ptF: 'verde', hex: '#2ecc71' },
  { name: 'orange', pt: 'laranja', ptF: 'laranja', hex: '#e67e22' },
  { name: 'purple', pt: 'roxo', ptF: 'roxa', hex: '#9b59b6' },
  { name: 'pink', pt: 'rosa', ptF: 'rosa', hex: '#ff6b9d' },
];

/** Colors used on Little Farm before 3 stars. */
const FARM_PRIMARY = ['red', 'blue', 'yellow', 'green'];

/** Easily-confused color pairs, used for the twin animals at 3+ stars. */
const FARM_LOOKALIKE = {
  red: ['pink', 'orange'], blue: ['purple', 'green'], yellow: ['orange', 'green'],
  green: ['blue', 'yellow'], orange: ['red', 'yellow'], purple: ['blue', 'pink'], pink: ['red', 'purple'],
};

/**
 * Mixes a hex color toward black (amt < 0) or white (amt > 0).
 * @param {string} hex - '#rrggbb'
 * @param {number} amt - -1..1
 * @returns {string}
 */
function farmShade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const mix = v => Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt);
  const r = mix(n >> 16), g = mix((n >> 8) & 255), b = mix(n & 255);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

/** A big shiny cartoon eye (blinks via CSS). */
function farmEye(x, y, s = 1) {
  return `<g class="fa-eye"><ellipse cx="${x}" cy="${y}" rx="${4.6 * s}" ry="${5.6 * s}" fill="#fff" stroke="${FARM_OL}" stroke-width="1.5"/>` +
    `<circle cx="${x + 0.8 * s}" cy="${y + 0.8 * s}" r="${3 * s}" fill="#1e130c"/>` +
    `<circle cx="${x + 1.8 * s}" cy="${y - 0.8 * s}" r="${1.2 * s}" fill="#fff"/></g>`;
}

/** Rosy blush cheek. */
function farmCheek(x, y) {
  return `<ellipse cx="${x}" cy="${y}" rx="4.5" ry="2.8" fill="#ff8fab" opacity="0.75"/>`;
}

/**
 * A four-legged animal's leg, swinging from the hip (class fa-leg-a/b).
 * @param {number} x - Leg center x
 * @param {number} y1 - Hip y
 * @param {number} y2 - Foot y
 * @param {number} w - Leg width
 * @param {string} fill
 * @param {string} cls - 'fa-leg-a' | 'fa-leg-b' (alternate swing phases)
 * @param {string|null} [hoof] - Optional hoof color
 */
function farmLeg(x, y1, y2, w, fill, cls, hoof = null) {
  let s = `<g class="${cls}" style="transform-origin:${x}px ${y1}px">`;
  s += `<rect x="${x - w / 2}" y="${y1}" width="${w}" height="${y2 - y1}" rx="${w / 2}" fill="${fill}" ${FARM_S}/>`;
  if (hoof) s += `<rect x="${x - w / 2}" y="${y2 - 6}" width="${w}" height="6" rx="2" fill="${hoof}" ${FARM_S}/>`;
  return s + '</g>';
}

/** A bird leg with a webbed/three-toed orange foot. */
function farmBirdLeg(x, y1, cls) {
  return `<g class="${cls}" style="transform-origin:${x}px ${y1}px">` +
    `<path d="M${x} ${y1} L${x} 92" stroke="${FARM_OL}" stroke-width="6" stroke-linecap="round"/>` +
    `<path d="M${x} ${y1} L${x} 92" stroke="#f39c12" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M${x - 4} 91 L${x + 10} 94 L${x - 4} 96 Z" fill="#f39c12" stroke="${FARM_OL}" stroke-width="2" stroke-linejoin="round"/></g>`;
}

/** A tail drawn as an outlined stroke (class fa-tail wags from its base). */
function farmStrokeTail(d, ox, oy, w, color) {
  return `<g class="fa-tail" style="transform-origin:${ox}px ${oy}px">` +
    `<path d="${d}" fill="none" stroke="${FARM_OL}" stroke-width="${w + 4.5}" stroke-linecap="round"/>` +
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/></g>`;
}

// Each drawing: side view facing right, viewBox 0 0 120 100, feet at ~y 94.
// c = body color, d = darker shade, l = lighter shade.

function farmDogSVG(c, d, l) {
  return `<svg viewBox="0 0 120 100" aria-hidden="true">
    ${farmStrokeTail('M28 54 Q14 48 17 30', 28, 54, 5.5, c)}
    ${farmLeg(38, 64, 94, 10, d, 'fa-leg-b')}${farmLeg(72, 64, 94, 10, d, 'fa-leg-a')}
    ${farmLeg(46, 64, 94, 10, c, 'fa-leg-a')}${farmLeg(80, 64, 94, 10, c, 'fa-leg-b')}
    <ellipse cx="58" cy="60" rx="32" ry="19" fill="${c}" ${FARM_S}/>
    <ellipse cx="60" cy="69" rx="18" ry="6" fill="${l}"/>
    <ellipse cx="46" cy="52" rx="9" ry="7" fill="${d}"/>
    <g class="fa-head" style="transform-origin:84px 56px">
      <ellipse cx="103" cy="24" rx="6" ry="10" transform="rotate(-25 103 24)" fill="${d}" ${FARM_S}/>
      <circle cx="90" cy="40" r="21" fill="${c}" ${FARM_S}/>
      <ellipse cx="104" cy="50" rx="11" ry="8.5" fill="${l}" ${FARM_S}/>
      <ellipse cx="111" cy="46" rx="4.5" ry="3.5" fill="#2d1b12"/>
      <path d="M106 56 Q108 64 111 56 Z" fill="#ff6b8a" stroke="${FARM_OL}" stroke-width="1.5"/>
      <path d="M102 55 Q107 59 112 55" fill="none" stroke="${FARM_OL}" stroke-width="2" stroke-linecap="round"/>
      ${farmEye(86, 37)}${farmEye(98, 36)}${farmCheek(83, 49)}
      <ellipse cx="74" cy="40" rx="7" ry="15" transform="rotate(18 74 40)" fill="${d}" ${FARM_S}/>
    </g>
  </svg>`;
}

function farmCatSVG(c, d, l) {
  return `<svg viewBox="0 0 120 100" aria-hidden="true">
    ${farmStrokeTail('M30 58 Q10 54 12 34 Q13 22 22 24', 30, 58, 5, c)}
    ${farmLeg(40, 66, 94, 8, d, 'fa-leg-b')}${farmLeg(70, 66, 94, 8, d, 'fa-leg-a')}
    ${farmLeg(48, 66, 94, 8, c, 'fa-leg-a')}${farmLeg(78, 66, 94, 8, c, 'fa-leg-b')}
    <ellipse cx="58" cy="62" rx="29" ry="16" fill="${c}" ${FARM_S}/>
    <ellipse cx="60" cy="70" rx="15" ry="5" fill="${l}"/>
    <path d="M46 48 q3 6 0 11 M56 47 q3 6 0 11 M66 48 q3 6 0 11" fill="none" stroke="${d}" stroke-width="3.5" stroke-linecap="round"/>
    <g class="fa-head" style="transform-origin:84px 58px">
      <path d="M74 32 L75 12 L90 26 Z" fill="${c}" ${FARM_S}/><path d="M92 25 L106 12 L106 34 Z" fill="${c}" ${FARM_S}/>
      <path d="M77 28 L78 18 L86 26 Z" fill="#ffb3c6"/><path d="M95 26 L103 18 L103 30 Z" fill="#ffb3c6"/>
      <circle cx="90" cy="42" r="19" fill="${c}" ${FARM_S}/>
      ${farmEye(84, 40)}${farmEye(97, 40)}${farmCheek(79, 50)}${farmCheek(103, 50)}
      <path d="M88 48 L94 48 L91 51 Z" fill="#ff8fab" stroke="${FARM_OL}" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M91 51 q-3 4 -6 1 M91 51 q3 4 6 1" fill="none" stroke="${FARM_OL}" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M80 49 L66 46 M80 52 L66 54 M102 49 L116 46 M102 52 L116 54" stroke="${FARM_OL}" stroke-width="1.3" stroke-linecap="round"/>
    </g>
  </svg>`;
}

function farmPigSVG(c, d, l) {
  return `<svg viewBox="0 0 120 100" aria-hidden="true">
    ${farmStrokeTail('M26 58 q-9 -1 -9 -8 q0 -6 6 -5 q4 1 2 5', 26, 58, 3, c)}
    ${farmLeg(38, 72, 94, 11, d, 'fa-leg-b')}${farmLeg(70, 72, 94, 11, d, 'fa-leg-a')}
    ${farmLeg(47, 72, 94, 11, c, 'fa-leg-a')}${farmLeg(79, 72, 94, 11, c, 'fa-leg-b')}
    <ellipse cx="56" cy="62" rx="33" ry="22" fill="${c}" ${FARM_S}/>
    <ellipse cx="58" cy="74" rx="18" ry="6" fill="${l}"/>
    <g class="fa-head" style="transform-origin:86px 64px">
      <path d="M76 36 L76 20 L89 30 Z" fill="${d}" ${FARM_S}/><path d="M95 29 L106 19 L106 37 Z" fill="${d}" ${FARM_S}/>
      <circle cx="91" cy="48" r="20" fill="${c}" ${FARM_S}/>
      ${farmEye(84, 42)}${farmEye(96, 41)}${farmCheek(80, 55)}
      <ellipse cx="101" cy="55" rx="10" ry="7.5" fill="${l}" ${FARM_S}/>
      <ellipse cx="98" cy="55" rx="1.8" ry="2.8" fill="${d}"/><ellipse cx="104" cy="55" rx="1.8" ry="2.8" fill="${d}"/>
      <path d="M88 62 q4 3 8 0" fill="none" stroke="${FARM_OL}" stroke-width="2" stroke-linecap="round"/>
    </g>
  </svg>`;
}

function farmCowSVG(c, d, l) {
  return `<svg viewBox="0 0 120 100" aria-hidden="true">
    <g class="fa-tail" style="transform-origin:24px 50px">
      <path d="M24 50 Q12 58 15 76" fill="none" stroke="${FARM_OL}" stroke-width="7" stroke-linecap="round"/>
      <path d="M24 50 Q12 58 15 76" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="15" cy="79" rx="4" ry="5.5" fill="${d}" stroke="${FARM_OL}" stroke-width="2"/>
    </g>
    ${farmLeg(34, 66, 94, 10, d, 'fa-leg-b', '#3d2b1f')}${farmLeg(72, 66, 94, 10, d, 'fa-leg-a', '#3d2b1f')}
    ${farmLeg(42, 66, 94, 10, c, 'fa-leg-a', '#3d2b1f')}${farmLeg(80, 66, 94, 10, c, 'fa-leg-b', '#3d2b1f')}
    <rect x="20" y="40" width="70" height="36" rx="18" fill="${c}" ${FARM_S}/>
    <path d="M32 44 q10 -3 13 5 q1 9 -8 9 q-8 -1 -5 -14 Z" fill="#fff" opacity="0.92"/>
    <ellipse cx="68" cy="62" rx="9" ry="6" fill="#fff" opacity="0.92"/>
    <ellipse cx="57" cy="48" rx="5" ry="3.5" fill="#fff" opacity="0.92"/>
    <g class="fa-head" style="transform-origin:86px 58px">
      <path d="M81 26 Q74 17 80 11" fill="none" stroke="${FARM_OL}" stroke-width="7" stroke-linecap="round"/>
      <path d="M81 26 Q74 17 80 11" fill="none" stroke="#fff3d6" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M101 26 Q108 17 102 11" fill="none" stroke="${FARM_OL}" stroke-width="7" stroke-linecap="round"/>
      <path d="M101 26 Q108 17 102 11" fill="none" stroke="#fff3d6" stroke-width="3.5" stroke-linecap="round"/>
      <ellipse cx="73" cy="32" rx="9" ry="4.5" transform="rotate(-20 73 32)" fill="${c}" ${FARM_S}/>
      <ellipse cx="109" cy="32" rx="9" ry="4.5" transform="rotate(20 109 32)" fill="${c}" ${FARM_S}/>
      <ellipse cx="91" cy="40" rx="17" ry="18" fill="${c}" ${FARM_S}/>
      ${farmEye(84, 36)}${farmEye(98, 36)}
      <ellipse cx="91" cy="53" rx="14" ry="9" fill="#ffc9d6" ${FARM_S}/>
      <ellipse cx="86" cy="53" rx="2" ry="2.8" fill="#c0587a"/><ellipse cx="96" cy="53" rx="2" ry="2.8" fill="#c0587a"/>
    </g>
  </svg>`;
}

function farmDuckSVG(c, d, l) {
  return `<svg viewBox="0 0 120 100" aria-hidden="true">
    ${farmBirdLeg(50, 78, 'fa-leg-b')}${farmBirdLeg(62, 78, 'fa-leg-a')}
    <path d="M20 46 Q34 60 56 46 Q86 42 90 64 Q88 84 58 84 Q30 84 24 64 Q20 56 20 46 Z" fill="${c}" ${FARM_S}/>
    <ellipse cx="60" cy="76" rx="18" ry="5" fill="${l}"/>
    <path class="fa-wing" style="transform-origin:42px 62px" d="M40 62 Q54 50 70 60 Q60 74 40 62 Z" fill="${d}" stroke="${FARM_OL}" stroke-width="2" stroke-linejoin="round"/>
    <g class="fa-head" style="transform-origin:84px 54px">
      <path d="M84 20 Q86 10 92 13" fill="none" stroke="${FARM_OL}" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M84 20 Q86 10 92 13" fill="none" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="86" cy="34" r="16" fill="${c}" ${FARM_S}/>
      <path d="M97 32 Q115 33 114 40 Q106 46 96 42 Z" fill="#ffa41b" ${FARM_S}/>
      <path d="M99 38 L112 38" stroke="${FARM_OL}" stroke-width="1.5" stroke-linecap="round"/>
      ${farmEye(80, 31, 0.85)}${farmEye(91, 30, 0.85)}${farmCheek(80, 41)}
    </g>
  </svg>`;
}

function farmSheepSVG(c, d, l) {
  const legD = '#3f322d', legC = '#5d4c46';
  const puffs = [[36, 58, 12], [46, 47, 13], [60, 44, 13], [74, 48, 12], [80, 60, 11], [70, 71, 12], [55, 73, 13], [40, 70, 12]];
  return `<svg viewBox="0 0 120 100" aria-hidden="true">
    <g class="fa-tail" style="transform-origin:28px 58px"><circle cx="24" cy="58" r="7" fill="${c}" ${FARM_S}/></g>
    ${farmLeg(38, 68, 94, 8, legD, 'fa-leg-b')}${farmLeg(68, 68, 94, 8, legD, 'fa-leg-a')}
    ${farmLeg(46, 68, 94, 8, legC, 'fa-leg-a')}${farmLeg(76, 68, 94, 8, legC, 'fa-leg-b')}
    ${puffs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${FARM_S}/>`).join('')}
    <ellipse cx="58" cy="60" rx="25" ry="15" fill="${c}"/>
    <circle cx="48" cy="52" r="4" fill="${l}"/><circle cx="63" cy="49" r="3" fill="${l}"/><circle cx="70" cy="64" r="3.5" fill="${l}"/>
    <g class="fa-head" style="transform-origin:86px 60px">
      <ellipse cx="78" cy="45" rx="9" ry="4" transform="rotate(25 78 45)" fill="${d}" ${FARM_S}/>
      <ellipse cx="107" cy="45" rx="9" ry="4" transform="rotate(-25 107 45)" fill="${d}" ${FARM_S}/>
      <ellipse cx="92.5" cy="51" rx="13" ry="15" fill="${d}" ${FARM_S}/>
      <circle cx="85" cy="37" r="6" fill="${c}" ${FARM_S}/><circle cx="93" cy="34" r="6.5" fill="${c}" ${FARM_S}/><circle cx="100" cy="38" r="5.5" fill="${c}" ${FARM_S}/>
      ${farmEye(87, 49)}${farmEye(98, 49)}${farmCheek(84, 57)}${farmCheek(101, 57)}
      <ellipse cx="92.5" cy="59" rx="5.5" ry="3.5" fill="${l}"/>
      <path d="M90 59.5 q2.5 3 5 0" fill="none" stroke="${FARM_OL}" stroke-width="1.8" stroke-linecap="round"/>
    </g>
  </svg>`;
}

function farmChickenSVG(c, d, l) {
  return `<svg viewBox="0 0 120 100" aria-hidden="true">
    ${farmBirdLeg(50, 76, 'fa-leg-b')}${farmBirdLeg(60, 76, 'fa-leg-a')}
    <g class="fa-tail" style="transform-origin:36px 54px">
      <path d="M36 56 Q18 46 22 30 Q30 38 34 44 Q30 28 40 24 Q42 38 46 46 Z" fill="${d}" ${FARM_S}/>
    </g>
    <ellipse cx="56" cy="60" rx="25" ry="21" fill="${c}" ${FARM_S}/>
    <ellipse cx="60" cy="72" rx="14" ry="5" fill="${l}"/>
    <path class="fa-wing" style="transform-origin:44px 58px" d="M42 58 Q56 48 68 60 Q58 72 42 58 Z" fill="${d}" stroke="${FARM_OL}" stroke-width="2" stroke-linejoin="round"/>
    <g class="fa-head" style="transform-origin:72px 52px">
      <circle cx="70" cy="22" r="5" fill="#e74c3c" ${FARM_S}/><circle cx="77" cy="19" r="5.5" fill="#e74c3c" ${FARM_S}/><circle cx="84" cy="22" r="5" fill="#e74c3c" ${FARM_S}/>
      <circle cx="77" cy="35" r="14" fill="${c}" ${FARM_S}/>
      <path d="M89 32 L101 37 L89 42 Z" fill="#ffb020" ${FARM_S}/>
      <ellipse cx="88" cy="46" rx="3.5" ry="5" fill="#e74c3c" stroke="${FARM_OL}" stroke-width="1.5"/>
      ${farmEye(72, 32, 0.85)}${farmEye(83, 31, 0.85)}${farmCheek(73, 41)}
    </g>
  </svg>`;
}

/**
 * The farm animals. `g` is the Portuguese grammatical gender (article and
 * color agreement); `bird` switches the walk to a waddle.
 * @type {Array<{name: string, pt: string, g: 'm'|'f', emoji: string, sound: string, ptSound: string, bird?: boolean, draw: (c: string, d: string, l: string) => string}>}
 */
const FARM_ANIMALS = [
  { name: 'dog', pt: 'cachorro', g: 'm', emoji: '🐶', sound: 'woof woof', ptSound: 'au au', draw: farmDogSVG },
  { name: 'cat', pt: 'gato', g: 'm', emoji: '🐱', sound: 'meow', ptSound: 'miau', draw: farmCatSVG },
  { name: 'pig', pt: 'porco', g: 'm', emoji: '🐷', sound: 'oink oink', ptSound: 'oinc oinc', draw: farmPigSVG },
  { name: 'cow', pt: 'vaca', g: 'f', emoji: '🐮', sound: 'moo', ptSound: 'muuu', draw: farmCowSVG },
  { name: 'duck', pt: 'pato', g: 'm', emoji: '🦆', sound: 'quack quack', ptSound: 'quá quá', bird: true, draw: farmDuckSVG },
  { name: 'sheep', pt: 'ovelha', g: 'f', emoji: '🐑', sound: 'baa baa', ptSound: 'bé bé', draw: farmSheepSVG },
  { name: 'chicken', pt: 'galinha', g: 'f', emoji: '🐔', sound: 'cluck cluck', ptSound: 'có có', bird: true, draw: farmChickenSVG },
];

/** "Old MacDonald had a farm, E-I-E-I-O" as [frequency Hz, beats]. */
const OLD_MACDONALD_TUNE = [
  [392, 1], [392, 1], [392, 1], [293.66, 1], [329.63, 1], [329.63, 1], [293.66, 2],
  [493.88, 1], [493.88, 1], [440, 1], [440, 1], [392, 2.5],
];

/** Pasture bounds (fractions of the field) for an animal's feet. */
const FARM_Y_MIN = 0.62;
const FARM_Y_MAX = 0.95;

/**
 * State for the current farm round. Each animal tracks its position
 * (x = center, y = feet, as fractions of the field), velocity, and whether
 * it's pausing to graze. `game` is the mode that owns the farm ('farm', or
 * 'animals' for its Animal Farm level); `mode` is what the prompt names:
 * 'color' ("Touch the red dog!") or 'sound' ("Who says moo?").
 * @type {{game: string, mode: 'color'|'sound', field: HTMLElement, animals: Array<{kind: object, color: object, el: HTMLElement, x: number, y: number, vx: number, vy: number, idle: boolean, timer: number, frozen: boolean, oops: boolean}>, targetIdx: number, speed: number, pauseChance: number, wrong: number, raf: number|null, last: number}|null}
 */
let farmState = null;

/** Points earned in the current farm session (reset on goHome). */
let farmScore = 0;

/** True once the Old MacDonald tune has played this session. */
let farmSongPlayed = false;

/** localStorage key holding the best score for each game that uses the farm. */
const FARM_BEST_KEYS = { farm: 'farmBest', animals: 'animalFarmBest' };

/** Best score ever for the game currently on the farm (loaded each round). */
let farmBest = 0;

/** Reads the saved best score for a game that uses the farm. */
function farmLoadBest(game) {
  try { return parseInt(localStorage.getItem(FARM_BEST_KEYS[game])) || 0; } catch (_) { return 0; }
}

/**
 * Natural coats for the Animal Farm level, where the sound (not a color)
 * is the clue: a tan dog, ginger cat, pink pig, brown cow…
 */
const FARM_NATURAL_HEX = {
  dog: '#c8915a', cat: '#ff9f43', pig: '#ffb0c8', cow: '#a1887f',
  duck: '#ffd93d', sheep: '#f7f3ea', chicken: '#fff6e6',
};

/** An animal's sound in the current language. */
function farmSound(kind) {
  return lang === 'pt' ? kind.ptSound : kind.sound;
}

/**
 * Names a farm animal for speech. Color mode: "red dog" (see farmName).
 * Sound mode: just the animal ("cow"), since every animal there is a
 * different kind.
 * @returns {{phrase: string, art: string, colorWord: string, noun: string}}
 */
function farmAnimalName(a) {
  if (farmState && farmState.mode === 'sound') {
    const noun = lang === 'pt' ? a.kind.pt : a.kind.name;
    return { phrase: noun, art: lang === 'pt' ? (a.kind.g === 'f' ? 'a' : 'o') : 'the', colorWord: '', noun };
  }
  return farmName(a.kind, a.color);
}

/**
 * Names an animal in the current language.
 * EN: "red dog". PT: "cachorro vermelho" (color agrees with gender), with
 * the matching article 'o'/'a'.
 * @returns {{phrase: string, art: string, colorWord: string, noun: string}}
 */
function farmName(kind, color) {
  if (lang === 'pt') {
    const colorWord = kind.g === 'f' ? color.ptF : color.pt;
    return { phrase: `${kind.pt} ${colorWord}`, art: kind.g === 'f' ? 'a' : 'o', colorWord, noun: kind.pt };
  }
  return { phrase: `${color.name} ${kind.name}`, art: 'the', colorWord: color.name, noun: kind.name };
}

/** The spoken "Touch the red dog!" (or "Who says moo?") prompt for the current target. */
function farmPromptSpeech() {
  const a = farmState.animals[farmState.targetIdx];
  if (farmState.mode === 'sound') return `${t('whoSays')} ${farmSound(a.kind)}?`;
  const n = farmName(a.kind, a.color);
  return lang === 'pt'
    ? t('farmTouch').replace('%s', `${n.art === 'a' ? 'na' : 'no'} ${n.phrase}`)
    : t('farmTouch').replace('%s', n.phrase);
}

/** Speaks the current prompt again (speaker button / Space). */
function farmSayPrompt() {
  if (farmState) Audio_.speak(farmPromptSpeech());
}

/** Stops the animation loop for the current farm round. */
function farmStop() {
  if (farmState && farmState.raf) cancelAnimationFrame(farmState.raf);
  if (farmState) farmState.raf = null;
}

/** Ends a farm session: stops animation and resets session points. */
function farmEndSession() {
  farmStop();
  farmState = null;
  farmScore = 0;
  farmSongPlayed = false;
}

/**
 * Picks the animals for a round. Returns the group (target first, unshuffled).
 * - Little Farm: 3 animals, every kind and color different (either clue works)
 * - Busy Farm: 4 animals; the target's color AND kind each appear on another
 *   animal, so both words matter
 * - Crazy Farm: 4 animals as a 2×2 of two kinds × two colors
 * At 3+ stars, the twin color is a look-alike (red/pink, blue/purple…).
 */
function farmPickGroup(level, hard) {
  const colorPool = (level === 0 && !hard) ? FARM_COLORS.filter(c => FARM_PRIMARY.includes(c.name)) : FARM_COLORS;
  const kind = FARM_ANIMALS[Math.floor(Math.random() * FARM_ANIMALS.length)];
  const color = colorPool[Math.floor(Math.random() * colorPool.length)];
  const otherKinds = shuffle(FARM_ANIMALS.filter(k => k !== kind));
  const otherColors = shuffle(colorPool.filter(c => c !== color));

  // A second color close to the target's, for the "twin" animals at 3+ stars
  let twinColor = otherColors[0];
  if (hard && level > 0) {
    const names = FARM_LOOKALIKE[color.name];
    twinColor = FARM_COLORS.find(c => c.name === names[Math.floor(Math.random() * names.length)]);
  }

  if (level === 0) {
    return [
      { kind, color },
      { kind: otherKinds[0], color: otherColors[0] },
      { kind: otherKinds[1], color: otherColors[1] },
    ];
  }
  if (level === 1) {
    const extraColor = otherColors.find(c => c !== twinColor) || otherColors[1];
    return [
      { kind, color },
      { kind, color: twinColor },
      { kind: otherKinds[0], color },
      { kind: otherKinds[1], color: extraColor },
    ];
  }
  return [
    { kind, color },
    { kind, color: twinColor },
    { kind: otherKinds[0], color },
    { kind: otherKinds[0], color: twinColor },
  ];
}

/** Builds the farm backdrop: sky, sun, clouds, hills, barn, silo, tree, fence, grass. */
function farmSceneHTML() {
  let html = '<div class="farm-sky"></div><div class="farm-sun"></div>';
  html += '<div class="farm-cloud fc1"></div><div class="farm-cloud fc2"></div><div class="farm-cloud fc3"></div>';
  html += `<svg class="farm-hills" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 20 L0 9 Q15 0 32 8 Q48 15 62 6 Q80 -2 100 8 L100 20 Z" fill="#7bc96f"/>
      <path d="M0 20 L0 14 Q20 7 40 13 Q60 18 78 11 Q90 7 100 12 L100 20 Z" fill="#5fb85a"/></svg>`;
  html += `<svg class="farm-barn" viewBox="0 0 112 100" aria-hidden="true">
      <rect x="84" y="24" width="24" height="72" fill="#cfd8dc" ${FARM_S}/>
      <path d="M84 36 H108 M84 52 H108 M84 68 H108 M84 84 H108" stroke="#90a4ae" stroke-width="2"/>
      <path d="M84 25 Q96 6 108 25 Z" fill="#78909c" ${FARM_S}/>
      <rect x="10" y="42" width="66" height="54" fill="#d63031" ${FARM_S}/>
      <path d="M18 48 V94 M26 48 V94 M60 48 V94 M68 48 V94" stroke="#b02525" stroke-width="1.5"/>
      <path d="M4 46 L43 12 L82 46 Z" fill="#8e1b1b" ${FARM_S}/>
      <path d="M6 45 L43 13 L80 45" fill="none" stroke="#fff" stroke-width="3.5" stroke-linejoin="round"/>
      <rect x="34" y="24" width="18" height="13" fill="#ffe8a3" ${FARM_S}/>
      <path d="M36 37 q7 -8 14 0" fill="#e1b12c"/>
      <rect x="28" y="60" width="30" height="36" fill="#a51e1e" stroke="#fff" stroke-width="3"/>
      <path d="M28 60 L58 96 M58 60 L28 96" stroke="#fff" stroke-width="3"/>
    </svg>`;
  html += `<svg class="farm-tree" viewBox="0 0 60 80" aria-hidden="true">
      <rect x="25" y="44" width="10" height="34" rx="3" fill="#8d5a3b" ${FARM_S}/>
      <circle cx="18" cy="34" r="15" fill="#43a047" ${FARM_S}/><circle cx="42" cy="34" r="15" fill="#43a047" ${FARM_S}/>
      <circle cx="30" cy="20" r="17" fill="#4caf50" ${FARM_S}/><circle cx="30" cy="38" r="12" fill="#4caf50"/>
      <circle cx="20" cy="30" r="3" fill="#e53935"/><circle cx="38" cy="22" r="3" fill="#e53935"/><circle cx="42" cy="38" r="3" fill="#e53935"/><circle cx="27" cy="40" r="3" fill="#e53935"/>
    </svg>`;
  html += '<div class="farm-grass"></div>';
  html += `<svg class="farm-fence" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
      <rect x="0" y="3" width="100" height="1.6" fill="#f5deb3"/><rect x="0" y="6.5" width="100" height="1.6" fill="#f5deb3"/>
      ${Array.from({ length: 21 }, (_, i) => `<rect x="${i * 5 - 0.6}" y="1" width="1.2" height="9" fill="#e8c99a"/>`).join('')}
    </svg>`;
  html += '<div class="farm-hay"></div>';
  // Scattered flowers in the grass
  const flowers = ['🌼', '🌷', '🌸', '🌻'];
  for (let i = 0; i < 9; i++) {
    const x = 3 + Math.random() * 94;
    const y = 57 + Math.random() * 40;
    html += `<span class="farm-flower" style="left:${x}%;top:${y}%">${flowers[i % flowers.length]}</span>`;
  }
  html += '<span class="farm-butterfly fb1">🦋</span><span class="farm-butterfly fb2">🦋</span>';
  html += `<div class="farm-sign"><span class="farm-sign-pts">🌽 <b id="farm-score">${farmScore}</b></span>` +
    `<span class="farm-sign-best">🏆 ${t('farmBest')} <b id="farm-best">${farmBest}</b></span></div>`;
  return html;
}

/**
 * Sets up an Old MacDonald's Farm round: colorful cartoon animals wander
 * the farm, and the child touches (or presses the number of) the one named
 * in the prompt — "Touch the red dog!". Correct touches earn points
 * (+10, or +15 on the first try) as well as a star.
 */
function farmRound() {
  farmStop();
  const level = getLevel('farm');
  const hard = stars >= 3;
  farmStartRound({
    game: 'farm', mode: 'color',
    group: farmPickGroup(level, hard),
    speed: [0.045, 0.07, 0.095][level] * (hard ? 1.3 : 1),
    step: [0.5, 0.42, 0.34][level],
    pauseChance: [0.45, 0.3, 0.2][level],
  });
}

/**
 * Animals game, level 2 ("Animal Farm"): Old MacDonald's animals, in their
 * natural coats, wander the farm and the child touches (or presses the
 * number of) the one that makes the sound — "Who says moo?". Every animal
 * is a different kind, so the sound alone picks it out. 3 animals at first;
 * at 3+ stars, 4 animals that move faster.
 */
function animalSoundsRound() {
  farmStop();
  const hard = stars >= 3;
  const kinds = shuffle(FARM_ANIMALS).slice(0, hard ? 4 : 3); // target first
  farmStartRound({
    game: 'animals', mode: 'sound',
    group: kinds.map(kind => ({ kind, color: { name: kind.name, pt: kind.pt, ptF: kind.pt, hex: FARM_NATURAL_HEX[kind.name] } })),
    speed: hard ? 0.065 : 0.045,
    step: hard ? 0.42 : 0.5,
    pauseChance: hard ? 0.3 : 0.45,
  });
}

/**
 * Builds the farm and its wandering animals and starts the animation loop.
 * Shared by Old MacDonald and the Animals game's Animal Farm level.
 * @param {{game: string, mode: 'color'|'sound', group: Array<{kind: object, color: object}>, speed: number, step: number, pauseChance: number}} opts
 *   `group` lists the animals with the target first.
 */
function farmStartRound({ game, mode, group, speed, step, pauseChance }) {
  const target = group[0];
  const order = shuffle(group);
  const targetIdx = order.indexOf(target);
  farmBest = farmLoadBest(game);

  let html = `<div class="farm-field" id="farm-field">${farmSceneHTML()}`;
  const n = order.length;
  const animals = order.map((a, i) => {
    const x = 0.12 + (i + 0.3 + Math.random() * 0.4) / n * 0.76;
    const y = FARM_Y_MIN + Math.random() * (FARM_Y_MAX - FARM_Y_MIN);
    const angle = Math.random() * Math.PI * 2;
    const blink = (Math.random() * 4).toFixed(2);
    const c = a.color.hex;
    html += `<div class="farm-animal${a.kind.bird ? ' bird' : ''}" data-idx="${i}" style="--step:${step}s;--blink:-${blink}s">`;
    html += `<div class="fa-shadow"></div><div class="fa-flip"><div class="fa-bob">${a.kind.draw(c, farmShade(c, -0.28), farmShade(c, 0.5))}</div></div>`;
    html += `<span class="fa-key">${keycapHTML(String(i + 1))}</span></div>`;
    return {
      kind: a.kind, color: a.color, el: null, x, y,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed * 0.5,
      idle: false, timer: 1 + Math.random() * 2, frozen: false, oops: false,
    };
  });
  html += '</div>';
  extraArea.innerHTML = html;

  const field = extraArea.querySelector('#farm-field');
  animals.forEach((a, i) => { a.el = field.querySelector(`.farm-animal[data-idx="${i}"]`); });
  farmState = { game, mode, field, animals, targetIdx, speed, pauseChance, wrong: 0, raf: null, last: performance.now() };
  field.addEventListener('pointerdown', farmPointer);
  farmRender();

  promptEmoji.textContent = '';
  const sayBtn = '<button class="farm-say" aria-label="say again">🔊</button>';
  if (mode === 'sound') {
    // Prompt: "Who says "moo"?" — no picture, the sound is the whole clue
    promptText.innerHTML = `${t('whoSays')} <b>"${farmSound(target.kind)}"</b>? ${sayBtn}`;
  } else {
    // Prompt: "Touch the [red] dog!" with the color word highlighted
    const nm = farmName(target.kind, target.color);
    const hl = `<span class="prompt-highlight farm-color-word" style="background:${target.color.hex}">${nm.colorWord}</span>`;
    const phraseHTML = lang === 'pt' ? `${nm.noun} ${hl}` : `${hl} ${nm.noun}`;
    const lead = lang === 'pt' ? `${nm.art === 'a' ? 'na' : 'no'} ${phraseHTML}` : phraseHTML;
    promptText.innerHTML = `<span class="farm-prompt-emoji">${target.kind.emoji}</span> ${t('farmTouch').replace('%s', lead)} ${sayBtn}`;
  }
  promptText.querySelector('.farm-say').addEventListener('click', farmSayPrompt);
  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';

  setKeyHint(t('farmHint').replace('%d', n));

  // First round of a session: sing "Old MacDonald had a farm, E-I-E-I-O" first
  let delay = 300;
  if (!farmSongPlayed) {
    farmSongPlayed = true;
    delay = Audio_.melody(OLD_MACDONALD_TUNE, 0.26) * 1000 + 300;
  }
  setTimeout(() => {
    if (currentGame === game && farmState && farmState.field === field) farmSayPrompt();
  }, delay);

  farmState.raf = requestAnimationFrame(farmTick);
}

/** Positions every animal: depth-scaled (nearer = bigger) and facing its direction. */
function farmRender() {
  const span = FARM_Y_MAX - FARM_Y_MIN;
  farmState.animals.forEach(a => {
    const s = 0.78 + 0.4 * (a.y - FARM_Y_MIN) / span;
    a.el.style.left = (a.x * 100) + '%';
    a.el.style.top = (a.y * 100) + '%';
    a.el.style.transform = `translate(-50%, -100%) scale(${s.toFixed(3)})`;
    a.el.style.zIndex = String(10 + Math.round(a.y * 100));
    if (Math.abs(a.vx) > 0.001 && !a.idle) a.el.classList.toggle('facing-left', a.vx < 0);
  });
}

/** Animation loop: wander, pause to graze, bounce off the pasture edges, keep apart. */
function farmTick(now) {
  const st = farmState;
  if (!st || !st.field.isConnected) return;
  const dt = Math.min(0.05, (now - st.last) / 1000);
  st.last = now;

  // Keep animals fully on the field: half an animal's width, as a fraction
  const fw = st.field.clientWidth || 1;
  const halfW = Math.min(0.2, (st.animals[0].el.offsetWidth / 2) / fw + 0.01);
  const xMin = halfW, xMax = 1 - halfW;

  st.animals.forEach(a => {
    if (a.frozen) return;
    a.timer -= dt;
    if (a.timer <= 0) {
      if (a.idle || Math.random() > st.pauseChance) {
        // Set off in a new direction (mostly sideways, so the walk reads well)
        a.idle = false;
        const angle = (Math.random() < 0.5 ? 0 : Math.PI) + (Math.random() - 0.5) * 1.6;
        a.vx = Math.cos(angle) * st.speed;
        a.vy = Math.sin(angle) * st.speed * 0.5;
        a.timer = 1.5 + Math.random() * 2.5;
      } else {
        a.idle = true;
        a.timer = 0.8 + Math.random() * 1.4;
      }
      a.el.classList.toggle('idle', a.idle);
    }
    if (!a.idle) {
      a.x += a.vx * dt;
      a.y += a.vy * dt;
      if (a.x < xMin) { a.x = xMin; a.vx = Math.abs(a.vx); }
      if (a.x > xMax) { a.x = xMax; a.vx = -Math.abs(a.vx); }
      if (a.y < FARM_Y_MIN) { a.y = FARM_Y_MIN; a.vy = Math.abs(a.vy); }
      if (a.y > FARM_Y_MAX) { a.y = FARM_Y_MAX; a.vy = -Math.abs(a.vy); }
    }
  });

  // Gentle separation so animals don't pile on top of each other
  const minD = 0.17;
  for (let i = 0; i < st.animals.length; i++) {
    for (let j = i + 1; j < st.animals.length; j++) {
      const a = st.animals[i], b = st.animals[j];
      const dx = b.x - a.x, dy = (b.y - a.y) * 1.5;
      const d = Math.hypot(dx, dy) || 0.001;
      if (d < minD) {
        const push = (minD - d) * dt * 2;
        const ux = dx / d, uy = dy / d;
        if (!a.frozen) { a.x = Math.max(xMin, a.x - ux * push); a.y = Math.min(FARM_Y_MAX, Math.max(FARM_Y_MIN, a.y - uy * push)); }
        if (!b.frozen) { b.x = Math.min(xMax, b.x + ux * push); b.y = Math.min(FARM_Y_MAX, Math.max(FARM_Y_MIN, b.y + uy * push)); }
      }
    }
  }

  farmRender();
  st.raf = requestAnimationFrame(farmTick);
}

/**
 * Touch/click on the farm. Picks the front-most animal actually drawn under
 * the finger (only the SVG shapes are hit-testable, so an animal's empty
 * corners never steal a tap from its neighbour). A near miss still counts
 * for the closest animal — moving targets are hard for little hands. Taps
 * on empty grass are ignored.
 * @param {PointerEvent} e
 */
function farmPointer(e) {
  if (inputLocked || !farmState) return;
  let idx = -1;
  for (const el of document.elementsFromPoint(e.clientX, e.clientY)) {
    const host = el.closest && el.closest('.farm-animal');
    if (host && farmState.field.contains(host)) { idx = parseInt(host.dataset.idx); break; }
  }
  if (idx < 0) {
    let bestD = Infinity;
    farmState.animals.forEach((a, i) => {
      const r = a.el.querySelector('svg').getBoundingClientRect();
      const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
      if (d < bestD && d < Math.max(r.width, r.height) * 0.6) { bestD = d; idx = i; }
    });
  }
  if (idx >= 0) {
    e.preventDefault();
    selectFarmAnimal(idx);
  }
}

/**
 * Handles a keypress in farm mode: number keys pick that animal, Space
 * repeats the prompt.
 * @param {string} key
 */
function handleFarmKey(key) {
  if (!farmState) return;
  if (key === ' ') { farmSayPrompt(); return; }
  const n = parseInt(key);
  if (n >= 1 && n <= farmState.animals.length) selectFarmAnimal(n - 1);
}

/** Floats a "+15" and hearts up from an animal. */
function farmPop(a, text) {
  const field = farmState.field;
  const r = a.el.getBoundingClientRect(), fr = field.getBoundingClientRect();
  const pop = document.createElement('div');
  pop.className = 'farm-pop';
  pop.textContent = text;
  pop.style.left = (r.left + r.width / 2 - fr.left) + 'px';
  pop.style.top = (r.top - fr.top) + 'px';
  field.appendChild(pop);
  setTimeout(() => pop.remove(), 1400);
  ['💖', '💛', '💚'].forEach((h, i) => {
    const heart = document.createElement('span');
    heart.className = 'farm-heart';
    heart.textContent = h;
    heart.style.left = (r.left + r.width * (0.25 + i * 0.25) - fr.left) + 'px';
    heart.style.top = (r.top + r.height * 0.3 - fr.top) + 'px';
    heart.style.animationDelay = (i * 0.12) + 's';
    field.appendChild(heart);
    setTimeout(() => heart.remove(), 1600);
  });
}

/**
 * Pops a comic speech bubble ("Moo!") above a touched animal.
 * @param {object} a - Animal from farmState.animals
 * @param {string} text
 */
function farmBubble(a, text) {
  const field = farmState.field;
  field.querySelectorAll('.farm-bubble').forEach(b => b.remove());
  const r = a.el.querySelector('svg').getBoundingClientRect(), fr = field.getBoundingClientRect();
  const bubble = document.createElement('div');
  bubble.className = 'farm-bubble';
  bubble.textContent = text;
  bubble.style.left = Math.min(fr.width - 60, Math.max(60, r.left + r.width / 2 - fr.left)) + 'px';
  bubble.style.top = (r.top - fr.top - 22) + 'px'; // clear of the number badge
  field.appendChild(bubble);
  setTimeout(() => bubble.remove(), 1600);
}

/**
 * Checks the touched animal. Correct: it hops for joy, points float up,
 * a star is earned, and it "speaks" (The red dog says woof woof!).
 * Wrong: it shakes its head, and the child hears what it actually was.
 * @param {number} idx
 */
function selectFarmAnimal(idx) {
  if (inputLocked || !farmState) return;
  const st = farmState;
  const a = st.animals[idx];

  const keycap = a.el.querySelector('.keycap');
  if (keycap) {
    keycap.classList.add('pressed-anim');
    setTimeout(() => keycap.classList.remove('pressed-anim'), 150);
  }

  const nm = farmAnimalName(a);
  const sound = farmSound(a.kind);
  farmBubble(a, sound.charAt(0).toUpperCase() + sound.slice(1) + '!');
  if (idx === st.targetIdx) {
    inputLocked = true;
    a.frozen = true;
    a.idle = false;
    a.el.classList.remove('idle');
    a.el.classList.add('happy');

    const pts = st.wrong === 0 ? 15 : 10; // first-try bonus
    farmScore += pts;
    const scoreEl = st.field.querySelector('#farm-score');
    if (scoreEl) {
      scoreEl.textContent = farmScore;
      scoreEl.parentElement.classList.remove('bump');
      void scoreEl.parentElement.offsetWidth;
      scoreEl.parentElement.classList.add('bump');
    }
    if (farmScore > farmBest) {
      farmBest = farmScore;
      try { localStorage.setItem(FARM_BEST_KEYS[st.game], String(farmBest)); } catch (_) { /* ignore */ }
      const bestEl = st.field.querySelector('#farm-best');
      if (bestEl) bestEl.textContent = farmBest;
    }
    farmPop(a, `+${pts}`);

    Audio_.correct();
    showCelebration();
    earnStar();

    const who = lang === 'pt' ? `${nm.art === 'a' ? 'A' : 'O'} ${nm.phrase}` : nm.phrase;
    const says = t('farmSays').replace('%s', who).replace('%s', sound);
    setTimeout(() => Audio_.speak(says), 400);

    setTimeout(() => {
      Audio_.celebration();
      if (stars < MAX_STARS) {
        setTimeout(() => {
          inputLocked = false;
          nextRound();
        }, 1400);
      }
    }, 900);
  } else {
    if (a.oops) return; // ignore rapid repeat taps on the same animal
    a.oops = true;
    st.wrong++;
    a.el.classList.add('oops');
    Audio_.wrong();
    resetStreak();
    const which = lang === 'pt' ? `${nm.art === 'a' ? 'Essa é a' : 'Esse é o'} ${nm.phrase}` : nm.phrase;
    // Animal Farm: the wrong animal still teaches its own sound
    const oops = st.mode === 'sound'
      ? t('animalOops').replace('%s', which).replace('%s', sound)
      : t('farmOops').replace('%s', which);
    setTimeout(() => Audio_.speak(oops), 300);
    setTimeout(() => {
      a.oops = false;
      a.el.classList.remove('oops');
    }, 800);
  }
}

// ============================================
// BALLOON POP — pop only the balloons of the named color
// ============================================
//
// Balloons float up from the hills. The child pops the ones in the target
// color ("Pop the red balloons!") by touching them or pressing the number on
// them. Each good pop fills a slot on the tally; fill them all to earn a star.
// Popping a wrong color is a goofy little disaster: it bursts into a goo
// splat, a grumpy rain cloud rumbles over with a sad "wah-wah-wah-wahhh", and
// a gust blows one of the collected balloons away.

/**
 * Balloon colors. `ptPl` is the masculine plural Portuguese form, since
 * "balões" is masculine plural ("os balões vermelhos").
 * @type {Array<{name: string, pt: string, ptPl: string, hex: string}>}
 */
const BALLOON_COLORS = [
  { name: 'red', pt: 'vermelho', ptPl: 'vermelhos', hex: '#e74c3c' },
  { name: 'blue', pt: 'azul', ptPl: 'azuis', hex: '#3498db' },
  { name: 'yellow', pt: 'amarelo', ptPl: 'amarelos', hex: '#f1c40f' },
  { name: 'green', pt: 'verde', ptPl: 'verdes', hex: '#2ecc71' },
  { name: 'orange', pt: 'laranja', ptPl: 'laranja', hex: '#e67e22' },
  { name: 'purple', pt: 'roxo', ptPl: 'roxos', hex: '#9b59b6' },
  { name: 'pink', pt: 'rosa', ptPl: 'rosa', hex: '#ff6b9d' },
];

/**
 * Balloon speed setting, chosen on the Balloon Pop level picker (tap a button
 * or press ←/→). `scale` multiplies how fast every balloon rises, on every
 * level. The choice is remembered in localStorage (`balloonSpeed`).
 * @type {Array<{name: string, ptName: string, emoji: string, scale: number}>}
 */
const BALLOON_SPEEDS = [
  { name: 'Slow', ptName: 'Devagar', emoji: '🐢', scale: 0.6 },
  { name: 'Normal', ptName: 'Normal', emoji: '🚶', scale: 1 },
  { name: 'Fast', ptName: 'Rápido', emoji: '🐇', scale: 1.5 },
  { name: 'Zoom', ptName: 'Super', emoji: '🚀', scale: 2.2 },
];

/** Index into BALLOON_SPEEDS for the current setting (default: Normal). */
let balloonSpeedIdx = 1;
try {
  const saved = parseInt(localStorage.getItem('balloonSpeed'));
  if (saved >= 0 && saved < BALLOON_SPEEDS.length) balloonSpeedIdx = saved;
} catch (_) { /* ignore */ }

/** Sets and saves the balloon speed, then redraws the picker's speed row. */
function balloonSetSpeed(idx) {
  balloonSpeedIdx = Math.max(0, Math.min(BALLOON_SPEEDS.length - 1, idx));
  try { localStorage.setItem('balloonSpeed', String(balloonSpeedIdx)); } catch (_) { /* ignore */ }
  balloonRenderSpeedRow();
}

/** ←/→ on the level picker: one step slower/faster. */
function balloonNudgeSpeed(dir) {
  const before = balloonSpeedIdx;
  balloonSetSpeed(balloonSpeedIdx + dir);
  if (balloonSpeedIdx !== before) Audio_.tap();
}

/**
 * Whether balloons wear their number keycaps. Touch-screen players don't
 * need the numbers, so the level picker has a toggle to hide them (the number
 * keys still pop balloons). Remembered in localStorage (`balloonNumbers`).
 */
let balloonShowNumbers = true;
try { balloonShowNumbers = localStorage.getItem('balloonNumbers') !== '0'; } catch (_) { /* ignore */ }

/** Turns the balloon number badges on/off and redraws the toggle. */
function balloonSetNumbers(on) {
  balloonShowNumbers = on;
  try { localStorage.setItem('balloonNumbers', on ? '1' : '0'); } catch (_) { /* ignore */ }
  balloonRenderNumRow();
}

/** The picker's settings (empty shells; the render functions fill them). */
function balloonSpeedPickerHTML() {
  return '<div class="speed-row" id="speed-row"></div><div class="num-row" id="num-row"></div>';
}

/** Draws the "numbers on balloons" toggle into #num-row and wires its tap. */
function balloonRenderNumRow() {
  const row = document.getElementById('num-row');
  if (!row) return;
  const pt = lang === 'pt';
  row.innerHTML = `<button class="num-toggle${balloonShowNumbers ? ' num-on' : ''}" aria-pressed="${balloonShowNumbers}">` +
    `<span class="num-emoji">🔢</span>` +
    `<span class="num-label">${pt ? 'Números nos balões' : 'Numbers on balloons'}</span>` +
    `<span class="num-state">${balloonShowNumbers ? (pt ? 'SIM' : 'ON') : (pt ? 'NÃO' : 'OFF')}</span>` +
    `${keycapHTML('N', 'small')}</button>`;
  row.querySelector('.num-toggle').addEventListener('click', () => {
    Audio_.tap();
    balloonSetNumbers(!balloonShowNumbers);
  });
}

/** Draws the speed buttons into #speed-row and wires their taps. */
function balloonRenderSpeedRow() {
  const row = document.getElementById('speed-row');
  if (!row) return;
  const pt = lang === 'pt';
  let html = `<div class="speed-title">${pt ? 'Velocidade dos balões' : 'Balloon speed'} ${keycapHTML('←', 'small')} ${keycapHTML('→', 'small')}</div><div class="speed-btns">`;
  BALLOON_SPEEDS.forEach((sp, i) => {
    html += `<button class="speed-btn${i === balloonSpeedIdx ? ' speed-selected' : ''}" data-speed="${i}">` +
      `<span class="speed-emoji">${sp.emoji}</span><span class="speed-name">${pt ? sp.ptName : sp.name}</span></button>`;
  });
  row.innerHTML = html + '</div>';
  row.querySelectorAll('.speed-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      Audio_.tap();
      balloonSetSpeed(parseInt(btn.dataset.speed));
    });
  });
}

/**
 * Per-level tuning.
 * - colors: how many colors are in the air (target included)
 * - need: balloons to pop for a star
 * - speed: rise speed in field heights per second
 * - every: seconds between new balloons
 * - max: most balloons in the air at once (≤ 9 so each gets a number key)
 * - share: chance a new balloon is the target color
 * - twins: the other colors include look-alikes (red/pink, blue/purple…)
 */
const BALLOON_LEVELS = [
  { colors: 3, need: 3, speed: 0.10, every: 1.2, max: 5, share: 0.45, twins: false },
  { colors: 5, need: 4, speed: 0.14, every: 0.9, max: 7, share: 0.38, twins: false },
  { colors: 4, need: 5, speed: 0.18, every: 0.7, max: 8, share: 0.34, twins: true },
];

/** Where balloons appear (below the field) and vanish (above it), as fractions of its height. */
const BALLOON_START_Y = 1.18;
const BALLOON_END_Y = -0.3;

/** "Wah wah wah wahhh" for a wrong pop. */
const BALLOON_SAD_TUNE = [[392, 1], [370, 1], [349, 1], [330, 3.5]];

/** Rising notes for each good pop (C D E F G A). */
const BALLOON_POP_NOTES = [523.25, 587.33, 659.25, 698.46, 783.99, 880];

/**
 * State for the current balloon round.
 * @type {{field: HTMLElement, layer: HTMLElement, cfg: object, target: object, speed: number,
 *   seq: Array<object>, seqIdx: number, balloons: Array<{spec: object, el: HTMLElement, key: number, x: number, y: number}>,
 *   need: number, got: number, wrong: number, done: boolean, time: number, spawnIn: number,
 *   raf: number|null, last: number, stormTimer: number|null}|null}
 */
let balloonState = null;

/** "red balloons" / "balões vermelhos" — used for the progress log. */
function balloonColorPhrase(color) {
  return lang === 'pt' ? `balões ${color.ptPl}` : `${color.name} balloons`;
}

/** The color word for a single balloon ("blue" / "azul"). */
function balloonColorWord(color) {
  return lang === 'pt' ? color.pt : color.name;
}

/** The spoken "Pop the red balloons!" prompt. */
function balloonPromptSpeech() {
  const c = balloonState.target;
  return t('blPop').replace('%s', lang === 'pt' ? c.ptPl : c.name);
}

/** Speaks the prompt again (speaker button / Space). */
function balloonSayPrompt() {
  if (balloonState) Audio_.speak(balloonPromptSpeech());
}

/** Stops the animation loop for the current round. */
function balloonStop() {
  if (!balloonState) return;
  if (balloonState.raf) cancelAnimationFrame(balloonState.raf);
  clearTimeout(balloonState.stormTimer);
  balloonState.raf = null;
}

/** Ends a balloon session (called from goHome). */
function balloonEndSession() {
  balloonStop();
  balloonState = null;
}

/**
 * A shiny cartoon balloon with a knot and a wiggly string.
 * viewBox 0 0 60 110: the body is centered around (30, 36).
 * Only the body and knot are hit-testable (see balloonPointer).
 */
function balloonSVG(hex) {
  const d = farmShade(hex, -0.3), l = farmShade(hex, 0.6);
  return `<svg viewBox="0 0 60 110" aria-hidden="true">
    <path class="bl-string" d="M30 75 q-7 8 0 16 q7 8 0 17" fill="none" stroke="#fff" stroke-opacity="0.9" stroke-width="1.8" stroke-linecap="round"/>
    <path class="bl-body" d="M30 3 C13 3 3 18 3 34 C3 52 18 66 27.5 70 L32.5 70 C42 66 57 52 57 34 C57 18 47 3 30 3 Z" fill="${hex}" stroke="${d}" stroke-width="2"/>
    <path d="M48 20 C55 32 52 48 40 60" fill="none" stroke="${d}" stroke-width="6" stroke-linecap="round" opacity="0.3"/>
    <ellipse cx="19" cy="22" rx="5.5" ry="10" transform="rotate(28 19 22)" fill="${l}" opacity="0.8"/>
    <circle cx="14" cy="38" r="2.6" fill="#fff" opacity="0.7"/>
    <path class="bl-knot" d="M25 77 L30 69 L35 77 Z" fill="${d}" stroke="${d}" stroke-width="1.5" stroke-linejoin="round"/>
  </svg>`;
}

/** A tiny balloon for the tally sign. */
function balloonMiniSVG(hex) {
  return `<svg viewBox="0 0 60 90" aria-hidden="true">
    <path d="M30 75 q-5 6 0 13" fill="none" stroke="#888" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M30 3 C13 3 3 18 3 34 C3 52 18 66 27.5 70 L32.5 70 C42 66 57 52 57 34 C57 18 47 3 30 3 Z" fill="${hex}" stroke="${farmShade(hex, -0.3)}" stroke-width="3"/>
    <ellipse cx="19" cy="22" rx="5.5" ry="10" transform="rotate(28 19 22)" fill="#fff" opacity="0.55"/>
    <path d="M25 77 L30 69 L35 77 Z" fill="${farmShade(hex, -0.3)}"/>
  </svg>`;
}

/** The grumpy (but cute) rain cloud that shows up after a wrong pop. */
function balloonStormHTML() {
  let drops = '';
  // Scrambled delays so the drops don't fall in a neat diagonal line
  const delays = [0.1, 0.45, 0.25, 0.6, 0.05, 0.35, 0.55, 0.2, 0.5, 0.0, 0.3, 0.65];
  for (let i = 0; i < 12; i++) {
    drops += `<span class="bl-drop" style="left:${(i * 8.3).toFixed(1)}%;animation-delay:-${delays[i]}s"></span>`;
  }
  return `<div class="bl-storm" id="bl-storm"><div class="bl-rain">${drops}</div>
    <svg viewBox="0 0 120 76" aria-hidden="true">
      <g fill="#a3aec2" stroke="#5d6b82" stroke-width="3">
        <circle cx="34" cy="38" r="20"/><circle cx="60" cy="28" r="24"/><circle cx="86" cy="38" r="20"/>
        <rect x="16" y="36" width="88" height="30" rx="15"/>
      </g>
      <g fill="#a3aec2"><circle cx="34" cy="38" r="17.5"/><circle cx="60" cy="28" r="21.5"/><circle cx="86" cy="38" r="17.5"/><rect x="18" y="38" width="84" height="26" rx="13"/></g>
      <path d="M40 36 L52 40 M80 36 L68 40" stroke="#3b4559" stroke-width="3.5" stroke-linecap="round"/>
      <ellipse cx="48" cy="46" rx="3.6" ry="4.4" fill="#2b3242"/><ellipse cx="72" cy="46" rx="3.6" ry="4.4" fill="#2b3242"/>
      <circle cx="49.3" cy="44.6" r="1.3" fill="#fff"/><circle cx="73.3" cy="44.6" r="1.3" fill="#fff"/>
      <ellipse cx="40" cy="54" rx="5" ry="3" fill="#ff8fab" opacity="0.7"/><ellipse cx="80" cy="54" rx="5" ry="3" fill="#ff8fab" opacity="0.7"/>
      <path d="M53 58 Q60 52 67 58" fill="none" stroke="#3b4559" stroke-width="3" stroke-linecap="round"/>
    </svg></div>`;
}

/**
 * Picks the target color and the other colors in the air.
 * Level 0 sticks to red/blue/yellow/green until 3 stars. Tricky Twins (and
 * Rainbow Sky at 3+ stars) puts the target's look-alike colors in the air.
 */
function balloonPickColors(cfg, level, hard) {
  const pool = (level === 0 && !hard) ? BALLOON_COLORS.filter(c => FARM_PRIMARY.includes(c.name)) : BALLOON_COLORS;
  const target = pool[Math.floor(Math.random() * pool.length)];
  let others = shuffle(pool.filter(c => c !== target));
  const twins = cfg.twins || (hard && level > 0);
  if (twins) {
    const names = FARM_LOOKALIKE[target.name];
    const lookalikes = BALLOON_COLORS.filter(c => names.includes(c.name));
    others = [...lookalikes, ...others.filter(c => !lookalikes.includes(c))];
  }
  return { target, others: others.slice(0, cfg.colors - 1), twins };
}

/**
 * Builds the round's balloon sequence up front, while the seeded PRNG is
 * active, so a replayed round launches exactly the same balloons. The target
 * color never goes missing for more than three balloons in a row.
 */
function balloonBuildSeq(cfg, target, others, twins) {
  const seq = [];
  let sinceTarget = 0;
  let prevX = [0.5, 0.5];
  for (let i = 0; i < 80; i++) {
    let color;
    if (sinceTarget >= 3 || Math.random() < cfg.share) {
      color = target;
      sinceTarget = 0;
    } else {
      // On twin levels, the look-alikes (first in `others`) show up most
      const pickFrom = twins && Math.random() < 0.65 ? others.slice(0, 2) : others;
      color = pickFrom[Math.floor(Math.random() * pickFrom.length)];
      sinceTarget++;
    }
    // Spread balloons across the sky instead of stacking them in one lane
    let x = 0.5;
    for (let tries = 0; tries < 6; tries++) {
      x = 0.1 + Math.random() * 0.8;
      if (Math.abs(x - prevX[0]) > 0.2 && Math.abs(x - prevX[1]) > 0.12) break;
    }
    prevX = [x, prevX[0]];
    seq.push({
      color, x,
      rise: 0.85 + Math.random() * 0.3,
      phase: Math.random() * Math.PI * 2,
      sway: 0.012 + Math.random() * 0.02,
      size: 0.9 + Math.random() * 0.2,
    });
  }
  return seq;
}

/**
 * Releases the next balloon from the sequence at height y.
 * Each balloon gets the lowest free number key 1-9.
 * @returns {boolean} false if the sky is full
 */
function balloonSpawn(y) {
  const st = balloonState;
  if (st.balloons.length >= st.cfg.max) return false;
  const used = new Set(st.balloons.map(b => b.key));
  let key = 1;
  while (used.has(key)) key++;
  const spec = st.seq[st.seqIdx % st.seq.length];
  st.seqIdx++;

  const el = document.createElement('div');
  el.className = 'balloon';
  el.style.setProperty('--bl-size', spec.size.toFixed(2));
  el.style.setProperty('--bl-phase', `-${(spec.phase % 1.6).toFixed(2)}s`);
  el.innerHTML = `${balloonSVG(spec.color.hex)}<span class="bl-key">${keycapHTML(String(key))}</span>`;
  st.layer.appendChild(el);
  st.balloons.push({ spec, el, key, x: spec.x, y });
  return true;
}

/** Positions every balloon with a gentle side-to-side sway. */
function balloonRender() {
  const st = balloonState;
  st.balloons.forEach(b => {
    const s = Math.sin(st.time * 1.3 + b.spec.phase);
    b.x = b.spec.x + s * b.spec.sway;
    b.el.style.left = (b.x * 100) + '%';
    b.el.style.top = (b.y * 100) + '%';
    b.el.style.transform = `translate(-50%, -33%) rotate(${(s * 5).toFixed(2)}deg)`;
  });
}

/** Animation loop: release new balloons, float them up, drop the ones that left the sky. */
function balloonTick(now) {
  const st = balloonState;
  if (!st || !st.field.isConnected) return;
  const dt = Math.min(0.05, (now - st.last) / 1000);
  st.last = now;
  st.time += dt;

  if (!st.done) {
    st.spawnIn -= dt;
    if (st.spawnIn <= 0) st.spawnIn = balloonSpawn(BALLOON_START_Y) ? st.cfg.every : 0.3;
  }

  const boost = st.done ? 5 : 1; // round won: everything whooshes up and away
  st.balloons = st.balloons.filter(b => {
    b.y -= st.speed * b.spec.rise * boost * dt;
    if (b.y < BALLOON_END_Y) { b.el.remove(); return false; }
    return true;
  });

  balloonRender();
  st.raf = requestAnimationFrame(balloonTick);
}

/** Builds the sky backdrop: sun, clouds, hills, flowers, and the tally sign. */
function balloonSceneHTML(target, need) {
  let html = '<div class="farm-sun"></div>';
  html += '<div class="farm-cloud fc1"></div><div class="farm-cloud fc2"></div><div class="farm-cloud fc3"></div>';
  html += `<svg class="bl-hills" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 20 L0 8 Q18 0 36 7 Q52 13 66 5 Q84 -2 100 7 L100 20 Z" fill="#8bd47e"/>
      <path d="M0 20 L0 13 Q22 6 44 12 Q62 17 80 10 Q92 6 100 11 L100 20 Z" fill="#62bb57"/></svg>`;
  const flowers = ['🌼', '🌷', '🌸', '🌻'];
  for (let i = 0; i < 7; i++) {
    html += `<span class="farm-flower bl-flower" style="left:${(6 + i * 14 + Math.random() * 6).toFixed(1)}%;top:${(91 + Math.random() * 6).toFixed(1)}%">${flowers[i % flowers.length]}</span>`;
  }
  html += '<div class="bl-tally" id="bl-tally">';
  for (let i = 0; i < need; i++) html += `<span class="bl-slot">${balloonMiniSVG(target.hex)}</span>`;
  html += '</div>';
  html += balloonStormHTML();
  html += '<div class="bl-layer" id="bl-layer"></div>';
  return html;
}

/**
 * Sets up a Balloon Pop round: colorful balloons float up, and the child
 * pops only the ones in the named color. Pop `need` of them to earn a star.
 */
function balloonsRound() {
  balloonStop();
  const level = getLevel('balloons');
  const hard = stars >= 3;
  const cfg = BALLOON_LEVELS[level];
  const { target, others, twins } = balloonPickColors(cfg, level, hard);
  const seq = balloonBuildSeq(cfg, target, others, twins);
  const need = cfg.need;

  extraArea.innerHTML = `<div class="bl-field${balloonShowNumbers ? '' : ' hide-numbers'}" id="bl-field">${balloonSceneHTML(target, need)}</div>`;
  const field = extraArea.querySelector('#bl-field');
  balloonState = {
    field, layer: field.querySelector('#bl-layer'), cfg, target,
    speed: cfg.speed * (hard ? 1.25 : 1) * BALLOON_SPEEDS[balloonSpeedIdx].scale,
    seq, seqIdx: 0, balloons: [], need, got: 0, wrong: 0, done: false,
    time: 0, spawnIn: cfg.every, raf: null, last: performance.now(), stormTimer: null,
  };

  // Start with some balloons already in the air (the 4th is always the target color)
  const initial = Math.min(cfg.max - 1, 4);
  for (let i = 0; i < initial; i++) balloonSpawn(0.45 + i * (0.55 / initial));
  balloonRender();
  field.addEventListener('pointerdown', balloonPointer);

  // Prompt: "Pop the [red] balloons!" with the color word highlighted
  const word = lang === 'pt' ? target.ptPl : target.name;
  const hl = `<span class="prompt-highlight farm-color-word" style="background:${target.hex}">${word}</span>`;
  promptEmoji.textContent = '';
  promptText.innerHTML = `<span class="farm-prompt-emoji">🎈</span> ${t('blPop').replace('%s', hl)} <button class="farm-say" aria-label="say again">🔊</button>`;
  promptText.querySelector('.farm-say').addEventListener('click', balloonSayPrompt);
  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';
  setKeyHint(t(balloonShowNumbers ? 'blHint' : 'blHintTouch'));

  setTimeout(() => {
    if (currentGame === 'balloons' && balloonState && balloonState.field === field) balloonSayPrompt();
  }, 300);

  balloonState.raf = requestAnimationFrame(balloonTick);
}

/**
 * Touch/click on the sky. Pops the front-most balloon actually drawn under
 * the finger (only the balloon bodies are hit-testable, never the strings).
 * A near miss still counts for the closest balloon — moving targets are hard
 * for little hands. Taps on empty sky are ignored.
 * @param {PointerEvent} e
 */
function balloonPointer(e) {
  const st = balloonState;
  if (inputLocked || !st || st.done) return;
  let hit = null;
  for (const el of document.elementsFromPoint(e.clientX, e.clientY)) {
    const host = el.closest && el.closest('.balloon');
    if (host && st.layer.contains(host)) { hit = st.balloons.find(b => b.el === host); break; }
  }
  if (!hit) {
    let bestD = Infinity;
    st.balloons.forEach(b => {
      const r = b.el.querySelector('.bl-body').getBoundingClientRect();
      const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
      if (d < bestD && d < Math.max(r.width, r.height) * 0.75) { bestD = d; hit = b; }
    });
  }
  if (hit) {
    e.preventDefault();
    popBalloon(hit);
  }
}

/**
 * Keypress in Balloon Pop: a number pops the balloon wearing it, Space
 * repeats the prompt.
 * @param {string} key
 */
function handleBalloonKey(key) {
  const st = balloonState;
  if (!st || st.done) return;
  if (key === ' ') { balloonSayPrompt(); return; }
  const b = st.balloons.find(x => x.key === parseInt(key));
  if (b) popBalloon(b);
}

/** Center of a balloon's body, in field pixels. */
function balloonCenter(b) {
  const r = b.el.querySelector('.bl-body').getBoundingClientRect();
  const fr = balloonState.field.getBoundingClientRect();
  return { x: r.left + r.width / 2 - fr.left, y: r.top + r.height / 2 - fr.top, w: r.width };
}

/** Confetti shards and a big "POP!" where a balloon burst. */
function balloonBurst(at, hex) {
  const burst = document.createElement('div');
  burst.className = 'bl-burst';
  burst.style.left = at.x + 'px';
  burst.style.top = at.y + 'px';
  let html = '';
  const bits = 14;
  for (let i = 0; i < bits; i++) {
    const ang = (i / bits) * Math.PI * 2 + Math.random() * 0.3;
    const dist = at.w * (0.7 + Math.random() * 0.6);
    const c = i % 3 === 0 ? '#fff' : (i % 3 === 1 ? hex : farmShade(hex, 0.4));
    html += `<span class="bl-bit" style="background:${c};--dx:${(Math.cos(ang) * dist).toFixed(0)}px;--dy:${(Math.sin(ang) * dist).toFixed(0)}px;--rot:${Math.round(Math.random() * 540 - 270)}deg"></span>`;
  }
  html += `<span class="bl-word" style="--c:${farmShade(hex, -0.35)}">POP!</span>`;
  burst.innerHTML = html;
  balloonState.field.appendChild(burst);
  setTimeout(() => burst.remove(), 900);
}

/** A goofy goo splat (with drips) where a wrong balloon burst. */
function balloonSplat(at, hex) {
  const d = farmShade(hex, -0.25);
  let blobs = '<circle cx="60" cy="56" r="26"/>';
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + Math.random() * 0.5;
    const dist = 28 + Math.random() * 10;
    blobs += `<circle cx="${(60 + Math.cos(ang) * dist).toFixed(1)}" cy="${(56 + Math.sin(ang) * dist * 0.8).toFixed(1)}" r="${(5 + Math.random() * 6).toFixed(1)}"/>`;
  }
  const drips = [42, 58, 74].map((x, i) =>
    `<rect class="bl-drip" style="animation-delay:${i * 0.15}s" x="${x - 4}" y="66" width="8" height="${18 + i * 6}" rx="4"/>`).join('');
  const el = document.createElement('div');
  el.className = 'bl-splat';
  el.style.left = at.x + 'px';
  el.style.top = at.y + 'px';
  el.innerHTML = `<svg viewBox="0 0 120 120" aria-hidden="true"><g fill="${hex}" stroke="${d}" stroke-width="2">${blobs}${drips}</g>
      <ellipse cx="50" cy="46" rx="7" ry="4" fill="#fff" opacity="0.5" transform="rotate(-25 50 46)"/></svg>` +
    `<span class="bl-word bl-splat-word" style="--c:${d}">SPLAT!</span>`;
  balloonState.field.appendChild(el);
  setTimeout(() => el.remove(), 2300);
}

/** The grumpy cloud drifts over to x (field pixels) and rains for a moment. */
function balloonStorm(x) {
  const st = balloonState;
  const storm = st.field.querySelector('#bl-storm');
  if (!storm) return;
  const fw = st.field.clientWidth || 1;
  storm.style.left = Math.min(85, Math.max(15, x / fw * 100)) + '%';
  storm.classList.add('show');
  clearTimeout(st.stormTimer);
  st.stormTimer = setTimeout(() => storm.classList.remove('show'), 2200);
}

/** The wind blows the last collected balloon off the tally sign. */
function balloonLoseOne() {
  const st = balloonState;
  const slots = st.field.querySelectorAll('.bl-slot');
  const slot = slots[st.got - 1];
  st.got--;
  if (!slot) return;
  slot.classList.remove('got');
  const r = slot.getBoundingClientRect(), fr = st.field.getBoundingClientRect();
  const fly = document.createElement('div');
  fly.className = 'bl-fly';
  fly.style.left = (r.left - fr.left) + 'px';
  fly.style.top = (r.top - fr.top) + 'px';
  fly.style.width = r.width + 'px';
  fly.innerHTML = balloonMiniSVG(st.target.hex);
  st.field.appendChild(fly);
  setTimeout(() => fly.remove(), 1600);
}

/**
 * Pops a balloon.
 * Right color: confetti burst, a rising note, the number is counted aloud
 * and a tally slot fills — fill them all to earn a star.
 * Wrong color: goo splat, sad trombone, grumpy rain cloud, and one collected
 * balloon blows away.
 * @param {{spec: object, el: HTMLElement, key: number}} b
 */
function popBalloon(b) {
  const st = balloonState;
  if (inputLocked || !st || st.done || !st.balloons.includes(b)) return;
  const keycap = b.el.querySelector('.keycap');
  if (keycap) keycap.classList.add('pressed-anim');
  const at = balloonCenter(b);
  st.balloons = st.balloons.filter(x => x !== b);
  b.el.remove();

  if (b.spec.color === st.target) {
    Audio_.pop();
    balloonBurst(at, b.spec.color.hex);
    Audio_.melody([[BALLOON_POP_NOTES[Math.min(st.got, BALLOON_POP_NOTES.length - 1)], 1]], 0.16);
    const slot = st.field.querySelectorAll('.bl-slot')[st.got];
    if (slot) slot.classList.add('got');
    st.got++;

    if (st.got >= st.need) {
      st.done = true;
      inputLocked = true;
      const field = st.field;
      showCelebration();
      setTimeout(() => Audio_.correct(), 150);
      earnStar();
      const enc = t('encouragements');
      setTimeout(() => Audio_.speak(enc[Math.floor(Math.random() * enc.length)]), 450);
      setTimeout(() => {
        Audio_.celebration();
        if (stars < MAX_STARS) {
          setTimeout(() => {
            if (currentGame !== 'balloons' || !balloonState || balloonState.field !== field) return;
            inputLocked = false;
            nextRound();
          }, 1300);
        }
      }, 900);
    } else {
      Audio_.speak(t('blCount')[st.got - 1] || String(st.got));
    }
  } else {
    st.wrong++;
    Audio_.pop(420, 0.7);
    balloonSplat(at, b.spec.color.hex);
    setTimeout(() => Audio_.melody(BALLOON_SAD_TUNE, 0.2), 150);
    balloonStorm(at.x);
    const lost = st.got > 0;
    if (lost) balloonLoseOne();
    resetStreak();
    const field = st.field;
    const oops = t('blOops').replace('%s', balloonColorWord(b.spec.color));
    setTimeout(() => {
      if (balloonState && balloonState.field === field && !balloonState.done) {
        Audio_.speak(`${oops} ${lost ? t('blFlewAway') : balloonPromptSpeech()}`);
      }
    }, 1300);
  }
}

// ============================================
// Puzzle Pals — jigsaw picture puzzles (key J)
// ============================================
//
// One puzzle is the whole game. A cartoon scene is cut into jigsaw pieces
// (real tabs and notches); one empty spot sparkles at a time and the tray
// offers up to 4 of the remaining pieces. Tap the piece (or press its
// number) that fits the sparkly spot and it flies into place. Stars fill as
// the picture grows, and the last piece brings the scene to life before the
// grand finale.
//
// Every piece is the same scene SVG drawn through a different viewBox and
// clipped to its jigsaw outline, so no image slicing is needed. Scene,
// cut, tab directions, hole order and every tray offer are generated up
// front inside puzzleRound(), so a seed fully reconstructs the puzzle.

/** Scene canvas size (user units). Every scene is drawn in 400×300. */
const PZ_W = 400;
const PZ_H = 300;

/**
 * Per-level grid and how visible the faint picture guide on the board is
 * (0 = outlines only).
 * @type {Array<{cols: number, rows: number, guide: number}>}
 */
const PZ_LEVELS = [
  { cols: 2, rows: 1, guide: 0.4 },
  { cols: 2, rows: 2, guide: 0.38 },
  { cols: 3, rows: 2, guide: 0.32 },
  { cols: 3, rows: 3, guide: 0.18 },
  { cols: 4, rows: 3, guide: 0 },
];

/** Jigsaw knob outline as [along, out] pairs in units of the piece size: start, then 4 cubic segments. */
const PZ_KNOB = [
  [0.35, 0], [0.39, 0], [0.41, 0.04], [0.38, 0.09],
  [0.33, 0.17], [0.37, 0.27], [0.5, 0.27],
  [0.63, 0.27], [0.67, 0.17], [0.62, 0.09],
  [0.59, 0.04], [0.61, 0], [0.65, 0],
];

/** @type {object|null} Live puzzle state (null when not playing). */
let pzState = null;

/** Rounds to one decimal for compact SVG markup. */
function pzN(n) { return +n.toFixed(1); }

/** Picks a random element. */
function pzAny(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

// ── Scene drawing helpers ──────────────────────────────────────────

/** Places a standalone `<svg viewBox=…>` string into a scene box, optionally mirrored. */
function pzEmbed(svg, x, y, w, h, flip = false) {
  const inner = svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" `);
  return flip ? `<g transform="translate(${2 * x + w} 0) scale(-1 1)">${inner}</g>` : inner;
}

/** One of Old MacDonald's cartoon animals, tinted. */
function pzAnimal(name, hex, x, y, w, flip = false) {
  const kind = FARM_ANIMALS.find(a => a.name === name);
  return pzEmbed(kind.draw(hex, farmShade(hex, -0.28), farmShade(hex, 0.5)), x, y, w, w * 100 / 120, flip);
}

/** A random farm color hex. */
function pzColor() { return pzAny(FARM_COLORS).hex; }

/** A cute face (eyes, smile, cheeks) centered at x,y. */
function pzFace(x, y, s = 1) {
  return farmEye(x - 8 * s, y - 3 * s, 0.8 * s) + farmEye(x + 8 * s, y - 3 * s, 0.8 * s) +
    `<path d="M${pzN(x - 7 * s)} ${pzN(y + 7 * s)} Q${x} ${pzN(y + 14 * s)} ${pzN(x + 7 * s)} ${pzN(y + 7 * s)}" fill="none" stroke="${FARM_OL}" stroke-width="${pzN(2 * s)}" stroke-linecap="round"/>` +
    `<circle cx="${pzN(x - 14 * s)}" cy="${pzN(y + 6 * s)}" r="${pzN(3.5 * s)}" fill="#ff8fa3" opacity="0.6"/>` +
    `<circle cx="${pzN(x + 14 * s)}" cy="${pzN(y + 6 * s)}" r="${pzN(3.5 * s)}" fill="#ff8fa3" opacity="0.6"/>`;
}

/** A puffy cloud whose left bump is centered at x,y. */
function pzCloud(x, y, s = 1, fill = '#fff') {
  return `<g class="pz-drift" fill="${fill}"><circle cx="${x}" cy="${y}" r="${pzN(14 * s)}"/>` +
    `<circle cx="${pzN(x + 16 * s)}" cy="${pzN(y - 9 * s)}" r="${pzN(18 * s)}"/>` +
    `<circle cx="${pzN(x + 34 * s)}" cy="${y}" r="${pzN(14 * s)}"/>` +
    `<rect x="${x}" y="${pzN(y - 2 * s)}" width="${pzN(34 * s)}" height="${pzN(16 * s)}" rx="${pzN(8 * s)}"/></g>`;
}

/** A smiling sun with spinning rays. */
function pzSun(x, y, r) {
  let rays = '';
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5, c = Math.cos(a), s = Math.sin(a);
    rays += `<line x1="${pzN(x + c * r * 1.25)}" y1="${pzN(y + s * r * 1.25)}" x2="${pzN(x + c * r * 1.6)}" y2="${pzN(y + s * r * 1.6)}"/>`;
  }
  return `<g class="pz-spin" stroke="#f5a623" stroke-width="5" stroke-linecap="round">${rays}</g>` +
    `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd93b" stroke="#f5a623" stroke-width="3"/>${pzFace(x, y, r / 26)}`;
}

/** Points for a 5-pointed star polygon. */
function pzStarPts(cx, cy, r) {
  const p = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
    p.push(`${pzN(cx + Math.cos(a) * rr)},${pzN(cy + Math.sin(a) * rr)}`);
  }
  return p.join(' ');
}

/** n twinkling stars scattered in a box. */
function pzTwinkles(n, x0, y0, x1, y1, color, rmin = 2.5, rmax = 6) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + Math.random() * (x1 - x0), y = y0 + Math.random() * (y1 - y0);
    const r = rmin + Math.random() * (rmax - rmin);
    s += `<polygon class="pz-twinkle" style="animation-delay:-${(Math.random() * 2).toFixed(2)}s" points="${pzStarPts(x, y, r)}" fill="${color}"/>`;
  }
  return s;
}

/** A little swaying flower whose head is at x,y. */
function pzFlower(x, y, c, s = 1) {
  let petals = '';
  for (let i = 0; i < 5; i++) {
    const a = i * 2 * Math.PI / 5;
    petals += `<circle cx="${pzN(x + Math.cos(a) * 6 * s)}" cy="${pzN(y + Math.sin(a) * 6 * s)}" r="${pzN(5 * s)}" fill="${c}"/>`;
  }
  return `<g class="pz-sway"><line x1="${x}" y1="${y}" x2="${x}" y2="${pzN(y + 26 * s)}" stroke="#2d8a3e" stroke-width="${pzN(3 * s)}"/>` +
    `${petals}<circle cx="${x}" cy="${y}" r="${pzN(4 * s)}" fill="#ffd93b"/></g>`;
}

/** A row of random flowers along the bottom edge. */
function pzFlowerRow(xs, y) {
  const cols = ['#ff6b9d', '#feca57', '#a29bfe', '#ff7f50', '#fff'];
  return xs.map(x => pzFlower(x, y + Math.random() * 8, pzAny(cols), 0.9)).join('');
}

/** A simple bird "m" shape. */
function pzBird(x, y, s = 1) {
  return `<path class="pz-bob" d="M${x} ${y} q${7 * s} ${-7 * s} ${14 * s} 0 q${7 * s} ${-7 * s} ${14 * s} 0" fill="none" stroke="${FARM_OL}" stroke-width="2.5" stroke-linecap="round"/>`;
}

// ── Scenes (each returns markup for a 400×300 canvas) ──────────────

function pzFarmScene() {
  const S = FARM_S;
  let s = '<rect width="400" height="300" fill="#8fd3ff"/>';
  s += pzSun(56, 52, 24) + pzCloud(150, 42) + pzCloud(300, 30, 0.75);
  s += pzBird(212, 82) + pzBird(110, 110, 0.7);
  s += '<path d="M0 185 Q90 140 190 175 Q300 210 400 160 L400 300 L0 300 Z" fill="#8bd47e"/>';
  s += `<g ${S}><rect x="368" y="96" width="28" height="114" fill="#b2bec3"/><path d="M368 96 Q382 70 396 96 Z" fill="#636e72"/></g>`;
  s += `<g ${S}><rect x="258" y="118" width="104" height="92" fill="#d63031"/>
    <polygon points="248,122 310,72 372,122" fill="#a4161a"/>
    <rect x="296" y="88" width="28" height="22" fill="#fff8e7"/>
    <rect x="288" y="158" width="44" height="52" fill="#fff8e7"/>
    <path d="M288 158 L332 210 M332 158 L288 210" fill="none"/></g>`;
  s += '<path d="M0 222 Q120 198 240 220 Q330 236 400 212 L400 300 L0 300 Z" fill="#62bb57"/>';
  let fence = `<rect x="0" y="204" width="240" height="6" fill="#fff"/><rect x="0" y="218" width="240" height="6" fill="#fff"/>`;
  for (let x = 6; x < 236; x += 30) fence += `<rect x="${x}" y="194" width="9" height="38" rx="3" fill="#fff"/>`;
  s += `<g stroke="${FARM_OL}" stroke-width="1.5">${fence}</g>`;
  s += pzAnimal('cow', pzColor(), 28, 176, 140);
  s += pzAnimal('chicken', pzColor(), 186, 220, 70, true);
  s += pzAnimal('pig', pzColor(), 300, 216, 92);
  s += pzFlowerRow([14, 176, 272], 262);
  return s;
}

function pzSpaceScene() {
  const S = FARM_S;
  let s = '<rect width="400" height="300" fill="#1e1b4b"/>';
  s += pzTwinkles(28, 0, 0, 400, 300, '#fff6a8');
  s += '<path d="M68 52 L124 28" stroke="#fff" stroke-opacity="0.45" stroke-width="5" stroke-linecap="round"/>';
  s += `<polygon class="pz-twinkle" points="${pzStarPts(126, 27, 9)}" fill="#fff"/>`;
  s += `<g ${S}><circle cx="52" cy="62" r="26" fill="#0984e3"/>
    <path d="M36 48 q10 -8 18 2 q6 10 -6 14 q-12 2 -12 -16 Z M58 68 q12 -4 14 6 q-4 10 -14 6 Z" fill="#2ecc71" stroke-width="1.5"/></g>`;
  s += '<circle cx="338" cy="62" r="36" fill="#f9e79f" stroke="#f1c40f" stroke-width="3"/><circle cx="356" cy="50" r="31" fill="#1e1b4b"/>';
  s += farmEye(320, 70, 0.8) + `<path d="M314 84 Q320 90 328 86" fill="none" stroke="${FARM_OL}" stroke-width="2" stroke-linecap="round"/>`;
  // Ringed planet
  s += `<g class="pz-bob"><path d="M26 226 A62 15 0 0 1 150 226" transform="rotate(-14 88 226)" fill="none" stroke="#feca57" stroke-width="7"/>
    <circle cx="88" cy="226" r="34" fill="#ff9ff3" ${S}/>
    <path d="M60 210 Q88 202 116 212 M56 240 Q88 234 120 244" fill="none" stroke="#f368e0" stroke-width="5"/>
    ${pzFace(88, 224, 0.9)}
    <path d="M26 226 A62 15 0 0 0 150 226" transform="rotate(-14 88 226)" fill="none" stroke="#feca57" stroke-width="7"/></g>`;
  // Rocket
  s += `<g class="pz-bob" style="animation-delay:-0.6s"><g transform="rotate(28 200 150)">
    <g class="pz-flicker"><path d="M182 188 Q200 252 218 188 Z" fill="#f39c12"/><path d="M190 188 Q200 228 210 188 Z" fill="#ffeaa7"/></g>
    <path d="M178 150 L150 198 L180 188 Z" fill="#e74c3c" ${S}/>
    <path d="M222 150 L250 198 L220 188 Z" fill="#e74c3c" ${S}/>
    <path d="M200 58 C226 84 232 130 224 190 L176 190 C168 130 174 84 200 58 Z" fill="#ecf0f1" ${S}/>
    <path d="M200 58 C211 69 217 79 221 92 L179 92 C183 79 189 69 200 58 Z" fill="#e74c3c" ${S}/>
    <circle cx="200" cy="128" r="19" fill="#74b9ff" stroke="#95a5a6" stroke-width="5"/>
    ${pzFace(200, 128, 0.6)}
    <path d="M182 168 L218 168" stroke="#e74c3c" stroke-width="7"/></g></g>`;
  // UFO with a little alien
  s += `<g class="pz-bob" style="animation-delay:-1.1s">
    <line x1="322" y1="196" x2="316" y2="184" stroke="${FARM_OL}" stroke-width="2"/><circle cx="316" cy="183" r="3" fill="#ff7675"/>
    <line x1="334" y1="196" x2="340" y2="184" stroke="${FARM_OL}" stroke-width="2"/><circle cx="340" cy="183" r="3" fill="#ff7675"/>
    <circle cx="328" cy="206" r="14" fill="#55efc4" ${S}/>${farmEye(323, 204, 0.6)}${farmEye(333, 204, 0.6)}
    <path d="M300 216 A28 28 0 0 1 356 216 Z" fill="#81ecec" fill-opacity="0.45" ${S}/>
    <ellipse cx="328" cy="220" rx="56" ry="15" fill="#b2bec3" ${S}/>
    ${[292, 310, 328, 346, 364].map(x => `<circle class="pz-twinkle" cx="${x}" cy="222" r="4" fill="#ffd93b"/>`).join('')}</g>`;
  return s;
}

function pzFish(x, y, sc, color, flip = false) {
  const S = FARM_S;
  const body = `<polygon points="${x - 24 * sc},${y} ${x - 44 * sc},${y - 16 * sc} ${x - 44 * sc},${y + 16 * sc}" fill="${farmShade(color, -0.15)}" ${S}/>
    <ellipse cx="${x}" cy="${y}" rx="${28 * sc}" ry="${18 * sc}" fill="${color}" ${S}/>
    <path d="M${x - 6 * sc} ${y - 16 * sc} Q${x - 2 * sc} ${y} ${x - 6 * sc} ${y + 16 * sc}" fill="none" stroke="#fff" stroke-width="${4 * sc}" opacity="0.7"/>
    ${farmEye(x + 13 * sc, y - 4 * sc, 0.8 * sc)}
    <path d="M${x + 20 * sc} ${y + 7 * sc} q${4 * sc} ${3 * sc} ${7 * sc} 0" fill="none" stroke="${FARM_OL}" stroke-width="2" stroke-linecap="round"/>`;
  return `<g class="pz-bob" style="animation-delay:-${(Math.random() * 1.5).toFixed(2)}s">${flip ? `<g transform="translate(${2 * x} 0) scale(-1 1)">${body}</g>` : body}</g>`;
}

function pzOceanScene() {
  const S = FARM_S;
  let s = '<rect width="400" height="300" fill="#5dd3f3"/>';
  s += '<path d="M0 110 Q50 100 100 110 T200 110 T300 110 T400 110 L400 300 L0 300 Z" fill="#3bb6e3"/>';
  s += '<path d="M0 200 Q50 190 100 200 T200 200 T300 200 T400 200 L400 300 L0 300 Z" fill="#2196d3"/>';
  s += '<g fill="#fff" opacity="0.13"><polygon points="60,0 100,0 40,250 0,250"/><polygon points="230,0 270,0 250,250 200,250"/></g>';
  s += '<path d="M0 255 Q100 240 200 255 Q300 268 400 250 L400 300 L0 300 Z" fill="#f6d58e"/>';
  const weed = (x, h, c) => `<path class="pz-sway" d="M${x} 300 Q${x - 12} ${300 - h * 0.25} ${x} ${300 - h * 0.5} Q${x + 12} ${300 - h * 0.75} ${x} ${300 - h}" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/>`;
  s += weed(22, 130, '#20bf6b') + weed(44, 92, '#26de81') + weed(250, 70, '#20bf6b') + weed(384, 140, '#26de81');
  // Treasure chest
  s += `<g ${S}><circle cx="78" cy="236" r="6" fill="#f1c40f"/><circle cx="118" cy="232" r="6" fill="#f1c40f"/>
    <rect x="62" y="236" width="70" height="44" rx="4" fill="#a0522d"/>
    <path d="M62 236 Q97 208 132 236 Z" fill="#cd853f"/>
    <rect x="92" y="238" width="10" height="14" fill="#f1c40f"/></g>`;
  s += pzFish(96, 68, 1, pzAny(['#ff7f50', '#ff6b9d', '#feca57']));
  s += pzFish(250, 120, 0.8, pzAny(['#feca57', '#a29bfe', '#55efc4']), true);
  s += pzFish(165, 178, 0.9, pzAny(['#ff6b9d', '#ff9f43', '#fd79a8']));
  s += pzFish(345, 58, 0.7, pzAny(['#a29bfe', '#ffeaa7', '#ff7675']), true);
  // Octopus
  let legs = '';
  for (let i = 0; i < 6; i++) {
    const x0 = 286 + i * 10, k = i - 2.5;
    legs += `<path d="M${x0} 198 q${k * 8} 25 ${k * 14} 42 q6 8 12 0" fill="none" stroke="#8854d0" stroke-width="9" stroke-linecap="round"/>`;
  }
  s += `<g class="pz-bob" style="animation-delay:-0.4s">${legs}<ellipse cx="312" cy="180" rx="34" ry="32" fill="#a55eea" ${S}/>
    <circle cx="296" cy="160" r="4" fill="#d1a6ff"/><circle cx="330" cy="158" r="5" fill="#d1a6ff"/>${pzFace(312, 186, 1)}</g>`;
  // Starfish and crab on the sand
  s += `<polygon points="${pzStarPts(200, 270, 18)}" fill="#ff9f43" ${S}/>${farmEye(195, 268, 0.5)}${farmEye(205, 268, 0.5)}`;
  s += `<g ${S}><circle cx="340" cy="270" r="7" fill="#e74c3c"/><circle cx="380" cy="270" r="7" fill="#e74c3c"/>
    <ellipse cx="360" cy="278" rx="18" ry="11" fill="#ff6b6b"/></g>${farmEye(354, 274, 0.55)}${farmEye(366, 274, 0.55)}`;
  // Bubbles
  for (let i = 0; i < 10; i++) {
    s += `<circle class="pz-rise" style="animation-delay:-${(Math.random() * 2).toFixed(2)}s" cx="${pzN(20 + Math.random() * 360)}" cy="${pzN(20 + Math.random() * 200)}" r="${pzN(3 + Math.random() * 5)}" fill="none" stroke="#fff" stroke-width="2" opacity="0.8"/>`;
  }
  return s;
}

function pzBalloonScene() {
  const S = FARM_S;
  let s = '<rect width="400" height="300" fill="#9ad9ff"/>';
  ['#ff5e57', '#ffa94d', '#ffd43b', '#69db7c', '#4dabf7', '#9775fa'].forEach((c, i) => {
    const r = 150 - i * 10;
    s += `<path d="M${200 - r} 260 A${r} ${r} 0 0 1 ${200 + r} 260" fill="none" stroke="${c}" stroke-width="10"/>`;
  });
  s += pzCloud(150, 40, 0.8) + pzCloud(8, 128, 0.7);
  for (let i = 0; i < 14; i++) {
    s += `<circle class="pz-twinkle" cx="${pzN(Math.random() * 400)}" cy="${pzN(Math.random() * 200)}" r="3" fill="${pzColor()}"/>`;
  }
  // Hot-air balloon with a puppy in the basket
  s += `<g class="pz-bob"><g ${S}>
    <ellipse cx="85" cy="78" rx="46" ry="52" fill="#ff6b6b"/>
    <ellipse cx="85" cy="78" rx="26" ry="52" fill="#feca57"/>
    <ellipse cx="85" cy="78" rx="9" ry="52" fill="#48dbfb"/>
    <polygon points="64,126 106,126 99,138 71,138" fill="#ff9f43"/></g>
    <path d="M71 138 L74 150 M99 138 L96 150" stroke="${FARM_OL}" stroke-width="2"/>
    ${pzAnimal('dog', pzColor(), 62, 124, 44)}
    <rect x="68" y="148" width="34" height="22" rx="3" fill="#cd853f" ${S}/>
    <path d="M68 156 L102 156" stroke="${FARM_OL}" stroke-width="1.5"/></g>`;
  // A bunch of balloons held by a pig
  const spots = [[250, 30], [292, 16], [334, 32], [268, 78], [314, 72]];
  let strings = '', bunch = '';
  spots.forEach(([x, y]) => {
    strings += `<line x1="${x + 22}" y1="${y + 56}" x2="324" y2="226" stroke="#fff" stroke-width="1.6"/>`;
    bunch += pzEmbed(balloonSVG(pzColor()), x, y, 44, 81);
  });
  s += '<path d="M0 250 Q100 225 200 245 Q300 262 400 238 L400 300 L0 300 Z" fill="#8bd47e"/>';
  s += '<path d="M0 275 Q120 260 240 275 Q330 285 400 270 L400 300 L0 300 Z" fill="#62bb57"/>';
  s += `<g class="pz-bob" style="animation-delay:-0.8s">${strings}${bunch}</g>`;
  s += pzAnimal('pig', '#ff9ff3', 278, 206, 100);
  s += pzFlowerRow([20, 150, 220], 266);
  return s;
}

function pzCastleScene() {
  const S = FARM_S;
  let s = '<rect width="400" height="300" fill="#d6c8ff"/>';
  s += pzTwinkles(8, 240, 10, 390, 100, '#fff');
  s += pzCloud(250, 40, 0.8) + pzCloud(14, 58, 0.7);
  s += '<path d="M0 210 Q100 180 200 205 Q300 225 400 190 L400 300 L0 300 Z" fill="#b8e994"/>';
  s += '<path d="M0 245 Q140 228 260 246 Q340 258 400 242 L400 300 L0 300 Z" fill="#78e08f"/>';
  const flag = (x, y) => `<line x1="${x}" y1="${y}" x2="${x}" y2="${y - 22}" stroke="${FARM_OL}" stroke-width="2.5"/>` +
    `<path class="pz-wave" d="M${x} ${y - 22} L${x + 22} ${y - 16} L${x} ${y - 10} Z" fill="#ffd32a" ${S}/>`;
  s += '<polygon points="122,235 158,235 178,300 102,300" fill="#f6e58d"/>';
  let cren = '';
  [92, 114, 136, 158, 176].forEach(x => { cren += `<rect x="${x}" y="128" width="14" height="14" fill="#fdcbe5"/>`; });
  s += `<g ${S}>${cren}
    <rect x="50" y="110" width="40" height="125" fill="#fab1d3"/><polygon points="44,112 70,62 96,112" fill="#8e44ad"/>
    <rect x="190" y="110" width="40" height="125" fill="#fab1d3"/><polygon points="184,112 210,62 236,112" fill="#8e44ad"/>
    <rect x="90" y="140" width="100" height="95" fill="#fdcbe5"/>
    <rect x="120" y="70" width="40" height="72" fill="#fab1d3"/><polygon points="114,72 140,24 166,72" fill="#8e44ad"/>
    <path d="M122 235 L122 204 A18 18 0 0 1 158 204 L158 235 Z" fill="#6d4c41"/>
    <path d="M64 158 L64 146 A6 6 0 0 1 76 146 L76 158 Z" fill="#ffeaa7"/>
    <path d="M204 158 L204 146 A6 6 0 0 1 216 146 L216 158 Z" fill="#ffeaa7"/>
    <path d="M134 108 L134 96 A6 6 0 0 1 146 96 L146 108 Z" fill="#ffeaa7"/>
    <path d="M140 186 C132 176 120 184 140 198 C160 184 148 176 140 186 Z" fill="#ff6b81"/></g>`;
  s += flag(70, 62) + flag(210, 62) + flag(140, 24);
  // Friendly dragon
  const dc = pzAny(['#2ecc71', '#48dbfb', '#ff9f43', '#a29bfe']);
  const dd = farmShade(dc, -0.25), dl = farmShade(dc, 0.55);
  s += `<path d="M368 240 Q404 250 398 280 Q394 296 370 292" fill="none" stroke="${FARM_OL}" stroke-width="18" stroke-linecap="round"/>
    <path d="M368 240 Q404 250 398 280 Q394 296 370 292" fill="none" stroke="${dc}" stroke-width="12" stroke-linecap="round"/>
    <polygon points="372,282 356,292 372,302" fill="#ffd32a" ${S}/>`;
  s += `<g class="pz-flap"><path d="M352 198 Q396 146 390 198 Q380 188 372 202 Z" fill="${dl}" ${S}/></g>`;
  s += `<g ${S}><polygon points="340,188 350,170 356,192" fill="#ffd32a"/><polygon points="356,196 370,182 372,206" fill="#ffd32a"/>
    <ellipse cx="330" cy="226" rx="48" ry="42" fill="${dc}"/>
    <ellipse cx="318" cy="234" rx="27" ry="30" fill="${dl}"/>
    <ellipse cx="300" cy="268" rx="17" ry="9" fill="${dd}"/><ellipse cx="350" cy="270" rx="17" ry="9" fill="${dd}"/>
    <polygon points="286,142 296,116 304,142" fill="#ffd32a"/><polygon points="306,140 320,120 318,148" fill="#ffd32a"/>
    <circle cx="298" cy="166" r="30" fill="${dc}"/>
    <ellipse cx="274" cy="178" rx="20" ry="14" fill="${dl}"/></g>
    <path d="M304 222 L332 222 M302 236 L334 236 M306 250 L330 250" stroke="${dd}" stroke-width="2"/>
    <circle cx="266" cy="174" r="2.5" fill="${FARM_OL}"/><circle cx="276" cy="172" r="2.5" fill="${FARM_OL}"/>
    ${farmEye(292, 158)}${farmEye(308, 156)}
    <path d="M266 186 Q276 192 286 186" fill="none" stroke="${FARM_OL}" stroke-width="2" stroke-linecap="round"/>
    <circle cx="314" cy="174" r="4" fill="#ff8fa3" opacity="0.6"/>`;
  s += `<g class="pz-rise"><path d="M246 150 C240 142 230 148 246 160 C262 148 252 142 246 150 Z" fill="#ff6b81"/>
    <circle cx="238" cy="172" r="6" fill="#dfe6e9"/><circle cx="226" cy="164" r="4" fill="#dfe6e9"/></g>`;
  return s;
}

function pzCandyScene() {
  const S = FARM_S;
  const sprinkle = (x0, y0, x1, y1, n) => {
    let out = '';
    for (let i = 0; i < n; i++) {
      const x = x0 + Math.random() * (x1 - x0), y = y0 + Math.random() * (y1 - y0);
      out += `<rect x="${pzN(x)}" y="${pzN(y)}" width="7" height="2.6" rx="1.3" fill="${pzColor()}" transform="rotate(${Math.floor(Math.random() * 180)} ${pzN(x)} ${pzN(y)})"/>`;
    }
    return out;
  };
  let s = '<rect width="400" height="300" fill="#ffe3f1"/>';
  s += `<g class="pz-spin"><circle cx="60" cy="46" r="26" fill="#f5c27a" ${S}/><circle cx="60" cy="46" r="21" fill="#ff7eb6"/>
    ${sprinkle(42, 30, 78, 62, 8)}<circle cx="60" cy="46" r="8" fill="#ffe3f1" ${S}/></g>`;
  s += pzCloud(240, 34, 0.8, '#ffc6e0') + pzCloud(120, 70, 0.6, '#ffd6ea');
  const lolly = (x, y, r, c) => `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 95}" stroke="${FARM_OL}" stroke-width="8" stroke-linecap="round"/>` +
    `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 95}" stroke="#fff" stroke-width="5" stroke-linecap="round"/>` +
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${S}/>` +
    `<g class="pz-spin"><path d="M${x} ${y} m-${r * 0.2} 0 a${r * 0.2} ${r * 0.2} 0 1 1 ${r * 0.4} 0 a${r * 0.4} ${r * 0.4} 0 1 1 -${r * 0.8} 0 a${r * 0.6} ${r * 0.6} 0 1 1 ${r * 1.2} 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>`;
  s += '<path d="M0 215 Q100 195 200 212 Q300 228 400 205 L400 300 L0 300 Z" fill="#b8f2c8"/>';
  s += lolly(42, 118, 30, '#ff6b6b') + lolly(358, 100, 30, '#74b9ff');
  // Ice-cream mountain
  s += `<path d="M118 222 Q116 112 200 106 Q284 112 282 222 Z" fill="#ff9ff3" ${S}/>
    <path d="M118 200 Q130 214 142 200 Q154 220 166 202 Q178 216 190 200 Q204 222 216 202 Q228 216 240 200 Q252 220 264 202 Q274 214 282 200" fill="none" stroke="#f368e0" stroke-width="4"/>
    <circle cx="200" cy="100" r="38" fill="#a8e6cf" ${S}/>
    ${sprinkle(136, 120, 264, 190, 18)}${sprinkle(172, 76, 228, 120, 7)}
    <path d="M200 52 Q204 40 214 36" fill="none" stroke="${FARM_OL}" stroke-width="2.5"/>
    <circle cx="200" cy="58" r="10" fill="#e74c3c" ${S}/>
    ${pzFace(200, 166, 1.2)}`;
  // Cupcake house
  s += `<g ${S}><polygon points="306,204 388,204 376,256 318,256" fill="#74b9ff"/>
    <path d="M298 206 Q300 170 347 165 Q394 170 396 206 Q384 214 372 206 Q360 214 347 206 Q334 214 322 206 Q310 214 298 206 Z" fill="#fff0f6"/>
    <circle cx="347" cy="160" r="8" fill="#e74c3c"/>
    <rect x="338" y="224" width="18" height="32" rx="9" fill="#e17055"/>
    <circle cx="322" cy="220" r="6" fill="#ffeaa7"/></g>
    <path d="M326 210 L330 256 M368 210 L364 256" stroke="#0984e3" stroke-width="2"/>`;
  // Chocolate river with gumdrops and a candy cane
  s += '<path d="M0 262 Q100 246 200 262 Q300 278 400 258 L400 300 L0 300 Z" fill="#8d5524"/>';
  s += '<path d="M30 276 q10 -5 20 0 M150 270 q10 -5 20 0 M280 284 q10 -5 20 0" fill="none" stroke="#c68642" stroke-width="3" stroke-linecap="round"/>';
  [[14, '#ff6b81'], [52, '#feca57'], [90, '#1dd1a1']].forEach(([x, c]) => {
    s += `<path d="M${x} 248 Q${x} 226 ${x + 12} 226 Q${x + 24} 226 ${x + 24} 248 Z" fill="${c}" ${S}/>`;
  });
  s += `<path d="M250 254 L250 206 Q250 190 263 190 Q276 190 276 203" fill="none" stroke="${FARM_OL}" stroke-width="11" stroke-linecap="round"/>
    <path d="M250 254 L250 206 Q250 190 263 190 Q276 190 276 203" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
    <path d="M250 254 L250 206 Q250 190 263 190 Q276 190 276 203" fill="none" stroke="#e74c3c" stroke-width="7" stroke-dasharray="6 6"/>`;
  return s;
}

function pzDinoScene() {
  const S = FARM_S;
  const dc = pzAny(['#6ab04c', '#48dbfb', '#ff9ff3', '#feca57']);
  const dl = farmShade(dc, 0.45), dd = farmShade(dc, -0.2);
  let s = '<rect width="400" height="300" fill="#ffd59a"/>';
  s += pzSun(64, 52, 22);
  s += `<g class="pz-bob"><path d="M150 54 Q166 36 182 52 Q198 36 214 54 Q198 50 182 62 Q166 50 150 54 Z" fill="#a55eea" ${S}/>
    <circle cx="182" cy="56" r="6" fill="#a55eea" ${S}/></g>`;
  s += `<g class="pz-rise"><circle cx="336" cy="92" r="14" fill="#bdc3c7"/><circle cx="352" cy="66" r="18" fill="#bdc3c7"/><circle cx="374" cy="38" r="22" fill="#d5dadd"/></g>`;
  s += `<g ${S}><polygon points="250,232 318,108 352,108 400,196 400,232" fill="#8e5b3a"/>
    <path d="M318 108 Q335 98 352 108 L347 132 Q338 140 330 128 L324 140 Z" fill="#ff6b35"/></g>`;
  s += '<path d="M0 225 Q120 205 240 222 Q330 236 400 220 L400 300 L0 300 Z" fill="#a3cb38"/>';
  s += '<path d="M150 300 Q190 262 260 256 Q330 252 400 270 L400 300 Z" fill="#c8a165"/>';
  // Palm tree
  s += `<path d="M40 262 Q28 182 56 122" fill="none" stroke="${FARM_OL}" stroke-width="15" stroke-linecap="round"/>
    <path d="M40 262 Q28 182 56 122" fill="none" stroke="#a0522d" stroke-width="10" stroke-linecap="round"/>
    <g class="pz-sway" ${S} fill="#27ae60">
      <path d="M56 122 Q22 98 2 124 Q28 110 56 122 Z"/><path d="M56 122 Q92 94 116 118 Q88 108 56 122 Z"/>
      <path d="M56 122 Q40 84 16 80 Q44 96 56 122 Z"/><path d="M56 122 Q74 82 104 78 Q76 96 56 122 Z"/>
      <circle cx="52" cy="128" r="6" fill="#8d5524"/><circle cx="62" cy="130" r="6" fill="#8d5524"/></g>`;
  // Long-neck dinosaur
  s += `<g ${S}><rect x="172" y="240" width="18" height="42" rx="6" fill="${dd}"/><rect x="242" y="240" width="18" height="42" rx="6" fill="${dd}"/>
    <path d="M152 232 Q100 244 82 278 Q118 256 158 256 Z" fill="${dc}"/>
    <rect x="160" y="242" width="18" height="44" rx="6" fill="${dc}"/><rect x="228" y="242" width="18" height="44" rx="6" fill="${dc}"/>
    <ellipse cx="205" cy="230" rx="60" ry="38" fill="${dc}"/>
    <path d="M236 214 Q262 150 268 108 L292 112 Q286 162 262 228 Z" fill="${dc}"/></g>
    <g class="pz-bob"><ellipse cx="284" cy="104" rx="25" ry="17" fill="${dc}" ${S}/>
    ${farmEye(288, 98, 0.9)}<circle cx="304" cy="100" r="2" fill="${FARM_OL}"/>
    <path d="M286 112 Q296 118 306 110" fill="none" stroke="${FARM_OL}" stroke-width="2" stroke-linecap="round"/></g>
    <circle cx="186" cy="216" r="8" fill="${dl}"/><circle cx="214" cy="206" r="6" fill="${dl}"/><circle cx="226" cy="230" r="7" fill="${dl}"/>`;
  // Egg with a crack
  s += `<ellipse cx="346" cy="262" rx="20" ry="26" fill="#fff7e0" ${S}/><circle cx="340" cy="252" r="4" fill="#a3cb38"/><circle cx="354" cy="270" r="5" fill="#a3cb38"/>
    <path d="M328 258 L336 252 L342 260 L350 252 L356 260 L364 254" fill="none" stroke="${FARM_OL}" stroke-width="2"/>`;
  s += pzFlowerRow([118, 288, 392], 268);
  return s;
}

function pzTrainScene() {
  const S = FARM_S;
  let s = '<rect width="400" height="300" fill="#bfe9ff"/>';
  s += pzSun(40, 40, 20) + pzCloud(190, 36, 0.8);
  s += `<polygon points="60,212 150,80 240,212" fill="#95afc0"/><polygon points="150,80 128,112 140,104 150,116 160,104 172,112" fill="#fff"/>
    <polygon points="180,212 272,96 364,212" fill="#778ca3"/><polygon points="272,96 249,126 262,118 272,130 282,118 295,126" fill="#fff"/>`;
  s += '<rect x="0" y="228" width="400" height="72" fill="#78e08f"/>';
  for (let x = 2; x < 400; x += 24) s += `<rect x="${x}" y="256" width="12" height="16" rx="2" fill="#8d6e63"/>`;
  s += '<rect x="0" y="262" width="400" height="6" fill="#7f8c8d"/>';
  const wheel = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2d3436" ${S}/><circle cx="${x}" cy="${y}" r="${r * 0.35}" fill="#b2bec3"/>`;
  const wagon = (x, c) => `<rect x="${x}" y="198" width="110" height="46" rx="6" fill="${c}" ${S}/>` +
    `<rect x="${x + 8}" y="206" width="94" height="8" rx="3" fill="${farmShade(c, 0.4)}"/>` + wheel(x + 24, 250, 13) + wheel(x + 86, 250, 13);
  s += pzAnimal('sheep', pzColor(), 28, 150, 92);
  s += wagon(18, '#feca57');
  s += pzAnimal('duck', pzColor(), 162, 146, 82);
  s += wagon(140, '#1dd1a1');
  s += `<path d="M128 232 L140 232 M250 232 L262 232" stroke="${FARM_OL}" stroke-width="5"/>`;
  s += `<g class="pz-rise"><circle cx="348" cy="118" r="10" fill="#ecf0f1"/><circle cx="362" cy="94" r="14" fill="#ecf0f1"/><circle cx="380" cy="64" r="18" fill="#fff"/></g>`;
  s += `<g ${S}><rect x="262" y="150" width="56" height="94" rx="4" fill="#e74c3c"/>
    <rect x="256" y="140" width="68" height="14" rx="3" fill="#2d3436"/>
    <rect x="276" y="164" width="28" height="26" rx="4" fill="#dff9fb"/>
    <rect x="316" y="180" width="68" height="64" rx="10" fill="#0984e3"/>
    <rect x="340" y="142" width="16" height="40" fill="#2d3436"/><rect x="334" y="134" width="28" height="10" rx="3" fill="#2d3436"/>
    <circle cx="380" cy="196" r="7" fill="#ffeaa7"/>
    <polygon points="384,232 398,256 384,256" fill="#636e72"/></g>`;
  s += pzEmbed(FARM_ANIMALS.find(a => a.name === 'cat').draw('#ff9f43', farmShade('#ff9f43', -0.28), farmShade('#ff9f43', 0.5)), 274, 160, 36, 30, true);
  s += wheel(290, 246, 16) + wheel(336, 250, 12) + wheel(366, 250, 12);
  s += pzFlowerRow([30, 120, 210, 300, 380], 278);
  return s;
}

function pzSnowScene() {
  const S = FARM_S;
  let s = '<rect width="400" height="300" fill="#2c3e7a"/>';
  s += pzTwinkles(14, 0, 0, 400, 130, '#fff6a8');
  s += `<circle cx="330" cy="54" r="26" fill="#fdfdf0" stroke="#dfe6e9" stroke-width="3"/><circle cx="340" cy="44" r="4" fill="#dfe6e9"/><circle cx="322" cy="66" r="5" fill="#dfe6e9"/>`;
  s += `<path d="M318 52 q4 3 8 0 M334 52 q4 3 8 0" fill="none" stroke="${FARM_OL}" stroke-width="2" stroke-linecap="round"/>`;
  s += '<path d="M0 200 Q100 170 200 195 Q300 220 400 185 L400 300 L0 300 Z" fill="#dfe9f5"/>';
  const pine = (x, y, k) => `<g ${S}><rect x="${x - 6 * k}" y="${y + 50 * k}" width="${12 * k}" height="${18 * k}" fill="#8d6e63"/>` +
    [0, 1, 2].map(i => `<polygon points="${x - (38 - i * 8) * k},${y + (54 - i * 22) * k} ${x},${y + (10 - i * 22) * k} ${x + (38 - i * 8) * k},${y + (54 - i * 22) * k}" fill="#2d8a5f"/>`).join('') +
    `<polygon points="${x - 9 * k},${y - 26 * k} ${x},${y - 34 * k} ${x + 9 * k},${y - 26 * k}" fill="#fff"/></g>`;
  s += pine(40, 170, 1.1) + pine(96, 196, 0.8) + pine(386, 150, 0.9);
  // Cozy house
  s += `<g class="pz-rise"><circle cx="346" cy="116" r="7" fill="#b2bec3"/><circle cx="354" cy="98" r="10" fill="#b2bec3"/></g>`;
  s += `<g ${S}><rect x="338" y="128" width="14" height="30" fill="#6d4c41"/>
    <rect x="268" y="170" width="92" height="72" fill="#e17055"/>
    <polygon points="258,172 314,128 370,172" fill="#6d4c41"/>
    <path d="M258 172 L314 128 L370 172 Q352 168 340 176 Q326 166 314 174 Q300 166 288 176 Q274 166 258 172 Z" fill="#fff"/>
    <rect x="282" y="190" width="28" height="24" fill="#ffeaa7"/>
    <rect x="322" y="202" width="24" height="40" rx="3" fill="#8d6e63"/></g>
    <path d="M296 190 L296 214 M282 202 L310 202" stroke="${FARM_OL}" stroke-width="2"/>`;
  s += '<path d="M0 246 Q140 226 260 246 Q340 258 400 240 L400 300 L0 300 Z" fill="#fff"/>';
  // Snowman
  s += `<path d="M146 182 L112 160 M120 165 L110 154 M218 182 L250 160 M242 165 L254 156" fill="none" stroke="#6d4c41" stroke-width="4" stroke-linecap="round"/>
    <g class="pz-bob"><g ${S}><circle cx="180" cy="242" r="36" fill="#fff"/><circle cx="180" cy="188" r="27" fill="#fff"/><circle cx="180" cy="146" r="21" fill="#fff"/>
    <rect x="164" y="112" width="32" height="24" rx="3" fill="#2d3436"/><rect x="156" y="132" width="48" height="7" rx="3" fill="#2d3436"/>
    <path d="M158 164 Q180 172 202 164 L202 172 Q180 180 158 172 Z M190 170 L198 196 L188 196 Z" fill="#e74c3c"/>
    <polygon points="180,146 202,151 180,154" fill="#e67e22"/></g>
    <rect x="164" y="126" width="32" height="5" fill="#e74c3c"/>
    <circle cx="173" cy="141" r="3" fill="#2d3436"/><circle cx="187" cy="141" r="3" fill="#2d3436"/>
    ${[168, 174, 180, 186, 192].map((x, i) => `<circle cx="${x}" cy="${159 + Math.abs(i - 2) * -1.5}" r="1.8" fill="#2d3436"/>`).join('')}
    <circle cx="180" cy="184" r="3.5" fill="#2d3436"/><circle cx="180" cy="198" r="3.5" fill="#2d3436"/><circle cx="180" cy="230" r="3.5" fill="#2d3436"/></g>`;
  for (let i = 0; i < 32; i++) {
    s += `<circle class="pz-fall" style="animation-delay:-${(Math.random() * 2.5).toFixed(2)}s" cx="${pzN(Math.random() * 400)}" cy="${pzN(Math.random() * 290)}" r="${pzN(1.5 + Math.random() * 2.2)}" fill="#fff" opacity="0.9"/>`;
  }
  return s;
}

function pzGardenScene() {
  const S = FARM_S;
  let s = '<rect width="400" height="300" fill="#c7ecee"/>';
  s += pzSun(352, 46, 20) + pzCloud(200, 30, 0.75) + pzCloud(130, 76, 0.55);
  s += '<path d="M0 200 Q100 182 200 198 Q300 214 400 192 L400 300 L0 300 Z" fill="#7bed9f"/>';
  s += '<path d="M0 252 Q120 236 240 252 Q330 262 400 246 L400 300 L0 300 Z" fill="#2ed573"/>';
  // Sunflower
  let petals = '';
  for (let i = 0; i < 12; i++) petals += `<ellipse cx="70" cy="70" rx="9" ry="20" transform="rotate(${i * 30} 70 92)" fill="#ffd32a" ${S}/>`;
  s += `<path d="M70 92 Q64 200 80 300" fill="none" stroke="#2d8a3e" stroke-width="8"/>
    <path d="M70 190 Q40 170 34 188 Q48 200 70 190 Z M72 230 Q104 210 110 228 Q96 242 72 230 Z" fill="#27ae60" ${S}/>
    <g class="pz-sway">${petals}<circle cx="70" cy="92" r="21" fill="#8d5524" ${S}/>${pzFace(70, 92, 0.8)}</g>`;
  // Tulips
  const tulip = (x, y, c) => `<g class="pz-sway"><line x1="${x}" y1="${y}" x2="${x}" y2="${y + 60}" stroke="#2d8a3e" stroke-width="4"/>` +
    `<path d="M${x - 12} ${y - 14} L${x - 6} ${y - 4} L${x} ${y - 16} L${x + 6} ${y - 4} L${x + 12} ${y - 14} Q${x + 14} ${y + 8} ${x} ${y + 8} Q${x - 14} ${y + 8} ${x - 12} ${y - 14} Z" fill="${c}" ${S}/></g>`;
  s += tulip(150, 196, '#ff6b81') + tulip(180, 210, '#a29bfe') + tulip(286, 200, '#feca57');
  // Bee with a loopy flight trail
  s += `<path d="M120 140 Q140 100 170 120 Q196 138 206 96" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="5 6"/>
    <g class="pz-bob"><ellipse cx="226" cy="76" rx="11" ry="15" fill="#fff" fill-opacity="0.8" ${S} transform="rotate(-20 226 76)"/>
    <ellipse cx="240" cy="74" rx="10" ry="14" fill="#fff" fill-opacity="0.8" ${S} transform="rotate(20 240 74)"/>
    <ellipse cx="232" cy="96" rx="24" ry="16" fill="#ffd32a" ${S}/>
    <path d="M224 82 Q228 96 224 110 M236 81 Q240 96 236 111" fill="none" stroke="#2d3436" stroke-width="5"/>
    <polygon points="208,96 200,99 208,102" fill="#2d3436"/>${farmEye(246, 92, 0.7)}
    <path d="M248 82 Q252 70 258 68 M244 81 Q244 70 248 66" fill="none" stroke="#2d3436" stroke-width="2"/></g>`;
  // Butterfly
  s += `<g class="pz-bob" style="animation-delay:-0.7s"><g class="pz-flap" ${S}><ellipse cx="300" cy="126" rx="16" ry="20" fill="#fd79a8" transform="rotate(-25 300 126)"/>
    <ellipse cx="300" cy="150" rx="11" ry="13" fill="#a29bfe" transform="rotate(25 300 150)"/></g>
    <g ${S}><ellipse cx="334" cy="126" rx="16" ry="20" fill="#fd79a8" transform="rotate(25 334 126)"/>
    <ellipse cx="334" cy="150" rx="11" ry="13" fill="#a29bfe" transform="rotate(-25 334 150)"/>
    <ellipse cx="317" cy="138" rx="5" ry="20" fill="#2d3436"/></g></g>`;
  // Mushroom, snail, ladybug
  s += `<g ${S}><rect x="340" y="226" width="22" height="34" rx="8" fill="#fff8e7"/>
    <path d="M318 232 Q322 196 351 194 Q380 196 384 232 Z" fill="#e74c3c"/></g>
    <circle cx="336" cy="216" r="5" fill="#fff"/><circle cx="356" cy="206" r="4" fill="#fff"/><circle cx="370" cy="222" r="5" fill="#fff"/>`;
  s += `<g ${S}><path d="M214 278 L270 278 Q276 268 266 266 L262 252 L258 266 L250 266 Q240 280 214 278 Z" fill="#badc58"/>
    <circle cx="236" cy="256" r="18" fill="#e1b12c"/></g>
    <path d="M236 256 m-4 0 a4 4 0 1 1 8 0 a8 8 0 1 1 -16 0 a12 12 0 1 1 24 0" fill="none" stroke="${FARM_OL}" stroke-width="2"/>
    <circle cx="262" cy="251" r="2.5" fill="${FARM_OL}"/>`;
  s += `<g ${S}><ellipse cx="128" cy="272" rx="34" ry="13" fill="#20bf6b" transform="rotate(-8 128 272)"/>
    <circle cx="146" cy="262" r="6" fill="#2d3436"/>
    <path d="M114 266 A16 16 0 0 1 144 266 Z" fill="#e74c3c"/></g>
    <circle cx="122" cy="260" r="2.5" fill="#2d3436"/><circle cx="134" cy="258" r="2.5" fill="#2d3436"/><line x1="129" y1="252" x2="129" y2="266" stroke="#2d3436" stroke-width="1.5"/>`;
  s += pzFlowerRow([18, 196, 300], 270);
  return s;
}

/**
 * Puzzle pictures. `say`/`ptSay` are spoken when the puzzle is finished
 * (the scene's name stays a surprise until then).
 */
const PZ_SCENES = [
  { id: 'farm', name: 'the happy farm', pt: 'a fazenda feliz', emoji: '🚜', draw: pzFarmScene,
    say: 'You made a happy farm! Moo!', ptSay: 'Você montou uma fazenda feliz! Muuu!' },
  { id: 'space', name: 'the rocket in space', pt: 'o foguete no espaço', emoji: '🚀', draw: pzSpaceScene,
    say: 'You made a rocket in space! Whoosh!', ptSay: 'Você montou um foguete no espaço! Vuuum!' },
  { id: 'ocean', name: 'under the sea', pt: 'o fundo do mar', emoji: '🐠', draw: pzOceanScene,
    say: 'You made the bottom of the sea! Blub blub!', ptSay: 'Você montou o fundo do mar! Blub blub!' },
  { id: 'balloons', name: 'the balloon party', pt: 'a festa dos balões', emoji: '🎈', draw: pzBalloonScene,
    say: 'You made a balloon party! Pop pop!', ptSay: 'Você montou uma festa de balões! Pop pop!' },
  { id: 'castle', name: 'the dragon castle', pt: 'o castelo do dragão', emoji: '🏰', draw: pzCastleScene,
    say: 'You made a castle with a friendly dragon! Roar!', ptSay: 'Você montou um castelo com um dragão amigo! Roar!' },
  { id: 'candy', name: 'candy land', pt: 'a terra dos doces', emoji: '🍭', draw: pzCandyScene,
    say: 'You made candy land! Yum yum!', ptSay: 'Você montou a terra dos doces! Hummm!' },
  { id: 'dino', name: 'dinosaur land', pt: 'a terra dos dinossauros', emoji: '🦕', draw: pzDinoScene,
    say: 'You made dinosaur land! Stomp stomp!', ptSay: 'Você montou a terra dos dinossauros! Pum pum!' },
  { id: 'train', name: 'the animal train', pt: 'o trem dos animais', emoji: '🚂', draw: pzTrainScene,
    say: 'You made the animal train! Choo choo!', ptSay: 'Você montou o trem dos animais! Piuí!' },
  { id: 'snow', name: 'the snowy night', pt: 'a noite de neve', emoji: '⛄', draw: pzSnowScene,
    say: 'You made a snowy night! Brrr!', ptSay: 'Você montou uma noite de neve! Brrr!' },
  { id: 'garden', name: 'the bug garden', pt: 'o jardim dos bichinhos', emoji: '🌻', draw: pzGardenScene,
    say: 'You made a bug garden! Buzz buzz!', ptSay: 'Você montou um jardim de bichinhos! Bzzz!' },
];

// ── Jigsaw geometry ────────────────────────────────────────────────

/**
 * Random tab directions for every interior edge. h[r][c] is the edge on
 * top of cell (r,c) (+1 bulges down, -1 up); v[r][c] is the edge on its
 * left (+1 bulges right, -1 left).
 */
function pzTabs(cols, rows) {
  const flip = () => (Math.random() < 0.5 ? -1 : 1);
  const h = [], v = [];
  for (let r = 0; r <= rows; r++) {
    h.push([]); v.push([]);
    for (let c = 0; c <= cols; c++) { h[r].push(flip()); v[r].push(flip()); }
  }
  return { h, v };
}

/**
 * Path commands for one edge from A to B. (px, py) is the absolute
 * direction the knob bulges (0,0 = straight border edge). The knob is
 * symmetric, so both pieces sharing an edge trace the identical curve.
 */
function pzEdge(ax, ay, bx, by, px, py, s) {
  if (!px && !py) return ` L${pzN(bx)} ${pzN(by)}`;
  const len = Math.hypot(bx - ax, by - ay), dx = (bx - ax) / len, dy = (by - ay) / len;
  const mx = (ax + bx) / 2, my = (ay + by) / 2;
  const pt = ([k, w]) => {
    const u = (k - 0.5) * s, o = w * s;
    return `${pzN(mx + dx * u + px * o)} ${pzN(my + dy * u + py * o)}`;
  };
  let d = ` L${pt(PZ_KNOB[0])}`;
  for (let i = 1; i < PZ_KNOB.length; i += 3) d += ` C${pt(PZ_KNOB[i])} ${pt(PZ_KNOB[i + 1])} ${pt(PZ_KNOB[i + 2])}`;
  return d + ` L${pzN(bx)} ${pzN(by)}`;
}

/** Closed jigsaw outline for cell (r, c), traced clockwise. */
function pzPiecePath(r, c, g) {
  const x = c * g.cw, y = r * g.ch, X = x + g.cw, Y = y + g.ch;
  let d = `M${pzN(x)} ${pzN(y)}`;
  d += pzEdge(x, y, X, y, 0, r > 0 ? g.tabs.h[r][c] : 0, g.s);
  d += pzEdge(X, y, X, Y, c < g.cols - 1 ? g.tabs.v[r][c + 1] : 0, 0, g.s);
  d += pzEdge(X, Y, x, Y, 0, r < g.rows - 1 ? g.tabs.h[r + 1][c] : 0, g.s);
  d += pzEdge(x, Y, x, y, c > 0 ? g.tabs.v[r][c] : 0, 0, g.s);
  return d + ' Z';
}

/**
 * The "sparkly spot": a glowing halo, a pulsing yellow fill, pink marching
 * dashes around the jigsaw outline, and twinkling stars in the middle, so
 * the empty spot to fill stands out from every other slot on the board.
 */
function pzHoleHTML(st, i) {
  const p = st.pieces[i];
  const cx = p.x + st.cw / 2, cy = p.y + st.ch / 2, r = Math.min(st.cw, st.ch) * 0.13;
  const star = (x, y, rr, delay) =>
    `<polygon class="pz-hole-anim pz-hole-star" style="animation-delay:${delay}s" points="${pzStarPts(x, y, rr)}"/>`;
  return `<path class="pz-hole-anim pz-hole-glow" d="${p.d}"/>` +
    `<path class="pz-hole-anim pz-hole-fill" d="${p.d}"/>` +
    `<path class="pz-hole-anim pz-hole-dash" d="${p.d}"/>` +
    star(cx, cy, r, 0) + star(cx - r * 1.6, cy - r * 1.1, r * 0.55, -0.35) + star(cx + r * 1.5, cy + r * 1.0, r * 0.65, -0.7);
}

/** Standalone SVG for one piece (used in the tray and while flying). */
function pzPieceSVG(st, i, prefix) {
  const p = st.pieces[i], m = st.margin;
  const vw = st.cw + 2 * m, vh = st.ch + 2 * m;
  return `<svg class="pz-piece-svg pz-still" viewBox="${pzN(p.x - m)} ${pzN(p.y - m)} ${pzN(vw)} ${pzN(vh)}" style="aspect-ratio:${pzN(vw)} / ${pzN(vh)}" aria-hidden="true">` +
    `<defs><clipPath id="${prefix}${i}"><path d="${p.d}"/></clipPath></defs>` +
    `<path d="${p.d}" fill="#fff8e7"/><g clip-path="url(#${prefix}${i})">${st.scene}</g>` +
    `<path class="pz-piece-edge" d="${p.d}"/></svg>`;
}

// ── Game flow ──────────────────────────────────────────────────────

/** Speaks the "which piece fits?" question. */
function pzSayPrompt() {
  if (pzState && !pzState.done) Audio_.speak(t('pzPrompt'));
}

/** Writes the prompt line (also used to re-label on a language switch). */
function pzRenderPrompt() {
  const st = pzState;
  promptEmoji.textContent = '';
  if (st.done) {
    promptText.innerHTML = `<span class="farm-prompt-emoji">${st.def.emoji}</span> ${lang === 'pt' ? st.def.ptSay : st.def.say}`;
    return;
  }
  promptText.innerHTML = `<span class="farm-prompt-emoji">🧩</span> ${t('pzPrompt')} <button class="farm-say" aria-label="say again">🔊</button>`;
  promptText.querySelector('.farm-say').addEventListener('click', pzSayPrompt);
  setKeyHint(t('pzHint').replace('%d', st.steps[st.step].length));
}

/** Re-labels the puzzle after a language switch without restarting it. */
function pzRelabel() {
  if (!pzState) return;
  pzRenderPrompt();
  pzSayPrompt();
}

/** Stops the puzzle (called from goHome). */
function pzEndSession() {
  pzState = null;
  document.querySelectorAll('.pz-fly').forEach(el => el.remove());
}

/**
 * Builds a whole puzzle: picks and draws the scene, cuts it into jigsaw
 * pieces, and precomputes the hole order and every tray offer. Runs
 * synchronously inside nextRound()'s seeded window, so replays rebuild
 * the identical puzzle.
 */
function puzzleRound() {
  pzEndSession();
  const level = getLevel('puzzle');
  const cfg = PZ_LEVELS[level] || PZ_LEVELS[0];
  const def = pzAny(PZ_SCENES);
  const scene = def.draw();
  const { cols, rows } = cfg;
  const cw = PZ_W / cols, ch = PZ_H / rows, s = Math.min(cw, ch);
  const geom = { cols, rows, cw, ch, s, tabs: pzTabs(cols, rows) };
  const pieces = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) pieces.push({ r, c, x: c * cw, y: r * ch, d: pzPiecePath(r, c, geom) });
  }
  const order = shuffle(pieces.map((_, i) => i));
  // Each step offers the right piece plus other still-loose pieces (max 4)
  const steps = order.map((target, k) => {
    const loose = order.slice(k);
    return pickN(loose, Math.min(4, loose.length), target);
  });

  const st = pzState = {
    level, cfg, def, scene, cols, rows, cw, ch, margin: s * 0.3,
    pieces, order, steps, step: 0, done: false,
  };

  let defs = '', slots = '';
  pieces.forEach((p, i) => {
    defs += `<clipPath id="pzb-${i}"><path d="${p.d}"/></clipPath>`;
    slots += `<path class="pz-slot" d="${p.d}"/>`;
  });
  extraArea.innerHTML = `<div class="pz-frame" id="pz-frame"><svg class="pz-board pz-still" viewBox="0 0 ${PZ_W} ${PZ_H}" aria-hidden="true">
    <defs>${defs}</defs>
    <rect width="${PZ_W}" height="${PZ_H}" fill="#fff8e7"/>
    ${cfg.guide ? `<g opacity="${cfg.guide}">${scene}</g>` : ''}
    <g>${slots}</g><g class="pz-placed"></g>
    <g class="pz-hole">${pzHoleHTML(st, order[0])}</g></svg></div>`;
  st.frame = extraArea.querySelector('#pz-frame');
  st.board = st.frame.querySelector('.pz-board');

  choicesEl.className = 'choices pz-tray';
  pzRenderTray();
  pzRenderPrompt();

  setTimeout(() => { if (pzState === st) Audio_.speak(t('pzStart')); }, 300);
}

/** Fills the tray with the current step's pieces and wires keys 1-4. */
function pzRenderTray() {
  const st = pzState;
  const opts = st.steps[st.step];
  choicesEl.innerHTML = '';
  activeKeyMap = {};
  opts.forEach((pi, idx) => {
    const btn = document.createElement('button');
    btn.className = 'choice-btn pz-piece-btn';
    btn.innerHTML = `<span class="pz-piece-wrap">${pzPieceSVG(st, pi, 'pzt-')}</span>` +
      `<span class="choice-keycap">${keycapHTML(String(idx + 1))}</span>`;
    btn.addEventListener('click', () => pzPick(idx));
    choicesEl.appendChild(btn);
    activeKeyMap[String(idx + 1)] = idx;
  });
  correctKey = String(opts.indexOf(st.order[st.step]) + 1);
}

/**
 * Handles a tray pick (tap or number key).
 * @param {number} idx - Index into the current tray
 */
function pzPick(idx) {
  const st = pzState;
  if (!st || st.done || inputLocked) return;
  const pi = st.steps[st.step][idx];
  const btn = choicesEl.querySelectorAll('.pz-piece-btn')[idx];
  if (pi === undefined || !btn) return;

  if (pi === st.order[st.step]) {
    inputLocked = true;
    pzFly(btn, pi, () => { if (pzState === st) pzPlace(pi); });
  } else {
    btn.classList.add('wrong');
    Audio_.wrong();
    resetStreak();
    const oops = t('pzOops');
    setTimeout(() => { if (pzState === st) Audio_.speak(oops[Math.floor(Math.random() * oops.length)]); }, 300);
    btn.style.pointerEvents = 'none';
    setTimeout(() => {
      btn.classList.remove('wrong');
      btn.style.pointerEvents = '';
    }, 800);
  }
}

/**
 * Screen mapping for an SVG drawn with preserveAspectRatio "meet":
 * returns the scale and the top-left offset of its viewBox on screen.
 */
function pzScreenMap(svgEl, vbw, vbh) {
  const r = svgEl.getBoundingClientRect();
  const k = Math.min(r.width / vbw, r.height / vbh);
  return { k, left: r.left + (r.width - vbw * k) / 2, top: r.top + (r.height - vbh * k) / 2, rect: r };
}

/** Animates a tray piece flying into its spot on the board, then calls done. */
function pzFly(btn, pi, done) {
  const st = pzState;
  const svg = btn.querySelector('svg');
  const p = st.pieces[pi], m = st.margin;
  const vw = st.cw + 2 * m, vh = st.ch + 2 * m;
  const from = pzScreenMap(svg, vw, vh);
  const to = pzScreenMap(st.board, PZ_W, PZ_H);
  const fr = from.rect;

  const clone = document.createElement('div');
  clone.className = 'pz-fly';
  clone.innerHTML = svg.outerHTML.replace(/pzt-/g, 'pzf-');
  Object.assign(clone.style, { left: fr.left + 'px', top: fr.top + 'px', width: fr.width + 'px', height: fr.height + 'px' });
  document.body.appendChild(clone);
  svg.style.visibility = 'hidden';
  btn.classList.add('correct');

  const dx = to.left + (p.x + st.cw / 2) * to.k - (fr.left + fr.width / 2);
  const dy = to.top + (p.y + st.ch / 2) * to.k - (fr.top + fr.height / 2);
  const sc = to.k / from.k;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    clone.style.transform = `translate(${dx}px, ${dy}px) scale(${sc})`;
  }));
  setTimeout(() => { clone.remove(); done(); }, 470);
}

/** Drops a piece into the board, updates stars, and moves to the next hole. */
function pzPlace(pi) {
  const st = pzState;
  const p = st.pieces[pi];
  st.board.querySelector('.pz-placed').insertAdjacentHTML('beforeend',
    `<g clip-path="url(#pzb-${pi})">${st.scene}</g><path class="pz-seam" d="${p.d}"/><path class="pz-flash" d="${p.d}"/>`);
  st.step++;

  const total = st.order.length;
  const finished = st.step >= total;
  if (!finished) {
    // Game state and the next tray first, so the tray is always unlocked
    // even if a sound call fails on some device.
    stars = Math.floor(st.step * MAX_STARS / total);
    renderStars();
    streak++;
    updateStreak();
    st.board.querySelector('.pz-hole').innerHTML = pzHoleHTML(st, st.order[st.step]);
    pzRenderTray();
    pzRenderPrompt();
    inputLocked = false;
  }

  try {
    Audio_.pop(2600, 0.25);
    Audio_.correct();
    if (!finished) {
      const yay = t('pzYay');
      Audio_.speak(yay[Math.floor(Math.random() * yay.length)]);
    }
  } catch (_) { /* sound is a bonus — never let it block the game */ }

  if (finished) pzComplete();
}

/** The last piece is in: the picture comes alive, then the grand finale. */
function pzComplete() {
  const st = pzState;
  st.done = true;
  inputLocked = true;
  activeKeyMap = {};
  correctKey = null;
  st.board.innerHTML = `<rect width="${PZ_W}" height="${PZ_H}" fill="#fff8e7"/><g>${st.scene}</g>`;
  st.board.classList.remove('pz-still');
  st.frame.classList.add('pz-alive');
  choicesEl.innerHTML = '';
  pzRenderPrompt();
  setKeyHint(`${st.def.emoji} ${lang === 'pt' ? st.def.pt : st.def.name}`);
  showCelebration();
  setTimeout(() => {
    if (pzState !== st) return;
    Audio_.celebration();
    Audio_.speak(lang === 'pt' ? st.def.ptSay : st.def.say);
  }, 350);
  // One finished puzzle is the whole game: fill the last star → grand finale
  setTimeout(() => {
    if (pzState !== st || currentGame !== 'puzzle') return;
    stars = MAX_STARS - 1;
    earnStar();
  }, 2800);
}

// ============================================
// Trace It — Apple Pencil / finger tracing (key A)
// ============================================
//
// A figure (a line, shape, number, or letter) is drawn as a soft "road" on a
// chalkboard, one road per stroke, in handwriting stroke order. The child
// traces each stroke from its green start dot (a little buddy waits there)
// to the treat at its end; the road fills with color behind the pencil.
//
// Input is Pointer Events, so Apple Pencil, finger and mouse all work.
// Apple Pencil gets extras: pressure-sensitive ink, coalesced (240 Hz)
// samples for smooth lines, a hover ring on hover-capable iPads, and palm
// rejection — once the Pencil has been used, finger/palm contacts on the
// board are ignored for a while, and the Pencil always wins over a touch.
//
// Progress along a stroke only advances near its current frontier (a short
// look-ahead window), so strokes must be traced from the start, in order,
// in the right direction — but wobbles inside the road are forgiven. A lot
// of ink far off the road in one pen-down is an "oops" (one resetStreak()
// per figure). One traced figure = one star.

/** Stroke sets per level: tolerance (road half-width) in board units (board = 100×100). */
const TR_LEVELS = [
  { pool: 'lines', tol: 10 },
  { pool: 'shapes', tol: 9 },
  { pool: 'digits', tol: 8 },
  { pool: 'upper', tol: 8 },
  { pool: 'lower', tol: 7 },
];

/** Buddies that ride along the stroke, and the treat waiting at its end. */
const TR_BUDDIES = [
  ['🐝', '🌻'], ['🐭', '🧀'], ['🐰', '🥕'], ['🐶', '🦴'], ['🐵', '🍌'],
  ['🐞', '🍃'], ['🐢', '🍓'], ['🐿️', '🌰'], ['🐛', '🍎'], ['🐼', '🎋'],
];

/** Bright chalk/crayon ink colors. */
const TR_INKS = ['#ff6b6b', '#ffa94d', '#ffd43b', '#69db7c', '#4dabf7', '#b197fc', '#f783ac', '#3bc9db'];

/** A rising pentatonic "tracing song": one note per few units of progress. */
const TR_NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];

/** Look-ahead (board units) when searching for progress past the frontier. */
const TR_LOOKAHEAD = 12;

/** Off-road ink (board units) in one pen-down that counts as an "oops". */
const TR_OOPS_LEN = 28;

/** Touches on the board are ignored for this long after the Pencil was last seen (palm rejection). */
const TR_PALM_MS = 8000;

/** Builds a one-stroke 5-point star (pentagram) path. */
function trStarPath() {
  const v = [];
  for (let k = 0; k < 5; k++) {
    const a = (-90 + k * 72) * Math.PI / 180;
    v.push([50 + 38 * Math.cos(a), 54 + 38 * Math.sin(a)]);
  }
  return 'M ' + [0, 2, 4, 1, 3, 0].map(i => `${v[i][0].toFixed(1)} ${v[i][1].toFixed(1)}`).join(' L ');
}

/** Builds a snail-shell spiral path, from the middle outward. */
function trSpiralPath() {
  const pts = [];
  const turns = 1.75, n = 120;
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    const a = (-90 - f * turns * 360) * Math.PI / 180;
    const r = 5 + f * 32;
    pts.push(`${(50 + r * Math.cos(a)).toFixed(1)} ${(52 + r * Math.sin(a)).toFixed(1)}`);
  }
  return 'M ' + pts.join(' L ');
}

/**
 * Every traceable figure. Strokes use a tiny path language in 100×100 board
 * units: `M x y` move, `L x y` line, `Q cx cy x y` curve, `D x y` a dot to
 * tap, and `E cx cy rx ry a0 a1` an elliptical arc from angle a0 to a1
 * (degrees; 0 = right, 90 = down, so decreasing angles run counterclockwise
 * on screen). Stroke order and direction follow common preschool
 * handwriting practice (circles start at the top and go counterclockwise).
 * Letter/number names come from `sym`; lines and shapes carry their own.
 */
const TR_FIGURES = {
  lines: [
    { id: 'down', icon: '⬇️', name: 'a line going down', pt: 'uma linha para baixo', label: '|', strokes: ['M 50 14 L 50 86'] },
    { id: 'across', icon: '➡️', name: 'a line going across', pt: 'uma linha deitada', label: '—', strokes: ['M 14 50 L 86 50'] },
    { id: 'slant', icon: '↙️', name: 'a slanty line', pt: 'uma linha inclinada', label: '/', strokes: ['M 72 16 L 28 84'] },
    { id: 'slant2', icon: '↘️', name: 'a slanty line', pt: 'uma linha inclinada', label: '\\', strokes: ['M 28 16 L 72 84'] },
    { id: 'cross', icon: '➕', name: 'a cross', pt: 'uma cruz', label: '+', strokes: ['M 50 16 L 50 84', 'M 16 50 L 84 50'] },
    { id: 'ex', icon: '✖️', name: 'an X', pt: 'um X', label: '×', strokes: ['M 24 20 L 76 80', 'M 76 20 L 24 80'] },
    { id: 'ring', icon: '⭕', name: 'a circle', pt: 'um círculo', label: '○', strokes: ['E 50 50 32 32 -90 -450'] },
    { id: 'wave', icon: '🌊', name: 'a wave', pt: 'uma onda', label: '〰', strokes: ['M 10 50 Q 20 26 30 50 Q 40 74 50 50 Q 60 26 70 50 Q 80 74 90 50'] },
    { id: 'zigzag', icon: '⚡', name: 'a zigzag', pt: 'um zigue-zague', label: 'ᐱᐱ', strokes: ['M 10 66 L 26 34 L 42 66 L 58 34 L 74 66 L 90 34'] },
    { id: 'rainbow', icon: '🌈', name: 'a rainbow', pt: 'um arco-íris', label: '◠', strokes: ['E 50 76 36 46 180 360'] },
    { id: 'hills', icon: '⛰️', name: 'bumpy hills', pt: 'morrinhos', label: '⌒⌒', strokes: ['E 23.3 66 13.3 26 180 360 E 50 66 13.3 26 180 360 E 76.7 66 13.3 26 180 360'] },
    { id: 'spiral', icon: '🐌', name: 'a snail shell', pt: 'um caracol', label: '@', strokes: [trSpiralPath()] },
  ],
  shapes: [
    { id: 'circle', icon: '⭕', name: 'a circle', pt: 'um círculo', label: '○', strokes: ['E 50 50 34 34 -90 -450'] },
    { id: 'oval', icon: '🥚', name: 'an oval', pt: 'um oval', label: '⬯', strokes: ['E 50 50 24 37 -90 -450'] },
    { id: 'square', icon: '🟥', name: 'a square', pt: 'um quadrado', label: '□', strokes: ['M 22 22 L 22 78 L 78 78 L 78 22 L 22 22'] },
    { id: 'rect', icon: '🟦', name: 'a rectangle', pt: 'um retângulo', label: '▭', strokes: ['M 12 30 L 12 70 L 88 70 L 88 30 L 12 30'] },
    { id: 'triangle', icon: '🔺', name: 'a triangle', pt: 'um triângulo', label: '△', strokes: ['M 50 14 L 16 80 L 84 80 L 50 14'] },
    { id: 'diamond', icon: '🔷', name: 'a diamond', pt: 'um losango', label: '◇', strokes: ['M 50 10 L 24 50 L 50 90 L 76 50 L 50 10'] },
    { id: 'heart', icon: '❤️', name: 'a heart', pt: 'um coração', label: '♡', strokes: ['E 33 34 17 17 0 -205 L 50 84 E 67 34 17 17 25 -180'] },
    { id: 'star', icon: '⭐', name: 'a star', pt: 'uma estrela', label: '☆', strokes: [trStarPath()] },
    { id: 'house', icon: '🏠', name: 'a house', pt: 'uma casinha', label: '⌂', strokes: ['M 20 46 L 50 16 L 80 46 L 80 84 L 20 84 L 20 46'] },
  ],
  digits: [
    { sym: '0', strokes: ['E 50 50 22 35 -90 -450'] },
    { sym: '1', strokes: ['M 36 26 L 52 15 L 52 85'] },
    { sym: '2', strokes: ['E 50 35 20 20 -160 30 L 28 85 L 74 85'] },
    { sym: '3', strokes: ['E 50 32 19 17 -160 90 E 50 67 21 18 -90 160'] },
    { sym: '4', strokes: ['M 60 15 L 24 62 L 78 62', 'M 60 15 L 60 85'] },
    { sym: '5', strokes: ['M 33 15 L 32 46 E 49 62 21 22 -140 150', 'M 33 15 L 70 15'] },
    { sym: '6', strokes: ['M 66 17 Q 34 26 29 64 E 50 64 21 21 180 -180'] },
    { sym: '7', strokes: ['M 28 15 L 72 15 L 42 85'] },
    { sym: '8', strokes: ['E 50 32 17 17 -30 -270 E 50 67 20 18 -90 270 E 50 32 17 17 90 -30'] },
    { sym: '9', strokes: ['E 50 34 20 19 0 -360 L 70 85'] },
  ],
  upper: [
    { sym: 'A', strokes: ['M 50 15 L 28 85', 'M 50 15 L 72 85', 'M 36 60 L 64 60'] },
    { sym: 'B', strokes: ['M 30 15 L 30 85', 'M 30 15 L 50 15 E 50 32.5 18 17.5 -90 90 L 30 50 L 52 50 E 52 67.5 20 17.5 -90 90 L 30 85'] },
    { sym: 'C', strokes: ['E 50 50 25 35 -40 -320'] },
    { sym: 'D', strokes: ['M 30 15 L 30 85', 'M 30 15 L 40 15 E 40 50 32 35 -90 90 L 30 85'] },
    { sym: 'E', strokes: ['M 30 15 L 30 85', 'M 30 15 L 70 15', 'M 30 50 L 62 50', 'M 30 85 L 70 85'] },
    { sym: 'F', strokes: ['M 30 15 L 30 85', 'M 30 15 L 70 15', 'M 30 50 L 62 50'] },
    { sym: 'G', strokes: ['E 50 50 25 35 -40 -360 L 52 50'] },
    { sym: 'H', strokes: ['M 28 15 L 28 85', 'M 72 15 L 72 85', 'M 28 50 L 72 50'] },
    { sym: 'I', strokes: ['M 50 15 L 50 85', 'M 34 15 L 66 15', 'M 34 85 L 66 85'] },
    { sym: 'J', strokes: ['M 62 15 L 62 66 E 46 66 16 19 0 165', 'M 44 15 L 78 15'] },
    { sym: 'K', strokes: ['M 30 15 L 30 85', 'M 70 15 L 31 53', 'M 31 53 L 72 85'] },
    { sym: 'L', strokes: ['M 32 15 L 32 85 L 70 85'] },
    { sym: 'M', strokes: ['M 24 15 L 24 85', 'M 24 15 L 50 62 L 76 15 L 76 85'] },
    { sym: 'N', strokes: ['M 28 15 L 28 85', 'M 28 15 L 72 85 L 72 15'] },
    { sym: 'O', strokes: ['E 50 50 25 35 -90 -450'] },
    { sym: 'P', strokes: ['M 30 15 L 30 85', 'M 30 15 L 50 15 E 50 33 19 18 -90 90 L 30 51'] },
    { sym: 'Q', strokes: ['E 50 50 25 35 -90 -450', 'M 56 66 L 76 90'] },
    { sym: 'R', strokes: ['M 30 15 L 30 85', 'M 30 15 L 50 15 E 50 33 19 18 -90 90 L 30 51', 'M 47 51 L 72 85'] },
    { sym: 'S', strokes: ['E 50 32.5 21 17.5 -25 -270 E 50 67.5 22 17.5 -90 155'] },
    { sym: 'T', strokes: ['M 24 15 L 76 15', 'M 50 15 L 50 85'] },
    { sym: 'U', strokes: ['M 28 15 L 28 62 E 50 62 22 23 180 0 L 72 15'] },
    { sym: 'V', strokes: ['M 24 15 L 50 85 L 76 15'] },
    { sym: 'W', strokes: ['M 16 15 L 32 85 L 50 38 L 68 85 L 84 15'] },
    { sym: 'X', strokes: ['M 28 15 L 72 85', 'M 72 15 L 28 85'] },
    { sym: 'Y', strokes: ['M 28 15 L 50 50', 'M 72 15 L 50 50 L 50 85'] },
    { sym: 'Z', strokes: ['M 28 15 L 72 15 L 28 85 L 72 85'] },
  ],
  lower: [
    { sym: 'a', strokes: ['E 50 57 15 15 -40 -400', 'M 65 42 L 65 72'] },
    { sym: 'b', strokes: ['M 35 12 L 35 72', 'E 50 57 15 15 180 540'] },
    { sym: 'c', strokes: ['E 50 57 15 15 -40 -320'] },
    { sym: 'd', strokes: ['E 50 57 15 15 -40 -400', 'M 65 12 L 65 72'] },
    { sym: 'e', strokes: ['M 36 57 L 65 57 E 50 57 15 15 0 -320'] },
    { sym: 'f', strokes: ['E 56 24 10 12 -30 -180 L 46 72', 'M 34 42 L 60 42'] },
    { sym: 'g', strokes: ['E 50 57 15 15 -40 -400', 'M 65 42 L 65 82 E 53 82 12 10 0 160'] },
    { sym: 'h', strokes: ['M 35 12 L 35 72', 'M 35 56 E 50 56 15 14 180 360 L 65 72'] },
    { sym: 'i', strokes: ['M 50 42 L 50 72', 'D 50 28'] },
    { sym: 'j', strokes: ['M 56 42 L 56 82 E 46 82 10 10 0 160', 'D 56 28'] },
    { sym: 'k', strokes: ['M 35 12 L 35 72', 'M 63 42 L 36 58 L 65 72'] },
    { sym: 'l', strokes: ['M 50 12 L 50 72'] },
    { sym: 'm', strokes: ['M 28 42 L 28 72', 'M 28 54 E 39 54 11 12 180 360 L 50 72', 'M 50 54 E 61 54 11 12 180 360 L 72 72'] },
    { sym: 'n', strokes: ['M 35 42 L 35 72', 'M 35 55 E 50 55 15 13 180 360 L 65 72'] },
    { sym: 'o', strokes: ['E 50 57 15 15 -90 -450'] },
    { sym: 'p', strokes: ['M 35 42 L 35 92', 'E 50 57 15 15 180 540'] },
    { sym: 'q', strokes: ['E 50 57 15 15 -40 -400', 'M 65 42 L 65 92'] },
    { sym: 'r', strokes: ['M 38 42 L 38 72', 'M 38 56 E 52 56 14 14 180 315'] },
    { sym: 's', strokes: ['E 50 49.5 12 7.5 -20 -270 E 50 64.5 13 7.5 -90 155'] },
    { sym: 't', strokes: ['M 48 20 L 48 66 E 56 66 8 6 180 10', 'M 36 42 L 62 42'] },
    { sym: 'u', strokes: ['M 35 42 L 35 60 E 50 60 15 12 180 0 L 65 42', 'M 65 42 L 65 72'] },
    { sym: 'v', strokes: ['M 33 42 L 50 72 L 67 42'] },
    { sym: 'w', strokes: ['M 24 42 L 36 72 L 50 50 L 64 72 L 76 42'] },
    { sym: 'x', strokes: ['M 35 42 L 65 72', 'M 65 42 L 35 72'] },
    { sym: 'y', strokes: ['M 34 42 L 50 72', 'M 66 42 L 40 92'] },
    { sym: 'z', strokes: ['M 35 42 L 65 42 L 35 72 L 65 72'] },
  ],
};

/** Handwriting guide lines per pool: [y, style] (solid / dashed / faint). */
const TR_GUIDES = {
  digits: [[15, 'solid'], [50, 'dash'], [85, 'solid']],
  upper: [[15, 'solid'], [50, 'dash'], [85, 'solid']],
  lower: [[12, 'faint'], [42, 'dash'], [72, 'solid'], [92, 'faint']],
};

/**
 * State of the figure being traced.
 * @type {{fig: object, pool: string, strokes: Array<{pts: number[][], len: number, dot: boolean}>, guides: Array<[number, string]>,
 *   si: number, prog: number, tol: number, ink: string, buddy: string, goal: string,
 *   board: HTMLElement, guide: SVGElement, top: SVGElement, inkCv: HTMLCanvasElement, strayCv: HTMLCanvasElement,
 *   inkSegs: number[][], pointerId: number|null, pointerType: string|null, last: number[]|null,
 *   offLen: number, missed: boolean, done: boolean, noteAt: number, lastOops: number,
 *   demo: {raf: number, t0: number}|null, ro: ResizeObserver|null}|null}
 */
let trState = null;

/** Last time (ms) an Apple Pencil was seen on or above the board — drives palm rejection. */
let trPenAt = -Infinity;

/** Figures traced recently this session, so the same one doesn't come right back. */
let trRecent = [];

/** Parses one stroke of the mini path language into a raw polyline (or a dot). */
function trParse(d) {
  const tk = d.trim().split(/[\s,]+/);
  const pts = [];
  let i = 0, cur = null;
  const num = () => parseFloat(tk[i++]);
  while (i < tk.length) {
    const c = tk[i++];
    if (c === 'D') return { dot: true, raw: [[num(), num()]] };
    if (c === 'M' || c === 'L') {
      cur = [num(), num()];
      pts.push(cur);
    } else if (c === 'Q') {
      const cx = num(), cy = num(), x = num(), y = num();
      const [x0, y0] = cur;
      for (let s = 1; s <= 20; s++) {
        const t = s / 20, u = 1 - t;
        pts.push([u * u * x0 + 2 * u * t * cx + t * t * x, u * u * y0 + 2 * u * t * cy + t * t * y]);
      }
      cur = [x, y];
    } else if (c === 'E') {
      const cx = num(), cy = num(), rx = num(), ry = num(), a0 = num(), a1 = num();
      const n = Math.max(8, Math.ceil(Math.abs(a1 - a0) / 4));
      for (let s = 0; s <= n; s++) {
        const a = (a0 + (a1 - a0) * s / n) * Math.PI / 180;
        pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
      }
      cur = pts[pts.length - 1];
    }
  }
  return { dot: false, raw: pts };
}

/** Resamples a polyline to points exactly 1 board unit apart (so index = distance). */
function trResample(raw) {
  const out = [raw[0].slice()];
  let carry = 0;
  for (let i = 1; i < raw.length; i++) {
    const [ax, ay] = raw[i - 1], [bx, by] = raw[i];
    const seg = Math.hypot(bx - ax, by - ay);
    if (seg < 1e-6) continue;
    let pos = 1 - carry;
    while (pos <= seg) {
      const t = pos / seg;
      out.push([ax + (bx - ax) * t, ay + (by - ay) * t]);
      pos += 1;
    }
    carry = seg - (pos - 1);
  }
  const last = raw[raw.length - 1], lp = out[out.length - 1];
  if (Math.hypot(last[0] - lp[0], last[1] - lp[1]) > 0.3) out.push(last.slice());
  return out;
}

/**
 * Little letters are drawn on full handwriting lines (ascender to
 * descender), which would leave an "a" tiny. Each one is zoomed (up to
 * 1.8×) so its own ink fills the board; its guide lines zoom with it.
 * Everything else is already drawn at board size.
 * @returns {{s: number, cx: number, cy: number}} uniform zoom about (cx, cy) → board center
 */
function trFit(pool, parsed) {
  if (pool !== 'lower') return { s: 1, cx: 50, cy: 50 };
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  parsed.forEach(p => p.raw.forEach(([x, y]) => {
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }));
  const s = Math.min(1.8, 72 / Math.max(1, y1 - y0), 76 / Math.max(1, x1 - x0));
  return { s, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
}

/** Compiles a figure's stroke strings into resampled strokes (zoomed to fit), plus its guide lines. */
function trCompile(fig, pool) {
  const parsed = fig.strokes.map(trParse);
  const f = trFit(pool, parsed);
  const map = ([x, y]) => [50 + (x - f.cx) * f.s, 50 + (y - f.cy) * f.s];
  const strokes = parsed.map(p => {
    const raw = p.raw.map(map);
    const pts = p.dot ? raw : trResample(raw);
    return { pts, len: pts.length - 1, dot: p.dot };
  });
  const guides = (TR_GUIDES[pool] || [])
    .map(([y, style]) => [50 + (y - f.cy) * f.s, style])
    .filter(([y]) => y > 1 && y < 99);
  return { strokes, guides };
}

/** Every figure, flattened, tagged with its pool. */
function trAllFigures() {
  const all = [];
  Object.keys(TR_FIGURES).forEach(pool => TR_FIGURES[pool].forEach(f => all.push({ pool, fig: f })));
  return all;
}

/** The figure's id (unique across pools). */
function trId(pool, fig) { return fig.id || `${pool}:${fig.sym}`; }

/** "the letter A" / "a letra A", "a zigzag" / "um zigue-zague", … */
function trName(pool, fig) {
  const pt = lang === 'pt';
  switch (pool) {
    case 'digits': return pt ? `o número ${fig.sym}` : `the number ${fig.sym}`;
    case 'upper': return pt ? `a letra ${fig.sym}` : `the letter ${fig.sym}`;
    case 'lower': return pt ? `a letrinha ${fig.sym.toUpperCase()}` : `the little letter ${fig.sym.toUpperCase()}`;
    default: return pt ? fig.pt : fig.name;
  }
}

/** What the prompt shows big: the character itself, or the shape's emoji. */
function trShown(pool, fig) { return fig.sym || fig.icon; }

/** A short label for the progress log. */
function trLabel(pool, fig) { return fig.sym || (lang === 'pt' ? fig.pt : fig.name); }

/** Points → SVG path data. */
function trD(pts) {
  return 'M ' + pts.map(p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ');
}

/** Speaks the prompt again (speaker button / Space). */
function trSayPrompt() {
  const st = trState;
  if (!st) return;
  Audio_.speak(t('trSay').replace('%s', trName(st.pool, st.fig)));
}

/** Renders the prompt line ("✏️ Trace the letter A! 🔊"). */
function trRenderPrompt() {
  const st = trState;
  promptEmoji.textContent = '';
  // "Trace the letter [A]!" — the character (or the shape's emoji) stands out
  const name = trName(st.pool, st.fig);
  const hl = `<span class="prompt-highlight tr-shown" style="background:${st.ink}">${trShown(st.pool, st.fig)}</span>`;
  const label = st.fig.sym ? name.replace(new RegExp(st.fig.sym + '$', 'i'), hl) : `${name} ${hl}`;
  promptText.innerHTML = `<span class="farm-prompt-emoji">✏️</span> ${t('trPrompt').replace('%s', label)} <button class="farm-say" aria-label="say again">🔊</button>`;
  promptText.querySelector('.farm-say').addEventListener('click', trSayPrompt);
  const tools = extraArea.querySelectorAll('.tr-tool-label');
  if (tools.length === 3) {
    tools[0].textContent = t('trHear');
    tools[1].textContent = t('trShowMe');
    tools[2].textContent = t('trStartOver');
  }
  setKeyHint(t('trHint'));
}

/** Switching language mid-figure re-labels it instead of starting over. */
function trRelabel() {
  if (!trState) return;
  trRenderPrompt();
  if (!trState.done) trSayPrompt();
}

/** Stops the demo and observers (called from goHome and before each round). */
function trEndSession() {
  const st = trState;
  if (st) {
    trStopDemo();
    if (st.ro) st.ro.disconnect();
  }
  trState = null;
}

/**
 * Finds a seed whose first draw picks a figure not traced recently.
 * @returns {number} the seed to build the round from
 */
function trPick(level, rngSeed, retry) {
  const pool = TR_LEVELS[level].pool;
  const figs = TR_FIGURES[pool];
  // Re-roll the seed until it lands on a figure not traced recently. The
  // final seed is written back into currentRoundMeta so a replayed mistake
  // lands on the same figure directly (a retry never re-rolls).
  let seed = rngSeed >>> 0;
  for (let tries = 0; tries < 30; tries++) {
    const idx = Math.floor(mulberry32(seed)() * figs.length);
    if (retry || !trRecent.includes(trId(pool, figs[idx]))) break;
    seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff;
  }
  return seed;
}

/**
 * Sets up a Trace round: one figure to trace with Apple Pencil (or a finger
 * or mouse). Runs synchronously inside nextRound()'s seeded window.
 */
function traceRound() {
  trEndSession();
  if (stars === 0 && !(currentRoundMeta && currentRoundMeta.retryId)) trRecent = [];
  const level = Math.min(getLevel('trace'), TR_LEVELS.length - 1);
  const cfg = TR_LEVELS[level];
  const hard = stars >= 3;
  const retry = !!(currentRoundMeta && currentRoundMeta.retryId);
  const seed = trPick(level, currentRoundMeta ? currentRoundMeta.seed : Math.floor(Math.random() * 0x7fffffff), retry);
  if (currentRoundMeta) currentRoundMeta.seed = seed;
  const rng = mulberry32(seed);
  const figs = TR_FIGURES[cfg.pool];
  const fig = figs[Math.floor(rng() * figs.length)];
  const [buddy, goal] = TR_BUDDIES[Math.floor(rng() * TR_BUDDIES.length)];
  const ink = TR_INKS[Math.floor(rng() * TR_INKS.length)];
  trRecent.push(trId(cfg.pool, fig));
  if (trRecent.length > Math.max(1, Math.floor(figs.length / 2))) trRecent.shift();

  const tol = cfg.tol * (hard ? 0.8 : 1);
  const { strokes, guides } = trCompile(fig, cfg.pool);

  extraArea.innerHTML = `
    <div class="tr-frame">
      <div class="tr-board" id="tr-board" style="--tr-ink:${ink}">
        <svg class="tr-guide" viewBox="0 0 100 100" aria-hidden="true"></svg>
        <canvas class="tr-ink"></canvas>
        <canvas class="tr-stray"></canvas>
        <svg class="tr-top" viewBox="0 0 100 100" aria-hidden="true"></svg>
      </div>
    </div>
    <div class="tr-tools">
      <button class="tr-tool" data-act="say">🔊 <span class="tr-tool-label"></span> ${keycapHTML('Space', 'small')}</button>
      <button class="tr-tool" data-act="show">👀 <span class="tr-tool-label"></span> ${keycapHTML('H', 'small')}</button>
      <button class="tr-tool" data-act="clear">🧽 <span class="tr-tool-label"></span> ${keycapHTML('⌫', 'small')}</button>
    </div>`;
  const board = extraArea.querySelector('#tr-board');
  trState = {
    fig, pool: cfg.pool, strokes, guides, si: 0, prog: 0, tol, ink, buddy, goal,
    board, guide: board.querySelector('.tr-guide'), top: board.querySelector('.tr-top'),
    inkCv: board.querySelector('.tr-ink'), strayCv: board.querySelector('.tr-stray'),
    inkSegs: [], pointerId: null, pointerType: null, last: null,
    offLen: 0, missed: false, done: false, noteAt: 0, lastOops: 0, demo: null, ro: null,
  };
  const st = trState;

  trDrawGuide();
  trDrawTop();
  trResize();
  if (typeof ResizeObserver === 'function') {
    st.ro = new ResizeObserver(() => { if (trState === st) trResize(); });
    st.ro.observe(board);
  }

  board.addEventListener('pointerdown', trDown);
  board.addEventListener('pointermove', trMove);
  board.addEventListener('pointerup', trUp);
  board.addEventListener('pointercancel', trUp);
  board.addEventListener('pointerleave', () => trHover(null));
  // Belt and braces for iOS: never let a touch on the board scroll, zoom or select.
  board.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  board.addEventListener('contextmenu', e => e.preventDefault());

  extraArea.querySelectorAll('.tr-tool').forEach(btn => btn.addEventListener('click', () => {
    const act = btn.dataset.act;
    if (act === 'say') trSayPrompt();
    else if (act === 'show') trShowMe();
    else if (act === 'clear') trStartOver();
  }));

  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';
  trRenderPrompt();
  setTimeout(() => {
    if (trState === st && currentGame === 'trace') {
      Audio_.speak(t('trStart').replace('%s', trName(st.pool, st.fig)));
    }
  }, 300);
}

/** Draws the chalkboard: handwriting lines, roads, color fills, stroke numbers. */
function trDrawGuide() {
  const st = trState;
  const w = st.tol * 1.75;
  let g = '';
  st.guides.forEach(([y, style]) => {
    g += `<line class="tr-line tr-line-${style}" x1="3" x2="97" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}"/>`;
  });
  st.strokes.forEach((s, i) => {
    if (s.dot) {
      const [x, y] = s.pts[0];
      g += `<circle class="tr-road" cx="${x}" cy="${y}" r="${(w / 2).toFixed(1)}"/>`;
      g += `<circle class="tr-fill" id="tr-fill-${i}" cx="${x}" cy="${y}" r="${(w * 0.32).toFixed(1)}" style="opacity:0"/>`;
      return;
    }
    const d = trD(s.pts);
    g += `<path class="tr-road" d="${d}" stroke-width="${w.toFixed(1)}"/>`;
  });
  st.strokes.forEach((s, i) => {
    if (s.dot) return;
    const d = trD(s.pts);
    g += `<path class="tr-center" d="${d}"/>`;
    g += `<path class="tr-fill" id="tr-fill-${i}" d="${d}" stroke-width="${(w * 0.62).toFixed(1)}" stroke-dasharray="${s.len + 1} ${s.len + 2}" stroke-dashoffset="${s.len + 1}"/>`;
  });
  st.guide.innerHTML = g;
}

/** Draws the live layer: arrows on the current stroke, start dots, treat, buddy. */
function trDrawTop() {
  const st = trState;
  let g = '<g class="tr-arrows"></g>';
  // Little numbered dots on the strokes still to come, so the order is visible
  st.strokes.forEach((s, i) => {
    if (i <= st.si) return;
    const [x, y] = s.pts[0];
    g += `<g class="tr-later"><circle cx="${x}" cy="${y}" r="3.6"/><text x="${x}" y="${y}">${i + 1}</text></g>`;
  });
  if (st.si < st.strokes.length) {
    const s = st.strokes[st.si];
    const [x, y] = s.pts[0];
    const r = Math.max(4.2, st.tol * 0.55);
    g += `<g class="tr-start"><circle class="tr-start-ring" cx="${x}" cy="${y}" r="${r}"/>` +
      `<circle class="tr-start-dot" cx="${x}" cy="${y}" r="${r}"/>` +
      (st.strokes.length > 1 ? `<text x="${x}" y="${y}" font-size="${(r * 1.2).toFixed(1)}">${st.si + 1}</text>` : '') + '</g>';
    if (!s.dot) {
      const [gx, gy] = s.pts[s.len];
      g += `<text class="tr-goal" x="${gx.toFixed(1)}" y="${gy.toFixed(1)}">${st.goal}</text>`;
    }
  }
  g += `<g class="tr-demo"></g>`;
  g += `<circle class="tr-hover" r="2.2" cx="-10" cy="-10"/>`;
  g += `<text class="tr-buddy" x="0" y="0">${st.buddy}</text>`;
  st.top.innerHTML = g;
  trDrawArrows();
  trMoveBuddy();
}

/** Direction chevrons along the still-untraced part of the current stroke. */
function trDrawArrows() {
  const st = trState;
  const grp = st.top.querySelector('.tr-arrows');
  if (!grp) return;
  let g = '';
  const s = st.strokes[st.si];
  if (s && !s.dot) {
    const gap = 13;
    for (let k = Math.max(st.prog + 6, 7); k < s.len - 5; k += gap) {
      const a = s.pts[k - 1], b = s.pts[k + 1];
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
      g += `<path class="tr-arrow" d="M -1.4 -2 L 1.2 0 L -1.4 2" transform="translate(${s.pts[k][0].toFixed(1)} ${s.pts[k][1].toFixed(1)}) rotate(${ang.toFixed(0)})"/>`;
    }
  }
  grp.innerHTML = g;
}

/** Puts the buddy at the frontier of the current stroke (perched just above it). */
function trMoveBuddy(x, y) {
  const st = trState;
  const el = st.top.querySelector('.tr-buddy');
  if (!el) return;
  if (x === undefined) {
    const s = st.strokes[Math.min(st.si, st.strokes.length - 1)];
    const p = st.si < st.strokes.length ? s.pts[Math.min(st.prog, s.len)] : s.pts[s.len];
    [x, y] = p;
  }
  el.setAttribute('transform', `translate(${x.toFixed(1)} ${Math.max(6, y - 8).toFixed(1)})`);
}

/** Sizes the ink canvases to the board (crisp on Retina) and redraws the ink. */
function trResize() {
  const st = trState;
  if (!st) return;
  const r = st.board.getBoundingClientRect();
  if (!r.width) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  [st.inkCv, st.strayCv].forEach(cv => {
    cv.width = Math.round(r.width * dpr);
    cv.height = Math.round(r.height * dpr);
    const ctx = cv.getContext('2d');
    ctx.setTransform(cv.width / 100, 0, 0, cv.height / 100, 0, 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  });
  const ctx = st.inkCv.getContext('2d');
  ctx.strokeStyle = st.ink;
  st.inkSegs.forEach(sg => trInkSeg(ctx, sg));
}

/** Strokes one ink segment [x0, y0, x1, y1, width] (board units). */
function trInkSeg(ctx, sg) {
  ctx.lineWidth = sg[4];
  ctx.beginPath();
  ctx.moveTo(sg[0], sg[1]);
  ctx.lineTo(sg[2], sg[3]);
  ctx.stroke();
}

/** Pointer position in board units (0-100). */
function trToBoard(e) {
  const r = trState.board.getBoundingClientRect();
  return [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100];
}

/** Ink width (board units) for an event: Apple Pencil pressure makes it thicker. */
function trWidth(e) {
  const base = trState.tol * 0.5;
  if (e.pointerType !== 'pen') return base;
  const p = e.pressure > 0 ? e.pressure : 0.5;
  return base * (0.55 + Math.min(1, p) * 0.9);
}

/**
 * Palm rejection: is this pointer allowed to draw? The Pencil always is.
 * A finger is ignored for a while after the Pencil was last seen, and a
 * very wide contact (a resting palm) is always ignored.
 */
function trAccepts(e) {
  if (e.pointerType === 'pen') { trPenAt = performance.now(); return true; }
  if (e.pointerType === 'touch') {
    if (performance.now() - trPenAt < TR_PALM_MS) return false;
    if ((e.width || 0) > 60 && (e.height || 0) > 60) return false;
  }
  return true;
}

/** Shows (or hides, with null) the hover ring where a hovering Pencil points. */
function trHover(p) {
  const st = trState;
  if (!st) return;
  const ring = st.top.querySelector('.tr-hover');
  if (!ring) return;
  ring.setAttribute('cx', p ? p[0].toFixed(1) : -10);
  ring.setAttribute('cy', p ? p[1].toFixed(1) : -10);
}

/** @param {PointerEvent} e */
function trDown(e) {
  const st = trState;
  if (!st || st.done || inputLocked) return;
  e.preventDefault();
  if (!trAccepts(e)) return;
  if (st.pointerId !== null) {
    // The Pencil beats a palm or finger that got there first
    if (e.pointerType === 'pen' && st.pointerType !== 'pen') trLift();
    else return;
  }
  trStopDemo();
  trHover(null);
  st.pointerId = e.pointerId;
  st.pointerType = e.pointerType;
  st.offLen = 0;
  try { st.board.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
  const p = trToBoard(e);
  st.last = p;
  trTrack(p, p, trWidth(e));
}

/** @param {PointerEvent} e */
function trMove(e) {
  const st = trState;
  if (!st) return;
  if (e.pointerType === 'pen') trPenAt = performance.now();
  if (e.pointerId !== st.pointerId) {
    // A hovering Pencil (no contact) gets a little ring showing where it'll land
    if (e.pointerType === 'pen' && st.pointerId === null && !st.done) trHover(trToBoard(e));
    return;
  }
  e.preventDefault();
  let evs = (typeof e.getCoalescedEvents === 'function') ? e.getCoalescedEvents() : null;
  if (!evs || !evs.length) evs = [e];
  for (const ce of evs) {
    if (!trState || trState !== st || st.pointerId === null) return;
    const p = trToBoard(ce);
    trTrack(st.last, p, trWidth(ce));
    st.last = p;
  }
}

/** @param {PointerEvent} e */
function trUp(e) {
  const st = trState;
  if (!st || e.pointerId !== st.pointerId) return;
  trLift();
}

/** The pen/finger left the board: maybe an "oops", and the stray ink fades away. */
function trLift() {
  const st = trState;
  if (!st) return;
  try { if (st.pointerId !== null) st.board.releasePointerCapture(st.pointerId); } catch (_) { /* ignore */ }
  st.pointerId = null;
  st.pointerType = null;
  st.last = null;
  const strayed = st.offLen > TR_OOPS_LEN;
  st.offLen = 0;
  // Stray ink fades, then the layer is wiped clean
  const cv = st.strayCv;
  cv.classList.add('tr-fade');
  setTimeout(() => {
    if (trState !== st) return;
    cv.getContext('2d').clearRect(0, 0, 100, 100);
    cv.classList.remove('tr-fade');
  }, 650);
  if (strayed && !st.done) trOops();
}

/** Lots of ink far off the road: a gentle nudge back to the buddy. */
function trOops() {
  const st = trState;
  if (!st.missed) {
    st.missed = true;
    resetStreak();
  }
  const now = performance.now();
  if (now - st.lastOops < 4000) return;
  st.lastOops = now;
  Audio_.melody([[392, 1], [330, 1.6]], 0.12);
  const ring = st.top.querySelector('.tr-start');
  if (ring) { ring.classList.remove('tr-nudge'); void ring.getBBox(); ring.classList.add('tr-nudge'); }
  const msgs = t('trOops');
  setTimeout(() => {
    if (trState === st && !st.done) Audio_.speak(msgs[Math.floor(Math.random() * msgs.length)]);
  }, 350);
}

/**
 * Follows the pen from a to b in ≤1-unit steps: advances the current
 * stroke's frontier, inks the path (on-road ink stays, stray ink fades), and
 * finishes strokes as their ends are reached.
 */
function trTrack(a, b, width) {
  const st = trState;
  const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.max(1, Math.ceil(dist));
  let onRoad = true;
  let prev = a;
  for (let k = 1; k <= n; k++) {
    const q = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n];
    trAdvance(q, prev);
    prev = q;
    if (!trState || trState !== st) return;
    if (trRoadDist(q) > st.tol * 1.6) onRoad = false;
  }
  if (!onRoad) st.offLen += Math.max(dist, 0.5);
  const seg = [a[0], a[1], b[0], b[1], width];
  if (onRoad) {
    st.inkSegs.push(seg);
    const ctx = st.inkCv.getContext('2d');
    ctx.strokeStyle = st.ink;
    trInkSeg(ctx, seg);
  } else {
    const ctx = st.strayCv.getContext('2d');
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    trInkSeg(ctx, seg);
  }
}

/** Distance from q to the nearest point on any stroke of the figure. */
function trRoadDist(q) {
  let best = Infinity;
  for (const s of trState.strokes) {
    for (let j = 0; j < s.pts.length; j += 2) {
      const d = Math.hypot(s.pts[j][0] - q[0], s.pts[j][1] - q[1]);
      if (d < best) best = d;
    }
    const e = s.pts[s.pts.length - 1];
    best = Math.min(best, Math.hypot(e[0] - q[0], e[1] - q[1]));
  }
  return best;
}

/**
 * Moves the current stroke's frontier forward if the pen (at q, coming from
 * prev) is near it AND heading the right way. The frontier only reaches a
 * few units past the point of the path nearest the pen, so it can't be
 * dragged along from a distance, and moving backwards never counts.
 */
function trAdvance(q, prev) {
  const st = trState;
  if (st.done || st.si >= st.strokes.length) return;
  const s = st.strokes[st.si];
  if (s.dot) {
    if (Math.hypot(s.pts[0][0] - q[0], s.pts[0][1] - q[1]) <= st.tol * 1.3) trStrokeDone();
    return;
  }
  let near = -1, nearD = Infinity, best = -1;
  const lim = Math.min(s.len, st.prog + TR_LOOKAHEAD);
  for (let j = st.prog; j <= lim; j++) {
    const d = Math.hypot(s.pts[j][0] - q[0], s.pts[j][1] - q[1]);
    if (d < nearD) { nearD = d; near = j; }
    if (d <= st.tol) best = j;
  }
  // Must be on the road near the frontier (the look-ahead window)…
  if (nearD > st.tol) return;
  // …and moving along the stroke's direction (a pen that's just touched down may start anywhere)
  if (prev) {
    const mx = q[0] - prev[0], my = q[1] - prev[1];
    if (Math.hypot(mx, my) > 0.05) {
      const ta = s.pts[Math.max(0, near - 2)], tb = s.pts[Math.min(s.len, near + 2)];
      if (mx * (tb[0] - ta[0]) + my * (tb[1] - ta[1]) < 0) return;
    }
  }
  const target = Math.min(best, near + 3);
  if (target <= st.prog) return;
  st.prog = target;
  const fill = st.guide.querySelector(`#tr-fill-${st.si}`);
  if (fill) fill.setAttribute('stroke-dashoffset', (s.len + 1 - st.prog).toFixed(1));
  const start = st.top.querySelector('.tr-start');
  if (start) start.classList.add('tr-going');
  // A note every few units: the tracing plays a little rising tune
  const step = Math.max(10, s.len / 8);
  if (st.prog - st.noteAt >= step) {
    st.noteAt = st.prog;
    const ni = Math.min(TR_NOTES.length - 1, Math.floor(st.prog / s.len * TR_NOTES.length));
    Audio_.melody([[TR_NOTES[ni], 1]], 0.09);
  }
  trMoveBuddy();
  trDrawArrows();
  if (st.prog >= s.len) trStrokeDone();
}

/** A stroke is finished: munch the treat, then on to the next stroke (or done!). */
function trStrokeDone() {
  const st = trState;
  const s = st.strokes[st.si];
  const fill = st.guide.querySelector(`#tr-fill-${st.si}`);
  if (fill) {
    if (s.dot) fill.style.opacity = '1';
    else fill.setAttribute('stroke-dashoffset', '0');
  }
  const goal = st.top.querySelector('.tr-goal');
  const at = s.pts[s.len];
  st.si++;
  st.prog = 0;
  st.noteAt = 0;
  Audio_.pop(1800, 0.35);
  Audio_.melody([[783.99, 1], [1046.5, 1.5]], 0.1);
  if (st.si >= st.strokes.length) {
    if (goal) goal.classList.add('tr-eaten');
    trMoveBuddy(at[0], at[1]);
    trComplete();
    return;
  }
  trDrawTop();
}

/** The whole figure is traced: it glows, the buddy dances, a star is earned. */
function trComplete() {
  const st = trState;
  st.done = true;
  inputLocked = true;
  trStopDemo();
  trHover(null);
  st.board.classList.add('tr-alive');
  const start = st.top.querySelector('.tr-start');
  if (start) start.remove();
  st.top.querySelectorAll('.tr-arrows, .tr-later').forEach(el => el.remove());
  const buddy = st.top.querySelector('.tr-buddy');
  if (buddy) buddy.classList.add('tr-dance');

  // Letters show off their picture word (A → 🍎)
  let extra = '';
  if (st.fig.sym && /[a-z]/i.test(st.fig.sym)) {
    const L = st.fig.sym.toUpperCase();
    const hint = LETTER_WORDS[L] || '';
    const emoji = hint.split(' ')[0];
    const word = hint.split(' ').slice(1).join(' ');
    if (emoji) {
      const pic = document.createElement('div');
      pic.className = 'tr-pic';
      pic.textContent = emoji;
      st.board.appendChild(pic);
    }
    if (word && lang !== 'pt') extra = ` ${L} is for ${word}!`;
  }

  showCelebration();
  Audio_.correct();
  earnStar();
  setTimeout(() => {
    if (trState !== st) return;
    Audio_.speak(t('trDone').replace('%s', trName(st.pool, st.fig)) + extra);
  }, 450);
  setTimeout(() => {
    if (trState !== st || currentGame !== 'trace') return;
    Audio_.celebration();
    if (stars < MAX_STARS) {
      setTimeout(() => {
        if (trState !== st || currentGame !== 'trace') return;
        inputLocked = false;
        nextRound();
      }, 1700);
    }
  }, 700);
}

/** Wipes the ink and starts this figure over from the first stroke. */
function trStartOver() {
  const st = trState;
  if (!st || st.done) return;
  Audio_.tap();
  trStopDemo();
  if (st.pointerId !== null) trLift();
  st.si = 0;
  st.prog = 0;
  st.noteAt = 0;
  st.inkSegs = [];
  [st.inkCv, st.strayCv].forEach(cv => cv.getContext('2d').clearRect(0, 0, 100, 100));
  trDrawGuide();
  trDrawTop();
}

/** Stops a running "show me" demo. */
function trStopDemo() {
  const st = trState;
  if (!st || !st.demo) return;
  cancelAnimationFrame(st.demo.raf);
  st.demo = null;
  const g = st.top.querySelector('.tr-demo');
  if (g) g.innerHTML = '';
}

/**
 * "Show me": a ghost hand traces the rest of the figure (from the current
 * frontier) slowly, leaving a dotted trail, so the child sees where to go
 * and which way. Purely a demo — it never counts as tracing.
 */
function trShowMe() {
  const st = trState;
  if (!st || st.done) return;
  trStopDemo();
  Audio_.speak(t('trWatch'));
  // Build the demo route: the rest of the current stroke, then each later one
  const legs = [];
  for (let i = st.si; i < st.strokes.length; i++) {
    const s = st.strokes[i];
    legs.push(s.pts.slice(i === st.si ? Math.min(st.prog, s.len) : 0));
  }
  const SPEED = 38;   // board units per second
  const PAUSE = 0.45; // seconds between strokes
  const times = legs.map(l => Math.max(0.35, (l.length - 1) / SPEED));
  const g = st.top.querySelector('.tr-demo');
  g.innerHTML = '';
  const trails = legs.map(() => {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('class', 'tr-demo-trail');
    g.appendChild(p);
    return p;
  });
  const hand = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  hand.setAttribute('class', 'tr-demo-hand');
  hand.textContent = '👆';
  g.appendChild(hand);
  st.demo = { raf: 0, t0: performance.now() };
  const demo = st.demo;
  const frame = now => {
    if (trState !== st || st.demo !== demo) return;
    let tt = (now - demo.t0) / 1000;
    let li = 0;
    while (li < legs.length && tt > times[li] + PAUSE) { tt -= times[li] + PAUSE; li++; }
    if (li >= legs.length) {
      hand.setAttribute('opacity', '0');
      setTimeout(() => { if (trState === st && st.demo === demo) trStopDemo(); }, 900);
      return;
    }
    const leg = legs[li];
    const upto = Math.min(leg.length - 1, Math.floor(Math.min(1, tt / times[li]) * (leg.length - 1)));
    trails[li].setAttribute('d', trD(leg.slice(0, upto + 1)));
    const p = leg[upto];
    hand.setAttribute('transform', `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`);
    demo.raf = requestAnimationFrame(frame);
  };
  demo.raf = requestAnimationFrame(frame);
}

/** Keypress in Trace: Space repeats the prompt, H shows how, Backspace starts over. */
function handleTraceKey(key) {
  if (key === ' ') trSayPrompt();
  else if (key === 'h') trShowMe();
  else if (key === 'backspace' || key === 'delete') trStartOver();
}

// ============================================
// SCHOOL DAY — get ready for school (key D)
// ============================================
// Four levels, all choice-based (keys 1-4 or tap):
//   1. Get Dressed   — a cartoon kid in pajamas; put on the named item.
//                      The outfit is tied to the star count (shirt → pants →
//                      socks → shoes → backpack), so a replayed mistake shows
//                      exactly the outfit it was made with.
//   2. Morning Steps — wake up → potty → … → school: what comes next?
//   3. Pack Your Bag — what goes in the backpack? (silly distractors: a
//                      bathtub, an elephant). At 3+ stars it sometimes flips
//                      to "What stays home?".
//   4. Weather Ready — sunny, rainy or snowy: pick what you need. A wrong
//                      pick is tried on for a moment (shorts in the snow!)
//                      with a 🥶/🥵/💦 reaction before coming back off.

/** Cartoon outline color for the school drawings (matches the farm). */
const SC_OL = '#4a2c1d';
const SC_S = `stroke="${SC_OL}" stroke-width="2.5" stroke-linejoin="round"`;
const SC_SKIN = '#f5c6a0';
const SC_HAIR = '#6b3e1e';

/**
 * Everything the kid can wear. `emoji: null` items have no good emoji and are
 * drawn from the kid's own SVG parts instead (scItemVisual). `pa` is the
 * Portuguese name with its article; `pl` marks English plurals. `part` is the
 * wardrobe slot the item fills.
 * @type {Object<string, {emoji: string|null, en: string, pt: string, pa: string, pl?: boolean, part: string}>}
 */
const SC_ITEMS = {
  shirt:      { emoji: '👕', en: 'shirt', pt: 'camiseta', pa: 'a camiseta', part: 'top' },
  pants:      { emoji: '👖', en: 'pants', pt: 'calça', pa: 'a calça', pl: true, part: 'bottom' },
  socks:      { emoji: '🧦', en: 'socks', pt: 'meias', pa: 'as meias', pl: true, part: 'socks' },
  shoes:      { emoji: '👟', en: 'shoes', pt: 'tênis', pa: 'o tênis', pl: true, part: 'feet' },
  backpack:   { emoji: '🎒', en: 'backpack', pt: 'mochila', pa: 'a mochila', part: 'backpack' },
  mittens:    { emoji: '🧤', en: 'mittens', pt: 'luvas', pa: 'as luvas', pl: true, part: 'mittens' },
  scarf:      { emoji: '🧣', en: 'scarf', pt: 'cachecol', pa: 'o cachecol', part: 'scarf' },
  sunglasses: { emoji: '🕶️', en: 'sunglasses', pt: 'óculos de sol', pa: 'os óculos de sol', pl: true, part: 'glasses' },
  sunhat:     { emoji: '👒', en: 'sun hat', pt: 'chapéu', pa: 'o chapéu', part: 'hat' },
  shorts:     { emoji: '🩳', en: 'shorts', pt: 'bermuda', pa: 'a bermuda', pl: true, part: 'bottom' },
  flipflops:  { emoji: '🩴', en: 'flip-flops', pt: 'chinelos', pa: 'os chinelos', pl: true, part: 'feet' },
  umbrella:   { emoji: '☂️', en: 'umbrella', pt: 'guarda-chuva', pa: 'o guarda-chuva', part: 'umbrella' },
  raincoat:   { emoji: null, en: 'raincoat', pt: 'capa de chuva', pa: 'a capa de chuva', part: 'top' },
  rainboots:  { emoji: null, en: 'rain boots', pt: 'galochas', pa: 'as galochas', pl: true, part: 'feet' },
  coat:       { emoji: '🧥', en: 'coat', pt: 'casaco', pa: 'o casaco', part: 'top' },
  winterhat:  { emoji: null, en: 'winter hat', pt: 'gorro', pa: 'o gorro', part: 'hat' },
  crown:      { emoji: '👑', en: 'crown', pt: 'coroa', pa: 'a coroa', part: 'hat' },
};

/** Level 1's dressing order — one item per star. */
const SC_DRESS_STEPS = ['shirt', 'pants', 'socks', 'shoes', 'backpack'];

/** Extra (wrong) choices for Level 1, mixed with the other dressing steps. */
const SC_DRESS_EXTRAS = ['mittens', 'scarf', 'sunglasses', 'sunhat', 'crown', 'coat', 'flipflops'];

/** Starting outfits: pajamas (Level 1) and the school outfit (Level 4). */
const SC_PAJAMAS = { top: 'pj', bottom: 'pj', socks: false, feet: 'bare' };
const SC_DRESSED = { top: 'shirt', bottom: 'jeans', socks: true, feet: 'sneakers' };

/**
 * The morning routine, in order. Distractors are always 3+ steps away from
 * the answer, so families who brush before or after breakfast never see a
 * "wrong" answer that is right in their house.
 */
const SC_ROUTINE = [
  { emoji: '⏰', en: 'Wake up', pt: 'Acordar', did: 'We woke up.', ptDid: 'Acordamos.', now: 'Time to wake up!', ptNow: 'Hora de acordar!' },
  { emoji: '🚽', en: 'Go potty', pt: 'Ir ao banheiro', did: 'We went potty.', ptDid: 'Fomos ao banheiro.', now: 'Time to go potty!', ptNow: 'Hora de ir ao banheiro!' },
  { emoji: '🪥', en: 'Brush teeth', pt: 'Escovar os dentes', did: 'We brushed our teeth.', ptDid: 'Escovamos os dentes.', now: 'Time to brush our teeth!', ptNow: 'Hora de escovar os dentes!' },
  { emoji: '👕', en: 'Get dressed', pt: 'Vestir a roupa', did: 'We got dressed.', ptDid: 'Vestimos a roupa.', now: 'Time to get dressed!', ptNow: 'Hora de vestir a roupa!' },
  { emoji: '🥣', en: 'Eat breakfast', pt: 'Tomar café', did: 'We ate breakfast.', ptDid: 'Tomamos café da manhã.', now: 'Time to eat breakfast!', ptNow: 'Hora do café da manhã!' },
  { emoji: '👟', en: 'Shoes on', pt: 'Calçar o tênis', did: 'We put on our shoes.', ptDid: 'Calçamos o tênis.', now: 'Time to put on our shoes!', ptNow: 'Hora de calçar o tênis!' },
  { emoji: '🎒', en: 'Grab backpack', pt: 'Pegar a mochila', did: 'We grabbed our backpack.', ptDid: 'Pegamos a mochila.', now: 'Time to grab our backpack!', ptNow: 'Hora de pegar a mochila!' },
  { emoji: '🚌', en: 'Ride to school', pt: 'Ir pra escola', did: 'We rode to school.', ptDid: 'Fomos pra escola.', now: 'Time to go to school!', ptNow: 'Hora de ir pra escola!' },
  { emoji: '🏫', en: 'Hello, school!', pt: 'Oi, escola!', did: '', ptDid: '', now: 'We made it to school!', ptNow: 'Chegamos na escola!' },
];

/** Things that go in a school backpack. */
const SC_SCHOOL_THINGS = [
  { emoji: '📚', en: 'books', pt: 'livros' },
  { emoji: '✏️', en: 'pencil', pt: 'lápis' },
  { emoji: '🖍️', en: 'crayons', pt: 'giz de cera' },
  { emoji: '📓', en: 'notebook', pt: 'caderno' },
  { emoji: '🍎', en: 'apple', pt: 'maçã' },
  { emoji: '🥪', en: 'sandwich', pt: 'sanduíche' },
  { emoji: '🧃', en: 'juice box', pt: 'suquinho' },
  { emoji: '✂️', en: 'scissors', pt: 'tesoura' },
  { emoji: '📏', en: 'ruler', pt: 'régua' },
  { emoji: '🍌', en: 'banana', pt: 'banana' },
  { emoji: '🖌️', en: 'paintbrush', pt: 'pincel' },
];

/** Things that very much do NOT fit in a backpack. `a`/`pa` carry articles. */
const SC_HOME_THINGS = [
  { emoji: '🛁', en: 'bathtub', a: 'A bathtub', pt: 'banheira', pa: 'A banheira' },
  { emoji: '🛏️', en: 'bed', a: 'A bed', pt: 'cama', pa: 'A cama' },
  { emoji: '🚽', en: 'toilet', a: 'A toilet', pt: 'privada', pa: 'A privada' },
  { emoji: '🛋️', en: 'couch', a: 'A couch', pt: 'sofá', pa: 'O sofá' },
  { emoji: '🐘', en: 'elephant', a: 'An elephant', pt: 'elefante', pa: 'O elefante' },
  { emoji: '🦒', en: 'giraffe', a: 'A giraffe', pt: 'girafa', pa: 'A girafa' },
  { emoji: '🚗', en: 'car', a: 'A car', pt: 'carro', pa: 'O carro' },
  { emoji: '🏠', en: 'house', a: 'A house', pt: 'casa', pa: 'A casa' },
  { emoji: '🐄', en: 'cow', a: 'A cow', pt: 'vaca', pa: 'A vaca' },
  { emoji: '🌳', en: 'tree', a: 'A tree', pt: 'árvore', pa: 'A árvore' },
  { emoji: '📺', en: 'TV', a: 'A TV', pt: 'TV', pa: 'A TV' },
];

/**
 * Weather for Level 4. `wrong` lists only clearly-wrong picks (no umbrella on
 * a sunny day, no rain boots in snow — both are reasonable choices).
 */
const SC_WEATHER = [
  {
    id: 'sunny', emoji: '☀️', en: "It's sunny!", pt: 'Está fazendo sol!',
    items: ['sunglasses', 'sunhat', 'shorts', 'flipflops'],
    wrong: ['mittens', 'scarf', 'coat', 'winterhat', 'raincoat', 'rainboots'],
    good: 'Perfect for the sun!', ptGood: 'Perfeito pro sol!',
    bad: 'Phew! Too hot for that!', ptBad: 'Ufa! Muito calor pra isso!', react: '🥵',
  },
  {
    id: 'rainy', emoji: '🌧️', en: "It's rainy!", pt: 'Está chovendo!',
    items: ['umbrella', 'raincoat', 'rainboots'],
    wrong: ['sunglasses', 'sunhat', 'mittens'],
    good: 'Perfect for the rain!', ptGood: 'Perfeito pra chuva!',
    bad: "Oh no! You'll get all wet!", ptBad: 'Ah não! Vai molhar tudo!', react: '💦',
  },
  {
    id: 'snowy', emoji: '❄️', en: "It's snowy!", pt: 'Está nevando!',
    items: ['mittens', 'scarf', 'coat', 'winterhat'],
    wrong: ['sunhat', 'shorts', 'flipflops'],
    good: 'Perfect for the snow!', ptGood: 'Perfeito pra neve!',
    bad: 'Brrr! Too cold for that!', ptBad: 'Brrr! Muito frio pra isso!', react: '🥶',
  },
];

/**
 * Current School Day round. `onCorrect`/`onWrong` update the scene; `yay` is
 * the line spoken on a correct answer.
 * @type {null|{level: number, correctIdx: number, answered: boolean, say: string, prompt: string,
 *   yay: string, desc: {label: string, emoji: string}, onCorrect: () => void, onWrong: (i: number) => string,
 *   revertTimer?: number}}
 */
let schoolState = null;

/** Backpack contents shown on Level 3 (display only — not part of the seeded round). */
let scPacked = [];

/** Capitalizes the first letter. */
function scCap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

/** An outlined round-capped stroke (arms, sleeves, straps). */
function scStroke(d, w, color) {
  return `<path d="${d}" fill="none" stroke="${SC_OL}" stroke-width="${w + 5}" stroke-linecap="round"/>` +
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
}

/** A five-point star path centered at (cx, cy). */
function scStarPath(cx, cy, r) {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
    d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1);
  }
  return d + 'Z';
}

const SC_ARM = { l: 'M76 146 Q62 172 58 196', r: 'M124 146 Q138 172 142 196' };
const SC_SHORT_SLEEVE = { l: 'M76 146 Q70 158 67 167', r: 'M124 146 Q130 158 133 167' };

/** Torso + arms for a top ('pj' | 'shirt' | 'raincoat' | 'coat'). `bare` skips the skin. */
function scTopSVG(top, bare = false) {
  const looks = {
    pj:       { c: '#b39ddb', torso: 'M72 140 Q100 132 128 140 L132 204 Q100 210 68 204 Z', long: true },
    shirt:    { c: '#29b6f6', torso: 'M72 140 Q100 132 128 140 L132 204 Q100 210 68 204 Z', long: false },
    raincoat: { c: '#ffd43b', torso: 'M70 140 Q100 132 130 140 L138 226 Q100 232 62 226 Z', long: true },
    coat:     { c: '#ef5350', torso: 'M70 140 Q100 132 130 140 L136 220 Q100 226 64 220 Z', long: true },
  };
  const L = looks[top];
  let s = '';
  // Arms first (skin), then the torso, then sleeves on top
  if (!bare) s += scStroke(SC_ARM.l, 12, SC_SKIN) + scStroke(SC_ARM.r, 12, SC_SKIN);
  s += `<path d="${L.torso}" fill="${L.c}" ${SC_S}/>`;
  if (top === 'pj') {
    s += `<path d="${scStarPath(88, 162, 5)}" fill="#fff176"/><path d="${scStarPath(113, 178, 5)}" fill="#fff176"/>` +
      `<path d="${scStarPath(92, 192, 4)}" fill="#fff176"/><circle cx="114" cy="155" r="2.5" fill="#fff"/><circle cx="80" cy="182" r="2.5" fill="#fff"/>`;
  } else if (top === 'shirt') {
    s += `<path d="${scStarPath(100, 170, 13)}" fill="#fff176" stroke="${SC_OL}" stroke-width="1.5" stroke-linejoin="round"/>`;
  } else if (top === 'raincoat') {
    s += `<path d="M100 141 L100 228" stroke="${SC_OL}" stroke-width="2"/>` +
      [162, 184, 206].map(y => `<circle cx="108" cy="${y}" r="3.2" fill="#f08c00" stroke="${SC_OL}" stroke-width="1.5"/>`).join('') +
      `<path d="M74 196 L90 196 L90 206 L74 206 Z" fill="#fcc419" stroke="${SC_OL}" stroke-width="1.5"/>`;
  } else if (top === 'coat') {
    s += [162, 184, 204].map(y => `<path d="M${69 - (y - 140) * 0.06} ${y} Q100 ${y + 5} ${131 + (y - 140) * 0.06} ${y}" fill="none" stroke="#c62828" stroke-width="2"/>`).join('') +
      `<path d="M100 142 L100 222" stroke="${SC_OL}" stroke-width="2"/>` +
      `<ellipse cx="100" cy="139" rx="24" ry="7" fill="#fff" ${SC_S}/>`;
  }
  if (top === 'pj' || top === 'shirt') s += `<path d="M89 137 Q100 146 111 137" fill="none" stroke="${SC_OL}" stroke-width="2" stroke-linecap="round"/>`;
  const sleeve = L.long ? SC_ARM : SC_SHORT_SLEEVE;
  s += scStroke(sleeve.l, L.long ? 15 : 18, L.c) + scStroke(sleeve.r, L.long ? 15 : 18, L.c);
  if (top === 'coat') s += scStroke('M60 186 L59 192', 15, '#fff') + scStroke('M140 186 L141 192', 15, '#fff');
  return s;
}

/** Pants / pajama bottoms / shorts. */
function scBottomSVG(bottom) {
  if (bottom === 'shorts') {
    return `<path d="M71 194 L129 194 L130 226 L103 226 L100 212 L97 226 L70 226 Z" fill="#4dd0e1" ${SC_S}/>` +
      `<path d="M72 216 L97 216 M103 216 L129 216" stroke="#fff" stroke-width="3"/>`;
  }
  const pj = bottom === 'pj';
  const hem = pj ? 256 : 246;
  let s = `<path d="M71 194 L129 194 L127 ${hem} L103 ${hem} L100 216 L97 ${hem} L73 ${hem} Z" fill="${pj ? '#b39ddb' : '#3f6ad8'}" ${SC_S}/>`;
  if (pj) {
    s += [[84, 212], [117, 224], [86, 240], [114, 246], [92, 226]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="#fff"/>`).join('');
  } else {
    s += `<path d="M74 ${hem - 6} L97 ${hem - 6} M103 ${hem - 6} L126 ${hem - 6}" stroke="#7b9bf0" stroke-width="2.5"/>` +
      `<path d="M71 200 L129 200" stroke="#2c4fae" stroke-width="2"/><circle cx="100" cy="198" r="2.5" fill="#ffd43b"/>`;
  }
  return s;
}

/** Feet: 'bare' | 'sneakers' | 'flipflops' | 'rainboots'. */
function scFeetSVG(feet) {
  const bareFoot = cx => `<ellipse cx="${cx}" cy="268" rx="13" ry="7.5" fill="${SC_SKIN}" ${SC_S}/>`;
  if (feet === 'bare') return bareFoot(85) + bareFoot(115);
  if (feet === 'flipflops') {
    return [85, 115].map(cx =>
      `<ellipse cx="${cx}" cy="274" rx="16" ry="4.5" fill="#ff6b9d" ${SC_S}/>${bareFoot(cx)}` +
      `<path d="M${cx - 9} 268 L${cx} 262 L${cx + 9} 268" fill="none" stroke="#ff6b9d" stroke-width="4" stroke-linecap="round"/>`).join('');
  }
  if (feet === 'rainboots') {
    return [[75, 84], [101, 116]].map(([x, toe]) =>
      `<rect x="${x}" y="228" width="24" height="40" rx="6" fill="#ffd43b" ${SC_S}/>` +
      `<ellipse cx="${toe}" cy="267" rx="15" ry="9" fill="#ffd43b" ${SC_S}/>` +
      `<rect x="${x + 1.5}" y="229.5" width="21" height="7" rx="3" fill="#f08c00"/>` +
      `<path d="M${toe - 14} 272 Q${toe} 278 ${toe + 14} 272" fill="none" stroke="#f08c00" stroke-width="3"/>`).join('');
  }
  // sneakers
  return [85, 115].map(cx =>
    `<ellipse cx="${cx}" cy="265" rx="15" ry="10" fill="#1e88e5" ${SC_S}/>` +
    `<rect x="${cx - 17}" y="269" width="34" height="8" rx="4" fill="#fff" ${SC_S}/>` +
    `<path d="M${cx - 6} 259 L${cx + 4} 259 M${cx - 7} 263 L${cx + 5} 263" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`).join('');
}

/** Hats: 'sunhat' | 'winterhat'. */
function scHatSVG(hat) {
  if (hat === 'sunhat') {
    return `<ellipse cx="100" cy="62" rx="64" ry="13" fill="#f4d27a" ${SC_S}/>` +
      `<path d="M72 63 Q70 24 100 24 Q130 24 128 63 Z" fill="#f4d27a" ${SC_S}/>` +
      `<path d="M72 50 Q100 56 128 50 L128.5 60 Q100 66 71.5 60 Z" fill="#ff6b9d" stroke="${SC_OL}" stroke-width="1.5"/>` +
      `<circle cx="120" cy="56" r="6" fill="#fff59d" stroke="${SC_OL}" stroke-width="1.5"/>`;
  }
  if (hat === 'winterhat') {
    return `<path d="M58 82 Q56 34 100 34 Q144 34 142 82 Z" fill="#42a5f5" ${SC_S}/>` +
      `<path d="M64 52 Q100 44 136 52 M60 64 Q100 56 140 64" fill="none" stroke="#bbdefb" stroke-width="4"/>` +
      `<rect x="55" y="72" width="90" height="17" rx="8.5" fill="#e3f2fd" ${SC_S}/>` +
      `<circle cx="100" cy="30" r="11" fill="#fff" ${SC_S}/>`;
  }
  return '';
}

/**
 * Draws the cartoon kid (front view, viewBox -10 -30 220 330).
 * @param {{top: string, bottom: string, socks: boolean, feet: string, backpack?: boolean, hat?: string,
 *   glasses?: boolean, scarf?: boolean, mittens?: boolean, umbrella?: boolean}} w - Wardrobe
 * @param {string|null} [fresh] - Wardrobe part that was just put on (gets a pop animation)
 * @returns {string} SVG markup
 */
function scKidSVG(w, fresh = null) {
  const part = (name, inner) => inner ? `<g class="sc-part${name === fresh ? ' sc-new' : ''}">${inner}</g>` : '';
  let s = '<svg class="sc-kid-svg" viewBox="-10 -30 220 330" aria-hidden="true">';
  // Behind the body: raincoat hood, backpack
  if (w.top === 'raincoat') s += part('top', `<ellipse cx="100" cy="92" rx="50" ry="50" fill="#ffd43b" ${SC_S}/>`);
  if (w.backpack) {
    s += part('backpack', `<path d="M86 134 Q100 112 114 134" fill="none" stroke="${SC_OL}" stroke-width="9" stroke-linecap="round"/>` +
      `<path d="M86 134 Q100 112 114 134" fill="none" stroke="#ff9f1a" stroke-width="4.5" stroke-linecap="round"/>` +
      `<rect x="60" y="130" width="80" height="76" rx="18" fill="#ff9f1a" ${SC_S}/>`);
  }
  // Legs, socks, bottoms, feet
  s += `<rect x="78" y="200" width="20" height="66" rx="8" fill="${SC_SKIN}" ${SC_S}/>` +
    `<rect x="102" y="200" width="20" height="66" rx="8" fill="${SC_SKIN}" ${SC_S}/>`;
  if (w.socks && w.feet !== 'flipflops') {
    s += part('socks', [77, 101].map(x => `<rect x="${x}" y="236" width="22" height="30" rx="5" fill="#fff" ${SC_S}/>` +
      `<path d="M${x + 1.5} 244 L${x + 20.5} 244 M${x + 1.5} 251 L${x + 20.5} 251" stroke="#e53935" stroke-width="3.5"/>`).join(''));
  }
  s += part('bottom', scBottomSVG(w.bottom));
  s += part('feet', scFeetSVG(w.feet));
  // Neck, top (with arms), backpack straps, hands
  s += `<rect x="92" y="120" width="16" height="22" fill="${SC_SKIN}" ${SC_S}/>`;
  s += part('top', scTopSVG(w.top));
  if (w.backpack) s += part('backpack', scStroke('M85 140 L83 198', 7, '#ff9f1a') + scStroke('M115 140 L117 198', 7, '#ff9f1a'));
  if (w.mittens) {
    s += part('mittens', [[58, 1], [142, -1]].map(([x, d]) =>
      `<ellipse cx="${x + 8 * d}" cy="196" rx="4.5" ry="6.5" fill="#43a047" ${SC_S}/>` +
      `<ellipse cx="${x}" cy="203" rx="11" ry="12.5" fill="#43a047" ${SC_S}/>` +
      `<rect x="${x - 11}" y="187" width="22" height="7" rx="3.5" fill="#fff" ${SC_S}/>`).join(''));
  } else {
    s += `<circle cx="58" cy="200" r="9" fill="${SC_SKIN}" ${SC_S}/><circle cx="142" cy="200" r="9" fill="${SC_SKIN}" ${SC_S}/>`;
  }
  // Head
  s += `<circle cx="61" cy="94" r="9" fill="${SC_SKIN}" ${SC_S}/><circle cx="139" cy="94" r="9" fill="${SC_SKIN}" ${SC_S}/>` +
    `<circle cx="100" cy="90" r="40" fill="${SC_SKIN}" ${SC_S}/>` +
    `<path d="M61 98 Q52 48 100 47 Q148 48 139 98 Q138 78 126 70 Q118 80 98 78 Q84 77 78 70 Q63 80 61 98 Z" fill="${SC_HAIR}" ${SC_S}/>` +
    `<g class="sc-eye"><ellipse cx="86" cy="95" rx="5.5" ry="6.5" fill="#fff" stroke="${SC_OL}" stroke-width="1.5"/><circle cx="87" cy="96" r="3.6" fill="#1e130c"/><circle cx="88.4" cy="94.2" r="1.3" fill="#fff"/></g>` +
    `<g class="sc-eye"><ellipse cx="114" cy="95" rx="5.5" ry="6.5" fill="#fff" stroke="${SC_OL}" stroke-width="1.5"/><circle cx="115" cy="96" r="3.6" fill="#1e130c"/><circle cx="116.4" cy="94.2" r="1.3" fill="#fff"/></g>` +
    `<ellipse cx="75" cy="107" rx="6" ry="3.6" fill="#ff8fab" opacity="0.75"/><ellipse cx="125" cy="107" rx="6" ry="3.6" fill="#ff8fab" opacity="0.75"/>` +
    `<path d="M97 102 Q100 105 103 102" fill="none" stroke="${SC_OL}" stroke-width="1.8" stroke-linecap="round"/>` +
    `<path d="M90 110 Q100 121 110 110 Q100 113 90 110 Z" fill="#d9480f" stroke="${SC_OL}" stroke-width="1.8" stroke-linejoin="round"/>`;
  // Scarf, hat, glasses
  if (w.scarf) {
    s += part('scarf', `<path d="M76 126 Q100 140 124 126 L126 141 Q100 154 74 141 Z" fill="#e53935" ${SC_S}/>` +
      `<path d="M107 142 L122 140 L125 184 L110 186 Z" fill="#e53935" ${SC_S}/>` +
      `<path d="M88 133 L87 146 M112 133 L113 146 M109 164 L123 162" stroke="#fff" stroke-width="3"/>` +
      `<path d="M112 186 L112 193 M117 185.5 L117.5 192.5 M122 185 L123 192" stroke="#e53935" stroke-width="2.5" stroke-linecap="round"/>`);
  }
  if (w.hat) s += part('hat', scHatSVG(w.hat));
  if (w.glasses) {
    s += part('glasses', `<path d="M64 92 L74 91 M136 92 L126 91" stroke="#263238" stroke-width="3"/>` +
      `<rect x="72" y="85" width="25" height="18" rx="7" fill="#263238" ${SC_S}/><rect x="103" y="85" width="25" height="18" rx="7" fill="#263238" ${SC_S}/>` +
      `<path d="M97 92 Q100 88 103 92" fill="none" stroke="#263238" stroke-width="3"/>` +
      `<path d="M77 90 L83 90 M108 90 L114 90" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="0.7"/>`);
  }
  if (w.umbrella) {
    s += part('umbrella', `<path d="M140 28 L142 204" stroke="${SC_OL}" stroke-width="4"/>` +
      `<path d="M142 204 Q143 216 134 216 Q127 216 127 209" fill="none" stroke="${SC_OL}" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M82 30 Q84 -24 140 -25 Q196 -24 198 30 Q183 21 169 30 Q155 21 140 30 Q125 21 111 30 Q97 21 82 30 Z" fill="#e53935" ${SC_S}/>` +
      `<path d="M140 -25 Q120 0 111 30 M140 -25 L140 30 M140 -25 Q160 0 169 30" fill="none" stroke="${SC_OL}" stroke-width="1.8"/>` +
      `<path d="M140 -25 L140 -32" stroke="${SC_OL}" stroke-width="3" stroke-linecap="round"/>` +
      `<circle cx="142" cy="200" r="9" fill="${SC_SKIN}" ${SC_S}/>`);
  }
  return s + '</svg>';
}

/** Applies items (ids from SC_ITEMS) to a copy of a wardrobe. */
function scWear(base, ids) {
  const w = { ...base };
  for (const id of ids) {
    switch (id) {
      case 'shirt': case 'raincoat': case 'coat': w.top = id; break;
      case 'pants': w.bottom = 'jeans'; break;
      case 'shorts': w.bottom = 'shorts'; break;
      case 'socks': w.socks = true; break;
      case 'shoes': w.feet = 'sneakers'; break;
      case 'flipflops': w.feet = 'flipflops'; break;
      case 'rainboots': w.feet = 'rainboots'; break;
      case 'sunhat': case 'winterhat': w.hat = id; break;
      case 'sunglasses': w.glasses = true; break;
      case 'backpack': case 'scarf': case 'mittens': case 'umbrella': w[id] = true; break;
    }
  }
  return w;
}

/** The picture for an item: its emoji, or an SVG cut from the kid drawing. */
function scItemVisual(id) {
  const it = SC_ITEMS[id];
  if (it.emoji) return it.emoji;
  const crop = { raincoat: ['50 118 100 116', scTopSVG('raincoat', true)],
                 rainboots: ['62 220 76 64', scFeetSVG('rainboots')],
                 winterhat: ['46 12 108 84', scHatSVG('winterhat')] }[id];
  return `<svg class="sc-icon" viewBox="${crop[0]}" aria-hidden="true">${crop[1]}</svg>`;
}

/** Item name in the current language. */
function scItemName(id) { return lang === 'pt' ? SC_ITEMS[id].pt : SC_ITEMS[id].en; }

/**
 * The scene frame shared by every level: full-width background layers
 * (`back`), the level's centerpiece (`stage`: the kid, the backpack, the
 * routine cards) and the option tiles, which live inside the scene — beside
 * the stage on wide screens, on the floor below it on tall ones.
 */
function scSceneHTML(cls, back, stage) {
  return `<div class="sc-scene ${cls}">${back}<div class="sc-stage">${stage}</div>` +
    `<div class="sc-opts" id="sc-opts"></div></div>`;
}

/** Fills the scene's option tiles (keys 1-N). Each option: {visual, en, pt}. */
function scRenderChoices(options) {
  activeKeyMap = {};
  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';
  const box = document.getElementById('sc-opts');
  box.dataset.n = options.length;
  options.forEach((opt, i) => {
    const keyNum = String(i + 1);
    const btn = document.createElement('button');
    btn.className = 'sc-opt';
    btn.dataset.key = keyNum;
    const label = lang === 'pt'
      ? `${scCap(opt.pt)}<span class="sc-opt-alt">${scCap(opt.en)}</span>`
      : scCap(opt.en);
    btn.innerHTML = `<span class="sc-opt-key">${keycapHTML(keyNum)}</span>` +
      `<span class="sc-opt-visual">${opt.visual}</span><span class="sc-opt-label">${label}</span>`;
    btn.addEventListener('click', () => scPick(i));
    box.appendChild(btn);
  });
  setKeyHint(t('scHint').replace('%d', options.length));
}

/** Number key → the tile with that number (with a press animation). */
function handleSchoolKey(key) {
  const btn = document.querySelector(`#sc-opts .sc-opt[data-key="${key}"]`);
  if (!btn) return;
  btn.classList.add('key-active');
  setTimeout(() => btn.classList.remove('key-active'), 150);
  scPick(parseInt(key, 10) - 1);
}

/** A random encouragement word to lead the "yay" line. */
function scCheer() {
  const enc = t('encouragements');
  return enc[Math.floor(Math.random() * enc.length)];
}

/** Speaks the current question again (Space). */
function scSayPrompt() {
  if (schoolState) Audio_.speak(schoolState.prompt);
}

/** Stops any pending School Day timers (called by goHome). */
function scEndSession() {
  if (schoolState && schoolState.revertTimer) clearTimeout(schoolState.revertTimer);
  schoolState = null;
}

/** Dispatches to the current level's round. */
function schoolRound() {
  scEndSession();
  const rounds = [scDressRound, scRoutineRound, scPackRound, scWeatherRound];
  (rounds[getLevel('school')] || scDressRound)();
  setTimeout(() => { if (schoolState) Audio_.speak(schoolState.say); }, 300);
}

/**
 * Handles a choice (key or tap). Correct → scene update, star, next round.
 * Wrong → the level's own friendly explanation.
 * @param {number} i - Choice index
 */
function scPick(i) {
  const st = schoolState;
  if (!st || inputLocked || st.answered) return;
  const btn = document.querySelectorAll('#sc-opts .sc-opt')[i];
  if (!btn) return;

  if (i === st.correctIdx) {
    st.answered = true;
    inputLocked = true;
    if (st.revertTimer) clearTimeout(st.revertTimer);
    btn.classList.add('correct');
    Audio_.correct();
    showCelebration();
    st.onCorrect();
    const last = stars >= MAX_STARS - 1;
    setTimeout(() => { if (schoolState === st) Audio_.speak(st.yay); }, 400);
    if (last) {
      // Let the "ready for school" line finish before the grand finale talks over it
      setTimeout(() => { if (schoolState === st && currentGame === 'school') earnStar(); }, 1800);
      return;
    }
    earnStar();
    setTimeout(() => {
      if (schoolState !== st) return;
      Audio_.celebration();
      setTimeout(() => {
        if (schoolState !== st || currentGame !== 'school') return;
        inputLocked = false;
        nextRound();
      }, 1500);
    }, 700);
  } else {
    btn.classList.add('wrong');
    Audio_.wrong();
    resetStreak();
    const line = st.onWrong(i);
    setTimeout(() => { if (schoolState === st) Audio_.speak(line); }, 300);
    btn.style.pointerEvents = 'none';
    setTimeout(() => {
      btn.classList.remove('wrong');
      btn.style.pointerEvents = '';
    }, 800);
  }
}

// ── Level 1: Get Dressed ──

function scDressRound() {
  const step = Math.min(stars, SC_DRESS_STEPS.length - 1);
  const targetId = SC_DRESS_STEPS[step];
  const target = SC_ITEMS[targetId];
  const worn = SC_DRESS_STEPS.slice(0, step);
  const n = stars >= 3 ? 4 : 3;
  const pool = [...SC_DRESS_STEPS.filter(id => id !== targetId), ...SC_DRESS_EXTRAS];
  const ids = shuffle([targetId, ...shuffle(pool).slice(0, n - 1)]);
  const wardrobe = scWear(SC_PAJAMAS, worn);

  extraArea.innerHTML = scSceneHTML('sc-bedroom', '<div class="sc-floor"></div>',
    `<div class="sc-window"><div class="sc-win-sun"></div><div class="sc-win-bar"></div></div>
     <div class="sc-rug"></div><div class="sc-teddy">🧸</div>
     <div class="sc-kid" id="sc-kid">${scKidSVG(wardrobe)}</div>`);
  promptEmoji.textContent = '';
  const name = lang === 'pt' ? target.pa : target.en;
  promptText.innerHTML = t('scPutOn').replace('%s', `<strong>${name}</strong>`);
  const prompt = t('scPutOn').replace('%s', name);

  const isLast = step === SC_DRESS_STEPS.length - 1;
  schoolState = {
    level: 0, answered: false, correctIdx: ids.indexOf(targetId),
    prompt, say: (stars === 0 ? t('scDressIntro') + ' ' : '') + prompt,
    yay: isLast ? t('scReady') : scCheer() + ' ' + t('scOn').replace('%s', scCap(scItemName(targetId))),
    desc: { label: prompt, emoji: '🧒' },
    onCorrect: () => {
      const kid = document.getElementById('sc-kid');
      if (kid) kid.innerHTML = scKidSVG(scWear(wardrobe, [targetId]), target.part);
    },
    onWrong: (i) => {
      const id = ids[i], it = SC_ITEMS[id];
      const find = t('scFind').replace('%s', lang === 'pt' ? target.pa : target.en);
      if (worn.includes(id)) {
        if (lang === 'pt') return t('scAlready').replace('%s', it.pa) + ' ' + find;
        return t(it.pl ? 'scAlreadyPl' : 'scAlready').replace('%s', it.en) + ' ' + find;
      }
      if (lang === 'pt') return t('scOops').replace('%s', it.pa) + ' ' + find;
      return t(it.pl ? 'scOopsPl' : 'scOops').replace('%s', it.en) + ' ' + find;
    },
  };
  scRenderChoices(ids.map(id => ({ visual: scItemVisual(id), en: SC_ITEMS[id].en, pt: SC_ITEMS[id].pt })));
}

// ── Level 2: Morning Steps ──

/** One routine card for the timeline. */
function scStepCard(step, cls) {
  const label = lang === 'pt' ? step.pt : step.en;
  return `<div class="sc-step ${cls}"><span class="sc-step-emoji">${step.emoji}</span><span class="sc-step-label">${label}</span></div>`;
}

function scRoutineRound() {
  const a = 1 + Math.floor(Math.random() * (SC_ROUTINE.length - 1));
  const showPrev = stars >= 3 ? 1 : 2;
  const prev = [];
  for (let k = Math.max(0, a - showPrev); k < a; k++) prev.push(k);
  const n = stars >= 3 ? 4 : 3;
  const far = SC_ROUTINE.map((_, i) => i).filter(i => Math.abs(i - a) >= 3);
  const ids = shuffle([a, ...shuffle(far).slice(0, n - 1)]);

  let cards = '';
  prev.forEach(k => { cards += scStepCard(SC_ROUTINE[k], 'sc-done') + '<span class="sc-arrow">➜</span>'; });
  cards += `<div class="sc-step sc-q" id="sc-q"><span class="sc-step-emoji">❓</span><span class="sc-step-label">&nbsp;</span></div>`;
  extraArea.innerHTML = scSceneHTML('sc-morning', '<div class="sc-hill"></div>',
    `<div class="sc-sunrise"></div><div class="sc-steps">${cards}</div>`);

  promptEmoji.textContent = '';
  promptText.textContent = t('whatNext');
  const did = prev.map(k => lang === 'pt' ? SC_ROUTINE[k].ptDid : SC_ROUTINE[k].did).join(' ');
  const answer = SC_ROUTINE[a];
  const last = SC_ROUTINE[a - 1];

  schoolState = {
    level: 1, answered: false, correctIdx: ids.indexOf(a),
    prompt: did + ' ' + t('whatNext'),
    say: (stars === 0 ? t('scMorningIntro') + ' ' : '') + did + ' ' + t('whatNext'),
    yay: scCheer() + ' ' + (lang === 'pt' ? answer.ptNow : answer.now),
    desc: { label: (lang === 'pt' ? last.pt : last.en) + ' → ?', emoji: last.emoji },
    onCorrect: () => {
      const q = document.getElementById('sc-q');
      if (q) q.outerHTML = scStepCard(answer, 'sc-reveal');
    },
    onWrong: (i) => t(ids[i] < a ? 'scAlreadyDid' : 'scLater') + ' ' + t('whatNext'),
  };
  scRenderChoices(ids.map(k => ({ visual: SC_ROUTINE[k].emoji, en: SC_ROUTINE[k].en, pt: SC_ROUTINE[k].pt })));
}

// ── Level 3: Pack Your Bag ──

/** The open backpack with its packed things peeking out of the top. */
function scBagHTML() {
  const items = scPacked.map((e, i) => {
    const x = 50 + (i - (scPacked.length - 1) / 2) * 15;
    const rot = ((i * 37) % 30) - 15;
    return `<span class="sc-bag-item" style="left:${x}%; --rot:${rot}deg">${e}</span>`;
  }).join('');
  return `<div class="sc-bag" id="sc-bag">
      <svg class="sc-bag-back" viewBox="0 0 200 220" aria-hidden="true">
        <path d="M70 34 Q100 0 130 34" fill="none" stroke="${SC_OL}" stroke-width="12" stroke-linecap="round"/>
        <path d="M70 34 Q100 0 130 34" fill="none" stroke="#e8590c" stroke-width="6" stroke-linecap="round"/>
        <path d="M30 70 Q30 30 100 30 Q170 30 170 70 L170 90 L30 90 Z" fill="#c2410c" ${SC_S}/>
      </svg>
      <div class="sc-bag-items" id="sc-bag-items">${items}</div>
      <svg class="sc-bag-front" viewBox="0 0 200 220" aria-hidden="true">
        <path d="M24 82 Q100 66 176 82 L182 196 Q182 214 162 214 L38 214 Q18 214 18 196 Z" fill="#ff922b" ${SC_S}/>
        <path d="M26 84 Q100 70 174 84" fill="none" stroke="#ffd8a8" stroke-width="5" stroke-linecap="round"/>
        <rect x="52" y="130" width="96" height="62" rx="16" fill="#fd7e14" ${SC_S}/>
        <path d="M58 146 L142 146" stroke="${SC_OL}" stroke-width="2.5" stroke-dasharray="5 4"/>
        <circle cx="132" cy="146" r="5" fill="#ffd43b" stroke="${SC_OL}" stroke-width="2"/>
        <path d="${scStarPath(100, 172, 12)}" fill="#fff176" stroke="${SC_OL}" stroke-width="1.5" stroke-linejoin="round"/>
      </svg>
    </div>`;
}

/** Shows a short-lived emoji effect over the bag (class decides the motion). */
function scBagFx(emoji, cls) {
  const bag = document.getElementById('sc-bag');
  if (!bag) return;
  const fx = document.createElement('span');
  fx.className = 'sc-bag-fx ' + cls;
  fx.textContent = emoji;
  bag.appendChild(fx);
  setTimeout(() => fx.remove(), 1600);
}

function scPackRound() {
  if (scPacked.length > stars) scPacked.length = stars;
  const n = stars >= 3 ? 4 : 3;
  const flip = stars >= 3 && Math.random() < 0.5;
  const school = shuffle(SC_SCHOOL_THINGS);
  const home = shuffle(SC_HOME_THINGS);
  const answer = flip ? home[0] : school[0];
  const opts = shuffle([answer, ...(flip ? school : home).slice(0, n - 1)]);

  extraArea.innerHTML = scSceneHTML('sc-hall', '<div class="sc-hooks"></div><div class="sc-floor"></div>', scBagHTML());
  promptEmoji.textContent = '';
  const q = t(flip ? 'scHomeQ' : 'scPackQ');
  promptText.textContent = q;

  schoolState = {
    level: 2, answered: false, correctIdx: opts.indexOf(answer),
    prompt: q,
    say: (stars === 0 ? t('scPackIntro') + ' ' : '') + q,
    yay: flip ? t('scStaysHome').replace('%s', lang === 'pt' ? answer.pa : 'The ' + answer.en)
              : t('scInBag').replace('%s', scCap(lang === 'pt' ? answer.pt : answer.en)),
    desc: { label: q + ' ' + answer.emoji, emoji: '🎒' },
    onCorrect: () => {
      if (flip) { scBagFx(answer.emoji + '🏠', 'sc-fx-home'); return; }
      scPacked.push(answer.emoji);
      const box = document.getElementById('sc-bag-items');
      if (box) {
        const tmp = document.createElement('div');
        tmp.innerHTML = scBagHTML();
        box.innerHTML = tmp.querySelector('#sc-bag-items').innerHTML;
        const added = box.lastElementChild;
        if (added) added.classList.add('sc-drop-in');
      }
    },
    onWrong: (i) => {
      const it = opts[i];
      if (flip) return t('scGoesToSchool');
      scBagFx(it.emoji, 'sc-fx-bonk');
      return t('scWontFit').replace('%s', lang === 'pt' ? it.pa : it.a);
    },
  };
  scRenderChoices(opts.map(o => ({ visual: o.emoji, en: o.en, pt: o.pt })));
}

// ── Level 4: Weather Ready ──

/** Falling rain / snow / sun rays for the outdoor scene (index-based, no randomness). */
function scWeatherFX(id) {
  let s = '';
  if (id === 'sunny') {
    s += '<div class="sc-cloud" style="top:10%; left:6%"></div><div class="sc-cloud sc-cloud-b" style="top:22%; left:56%"></div>';
  } else if (id === 'rainy') {
    s += '<div class="sc-cloud sc-cloud-dark" style="top:6%; left:10%"></div><div class="sc-cloud sc-cloud-dark sc-cloud-b" style="top:4%; left:60%"></div>';
    for (let i = 0; i < 28; i++) {
      s += `<span class="sc-drop" style="left:${(i * 37) % 100}%; animation-delay:${((i * 0.173) % 1).toFixed(2)}s; animation-duration:${(0.7 + (i % 4) * 0.08).toFixed(2)}s"></span>`;
    }
    s += '<div class="sc-puddle" style="left:12%"></div><div class="sc-puddle" style="left:70%"></div>';
  } else {
    for (let i = 0; i < 26; i++) {
      s += `<span class="sc-flake" style="left:${(i * 41) % 100}%; animation-delay:${((i * 0.61) % 4).toFixed(2)}s; animation-duration:${(3.5 + (i % 5) * 0.5).toFixed(2)}s; font-size:${0.8 + (i % 3) * 0.35}rem">❄</span>`;
    }
  }
  return s;
}

function scWeatherRound() {
  const w = SC_WEATHER[Math.floor(Math.random() * SC_WEATHER.length)];
  const n = stars >= 3 ? 4 : 3;
  const ans = w.items[Math.floor(Math.random() * w.items.length)];
  const ids = shuffle([ans, ...shuffle(w.wrong).slice(0, n - 1)]);

  const decor = { sunny: '<div class="sc-sun"></div>', rainy: '', snowy: '<div class="sc-snowman">⛄</div>' }[w.id];
  extraArea.innerHTML = scSceneHTML(`sc-out sc-${w.id}`, scWeatherFX(w.id) + '<div class="sc-ground"></div>',
    `${decor}<div class="sc-kid" id="sc-kid">${scKidSVG(SC_DRESSED)}</div><div class="sc-react" id="sc-react"></div>`);
  promptEmoji.textContent = '';
  const say = lang === 'pt' ? w.pt : w.en;
  promptText.innerHTML = `${w.emoji} ${say} <strong>${t('scNeed')}</strong>`;
  const prompt = say + ' ' + t('scNeed');

  const st = schoolState = {
    level: 3, answered: false, correctIdx: ids.indexOf(ans),
    prompt,
    say: (stars === 0 ? t('scWeatherIntro') + ' ' : '') + prompt,
    yay: scCap(scItemName(ans)) + '! ' + (lang === 'pt' ? w.ptGood : w.good),
    desc: { label: prompt, emoji: w.emoji },
    onCorrect: () => {
      const kid = document.getElementById('sc-kid');
      const react = document.getElementById('sc-react');
      if (react) react.className = 'sc-react';
      if (kid) {
        kid.classList.remove('sc-shiver');
        kid.innerHTML = scKidSVG(scWear(SC_DRESSED, [ans]), SC_ITEMS[ans].part);
      }
    },
    onWrong: (i) => {
      // Try the wrong thing on for a moment — shorts in the snow! — then take it off
      const id = ids[i];
      const kid = document.getElementById('sc-kid');
      const react = document.getElementById('sc-react');
      if (kid) {
        kid.innerHTML = scKidSVG(scWear(SC_DRESSED, [id]), SC_ITEMS[id].part);
        kid.classList.remove('sc-shiver');
        void kid.offsetWidth;
        kid.classList.add('sc-shiver');
      }
      if (react) {
        react.textContent = w.react;
        react.className = 'sc-react';
        void react.offsetWidth;
        react.className = 'sc-react sc-show';
      }
      if (st.revertTimer) clearTimeout(st.revertTimer);
      st.revertTimer = setTimeout(() => {
        if (schoolState !== st || st.answered) return;
        if (kid) { kid.classList.remove('sc-shiver'); kid.innerHTML = scKidSVG(SC_DRESSED); }
        if (react) react.className = 'sc-react';
      }, 1800);
      return lang === 'pt' ? w.ptBad : w.bad;
    },
  };
  scRenderChoices(ids.map(id => ({ visual: scItemVisual(id), en: SC_ITEMS[id].en, pt: SC_ITEMS[id].pt })));
}

// ============================================
// WHERE IS IT? — body parts, clothes and things in the room
// ============================================
//
// A big cartoon picture (a face, a whole kid, a dressed-up kid, or a cozy
// bedroom) with four numbered callouts. "Where is the nose?" — the child
// touches the nose itself (or its callout), or presses its number. Touching
// something else names it ("That's the ear! Where is the nose?"), so every
// tap teaches a word. A right answer gets a little action to do for real:
// "Touch your nose!", "Clap your hands!" — or a fact about the thing:
// "We sleep in the bed." Level 5 swaps the picture for riddles: "What do we
// see with?" with four picture choices.
//
// Every picture is generated inside whereisRound() from Math.random (skin
// tone, hair, outfit, colors, which four things get numbers), so mistake
// replay rebuilds the identical round.

/** Cartoon outline color for every Where Is It? drawing. */
const WI_OL = '#3d2b1f';

/** Standard outline attributes. */
const WI_S = `stroke="${WI_OL}" stroke-width="3" stroke-linejoin="round"`;

const WI_SKINS = ['#ffdcc4', '#f6c9a3', '#e2a878', '#c68642', '#8d5524'];
const WI_HAIRS = ['#2b1a10', '#5a3825', '#a0522d', '#e2b659', '#141414', '#c8612b'];
const WI_HAIR_STYLES = ['short', 'curly', 'pigtails'];
const WI_PALETTE = ['#e74c3c', '#3498db', '#f1c40f', '#2ecc71', '#e67e22', '#9b59b6', '#ff6b9d', '#1abc9c'];

/** Vertical offset of the whole kid inside its 460×440 picture (room for a hat). */
const WI_KID_DY = 16;

/**
 * Things to find. `pl`/`ptPl` mark plural nouns (EN and PT can differ:
 * "pants" vs "a calça"), `g` is the Portuguese gender. `say`/`ptSay` is
 * spoken after a right answer. `a` is the anchor point on the drawing (the
 * callout line ends there) and `b` the callout badge position, both in the
 * picture's own coordinates. `easy` items are used before 3 stars.
 */
const WI_FACE_PARTS = [
  { id: 'hair', en: 'hair', pt: 'cabelo', g: 'm', say: 'Pat your hair!', ptSay: 'Faça carinho no seu cabelo!', a: [160, 68], b: [42, 45], easy: true },
  { id: 'eyes', en: 'eyes', pt: 'olhos', g: 'm', pl: true, ptPl: true, say: 'Blink your eyes! Blink blink!', ptSay: 'Pisque os olhos! Pisca pisca!', a: [162, 152], b: [42, 118], easy: true },
  { id: 'ears', en: 'ears', pt: 'orelhas', g: 'f', pl: true, ptPl: true, say: 'Touch your ears!', ptSay: 'Toque nas suas orelhas!', a: [294, 170], b: [358, 148], easy: true },
  { id: 'nose', en: 'nose', pt: 'nariz', g: 'm', say: 'Touch your nose! Beep!', ptSay: 'Toque no seu nariz! Bip!', a: [200, 190], b: [358, 198], easy: true },
  { id: 'mouth', en: 'mouth', pt: 'boca', g: 'f', say: 'Open your mouth wide! Ahhh!', ptSay: 'Abra bem a boca! Ahhh!', a: [222, 220], b: [358, 242], easy: true },
  { id: 'eyebrows', en: 'eyebrows', pt: 'sobrancelhas', g: 'f', pl: true, ptPl: true, say: 'Wiggle your eyebrows!', ptSay: 'Mexa as sobrancelhas!', a: [240, 114], b: [358, 88] },
  { id: 'cheeks', en: 'cheeks', pt: 'bochechas', g: 'f', pl: true, ptPl: true, say: 'Puff up your cheeks!', ptSay: 'Encha as bochechas!', a: [140, 200], b: [42, 190] },
  { id: 'chin', en: 'chin', pt: 'queixo', g: 'm', say: 'Touch your chin!', ptSay: 'Toque no seu queixo!', a: [200, 249], b: [42, 252] },
  { id: 'neck', en: 'neck', pt: 'pescoço', g: 'm', say: 'Touch your neck!', ptSay: 'Toque no seu pescoço!', a: [214, 268], b: [358, 284] },
];

const WI_BODY_PARTS = [
  { id: 'head', en: 'head', pt: 'cabeça', g: 'f', say: 'Shake your head!', ptSay: 'Balance a cabeça!', a: [200, 36], b: [40, 45], easy: true },
  { id: 'arms', en: 'arms', pt: 'braços', g: 'm', pl: true, ptPl: true, say: 'Flap your arms like a bird!', ptSay: 'Bata os braços como um passarinho!', a: [310, 236], b: [420, 215], easy: true },
  { id: 'hands', en: 'hands', pt: 'mãos', g: 'f', pl: true, ptPl: true, say: 'Clap your hands!', ptSay: 'Bata palmas!', a: [324, 270], b: [420, 272], easy: true },
  { id: 'tummy', en: 'tummy', pt: 'barriga', g: 'f', say: 'Pat your tummy!', ptSay: 'Faça carinho na barriga!', a: [240, 215], b: [420, 162], easy: true },
  { id: 'legs', en: 'legs', pt: 'pernas', g: 'f', pl: true, ptPl: true, say: 'Kick your legs!', ptSay: 'Chute com as pernas!', a: [207, 304], b: [40, 335], easy: true },
  { id: 'feet', en: 'feet', pt: 'pés', g: 'm', pl: true, ptPl: true, say: 'Stomp your feet!', ptSay: 'Bata os pés!', a: [190, 371], b: [40, 395], easy: true },
  { id: 'neck', en: 'neck', pt: 'pescoço', g: 'm', say: 'Touch your neck!', ptSay: 'Toque no seu pescoço!', a: [240, 146], b: [420, 105] },
  { id: 'shoulders', en: 'shoulders', pt: 'ombros', g: 'm', pl: true, ptPl: true, say: 'Shrug your shoulders!', ptSay: 'Levante os ombros!', a: [196, 163], b: [40, 128] },
  { id: 'elbows', en: 'elbows', pt: 'cotovelos', g: 'm', pl: true, ptPl: true, say: 'Touch your elbows!', ptSay: 'Toque nos seus cotovelos!', a: [160, 216], b: [40, 205] },
  { id: 'fingers', en: 'fingers', pt: 'dedos', g: 'm', pl: true, ptPl: true, say: 'Wiggle your fingers!', ptSay: 'Mexa os dedos!', a: [128, 290], b: [40, 282] },
  { id: 'knees', en: 'knees', pt: 'joelhos', g: 'm', pl: true, ptPl: true, say: 'Bend your knees!', ptSay: 'Dobre os joelhos!', a: [255, 322], b: [420, 335] },
  { id: 'toes', en: 'toes', pt: 'dedinhos do pé', g: 'm', pl: true, ptPl: true, say: 'Wiggle your toes!', ptSay: 'Mexa os dedinhos do pé!', a: [268, 384], b: [420, 395] },
];

/** Clothes. `slot` says where on the kid it goes (one item per slot). */
const WI_CLOTHES = [
  { id: 'hat', slot: 'head', en: 'hat', pt: 'chapéu', g: 'm', say: 'We wear a hat on our head.', ptSay: 'Usamos o chapéu na cabeça.', easy: true },
  { id: 'cap', slot: 'head', en: 'cap', pt: 'boné', g: 'm', say: 'A cap keeps the sun out of your eyes.', ptSay: 'O boné protege os olhos do sol.', easy: true },
  { id: 'beanie', slot: 'head', en: 'winter hat', pt: 'gorro', g: 'm', say: 'A winter hat keeps your head warm.', ptSay: 'O gorro esquenta a cabeça.' },
  { id: 'glasses', slot: 'eyes', en: 'glasses', pt: 'óculos', g: 'm', pl: true, ptPl: true, say: 'Glasses help us see.', ptSay: 'Os óculos ajudam a enxergar.' },
  { id: 'sunglasses', slot: 'eyes', en: 'sunglasses', pt: 'óculos de sol', g: 'm', pl: true, ptPl: true, say: 'Sunglasses for sunny days!', ptSay: 'Óculos de sol para os dias de sol!' },
  { id: 'scarf', slot: 'neck', en: 'scarf', pt: 'cachecol', g: 'm', say: 'A scarf keeps your neck warm.', ptSay: 'O cachecol esquenta o pescoço.' },
  { id: 'shirt', slot: 'torso', en: 'shirt', pt: 'camiseta', g: 'f', say: 'We wear a shirt on our body.', ptSay: 'Vestimos a camiseta no corpo.', easy: true },
  { id: 'dress', slot: 'torso', en: 'dress', pt: 'vestido', g: 'm', say: 'What a pretty dress! Twirl around!', ptSay: 'Que vestido bonito! Dê uma voltinha!', easy: true },
  { id: 'sweater', slot: 'torso', en: 'sweater', pt: 'suéter', g: 'm', say: 'A cozy sweater for cold days.', ptSay: 'Um suéter quentinho para os dias frios.' },
  { id: 'coat', slot: 'torso', en: 'coat', pt: 'casaco', g: 'm', say: 'We wear a coat when it is cold outside.', ptSay: 'Usamos o casaco quando está frio lá fora.' },
  { id: 'mittens', slot: 'hands', en: 'mittens', pt: 'luvas', g: 'f', pl: true, ptPl: true, say: 'Mittens keep your hands warm.', ptSay: 'As luvas esquentam as mãos.' },
  { id: 'pants', slot: 'legs', en: 'pants', pt: 'calça', g: 'f', pl: true, say: 'We wear pants on our legs.', ptSay: 'Vestimos a calça nas pernas.', easy: true },
  { id: 'shorts', slot: 'legs', en: 'shorts', pt: 'bermuda', g: 'f', pl: true, say: 'Shorts for hot sunny days!', ptSay: 'Bermuda para os dias quentes!', easy: true },
  { id: 'skirt', slot: 'legs', en: 'skirt', pt: 'saia', g: 'f', say: 'A twirly skirt! Spin around!', ptSay: 'Uma saia que gira! Dê uma voltinha!' },
  { id: 'shoes', slot: 'feet', en: 'shoes', pt: 'sapatos', g: 'm', pl: true, ptPl: true, say: 'We wear shoes on our feet.', ptSay: 'Usamos sapatos nos pés.', easy: true },
  { id: 'socks', slot: 'feet', en: 'socks', pt: 'meias', g: 'f', pl: true, ptPl: true, say: 'Socks keep your toes warm.', ptSay: 'As meias esquentam os dedinhos.', easy: true },
  { id: 'boots', slot: 'feet', en: 'boots', pt: 'botas', g: 'f', pl: true, ptPl: true, say: 'Boots for splashing in puddles!', ptSay: 'Botas para pular nas poças!' },
];

/** Where each clothing slot's callout goes on the kid. */
const WI_SLOT_SPOTS = {
  head: { a: [230, 24], b: [40, 40] },
  eyes: { a: [252, 80], b: [420, 72] },
  neck: { a: [250, 182], b: [420, 140] },
  torso: { a: [212, 214], b: [40, 190] },
  hands: { a: [134, 274], b: [40, 282] },
  legs: { a: [258, 280], b: [420, 290] },
  feet: { a: [196, 376], b: [40, 395] },
};

/** Things in the bedroom. The callout badge sits right on the thing. */
const WI_ROOM_THINGS = [
  { id: 'bed', en: 'bed', pt: 'cama', g: 'f', say: 'We sleep in the bed. Night night!', ptSay: 'Dormimos na cama. Boa noite!', b: [150, 252], easy: true },
  { id: 'door', en: 'door', pt: 'porta', g: 'f', say: 'We open the door to go out. Knock knock!', ptSay: 'Abrimos a porta para sair. Toc toc!', b: [433, 108], easy: true },
  { id: 'window', en: 'window', pt: 'janela', g: 'f', say: 'We look outside through the window.', ptSay: 'Olhamos lá fora pela janela.', b: [95, 116], easy: true },
  { id: 'chair', en: 'chair', pt: 'cadeira', g: 'f', say: 'We sit on the chair.', ptSay: 'Sentamos na cadeira.', b: [432, 304], easy: true },
  { id: 'lamp', en: 'lamp', pt: 'abajur', g: 'm', say: 'The lamp gives us light.', ptSay: 'O abajur dá luz.', b: [229, 122], easy: true },
  { id: 'ball', en: 'ball', pt: 'bola', g: 'f', say: "Let's play ball! Bounce bounce!", ptSay: 'Vamos jogar bola! Quica, quica!', b: [276, 292], easy: true },
  { id: 'teddy', en: 'teddy bear', pt: 'ursinho', g: 'm', say: 'Give the teddy bear a big hug!', ptSay: 'Dê um abraço bem forte no ursinho!', b: [172, 178], easy: true },
  { id: 'books', en: 'books', pt: 'livros', g: 'm', pl: true, ptPl: true, say: 'We read books together!', ptSay: 'Lemos livros juntos!', b: [350, 80], easy: true },
  { id: 'clock', en: 'clock', pt: 'relógio', g: 'm', say: 'The clock tells the time. Tick tock!', ptSay: 'O relógio mostra as horas. Tique-taque!', b: [282, 104] },
  { id: 'pillow', en: 'pillow', pt: 'travesseiro', g: 'm', say: 'We rest our head on the pillow.', ptSay: 'Deitamos a cabeça no travesseiro.', b: [64, 186] },
  { id: 'table', en: 'table', pt: 'mesinha', g: 'f', say: 'We put things on the table.', ptSay: 'Colocamos coisas na mesinha.', b: [229, 258] },
  { id: 'picture', en: 'picture', pt: 'quadro', g: 'm', say: 'What a pretty picture!', ptSay: 'Que quadro bonito!', b: [209, 34] },
  { id: 'plant', en: 'plant', pt: 'planta', g: 'f', say: 'The plant needs water and sun.', ptSay: 'A planta precisa de água e sol.', b: [284, 152] },
  { id: 'rug', en: 'rug', pt: 'tapete', g: 'm', say: 'A soft rug to play on.', ptSay: 'Um tapete macio para brincar.', b: [300, 342] },
  { id: 'toybox', en: 'toy box', pt: 'caixa de brinquedos', g: 'f', say: 'Toys go in the toy box! Clean up time!', ptSay: 'Os brinquedos moram na caixa! Hora de arrumar!', b: [364, 300] },
  { id: 'curtains', en: 'curtains', pt: 'cortinas', g: 'f', pl: true, ptPl: true, say: 'We close the curtains at night.', ptSay: 'Fechamos as cortinas à noite.', b: [36, 150] },
];

/** Answers for the "What Is It For?" riddles (level 5). */
const WI_THINGS = {
  eyes: { emoji: '👀', en: 'eyes', pt: 'olhos' },
  ears: { emoji: '👂', en: 'ears', pt: 'orelhas' },
  nose: { emoji: '👃', en: 'nose', pt: 'nariz' },
  mouth: { emoji: '👄', en: 'mouth', pt: 'boca' },
  teeth: { emoji: '🦷', en: 'teeth', pt: 'dentes' },
  hands: { emoji: '👏', en: 'hands', pt: 'mãos' },
  feet: { emoji: '🦶', en: 'feet', pt: 'pés' },
  shoes: { emoji: '👟', en: 'shoes', pt: 'sapatos' },
  hat: { emoji: '👒', en: 'hat', pt: 'chapéu' },
  mittens: { emoji: '🧤', en: 'mittens', pt: 'luvas' },
  socks: { emoji: '🧦', en: 'socks', pt: 'meias' },
  coat: { emoji: '🧥', en: 'coat', pt: 'casaco' },
  glasses: { emoji: '👓', en: 'glasses', pt: 'óculos' },
  pants: { emoji: '👖', en: 'pants', pt: 'calça' },
  bed: { emoji: '🛏️', en: 'bed', pt: 'cama' },
  chair: { emoji: '🪑', en: 'chair', pt: 'cadeira' },
  clock: { emoji: '⏰', en: 'clock', pt: 'relógio' },
  books: { emoji: '📚', en: 'books', pt: 'livros' },
  teddy: { emoji: '🧸', en: 'teddy bear', pt: 'ursinho' },
  door: { emoji: '🚪', en: 'door', pt: 'porta' },
  window: { emoji: '🪟', en: 'window', pt: 'janela' },
  light: { emoji: '💡', en: 'light', pt: 'luz' },
  ball: { emoji: '⚽', en: 'ball', pt: 'bola' },
  toothbrush: { emoji: '🪥', en: 'toothbrush', pt: 'escova de dentes' },
  soap: { emoji: '🧼', en: 'soap', pt: 'sabonete' },
};

/**
 * Riddles: a question and the WI_THINGS key that answers it. `avoid` lists
 * things that would also be a fair answer, so they never show up as a
 * "wrong" choice next to it.
 */
const WI_RIDDLES = [
  { q: 'What do we see with?', ptQ: 'Com o que a gente vê?', ans: 'eyes', avoid: ['glasses'] },
  { q: 'What do we hear with?', ptQ: 'Com o que a gente escuta?', ans: 'ears' },
  { q: 'What do we smell flowers with?', ptQ: 'Com o que a gente cheira as flores?', ans: 'nose' },
  { q: 'What do we eat with?', ptQ: 'Com o que a gente come?', ans: 'mouth', avoid: ['teeth'] },
  { q: 'What do we chew with?', ptQ: 'Com o que a gente mastiga?', ans: 'teeth', avoid: ['mouth'] },
  { q: 'What do we clap with?', ptQ: 'Com o que a gente bate palmas?', ans: 'hands', avoid: ['mittens'] },
  { q: 'What do we walk with?', ptQ: 'Com o que a gente anda?', ans: 'feet', avoid: ['shoes', 'socks'] },
  { q: 'What do we wear on our feet?', ptQ: 'O que a gente usa nos pés?', ans: 'shoes', avoid: ['socks'] },
  { q: 'What do we wear on our head?', ptQ: 'O que a gente usa na cabeça?', ans: 'hat' },
  { q: 'What keeps our hands warm?', ptQ: 'O que esquenta as nossas mãos?', ans: 'mittens', avoid: ['coat'] },
  { q: 'What do we wear on our feet inside our shoes?', ptQ: 'O que a gente usa nos pés dentro do sapato?', ans: 'socks', avoid: ['shoes'] },
  { q: 'What do we wear when it is cold outside?', ptQ: 'O que a gente veste quando está frio?', ans: 'coat', avoid: ['mittens', 'socks', 'pants', 'hat', 'shoes'] },
  { q: 'What helps us see better?', ptQ: 'O que ajuda a gente a enxergar melhor?', ans: 'glasses', avoid: ['eyes', 'light', 'window'] },
  { q: 'What do we wear on our legs?', ptQ: 'O que a gente veste nas pernas?', ans: 'pants', avoid: ['socks'] },
  { q: 'Where do we sleep?', ptQ: 'Onde a gente dorme?', ans: 'bed' },
  { q: 'What do we sit on?', ptQ: 'Onde a gente senta?', ans: 'chair', avoid: ['bed'] },
  { q: 'What tells us the time?', ptQ: 'O que mostra as horas?', ans: 'clock' },
  { q: 'What do we read?', ptQ: 'O que a gente lê?', ans: 'books' },
  { q: 'What do we hug at bedtime?', ptQ: 'O que a gente abraça na hora de dormir?', ans: 'teddy' },
  { q: 'What do we open to go outside?', ptQ: 'O que a gente abre para sair?', ans: 'door', avoid: ['window'] },
  { q: 'What do we look outside through?', ptQ: 'Por onde a gente olha lá fora?', ans: 'window', avoid: ['door', 'glasses', 'eyes'] },
  { q: 'What helps us see in the dark?', ptQ: 'O que ajuda a gente a ver no escuro?', ans: 'light', avoid: ['eyes', 'glasses'] },
  { q: 'What do we kick and throw?', ptQ: 'O que a gente chuta e joga?', ans: 'ball' },
  { q: 'What do we brush our teeth with?', ptQ: 'Com o que a gente escova os dentes?', ans: 'toothbrush', avoid: ['hands'] },
  { q: 'What do we wash our hands with?', ptQ: 'Com o que a gente lava as mãos?', ans: 'soap' },
];

/**
 * State for the current picture round.
 * @type {{level: number, stage: HTMLElement, items: object[], numbered: object[], target: object, oops: Object<string, boolean>}|null}
 */
let wiState = null;

/** Picks a random array element. */
function wiAny(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

/** Wraps a drawing in a tappable part group (or a plain group when not live). */
function wiG(id, live, inner) {
  return live ? `<g class="wi-part" data-part="${id}">${inner}</g>` : `<g>${inner}</g>`;
}

/** Picks the kid's look: skin tone, hair color and style, clothes colors. */
function wiPickLook() {
  const colors = shuffle(WI_PALETTE);
  return {
    skin: wiAny(WI_SKINS),
    hair: wiAny(WI_HAIRS),
    style: wiAny(WI_HAIR_STYLES),
    shirt: colors[0],
    shorts: colors[1],
    accent: colors[2],
  };
}

// ── Names & speech ──

/** The Portuguese article for an item: o / a / os / as. */
function wiArt(item) {
  return (item.g === 'f' ? 'a' : 'o') + (item.ptPl ? 's' : '');
}

/** The item's word in the current language. */
function wiWord(item) {
  return lang === 'pt' ? item.pt : item.en;
}

/**
 * "Where is the nose?" / "Cadê o nariz?" — the word can be wrapped (e.g.
 * in a highlight span) via `wrap`.
 */
function wiWhere(item, wrap = w => w) {
  if (lang === 'pt') return `Cadê ${wiArt(item)} ${wrap(item.pt)}?`;
  return `Where ${item.pl ? 'are' : 'is'} the ${wrap(item.en)}?`;
}

/** "That's the ear!" / "Essa é a orelha!" */
function wiThatIs(item) {
  if (lang === 'pt') {
    const lead = item.g === 'f' ? (item.ptPl ? 'Essas são' : 'Essa é') : (item.ptPl ? 'Esses são' : 'Esse é');
    return `${lead} ${wiArt(item)} ${item.pt}!`;
  }
  return `${item.pl ? 'Those are' : "That's"} the ${item.en}!`;
}

/** "Yes! The nose! Touch your nose! Beep!" */
function wiYesSpeech(item) {
  if (lang === 'pt') {
    const art = wiArt(item);
    return `Isso! ${art.charAt(0).toUpperCase() + art.slice(1)} ${item.pt}! ${item.ptSay}`;
  }
  return `Yes! The ${item.en}! ${item.say}`;
}

/** Speaks the current question again (speaker button / Space). */
function wiSayPrompt() {
  if (wiState) Audio_.speak(wiWhere(wiState.target));
}

// ── Drawings ──

/**
 * A big friendly head, drawn in its own 400×300 space (head centered at
 * 200,155). Used full-size on the face level and scaled down onto the kid.
 * @param {object} look
 * @param {boolean} live - Wrap each face part in a tappable group
 */
function wiHeadSVG(look, live) {
  const skin = look.skin;
  const skinD = farmShade(skin, -0.16);
  const hairS = `stroke="${farmShade(look.hair, -0.35)}" stroke-width="3" stroke-linejoin="round"`;
  let s = '';

  // Hair behind the head: pigtail puffs or curly volume
  let back = '';
  if (look.style === 'pigtails') {
    back = `<circle cx="92" cy="118" r="32" fill="${look.hair}" ${hairS}/><circle cx="308" cy="118" r="32" fill="${look.hair}" ${hairS}/>`;
  } else if (look.style === 'curly') {
    back = `<ellipse cx="200" cy="138" rx="112" ry="104" fill="${look.hair}" ${hairS}/>`;
  }
  if (back) s += wiG('hair', live, back);

  // Ears
  s += wiG('ears', live,
    `<ellipse cx="108" cy="168" rx="19" ry="25" fill="${skin}" ${WI_S}/><path d="M106 156 Q96 168 107 182" fill="none" stroke="${skinD}" stroke-width="4" stroke-linecap="round"/>` +
    `<ellipse cx="292" cy="168" rx="19" ry="25" fill="${skin}" ${WI_S}/><path d="M294 156 Q304 168 293 182" fill="none" stroke="${skinD}" stroke-width="4" stroke-linecap="round"/>`);

  // Face
  s += `<ellipse cx="200" cy="155" rx="92" ry="100" fill="${skin}" ${WI_S}/>`;

  // Hair on top (with bangs)
  let front = `<path d="M106 150 C94 62 146 42 200 42 C254 42 306 62 294 150 C286 120 272 102 252 92 C238 108 214 112 196 100 C178 112 150 110 136 96 C120 108 110 128 106 150 Z" fill="${look.hair}" ${hairS}/>`;
  if (look.style === 'curly') {
    for (let i = 0; i <= 8; i++) {
      const ang = Math.PI * (1.08 + i * 0.105);
      const x = 200 + 94 * Math.cos(ang), y = 138 + 92 * Math.sin(ang);
      front += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="23" fill="${look.hair}"/>`;
    }
  } else if (look.style === 'pigtails') {
    front += `<circle cx="116" cy="100" r="9" fill="${look.accent}" ${WI_S}/><circle cx="284" cy="100" r="9" fill="${look.accent}" ${WI_S}/>`;
  }
  s += wiG('hair', live, front);

  // Rosy cheeks (with a roomier invisible tap area)
  s += wiG('cheeks', live,
    `<ellipse cx="140" cy="200" rx="18" ry="11" fill="#ff8fab" opacity="0.75"/><ellipse cx="260" cy="200" rx="18" ry="11" fill="#ff8fab" opacity="0.75"/>` +
    `<ellipse cx="140" cy="200" rx="25" ry="17" fill="transparent"/><ellipse cx="260" cy="200" rx="25" ry="17" fill="transparent"/>`);

  // Chin
  s += wiG('chin', live,
    `<path d="M184 247 Q200 254 216 247" fill="none" stroke="${skinD}" stroke-width="3.5" stroke-linecap="round"/>` +
    `<ellipse cx="200" cy="247" rx="36" ry="10" fill="transparent"/>`);

  // Eyebrows
  const browD = ['M140 122 Q160 106 182 118', 'M218 118 Q240 106 260 122'];
  s += wiG('eyebrows', live, browD.map(d =>
    `<path d="${d}" fill="none" stroke="${farmShade(look.hair, -0.15)}" stroke-width="7" stroke-linecap="round"/>` +
    `<path d="${d}" fill="none" stroke="transparent" stroke-width="22" stroke-linecap="round"/>`).join(''));

  // Eyes (they blink)
  s += wiG('eyes', live, [162, 238].map(x =>
    `<g class="wi-eye"><ellipse cx="${x}" cy="152" rx="16" ry="19" fill="#fff" stroke="${WI_OL}" stroke-width="3"/>` +
    `<circle cx="${x + 2}" cy="155" r="9.5" fill="#2b1a10"/><circle cx="${x + 5.5}" cy="150" r="3.4" fill="#fff"/></g>`).join(''));

  // Nose
  s += wiG('nose', live,
    `<ellipse cx="200" cy="190" rx="13" ry="10" fill="${skinD}" stroke="${WI_OL}" stroke-width="2.5"/>` +
    `<ellipse cx="195" cy="186" rx="4" ry="2.5" fill="#fff" opacity="0.5"/><circle cx="200" cy="190" r="20" fill="transparent"/>`);

  // Big open smile with a tongue
  s += wiG('mouth', live,
    `<path d="M166 208 Q200 218 234 208 Q232 239 200 240 Q168 239 166 208 Z" fill="#8e2b3a" ${WI_S}/>` +
    `<path d="M170 211 Q200 219 230 211 L229 216 Q200 224 171 216 Z" fill="#fff"/>` +
    `<path d="M182 232 Q191 222 200 227 Q209 222 218 232 Q200 241 182 232 Z" fill="#ff7f8f"/>`);
  return s;
}

/** Wraps head-space drawings (head, hats, glasses) so they sit on the kid. */
function wiOnKidHead(inner) {
  return `<g transform="translate(230 80) scale(0.58) translate(-200 -155)">${inner}</g>`;
}

/** An arm as a thick outlined stroke (shoulder → elbow → wrist). */
function wiLimb(d, w, fill) {
  return `<path d="${d}" fill="none" stroke="${WI_OL}" stroke-width="${w + 6}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

const WI_ARM_L = 'M194 166 L160 216 L140 258';
const WI_ARM_R = 'M266 166 L300 216 L320 258';
const WI_TORSO = 'M194 160 Q230 151 266 160 L274 254 Q230 262 186 254 Z';
const WI_SHORTS = 'M188 246 L272 246 L280 298 L236 298 L230 274 L224 298 L180 298 Z';

/** Fingers for one hand (palm at cx,272); dir = -1 for the left hand, 1 for the right. */
function wiFingers(cx, dir, skin) {
  const tips = [[-12, 15], [-4, 20], [5, 20], [13, 15], [17, -3]];
  return tips.map(([dx, dy]) => {
    const x2 = cx + dx * -dir, y2 = 272 + dy;
    return `<path d="M${cx} 272 L${x2} ${y2}" stroke="${WI_OL}" stroke-width="10" stroke-linecap="round"/>` +
      `<path d="M${cx} 272 L${x2} ${y2}" stroke="${skin}" stroke-width="5" stroke-linecap="round"/>`;
  }).join('');
}

/** Toes along the front of one foot centered at cx (big toe toward the middle). */
function wiToes(cx, dir, skin) {
  let s = '';
  for (let i = 0; i < 5; i++) {
    const x = cx + (i - 2) * 7 * dir;
    s += `<circle cx="${x}" cy="383" r="${i === 0 ? 3.6 : i === 4 ? 5.4 : 4.4}" fill="${skin}" stroke="${WI_OL}" stroke-width="2"/>`;
  }
  return s;
}

/**
 * The whole kid in a 460×440 picture.
 * @param {object} look
 * @param {'body'|'clothes'} mode - Which things are tappable: body parts, or the outfit
 * @param {Object<string, object>} [outfit] - Clothing item per slot (clothes mode)
 */
function wiKidSVG(look, mode, outfit = {}) {
  const live = mode === 'body';
  const skin = look.skin, skinD = farmShade(skin, -0.16);
  const has = slot => outfit[slot] ? outfit[slot].id : null;
  const C = id => look.cloth[id];
  let s = `<ellipse cx="230" cy="392" rx="120" ry="14" fill="rgba(0,0,0,0.12)"/>`;
  s += '<g class="wi-kid">';

  // Legs, knees, feet, toes
  s += wiG('legs', live, wiLimb('M208 282 L205 362', 25, skin) + wiLimb('M252 282 L255 362', 25, skin));
  s += wiG('knees', live,
    `<path d="M199 324 Q205 330 212 324 M248 324 Q255 330 261 324" fill="none" stroke="${skinD}" stroke-width="3" stroke-linecap="round"/>` +
    `<circle cx="205" cy="322" r="15" fill="transparent"/><circle cx="255" cy="322" r="15" fill="transparent"/>`);
  if (mode === 'body') s += wiG('feet', live,
    `<ellipse cx="197" cy="373" rx="22" ry="12" fill="${skin}" ${WI_S}/><ellipse cx="263" cy="373" rx="22" ry="12" fill="${skin}" ${WI_S}/>`);
  if (mode === 'body') s += wiG('toes', live, wiToes(197, 1, skin) + wiToes(263, -1, skin) +
    `<ellipse cx="197" cy="383" rx="22" ry="7" fill="transparent"/><ellipse cx="263" cy="383" rx="22" ry="7" fill="transparent"/>`);

  // Arms, elbows, hands, fingers
  s += wiG('arms', live, wiLimb(WI_ARM_L, 20, skin) + wiLimb(WI_ARM_R, 20, skin));
  s += wiG('elbows', live,
    `<path d="M154 214 Q160 220 167 216 M293 216 Q300 220 306 214" fill="none" stroke="${skinD}" stroke-width="3" stroke-linecap="round"/>` +
    `<circle cx="160" cy="216" r="14" fill="transparent"/><circle cx="300" cy="216" r="14" fill="transparent"/>`);
  if (!outfit.hands) s += wiG('fingers', live, wiFingers(136, -1, skin) + wiFingers(324, 1, skin) +
    `<circle cx="130" cy="287" r="13" fill="transparent"/><circle cx="330" cy="287" r="13" fill="transparent"/>`);
  s += wiG('hands', live, `<circle cx="136" cy="272" r="14" fill="${skin}" ${WI_S}/><circle cx="324" cy="272" r="14" fill="${skin}" ${WI_S}/>`);

  // Neck
  s += wiG('neck', live, `<rect x="216" y="128" width="28" height="38" fill="${skin}" ${WI_S}/>`);

  if (mode === 'body') {
    // A t-shirt and shorts — the tummy is the shirt's middle
    s += `<path d="${WI_SHORTS}" fill="${look.shorts}" ${WI_S}/>`;
    s += wiG('tummy', live,
      `<path d="${WI_TORSO}" fill="${look.shirt}" ${WI_S}/>` +
      `<path d="M214 158 Q230 170 246 158" fill="none" stroke="${WI_OL}" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M230 196 l5.5 11 12 1.8 -8.7 8.5 2 12 -10.8 -5.7 -10.8 5.7 2 -12 -8.7 -8.5 12 -1.8 z" fill="${look.accent}" stroke="${WI_OL}" stroke-width="2" stroke-linejoin="round"/>`);
    s += wiLimb('M194 164 L182 182', 22, look.shirt) + wiLimb('M266 164 L278 182', 22, look.shirt);
    s += wiG('shoulders', live, `<circle cx="196" cy="163" r="15" fill="transparent"/><circle cx="264" cy="163" r="15" fill="transparent"/>`);
    s += wiG('head', live, wiOnKidHead(wiHeadSVG(look, false)));
  } else {
    // Clothes, back to front
    const legs = has('legs'), feet = has('feet'), torso = has('torso');
    if (legs === 'pants') {
      s += wiG('pants', true, `<path d="M188 246 L272 246 L278 360 L238 360 L230 284 L222 360 L182 360 Z" fill="${C('pants')}" ${WI_S}/>` +
        `<path d="M208 252 V268 M252 252 V268" stroke="${farmShade(C('pants'), -0.25)}" stroke-width="2.5"/>`);
    } else if (legs === 'shorts') {
      s += wiG('shorts', true, `<path d="${WI_SHORTS}" fill="${C('shorts')}" ${WI_S}/>` +
        `<path d="M186 290 L224 290 M236 290 L274 290" stroke="${farmShade(C('shorts'), 0.4)}" stroke-width="3"/>`);
    } else if (legs === 'skirt') {
      s += wiG('skirt', true, `<path d="M190 242 L270 242 L294 306 Q230 318 166 306 Z" fill="${C('skirt')}" ${WI_S}/>` +
        `<path d="M212 246 L202 310 M230 246 V313 M248 246 L258 310" stroke="${farmShade(C('skirt'), -0.2)}" stroke-width="2.5"/>`);
    }
    if (feet === 'socks') {
      const c = C('socks'), st = farmShade(c, 0.55);
      s += wiG('socks', true, [[197, 205], [263, 255]].map(([x, lx]) =>
        `<rect x="${lx - 14}" y="334" width="28" height="40" rx="5" fill="${c}" ${WI_S}/>` +
        `<ellipse cx="${x}" cy="374" rx="23" ry="13" fill="${c}" ${WI_S}/>` +
        `<path d="M${lx - 12} 344 h24 M${lx - 12} 354 h24" stroke="${st}" stroke-width="4"/>`).join(''));
    } else if (feet === 'shoes') {
      const c = C('shoes');
      s += wiG('shoes', true, [197, 263].map(x =>
        `<path d="M${x - 25} 378 Q${x - 25} 360 ${x} 359 Q${x + 25} 360 ${x + 25} 378 Z" fill="${c}" ${WI_S}/>` +
        `<rect x="${x - 27}" y="376" width="54" height="9" rx="4.5" fill="#fff" ${WI_S}/>` +
        `<path d="M${x - 8} 365 h16 M${x - 8} 371 h16" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`).join(''));
    } else if (feet === 'boots') {
      const c = C('boots');
      s += wiG('boots', true, [197, 263].map(x => {
        const sx = x + (x < 230 ? 8 : -8);
        return `<path d="M${sx - 16} 326 H${sx + 16} V362 Q${x + 26} 362 ${x + 26} 378 V386 H${x - 26} V376 Q${x - 26} 362 ${sx - 16} 360 Z" fill="${c}" ${WI_S}/>` +
          `<rect x="${sx - 18}" y="322" width="36" height="10" rx="4" fill="${farmShade(c, -0.25)}" ${WI_S}/>`;
      }).join(''));
    }

    if (torso === 'shirt') {
      const c = C('shirt');
      s += wiG('shirt', true, `<path d="${WI_TORSO}" fill="${c}" ${WI_S}/>` +
        wiLimb('M194 164 L182 182', 22, c) + wiLimb('M266 164 L278 182', 22, c) +
        `<path d="M214 158 Q230 170 246 158" fill="none" stroke="${WI_OL}" stroke-width="3" stroke-linecap="round"/>` +
        `<circle cx="230" cy="212" r="13" fill="${farmShade(c, 0.5)}" stroke="${WI_OL}" stroke-width="2"/>`);
    } else if (torso === 'sweater') {
      const c = C('sweater'), st = farmShade(c, 0.45);
      s += wiG('sweater', true, wiLimb('M194 166 L160 216 L143 252', 22, c) + wiLimb('M266 166 L300 216 L317 252', 22, c) +
        `<path d="${WI_TORSO}" fill="${c}" ${WI_S}/>` +
        `<path d="M190 200 H270 M189 214 H271" stroke="${st}" stroke-width="6"/>` +
        `<path d="M188 244 Q230 252 272 244" fill="none" stroke="${farmShade(c, -0.2)}" stroke-width="5"/>` +
        `<path d="M212 157 Q230 172 248 157" fill="none" stroke="${WI_OL}" stroke-width="3" stroke-linecap="round"/>`);
    } else if (torso === 'coat') {
      const c = C('coat');
      s += wiG('coat', true, wiLimb('M194 166 L160 216 L143 252', 23, c) + wiLimb('M266 166 L300 216 L317 252', 23, c) +
        `<path d="M192 157 Q230 148 268 157 L280 272 Q230 280 180 272 Z" fill="${c}" ${WI_S}/>` +
        `<path d="M230 160 V276" stroke="${WI_OL}" stroke-width="2.5"/>` +
        `<path d="M212 156 L230 180 L248 156" fill="${farmShade(c, -0.2)}" ${WI_S}/>` +
        [198, 228, 258].map(y => `<circle cx="240" cy="${y}" r="5" fill="${farmShade(c, 0.55)}" stroke="${WI_OL}" stroke-width="2"/>`).join('') +
        `<rect x="196" y="236" width="20" height="16" rx="3" fill="${farmShade(c, -0.15)}" stroke="${WI_OL}" stroke-width="2"/>`);
    } else if (torso === 'dress') {
      const c = C('dress'), dot = farmShade(c, 0.55);
      let dots = '';
      [[196, 262], [222, 284], [248, 266], [272, 290], [210, 304], [236, 306], [188, 290], [262, 304], [230, 186], [214, 206], [246, 208]]
        .forEach(([x, y]) => { dots += `<circle cx="${x}" cy="${y}" r="4.5" fill="${dot}"/>`; });
      s += wiG('dress', true, wiLimb('M194 164 L182 182', 22, c) + wiLimb('M266 164 L278 182', 22, c) +
        `<path d="M196 232 L264 232 L302 312 Q230 326 158 312 Z" fill="${c}" ${WI_S}/>` +
        `<path d="M194 160 Q230 151 266 160 L264 236 L196 236 Z" fill="${c}" ${WI_S}/>` + dots +
        `<rect x="194" y="228" width="72" height="11" rx="5" fill="${look.accent}" ${WI_S}/>` +
        `<path d="M214 158 Q230 170 246 158" fill="none" stroke="${WI_OL}" stroke-width="3" stroke-linecap="round"/>`);
    }

    if (has('hands') === 'mittens') {
      const c = C('mittens');
      s += wiG('mittens', true, [[136, -1], [324, 1]].map(([x, d]) =>
        `<ellipse cx="${x - 14 * d}" cy="266" rx="7" ry="10" transform="rotate(${-30 * d} ${x - 14 * d} 266)" fill="${c}" ${WI_S}/>` +
        `<ellipse cx="${x}" cy="276" rx="16" ry="20" fill="${c}" ${WI_S}/>` +
        `<rect x="${x - 15}" y="252" width="30" height="10" rx="4" fill="${farmShade(c, 0.5)}" ${WI_S}/>`).join(''));
    }

    // Head (not tappable here) and the things worn on it
    s += wiOnKidHead(wiHeadSVG(look, false));

    if (has('neck') === 'scarf') {
      const c = C('scarf'), st = farmShade(c, 0.5);
      s += wiG('scarf', true,
        `<path d="M240 152 L262 154 L258 214 L238 212 Z" fill="${c}" ${WI_S}/>` +
        `<path d="M240 172 L260 173 M239 192 L259 193" stroke="${st}" stroke-width="5"/>` +
        `<path d="M241 212 v8 M247 213 v8 M253 213 v8" stroke="${c}" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M198 140 Q230 156 262 140 L264 160 Q230 176 196 160 Z" fill="${c}" ${WI_S}/>` +
        `<path d="M214 146 L214 166 M246 146 L246 166" stroke="${st}" stroke-width="5"/>`);
    }

    const eyes = has('eyes');
    if (eyes) {
      const c = C(eyes), sun = eyes === 'sunglasses';
      const lens = sun ? 'fill="#1d1d2b" fill-opacity="0.9"' : 'fill="#dff6ff" fill-opacity="0.35"';
      s += wiG(eyes, true, wiOnKidHead(
        `<path d="M134 146 L108 140 M266 146 L292 140" stroke="${c}" stroke-width="7" stroke-linecap="round"/>` +
        [162, 238].map(x => `<circle cx="${x}" cy="152" r="28" ${lens} stroke="${c}" stroke-width="8"/>` +
          (sun ? `<path d="M${x - 14} 142 L${x - 4} 134" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.7"/>` : '')).join('') +
        `<path d="M190 148 Q200 138 210 148" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`));
    }

    const head = has('head');
    if (head === 'hat') {
      const c = C('hat');
      s += wiG('hat', true, wiOnKidHead(
        `<ellipse cx="200" cy="84" rx="150" ry="30" fill="${c}" ${WI_S}/>` +
        `<path d="M118 86 Q118 6 200 6 Q282 6 282 86 Z" fill="${c}" ${WI_S}/>` +
        `<path d="M119 62 Q200 48 281 62 L282 84 Q200 70 118 84 Z" fill="${look.accent}" ${WI_S}/>` +
        `<circle cx="260" cy="66" r="10" fill="#fff" ${WI_S}/><circle cx="260" cy="66" r="4" fill="#f1c40f"/>`));
    } else if (head === 'cap') {
      const c = C('cap');
      s += wiG('cap', true, wiOnKidHead(
        `<path d="M104 100 Q100 24 200 22 Q300 24 296 100 Z" fill="${c}" ${WI_S}/>` +
        `<path d="M200 24 V98" stroke="${farmShade(c, -0.25)}" stroke-width="3"/>` +
        `<path d="M92 104 Q200 78 308 104 Q306 124 200 116 Q94 124 92 104 Z" fill="${farmShade(c, -0.22)}" ${WI_S}/>` +
        `<circle cx="200" cy="22" r="9" fill="${farmShade(c, -0.22)}" ${WI_S}/>`));
    } else if (head === 'beanie') {
      const c = C('beanie'), band = farmShade(c, 0.45);
      s += wiG('beanie', true, wiOnKidHead(
        `<path d="M104 112 Q98 22 200 20 Q302 22 296 112 Z" fill="${c}" ${WI_S}/>` +
        `<path d="M96 92 Q200 76 304 92 L304 122 Q200 106 96 122 Z" fill="${band}" ${WI_S}/>` +
        [120, 145, 170, 195, 220, 245, 270].map(x => `<path d="M${x + 5} 89 V${x < 200 ? 117 : 115}" stroke="${farmShade(band, -0.15)}" stroke-width="3"/>`).join('') +
        `<circle cx="200" cy="16" r="24" fill="${band}" ${WI_S}/>`));
    }
  }
  s += '</g>';
  return `<g transform="translate(0 ${WI_KID_DY})">${s}</g>`;
}

/**
 * The bedroom picture (480×360). Every thing in it is tappable.
 * @param {object} look - Supplies a few random colors
 */
function wiRoomSVG(look) {
  const c = look.cloth;
  const L = id => `class="wi-part" data-part="${id}"`;
  let s = '';
  // Wall, wallpaper dots, floor boards, baseboard
  s += `<rect x="0" y="0" width="480" height="246" fill="${look.wall}"/>`;
  for (let y = 18; y < 240; y += 36) {
    for (let x = (y / 36) % 2 ? 30 : 12; x < 480; x += 36) s += `<circle cx="${x}" cy="${y}" r="3" fill="#fff" opacity="0.45"/>`;
  }
  s += `<rect x="0" y="246" width="480" height="114" fill="#deb07a"/>`;
  [268, 296, 328].forEach(y => { s += `<path d="M0 ${y} H480" stroke="#c48e58" stroke-width="2"/>`; });
  s += `<rect x="0" y="240" width="480" height="9" fill="#fff" stroke="#d9cfc4" stroke-width="1.5"/>`;

  // Window with sky, sun and a cloud
  s += `<g ${L('window')}><rect x="40" y="38" width="110" height="102" rx="4" fill="#fff" ${WI_S}/>` +
    `<rect x="48" y="46" width="94" height="86" fill="#aee2ff"/><circle cx="122" cy="68" r="12" fill="#ffd54f"/>` +
    `<path d="M62 104 q0 -12 12 -12 q4 -10 16 -6 q12 0 10 12 q8 2 6 10 h-44 z" fill="#fff"/>` +
    `<path d="M95 46 V132 M48 89 H142" stroke="#fff" stroke-width="6"/><rect x="48" y="46" width="94" height="86" fill="none" stroke="${WI_OL}" stroke-width="2"/>` +
    `<rect x="32" y="138" width="126" height="10" rx="3" fill="#fff" ${WI_S}/></g>`;
  // Curtains on a rod
  s += `<g ${L('curtains')}><path d="M20 30 H170" stroke="${WI_OL}" stroke-width="5" stroke-linecap="round"/>` +
    `<circle cx="18" cy="30" r="6" fill="#f1c40f" ${WI_S}/><circle cx="172" cy="30" r="6" fill="#f1c40f" ${WI_S}/>` +
    `<path d="M24 32 H62 Q54 80 64 118 Q44 128 52 168 H26 Q22 100 24 32 Z" fill="${c.curtains}" ${WI_S}/>` +
    `<path d="M166 32 H128 Q136 80 126 118 Q146 128 138 168 H164 Q168 100 166 32 Z" fill="${c.curtains}" ${WI_S}/>` +
    `<path d="M36 40 Q34 90 38 160 M154 40 Q156 90 152 160" stroke="${farmShade(c.curtains, -0.2)}" stroke-width="3" fill="none"/></g>`;
  // Picture on the wall
  s += `<g ${L('picture')}><rect x="180" y="48" width="58" height="50" rx="3" fill="#d4a017" ${WI_S}/>` +
    `<rect x="187" y="55" width="44" height="36" fill="#e8f8ff"/><path d="M187 91 L202 70 L213 82 L220 74 L231 91 Z" fill="#6ab04c"/>` +
    `<circle cx="222" cy="63" r="5" fill="#ff7f50"/><rect x="187" y="55" width="44" height="36" fill="none" stroke="${WI_OL}" stroke-width="2"/></g>`;
  // Clock
  s += `<g ${L('clock')}><circle cx="282" cy="60" r="27" fill="${c.clock}" ${WI_S}/><circle cx="282" cy="60" r="20" fill="#fff" stroke="${WI_OL}" stroke-width="2"/>` +
    [0, 1, 2, 3].map(i => { const a = i * Math.PI / 2; return `<circle cx="${(282 + 15 * Math.cos(a)).toFixed(1)}" cy="${(60 + 15 * Math.sin(a)).toFixed(1)}" r="2" fill="${WI_OL}"/>`; }).join('') +
    `<path d="M282 60 V47 M282 60 L292 64" stroke="${WI_OL}" stroke-width="3" stroke-linecap="round"/><circle cx="282" cy="60" r="3" fill="#e74c3c"/></g>`;
  // Bookshelf full of books
  let books = '';
  [[100, 136], [146, 182], [192, 228]].forEach(([top, bot], row) => {
    let x = 324;
    let k = row;
    while (x < 372) {
      const w = 7 + ((k * 5) % 6);
      if (x + w > 376) break;
      const h = bot - top - 4 - ((k * 7) % 9);
      books += `<rect x="${x}" y="${bot - h}" width="${w}" height="${h}" rx="1.5" fill="${WI_PALETTE[k % WI_PALETTE.length]}" stroke="${WI_OL}" stroke-width="1.5"/>`;
      x += w + 1;
      k += 3;
    }
  });
  s += `<g ${L('books')}><rect x="316" y="90" width="66" height="156" rx="3" fill="#a66b3d" ${WI_S}/>` +
    `<rect x="322" y="96" width="54" height="144" fill="#7a4a26"/>` + books +
    `<path d="M322 136 H376 M322 182 H376 M322 228 H376" stroke="#a66b3d" stroke-width="5"/></g>`;
  // Door
  s += `<g ${L('door')}><rect x="398" y="68" width="70" height="178" rx="3" fill="${c.door}" ${WI_S}/>` +
    `<rect x="408" y="80" width="50" height="62" rx="3" fill="none" stroke="${farmShade(c.door, -0.25)}" stroke-width="3"/>` +
    `<rect x="408" y="154" width="50" height="78" rx="3" fill="none" stroke="${farmShade(c.door, -0.25)}" stroke-width="3"/>` +
    `<circle cx="410" cy="156" r="6" fill="#f1c40f" ${WI_S}/></g>`;
  // Plant
  s += `<g ${L('plant')}><path d="M284 222 Q262 196 266 176 Q282 190 284 222 M284 222 Q300 192 306 180 Q306 204 284 222 M284 222 Q276 186 290 168 Q296 196 284 222" fill="#43a047" ${WI_S}/>` +
    `<path d="M268 220 H300 L296 254 H272 Z" fill="#d35400" ${WI_S}/><rect x="265" y="216" width="38" height="9" rx="3" fill="#e67e22" ${WI_S}/></g>`;
  // Bed (with blanket), then pillow and teddy on top
  s += `<g ${L('bed')}><rect x="12" y="150" width="24" height="140" rx="10" fill="#a66b3d" ${WI_S}/>` +
    `<rect x="178" y="200" width="18" height="90" rx="8" fill="#a66b3d" ${WI_S}/>` +
    `<rect x="30" y="222" width="152" height="28" rx="6" fill="#fff" ${WI_S}/>` +
    `<rect x="30" y="248" width="152" height="22" rx="4" fill="#a66b3d" ${WI_S}/>` +
    `<path d="M96 214 H176 Q184 214 184 224 V262 Q184 270 176 270 H96 Z" fill="${c.blanket}" ${WI_S}/>` +
    `<path d="M110 222 v40 M126 222 v40 M142 222 v40 M158 222 v40" stroke="${farmShade(c.blanket, 0.35)}" stroke-width="4"/></g>`;
  s += `<g ${L('pillow')}><path d="M40 222 Q38 204 50 202 H86 Q98 204 96 222 Q68 228 40 222 Z" fill="#fdfdfd" ${WI_S}/>` +
    `<path d="M52 210 Q68 214 84 210" stroke="#d6dde3" stroke-width="2.5" fill="none"/></g>`;
  const bear = '#b9773d', bearL = '#e6b98a';
  s += `<g ${L('teddy')}><circle cx="130" cy="174" r="7" fill="${bear}" ${WI_S}/><circle cx="152" cy="174" r="7" fill="${bear}" ${WI_S}/>` +
    `<ellipse cx="141" cy="203" rx="17" ry="15" fill="${bear}" ${WI_S}/><ellipse cx="141" cy="206" rx="9" ry="8" fill="${bearL}"/>` +
    `<circle cx="141" cy="183" r="14" fill="${bear}" ${WI_S}/><ellipse cx="141" cy="188" rx="6.5" ry="5" fill="${bearL}"/>` +
    `<circle cx="136" cy="180" r="2" fill="${WI_OL}"/><circle cx="146" cy="180" r="2" fill="${WI_OL}"/><circle cx="141" cy="186" r="2.2" fill="${WI_OL}"/>` +
    `<path d="M136 195 L141 199 L146 195 L141 192 Z" fill="${look.accent}" stroke="${WI_OL}" stroke-width="1.5"/></g>`;
  // Nightstand table and lamp
  s += `<g ${L('table')}><rect x="204" y="208" width="50" height="58" rx="4" fill="#c58a52" ${WI_S}/>` +
    `<rect x="198" y="200" width="62" height="10" rx="3" fill="#a66b3d" ${WI_S}/>` +
    `<rect x="212" y="224" width="34" height="18" rx="3" fill="none" stroke="${WI_OL}" stroke-width="2"/><circle cx="229" cy="233" r="2.5" fill="${WI_OL}"/>` +
    `<path d="M208 266 V280 M250 266 V280" stroke="${WI_OL}" stroke-width="5" stroke-linecap="round"/></g>`;
  s += `<g ${L('lamp')}><ellipse cx="229" cy="168" rx="34" ry="16" fill="#fff59d" opacity="0.5"/>` +
    `<ellipse cx="229" cy="198" rx="14" ry="4" fill="${farmShade(c.lamp, -0.3)}" ${WI_S}/><rect x="226" y="164" width="6" height="34" fill="#888" stroke="${WI_OL}" stroke-width="1.5"/>` +
    `<path d="M212 138 H246 L256 168 H202 Z" fill="${c.lamp}" ${WI_S}/></g>`;
  // Rug, ball, toy box, chair
  s += `<g ${L('rug')}><ellipse cx="300" cy="318" rx="112" ry="30" fill="${c.rug}" ${WI_S}/>` +
    `<ellipse cx="300" cy="318" rx="84" ry="20" fill="none" stroke="${farmShade(c.rug, 0.45)}" stroke-width="5"/>` +
    `<ellipse cx="300" cy="318" rx="52" ry="11" fill="none" stroke="${farmShade(c.rug, 0.45)}" stroke-width="5"/></g>`;
  s += `<g ${L('toybox')}><rect x="330" y="268" width="68" height="52" rx="4" fill="${c.toybox}" ${WI_S}/>` +
    `<rect x="372" y="250" width="18" height="18" fill="#f1c40f" ${WI_S}/>` +
    `<path d="M346 268 l5 -14 5 14" fill="#e74c3c" ${WI_S}/>` +
    `<rect x="326" y="262" width="76" height="12" rx="4" fill="${farmShade(c.toybox, -0.2)}" ${WI_S}/>` +
    `<path d="M364 290 l4 8 9 1 -6.5 6 1.5 9 -8 -4.5 -8 4.5 1.5 -9 -6.5 -6 9 -1 z" fill="#fff" opacity="0.85"/></g>`;
  s += `<g ${L('ball')}><circle cx="252" cy="310" r="18" fill="#fff" ${WI_S}/>` +
    `<path d="M252 292 A18 18 0 0 1 270 310 L252 310 Z" fill="#e74c3c"/><path d="M252 310 L234 310 A18 18 0 0 0 252 328 Z" fill="#3498db"/>` +
    `<path d="M270 310 A18 18 0 0 1 252 328 L252 310 Z" fill="#f1c40f"/><circle cx="252" cy="310" r="18" fill="none" stroke="${WI_OL}" stroke-width="3"/>` +
    `<circle cx="252" cy="310" r="4" fill="#fff" stroke="${WI_OL}" stroke-width="1.5"/></g>`;
  s += `<g ${L('chair')}><rect x="446" y="196" width="14" height="88" rx="5" fill="${c.chair}" ${WI_S}/>` +
    `<rect x="404" y="270" width="62" height="14" rx="5" fill="${c.chair}" ${WI_S}/>` +
    `<path d="M410 284 V340 M458 284 V340" stroke="${WI_OL}" stroke-width="9" stroke-linecap="round"/>` +
    `<path d="M410 284 V340 M458 284 V340" stroke="${farmShade(c.chair, -0.2)}" stroke-width="4" stroke-linecap="round"/>` +
    `<rect x="402" y="300" width="64" height="40" fill="transparent"/></g>`;
  return s;
}

// ── Rounds ──

/**
 * Sets up a Where Is It? round. Levels: 1 My Face, 2 My Body, 3 Get
 * Dressed, 4 My Room (tap the thing in a picture), 5 What Is It For?
 * (riddles with picture choices). Pictures show the easy words before 3
 * stars and every word after.
 */
function whereisRound() {
  const level = getLevel('whereis');
  if (level >= 4) { wiState = null; wiRiddleRound(); return; }
  const hard = stars >= 3;
  const look = wiPickLook();
  const cols = shuffle(WI_PALETTE);
  look.cloth = {};
  [...WI_CLOTHES, ...WI_ROOM_THINGS, { id: 'blanket' }].forEach((it, i) => { look.cloth[it.id] = cols[i % cols.length]; });
  // Clothes worn together should not share a color
  const outfitCols = shuffle(WI_PALETTE);

  let items, pool, svg, w, h, kind;
  if (level === 0) {
    kind = 'face'; w = 400; h = 300;
    items = WI_FACE_PARTS;
    pool = hard ? items : items.filter(p => p.easy);
    svg = `<rect x="68" y="262" width="264" height="60" rx="30" fill="${look.shirt}" ${WI_S}/>` +
      wiG('neck', true, `<rect x="174" y="226" width="52" height="56" fill="${look.skin}" ${WI_S}/>`) +
      `<path d="M174 268 Q200 284 226 268" fill="none" stroke="${WI_OL}" stroke-width="3" stroke-linecap="round"/>` +
      wiHeadSVG(look, true);
  } else if (level === 1) {
    kind = 'body'; w = 460; h = 440;
    items = WI_BODY_PARTS;
    pool = hard ? items : items.filter(p => p.easy);
    svg = wiKidSVG(look, 'body');
  } else if (level === 2) {
    kind = 'clothes'; w = 460; h = 440;
    const all = hard ? WI_CLOTHES : WI_CLOTHES.filter(c => c.easy);
    const target = wiAny(all);
    const bySlot = slot => all.filter(c => c.slot === slot);
    const outfit = { [target.slot]: target };
    if (!outfit.torso) outfit.torso = wiAny(bySlot('torso').filter(c => !(outfit.legs && c.id === 'dress')));
    if (!outfit.legs && outfit.torso.id !== 'dress') outfit.legs = wiAny(bySlot('legs'));
    if (!outfit.head) outfit.head = wiAny(bySlot('head'));
    if (!outfit.feet) outfit.feet = wiAny(bySlot('feet'));
    // Extras: glasses, scarf, mittens (always enough to number four things)
    const extras = shuffle(['eyes', 'neck', 'hands'].filter(sl => !outfit[sl]));
    extras.forEach(sl => {
      if (Math.random() < (hard ? 0.5 : 0.2) || Object.keys(outfit).length < 4) {
        outfit[sl] = wiAny(WI_CLOTHES.filter(c => c.slot === sl));
      }
    });
    items = Object.values(outfit).map(it => ({ ...it, ...WI_SLOT_SPOTS[it.slot] }));
    items.forEach((it, i) => { look.cloth[it.id] = outfitCols[i % outfitCols.length]; });
    pool = items.filter(it => it.id === target.id);
    svg = wiKidSVG(look, 'clothes', outfit);
  } else {
    kind = 'room'; w = 480; h = 360;
    look.wall = wiAny(['#ffe9d6', '#e3f2fd', '#e8f5e9', '#fff6c9', '#f3e5f5']);
    items = WI_ROOM_THINGS;
    pool = hard ? items : items.filter(p => p.easy);
    svg = wiRoomSVG(look);
  }

  const target = wiAny(pool);
  const distractPool = (level === 2 || hard) ? items : items.filter(p => p.easy);
  const numbered = shuffle([target, ...shuffle(distractPool.filter(p => p.id !== target.id)).slice(0, 3)]);

  // Callout lines from each number to its thing
  let leads = '';
  numbered.forEach(it => {
    if (!it.a) return;
    const dy = (kind === 'body' || kind === 'clothes') ? WI_KID_DY : 0;
    const [ax, ay] = [it.a[0], it.a[1] + dy], [bx, by] = [it.b[0], it.b[1] + dy];
    leads += `<path d="M${bx} ${by} L${ax} ${ay}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.9"/>` +
      `<path d="M${bx} ${by} L${ax} ${ay}" stroke="#6c5ce7" stroke-width="2.5" stroke-dasharray="6 5" stroke-linecap="round"/>` +
      `<circle cx="${ax}" cy="${ay}" r="5" fill="#fff" stroke="#6c5ce7" stroke-width="2.5"/>`;
  });

  let html = `<div class="wi-stage wi-${kind}" id="wi-stage" style="--ar:${(w / h).toFixed(4)}">`;
  html += `<svg class="wi-svg" viewBox="0 0 ${w} ${h}" aria-hidden="true">${svg}<g class="wi-leads">${leads}</g></svg>`;
  numbered.forEach((it, i) => {
    const dy = (kind === 'body' || kind === 'clothes') ? WI_KID_DY : 0;
    const left = (it.b[0] / w * 100).toFixed(2), top = ((it.b[1] + dy) / h * 100).toFixed(2);
    html += `<button class="wi-badge" data-part="${it.id}" style="left:${left}%;top:${top}%" aria-label="${i + 1}">${keycapHTML(String(i + 1))}</button>`;
  });
  html += '</div>';
  extraArea.innerHTML = html;

  const stage = extraArea.querySelector('#wi-stage');
  wiState = { level, stage, items, numbered, target, kind, w, h, oops: {} };
  stage.addEventListener('pointerdown', wiPointer);

  promptEmoji.textContent = '';
  promptText.innerHTML = wiWhere(target, word => `<span class="prompt-highlight wi-word">${word}</span>`) +
    ' <button class="farm-say" aria-label="say again">🔊</button>';
  promptText.querySelector('.farm-say').addEventListener('click', wiSayPrompt);
  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';

  setKeyHint(t('wiHint'));
  setTimeout(() => {
    if (currentGame === 'whereis' && wiState && wiState.stage === stage) wiSayPrompt();
  }, 300);
}

/**
 * Touch/click on the picture: the topmost tappable thing under the finger
 * (a callout badge or a drawn part). Taps on plain background are ignored.
 * @param {PointerEvent} e
 */
function wiPointer(e) {
  if (inputLocked || !wiState) return;
  const el = document.elementFromPoint(e.clientX, e.clientY);
  const hit = el && el.closest && el.closest('.wi-badge, .wi-part');
  if (!hit || !wiState.stage.contains(hit)) return;
  e.preventDefault();
  wiPick(hit.dataset.part);
}

/**
 * Keys in a Where Is It? picture round: 1-4 pick a numbered thing, Space
 * repeats the question.
 * @param {string} key
 */
function handleWhereisKey(key) {
  if (!wiState) return;
  if (key === ' ') { wiSayPrompt(); return; }
  const n = parseInt(key);
  if (n >= 1 && n <= wiState.numbered.length) wiPick(wiState.numbered[n - 1].id);
}

/** Sprinkles a few sparkles at a point on the stage (percent coordinates). */
function wiSparkle(stage, left, top) {
  ['✨', '⭐', '✨', '💫'].forEach((ch, i) => {
    const sp = document.createElement('span');
    sp.className = 'wi-sparkle';
    sp.textContent = ch;
    sp.style.left = left + '%';
    sp.style.top = top + '%';
    const ang = (i / 4) * Math.PI * 2 + 0.4;
    sp.style.setProperty('--dx', (Math.cos(ang) * 46).toFixed(0) + 'px');
    sp.style.setProperty('--dy', (Math.sin(ang) * 46).toFixed(0) + 'px');
    stage.appendChild(sp);
    setTimeout(() => sp.remove(), 1200);
  });
}

/**
 * Checks a picked thing. Right: it glows and sparkles, a star is earned,
 * and the child hears something to do ("Touch your nose!") or a fact.
 * Wrong: it wiggles and is named ("That's the ear! Where is the nose?").
 * @param {string} id
 */
function wiPick(id) {
  if (inputLocked || !wiState) return;
  const st = wiState;
  const item = st.items.find(it => it.id === id);
  if (!item) return;
  const parts = st.stage.querySelectorAll(`.wi-part[data-part="${id}"]`);
  const badge = st.stage.querySelector(`.wi-badge[data-part="${id}"]`);
  const keycap = badge && badge.querySelector('.keycap');
  if (keycap) {
    keycap.classList.add('pressed-anim');
    setTimeout(() => keycap.classList.remove('pressed-anim'), 150);
  }

  if (id === st.target.id) {
    inputLocked = true;
    parts.forEach(p => p.classList.add('wi-yes'));
    if (badge) badge.classList.add('wi-badge-yes');
    st.stage.classList.add('wi-happy');
    const dy = (st.kind === 'body' || st.kind === 'clothes') ? WI_KID_DY : 0;
    const pt = item.a || item.b;
    wiSparkle(st.stage, pt[0] / st.w * 100, (pt[1] + dy) / st.h * 100);
    Audio_.correct();
    showCelebration();
    earnStar();
    setTimeout(() => Audio_.speak(wiYesSpeech(item)), 400);
    setTimeout(() => {
      Audio_.celebration();
      if (stars < MAX_STARS) {
        setTimeout(() => {
          if (currentGame === 'whereis' && wiState === st) {
            inputLocked = false;
            nextRound();
          }
        }, 2300);
      }
    }, 900);
  } else {
    if (st.oops[id]) return; // ignore rapid repeat taps on the same thing
    st.oops[id] = true;
    parts.forEach(p => p.classList.add('wi-no'));
    if (badge) badge.classList.add('wi-badge-no');
    Audio_.wrong();
    resetStreak();
    setTimeout(() => Audio_.speak(wiThatIs(item) + ' ' + wiWhere(st.target)), 300);
    setTimeout(() => {
      st.oops[id] = false;
      parts.forEach(p => p.classList.remove('wi-no'));
      if (badge) badge.classList.remove('wi-badge-no');
    }, 900);
  }
}

/** Ends a Where Is It? session (called from goHome). */
function wiEndSession() {
  wiState = null;
}

/**
 * Level 5 — What Is It For? A riddle ("What do we see with?") and four
 * picture choices from the body, clothes and home.
 */
function wiRiddleRound() {
  const r = wiAny(WI_RIDDLES);
  const answer = WI_THINGS[r.ans];
  const avoid = r.avoid || [];
  const others = shuffle(Object.keys(WI_THINGS).filter(k => k !== r.ans && !avoid.includes(k))).slice(0, 3).map(k => WI_THINGS[k]);
  const options = shuffle([answer, ...others]);
  const correctIdx = options.indexOf(answer);
  const q = lang === 'pt' ? r.ptQ : r.q;

  promptEmoji.textContent = '🤔';
  promptText.textContent = q;
  extraArea.innerHTML = '';
  activeKeyMap = {};
  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';
  options.forEach((opt, i) => {
    const keyNum = String(i + 1);
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.dataset.key = keyNum;
    btn.innerHTML = '<span class="choice-visual">' + opt.emoji + '</span>' + bilingualLabel(opt.en, opt.pt) +
      '<span class="choice-keycap">' + keycapHTML(keyNum) + '</span>';
    btn.addEventListener('click', () => handleAnswer(i, correctIdx));
    choicesEl.appendChild(btn);
    activeKeyMap[keyNum] = i;
  });
  correctKey = String(correctIdx + 1);
  setKeyHint(q);
  setTimeout(() => Audio_.speak(q), 300);
}
