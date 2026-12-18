// ============================================
// Game Engine — Navigation, State, Utils, Answer Handler, Keyboard
// ============================================

// ── DOM References ──

/** @type {HTMLElement} */
const homeScreen = document.getElementById('home');

/** @type {HTMLElement} */
const gameScreen = document.getElementById('game');

/** @type {HTMLElement} */
const promptEmoji = document.getElementById('prompt-emoji');

/** @type {HTMLElement} */
const promptText = document.getElementById('prompt-text');

/** @type {HTMLElement} */
const choicesEl = document.getElementById('choices');

/** @type {HTMLElement} */
const extraArea = document.getElementById('extra-area');

/** @type {HTMLElement} */
const starsBar = document.getElementById('stars-bar');

/** @type {HTMLElement} */
const streakBadge = document.getElementById('streak-badge');

/** @type {HTMLElement} */
const keyHintBar = document.getElementById('key-hint-bar');

/** @type {HTMLElement} */
const keyHintText = document.getElementById('key-hint-text');

/** @type {HTMLElement} */
const backBtn = document.getElementById('back-btn');

// ── State ──

/** @type {string|null} Currently active game mode name, or null when on home screen */
let currentGame = null;

/** @type {number} Stars earned in the current game session (0-10) */
let stars = 0;

/** @type {number} Current consecutive-correct-answer streak */
let streak = 0;

/** @type {boolean} When true, keyboard/click input is ignored (during answer animations) */
let inputLocked = false;

/** @type {number} Number of stars needed to complete a game session */
const MAX_STARS = 5;

/**
 * Maps keyboard key strings to choice indices for the current round.
 * For Words mode, -1 = correct letter, -2 = wrong letter.
 * @type {Object<string, number>}
 */
let activeKeyMap = {};

/** @type {string|null} The key string for the correct answer in the current round */
let correctKey = null;

// ── Round Replay (progress tracking / retry) ──

/**
 * Metadata describing how the current round was generated. Rounds are
 * generated synchronously from Math.random, which nextRound() swaps for a
 * seeded PRNG — so game + level + seed + stars fully determine a round's
 * content and any round can be rebuilt later, idempotently.
 * @type {{game: string, level: number, seed: number, stars: number, retryId: string|null}|null}
 */
let currentRoundMeta = null;

/**
 * When set, the next round replays this recorded mistake instead of
 * generating a fresh random round. Consumed (cleared) by nextRound().
 * @type {{id: string, game: string, level: number, seed: number, stars: number, word: string|null}|null}
 */
let pendingRetry = null;

/**
 * Level override for retry practice sessions, so a mistake replays at the
 * level it was made on without changing the saved level. Cleared by goHome().
 * @type {{game: string, level: number}|null}
 */
let levelOverride = null;

/**
 * Returns a deterministic pseudo-random generator (mulberry32) producing
 * numbers in [0, 1). Stands in for Math.random during round generation.
 * @param {number} seed
 * @returns {() => number}
 */
function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
        a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

// ── Level System ──

/**
 * Level definitions per game. The level picker maps keys 1-N to the
 * entries, so a game can have any number of levels (9 max).
 * Games without entries here have no level selection (single difficulty).
 * @type {Object<string, Array<{name: string, ptName: string, desc: string, ptDesc: string, emoji: string}>>}
 */
const GAME_LEVELS = {
    animals: [
        { name: 'Who Says?', ptName: 'Quem Faz?', desc: 'Hear a sound, pick the animal', ptDesc: 'Ouça o som, escolha o bicho', emoji: '🔊' },
        { name: 'Animal Farm', ptName: 'Fazenda dos Bichos', desc: 'Touch the animal that makes the sound!', ptDesc: 'Toque no bicho que faz o som!', emoji: '🐮' },
    ],
    count: [
        { name: 'Count Things', ptName: 'Contar', desc: 'Count 1-10', ptDesc: 'Conte 1-10', emoji: '🔢' },
        { name: 'Moving Mix', ptName: 'Mistura', desc: 'Count one kind!', ptDesc: 'Conte um tipo!', emoji: '🦋' },
        { name: 'Shape Count', ptName: 'Formas', desc: 'Shapes & sides', ptDesc: 'Formas e lados', emoji: '📐' },
    ],
    geometry: [
        { name: 'Sides', ptName: 'Lados', desc: 'How many sides?', ptDesc: 'Quantos lados?', emoji: '📏' },
        { name: 'Corners & More', ptName: 'Cantos', desc: 'Corners + matching', ptDesc: 'Cantos + combinar', emoji: '🔶' },
        { name: 'Shape Expert', ptName: 'Expert', desc: 'All types!', ptDesc: 'Todos os tipos!', emoji: '🏆' },
    ],
    colors: [
        { name: 'Basic Colors', ptName: 'B\u00E1sicas', desc: '8 colors', ptDesc: '8 cores', emoji: '🖍️' },
        { name: 'More Colors', ptName: 'Mais Cores', desc: '24 colors', ptDesc: '24 cores', emoji: '🎨' },
        { name: 'Color Expert', ptName: 'Expert', desc: '24 + name the color', ptDesc: '24 + nomeie a cor', emoji: '🌈' },
    ],
    korean: [
        { name: 'Match Picture', ptName: 'Combinar Figura', desc: 'See Korean, pick picture', ptDesc: 'Veja coreano, escolha figura', emoji: '🖼️' },
        { name: 'What It Means', ptName: 'O Que Significa', desc: 'Hear a phrase, pick the meaning', ptDesc: 'Ouça a frase, escolha o sentido', emoji: '💬' },
        { name: 'Ask Nicely', ptName: 'Peça Com Jeito', desc: 'Build a "___ please" sentence', ptDesc: 'Monte uma frase "___ por favor"', emoji: '🙏' },
        { name: 'Colors & Numbers', ptName: 'Cores e Números', desc: 'Colors + counting 1-5', ptDesc: 'Cores + contar 1-5', emoji: '🌈' },
        { name: 'My Body & Actions', ptName: 'Corpo e Ações', desc: 'Body parts + doing words', ptDesc: 'Partes do corpo + ações', emoji: '🙆' },
        { name: 'Say It in Korean', ptName: 'Fale em Coreano', desc: 'Pick the Korean word', ptDesc: 'Escolha a palavra coreana', emoji: '🗣️' },
    ],
    numberfun: [
        { name: 'More or Fewer', ptName: 'Mais ou Menos', desc: 'Which side has more?', ptDesc: 'Qual lado tem mais?', emoji: '⚖️' },
        { name: 'One More, One Less', ptName: 'Um a Mais', desc: '+1 and −1 on the line', ptDesc: '+1 e −1 na linha', emoji: '🐾' },
        { name: 'Make 5 & 10', ptName: 'Fazer 5 e 10', desc: 'Fill the frame!', ptDesc: 'Complete o quadro!', emoji: '🖐️' },
    ],
    takeaway: [
        { name: 'Munch Munch', ptName: 'Nham Nham', desc: 'Someone ate a few!', ptDesc: 'Alguém comeu!', emoji: '🦖' },
        { name: 'Minus', ptName: 'Menos', desc: '5 − 2 = ?', ptDesc: '5 − 2 = ?', emoji: '➖' },
        { name: 'Plus or Minus', ptName: 'Mais ou Menos', desc: 'Mixed + and −', ptDesc: '+ e − misturados', emoji: '🎲' },
    ],
    fixword: [
        { name: 'First Letter', ptName: 'Primeira Letra', desc: 'Type the starting letter', ptDesc: 'Digite a primeira letra', emoji: '🅰️' },
        { name: 'Any Letter', ptName: 'Qualquer Letra', desc: 'One letter is hiding', ptDesc: 'Uma letra sumiu', emoji: '🔍' },
        { name: 'Two Letters', ptName: 'Duas Letras', desc: 'Two letters are hiding', ptDesc: 'Duas letras sumiram', emoji: '🧩' },
    ],
    wordsearch: [
        { name: 'Across', ptName: 'Na Linha', desc: 'Which row hides it?', ptDesc: 'Qual linha esconde?', emoji: '➡️' },
        { name: 'Across & Down', ptName: 'Linha e Coluna', desc: 'Rows and columns!', ptDesc: 'Linhas e colunas!', emoji: '⬇️' },
        { name: 'Tricky Twin', ptName: 'Pegadinha', desc: 'A look-alike word hides too!', ptDesc: 'Uma palavra parecida se esconde!', emoji: '🕵️' },
    ],
    portuguese: [
        { name: 'Match Picture', ptName: 'Combinar Figura', desc: 'Hear Portuguese, pick picture', ptDesc: 'Ouça e escolha a figura', emoji: '🖼️' },
        { name: 'What It Means', ptName: 'O Que Significa', desc: 'Hear a phrase, pick the meaning', ptDesc: 'Ouça a frase, escolha o sentido', emoji: '💬' },
        { name: 'Ask Nicely', ptName: 'Peça Com Jeito', desc: 'Build a "___ por favor" request', ptDesc: 'Monte "___ por favor"', emoji: '🙏' },
        { name: 'Colors & Numbers', ptName: 'Cores e Números', desc: 'Colors + counting 1-5', ptDesc: 'Cores + contar 1-5', emoji: '🌈' },
        { name: 'My Body & Actions', ptName: 'Corpo e Ações', desc: 'Body parts + doing words', ptDesc: 'Partes do corpo + ações', emoji: '🙆' },
        { name: 'Say It in Portuguese', ptName: 'Fale em Português', desc: 'Pick the Portuguese word', ptDesc: 'Escolha a palavra', emoji: '🗣️' },
    ],
    farm: [
        { name: 'Little Farm', ptName: 'Fazendinha', desc: '3 slow animals', ptDesc: '3 animais devagar', emoji: '🐣' },
        { name: 'Busy Farm', ptName: 'Fazenda Agitada', desc: 'Listen for color AND animal!', ptDesc: 'Ouça a cor E o animal!', emoji: '🐄' },
        { name: 'Crazy Farm', ptName: 'Fazenda Maluca', desc: 'Speedy look-alike twins!', ptDesc: 'Gêmeos rápidos!', emoji: '🌪️' },
    ],
    balloons: [
        { name: 'Balloon Party', ptName: 'Festa dos Balões', desc: 'Just 3 colors', ptDesc: 'Só 3 cores', emoji: '🎈' },
        { name: 'Rainbow Sky', ptName: 'Céu Arco-Íris', desc: 'Lots of colors!', ptDesc: 'Muitas cores!', emoji: '🌈' },
        { name: 'Tricky Twins', ptName: 'Cores Gêmeas', desc: 'Look-alike colors, fast!', ptDesc: 'Cores parecidas, rápido!', emoji: '⚡' },
    ],
    puzzle: [
        { name: 'Two Halves', ptName: 'Duas Metades', desc: '2 big pieces', ptDesc: '2 peças grandes', emoji: '🌓' },
        { name: 'Four Pieces', ptName: 'Quatro Peças', desc: '4 pieces + picture guide', ptDesc: '4 peças + figura guia', emoji: '🟦' },
        { name: 'Six Pieces', ptName: 'Seis Peças', desc: '6 pieces + picture guide', ptDesc: '6 peças + figura guia', emoji: '🧩' },
        { name: 'Nine Pieces', ptName: 'Nove Peças', desc: '9 pieces, faint guide', ptDesc: '9 peças, guia clarinho', emoji: '🔍' },
        { name: 'Twelve Pieces', ptName: 'Doze Peças', desc: '12 pieces, no guide!', ptDesc: '12 peças, sem guia!', emoji: '🏆' },
    ],
    trace: [
        { name: 'Lines & Curves', ptName: 'Linhas e Curvas', desc: 'Lines, waves & zigzags', ptDesc: 'Linhas, ondas e zigue-zagues', emoji: '〰️' },
        { name: 'Shapes', ptName: 'Formas', desc: 'Circle, square, star…', ptDesc: 'Círculo, quadrado, estrela…', emoji: '⭐' },
        { name: 'Numbers', ptName: 'Números', desc: 'Trace 0-9', ptDesc: 'Trace 0-9', emoji: '🔢' },
        { name: 'Big Letters', ptName: 'Letras Grandes', desc: 'A B C', ptDesc: 'A B C', emoji: '🔠' },
        { name: 'Little Letters', ptName: 'Letras Pequenas', desc: 'a b c', ptDesc: 'a b c', emoji: '🔡' },
    ],
    piano: [
        { name: 'Follow the Lights', ptName: 'Siga as Luzes', desc: 'Tap the glowing keys', ptDesc: 'Toque nas teclas que brilham', emoji: '🌟' },
        { name: 'Color Notes', ptName: 'Notas Coloridas', desc: 'Match the note colors', ptDesc: 'Combine as cores das notas', emoji: '🎨' },
        { name: 'Copy Me', ptName: 'Repita Comigo', desc: 'The parrot plays, you copy!', ptDesc: 'O papagaio toca, você repete!', emoji: '🦜' },
        { name: 'Free Play', ptName: 'Toque Livre', desc: 'Play anything + song box', ptDesc: 'Toque à vontade + caixinha de músicas', emoji: '🎹' },
    ],
    whereis: [
        { name: 'My Face', ptName: 'Meu Rosto', desc: 'Nose, eyes, ears…', ptDesc: 'Nariz, olhos, orelhas…', emoji: '😊' },
        { name: 'My Body', ptName: 'Meu Corpo', desc: 'Head, shoulders, knees & toes', ptDesc: 'Cabeça, ombro, joelho e pé', emoji: '🙆' },
        { name: 'Get Dressed', ptName: 'Roupas', desc: 'Hats, shirts, shoes…', ptDesc: 'Chapéu, camiseta, sapato…', emoji: '👕' },
        { name: 'My Room', ptName: 'Meu Quarto', desc: 'Bed, lamp, door…', ptDesc: 'Cama, abajur, porta…', emoji: '🛏️' },
        { name: 'What Is It For?', ptName: 'Pra Que Serve?', desc: 'What do we see with?', ptDesc: 'Com o que a gente vê?', emoji: '🤔' },
    ],
    school: [
        { name: 'Get Dressed', ptName: 'Vestir a Roupa', desc: 'Put on your clothes!', ptDesc: 'Coloque a roupa!', emoji: '👕' },
        { name: 'Morning Steps', ptName: 'Rotina da Manhã', desc: 'What comes next?', ptDesc: 'O que vem depois?', emoji: '🪥' },
        { name: 'Pack Your Bag', ptName: 'Arrumar a Mochila', desc: 'What goes to school?', ptDesc: 'O que vai pra escola?', emoji: '🎒' },
        { name: 'Weather Ready', ptName: 'Roupa do Tempo', desc: 'Sun, rain or snow?', ptDesc: 'Sol, chuva ou neve?', emoji: '☂️' },
    ],
    xmas: [
        { name: 'Trim the Tree', ptName: 'Enfeite a Árvore', desc: 'Colors + counting', ptDesc: 'Cores + contar', emoji: '🎄' },
        { name: 'Twinkle Lights', ptName: 'Pisca-Pisca', desc: 'Which light comes next?', ptDesc: 'Qual luzinha vem depois?', emoji: '💡' },
        { name: 'Build a Snowman', ptName: 'Boneco de Neve', desc: 'Big, medium, small!', ptDesc: 'Grande, médio, pequeno!', emoji: '⛄' },
        { name: 'Jingle Bells', ptName: 'Sininhos', desc: 'Listen, then ring them back', ptDesc: 'Ouça e toque igual', emoji: '🔔' },
        { name: "Santa's Sleigh", ptName: 'Trenó do Papai Noel', desc: 'Numbers: find the house!', ptDesc: 'Números: ache a casa!', emoji: '🛷' },
    ],
};

/**
 * Saved level per game. Loaded from localStorage on startup.
 * @type {Object<string, number>}
 */
let gameLevels = {};

/** @type {boolean} True when the level picker is showing */
let levelPicking = false;

/** @type {string|null} Game being picked for in level picker */
let levelPickingGame = null;

/** Load saved levels from localStorage */
function loadLevels() {
    try {
        const saved = localStorage.getItem('gameLevels');
        if (saved) gameLevels = JSON.parse(saved);
    } catch (_) { /* ignore */ }
}
loadLevels();

/** Save levels to localStorage */
function saveLevels() {
    try { localStorage.setItem('gameLevels', JSON.stringify(gameLevels)); } catch (_) { /* ignore */ }
}

/**
 * Returns the current level (0-indexed) for a game.
 * @param {string} game
 * @returns {number}
 */
function getLevel(game) {
    if (levelOverride && levelOverride.game === game) return levelOverride.level;
    return gameLevels[game] || 0;
}

// ============================================
// Navigation
// ============================================

/** Returns to the home screen, resetting all game state. */
function goHome() {
    Audio_.tap();
    clearTimeout(finaleTimer);
    finaleTimer = null;
    homeScreen.classList.add('active');
    gameScreen.classList.remove('active');
    keyHintBar.style.display = 'none';
    currentGame = null;
    levelPicking = false;
    levelPickingGame = null;
    activeKeyMap = {};
    correctKey = null;
    currentRoundMeta = null;
    pendingRetry = null;
    levelOverride = null;
    TouchKB.hide();
    if (typeof wordCarouselTimer !== 'undefined') clearInterval(wordCarouselTimer);
    if (typeof farmEndSession === 'function') farmEndSession();
    if (typeof balloonEndSession === 'function') balloonEndSession();
    if (typeof pzEndSession === 'function') pzEndSession();
    if (typeof ducksEndSession === 'function') ducksEndSession();
    if (typeof busEndSession === 'function') busEndSession();
    if (typeof feedEndSession === 'function') feedEndSession();
    if (typeof goodnightEndSession === 'function') goodnightEndSession();
    if (typeof pigsEndSession === 'function') pigsEndSession();
    if (typeof trEndSession === 'function') trEndSession();
    if (typeof pnEndSession === 'function') pnEndSession();
    if (typeof wiEndSession === 'function') wiEndSession();
    if (typeof scEndSession === 'function') scEndSession();
    if (typeof xmasEndSession === 'function') xmasEndSession();
    if (typeof teethEndSession === 'function') teethEndSession();
    Audio_.stopMusic();
    updateHomeLevelBadges();
    startHomeTips();
}

// ============================================
// Language Toggle
// ============================================

/** @type {HTMLElement} */
const langBtn = document.getElementById('lang-btn');

/** Toggles the language between EN and PT and refreshes the UI. */
function toggleLang() {
    lang = lang === 'en' ? 'pt' : 'en';
    Audio_.tap();
    updateLangUI();
    if (currentGame) {
        // A puzzle (or a Christmas round) in progress just re-labels instead of starting over
        if (currentGame === 'puzzle' && typeof pzRelabel === 'function') pzRelabel();
        // …and so does a figure being traced
        else if (currentGame === 'trace' && typeof trRelabel === 'function') trRelabel();
        else if (currentGame === 'xmas' && typeof xmasRelabel === 'function') xmasRelabel();
        // The self-contained games may re-label in place too (ducksRelabel, busRelabel, feedRelabel, goodnightRelabel, pigsRelabel)
        else if (typeof window[currentGame + 'Relabel'] === 'function') window[currentGame + 'Relabel']();
        else nextRound();
    }
}

/** Updates all language-dependent UI elements: button text, home card labels, tips. */
function updateLangUI() {
    langBtn.textContent = lang === 'pt' ? '\uD83C\uDDE7\uD83C\uDDF7' : '\uD83C\uDDFA\uD83C\uDDF8';
    // Update home card labels
    const names = t('gameNames');
    document.querySelectorAll('.game-card').forEach(card => {
        const game = card.dataset.game;
        const label = card.querySelector('.card-label');
        if (label && names[game]) label.textContent = names[game];
    });
    // Update level badges on home cards
    updateHomeLevelBadges();
    // Update back button text
    const backText = backBtn.querySelector('span:last-child');
    if (backText) backText.textContent = t('back');
    // Re-render the progress screen if it's open
    const progressEl = document.getElementById('progress');
    if (progressEl && progressEl.classList.contains('active') && typeof renderProgressScreen === 'function') {
        renderProgressScreen();
    }
    // Restart home tips with new language
    startHomeTips();
}

/** Shows level badges on home screen cards for games that have levels. */
function updateHomeLevelBadges() {
    document.querySelectorAll('.game-card').forEach(card => {
        const game = card.dataset.game;
        let badge = card.querySelector('.card-level-badge');
        if (GAME_LEVELS[game]) {
            const lvl = getLevel(game);
            const lvlData = GAME_LEVELS[game][lvl];
            const text = lvlData.emoji;
            if (!badge) {
                badge = document.createElement('span');
                badge.className = 'card-level-badge';
                card.appendChild(badge);
            }
            badge.textContent = text;
        } else if (badge) {
            badge.remove();
        }
    });
}

langBtn.addEventListener('click', toggleLang);

// Back button click support (mobile)
backBtn.addEventListener('click', goHome);

// Home screen click support
document.querySelectorAll('.game-card').forEach(card => {
    card.addEventListener('click', () => {
        Audio_.tap();
        startGame(card.dataset.game);
    });
});

// Rotating home subtitle
let homeTipIdx = 0;
let homeTipTimer = null;
const homeSubtitle = document.querySelector('.home-subtitle');

/** Cycles the home subtitle text every 3 seconds, using current language. */
function startHomeTips() {
    clearInterval(homeTipTimer);
    const tips = t('homeTips');
    homeTipIdx = 0;
    homeSubtitle.textContent = tips[0];
    homeTipTimer = setInterval(() => {
        homeTipIdx = (homeTipIdx + 1) % tips.length;
        homeSubtitle.style.opacity = '0';
        setTimeout(() => {
            homeSubtitle.textContent = t('homeTips')[homeTipIdx];
            homeSubtitle.style.opacity = '1';
        }, 300);
    }, 3500);
}
startHomeTips();
updateHomeLevelBadges();

/**
 * Starts a new game session for the given game mode.
 * @param {string} game - Game mode identifier (e.g. 'colors', 'words')
 */
/**
 * Maps game mode identifiers to their theme colors.
 * @type {Object<string, string>}
 */
const GAME_TINTS = {
    colors: '#ff6b9d', shapes: '#c44dff', count: '#4dc9f6', letters: '#2ecc71',
    animals: '#f1c40f', math: '#e67e22', words: '#1abc9c', patterns: '#e056a0',
    rhymes: '#3dc1d3', memory: '#fd79a8', opposites: '#5DADE2', reading: '#e17055', geometry: '#E8A0BF', korean: '#C0392B',
    numberfun: '#6c5ce7', takeaway: '#16a085', fixword: '#a29bfe', portuguese: '#009c3b',
    wordsearch: '#a3cb38', farm: '#d35400', balloons: '#ff4757', puzzle: '#0984e3',
    trace: '#ffb142',
    whereis: '#ff7f50',
    school: '#f59f00',
    xmas: '#d62828', piano: '#f368e0',
    ducks: '#22b8cf', bus: '#f39c12', feed: '#20bf6b', goodnight: '#3c40c6',
    teeth: '#3ae0c8',
    pigs: '#ff8fab',
};

function startGame(game) {
    clearInterval(homeTipTimer);

    // If this game has levels, show the level picker first
    // (retries skip it — the mistake already knows its level)
    if (GAME_LEVELS[game] && !levelPicking && !pendingRetry) {
        showLevelPicker(game);
        return;
    }
    levelPicking = false;

    currentGame = game;
    if (typeof Progress !== 'undefined') Progress.recordPlay(game);
    stars = 0;
    streak = 0;
    renderStars();
    updateStreak();
    homeScreen.classList.remove('active');
    gameScreen.classList.add('active');
    gameScreen.style.setProperty('--game-tint', GAME_TINTS[game] || 'transparent');
    keyHintBar.style.display = 'flex';
    extraArea.innerHTML = '';
    nextRound();
}

/**
 * Shows the level picker overlay on the home screen for games with levels.
 * @param {string} game - Game mode identifier
 */
function showLevelPicker(game) {
    levelPicking = true;
    levelPickingGame = game;
    const levels = GAME_LEVELS[game];
    const currentLvl = getLevel(game);
    const tint = GAME_TINTS[game] || '#4dc9f6';

    // Build level picker HTML inside extraArea on the game screen
    // We'll use the home screen with an overlay
    let html = '<div class="level-picker">';
    html += `<div class="level-title">${lang === 'pt' ? 'Escolha o n\u00EDvel' : 'Pick a level'}</div>`;
    levels.forEach((lvl, i) => {
        const selected = i === currentLvl ? ' level-selected' : '';
        const name = lang === 'pt' ? lvl.ptName : lvl.name;
        const desc = lang === 'pt' ? lvl.ptDesc : lvl.desc;
        html += `<button class="level-btn${selected}" data-level="${i}" style="--lvl-tint: ${tint}">`;
        html += `<span class="level-keycap">${keycapHTML(String(i + 1), i === currentLvl ? 'active-key' : '')}</span>`;
        html += `<span class="level-emoji">${lvl.emoji}</span>`;
        html += `<span class="level-info"><span class="level-name">${name}</span><span class="level-desc">${desc}</span></span>`;
        html += `</button>`;
    });
    if (game === 'balloons' && typeof balloonSpeedPickerHTML === 'function') html += balloonSpeedPickerHTML();
    html += `<div class="level-esc">${keycapHTML('Esc', 'small')} ${lang === 'pt' ? 'Voltar' : 'Back'}</div>`;
    html += '</div>';

    // Show on game screen temporarily
    homeScreen.classList.remove('active');
    gameScreen.classList.add('active');
    gameScreen.style.setProperty('--game-tint', tint);
    keyHintBar.style.display = 'none';

    // Use prompt area + extra area for the picker
    promptEmoji.textContent = '';
    promptText.innerHTML = '';
    choicesEl.innerHTML = '';
    extraArea.innerHTML = html;

    // Click handlers for level buttons
    extraArea.querySelectorAll('.level-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const lvl = parseInt(btn.dataset.level);
            gameLevels[game] = lvl;
            saveLevels();
            Audio_.tap();
            startGame(game);
        });
    });

    if (game === 'balloons' && typeof balloonRenderSpeedRow === 'function') { balloonRenderSpeedRow(); balloonRenderNumRow(); }

    setKeyHint(lang === 'pt' ? 'Aperte 1-' + levels.length + ' para escolher!' : 'Press 1-' + levels.length + ' to pick!');
    keyHintBar.style.display = 'flex';
}

// ============================================
// Progress
// ============================================

/** Renders the star progress bar in the top bar. */
function renderStars() {
    starsBar.innerHTML = '';
    for (let i = 0; i < MAX_STARS; i++) {
        const s = document.createElement('span');
        s.className = 'star' + (i < stars ? ' earned' : '');
        s.textContent = '\u2B50';
        starsBar.appendChild(s);
    }
}

/** Updates the streak badge visibility, count, and fire animation at 5+. */
function updateStreak() {
    if (streak >= 3) {
        streakBadge.textContent = '\uD83D\uDD25 ' + streak;
        streakBadge.classList.add('show');
        if (streak >= 5) {
            streakBadge.classList.add('on-fire');
        } else {
            streakBadge.classList.remove('on-fire');
        }
    } else {
        streakBadge.classList.remove('show');
        streakBadge.classList.remove('on-fire');
    }
}

/** @type {number|null} Pending grand-finale / auto-return-home timeout */
let finaleTimer = null;

/**
 * Awards one star and increments the streak.
 * If all stars are earned, speaks congratulations and returns home.
 */
function earnStar() {
    if (typeof Progress !== 'undefined' && currentRoundMeta && currentRoundMeta.game === currentGame) {
        Progress.recordCorrect(currentRoundMeta, describeRound());
    }
    if (stars < MAX_STARS) {
        stars++;
        renderStars();
    }
    streak++;
    updateStreak();
    if (stars >= MAX_STARS) {
        if (typeof Progress !== 'undefined') Progress.recordFinale(currentGame);
        // Goodnight Farm ends with its own calm, quiet bedtime finale
        if (currentGame === 'goodnight' && typeof goodnightFinale === 'function') {
            goodnightFinale();
            return;
        }
        // Tracked so leaving early (Esc) can't let a stale finale yank the
        // player out of the next game they start
        const game = currentGame;
        finaleTimer = setTimeout(() => {
            if (currentGame !== game) return;
            showGrandFinale();
            Audio_.celebration();
            Audio_.speak(t('allStars'));
            finaleTimer = setTimeout(goHome, 3000);
        }, 1200);
    }
}

/**
 * Resets the streak counter to zero. Called exactly once per wrong answer
 * by every game mode, so it doubles as the shared mistake-recording hook.
 * Memory is excluded — flipping a non-matching pair is normal gameplay.
 */
function resetStreak() {
    streak = 0;
    updateStreak();
    if (typeof Progress !== 'undefined' && currentGame && currentGame !== 'memory' &&
        currentRoundMeta && currentRoundMeta.game === currentGame) {
        Progress.recordWrong(currentRoundMeta, describeRound());
    }
}

/**
 * Describes the current round for the progress log: a short label plus an
 * emoji. The free-typing games are labelled with their word (and Words
 * stores it so a retry can jump straight back into spelling that word);
 * everything else falls back to the on-screen prompt.
 * @returns {{label: string, emoji: string, word?: string}}
 */
function describeRound() {
    if (currentGame === 'words' && typeof currentWordData !== 'undefined' && currentWordData) {
        return { label: currentWordData.word, emoji: currentWordData.emoji, word: currentWordData.word };
    }
    if (currentGame === 'fixword' && typeof fixWordData !== 'undefined' && fixWordData) {
        return { label: fixWordData.word, emoji: fixWordData.emoji };
    }
    if (currentGame === 'wordsearch' && typeof wsState !== 'undefined' && wsState) {
        return { label: wsState.target.word, emoji: wsState.target.emoji };
    }
    if (typeof farmState !== 'undefined' && farmState && farmState.game === currentGame) {
        const a = farmState.animals[farmState.targetIdx];
        // Animal Farm level: the sound is the question (the emoji would give it away)
        if (farmState.mode === 'sound') return { label: `${t('whoSays')} "${farmSound(a.kind)}"?`, emoji: '🔊' };
        return { label: farmName(a.kind, a.color).phrase, emoji: a.kind.emoji };
    }
    if (currentGame === 'balloons' && typeof balloonState !== 'undefined' && balloonState) {
        return { label: balloonColorPhrase(balloonState.target), emoji: '🎈' };
    }
    if (currentGame === 'whereis' && typeof wiState !== 'undefined' && wiState) {
        return { label: wiWord(wiState.target), emoji: GAME_LEVELS.whereis[wiState.level].emoji };
    }
    if (currentGame === 'xmas' && typeof xmasState !== 'undefined' && xmasState) {
        return xmasDescribe();
    }
    if (currentGame === 'puzzle' && typeof pzState !== 'undefined' && pzState) {
        return { label: lang === 'pt' ? pzState.def.pt : pzState.def.name, emoji: pzState.def.emoji };
    }
    if (currentGame === 'ducks' && typeof duckState !== 'undefined' && duckState) {
        return duckState.level === 2 ? { label: t('duckWhere'), emoji: '🙈' } : { label: t('gameNames').ducks, emoji: '🦆' };
    }
    if (currentGame === 'bus' && typeof busState !== 'undefined' && busState) {
        const part = busState.level === 1 ? busState.parts[busTarget()] : null;
        return part ? { label: busTxt(part).where, emoji: part.emoji || '🚌' } : { label: t('gameNames').bus, emoji: '🚌' };
    }
    if (currentGame === 'feed' && typeof feedState !== 'undefined' && feedState) {
        return { label: (promptText.textContent || '').trim().slice(0, 60), emoji: feedState.friend.emoji };
    }
    if (currentGame === 'goodnight' && typeof gnState !== 'undefined' && gnState) {
        return { label: t('gameNames').goodnight, emoji: '🌙' };
    }
    if (currentGame === 'pigs' && typeof pigsState !== 'undefined' && pigsState) {
        return pigsDescribe();
    }
    if (currentGame === 'trace' && typeof trState !== 'undefined' && trState) {
        return { label: trLabel(trState.pool, trState.fig), emoji: trState.fig.icon || '✏️' };
    }
    // Piano mistakes key on the song, so replaying one jumps into that song
    if (currentGame === 'piano' && typeof pnState !== 'undefined' && pnState && pnState.song) {
        return { label: pnTitle(pnState.song), emoji: pnState.song.emoji, word: pnState.song.id };
    }
    if (currentGame === 'school' && typeof schoolState !== 'undefined' && schoolState) {
        return { label: schoolState.desc.label.slice(0, 60), emoji: schoolState.desc.emoji };
    }
    if (currentGame === 'teeth' && typeof teethState !== 'undefined' && teethState) {
        return { label: teethState.desc.label.slice(0, 60), emoji: teethState.desc.emoji };
    }
    // Some modes (e.g. Math) leave the prompt empty and put the question in
    // the extra area — the key hint bar always describes the round, so fall
    // back to it.
    let label = (promptText.textContent || '').trim();
    if (!label) label = (keyHintText.textContent || '').trim();
    return {
        label: label.slice(0, 60),
        emoji: (promptEmoji.textContent || '').trim(),
    };
}

/**
 * Sets the text shown in the bottom keyboard hint bar.
 * @param {string} text - Hint text to display
 */
function setKeyHint(text) {
    keyHintText.textContent = text;
}

// ============================================
// Utility
// ============================================

/**
 * Returns a new array with elements in random order (Fisher-Yates shuffle).
 * @template T
 * @param {T[]} arr - Array to shuffle
 * @returns {T[]} New shuffled array
 */
function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

/**
 * Picks n items from arr, guaranteeing mustInclude is present.
 * @template T
 * @param {T[]} arr - Source array
 * @param {number} n - Number of items to pick
 * @param {T|null} [mustInclude=null] - Item that must be included
 * @returns {T[]} Shuffled array of n items
 */
function pickN(arr, n, mustInclude = null) {
    const result = mustInclude !== null ? [mustInclude] : [];
    const pool = arr.filter(x => x !== mustInclude);
    const shuffled = shuffle(pool);
    for (const item of shuffled) {
        if (result.length >= n) break;
        if (!result.includes(item)) result.push(item);
    }
    return shuffle(result);
}

/**
 * Creates an HTML string for a keycap badge.
 * @param {string} label - Text shown on the keycap
 * @param {string} [extraClass=''] - Additional CSS classes
 * @returns {string} HTML string
 */
function keycapHTML(label, extraClass = '') {
    return `<span class="keycap ${extraClass}">${label}</span>`;
}

// ============================================
// Shared Answer Handler
// ============================================

/**
 * Handles a choice-based answer for all non-Words game modes.
 * Marks the selected button correct/wrong, plays audio, awards stars,
 * and advances to the next round on correct answers.
 * @param {number} selectedIdx - Index of the button the player chose
 * @param {number} correctIdx - Index of the correct button
 * @param {(() => void)|null} [onCorrect=null] - Optional callback invoked on correct answer
 */
function handleAnswer(selectedIdx, correctIdx, onCorrect = null) {
    if (inputLocked) return;

    const btns = choicesEl.querySelectorAll('.choice-btn');

    if (selectedIdx === correctIdx) {
        inputLocked = true;
        btns[selectedIdx].classList.add('correct');
        Audio_.correct();
        showCelebration();
        earnStar();

        if (onCorrect) onCorrect();

        const enc = t('encouragements');
        setTimeout(() => Audio_.speak(enc[Math.floor(Math.random() * enc.length)]), 400);

        setTimeout(() => {
            Audio_.celebration();
            if (stars < MAX_STARS) {
                setTimeout(() => {
                    inputLocked = false;
                    nextRound();
                }, 800);
            }
        }, 600);
    } else {
        btns[selectedIdx].classList.add('wrong');
        Audio_.wrong();
        resetStreak();

        const ta = t('tryAgain');
        setTimeout(() => Audio_.speak(ta[Math.floor(Math.random() * ta.length)]), 300);

        btns[selectedIdx].style.pointerEvents = 'none';
        setTimeout(() => {
            btns[selectedIdx].classList.remove('wrong');
            btns[selectedIdx].style.pointerEvents = '';
        }, 800);
    }
}

/**
 * Advances to the next round by dispatching to the current game mode's
 * round function. Clears previous round state first.
 *
 * Round generation runs against a seeded PRNG (swapped in for Math.random
 * for the synchronous duration of the round function) and, when replaying
 * a mistake, against the star count the mistake was made at — so the same
 * seed always rebuilds the exact same round, including star-gated
 * difficulty. Only speech/animation flourishes in later timeouts fall
 * outside the seeded window.
 */
function nextRound() {
    extraArea.innerHTML = '';
    choicesEl.innerHTML = '';
    activeKeyMap = {};
    correctKey = null;
    inputLocked = false;  // CRITICAL: unlock input at start of every round

    const retry = (pendingRetry && pendingRetry.game === currentGame) ? pendingRetry : null;
    pendingRetry = null;
    const seed = retry ? retry.seed : Math.floor(Math.random() * 0x7fffffff);
    currentRoundMeta = {
        game: currentGame,
        level: getLevel(currentGame),
        seed,
        stars: retry ? retry.stars : stars,
        retryId: retry ? retry.id : null,
    };

    const realRandom = Math.random;
    const realStars = stars;
    Math.random = mulberry32(seed);
    if (retry) stars = retry.stars;
    try {
        dispatchRound();
    } finally {
        Math.random = realRandom;
        stars = realStars;
    }

    // A Words mistake happens while spelling a chosen word — jump straight
    // back into spelling that word instead of the pick-a-word phase.
    if (retry && retry.word && currentGame === 'words') {
        const wordObj = WORDS_DATA.find(w => w.word === retry.word);
        if (wordObj) selectWord(wordObj);
    }
    // A Piano mistake replays its song directly, skipping the song picker.
    if (retry && retry.word && currentGame === 'piano' && typeof pnStartSong === 'function') {
        pnStartSong(retry.word);
    }
}

/** Dispatches to the current game mode's round function. */
function dispatchRound() {
    switch (currentGame) {
        case 'colors':  colorsRound();  break;
        case 'shapes':  shapesRound();  break;
        case 'count':   countRound();   break;
        case 'letters': lettersRound(); break;
        case 'animals': animalsRound(); break;
        case 'math':    mathRound();    break;
        case 'words':    wordsRound();    break;
        case 'patterns': patternsRound(); break;
        case 'rhymes':   rhymesRound();   break;
        case 'memory':   memoryRound();   break;
        case 'reading':   readingRound();   break;
        case 'opposites': oppositesRound(); break;
        case 'geometry': geometryRound(); break;
        case 'korean':   koreanRound();   break;
        case 'numberfun': numberfunRound(); break;
        case 'takeaway':  takeawayRound();  break;
        case 'fixword':   fixwordRound();   break;
        case 'portuguese': portugueseRound(); break;
        case 'wordsearch': wordsearchRound(); break;
        case 'farm':      farmRound();      break;
        case 'balloons':  balloonsRound();  break;
        case 'puzzle':    puzzleRound();    break;
        case 'trace':     traceRound();     break;
        case 'piano':     pianoRound();     break;
        case 'whereis':   whereisRound();   break;
        case 'school':    schoolRound();    break;
        case 'xmas':      xmasRound();      break;
        case 'ducks':     ducksRound();     break;
        case 'bus':       busRound();       break;
        case 'feed':      feedRound();      break;
        case 'goodnight': goodnightRound(); break;
        case 'teeth':     teethRound();     break;
        case 'pigs':      pigsRound();      break;
    }
}

// ============================================
// Master Keyboard Handler
// ============================================
document.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();

    // ── Home screen ──
    if (currentGame === null && homeScreen.classList.contains('active')) {
        if (key === 'l') {
            toggleLang();
            return;
        }
        if (key === 's') {
            openProgressScreen();
            return;
        }
        const gameMap = { '1': 'colors', '2': 'shapes', '3': 'count', '4': 'letters', '5': 'animals', '6': 'math', '7': 'words', '8': 'patterns', '9': 'rhymes', '0': 'memory', 'e': 'opposites', 'r': 'reading', 'g': 'geometry', 'k': 'korean', 'n': 'numberfun', 't': 'takeaway', 'f': 'fixword', 'p': 'portuguese', 'w': 'wordsearch', 'm': 'farm', 'b': 'balloons', 'j': 'puzzle', 'd': 'school', 'c': 'xmas', 'i': 'whereis', 'a': 'trace', 'u': 'bus', 'y': 'feed', 'z': 'goodnight', 'o': 'teeth', 'q': 'ducks', 'h': 'pigs' };
        if (gameMap[key]) {
            // Visual feedback on the card
            const card = document.querySelector(`.game-card[data-key="${key}"]`);
            if (card) {
                card.classList.add('pressed');
                setTimeout(() => card.classList.remove('pressed'), 150);
            }
            Audio_.tap();
            startGame(gameMap[key]);
            return;
        }
        return;
    }

    // ── Level picker ──
    if (levelPicking && levelPickingGame) {
        if (key === 'escape') {
            levelPicking = false;
            levelPickingGame = null;
            gameScreen.classList.remove('active');
            homeScreen.classList.add('active');
            keyHintBar.style.display = 'none';
            startHomeTips();
            return;
        }
        // Balloon Pop's number badges: N toggles them
        if (levelPickingGame === 'balloons' && key === 'n') {
            balloonSetNumbers(!balloonShowNumbers);
            Audio_.tap();
            return;
        }
        // Balloon Pop's speed setting: ← slower, → faster
        if (levelPickingGame === 'balloons' && (key === 'arrowleft' || key === 'arrowright')) {
            balloonNudgeSpeed(key === 'arrowleft' ? -1 : 1);
            return;
        }
        const lvl = parseInt(key) - 1;
        if (lvl >= 0 && lvl < GAME_LEVELS[levelPickingGame].length) {
            // Visual feedback
            const btn = extraArea.querySelector(`.level-btn[data-level="${lvl}"]`);
            if (btn) {
                btn.classList.add('pressed');
                setTimeout(() => btn.classList.remove('pressed'), 150);
            }
            gameLevels[levelPickingGame] = lvl;
            saveLevels();
            Audio_.tap();
            startGame(levelPickingGame);
        }
        return;
    }

    // ── In a game ──
    if (!currentGame) return;

    // Escape goes home
    if (key === 'escape') {
        goHome();
        return;
    }

    if (inputLocked) return;

    // Piano: letter keys C-B play notes, Shift = sharp, Option/Alt = flat
    if (currentGame === 'piano') {
        pnKeyDown(e);
        return;
    }

    // Words mode: pick phase uses Space + number keys, spelling phase uses letters
    if (currentGame === 'words') {
        if (wordSelecting) {
            if (key === ' ' || key === 'enter') {
                // Pick the current rotating word
                selectWord(wordCarouselPool[wordCarouselIdx]);
            } else {
                // Check quick-pick favorites
                const fav = WORD_FAVORITES.find(f => f.key === key);
                if (fav) {
                    const wordObj = WORDS_DATA.find(w => w.word === fav.word);
                    if (wordObj) selectWord(wordObj);
                }
            }
        } else if (/^[a-z]$/.test(key)) {
            // Spelling phase — letter-by-letter
            const keycapEl = extraArea.querySelector('.keycap.active-key');
            if (keycapEl) {
                keycapEl.classList.add('pressed-anim');
                setTimeout(() => keycapEl.classList.remove('pressed-anim'), 150);
            }
            handleWordKeyPress(key);
        }
        return;
    }

    // Fix the Word mode: free letter typing, no on-screen choices
    if (currentGame === 'fixword') {
        if (/^[a-z]$/.test(key)) handleFixWordKeyPress(key);
        return;
    }

    // Word Search mode: keys 1-4 pick a row, 5-8 pick a column
    if (currentGame === 'wordsearch') {
        if (/^[1-8]$/.test(key)) handleWordSearchKey(key);
        return;
    }

    // Farm mode (and the Animals game's Animal Farm level): number keys pick
    // an animal, Space repeats the prompt
    if (currentGame === 'farm' || (currentGame === 'animals' && typeof farmState !== 'undefined' && farmState)) {
        if (/^[1-9 ]$/.test(key)) {
            e.preventDefault();
            handleFarmKey(key);
        }
        return;
    }

    // Balloon Pop: number keys pop that balloon, Space repeats the prompt
    if (currentGame === 'balloons') {
        if (/^[1-9 ]$/.test(key)) {
            e.preventDefault();
            handleBalloonKey(key);
        }
        return;
    }

    // Toddler games (Little Ducks, Wheels on the Bus, Feed the Animals, Goodnight Farm)
    // and Three Little Pigs: every key does something, so keyboard mashing is
    // always rewarded
    if (currentGame === 'ducks' || currentGame === 'bus' || currentGame === 'feed' || currentGame === 'goodnight' || currentGame === 'pigs') {
        if (key === ' ') e.preventDefault();
        if (e.repeat) return;
        if (currentGame === 'ducks') handleDucksKey(key);
        else if (currentGame === 'bus') handleBusKey(key);
        else if (currentGame === 'feed') handleFeedKey(key);
        else if (currentGame === 'pigs') handlePigsKey(key);
        else handleGoodnightKey(key);
        return;
    }

    // Where Is It? pictures: number keys pick a numbered thing, Space repeats
    // the question (the riddle level uses the choice buttons below instead)
    if (currentGame === 'whereis' && typeof wiState !== 'undefined' && wiState) {
        if (/^[1-4 ]$/.test(key)) {
            e.preventDefault();
            handleWhereisKey(key);
        }
        return;
    }

    // Christmas: number keys pick from the tray (or the house with that
    // number), Space repeats the question
    if (currentGame === 'xmas') {
        if (/^[0-9 ]$/.test(key)) {
            e.preventDefault();
            handleXmasKey(key);
        }
        return;
    }

    // Puzzle: number keys go through activeKeyMap below; Space repeats the prompt
    if (currentGame === 'puzzle' && key === ' ') {
        e.preventDefault();
        if (typeof pzSayPrompt === 'function') pzSayPrompt();
        return;
    }

    // Trace: drawing is all pointer input; keys are helpers
    // (Space repeats the prompt, H shows how, Backspace starts over)
    if (currentGame === 'trace') {
        if (key === ' ' || key === 'h' || key === 'backspace' || key === 'delete') {
            e.preventDefault();
            handleTraceKey(key);
        }
        return;
    }

    // School Day: Space repeats the question; number keys go through activeKeyMap below
    if (currentGame === 'school' && key === ' ') {
        e.preventDefault();
        if (typeof scSayPrompt === 'function') scSayPrompt();
        return;
    }

    // Brush Your Teeth: Space repeats the question and, on the Brush Away
    // level, number keys pick a tooth (the choice levels' number keys go
    // through activeKeyMap below)
    if (currentGame === 'teeth' && typeof handleTeethKey === 'function' && handleTeethKey(key)) {
        e.preventDefault();
        return;
    }

    // Memory mode uses direct card flip handling
    if (currentGame === 'memory') {
        if (/^[1-8]$/.test(key)) {
            handleMemoryKeyPress(key);
        }
        return;
    }

    // Check active key map (all other games)
    if (activeKeyMap.hasOwnProperty(key)) {
        const idx = activeKeyMap[key];
        const btns = choicesEl.querySelectorAll('.choice-btn');
        const btn = btns[idx];

        if (btn) {
            // Visual key press animation
            btn.classList.add('key-active');
            const keycap = btn.querySelector('.keycap');
            if (keycap) keycap.classList.add('pressed-anim');
            setTimeout(() => {
                btn.classList.remove('key-active');
                if (keycap) keycap.classList.remove('pressed-anim');
            }, 150);

            // Trigger the click handler
            btn.click();
        }
    }
});

// ============================================
// Multi-Touch Guard
// ============================================
// Toddlers often rest a second thumb on the screen while tapping with
// the other hand. Left alone, that extra contact point can make the
// browser start its own gesture disambiguation (as if for pinch/pan),
// which cancels the real touch and the intended tap never registers.
// Tracking the first touch by identifier and swallowing every other
// concurrent touch keeps the real tap working no matter what else is
// resting on the glass.
//
// The guard must never trust its own bookkeeping blindly: when the element
// a finger is on gets removed mid-touch (a tray redraw, a popped balloon,
// the next round's buttons), the browser sends that finger's touchend to
// the detached element, where it never bubbles up to `document`. A stale
// primaryTouchId would then swallow every tap in the app until a reload.
// So each touch event re-checks `e.touches` (every finger really on the
// glass right now) and drops a primary that is no longer there.
if (('ontouchstart' in window) || navigator.maxTouchPoints > 0) {
    let primaryTouchId = null;

    /** Forgets the primary touch if that finger is no longer on the screen. */
    const syncPrimary = (e) => {
        if (primaryTouchId === null) return;
        for (const t of e.touches) {
            if (t.identifier === primaryTouchId) return;
        }
        primaryTouchId = null;
    };

    document.addEventListener('touchstart', (e) => {
        syncPrimary(e);
        // An Apple Pencil is never "an extra finger": it must always get
        // through, even while a palm is resting on the glass (Trace game).
        if (e.changedTouches[0].touchType === 'stylus') {
            if (primaryTouchId === null) primaryTouchId = e.changedTouches[0].identifier;
            return;
        }
        if (primaryTouchId === null) {
            primaryTouchId = e.changedTouches[0].identifier;
            return;
        }
        // Another finger is already down — ignore this extra touch entirely.
        e.preventDefault();
    }, { passive: false, capture: true });

    const releasePrimary = (e) => {
        for (const t of e.changedTouches) {
            if (t.identifier === primaryTouchId) primaryTouchId = null;
        }
        syncPrimary(e);
    };
    document.addEventListener('touchend', releasePrimary, { capture: true });
    document.addEventListener('touchcancel', releasePrimary, { capture: true });
}
