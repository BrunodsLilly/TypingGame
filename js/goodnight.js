// ============================================
// GOODNIGHT FARM — tuck the sleepy farm animals into bed (bedtime wind-down)
// ============================================
//
// One bedtime scene is the whole game (like Puzzles). Five sleepy animals
// stand in their hay beds at dusk. Tapping one, pressing its number, or
// pressing any key tucks in the next awake one: it yawns, lies down, a
// blanket slides over it, its eyes close and Zzz float up. Each goodnight
// lights a star and darkens the sky a step. After the fifth, the lights go
// out one by one, the moon rises and a lullaby plays. There are no wrong
// answers: every tap and every key does something gentle.

Object.assign(I18N.en, {
  gnPrompt: 'Time for bed! Tuck everyone in 🌙',
  gnStart: "Time for bed! Let's tuck everyone in.",
  gnNight: 'Goodnight, %s.',
  gnDone: 'Goodnight, farm. Sweet dreams! 🌙',
  gnFarm: 'Goodnight, farm. Sweet dreams!',
  gnHint: 'Tap an animal or press any key to tuck one in · 1-%d picks one',
  gnHintDone: 'Tap the moon or press Space for a lullaby · Esc to leave',
});
Object.assign(I18N.pt, {
  gnPrompt: 'Hora de nanar! Cubra os bichinhos 🌙',
  gnStart: 'Hora de nanar! Vamos pôr os bichinhos para dormir.',
  gnNight: 'Boa noite, %s.',
  gnDone: 'Boa noite, fazenda. Bons sonhos! 🌙',
  gnFarm: 'Boa noite, fazenda. Bons sonhos!',
  gnHint: 'Toque num bichinho ou aperte qualquer tecla · 1-%d escolhe um',
  gnHintDone: 'Toque na lua ou aperte Espaço para a canção de ninar · Esc para sair',
});

/**
 * Per-kind bedtime details for the FARM_ANIMALS drawings (keyed by name):
 * gentle natural coat colors, how far the body sinks when it lies down
 * (feet to belly, in drawing units), where the yawning mouth goes (x, y, r;
 * null for beaked birds), which shade the eyelids are (the head color), and
 * the Portuguese diminutive used for "Boa noite, vaquinha".
 * @type {Object<string, {hues: string[], sink: number, mouth: number[]|null, lid: 'c'|'d', pt: string}>}
 */
const GN_KINDS = {
  dog: { hues: ['#c99862', '#a7774f'], sink: 13, mouth: [107, 57.5, 3.6], lid: 'c', pt: 'cachorrinho' },
  cat: { hues: ['#eea158', '#a3a7b3'], sink: 14, mouth: [91, 53, 3], lid: 'c', pt: 'gatinho' },
  pig: { hues: ['#f6b1c3'], sink: 9, mouth: [92, 63, 3.4], lid: 'c', pt: 'porquinho' },
  cow: { hues: ['#a8734d', '#6d6a78'], sink: 16, mouth: [91, 58.5, 3.4], lid: 'c', pt: 'vaquinha' },
  duck: { hues: ['#f8dc72', '#f3efe4'], sink: 8, mouth: null, lid: 'c', pt: 'patinho' },
  sheep: { hues: ['#f5efe2'], sink: 8, mouth: [92.5, 61, 2.8], lid: 'd', pt: 'ovelhinha' },
  chicken: { hues: ['#f4efe6', '#c97d4a'], sink: 11, mouth: null, lid: 'c', pt: 'galinha' },
};

/** Soft quilt colors, one per bed: [quilt, lighter dots]. */
const GN_BLANKETS = [
  ['#8e9be8', '#d9defc'], ['#e8a0bf', '#fbe0ec'], ['#86cbb7', '#d6f2e9'],
  ['#f0bf7e', '#fde8c8'], ['#b9a3e3', '#ebe2fb'],
];

/** Where each tucked-in animal's star appears in the sky (% of the scene). */
const GN_STAR_SPOTS = [[11, 8], [25, 15], [36, 6], [68, 13], [86, 6]];

/** Soft pentatonic notes for little reactions (C6 major pentatonic). */
const GN_PENTA = [1046.5, 1174.66, 1318.51, 1567.98, 1760];

/** The four lights that go out one by one at bedtime, in order. */
const GN_LIGHTS = ['lantern', 'house-b', 'house-a', 'barn'];

/**
 * Brahms' Lullaby (public domain) as [frequency Hz, beats], quarter note = 1
 * beat, in C major: "Lullaby and goodnight…".
 */
const GN_LULLABY = (() => {
  const C4 = 261.63, D4 = 293.66, E4 = 329.63, F4 = 349.23, G4 = 392, A4 = 440, B4 = 493.88, C5 = 523.25;
  return [
    [E4, 0.5], [E4, 0.5],
    [G4, 1.5], [E4, 0.5], [E4, 1], [G4, 2], [E4, 0.5], [G4, 0.5],
    [C5, 1], [B4, 1.5], [A4, 0.5], [A4, 1], [G4, 1], [D4, 0.5], [E4, 0.5],
    [F4, 1], [D4, 1], [D4, 0.5], [E4, 0.5], [F4, 2], [D4, 0.5], [F4, 0.5],
    [B4, 0.5], [A4, 0.5], [G4, 1], [B4, 1], [C5, 2], [C4, 0.5], [C4, 0.5],
    [C5, 2], [A4, 0.5], [F4, 0.5], [G4, 2], [E4, 0.5], [C4, 0.5],
    [F4, 1], [G4, 1], [A4, 1], [G4, 2], [C4, 0.5], [C4, 0.5],
    [C5, 2], [A4, 0.5], [F4, 0.5], [G4, 2], [E4, 0.5], [C4, 0.5],
    [F4, 1], [E4, 1], [D4, 1], [C4, 3],
  ];
})();

/** A quiet bass note under each bar of the lullaby (after the pickup). */
const GN_LULLABY_BASS = (() => {
  const C3 = 130.81, F3 = 174.61, G3 = 196;
  return [[0, 1], ...[C3, C3, C3, G3, G3, G3, G3, C3, F3, C3, F3, C3, F3, C3, G3, C3].map(f => [f, 3])];
})();

/** Seconds per quarter note for the lullaby. */
const GN_BEAT = 0.55;

/** Soft, slow bedtime voice. */
const GN_RATE = 0.7;

/**
 * State of the bedtime scene, or null when the game isn't running.
 * @type {{field: HTMLElement, scene: HTMLElement, animals: Array<{kind: object, info: object, hex: string, el: HTMLElement, asleep: boolean, rolling: boolean}>, step: number, busy: boolean, finale: boolean, done: boolean, timers: Set<number>, idle: number|null, quietUntil: number, lullabyUntil: number, lastReact: number, tiny: HTMLElement[], stars: HTMLElement[]}|null}
 */
let gnState = null;

/** Private AudioContext for the gliding yawn/murmur sounds (Audio_ only plays fixed tones). */
let gnCtx = null;

// ── Small helpers ──────────────────────────────────────────────────

/**
 * Runs fn after ms, but only while the same bedtime scene is still running.
 * Every pending timer is cancelled by goodnightEndSession().
 * @param {object} st - The gnState the timer belongs to
 * @param {() => void} fn
 * @param {number} ms
 */
function gnLater(st, fn, ms) {
  const id = setTimeout(() => {
    st.timers.delete(id);
    if (gnState === st && currentGame === 'goodnight') fn();
  }, ms);
  st.timers.add(id);
}

/** Returns a running AudioContext for glides, or null (sound off / unsupported). */
function gnAudio() {
  if (!Audio_.enabled) return null;
  try {
    if (!gnCtx) gnCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (gnCtx.state === 'suspended') gnCtx.resume();
    return gnCtx;
  } catch (_) {
    return null;
  }
}

/**
 * Plays a soft gliding note through a low-pass filter (yawns, murmurs).
 * @param {Array<[number, number]>} points - [frequency Hz, seconds since previous point]
 * @param {number} [vol=0.05] - Peak gain
 * @param {OscillatorType} [type='sine']
 * @param {number} [cutoff=1000] - Low-pass cutoff in Hz (lower = breathier)
 */
function gnGlide(points, vol = 0.05, type = 'sine', cutoff = 1000) {
  const c = gnAudio();
  if (!c) return;
  try {
    const t0 = c.currentTime + 0.02;
    const osc = c.createOscillator();
    const lp = c.createBiquadFilter();
    const gain = c.createGain();
    osc.type = type;
    lp.type = 'lowpass';
    lp.frequency.value = cutoff;
    osc.connect(lp);
    lp.connect(gain);
    gain.connect(c.destination);
    let at = t0;
    osc.frequency.setValueAtTime(points[0][0], t0);
    points.slice(1).forEach(([f, dt]) => {
      at += dt;
      osc.frequency.linearRampToValueAtTime(f, at);
    });
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.15);
    gain.gain.setValueAtTime(vol, Math.max(t0 + 0.16, at - 0.4));
    gain.gain.exponentialRampToValueAtTime(0.0001, at);
    osc.start(t0);
    osc.stop(at + 0.05);
  } catch (_) { /* sound is a bonus */ }
}

/** A soft "haaa-ooh" yawn: up, then a long slide down. */
function gnYawnSound(vol = 0.05) {
  gnGlide([[290, 0], [430, 0.45], [400, 0.3], [220, 0.85]], vol, 'triangle', 800);
}

/** A sleepy little "mm-hmm". */
function gnMurmurSound() {
  gnGlide([[196, 0], [233, 0.25], [185, 0.5]], 0.045, 'sine', 700);
}

/** A tiny, quiet note for gentle reactions. */
function gnSoftNote(vol = 0.025) {
  Audio_.tone(GN_PENTA[Math.floor(Math.random() * GN_PENTA.length)], 0.6, 'sine', vol);
}

/** The quiet two-note chime of a new star. */
function gnChime(st) {
  Audio_.tone(1318.51, 1.8, 'sine', 0.03);
  gnLater(st, () => Audio_.tone(1975.53, 1.6, 'sine', 0.016), 160);
}

/** Speaks a bedtime line in the soft, slow voice and keeps murmurs from cutting it off. */
function gnSay(st, text, quietMs = 3500) {
  Audio_.speak(text, GN_RATE);
  st.quietUntil = Date.now() + quietMs;
}

/** The animal's bedtime name: "cow" in English, "vaquinha" in Portuguese. */
function gnPetName(a) {
  return lang === 'pt' ? a.info.pt : a.kind.name;
}

/** A sleepy, trailing version of the animal's sound: "moo…" / "muuu…". */
function gnSleepySound(a) {
  const s = lang === 'pt' ? a.kind.ptSound : a.kind.sound;
  return s.split(' ')[0] + '...';
}

/** "Goodnight, cow. Moo..." / "Boa noite, vaquinha. Muuu..." */
function gnGoodnightLine(a) {
  const sound = gnSleepySound(a);
  return t('gnNight').replace('%s', gnPetName(a)) + ' ' + sound.charAt(0).toUpperCase() + sound.slice(1);
}

/** Points of a five-pointed star centred on (cx, cy). */
function gnStarPts(cx, cy, R, r) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + i * Math.PI / 5;
    const rad = i % 2 ? r : R;
    pts.push(`${(cx + Math.cos(ang) * rad).toFixed(1)},${(cy + Math.sin(ang) * rad).toFixed(1)}`);
  }
  return pts.join(' ');
}

// ── Drawings ───────────────────────────────────────────────────────

/**
 * A FARM_ANIMALS drawing made sleepy: droopy eyelids over each eye (and a
 * closed-eye curve for sleeping), a yawning mouth on the head, and a quilt
 * slipped in between the body and the head, so the head stays on top when
 * it's tucked in. Returned as a nested <svg> placed in the bed's drawing.
 * @param {object} kind - FARM_ANIMALS entry
 * @param {object} info - GN_KINDS entry
 * @param {string} hex - Coat color
 * @param {string[]} quilt - [quilt color, dot color]
 * @returns {string}
 */
function gnAnimalSVG(kind, info, hex, quilt) {
  const d = farmShade(hex, -0.28), l = farmShade(hex, 0.5);
  const lidFill = info.lid === 'd' ? d : hex;
  let svg = kind.draw(hex, d, l);

  // Eyelids (droopy while awake, shut when asleep) after every eye
  svg = svg.replace(/<g class="fa-eye"><ellipse cx="([\d.]+)" cy="([\d.]+)" rx="([\d.]+)" ry="([\d.]+)"[^>]*\/>(?:<circle[^>]*\/>)*<\/g>/g,
    (m, xs, ys, rxs, rys) => {
      const x = +xs, y = +ys, rx = +rxs, ry = +rys;
      const top = (y - ry - 0.7).toFixed(1);
      return m +
        `<g class="gn-lid" style="transform-origin:${x}px ${top}px"><ellipse cx="${x}" cy="${y}" rx="${(rx + 0.7).toFixed(1)}" ry="${(ry + 0.7).toFixed(1)}" fill="${lidFill}" stroke="${FARM_OL}" stroke-width="1.5" vector-effect="non-scaling-stroke"/></g>` +
        `<path class="gn-shut" d="M${(x - rx).toFixed(1)} ${y} Q${x} ${(y + ry * 0.95).toFixed(1)} ${(x + rx).toFixed(1)} ${y}" fill="none" stroke="${FARM_OL}" stroke-width="1.8" stroke-linecap="round"/>`;
    });

  // Yawning mouth: the last group in every drawing is the head
  if (info.mouth) {
    const [mx, my, mr] = info.mouth;
    const end = svg.lastIndexOf('</g>');
    svg = svg.slice(0, end) +
      `<g class="gn-mouth" style="transform-origin:${mx}px ${my - mr}px"><ellipse cx="${mx}" cy="${my}" rx="${(mr * 0.85).toFixed(1)}" ry="${(mr * 1.2).toFixed(1)}" fill="#7a2d3f" stroke="${FARM_OL}" stroke-width="1.3"/>` +
      `<ellipse cx="${mx}" cy="${(my + mr * 0.6).toFixed(1)}" rx="${(mr * 0.5).toFixed(1)}" ry="${(mr * 0.35).toFixed(1)}" fill="#ff8fab"/></g>` +
      svg.slice(end);
  }

  // The quilt, drawn over the body but under the head
  const [qc, qd] = quilt;
  const dots = [[28, 74], [42, 66], [56, 79], [70, 68], [80, 84], [34, 90], [64, 93]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${qd}"/>`).join('');
  const blanket = `<g class="gn-blanket" style="transform-origin:50px 60px">
      <path d="M11 104 Q5 70 18 58 Q46 44 86 50 Q97 72 95 104 Q52 110 11 104 Z" fill="${qc}" ${FARM_S}/>
      ${dots}
      <path d="M18 58 Q46 44 86 50 Q89 55 89.5 60 Q50 53 14 67 Q14 61 18 58 Z" fill="#fdf6ea" ${FARM_S}/>
      <path d="M19 63 Q48 51 86 55.5" fill="none" stroke="${qc}" stroke-width="1.4" stroke-dasharray="3 3" stroke-linecap="round"/>
    </g>`;
  svg = svg.replace('<g class="fa-head"', blanket + '<g class="fa-head"');

  return svg.replace('<svg viewBox="0 0 120 100"', '<svg x="8" y="6" width="120" height="100" viewBox="0 0 120 100" overflow="visible"');
}

/**
 * A hay-tuft (scalloped) outline along the lower half of an ellipse,
 * from its right end round to its left end.
 */
function gnHayArc(cx, cy, rx, ry, bumps) {
  let d = '';
  for (let k = 1; k <= bumps; k++) {
    const a0 = (k - 1) * Math.PI / bumps, a1 = k * Math.PI / bumps, am = (a0 + a1) / 2;
    const cpx = cx + Math.cos(am) * rx * 1.09, cpy = cy + Math.sin(am) * ry * 1.22;
    d += ` Q${cpx.toFixed(1)} ${cpy.toFixed(1)} ${(cx + Math.cos(a1) * rx).toFixed(1)} ${(cy + Math.sin(a1) * ry).toFixed(1)}`;
  }
  return d;
}

/** Back half of a hay nest (behind the animal), in bed units (150×130). */
function gnNestBack() {
  return `<path d="M22 100 l-6 -9 M34 94 l-3 -10 M52 90 l1 -9 M98 90 l1 -9 M116 94 l4 -9 M128 100 l7 -8" stroke="#d9ab58" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="75" cy="105" rx="67" ry="19" fill="#c79a4e" ${FARM_S}/>
    <ellipse cx="75" cy="104" rx="55" ry="12" fill="#8a6431"/>
    <path d="M20 98 l10 -4 M38 92 l9 -3 M60 89 l10 -1 M84 89 l10 1 M106 92 l9 3 M122 97 l9 4" stroke="#e8c47a" stroke-width="2.2" stroke-linecap="round"/>`;
}

/** Front lip of a hay nest (in front of the animal), with a tufty edge. */
function gnNestFront() {
  return `<path d="M141 104${gnHayArc(75, 104, 66, 22, 11)} Q30 121 75 121 Q120 121 141 104 Z" fill="#d9ab58" ${FARM_S}/>
    <path d="M22 113 l9 5 M37 118 l9 3 M55 121 l8 2 M72 122 l9 1 M90 121 l9 -1 M107 118 l8 -3 M121 113 l9 -5" stroke="#f3d38c" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M29 119 l6 6 M62 123 l6 3 M96 123 l6 -3 M124 117 l5 -5" stroke="#b07d36" stroke-width="2" stroke-linecap="round"/>`;
}

/** One bed: nest, animal (with roll/hop/sink/breathe layers), Zzz and keycap. */
function gnBedHTML(a, i) {
  return `<div class="gn-bed gn-slot${i}" data-idx="${i}" style="--gn-sink:${a.info.sink}px;--gn-bl:${a.blink}s;--gn-bd:-${a.delay}s">
    <svg class="gn-bed-svg" viewBox="0 0 150 130" aria-hidden="true">
      ${gnNestBack()}
      <g class="gn-roll"><g class="gn-hop"><g class="gn-sink"><g class="gn-breathe">${a.svg}</g></g></g></g>
      ${gnNestFront()}
    </svg>
    <div class="gn-zzz"><span>z</span><span>z</span><span>Z</span></div>
    <span class="gn-key">${keycapHTML(String(i + 1))}</span>
  </div>`;
}

/**
 * The barn with its silo. With `glow`, only the loft window's light (drawn
 * in a second layer above the night veil, so it stays bright).
 */
function gnBarnSVG(glow) {
  if (glow) {
    return `<g class="gn-light" data-light="barn"><circle cx="43" cy="30.5" r="24" fill="url(#gn-glow)"/>
      <rect x="34" y="24" width="18" height="13" fill="#ffd77a" ${FARM_S}/>
      <path d="M43 24 V37 M34 30.5 H52" stroke="#c98f3a" stroke-width="1.6"/></g>`;
  }
  return `<rect x="84" y="24" width="24" height="72" fill="#a9b2c6" ${FARM_S}/>
    <path d="M84 36 H108 M84 52 H108 M84 68 H108 M84 84 H108" stroke="#8592ab" stroke-width="2"/>
    <path d="M84 25 Q96 6 108 25 Z" fill="#6f7b98" ${FARM_S}/>
    <rect x="10" y="42" width="66" height="54" fill="#b4433d" ${FARM_S}/>
    <path d="M18 48 V94 M26 48 V94 M60 48 V94 M68 48 V94" stroke="#94332f" stroke-width="1.5"/>
    <path d="M4 46 L43 12 L82 46 Z" fill="#6e2727" ${FARM_S}/>
    <path d="M6 45 L43 13 L80 45" fill="none" stroke="#efe4d6" stroke-width="3.5" stroke-linejoin="round"/>
    <rect x="34" y="24" width="18" height="13" fill="#2f3157" ${FARM_S}/>
    <rect x="28" y="60" width="30" height="36" fill="#8a2f2c" stroke="#efe4d6" stroke-width="3"/>
    <path d="M28 60 L58 96 M58 60 L28 96" stroke="#efe4d6" stroke-width="3"/>`;
}

/** The little farmhouse; with `glow`, just its two window lights. */
function gnHouseSVG(glow) {
  const win = (x, id) => glow
    ? `<g class="gn-light" data-light="${id}"><circle cx="${x + 8}" cy="59" r="20" fill="url(#gn-glow)"/>
        <rect x="${x}" y="52" width="16" height="14" rx="1.5" fill="#ffd77a" ${FARM_S}/>
        <path d="M${x + 8} 52 V66 M${x} 59 H${x + 16}" stroke="#c98f3a" stroke-width="1.6"/>
        <path d="M${x + 1.5} 53.5 Q${x + 4} 60 ${x + 2} 64.5 M${x + 14.5} 53.5 Q${x + 12} 60 ${x + 14} 64.5" stroke="#f2a65a" stroke-width="2" fill="none" stroke-linecap="round"/></g>`
    : `<rect x="${x}" y="52" width="16" height="14" rx="1.5" fill="#2f3157" ${FARM_S}/>`;
  if (glow) return win(19, 'house-a') + win(65, 'house-b');
  return `<rect x="66" y="12" width="10" height="24" fill="#8a5145" ${FARM_S}/>
    <rect x="12" y="40" width="76" height="48" fill="#e9d2a8" ${FARM_S}/>
    <path d="M12 50 H88 M12 62 H88 M12 74 H88" stroke="#d7bd90" stroke-width="1.2"/>
    <path d="M3 44 L50 9 L97 44 Z" fill="#5b4a78" ${FARM_S}/>
    <path d="M43 88 V68 Q50 60 57 68 V88 Z" fill="#8a5a3c" ${FARM_S}/>
    <circle cx="54" cy="78" r="1.4" fill="#f1c40f"/>
    ${win(19)}${win(65)}`;
}

/** A round dusk tree. */
function gnTreeSVG() {
  return `<rect x="25" y="44" width="10" height="34" rx="3" fill="#6f4a33" ${FARM_S}/>
    <circle cx="18" cy="36" r="15" fill="#3c6e4c" ${FARM_S}/><circle cx="42" cy="36" r="15" fill="#3c6e4c" ${FARM_S}/>
    <circle cx="30" cy="21" r="17" fill="#457c56" ${FARM_S}/><circle cx="30" cy="38" r="12" fill="#457c56"/>`;
}

/** The lantern post; with `glow`, the lantern's light. */
function gnLanternSVG(glow) {
  if (glow) {
    return `<g class="gn-light" data-light="lantern"><circle cx="20" cy="27" r="20" fill="url(#gn-glow)"/>
      <rect x="13" y="19" width="14" height="16" rx="2" fill="#ffe08a" stroke="${FARM_OL}" stroke-width="2"/>
      <path d="M20 31 q-3 -4 0 -8 q3 4 0 8 Z" fill="#ffb347"/></g>`;
  }
  return `<rect x="17" y="36" width="6" height="64" rx="2" fill="#6b4a33" ${FARM_S}/>
    <path d="M11 19 L20 11 L29 19 Z" fill="#3b3d55" stroke="${FARM_OL}" stroke-width="2" stroke-linejoin="round"/>
    <rect x="13" y="19" width="14" height="16" rx="2" fill="#2f3157" stroke="${FARM_OL}" stroke-width="2"/>
    <rect x="12" y="34" width="16" height="4" rx="1.5" fill="#3b3d55" stroke="${FARM_OL}" stroke-width="2"/>`;
}

/** The smiling sleepy moon (its smile appears once it has risen). */
function gnMoonSVG() {
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="50" fill="url(#gn-moonglow)"/>
    <circle cx="50" cy="50" r="31" fill="#fff2bf" stroke="#e7cf82" stroke-width="2"/>
    <circle cx="66" cy="36" r="5" fill="#f5e2a2"/><circle cx="34" cy="66" r="4" fill="#f5e2a2"/><circle cx="70" cy="62" r="3" fill="#f5e2a2"/>
    <path d="M35 47 q5 5 10 0 M55 47 q5 5 10 0" fill="none" stroke="#a7843c" stroke-width="2.4" stroke-linecap="round"/>
    <ellipse cx="34" cy="56" rx="5" ry="3" fill="#ffb7a6" opacity="0.65"/><ellipse cx="66" cy="56" rx="5" ry="3" fill="#ffb7a6" opacity="0.65"/>
    <path class="gm-flat" d="M44 60 h12" fill="none" stroke="#a7843c" stroke-width="2.4" stroke-linecap="round"/>
    <path class="gm-smile" d="M42 58 q8 8 16 0" fill="none" stroke="#a7843c" stroke-width="2.4" stroke-linecap="round"/>
  </svg>`;
}

/** A soft, rounded star. */
function gnStarSVG() {
  return `<svg viewBox="0 0 40 40" aria-hidden="true"><polygon points="${gnStarPts(20, 21, 15, 7)}" fill="#fff1a8" stroke="#fff1a8" stroke-width="4" stroke-linejoin="round"/></svg>`;
}

/**
 * Builds the whole bedtime scene. Sky objects sit under the night veil and
 * darken with it; window lights, stars and the moon sit above it; the beds
 * sit on top of everything.
 * @param {object} st - Scene data (animals, tiny stars, fireflies)
 * @returns {string}
 */
function gnSceneHTML(st) {
  let h = `<svg class="gn-defs" width="0" height="0" aria-hidden="true"><defs>
      <radialGradient id="gn-glow"><stop offset="0" stop-color="#ffd77a" stop-opacity="0.75"/><stop offset="0.45" stop-color="#ffc561" stop-opacity="0.3"/><stop offset="1" stop-color="#ffc561" stop-opacity="0"/></radialGradient>
      <radialGradient id="gn-moonglow"><stop offset="0.55" stop-color="#fff4c4" stop-opacity="0.45"/><stop offset="0.75" stop-color="#fff4c4" stop-opacity="0.12"/><stop offset="1" stop-color="#fff4c4" stop-opacity="0"/></radialGradient>
    </defs></svg>`;
  h += '<div class="gn-sky gn-sky0"></div><div class="gn-sky gn-sky1"></div><div class="gn-sky gn-sky2"></div>';
  h += '<div class="gn-cloud gc1"></div><div class="gn-cloud gc2"></div><div class="gn-sun"></div>';
  st.tinyData.forEach(s => {
    h += `<i class="gn-tiny" data-n="${s.n}" style="left:${s.x}%;top:${s.y}%;--ts:${s.s}px;--tw:${s.tw}s;--td:-${s.td}s"></i>`;
  });
  GN_STAR_SPOTS.forEach(([x, y]) => { h += `<span class="gn-star" style="left:${x}%;top:${y}%">${gnStarSVG()}</span>`; });
  h += `<div class="gn-moon">${gnMoonSVG()}</div>`;
  h += `<svg class="gn-hills" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 20 L0 8 Q12 1 26 6 Q40 11 52 4 Q68 -2 82 6 Q92 10 100 5 L100 20 Z" fill="#7b7db3"/>
      <path d="M0 20 L0 13 Q18 7 36 12 Q55 17 72 10 Q86 6 100 11 L100 20 Z" fill="#5f8c78"/></svg>`;
  h += '<div class="gn-meadow"></div>';
  h += `<div class="gn-obj gn-barn"><svg class="gn-base" viewBox="0 0 112 100" aria-hidden="true">${gnBarnSVG(false)}</svg>` +
    `<svg class="gn-glow" viewBox="0 0 112 100" aria-hidden="true">${gnBarnSVG(true)}</svg></div>`;
  h += `<div class="gn-obj gn-tree"><svg class="gn-base" viewBox="0 0 60 80" aria-hidden="true">${gnTreeSVG()}</svg></div>`;
  h += `<div class="gn-obj gn-house"><svg class="gn-base" viewBox="0 0 100 90" aria-hidden="true">${gnHouseSVG(false)}</svg>` +
    `<svg class="gn-glow" viewBox="0 0 100 90" aria-hidden="true">${gnHouseSVG(true)}</svg></div>`;
  h += `<svg class="gn-fence" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
      <rect x="0" y="3" width="100" height="1.6" fill="#d9c09a"/><rect x="0" y="6.5" width="100" height="1.6" fill="#d9c09a"/>
      ${Array.from({ length: 21 }, (_, i) => `<rect x="${i * 5 - 0.6}" y="1" width="1.2" height="9" fill="#c8ab83"/>`).join('')}
    </svg>`;
  h += `<div class="gn-obj gn-lantern"><svg class="gn-base" viewBox="0 0 40 100" aria-hidden="true">${gnLanternSVG(false)}</svg>` +
    `<svg class="gn-glow" viewBox="0 0 40 100" aria-hidden="true">${gnLanternSVG(true)}</svg></div>`;
  h += '<div class="gn-veil"></div>';
  st.animals.forEach((a, i) => { h += gnBedHTML(a, i); });
  st.flyData.forEach(f => {
    h += `<span class="gn-fly" style="left:${f.x}%;top:${f.y}%;--fx:${f.dx}px;--fy:${f.dy}px;--fd:${f.d}s;--fdl:-${f.dl}s;--fg:${f.g}s"><i></i></span>`;
  });
  return h;
}

// ── Game flow ──────────────────────────────────────────────────────

/** Writes the prompt line and the adult's key hint (also used on a language switch). */
function gnRenderPrompt() {
  const st = gnState;
  promptEmoji.textContent = '';
  promptText.innerHTML = `${st.done ? t('gnDone') : t('gnPrompt')} <button class="farm-say gn-say" aria-label="say again">🔊</button>`;
  promptText.querySelector('.gn-say').addEventListener('click', gnSayPrompt);
  setKeyHint(st.done ? t('gnHintDone') : t('gnHint').replace('%d', st.animals.length));
}

/** Says the prompt again (speaker button) unless a goodnight is being spoken. */
function gnSayPrompt() {
  const st = gnState;
  if (!st || st.busy || Date.now() < st.quietUntil) return;
  gnSay(st, st.done ? t('gnFarm') : t('gnStart'));
}

/** Re-labels the scene after a language switch without waking anyone up. */
function goodnightRelabel() {
  const st = gnState;
  if (!st) return;
  gnRenderPrompt();
  if (!st.busy && Date.now() >= st.quietUntil) gnSay(st, st.done ? t('gnFarm') : t('gnStart'));
}

/** Stops every timer of the bedtime scene (called from goHome). */
function goodnightEndSession() {
  if (!gnState) return;
  gnState.timers.forEach(clearTimeout);
  gnState.timers.clear();
  if (gnState.idle) clearInterval(gnState.idle);
  gnState = null;
}

/**
 * Sets up the bedtime scene: five sleepy animals (different kinds, gentle
 * natural colors) in hay beds at sunset. Runs inside nextRound()'s seeded
 * window, so all the scene's randomness is drawn synchronously here.
 */
function goodnightRound() {
  goodnightEndSession();
  const kinds = shuffle(FARM_ANIMALS).slice(0, 5);
  const quilts = shuffle(GN_BLANKETS);
  const animals = kinds.map((kind, i) => {
    const info = GN_KINDS[kind.name];
    const hex = info.hues[Math.floor(Math.random() * info.hues.length)];
    return {
      kind, info, hex, el: null, asleep: false, rolling: false,
      svg: gnAnimalSVG(kind, info, hex, quilts[i]),
      blink: (6 + Math.random() * 3).toFixed(2),
      delay: (Math.random() * 6).toFixed(2),
    };
  });
  const tinyData = Array.from({ length: 28 }, (_, i) => ({
    n: 1 + (i % 6), x: (2 + Math.random() * 96).toFixed(1), y: (2 + Math.random() * 22).toFixed(1),
    s: (1.6 + Math.random() * 1.8).toFixed(1), tw: (2.5 + Math.random() * 3).toFixed(1), td: (Math.random() * 4).toFixed(1),
  }));
  const flyData = Array.from({ length: 9 }, () => ({
    x: (5 + Math.random() * 90).toFixed(1), y: (38 + Math.random() * 52).toFixed(1),
    dx: Math.round((Math.random() - 0.5) * 120), dy: Math.round(-20 - Math.random() * 50),
    d: (9 + Math.random() * 8).toFixed(1), dl: (Math.random() * 9).toFixed(1), g: (1.8 + Math.random() * 1.6).toFixed(1),
  }));

  const st = gnState = {
    field: null, scene: null, animals, tinyData, flyData, step: 0,
    busy: false, finale: false, done: false, timers: new Set(), idle: null,
    quietUntil: 0, lullabyUntil: 0, lastReact: 0, tiny: [], stars: [],
  };

  extraArea.innerHTML = `<div class="gn-field" id="gn-field"><div class="gn-scene" data-step="0">${gnSceneHTML(st)}</div></div>`;
  st.field = extraArea.querySelector('#gn-field');
  st.scene = st.field.querySelector('.gn-scene');
  animals.forEach((a, i) => { a.el = st.scene.querySelector(`.gn-bed[data-idx="${i}"]`); });
  st.tiny = [...st.scene.querySelectorAll('.gn-tiny')];
  st.stars = [...st.scene.querySelectorAll('.gn-star')];
  st.field.addEventListener('pointerdown', gnPointer);

  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';
  gnRenderPrompt();

  // "Lullaby and goodnight…" softly, then the bedtime prompt
  Audio_.melody(GN_LULLABY.slice(0, 8), GN_BEAT, 0.045, 'sine');
  Audio_.melody(GN_LULLABY_BASS.slice(0, 3), GN_BEAT, 0.03, 'sine');
  gnLater(st, () => { if (!st.busy) gnSay(st, t('gnStart'), 2500); }, 700);

  // Now and then a sleepy animal yawns on its own
  st.idle = setInterval(() => gnAmbientYawn(st), 5200);
}

/** Moves the sky one step toward night and shows the stars that belong to it. */
function gnSetStep(st, n) {
  st.scene.dataset.step = String(n);
  st.tiny.forEach(el => el.classList.toggle('gn-on', +el.dataset.n <= n));
}

/** Index of the next awake animal (left to right), or -1. */
function gnNextAwake(st) {
  return st.animals.findIndex(a => !a.asleep);
}

/** Presses the keycap on a bed (visual feedback for number keys). */
function gnPressKeycap(st, i) {
  const kc = st.animals[i].el.querySelector('.keycap');
  if (!kc) return;
  kc.classList.add('pressed-anim');
  setTimeout(() => kc.classList.remove('pressed-anim'), 150);
}

/**
 * Keyboard: any key tucks in the next awake animal, a number key tucks in
 * (or, if asleep, rolls over) that one. After bedtime, Space plays the
 * lullaby again and other keys twinkle a star.
 * @param {string} key - e.key lowercased (' ' for Space)
 */
function handleGoodnightKey(key) {
  const st = gnState;
  if (!st) return;
  const n = /^[1-9]$/.test(key) ? parseInt(key) - 1 : -1;
  const pick = n >= 0 && n < st.animals.length ? n : -1;
  if (pick >= 0) gnPressKeycap(st, pick);

  if (st.done) {
    if (key === ' ' || key === 'enter') gnMoonTap(st);
    else if (pick >= 0) gnMurmur(st, pick);
    else gnSkyTwinkle(st);
    return;
  }
  if (st.busy) {
    gnBusyReact(st, pick >= 0 ? pick : gnNextAwake(st));
    return;
  }
  const i = pick >= 0 ? pick : gnNextAwake(st);
  if (i < 0) return;
  if (st.animals[i].asleep) gnMurmur(st, i);
  else gnTuck(st, i);
}

/**
 * Touch/click on the scene. The moon (after bedtime) plays the lullaby; a
 * tap near an animal counts for the nearest one (generous, toddler-sized
 * targets); a tap on the empty sky leaves a little twinkle.
 * @param {PointerEvent} e
 */
function gnPointer(e) {
  const st = gnState;
  if (!st || !e.isPrimary) return;
  e.preventDefault();
  if (st.finale) {
    const m = st.scene.querySelector('.gn-moon').getBoundingClientRect();
    const pad = m.width * 0.25;
    if (e.clientX > m.left - pad && e.clientX < m.right + pad && e.clientY > m.top - pad && e.clientY < m.bottom + pad) {
      if (st.done) gnMoonTap(st);
      else gnSkyTwinkle(st, e);
      return;
    }
  }
  let best = -1, bestD = 1.3;
  st.animals.forEach((a, i) => {
    const r = a.el.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    const dy = (e.clientY - (r.top + r.height * 0.55)) / (r.height / 2);
    const d = Math.hypot(dx, dy);
    if (d < bestD) { bestD = d; best = i; }
  });
  if (best < 0) { gnSkyTwinkle(st, e); return; }
  if (st.done) { gnMurmur(st, best); return; }
  if (st.busy) { gnBusyReact(st, best); return; }
  if (st.animals[best].asleep) gnMurmur(st, best);
  else gnTuck(st, best);
}

/**
 * Tucks an animal in: a big yawn, it lies down in its hay bed, a quilt
 * slides over it, its eyes close and Zzz float up while a soft voice says
 * goodnight. Then a star lights up, the sky darkens a step, and a star is
 * earned (the fifth hands over to goodnightFinale()). Other taps are
 * ignored, with a tiny reaction, until it has settled.
 */
function gnTuck(st, i) {
  const a = st.animals[i];
  const bed = a.el;
  st.busy = true;
  a.asleep = true;
  bed.classList.remove('gn-yawn', 'gn-peek');
  void bed.offsetWidth;
  bed.classList.add('gn-yawn', 'gn-settling');
  gnYawnSound(0.05);

  gnLater(st, () => {
    bed.classList.remove('gn-yawn');
    bed.classList.add('gn-asleep');
  }, 1600);
  gnLater(st, () => gnSay(st, gnGoodnightLine(a), 3200), 1800);
  gnLater(st, () => bed.classList.add('gn-tucked'), 2100);
  gnLater(st, () => {
    bed.classList.add('gn-zzz-on');
    bed.classList.remove('gn-settling');
    st.step++;
    gnSetStep(st, st.step);
    st.stars[st.step - 1].classList.add('gn-on');
    gnChime(st);
    earnStar(); // the fifth star calls goodnightFinale() synchronously
  }, 3300);
  gnLater(st, () => { if (!st.finale) st.busy = false; }, 4700);
}

/** A sleeping animal rolls over and murmurs (or whispers its sound). */
function gnMurmur(st, i) {
  const a = st.animals[i];
  if (a.rolling) return;
  a.rolling = true;
  a.el.classList.toggle('gn-flipped');
  a.el.classList.add('gn-rolling');
  gnMurmurSound();
  gnZPuff(st, a);
  if (!st.busy && Date.now() >= st.quietUntil) gnSay(st, gnSleepySound(a), 2200);
  gnLater(st, () => {
    a.rolling = false;
    a.el.classList.remove('gn-rolling');
  }, 1300);
}

/** One big, slow "Z" drifting up from a sleeping animal. */
function gnZPuff(st, a) {
  const z = document.createElement('span');
  z.className = 'gn-zpuff';
  z.textContent = 'Z';
  a.el.appendChild(z);
  gnLater(st, () => z.remove(), 2600);
}

/**
 * While an animal is settling (or the lights are going out), other taps
 * and keys get a tiny reaction instead of interrupting the goodnight: an
 * awake animal peeks up with a soft note, a sleeping one stirs.
 */
function gnBusyReact(st, i) {
  const now = Date.now();
  if (now - st.lastReact < 300) return;
  st.lastReact = now;
  gnSoftNote(0.02);
  const a = i >= 0 ? st.animals[i] : null;
  if (!a) { gnSkyTwinkle(st, null, true); return; }
  if (a.asleep) {
    if (!a.el.classList.contains('gn-settling')) gnZPuff(st, a);
    return;
  }
  a.el.classList.remove('gn-peek');
  void a.el.offsetWidth;
  a.el.classList.add('gn-peek');
  gnLater(st, () => a.el.classList.remove('gn-peek'), 1000);
}

/** Every so often one awake animal yawns on its own (silently soft). */
function gnAmbientYawn(st) {
  if (gnState !== st || st.busy || st.finale || Math.random() < 0.35) return;
  const awake = st.animals.filter(a => !a.asleep && !a.el.classList.contains('gn-peek'));
  if (!awake.length) return;
  const a = awake[Math.floor(Math.random() * awake.length)];
  a.el.classList.add('gn-yawn');
  gnYawnSound(0.018);
  gnLater(st, () => { if (!a.asleep) a.el.classList.remove('gn-yawn'); }, 1650);
}

/**
 * A little twinkle in the sky: at the tap, or (keys) somewhere random.
 * @param {object} st
 * @param {PointerEvent|null} [e]
 * @param {boolean} [silent=false]
 */
function gnSkyTwinkle(st, e = null, silent = false) {
  const now = Date.now();
  if (!silent) {
    if (now - st.lastReact < 250) return;
    st.lastReact = now;
    gnSoftNote(0.025);
  }
  const fr = st.field.getBoundingClientRect();
  const x = e ? e.clientX - fr.left : fr.width * (0.08 + Math.random() * 0.84);
  const y = e ? e.clientY - fr.top : fr.height * (0.05 + Math.random() * 0.25);
  const s = document.createElement('span');
  s.className = 'gn-sparkle';
  s.innerHTML = gnStarSVG();
  s.style.left = x + 'px';
  s.style.top = y + 'px';
  st.scene.appendChild(s);
  gnLater(st, () => s.remove(), 1800);
}

/** Plays Brahms' Lullaby (once at a time) and makes the moon glow. */
function gnLullaby(st) {
  const moon = st.scene.querySelector('.gn-moon');
  moon.classList.remove('gn-hum');
  void moon.offsetWidth;
  moon.classList.add('gn-hum');
  if (Date.now() < st.lullabyUntil) return;
  Audio_.stopMusic();
  const secs = Audio_.melody(GN_LULLABY, GN_BEAT, 0.06, 'sine');
  Audio_.melody(GN_LULLABY_BASS, GN_BEAT, 0.035, 'sine');
  st.lullabyUntil = Date.now() + secs * 1000;
}

/** The moon was tapped (or Space pressed) after bedtime. */
function gnMoonTap(st) {
  if (Date.now() >= st.lullabyUntil) gnSoftNote(0.02);
  gnLullaby(st);
}

/**
 * The calm finale, called by earnStar() on the fifth star instead of the
 * grand finale. Waits for the last goodnight to finish, then the lantern,
 * house and barn lights go out one by one, the moon rises and smiles,
 * fireflies come out, a soft voice says "Goodnight, farm. Sweet dreams!",
 * and the lullaby plays. The scene then stays as a sleeping farm.
 */
function goodnightFinale() {
  const st = gnState;
  if (!st || st.finale) return;
  st.finale = true;
  st.busy = true;
  if (st.idle) { clearInterval(st.idle); st.idle = null; }

  const start = 2000, gap = 1100;
  GN_LIGHTS.forEach((id, k) => gnLater(st, () => {
    st.scene.querySelectorAll(`[data-light="${id}"]`).forEach(el => el.classList.add('gn-off'));
    Audio_.tone([784, 659.25, 587.33, 523.25][k], 0.7, 'sine', 0.03);
  }, start + k * gap));

  const moonAt = start + GN_LIGHTS.length * gap + 200;
  gnLater(st, () => {
    gnSetStep(st, 6);
    st.scene.classList.add('gn-moonrise');
    Audio_.melody([[523.25, 1], [659.25, 1], [783.99, 1], [1046.5, 3]], 0.22, 0.025, 'sine');
  }, moonAt);
  gnLater(st, () => st.scene.classList.add('gn-fireflies'), moonAt + 1400);
  gnLater(st, () => {
    st.done = true;
    st.busy = false;
    gnRenderPrompt();
    gnSay(st, t('gnFarm'), 3600);
  }, moonAt + 2600);
  gnLater(st, () => gnLullaby(st), moonAt + 6000);
}
