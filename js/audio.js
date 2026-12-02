// ============================================
// Audio Engine (Web Audio API + Speech Synthesis)
// ============================================

/**
 * Audio singleton providing sound effects via Web Audio API
 * and voice prompts via SpeechSynthesis.
 *
 * @type {{
 *   correct: () => void,
 *   wrong: () => void,
 *   celebration: () => void,
 *   tap: () => void,
 *   melody: (notes: Array<[number, number]>, beat?: number, vol?: number|'triangle'|'bell', type?: OscillatorType|'bell') => number,
 *   stopMusic: () => void,
 *   tone: (freq: number, dur: number, type?: OscillatorType, vol?: number) => void,
 *   bell: (freq: number, dur?: number, vol?: number) => void,
 *   jingle: (n?: number) => void,
 *   pop: (freq?: number, vol?: number) => void,
 *   whoosh: (dur?: number, vol?: number) => void,
 *   note: (freq: number, instrument?: string) => void,
 *   speak: (text: string, rate?: number, language?: string, pitch?: number) => void,
 *   toggle: () => boolean,
 *   enabled: boolean
 * }}
 */
const Audio_ = (() => {
    /** @type {AudioContext|null} */
    let ctx = null;

    /** @type {boolean} */
    let soundEnabled = true;

    /** @type {SpeechSynthesisVoice|null} */
    let speechVoice = null;

    /** @type {SpeechSynthesisVoice|null} */
    let speechVoicePt = null;

    /** @type {SpeechSynthesisVoice|null} */
    let speechVoiceKo = null;

    /**
     * Lazily creates (or resumes) the shared AudioContext.
     * @returns {AudioContext}
     */
    function getCtx() {
        if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.state === 'suspended') ctx.resume();
        return ctx;
    }

    /**
     * Plays a single oscillator tone.
     * @param {number} freq - Frequency in Hz
     * @param {number} dur - Duration in seconds
     * @param {OscillatorType} [type='sine'] - Oscillator waveform type
     * @param {number} [vol=0.25] - Starting gain (0-1)
     */
    function tone(freq, dur, type = 'sine', vol = 0.25) {
        if (!soundEnabled) return;
        const c = getCtx();
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.connect(gain);
        gain.connect(c.destination);
        osc.frequency.value = freq;
        osc.type = type;
        gain.gain.setValueAtTime(vol, c.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
        osc.start(c.currentTime);
        osc.stop(c.currentTime + dur);
    }

    /** Plays a three-note ascending chime for correct answers. */
    function correct() {
        tone(523, 0.12);
        setTimeout(() => tone(659, 0.12), 60);
        setTimeout(() => tone(784, 0.15), 120);
    }

    /** Plays a low-pitched tone for wrong answers. */
    function wrong() {
        tone(250, 0.18, 'triangle', 0.15);
    }

    /** Plays a four-note ascending fanfare for celebrations. */
    function celebration() {
        tone(523, 0.12);
        setTimeout(() => tone(659, 0.12), 80);
        setTimeout(() => tone(784, 0.12), 160);
        setTimeout(() => tone(1047, 0.3), 240);
    }

    /** @type {number[]} Pending note timeouts of tunes still playing */
    let musicTimers = [];

    /**
     * Plays a music-box style tune. A frequency of 0 is a rest.
     * @param {Array<[number, number]>} notes - [frequency Hz, beats] pairs
     * @param {number} [beat=0.25] - Seconds per beat
     * @param {number|'triangle'|'bell'} [vol=0.2] - Gain per note (0-1); lower for
     *   lullabies. A timbre string here is shorthand for the `type` argument.
     * @param {OscillatorType|'bell'} [type='triangle'] - Oscillator waveform, or
     *   'bell' for ringing bells
     * @returns {number} Total length in seconds
     */
    function melody(notes, beat = 0.25, vol = 0.2, type = 'triangle') {
        if (typeof vol === 'string') { type = vol; vol = 0.2; }
        let at = 0;
        notes.forEach(([freq, beats]) => {
            const len = beats * beat;
            if (freq > 0) {
                const id = setTimeout(() => {
                    musicTimers = musicTimers.filter(x => x !== id);
                    if (type === 'bell') bell(freq, Math.max(0.5, len * 2.2), vol);
                    else tone(freq, len * 0.95, type, vol);
                }, at * 1000);
                musicTimers.push(id);
            }
            at += len;
        });
        return at;
    }

    /** Silences any tune still queued by melody() (e.g. when leaving a game). */
    function stopMusic() {
        musicTimers.forEach(clearTimeout);
        musicTimers = [];
    }

    /**
     * Plays a ringing bell: a sine fundamental plus two quickly-fading
     * inharmonic partials, which is what makes a bell sound like a bell.
     * @param {number} freq - Fundamental in Hz
     * @param {number} [dur=1.2] - Ring time in seconds
     * @param {number} [vol=0.2] - Peak gain (0-1)
     */
    function bell(freq, dur = 1.2, vol = 0.2) {
        if (!soundEnabled) return;
        const c = getCtx();
        const t0 = c.currentTime;
        [[1, 1], [2.756, 0.32], [5.404, 0.12]].forEach(([mult, amp]) => {
            const osc = c.createOscillator();
            const gain = c.createGain();
            osc.type = 'sine';
            osc.frequency.value = freq * mult;
            const end = t0 + dur / Math.sqrt(mult);
            gain.gain.setValueAtTime(0.0001, t0);
            gain.gain.exponentialRampToValueAtTime(vol * amp, t0 + 0.006);
            gain.gain.exponentialRampToValueAtTime(0.0001, end);
            osc.connect(gain);
            gain.connect(c.destination);
            osc.start(t0);
            osc.stop(end + 0.02);
        });
    }

    /** Sleigh bells: a quick shimmer of tiny high bells. */
    function jingle(n = 9) {
        for (let i = 0; i < n; i++) {
            setTimeout(() => bell(2300 + Math.random() * 900, 0.22, 0.05), i * 60 + Math.random() * 30);
        }
    }

    /**
     * Plays a balloon "pop": a short burst of filtered noise.
     * @param {number} [freq=1500] - Band center in Hz (lower = squelchier "splat")
     * @param {number} [vol=0.6] - Gain (0-1)
     */
    function pop(freq = 1500, vol = 0.6) {
        if (!soundEnabled) return;
        const c = getCtx();
        const len = Math.floor(c.sampleRate * 0.14);
        const buf = c.createBuffer(1, len, c.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4);
        const src = c.createBufferSource();
        src.buffer = buf;
        const filter = c.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = freq;
        filter.Q.value = 0.8;
        const gain = c.createGain();
        gain.gain.value = vol;
        src.connect(filter);
        filter.connect(gain);
        gain.connect(c.destination);
        src.start();
    }

    /**
     * Plays a gust of wind: filtered noise that swells and fades while its
     * pitch sweeps up and back down (the wolf's huffing and puffing).
     * @param {number} [dur=0.8] - Length in seconds
     * @param {number} [vol=0.4] - Peak gain (0-1)
     */
    function whoosh(dur = 0.8, vol = 0.4) {
        if (!soundEnabled) return;
        const c = getCtx();
        const t0 = c.currentTime;
        const len = Math.floor(c.sampleRate * dur);
        const buf = c.createBuffer(1, len, c.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        const src = c.createBufferSource();
        src.buffer = buf;
        const filter = c.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.value = 1.1;
        filter.frequency.setValueAtTime(350, t0);
        filter.frequency.exponentialRampToValueAtTime(1500, t0 + dur * 0.45);
        filter.frequency.exponentialRampToValueAtTime(500, t0 + dur);
        const gain = c.createGain();
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(vol, t0 + dur * 0.35);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(c.destination);
        src.start(t0);
    }

    /** @type {DynamicsCompressorNode|null} Shared bus for instrument notes (chords never clip). */
    let noteBus = null;

    /**
     * Instrument voices for note(): additive partials [multiple of the
     * fundamental, waveform, relative gain], decay time, volume, an
     * optional lowpass that darkens as the note fades, and an optional
     * pitch "blip" (the robot's boing).
     */
    const INSTRUMENTS = {
        piano: { partials: [[1, 'triangle', 1], [2, 'sine', 0.35], [3, 'sine', 0.12], [4, 'sine', 0.05]], decay: 1.9, vol: 0.34, filter: 3400 },
        bells: { partials: [[1, 'sine', 1], [2.76, 'sine', 0.28], [5.4, 'sine', 0.1]], decay: 1.5, vol: 0.32 },
        robot: { partials: [[1, 'square', 1], [1.005, 'sawtooth', 0.4]], decay: 0.5, vol: 0.11, filter: 2200, blip: true },
    };

    /**
     * Plays one instrument note (the Piano game). Higher notes ring a little
     * shorter, like a real piano.
     * @param {number} freq - Frequency in Hz
     * @param {string} [instrument='piano'] - 'piano' | 'bells' | 'robot'
     */
    function note(freq, instrument = 'piano') {
        if (!soundEnabled || !freq) return;
        const c = getCtx();
        if (!noteBus) {
            noteBus = c.createDynamicsCompressor();
            noteBus.threshold.value = -12;
            noteBus.knee.value = 10;
            noteBus.ratio.value = 6;
            noteBus.attack.value = 0.003;
            noteBus.release.value = 0.25;
            noteBus.connect(c.destination);
        }
        const inst = INSTRUMENTS[instrument] || INSTRUMENTS.piano;
        const t0 = c.currentTime;
        const decay = inst.decay * Math.min(1.25, Math.max(0.7, Math.sqrt(330 / freq)));
        const out = c.createGain();
        out.gain.setValueAtTime(0.0001, t0);
        out.gain.exponentialRampToValueAtTime(inst.vol, t0 + 0.006);
        out.gain.exponentialRampToValueAtTime(0.0001, t0 + decay);
        if (inst.filter) {
            const lp = c.createBiquadFilter();
            lp.type = 'lowpass';
            lp.frequency.setValueAtTime(inst.filter, t0);
            lp.frequency.exponentialRampToValueAtTime(inst.filter * 0.35, t0 + decay);
            out.connect(lp);
            lp.connect(noteBus);
        } else {
            out.connect(noteBus);
        }
        inst.partials.forEach(([mult, type, g]) => {
            const osc = c.createOscillator();
            const pg = c.createGain();
            osc.type = type;
            if (inst.blip) {
                osc.frequency.setValueAtTime(freq * mult * 1.5, t0);
                osc.frequency.exponentialRampToValueAtTime(freq * mult, t0 + 0.06);
            } else {
                osc.frequency.value = freq * mult;
            }
            pg.gain.value = g;
            osc.connect(pg);
            pg.connect(out);
            osc.start(t0);
            osc.stop(t0 + decay + 0.05);
        });
    }

    /** Plays a short high-pitched tap sound for UI feedback. */
    function tap() {
        tone(880, 0.06, 'sine', 0.1);
    }

    /**
     * Initializes the SpeechSynthesis voice, preferring
     * Samantha (Enhanced) or any English voice as fallback.
     */
    function initVoice() {
        const pick = () => {
            const voices = speechSynthesis.getVoices();
            speechVoice = voices.find(v => v.name === 'Samantha (Enhanced)') ||
                          voices.find(v => v.name.includes('Enhanced') && v.lang.startsWith('en')) ||
                          voices.find(v => v.name === 'Samantha') ||
                          voices.find(v => v.lang.startsWith('en-US')) ||
                          voices.find(v => v.lang.startsWith('en')) ||
                          voices[0];
            speechVoicePt = voices.find(v => v.name.includes('Enhanced') && v.lang.startsWith('pt-BR')) ||
                            voices.find(v => v.lang === 'pt-BR') ||
                            voices.find(v => v.lang.startsWith('pt')) ||
                            null;
            speechVoiceKo = voices.find(v => v.lang === 'ko-KR') ||
                            voices.find(v => v.lang.startsWith('ko')) ||
                            null;
        };
        if (speechSynthesis.getVoices().length > 0) pick();
        else speechSynthesis.onvoiceschanged = pick;
    }

    /**
     * Speaks text aloud using SpeechSynthesis.
     * @param {string} text - Text to speak
     * @param {number} [rate=0.85] - Speech rate (0.1 - 10)
     * @param {string} [language] - Language code ('en', 'pt', or 'ko'). Defaults to global `lang`.
     * @param {number} [pitch=1.15] - Voice pitch (0-2); characters use it for a squeaky or a deep voice
     */
    function speak(text, rate = 0.85, language, pitch = 1.15) {
        if (!soundEnabled) return;
        speechSynthesis.cancel();
        const useLang = language || (typeof lang !== 'undefined' ? lang : 'en');
        const u = new SpeechSynthesisUtterance(text);
        u.rate = rate;
        u.pitch = pitch;
        u.volume = 1;
        if (useLang === 'pt') {
            u.lang = 'pt-BR';
            if (speechVoicePt) u.voice = speechVoicePt;
        } else if (useLang === 'ko') {
            u.lang = 'ko-KR';
            u.rate = rate * 0.9; // slightly slower for Korean
            if (speechVoiceKo) u.voice = speechVoiceKo;
        } else {
            if (speechVoice) u.voice = speechVoice;
        }
        speechSynthesis.speak(u);
    }

    /**
     * Toggles sound on/off.
     * @returns {boolean} Whether sound is now enabled
     */
    function toggle() {
        soundEnabled = !soundEnabled;
        return soundEnabled;
    }

    /**
     * Unlocks audio on iOS/iPad. SpeechSynthesis and the AudioContext stay
     * blocked until first triggered inside a user gesture, so we prime both
     * on the first touch/click/keypress anywhere in the document.
     */
    let unlocked = false;
    function unlockAudio() {
        if (unlocked) return;
        unlocked = true;
        try { getCtx(); } catch (e) {}
        try {
            const u = new SpeechSynthesisUtterance(' ');
            u.volume = 0;
            speechSynthesis.speak(u);
        } catch (e) {}
    }

    initVoice();
    ['pointerdown', 'touchend', 'mousedown', 'keydown'].forEach(ev =>
        window.addEventListener(ev, unlockAudio, { passive: true }));
    return { correct, wrong, celebration, tap, melody, stopMusic, tone, bell, jingle, pop, whoosh, note, speak, toggle, get enabled() { return soundEnabled; } };
})();

// Sound button
const soundBtn = document.getElementById('sound-btn');
soundBtn.addEventListener('click', () => {
    const on = Audio_.toggle();
    soundBtn.textContent = on ? '\uD83D\uDD0A' : '\uD83D\uDD07';
});
