// ============================================
// SCREEN TIME — a daily play limit with a gentle "all done for today" screen
// ============================================
//
// Two localStorage keys (both JSON):
//
//   llScreenTimeConfig   {"dailyMinutes":30,"warnMinutes":2,"parentName":"Dada"}
//       dailyMinutes  minutes of play per day; 0 = no limit (default 30)
//       warnMinutes   a soft heads-up this many minutes before time is up; 0 = off (default 2)
//       parentName    who the kind messages send the child to talk to (default "Dada")
//     Written with the defaults on first run, so it can be edited by hand
//     (DevTools → Application → Local Storage). It is re-read every second,
//     so edits apply without a reload. Bad or missing fields fall back to
//     the defaults.
//
//   llScreenTime         {"date":"2026-12-01","seconds":734,"bonusMinutes":0,"warned":false}
//       Today's usage (local date). A new day starts a fresh record, which is
//       what lifts the lock the next morning.
//
// What counts as screen time: seconds when the page is visible AND the child
// touched, typed or moved something in the last 90 seconds, so an iPad left
// open on the floor doesn't use up the day.
//
// When time is up, the game stops and a calm, dusk-colored screen with a
// sleepy moon covers everything. It rotates kind messages ("Go give Dada a big
// hug!", "Tell Dada which game was your favorite!") and speaks them softly.
// Every key and touch is swallowed, so nothing in the game can be reached.
// Tapping the moon just says the next message. No buzzer, nothing scary.
//
// Grown-ups open a small panel (change the limit, add 10 minutes, reset today)
// by HOLDING the 🔒 button for 3 seconds (bottom of the home screen, and on
// the lock screen) or with Ctrl/Cmd + Shift + G. This stops a toddler from
// wandering in by accident; it is not a security boundary (localStorage can
// always be edited).

Object.assign(I18N.en, {
  stLockTitle: 'All done for today, {kids}!',
  stLockMsgs: [
    'You played so well! Time to rest our eyes.',
    'Go give {dada} a big, big hug!',
    'Tell {dada} which game was your favorite!',
    "Let's go and talk to {dada}. Let's see what fun comes next!",
    'The games are sleepy now. They will be here tomorrow!',
    'How about reading a book or playing outside with {dada}?',
  ],
  stWarn: 'Almost time to rest, {kids}! Just a little more play.',
  stHold: 'Grown-ups: hold to open',
  stGrownups: 'Grown-ups',
  stPlayedToday: 'Played today',
  stDailyLimit: 'Daily play time',
  stNoLimit: 'No limit',
  stMin: 'min',
  stMoreTime: 'more minutes today',
  stReset: "Reset today's time",
  stLimitOff: 'Turn limit off',
  stLimitOn: 'Turn limit on',
  stNames: "Children's names",
  stNamesNone: 'Add names',
  stNamesAsk: "Children's names, separated by commas (they stay on this device only):",
  stDone: 'Done',
});
Object.assign(I18N.pt, {
  stLockTitle: 'Acabou por hoje, {kids}!',
  stLockMsgs: [
    'Você jogou tão bem! Hora de descansar os olhinhos.',
    'Vá dar um abraço bem apertado no {dada}!',
    'Conte para o {dada} qual foi o seu jogo favorito!',
    'Vamos conversar com o {dada}. Vamos ver que brincadeira vem agora!',
    'Os jogos estão com sono. Eles esperam por você amanhã!',
    'Que tal ler um livrinho ou brincar lá fora com o {dada}?',
  ],
  stWarn: 'Já já é hora de descansar, {kids}! Só mais um pouquinho de jogo.',
  stHold: 'Adultos: segure para abrir',
  stGrownups: 'Adultos',
  stPlayedToday: 'Jogou hoje',
  stDailyLimit: 'Tempo de jogo por dia',
  stNoLimit: 'Sem limite',
  stMin: 'min',
  stMoreTime: 'minutos a mais hoje',
  stReset: 'Zerar o tempo de hoje',
  stLimitOff: 'Desligar o limite',
  stLimitOn: 'Ligar o limite',
  stNames: 'Nomes das crianças',
  stNamesNone: 'Adicionar nomes',
  stNamesAsk: 'Nomes das crianças, separados por vírgulas (ficam só neste aparelho):',
  stDone: 'Pronto',
});

/**
 * Screen-time singleton.
 *
 * @type {{
 *   getConfig: () => {dailyMinutes: number, warnMinutes: number, parentName: string},
 *   setConfig: (patch: object) => void,
 *   getStatus: () => {locked: boolean, limitMinutes: number, usedSeconds: number, remainingSeconds: number},
 *   addBonus: (minutes: number) => void,
 *   resetToday: () => void,
 *   openPanel: () => void
 * }}
 */
const ScreenTime = (() => {
    const CONFIG_KEY = 'llScreenTimeConfig';
    const USAGE_KEY = 'llScreenTime';
    const DEFAULTS = Object.freeze({ dailyMinutes: 30, warnMinutes: 2, parentName: 'Dada' });
    const MAX_DAILY_MIN = 600;
    const IDLE_MS = 90 * 1000;      // no input for this long → the clock pauses
    const HOLD_MS = 3000;           // how long the 🔒 button must be held
    const SAVE_EVERY = 5;           // seconds between usage saves
    const STEP_MIN = 5;             // panel +/- step
    const BONUS_MIN = 10;           // "more minutes" button
    const ROTATE_MS = 9000;         // lock-screen message rotation

    // ------------------------------------------------------------
    // Config + usage (localStorage)
    // ------------------------------------------------------------

    function clampInt(v, lo, hi, fallback) {
        if (v === null || v === undefined || v === '') return fallback;
        const n = Math.round(Number(v));
        return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fallback;
    }

    /** Coerces anything into a valid config (bad fields fall back to defaults). */
    function sanitizeConfig(raw) {
        const r = raw && typeof raw === 'object' ? raw : {};
        const name = typeof r.parentName === 'string' ? r.parentName.trim().slice(0, 24) : '';
        return {
            dailyMinutes: clampInt(r.dailyMinutes, 0, MAX_DAILY_MIN, DEFAULTS.dailyMinutes),
            warnMinutes: clampInt(r.warnMinutes, 0, 30, DEFAULTS.warnMinutes),
            parentName: name || DEFAULTS.parentName,
        };
    }

    function readConfig() {
        try {
            const s = localStorage.getItem(CONFIG_KEY);
            return sanitizeConfig(s ? JSON.parse(s) : null);
        } catch (_) { return sanitizeConfig(null); }
    }

    function writeConfig(cfg) {
        try { localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg)); } catch (_) { /* ignore */ }
    }

    /** Local calendar date, e.g. "2026-12-01". */
    function todayKey() {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    function freshUsage() {
        return { date: todayKey(), seconds: 0, bonusMinutes: 0, warned: false };
    }

    /** Today's saved usage, or a fresh record if none / from another day. */
    function readUsage() {
        try {
            const u = JSON.parse(localStorage.getItem(USAGE_KEY));
            if (u && u.date === todayKey()) {
                return {
                    date: u.date,
                    seconds: Math.max(0, Number(u.seconds) || 0),
                    bonusMinutes: Math.max(0, Number(u.bonusMinutes) || 0),
                    warned: !!u.warned,
                };
            }
        } catch (_) { /* fall through */ }
        return freshUsage();
    }

    let config = readConfig();
    if (!localStorage.getItem(CONFIG_KEY)) writeConfig(config);   // make the keys discoverable
    let usage = readUsage();

    /** The exact string we last wrote (or read), to spot edits made behind our back. */
    let lastWritten = localStorage.getItem(USAGE_KEY);
    /** True when seconds have been counted since the last save. */
    let dirty = false;

    function saveUsage() {
        try {
            const json = JSON.stringify({
                date: usage.date,
                seconds: Math.round(usage.seconds),
                bonusMinutes: usage.bonusMinutes,
                warned: usage.warned,
            });
            localStorage.setItem(USAGE_KEY, json);
            lastWritten = json;
        } catch (_) { /* ignore */ }
        dirty = false;
    }

    /**
     * If the usage record changed behind our back (DevTools, another tab, a
     * deleted key), adopt it instead of overwriting it with our stale copy.
     */
    function syncExternalEdits() {
        let cur = null;
        try { cur = localStorage.getItem(USAGE_KEY); } catch (_) { return; }
        if (cur !== lastWritten) {
            usage = readUsage();
            lastWritten = cur;
        }
    }

    // ------------------------------------------------------------
    // Clock
    // ------------------------------------------------------------

    let locked = false;
    let panelOpen = false;
    let lastTick = Date.now();
    let lastActivity = Date.now();
    let sinceSave = 0;

    function limitSeconds() {
        return config.dailyMinutes > 0 ? (config.dailyMinutes + usage.bonusMinutes) * 60 : Infinity;
    }
    function remainingSeconds() { return limitSeconds() - usage.seconds; }

    function tick() {
        const now = Date.now();
        // Cap the step so a sleeping laptop or a throttled timer can't dump minutes at once
        const dt = Math.min(Math.max((now - lastTick) / 1000, 0), 2.5);
        lastTick = now;

        config = readConfig();   // live-edit friendly: DevTools edits apply within a second
        syncExternalEdits();
        if (usage.date !== todayKey()) { usage = freshUsage(); saveUsage(); }   // new day

        const counting = !locked && !panelOpen &&
            document.visibilityState === 'visible' && now - lastActivity < IDLE_MS;
        if (counting) {
            usage.seconds += dt;
            dirty = true;
            if (++sinceSave >= SAVE_EVERY) { sinceSave = 0; saveUsage(); }
        }
        evaluate();
    }

    /** Locks, unlocks or warns, depending on how much time is left. */
    function evaluate() {
        const remaining = remainingSeconds();
        if (remaining <= 0) {
            if (!locked && !panelOpen) lock();
            return;
        }
        if (locked) unlock();
        const warn = config.warnMinutes * 60;
        if (warn > 0 && !usage.warned && !panelOpen && remaining <= warn && limitSeconds() > warn) {
            usage.warned = true;
            saveUsage();
            showWarning();
        }
    }

    // ------------------------------------------------------------
    // Helpers
    // ------------------------------------------------------------

    /** Fills {dada} with the configured name and {kids} with the children's names. */
    function fill(s) { return Kids.fill(String(s).replace(/\{dada\}/g, config.parentName)); }

    /** Speaks softly, waiting for any current prompt to finish first. */
    function speakWhenQuiet(text, rate, tries = 8) {
        if (tries > 0 && typeof speechSynthesis !== 'undefined' && speechSynthesis.speaking) {
            setTimeout(() => speakWhenQuiet(text, rate, tries - 1), 1200);
            return;
        }
        Audio_.speak(text, rate);
    }

    /** Stops whatever is happening and puts the app back on a clean home screen. */
    function stopPlay() {
        const prog = document.getElementById('progress');
        if (prog) prog.classList.remove('active');   // goHome() re-activates #home
        if (typeof goHome === 'function') goHome();
        try { speechSynthesis.cancel(); } catch (_) { /* ignore */ }
        if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    }

    /**
     * Makes a button that only fires after being held for HOLD_MS. A ring
     * fills while holding; a short tap shows a small hint instead.
     */
    function makeHoldButton(className) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'st-hold ' + className;
        btn.innerHTML = '<span class="st-hold-icon">🔒</span>' +
            '<svg class="st-ring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="20"/></svg>';
        btn.style.setProperty('--st-hold', HOLD_MS + 'ms');
        btn.setAttribute('aria-label', t('stHold'));

        let timer = null, hintTimer = null;
        const cancel = () => {
            clearTimeout(timer);
            timer = null;
            btn.classList.remove('st-holding');
        };
        btn.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            cancel();
            btn.classList.add('st-holding');
            timer = setTimeout(() => { cancel(); openPanel(); }, HOLD_MS);
        });
        const release = () => {
            if (timer === null) return;
            // Released early: show the hint rather than doing anything
            cancel();
            btn.dataset.hint = t('stHold');
            btn.setAttribute('aria-label', t('stHold'));
            btn.classList.add('st-hinting');
            clearTimeout(hintTimer);
            hintTimer = setTimeout(() => btn.classList.remove('st-hinting'), 2200);
        };
        ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btn.addEventListener(ev, release));
        btn.addEventListener('contextmenu', (e) => e.preventDefault());
        // Keyboard activation is deliberately inert (a toddler mashing Enter must not open it)
        btn.addEventListener('keydown', (e) => e.preventDefault());
        return btn;
    }

    // ------------------------------------------------------------
    // Lock screen
    // ------------------------------------------------------------

    const MOON_SVG = `<svg viewBox="0 0 200 200" class="st-moon-svg" aria-hidden="true">
      <defs><radialGradient id="stMoonG" cx="40%" cy="35%" r="75%">
        <stop offset="0" stop-color="#fff6cf"/><stop offset="1" stop-color="#f5d37a"/></radialGradient></defs>
      <circle cx="100" cy="100" r="86" fill="url(#stMoonG)"/>
      <circle cx="58" cy="60" r="11" fill="#ecc866" opacity=".55"/>
      <circle cx="152" cy="152" r="14" fill="#ecc866" opacity=".5"/>
      <circle cx="140" cy="50" r="6" fill="#ecc866" opacity=".5"/>
      <path d="M62 96 Q74 108 86 96" fill="none" stroke="#8a6a1f" stroke-width="5" stroke-linecap="round"/>
      <path d="M114 96 Q126 108 138 96" fill="none" stroke="#8a6a1f" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="54" cy="122" rx="13" ry="7.5" fill="#ff9aa8" opacity=".55"/>
      <ellipse cx="146" cy="122" rx="13" ry="7.5" fill="#ff9aa8" opacity=".55"/>
      <path d="M90 128 Q100 138 110 128" fill="none" stroke="#8a6a1f" stroke-width="4.5" stroke-linecap="round"/>
    </svg>`;

    let lockEl = null, titleEl = null, msgEl = null, moonEl = null;
    let msgIdx = 0, rotateTimer = null, swapTimer = null, nudgeTimer = null, outTimer = null;
    let spoken = false;

    function buildLock() {
        if (lockEl) return;
        lockEl = document.createElement('div');
        lockEl.className = 'st-lock';
        lockEl.setAttribute('role', 'dialog');
        lockEl.setAttribute('aria-live', 'polite');

        // A sprinkle of slowly twinkling stars
        let stars = '';
        for (let i = 0; i < 18; i++) {
            const x = Math.round(Math.random() * 100), y = Math.round(Math.random() * 100);
            const size = 4 + Math.round(Math.random() * 6), delay = (Math.random() * 4).toFixed(1);
            stars += `<i class="st-star" style="left:${x}%;top:${y}%;width:${size}px;height:${size}px;animation-delay:-${delay}s"></i>`;
        }
        lockEl.innerHTML = `${stars}
            <div class="st-moon" id="st-moon">${MOON_SVG}
              <span class="st-z st-z1">z</span><span class="st-z st-z2">z</span><span class="st-z st-z3">Z</span>
            </div>
            <h1 class="st-title"></h1>
            <p class="st-msg"></p>`;
        titleEl = lockEl.querySelector('.st-title');
        msgEl = lockEl.querySelector('.st-msg');
        moonEl = lockEl.querySelector('.st-moon');
        lockEl.appendChild(makeHoldButton('st-hold-lock'));
        moonEl.addEventListener('pointerdown', () => {
            nudgeMoon();
            setMessage(msgIdx + 1, true);
        });
        document.body.appendChild(lockEl);
    }

    let lastNudge = 0;
    /** The moon wiggles and chimes softly; mashing keys can't pile chimes up. */
    function nudgeMoon() {
        if (!moonEl) return;
        const now = Date.now();
        if (now - lastNudge < 700) return;
        lastNudge = now;
        moonEl.classList.remove('st-nudge');
        void moonEl.offsetWidth;   // restart the animation
        moonEl.classList.add('st-nudge');
        clearTimeout(nudgeTimer);
        nudgeTimer = setTimeout(() => moonEl.classList.remove('st-nudge'), 700);
        Audio_.tone(660, 0.5, 'sine', 0.05);
    }

    /** Shows message i (wrapping), optionally speaking it. */
    function setMessage(i, speakIt, instant) {
        const msgs = t('stLockMsgs');
        msgIdx = ((i % msgs.length) + msgs.length) % msgs.length;
        const text = fill(msgs[msgIdx]);
        clearTimeout(swapTimer);
        if (instant) {
            msgEl.textContent = text;
        } else {
            msgEl.classList.add('st-fade');
            swapTimer = setTimeout(() => { msgEl.textContent = text; msgEl.classList.remove('st-fade'); }, 350);
        }
        if (speakIt) { Audio_.speak(text, 0.72); spoken = true; }
    }

    function lock() {
        locked = true;
        saveUsage();
        stopPlay();
        buildLock();
        clearTimeout(outTimer);
        lockEl.classList.remove('st-out');
        titleEl.textContent = fill(t('stLockTitle'));
        const first = Math.floor(Math.random() * t('stLockMsgs').length);
        setMessage(first, false, true);
        lockEl.classList.add('st-on');

        // Speak right away when the browser allows it; otherwise on the first touch/key
        spoken = false;
        if (!navigator.userActivation || navigator.userActivation.hasBeenActive) speakLock();
        clearInterval(rotateTimer);
        rotateTimer = setInterval(() => setMessage(msgIdx + 1, false), ROTATE_MS);
    }

    function speakLock() {
        spoken = true;
        Audio_.speak(`${fill(t('stLockTitle'))} ${fill(t('stLockMsgs')[msgIdx])}`, 0.72);
    }

    function unlock() {
        locked = false;
        clearInterval(rotateTimer);
        clearTimeout(swapTimer);
        if (!lockEl) return;
        lockEl.classList.add('st-out');
        clearTimeout(outTimer);
        outTimer = setTimeout(() => { lockEl.classList.remove('st-on', 'st-out'); }, 500);
    }

    // ------------------------------------------------------------
    // Gentle heads-up before time is up
    // ------------------------------------------------------------

    let toastEl = null, toastTimer = null;

    function showWarning() {
        if (!toastEl) {
            toastEl = document.createElement('div');
            toastEl.className = 'st-toast';
            toastEl.setAttribute('role', 'status');
            document.body.appendChild(toastEl);
        }
        const text = fill(t('stWarn'));
        toastEl.textContent = '🌙 ' + text;
        toastEl.classList.add('st-toast-on');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove('st-toast-on'), 7000);
        speakWhenQuiet(text, 0.8);
    }

    // ------------------------------------------------------------
    // Grown-ups panel
    // ------------------------------------------------------------

    let panelEl = null;

    function openPanel() {
        if (panelOpen) return;
        panelOpen = true;
        if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
        panelEl = document.createElement('div');
        panelEl.className = 'st-panel-back';
        panelEl.addEventListener('click', (e) => {
            if (e.target === panelEl) closePanel();
            const btn = e.target.closest('[data-act]');
            if (btn) panelAction(btn.dataset.act);
        });
        renderPanel();
        document.body.appendChild(panelEl);
        const first = panelEl.querySelector('[data-act="close"]');
        if (first) first.focus();
    }

    function closePanel() {
        if (!panelOpen) return;
        panelOpen = false;
        panelEl.remove();
        panelEl = null;
        lastTick = Date.now();
        evaluate();
    }

    function renderPanel(focusAct) {
        const used = Math.floor(usage.seconds / 60);
        const limit = config.dailyMinutes;
        const min = t('stMin');
        const total = limit > 0 ? limit + usage.bonusMinutes : 0;
        const playedLine = limit > 0 ? `${used} / ${total} ${min}` : `${used} ${min}`;
        panelEl.innerHTML = `
          <div class="st-panel" role="dialog" aria-modal="true">
            <h2 class="st-panel-title">🔒 ${t('stGrownups')}</h2>
            <div class="st-panel-row">${t('stPlayedToday')}: <b>${playedLine}</b></div>
            <div class="st-panel-label">${t('stDailyLimit')}</div>
            <div class="st-stepper">
              <button class="st-step" data-act="dec" aria-label="−" ${limit <= STEP_MIN ? 'disabled' : ''}>−</button>
              <span class="st-step-val">${limit > 0 ? `${limit} ${min}` : t('stNoLimit')}</span>
              <button class="st-step" data-act="inc" aria-label="+" ${limit === 0 || limit >= MAX_DAILY_MIN ? 'disabled' : ''}>+</button>
            </div>
            <button class="st-act" data-act="toggle">${limit > 0 ? t('stLimitOff') : t('stLimitOn')}</button>
            ${limit > 0 ? `<button class="st-act" data-act="bonus">➕ ${BONUS_MIN} ${t('stMoreTime')}</button>` : ''}
            <button class="st-act" data-act="reset">↺ ${t('stReset')}</button>
            <div class="st-panel-label">${t('stNames')}</div>
            <button class="st-act" data-act="names">✏️ ${escapeHTML(Kids.together()) || t('stNamesNone')}</button>
            <button class="st-act st-done" data-act="close">${t('stDone')}</button>
          </div>`;
        const target = focusAct && panelEl.querySelector(`[data-act="${focusAct}"]:not([disabled])`);
        if (target) target.focus();
    }

    /** Asks for the children's names (comma-separated) and saves them on this device. */
    function askNames() {
        const typed = window.prompt(t('stNamesAsk'), Kids.names().join(', '));
        if (typed === null) return;   // cancelled
        Kids.setNames(typed.split(','));
    }

    function escapeHTML(s) {
        return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }

    function panelAction(act) {
        const limit = config.dailyMinutes;
        switch (act) {
            case 'dec': setConfig({ dailyMinutes: Math.max(STEP_MIN, limit - STEP_MIN) }); break;
            case 'inc': setConfig({ dailyMinutes: limit + STEP_MIN }); break;
            case 'toggle': setConfig({ dailyMinutes: limit > 0 ? 0 : DEFAULTS.dailyMinutes }); break;
            case 'bonus': addBonus(BONUS_MIN); break;
            case 'reset': resetToday(); break;
            case 'names': askNames(); break;
            case 'close': closePanel(); return;
        }
        if (panelOpen) renderPanel(act);
    }

    // ------------------------------------------------------------
    // Public API
    // ------------------------------------------------------------

    function getConfig() { return Object.assign({}, config); }

    /** Merges a partial config, saves it and re-evaluates the lock. */
    function setConfig(patch) {
        config = sanitizeConfig(Object.assign({}, config, patch));
        writeConfig(config);
        // Raising the limit past what's been used earns a fresh heads-up
        usage.warned = false;
        saveUsage();
        evaluate();
    }

    /** Grants extra minutes for today only. */
    function addBonus(minutes) {
        usage.bonusMinutes += Math.max(0, Math.round(minutes) || 0);
        usage.warned = false;
        saveUsage();
        evaluate();
    }

    /** Clears today's used time and bonus. */
    function resetToday() {
        usage = freshUsage();
        saveUsage();
        evaluate();
    }

    function getStatus() {
        return {
            locked,
            limitMinutes: config.dailyMinutes,
            usedSeconds: Math.round(usage.seconds),
            remainingSeconds: remainingSeconds(),
        };
    }

    // ------------------------------------------------------------
    // Wiring
    // ------------------------------------------------------------

    // Stamp activity so an idle, forgotten tab doesn't use up the day
    ['keydown', 'pointerdown', 'pointermove', 'touchstart', 'wheel'].forEach(ev =>
        window.addEventListener(ev, () => { lastActivity = Date.now(); }, { capture: true, passive: true }));

    /**
     * While locked (or while the panel is open) the game must not see any
     * input. This runs in the capture phase on window, ahead of the master
     * keydown listener in game-engine.js and the one in progress.js.
     */
    function guardKeys(e) {
        // Grown-ups' shortcut: Ctrl/Cmd + Shift + G
        if (e.type === 'keydown' && (e.ctrlKey || e.metaKey) && e.shiftKey && e.code === 'KeyG') {
            e.preventDefault();
            e.stopImmediatePropagation();
            openPanel();
            return;
        }
        if (!locked && !panelOpen) return;
        e.stopImmediatePropagation();
        if (panelOpen) {
            // The panel is keyboard-usable (Tab, Enter, Space work natively)
            if (e.type === 'keydown' && e.key === 'Escape') closePanel();
            return;
        }
        // Locked: ignore everything, but leave browser shortcuts (reload, DevTools) alone
        if (e.type === 'keydown') {
            nudgeMoon();
            if (!spoken) speakLock();
        }
        if (!e.ctrlKey && !e.metaKey && !e.altKey && !/^F\d{1,2}$/.test(e.key)) e.preventDefault();
    }
    ['keydown', 'keyup', 'keypress'].forEach(ev => window.addEventListener(ev, guardKeys, true));

    // First touch on a lock screen that loaded cold: speak it (browsers need a gesture)
    window.addEventListener('pointerdown', () => {
        if (locked && !spoken && !panelOpen) speakLock();
    }, true);

    document.addEventListener('visibilitychange', () => {
        lastTick = Date.now();
        if (document.visibilityState === 'hidden') flush();
    });
    window.addEventListener('pagehide', flush);

    /** Saves counted time, but never over an edit someone made by hand. */
    function flush() {
        syncExternalEdits();
        if (dirty) saveUsage();
    }

    // The 🔒 button on the home / progress screens
    const homeHold = makeHoldButton('st-hold-home');
    homeHold.id = 'st-grownup-btn';
    document.body.appendChild(homeHold);

    setInterval(tick, 1000);
    evaluate();   // locked from the very first frame if today's time is already used up

    return { getConfig, setConfig, getStatus, addBonus, resetToday, openPanel };
})();
