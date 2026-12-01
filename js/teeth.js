// ============================================
// BRUSH YOUR TEETH — the Cavity Monster and why we brush
// ============================================
//
// Four little games about one idea: sugar left on teeth invites the Cavity
// Monster, and brushing sends him away. The monster is a goofy, giggly fuzz
// ball (never scary): he loves sugar, toothpaste bubbles tickle him, and when
// the teeth are clean he floats off in a bubble waving goodbye.
//
// Levels:
//   1 Brush Away!    — a big smiling mouth; brush the sticky teeth (tap a
//                      tooth or press its number). The monster hops from
//                      sticky tooth to sticky tooth until none are left.
//   2 Snack Time     — which food keeps teeth strong? A sugary pick plays
//                      out: the tooth gets sticky and the monster comes over.
//   3 Brushing Steps — one brushing routine is the whole game: toothbrush →
//                      toothpaste → brush → rinse → smile, one step per star.
//   4 You Decide!    — little stories ("It's bedtime. What do we do?"). Every
//                      choice shows its consequence before the child retries.
//
// A wrong choice is never just a buzzer: what would really happen is acted
// out, explained in one sentence, and then the scene resets for another try
// (one resetStreak() per wrong pick).
//
// Every round is generated synchronously in teethRound() (inside the engine's
// seeded Math.random window), so Progress-screen replays rebuild it exactly.
// Every global here carries the teeth*/TEETH_* prefix.

// ── Strings ──

Object.assign(I18N.en, {
  teethSticky: 'sticky',
  teethBrushPrompt: 'Brush the %s teeth!',
  teethBrushIntro: 'Uh oh! The Cavity Monster found sugar on the teeth!',
  teethAlreadyClean: 'That tooth is already clean! Find a sticky one.',
  teethAllClean: [
    'All clean! No sugar, no Cavity Monster. Bye bye!',
    'Sparkly teeth! The Cavity Monster has nowhere to play.',
    'So shiny! Brushing sends the Cavity Monster away.',
  ],
  teethHintBrush: 'Tap a sticky tooth or press 1-8 · Space = say it again',
  teethHintPick: 'Tap or press 1-%d · Space = say it again',
  teethStrong: 'strong',
  teethMonster: 'Cavity Monster',
  teethSnackQ: 'Which one keeps teeth %s?',
  teethSnackFlipQ: 'Which one does the %s love?',
  teethSnackIntro: 'Snack time! The Cavity Monster is hoping for sugar.',
  teethSugarHas: '%s has lots of sugar.',
  teethSugarHave: '%s have lots of sugar.',
  teethMonLoves: 'The Cavity Monster loves sugar!',
  teethNoSugar: 'No sugar for the Cavity Monster!',
  teethYes: 'Yes!',
  teethFlipYes: "That is the Cavity Monster's favorite! So after a treat, we brush our teeth.",
  teethFlipNo: 'Blech! That one keeps teeth strong. The Cavity Monster does not like it!',
  teethStepFirst: 'Time to brush our teeth! What do we do first?',
  teethStepNext: 'What comes next?',
  teethStepLast: 'Our teeth are clean! What do we do now?',
  teethAlready: 'We already did that!',
  teethNotYet: 'Not yet!',
  teethStoryIntro: 'You decide! Then watch what happens.',
  teethBubTickles: 'That tickles!',
  teethBubBye: 'Whee! Bye bye!',
  teethBubYum: 'Yum! Sugar!',
  teethBubAww: 'Aww!',
  teethBubBlech: 'Blech!',
  teethBubParty: 'Party!',
  teethBubStay: "I'm staying!",
  teethBubMissed: 'You missed me!',
  teethBubWhoa: 'Whoa!',
  teethBubHee: 'Hee hee!',
});
Object.assign(I18N.pt, {
  teethSticky: 'grudentos',
  teethBrushPrompt: 'Escove os dentes %s!',
  teethBrushIntro: 'Xi! O Monstrinho da Cárie achou açúcar nos dentes!',
  teethAlreadyClean: 'Esse dente já está limpo! Procure um grudento.',
  teethAllClean: [
    'Tudo limpo! Sem açúcar, sem Monstrinho da Cárie. Tchau, tchau!',
    'Dentes brilhando! O Monstrinho da Cárie não tem onde brincar.',
    'Que brilho! Escovar manda o Monstrinho da Cárie embora.',
  ],
  teethHintBrush: 'Toque num dente grudento ou aperte 1-8 · Espaço = repetir',
  teethHintPick: 'Toque ou aperte 1-%d · Espaço = repetir',
  teethStrong: 'fortes',
  teethMonster: 'Monstrinho da Cárie',
  teethSnackQ: 'Qual deixa os dentes %s?',
  teethSnackFlipQ: 'De qual o %s gosta?',
  teethSnackIntro: 'Hora do lanche! O Monstrinho da Cárie está torcendo por açúcar.',
  teethSugarHas: '%s tem muito açúcar.',
  teethSugarHave: '%s tem muito açúcar.',
  teethMonLoves: 'O Monstrinho da Cárie adora açúcar!',
  teethNoSugar: 'Nada de açúcar pro Monstrinho da Cárie!',
  teethYes: 'Isso!',
  teethFlipYes: 'É o preferido do Monstrinho da Cárie! Por isso, depois do doce, a gente escova os dentes.',
  teethFlipNo: 'Eca! Esse deixa os dentes fortes. O Monstrinho da Cárie não gosta!',
  teethStepFirst: 'Hora de escovar os dentes! O que a gente faz primeiro?',
  teethStepNext: 'O que vem depois?',
  teethStepLast: 'Os dentes estão limpos! E agora?',
  teethAlready: 'Isso a gente já fez!',
  teethNotYet: 'Ainda não!',
  teethStoryIntro: 'Você decide! Depois veja o que acontece.',
  teethBubTickles: 'Faz cócegas!',
  teethBubBye: 'Uiii! Tchau!',
  teethBubYum: 'Oba! Açúcar!',
  teethBubAww: 'Ahh!',
  teethBubBlech: 'Eca!',
  teethBubParty: 'Festa!',
  teethBubStay: 'Vou ficar!',
  teethBubMissed: 'Não me pegou!',
  teethBubWhoa: 'Opa!',
  teethBubHee: 'Hi hi!',
});

GAME_LEVELS.teeth = [
  { name: 'Brush Away!', ptName: 'Escova, Escova!', desc: 'Brush the sticky teeth', ptDesc: 'Escove os dentes grudentos', emoji: '🪥' },
  { name: 'Snack Time', ptName: 'Hora do Lanche', desc: 'Which food keeps teeth strong?', ptDesc: 'Qual comida deixa os dentes fortes?', emoji: '🍎' },
  { name: 'Brushing Steps', ptName: 'Passo a Passo', desc: 'What comes next?', ptDesc: 'O que vem depois?', emoji: '🧼' },
  { name: 'You Decide!', ptName: 'Você Decide!', desc: 'Choose, then see what happens', ptDesc: 'Escolha e veja o que acontece', emoji: '🤔' },
];

// ── Data ──

/** Outline colors: a soft slate for teeth and tools, plum for the monster. */
const TEETH_OL = '#3d4f6b';
const TEETH_MOL = '#3b2a5c';

/** Candy colors for the sticky goo. */
const TEETH_GOO_COLORS = ['#ff7eb6', '#9b6a45', '#8fd94f', '#ffb142', '#c56cf0'];

/**
 * Tooth-friendly snacks. `fact`/`ptFact` is the one-sentence reason spoken
 * after a good pick.
 */
const TEETH_GOOD = [
  { emoji: '🍎', en: 'Apple', pt: 'Maçã', fact: 'Crunchy apples are good for teeth!', ptFact: 'Maçã crocante faz bem para os dentes!' },
  { emoji: '🥕', en: 'Carrot', pt: 'Cenoura', fact: 'Crunchy carrots keep teeth strong!', ptFact: 'Cenoura crocante deixa os dentes fortes!' },
  { emoji: '🧀', en: 'Cheese', pt: 'Queijo', fact: 'Cheese makes teeth strong!', ptFact: 'Queijo deixa os dentes fortes!' },
  { emoji: '🥛', en: 'Milk', pt: 'Leite', fact: 'Milk builds strong teeth!', ptFact: 'Leite deixa os dentes fortes!' },
  { emoji: '💧', en: 'Water', pt: 'Água', fact: 'Water washes the teeth. Splash!', ptFact: 'Água lava os dentes. Splash!' },
  { emoji: '🥦', en: 'Broccoli', pt: 'Brócolis', fact: 'Broccoli is great for teeth!', ptFact: 'Brócolis faz bem para os dentes!' },
  { emoji: '🥚', en: 'Egg', pt: 'Ovo', fact: 'Eggs help teeth grow strong!', ptFact: 'Ovo ajuda os dentes a ficarem fortes!' },
  { emoji: '🥒', en: 'Cucumber', pt: 'Pepino', fact: 'Crunchy cucumber is good for teeth!', ptFact: 'Pepino crocante faz bem para os dentes!' },
];

/** Sugary treats. `many` = the English sentence takes "have" ("Cookies have…"). */
const TEETH_SUGARY = [
  { emoji: '🍭', en: 'Lollipop', pt: 'Pirulito', say: 'Lollipops', many: true },
  { emoji: '🍬', en: 'Candy', pt: 'Bala', say: 'Candy' },
  { emoji: '🥤', en: 'Soda', pt: 'Refrigerante', say: 'Soda' },
  { emoji: '🍰', en: 'Cake', pt: 'Bolo', say: 'Cake' },
  { emoji: '🍩', en: 'Donut', pt: 'Rosquinha', say: 'Donuts', many: true },
  { emoji: '🍫', en: 'Chocolate', pt: 'Chocolate', say: 'Chocolate' },
  { emoji: '🍪', en: 'Cookie', pt: 'Biscoito', say: 'Cookies', many: true },
  { emoji: '🧁', en: 'Cupcake', pt: 'Cupcake', say: 'Cupcakes', many: true },
  { emoji: '🍦', en: 'Ice cream', pt: 'Sorvete', say: 'Ice cream' },
];

/** The brushing routine, one step per star (level 3). */
const TEETH_STEPS = [
  { id: 'get', en: 'Get the toothbrush', pt: 'Pegar a escova',
    yay: 'Here is the toothbrush!', ptYay: 'Aqui está a escova!' },
  { id: 'paste', en: 'A little toothpaste', pt: 'Um pouco de pasta',
    yay: 'Squeeze! Just a little pea of toothpaste.', ptYay: 'Aperta! Só uma ervilhinha de pasta.' },
  { id: 'scrub', en: 'Brush every tooth', pt: 'Escovar todos os dentes',
    yay: 'Brush, brush, brush! Round and round, every tooth. The bubbles tickle the Cavity Monster. Bye bye!',
    ptYay: 'Escova, escova, escova! Girando em todos os dentes. As bolhas fazem cócegas no Monstrinho da Cárie. Tchau, tchau!' },
  { id: 'rinse', en: 'Spit and rinse', pt: 'Cuspir e enxaguar',
    yay: 'Swish and spit! The bubbles wash away.', ptYay: 'Bochecha e cospe! As bolhas vão embora.' },
  { id: 'smile', en: 'Big clean smile', pt: 'Sorriso limpinho',
    yay: 'Sparkly clean! What a beautiful smile!', ptYay: 'Limpinho e brilhando! Que sorriso lindo!' },
];

/** Silly things that are never a brushing step (level 3 distractors). */
const TEETH_SILLY = [
  { emoji: '🍭', en: 'Eat a lollipop', pt: 'Chupar pirulito',
    say: 'Silly! More sugar is just what the Cavity Monster wants!', ptSay: 'Que bobinho! Mais açúcar é tudo que o Monstrinho da Cárie quer!' },
  { emoji: '🧸', en: 'Brush the teddy', pt: 'Escovar o ursinho',
    say: 'Silly! Teddy has no teeth!', ptSay: 'Que bobinho! O ursinho não tem dentes!' },
  { emoji: '💇', en: 'Brush our hair', pt: 'Escovar o cabelo',
    say: 'Silly! That brush is for teeth, not hair!', ptSay: 'Que bobinho! Essa escova é de dente, não de cabelo!' },
];

/** Which teeth start sticky in the Brushing Steps scene (the same every step). */
const TEETH_STEP_DIRTY = [0, 2, 3, 5, 6];

/**
 * Level 4 stories. `setup` is the scene the question is asked in (night,
 * goo on the tooth, the tooth's mood, where the monster is). Each option has
 * an `fx` (the consequence acted out — see teethPlayFx) and the sentence that
 * explains it; the first option is the good one and the rest are listed in
 * the order they are added as choices (one wrong choice before 3 stars, both
 * after). `icon` is an emoji or a drawn icon id ('brush', 'pea', 'mountain').
 */
const TEETH_STORIES = [
  { id: 'sticky', emoji: '🍭', setup: { goo: true, mood: 'worried' },
    q: 'Sticky teeth! What should we do?', ptQ: 'Dentes grudentos! O que a gente faz?',
    say: 'Yum, a lollipop! Now the teeth are sticky. What should we do?',
    ptSay: 'Hum, um pirulito! Agora os dentes estão grudentos. O que a gente faz?',
    opts: [
      { icon: 'brush', en: 'Brush our teeth', pt: 'Escovar os dentes', fx: 'clean',
        say: 'Brush, brush, brush! The sugar is gone, so the Cavity Monster has to go. Bye bye!',
        ptSay: 'Escova, escova, escova! O açúcar foi embora, então o Monstrinho da Cárie tem que ir. Tchau, tchau!' },
      { icon: '🍭', en: 'Another lollipop', pt: 'Mais um pirulito', fx: 'party',
        say: 'More sugar! The Cavity Monster calls his friends for a party. Uh oh!',
        ptSay: 'Mais açúcar! O Monstrinho da Cárie chama os amigos pra festa. Xi!' },
      { icon: '🧸', en: 'Go play', pt: 'Ir brincar', fx: 'stay',
        say: 'The sugar is still on the teeth, so the Cavity Monster stays.',
        ptSay: 'O açúcar continua nos dentes, então o Monstrinho da Cárie fica.' },
    ] },
  { id: 'bedtime', emoji: '🌙', setup: { night: true, goo: true, mood: 'worried' },
    q: 'Bedtime! What do we do first?', ptQ: 'Hora de dormir! O que fazer antes?',
    say: "It's bedtime, and we are so sleepy. What do we do before bed?",
    ptSay: 'Hora de dormir, que soninho! O que a gente faz antes de dormir?',
    opts: [
      { icon: 'brush', en: 'Brush our teeth', pt: 'Escovar os dentes', fx: 'clean',
        say: 'Clean teeth all night long! No party for the Cavity Monster tonight. Good night!',
        ptSay: 'Dentes limpinhos a noite toda! Hoje não tem festa pro Monstrinho da Cárie. Boa noite!' },
      { icon: '😴', en: 'Go right to sleep', pt: 'Dormir logo', fx: 'stay',
        say: 'The sugar stays all night, so the Cavity Monster has a sleepover on the teeth!',
        ptSay: 'O açúcar fica a noite toda, então o Monstrinho da Cárie faz festa do pijama nos dentes!' },
      { icon: '🍪', en: 'A cookie in bed', pt: 'Um biscoito na cama', fx: 'party',
        say: "A cookie in bed? More sugar for the Cavity Monster's party!",
        ptSay: 'Biscoito na cama? Mais açúcar pra festa do Monstrinho da Cárie!' },
    ] },
  { id: 'morning', emoji: '☀️', setup: { goo: true, mood: 'happy' },
    q: 'After breakfast, what do we do?', ptQ: 'Depois do café, o que fazer?',
    say: 'Good morning! We ate breakfast. What do we do before we go out?',
    ptSay: 'Bom dia! Tomamos café da manhã. O que a gente faz antes de sair?',
    opts: [
      { icon: 'brush', en: 'Brush our teeth', pt: 'Escovar os dentes', fx: 'clean',
        say: 'Fresh and clean for the whole day!', ptSay: 'Limpinhos e cheirosos pro dia todo!' },
      { icon: '🎒', en: 'Run to school', pt: 'Correr pra escola', fx: 'stay',
        say: 'Wait! Breakfast is still on the teeth, so the Cavity Monster comes along too!',
        ptSay: 'Espera! O café da manhã ainda está nos dentes, então o Monstrinho da Cárie vai junto!' },
      { icon: '🥞', en: 'More pancakes', pt: 'Mais panquecas', fx: 'sugar',
        say: 'More syrup, more sugar! The Cavity Monster says thank you.',
        ptSay: 'Mais calda, mais açúcar! O Monstrinho da Cárie agradece.' },
    ] },
  { id: 'drink', emoji: '💧', setup: { night: true, mood: 'happy', mon: 'far' },
    q: 'Thirsty after brushing! What do we drink?', ptQ: 'Sede depois de escovar! O que beber?',
    say: "We brushed our teeth, but now we're thirsty! What should we drink?",
    ptSay: 'Já escovamos os dentes, mas deu sede! O que a gente bebe?',
    opts: [
      { icon: '💧', en: 'Water', pt: 'Água', fx: 'splash',
        say: 'Water! Clean teeth stay clean. No sugar for the Cavity Monster.',
        ptSay: 'Água! Os dentes continuam limpinhos. Nada de açúcar pro Monstrinho da Cárie.' },
      { icon: '🥤', en: 'Soda', pt: 'Refrigerante', fx: 'sugar',
        say: 'Soda is full of sugar! The teeth are sticky again, so the Cavity Monster is back.',
        ptSay: 'Refrigerante é cheio de açúcar! Os dentes ficaram grudentos de novo, e o Monstrinho da Cárie voltou.' },
      { icon: '🧃', en: 'Juice', pt: 'Suco', fx: 'sugar',
        say: 'Juice is sweet! Sugar on clean teeth, so the Cavity Monster is back.',
        ptSay: 'Suco é docinho! Açúcar nos dentes limpos, e o Monstrinho da Cárie voltou.' },
    ] },
  { id: 'paste', emoji: '🪥', setup: { goo: true, mood: 'happy' },
    q: 'How much toothpaste?', ptQ: 'Quanta pasta de dente?',
    say: 'Time to brush! How much toothpaste do we need?',
    ptSay: 'Hora de escovar! Quanta pasta a gente precisa?',
    opts: [
      { icon: 'pea', en: 'A little pea', pt: 'Uma ervilhinha', fx: 'clean',
        say: 'Just a little pea! That is all we need. Brush, brush, brush!',
        ptSay: 'Só uma ervilhinha! É tudo que a gente precisa. Escova, escova, escova!' },
      { icon: 'mountain', en: 'A giant mountain', pt: 'Uma montanha', fx: 'foam',
        say: 'Whoa, too much! Bubbles everywhere! We only need a little.',
        ptSay: 'Opa, demais! Bolhas por todo lado! Só precisa de um pouquinho.' },
      { icon: 'brush', en: 'None at all', pt: 'Nenhuma', fx: 'peek', bub: 'teethBubHee',
        say: 'No toothpaste? Toothpaste helps make teeth strong. The Cavity Monster is still here!',
        ptSay: 'Sem pasta? A pasta ajuda a deixar os dentes fortes. O Monstrinho da Cárie continua aqui!' },
    ] },
  { id: 'quick', emoji: '⏱️', setup: { goo: true, mood: 'happy' },
    q: 'How do we brush?', ptQ: 'Como a gente escova?',
    say: 'We have the toothbrush. How do we brush?',
    ptSay: 'Pegamos a escova. Como a gente escova?',
    opts: [
      { icon: '🎵', en: 'Slowly, every tooth', pt: 'Devagar, todos os dentes', fx: 'clean',
        say: 'Round and round, every tooth, front and back. No place to hide!',
        ptSay: 'Girando, girando, todos os dentes, na frente e atrás. Não tem onde se esconder!' },
      { icon: '⚡', en: 'Super fast', pt: 'Rapidinho', fx: 'peek',
        say: 'Too fast! The Cavity Monster hid in the back. He says: you missed me!',
        ptSay: 'Rápido demais! O Monstrinho da Cárie se escondeu lá atrás. Ele diz: não me pegou!' },
      { icon: '🙈', en: 'Just the front ones', pt: 'Só os da frente', fx: 'peek',
        say: 'The back teeth need brushing too! The Cavity Monster is hiding there.',
        ptSay: 'Os dentes de trás também precisam! O Monstrinho da Cárie está escondido lá.' },
    ] },
  { id: 'ouch', emoji: '🦷', setup: { ouch: true, mood: 'ouch', mon: 'away' },
    q: 'A tooth has an ouch! Who can help?', ptQ: 'Dente com dodói! Quem pode ajudar?',
    say: 'Oh no, a tooth has an ouch! Who can help?',
    ptSay: 'Ai, ai! O dente está com dodói! Quem pode ajudar?',
    opts: [
      { icon: '👩‍⚕️', en: 'The dentist', pt: 'A dentista', fx: 'heal',
        say: 'The dentist is a tooth helper! She looks, she fixes, and it is all better.',
        ptSay: 'A dentista cuida dos dentes! Ela olha, ela arruma, e pronto, passou!' },
      { icon: '🤡', en: 'A clown', pt: 'Um palhaço', fx: 'silly',
        say: "The clown is funny, but he can't fix a tooth!",
        ptSay: 'O palhaço é engraçado, mas não sabe arrumar dente!' },
      { icon: '👨‍🚒', en: 'A firefighter', pt: 'Um bombeiro', fx: 'silly',
        say: 'Firefighters put out fires, not toothaches!',
        ptSay: 'Bombeiro apaga fogo, não dor de dente!' },
    ] },
];

/** A cheerful "brush-a brush-a" jingle for the first round of a session. */
const TEETH_JINGLE = [[659, 1], [659, 1], [784, 1], [659, 1], [523, 1], [587, 1], [659, 2]];

// ── State ──

/**
 * State for the current round.
 * kind: 'brush' (level 1) | 'snack' | 'steps' | 'story'.
 * @type {object|null}
 */
let teethState = null;

/** Pending timeouts of the current round (cleared on goHome / new round). */
let teethTimers = [];

/**
 * Session memory: whether the intro has played, and which snacks / stories
 * came up recently (so they don't repeat back to back).
 * @type {{intro: boolean, recent: string[]}}
 */
let teethSession = { intro: false, recent: [] };

// ── Helpers ──

/**
 * Runs fn after ms, but only if the same round is still on screen.
 * @param {() => void} fn
 * @param {number} ms
 */
function teethLater(fn, ms) {
  const st = teethState;
  const id = setTimeout(() => {
    teethTimers = teethTimers.filter(x => x !== id);
    if (st && teethState === st) fn();
  }, ms);
  teethTimers.push(id);
}

/** Cancels every pending timeout of this game. */
function teethClearTimers() {
  teethTimers.forEach(clearTimeout);
  teethTimers = [];
}

/** True while the speech synthesizer is still talking. */
function teethTalking() {
  return Audio_.enabled && typeof speechSynthesis !== 'undefined' && speechSynthesis.speaking;
}

/**
 * Runs fn once the voice has finished: after at least minMs, then as soon as
 * speech ends, but never later than maxMs.
 */
function teethAfterSpeech(fn, minMs, maxMs) {
  const start = performance.now();
  const check = () => {
    if (performance.now() - start >= maxMs || !teethTalking()) fn();
    else teethLater(check, 150);
  };
  teethLater(check, minMs);
}

/** A string in the current language from an object with X / ptX fields. */
function teethL(obj, key) {
  if (lang === 'pt') return obj['pt' + key.charAt(0).toUpperCase() + key.slice(1)];
  return obj[key];
}

/** Ends a session: stops every timer and voice line of this game. */
function teethEndSession() {
  teethClearTimers();
  if (choicesEl.classList.contains('teeth-choices')) choicesEl.className = 'choices';
  const had = !!teethState;
  teethState = null;
  teethSession = { intro: false, recent: [] };
  if (had && typeof speechSynthesis !== 'undefined') speechSynthesis.cancel();
}

/**
 * Keeps a round's first random pick (which story, which snack) from repeating
 * one seen recently. Rounds must stay reproducible from their seed, so
 * instead of re-rolling inside the round this moves to a nearby seed whose
 * first draw is fresh and records that seed. Replays keep their recorded seed.
 * @param {number} n - Size of the list the first draw picks from
 * @param {(i: number) => string} idOf - Id of entry i
 */
function teethFreshSeed(n, idOf) {
  const meta = currentRoundMeta;
  if (!meta || meta.game !== 'teeth' || meta.retryId || !teethSession.recent.length) return;
  let s = meta.seed;
  for (let i = 0; i < 24; i++) {
    if (!teethSession.recent.includes(idOf(Math.floor(mulberry32(s)() * n)))) break;
    s = (s * 31 + 7 + i) % 0x7fffffff;
  }
  if (s !== meta.seed) {
    meta.seed = s;
    Math.random = mulberry32(s);
  }
}

/** Remembers an id as recently used (keeps the last `keep`). */
function teethRemember(id, keep) {
  teethSession.recent = teethSession.recent.filter(x => x !== id).concat(id).slice(-keep);
}

// ── Sounds (soft and friendly: no buzzer anywhere) ──

/** A gentle two-note "uh-oh". */
function teethUhOh() {
  Audio_.tone(392, 0.16, 'sine', 0.16);
  teethLater(() => Audio_.tone(311, 0.24, 'sine', 0.16), 170);
}

/** Brushing: n quick "sh-sh-sh" noise strokes. */
function teethScrub(n) {
  for (let i = 0; i < n; i++) teethLater(() => Audio_.pop(i % 2 ? 3400 : 2600, 0.22), i * 150);
}

/** The monster's tickly "hee-hee-hee". */
function teethGiggle() {
  [880, 988, 880, 1047, 988].forEach((f, i) => teethLater(() => Audio_.tone(f, 0.07, 'triangle', 0.1), i * 80));
}

/** A clean-tooth "ting!". */
function teethTing(step = 0) {
  Audio_.bell(1319 * Math.pow(1.122, step), 0.7, 0.14);
}

/** A splash of water. */
function teethSplashSound() {
  Audio_.pop(700, 0.45);
  teethLater(() => Audio_.pop(1100, 0.3), 120);
}

/** A silly party toot. */
function teethToot() {
  Audio_.melody([[523, 1], [659, 1], [784, 1], [1047, 1], [784, 1], [1047, 2]], 0.11, 0.1, 'square');
}

/** A crunchy bite. */
function teethCrunch() {
  for (let i = 0; i < 3; i++) teethLater(() => Audio_.pop(260 + (i % 2) * 90, 0.5), i * 220);
}

// ── Drawing ──

/** Rounds to one decimal for compact SVG paths. */
function teethR(n) {
  return Math.round(n * 10) / 10;
}

/** A fuzzy scalloped blob outline (the monster's body). */
function teethFuzzPath(cx, cy, rx, ry, n, bump) {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const x = teethR(cx + Math.cos(a) * rx), y = teethR(cy + Math.sin(a) * ry);
    if (i === 0) { d += `M${x} ${y}`; continue; }
    const m = ((i - 0.5) / n) * Math.PI * 2;
    d += ` Q${teethR(cx + Math.cos(m) * (rx + bump))} ${teethR(cy + Math.sin(m) * (ry + bump))} ${x} ${y}`;
  }
  return d + ' Z';
}

/**
 * The Cavity Monster: a round, fuzzy, goofy little fellow with googly eyes,
 * bobbly antennae and one square tooth. Friendly on purpose — no claws, no
 * frown. Expressions (giggle, pout, yuck) and the party hat are switched by
 * classes on the wrapping .teeth-mon element.
 * @param {string} [color] - Body color
 * @returns {string} SVG markup
 */
function teethMonsterSVG(color = '#a55eea') {
  const d = farmShade(color, -0.28), l = farmShade(color, 0.5);
  const S = `stroke="${TEETH_MOL}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
  const arm = (path, cls) => `<g class="tm-arm ${cls}"><path d="${path}" fill="none" stroke="${TEETH_MOL}" stroke-width="11" stroke-linecap="round"/>` +
    `<path d="${path}" fill="none" stroke="${color}" stroke-width="6.5" stroke-linecap="round"/></g>`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
    <g class="tm-ant"><path d="M38 30 Q35 15 28 13" fill="none" ${S}/><circle cx="27" cy="12" r="4.8" fill="#ff9ff3" ${S}/>
      <path d="M62 30 Q65 15 72 13" fill="none" ${S}/><circle cx="73" cy="12" r="4.8" fill="#ff9ff3" ${S}/></g>
    <ellipse cx="37" cy="92" rx="11" ry="6" fill="${d}" ${S}/><ellipse cx="63" cy="92" rx="11" ry="6" fill="${d}" ${S}/>
    ${arm('M20 62 Q7 62 8 49', 'l')}${arm('M80 62 Q93 62 92 49', 'r')}
    <path d="${teethFuzzPath(50, 58, 32, 31, 14, 5)}" fill="${color}" ${S}/>
    <ellipse cx="50" cy="77" rx="18" ry="10" fill="${l}" opacity="0.75"/>
    <circle cx="24" cy="50" r="2.6" fill="${d}" opacity="0.55"/><circle cx="77" cy="74" r="3" fill="${d}" opacity="0.55"/><circle cx="29" cy="78" r="2.2" fill="${d}" opacity="0.55"/>
    <ellipse cx="27" cy="63" rx="5" ry="3.4" fill="#ff8fab" opacity="0.9"/><ellipse cx="73" cy="63" rx="5" ry="3.4" fill="#ff8fab" opacity="0.9"/>
    <g class="tm-eyes"><circle cx="39" cy="46" r="11" fill="#fff" ${S}/><circle cx="61" cy="46" r="11" fill="#fff" ${S}/>
      <circle cx="42" cy="48" r="5" fill="#2d1b3d"/><circle cx="58" cy="48" r="5" fill="#2d1b3d"/>
      <circle cx="43.6" cy="46" r="1.8" fill="#fff"/><circle cx="59.6" cy="46" r="1.8" fill="#fff"/></g>
    <g class="tm-eyes-shut"><path d="M29 48 Q39 37 49 48" fill="none" ${S}/><path d="M51 48 Q61 37 71 48" fill="none" ${S}/></g>
    <g class="tm-mouth-happy"><path d="M36 64 Q50 83 64 64 Z" fill="#6b1d3a" ${S}/>
      <path d="M43 73 Q50 68 57 73 Q50 80 43 73 Z" fill="#ff7a93"/>
      <rect x="46" y="64.6" width="8" height="6.6" rx="1.6" fill="#fff" stroke="${TEETH_MOL}" stroke-width="1.6"/></g>
    <g class="tm-mouth-o"><ellipse cx="50" cy="70" rx="5" ry="6" fill="#6b1d3a" ${S}/></g>
    <g class="tm-mouth-yuck"><path d="M38 67 Q44 62 50 67 Q56 72 62 67" fill="none" ${S}/>
      <path d="M46 68 Q49 83 56 69 Z" fill="#ff7a93" ${S}/></g>
    <g class="tm-hat"><path d="M50 0 L38 25 L62 25 Z" fill="#ffd32a" ${S}/>
      <path d="M44 13 L56 13 M41 19.5 L59 19.5" stroke="#ff4d6d" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="50" cy="0" r="4.2" fill="#ff4d6d" ${S}/></g>
  </svg>`;
}

/** The monster with its wrapper, inner (animated) box and speech bubble. */
function teethMonHTML(cls, color) {
  return `<div class="teeth-mon ${cls}"><div class="teeth-mon-in">${teethMonsterSVG(color)}</div><div class="teeth-bub"></div></div>`;
}

/** One sticky splat (a blob, two satellites, a drip and a shine). */
function teethGooBlob(x, y, r, color) {
  const d = farmShade(color, -0.3);
  const s = `stroke="${d}" stroke-width="1.6"`;
  return `<g><ellipse cx="${teethR(x)}" cy="${teethR(y + r * 1.05)}" rx="${teethR(r * 0.26)}" ry="${teethR(r * 0.55)}" fill="${color}" ${s}/>` +
    `<circle cx="${teethR(x + r * 0.8)}" cy="${teethR(y + r * 0.45)}" r="${teethR(r * 0.45)}" fill="${color}" ${s}/>` +
    `<circle cx="${teethR(x - r * 0.75)}" cy="${teethR(y + r * 0.5)}" r="${teethR(r * 0.36)}" fill="${color}" ${s}/>` +
    `<circle cx="${teethR(x)}" cy="${teethR(y)}" r="${teethR(r)}" fill="${color}" ${s}/>` +
    `<ellipse cx="${teethR(x - r * 0.3)}" cy="${teethR(y - r * 0.38)}" rx="${teethR(r * 0.3)}" ry="${teethR(r * 0.17)}" fill="#fff" opacity="0.6"/></g>`;
}

/**
 * Sticky goo for one tooth in the big mouth.
 * @param {boolean} small - Sneaky little spots (3+ stars)
 * @param {() => number} [rnd] - Random source
 * @returns {string} SVG markup
 */
function teethGooSVG(small, rnd = Math.random) {
  const color = TEETH_GOO_COLORS[Math.floor(rnd() * TEETH_GOO_COLORS.length)];
  const n = small ? 1 + Math.floor(rnd() * 2) : 2 + Math.floor(rnd() * 2);
  let blobs = '';
  for (let i = 0; i < n; i++) {
    const r = small ? 8 + rnd() * 4 : 12 + rnd() * 7;
    blobs += teethGooBlob(24 + rnd() * 52, 28 + (i / n) * 40 + rnd() * 10, r, color);
  }
  return `<svg class="teeth-goo" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${blobs}</svg>`;
}

/**
 * A toothbrush, bristles up (viewBox 0 0 120 80).
 * @param {number} [paste=0] - 0 none, 1 a little pea, 2 a giant mountain, 3 a
 *   pea that stays hidden until the wrapper gets the class "pasted"
 * @returns {string} SVG markup
 */
function teethBrushSVG(paste = 0) {
  const S = `stroke="${TEETH_OL}" stroke-width="2.5" stroke-linejoin="round"`;
  const pea = `<ellipse cx="22" cy="33" rx="9" ry="6" fill="#5ee0ff" ${S}/><path d="M16 32 Q22 28 28 32" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`;
  let top = '';
  if (paste === 1) top = pea;
  if (paste === 3) top = `<g class="tb-paste">${pea}</g>`;
  if (paste === 2) {
    top = `<ellipse cx="22" cy="31" rx="18" ry="8" fill="#5ee0ff" ${S}/><ellipse cx="22" cy="22" rx="14" ry="7.5" fill="#7ee8fa" ${S}/>` +
      `<ellipse cx="22" cy="13.5" rx="10" ry="6.5" fill="#5ee0ff" ${S}/><ellipse cx="22" cy="6.5" rx="5.5" ry="4.5" fill="#7ee8fa" ${S}/>` +
      `<path d="M10 30 Q22 26 34 30 M13 21 Q22 18 31 21" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`;
  }
  return `<svg class="teeth-ico" viewBox="0 0 120 80" aria-hidden="true">
    <rect x="34" y="55" width="84" height="12" rx="6" fill="#ff7eb6" ${S}/>
    <path d="M70 58.5 L104 58.5" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity="0.7"/>
    <rect x="2" y="52" width="42" height="15" rx="6.5" fill="#ff7eb6" ${S}/>
    <rect x="5" y="36" width="34" height="18" rx="3" fill="#fff" ${S}/>
    <path d="M13.5 38 L13.5 52 M22 38 L22 52 M30.5 38 L30.5 52" stroke="#a9d3f5" stroke-width="2"/>
    ${top}
  </svg>`;
}

/**
 * A drawn icon for a choice button: the brush alone, with a pea or a
 * mountain of toothpaste, or one of the brushing steps.
 * @param {string} id
 * @returns {string} SVG markup (or an emoji for 'smile')
 */
function teethIcon(id) {
  const S = `stroke="${TEETH_OL}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
  if (id === 'brush' || id === 'get') return teethBrushSVG(0);
  if (id === 'pea') return teethBrushSVG(1);
  if (id === 'mountain') return teethBrushSVG(2);
  if (id === 'paste') {
    // A tube squeezing a pea onto the bristles
    return teethBrushSVG(1).replace('</svg>',
      `<g transform="rotate(-28 66 16)"><rect x="46" y="6" width="46" height="20" rx="4" fill="#fff" ${S}/>` +
      `<rect x="56" y="6" width="14" height="20" fill="#5ee0ff" opacity="0.85"/><rect x="90" y="3" width="6" height="26" rx="2" fill="#dfe9f5" ${S}/>` +
      `<rect x="37" y="11" width="10" height="10" rx="2" fill="#ff7eb6" ${S}/></g></svg>`);
  }
  if (id === 'scrub') {
    // A smiling row of teeth being brushed, with bubbles
    return `<svg class="teeth-ico" viewBox="0 0 120 80" aria-hidden="true">
      <path d="M10 30 Q60 24 110 30 Q108 72 60 76 Q12 72 10 30 Z" fill="#a5294a" ${S}/>
      <path d="M17 32 Q60 27 103 32 L101 51 Q60 56 19 51 Z" fill="#fff" ${S}/>
      <path d="M38 30 L39 53 M60 29 L60 54 M82 30 L81 53" stroke="${TEETH_OL}" stroke-width="2"/>
      <g transform="translate(34 4) rotate(-8)"><rect x="24" y="4" width="62" height="10" rx="5" fill="#ff7eb6" ${S}/>
        <rect x="0" y="4" width="32" height="11" rx="5" fill="#ff7eb6" ${S}/><rect x="3" y="14" width="26" height="12" rx="2.5" fill="#fff" ${S}/></g>
      <circle cx="26" cy="22" r="6" fill="#dff6ff" ${S}/><circle cx="14" cy="14" r="4" fill="#dff6ff" ${S}/><circle cx="100" cy="20" r="5" fill="#dff6ff" ${S}/>
    </svg>`;
  }
  if (id === 'rinse') {
    // A cup of water with splashing drops
    const drop = (x, y) => `<path d="M${x} ${y} q-5 8 0 11 q5 -3 0 -11 Z" fill="#5ee0ff" ${S}/>`;
    return `<svg class="teeth-ico" viewBox="0 0 120 80" aria-hidden="true">
      <path d="M36 26 L84 26 L78 74 L42 74 Z" fill="#eefaff" ${S}/>
      <path d="M38.5 44 Q48 39 60 44 Q72 49 81.5 44 L78 74 L42 74 Z" fill="#5ee0ff"/>
      <path d="M36 26 L84 26 L78 74 L42 74 Z" fill="none" ${S}/>
      ${drop(60, 4)}${drop(42, 9)}${drop(79, 9)}
    </svg>`;
  }
  return '😁';
}

/**
 * The tooth hero of the stage: a happy molar with a face. Moods (happy,
 * worried, ouch, strong) are switched with data-mood on .teeth-hero; goo and
 * the "ouch" spot with the classes gooey / ouchy.
 * @returns {string} SVG markup
 */
function teethHeroSVG() {
  const S = `stroke="${TEETH_OL}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  return `<svg viewBox="0 0 120 140" aria-hidden="true">
    <path d="M24 46 C14 14 44 6 60 17 C76 6 106 14 96 46 C92 64 97 80 90 108 C86 126 74 126 72 102 C70 88 66 82 60 82 C54 82 50 88 48 102 C46 126 34 126 30 108 C23 80 28 64 24 46 Z" fill="#fff" ${S}/>
    <path d="M32 40 C29 27 38 19 48 19" fill="none" stroke="#cfe6ff" stroke-width="5" stroke-linecap="round"/>
    <path d="M88 60 C90 74 89 88 86 102" fill="none" stroke="#e3eefb" stroke-width="5" stroke-linecap="round"/>
    <g class="th-goo">${teethGooBlob(37, 28, 9, '#ff7eb6')}${teethGooBlob(84, 66, 8, '#9b6a45')}${teethGooBlob(40, 92, 6.5, '#8fd94f')}</g>
    <g class="th-ouch"><circle cx="82" cy="30" r="6.5" fill="#8a7a68"/><circle cx="80.5" cy="28.5" r="2" fill="#a89a88"/>
      <path class="th-zap" d="M94 20 L100 14 M96 30 L104 30 M90 12 L92 4" fill="none" stroke="#ff6b6b" stroke-width="3" stroke-linecap="round"/></g>
    <ellipse cx="36" cy="63" rx="6" ry="4" fill="#ffb3c6" opacity="0.9"/><ellipse cx="84" cy="63" rx="6" ry="4" fill="#ffb3c6" opacity="0.9"/>
    <g class="th-brows"><path d="M38 42 L51 37 M82 42 L69 37" fill="none" ${S}/></g>
    <g class="th-eyes"><ellipse cx="46" cy="51" rx="5" ry="6.5" fill="#2d3a55"/><ellipse cx="74" cy="51" rx="5" ry="6.5" fill="#2d3a55"/>
      <circle cx="47.6" cy="48.6" r="2" fill="#fff"/><circle cx="75.6" cy="48.6" r="2" fill="#fff"/></g>
    <g class="th-eyes-joy"><path d="M40 53 Q46 44 52 53 M68 53 Q74 44 80 53" fill="none" ${S}/></g>
    <path class="th-m th-m-happy" d="M50 63 Q60 73 70 63" fill="none" ${S}/>
    <path class="th-m th-m-worried" d="M49 69 Q54.5 63 60 69 Q65.5 75 71 69" fill="none" ${S}/>
    <g class="th-m th-m-ouch"><path d="M51 71 Q60 62 69 71" fill="none" ${S}/><path d="M38 57 q-4.5 8 0 10.5 q4.5 -2.5 0 -10.5 Z" fill="#5ee0ff" stroke="${TEETH_OL}" stroke-width="1.5"/></g>
    <g class="th-m th-m-strong"><path d="M47 61 Q60 81 73 61 Z" fill="#6b1d3a" ${S}/><path d="M53 70 Q60 65 67 70 Q60 77 53 70 Z" fill="#ff7a93"/></g>
  </svg>`;
}

/**
 * The big smiling face with an open mouth and eight teeth (levels 1 and 3).
 * @param {Array<{state: string, goo?: string}>} teeth - 8 teeth: 'dirty' | 'clean' | 'foam'
 * @param {boolean} keys - Show keycap badges (and make the teeth buttons)
 * @returns {string} HTML
 */
function teethMouthHTML(teeth, keys) {
  const tooth = (i) => {
    const tt = teeth[i];
    const tag = keys ? 'button' : 'div';
    return `<${tag} class="teeth-tooth ${tt.state}" data-idx="${i}"${keys ? ` aria-label="tooth ${i + 1}"` : ''}>` +
      `<span class="teeth-enamel"></span>${tt.goo || ''}` +
      (keys ? `<span class="teeth-key">${keycapHTML(String(i + 1))}</span>` : '') + `</${tag}>`;
  };
  return `<div class="teeth-hair"></div>
    <div class="teeth-eye l"><i></i></div><div class="teeth-eye r"><i></i></div>
    <div class="teeth-cheek l"></div><div class="teeth-cheek r"></div>
    <div class="teeth-mouth">
      <div class="teeth-gumline top"></div><div class="teeth-gumline bottom"></div>
      <div class="teeth-tongue"></div>
      <div class="teeth-row top">${[0, 1, 2, 3].map(tooth).join('')}</div>
      <div class="teeth-row bottom">${[4, 5, 6, 7].map(tooth).join('')}</div>
    </div>
    <div class="teeth-over"></div>`;
}

/**
 * Where a tooth sits inside the mouth overlay, in percent (so everything
 * placed there keeps its spot when the screen resizes or rotates).
 * @param {number} idx - Tooth index 0-7
 * @returns {{x: number, y: number, w: number, h: number}}
 */
function teethSpot(idx) {
  const st = teethState;
  const el = st.field.querySelector(`.teeth-tooth[data-idx="${idx}"]`);
  const b = st.over.getBoundingClientRect();
  if (!el || !b.width || !b.height) {
    return { x: 16 + (idx % 4) * 22.7, y: idx < 4 ? 22 : 74, w: 21, h: 38 };
  }
  const r = el.getBoundingClientRect();
  return {
    x: (r.left + r.width / 2 - b.left) / b.width * 100,
    y: (r.top + r.height / 2 - b.top) / b.height * 100,
    w: r.width / b.width * 100,
    h: r.height / b.height * 100,
  };
}

/** Adds a short-lived element to a layer, at a percent position. */
function teethPop(layer, cls, x, y, content, ms) {
  const el = document.createElement('span');
  el.className = cls;
  el.style.left = teethR(x) + '%';
  el.style.top = teethR(y) + '%';
  if (content) el.innerHTML = content;
  layer.appendChild(el);
  if (ms) setTimeout(() => el.remove(), ms);
  return el;
}

/** A puff of toothpaste bubbles around a point (percent of the layer). */
function teethBubbles(layer, x, y, n, spread) {
  for (let i = 0; i < n; i++) {
    const b = teethPop(layer, 'teeth-bubble', x + (Math.random() - 0.5) * spread, y + (Math.random() - 0.5) * spread * 0.8, '', 1500);
    b.style.setProperty('--s', (0.6 + Math.random() * 1.1).toFixed(2));
    b.style.animationDelay = (Math.random() * 0.5).toFixed(2) + 's';
  }
}

/** A sparkle at a point (percent of the layer). */
function teethSparkle(layer, x, y, delay = 0) {
  const s = teethPop(layer, 'teeth-sparkle', x, y, '✨', 1400 + delay);
  s.style.animationDelay = (delay / 1000) + 's';
}

/**
 * Shows the monster's speech bubble for a while.
 * @param {HTMLElement} mon - A .teeth-mon element
 * @param {string} text
 * @param {number} [ms=2400]
 */
function teethBubble(mon, text, ms = 2400) {
  const bub = mon && mon.querySelector('.teeth-bub');
  if (!bub) return;
  bub.textContent = text;
  bub.classList.remove('show');
  void bub.offsetWidth;
  bub.classList.add('show');
  const st = teethState;
  clearTimeout(bub._hide);
  bub._hide = setTimeout(() => { if (teethState === st) bub.classList.remove('show'); }, ms);
}

/** Restarts a one-shot CSS animation class on an element. */
function teethKick(el, cls) {
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

// ── Round ──

/** Dispatches to the current level's round, then speaks the question. */
function teethRound() {
  teethClearTimers();
  const rounds = [teethBrushRound, teethSnackRound, teethStepsRound, teethStoryRound];
  (rounds[getLevel('teeth')] || teethBrushRound)();

  const st = teethState;
  const first = !teethSession.intro;
  teethSession.intro = true;
  if (first) Audio_.melody(TEETH_JINGLE, 0.13, 0.12);
  teethLater(() => Audio_.speak((first && st.intro ? st.intro + ' ' : '') + st.say), first ? 1000 : 300);
}

/** Renders the prompt line with a "say it again" speaker button. */
function teethSetPrompt(html) {
  promptEmoji.textContent = '';
  promptText.innerHTML = `${html} <button class="teeth-say" aria-label="say again"></button>`;
  promptText.querySelector('.teeth-say').addEventListener('click', teethSayPrompt);
}

/** Speaks the current question again (Space / the speaker button). */
function teethSayPrompt() {
  const st = teethState;
  if (!st || st.busy || st.done || teethTalking()) return;
  Audio_.speak(st.say);
}

/**
 * Keys for this game. Space repeats the question; on Brush Away the number
 * keys pick a tooth. Returns false for keys the choice levels should handle
 * through the shared activeKeyMap.
 * @param {string} key
 * @returns {boolean} Whether the key was handled here
 */
function handleTeethKey(key) {
  const st = teethState;
  if (!st) return false;
  if (key === ' ') { teethSayPrompt(); return true; }
  if (st.kind !== 'brush') return false;
  if (/^[1-8]$/.test(key)) {
    const idx = parseInt(key) - 1;
    const cap = st.field.querySelector(`.teeth-tooth[data-idx="${idx}"] .keycap`);
    if (cap) {
      cap.classList.add('pressed-anim');
      setTimeout(() => cap.classList.remove('pressed-anim'), 150);
    }
    teethBrushTooth(idx);
  }
  return true;
}

/**
 * Touch/click on the scene. Brush Away: teeth get brushed. The stage levels:
 * tapping the monster makes him giggle and the tooth bounce (just for fun).
 * @param {PointerEvent} e
 */
function teethPointer(e) {
  const st = teethState;
  if (!st || inputLocked) return;
  if (st.kind === 'brush') {
    const tooth = e.target.closest('.teeth-tooth');
    if (tooth) {
      e.preventDefault();
      teethBrushTooth(parseInt(tooth.dataset.idx));
    }
    return;
  }
  if (st.busy) return;
  const mon = e.target.closest('.teeth-mon');
  if (mon) {
    teethKick(mon, 'giggle');
    teethGiggle();
    teethBubble(mon, t('teethBubHee'), 1200);
    teethLater(() => mon.classList.remove('giggle'), 700);
  } else if (e.target.closest('.teeth-hero')) {
    teethKick(st.field.querySelector('.teeth-hero'), 'bounce');
    teethTing(Math.floor(Math.random() * 4));
  }
}

/**
 * Wraps up a correct answer: celebration, the star, and the next round once
 * the voice has finished explaining what happened.
 * @param {string} line - The spoken "why"
 * @param {number} minMs - Shortest wait before moving on
 */
function teethWin(line, minMs) {
  const st = teethState;
  st.done = true;
  st.busy = true;
  inputLocked = true;
  Audio_.correct();
  teethLater(() => Audio_.speak(line), 400);
  teethLater(showCelebration, 1100);
  // The fifth star hands over to the grand finale, which speaks too — so the
  // explanation gets to finish first.
  if (stars + 1 >= MAX_STARS) {
    teethAfterSpeech(() => { if (currentGame === 'teeth') earnStar(); }, minMs, 8000);
    return;
  }
  earnStar();
  teethAfterSpeech(() => {
    if (currentGame !== 'teeth') return;
    inputLocked = false;
    nextRound();
  }, minMs + 400, 8000);
}

// ── Level 1: Brush Away! ──

/**
 * A big open mouth with eight numbered teeth; some are sticky. The monster
 * sits on a sticky tooth and hops to another one whenever his is brushed.
 */
function teethBrushRound() {
  const hard = stars >= 3;
  const total = hard ? 4 + Math.floor(Math.random() * 2) : 3;
  const dirty = shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, total);
  const teeth = [];
  for (let i = 0; i < 8; i++) {
    teeth.push(dirty.includes(i) ? { state: 'dirty', goo: teethGooSVG(hard) } : { state: 'clean' });
  }

  let tally = '<div class="teeth-tally">';
  for (let i = 0; i < total; i++) tally += '<span class="teeth-slot">🦷</span>';
  tally += '</div>';
  extraArea.innerHTML = `<div class="teeth-field teeth-big" id="teeth-field">${teethMouthHTML(teeth, true)}${tally}</div>`;

  const field = extraArea.querySelector('#teeth-field');
  const prompt = t('teethBrushPrompt').replace('%s', t('teethSticky'));
  teethState = {
    kind: 'brush', field, over: field.querySelector('.teeth-over'),
    teeth: teeth.map(tt => tt.state), total, cleaned: 0, monAt: dirty[0], mon: null,
    busy: false, done: false,
    say: prompt, intro: t('teethBrushIntro'),
    desc: { label: prompt, emoji: '🦷' },
  };
  teethState.over.innerHTML = teethMonHTML('lil', '#a55eea');
  teethState.mon = teethState.over.querySelector('.teeth-mon');
  teethMonSit(dirty[0]);
  field.addEventListener('pointerdown', teethPointer);

  choicesEl.className = 'choices';
  choicesEl.innerHTML = '';
  teethSetPrompt(t('teethBrushPrompt').replace('%s', `<span class="prompt-highlight teeth-hl">${t('teethSticky')}</span>`));
  setKeyHint(t('teethHintBrush'));
}

/** Seats the little monster on a tooth's biting edge, clear of its key badge. */
function teethMonSit(idx) {
  const st = teethState;
  const p = teethSpot(idx);
  st.mon.style.left = teethR(p.x) + '%';
  st.mon.style.top = teethR(p.y + (idx < 4 ? 0.36 : -0.5) * p.h) + '%';
}

/**
 * A tooth was tapped (or its number pressed). A sticky tooth gets brushed; a
 * clean one gleams and counts as one "look again" (resetStreak).
 * @param {number} idx - Tooth index 0-7
 */
function teethBrushTooth(idx) {
  const st = teethState;
  if (!st || st.kind !== 'brush' || st.done) return;
  const el = st.field.querySelector(`.teeth-tooth[data-idx="${idx}"]`);
  if (!el) return;
  const state = st.teeth[idx];
  if (state === 'brushing') { teethKick(el, 'wiggle'); return; }
  if (state === 'clean') {
    teethKick(el, 'gleam');
    teethTing();
    resetStreak();
    Audio_.speak(t('teethAlreadyClean'));
    return;
  }

  st.teeth[idx] = 'brushing';
  el.classList.add('brushing');
  const p = teethSpot(idx);
  const brush = teethPop(st.over, 'teeth-scrubber', p.x, p.y, teethBrushSVG(0), 0);
  teethBubbles(st.over, p.x, p.y, 7, p.w);
  teethScrub(6);
  if (st.monAt === idx) {
    st.mon.classList.add('giggle');
    teethGiggle();
    teethBubble(st.mon, t('teethBubTickles'), 1400);
  }
  teethLater(() => {
    brush.remove();
    teethToothDone(idx);
  }, 950);
}

/** Brushing finished: the goo is gone, the tooth sparkles, the tally fills. */
function teethToothDone(idx) {
  const st = teethState;
  const el = st.field.querySelector(`.teeth-tooth[data-idx="${idx}"]`);
  st.teeth[idx] = 'clean';
  el.classList.remove('dirty', 'brushing');
  el.classList.add('clean', 'fresh');
  const p = teethSpot(idx);
  teethSparkle(st.over, p.x, p.y);
  teethTing(st.cleaned);
  st.cleaned++;
  const slot = st.field.querySelectorAll('.teeth-slot')[st.cleaned - 1];
  if (slot) slot.classList.add('filled');

  if (st.monAt === idx) {
    // The monster's tooth got clean: he hops to another sticky one, if any
    st.mon.classList.remove('giggle');
    const left = st.teeth.map((s, i) => (s === 'clean' ? -1 : i)).filter(i => i >= 0);
    if (left.length) {
      st.monAt = left[Math.floor(Math.random() * left.length)];
      teethKick(st.mon, 'hop');
      teethMonSit(st.monAt);
      Audio_.tone(523, 0.08, 'sine', 0.1);
      teethLater(() => Audio_.tone(698, 0.1, 'sine', 0.1), 110);
    } else {
      st.monAt = -1;
    }
  }
  if (st.cleaned >= st.total) teethAllClean();
}

/** Every sticky tooth is brushed: the monster floats away and the smile sparkles. */
function teethAllClean() {
  const st = teethState;
  st.mon.classList.add('float-away');
  teethBubble(st.mon, t('teethBubBye'), 1600);
  teethGiggle();
  st.field.classList.add('happy');
  for (let i = 0; i < 8; i++) {
    const p = teethSpot(i);
    teethSparkle(st.over, p.x, p.y, 150 + i * 90);
  }
  const lines = t('teethAllClean');
  teethWin(lines[Math.floor(Math.random() * lines.length)], 2400);
}

// ── Choices (levels 2-4) ──

/**
 * Builds the choice buttons (keys 1-N) and remembers them on the round.
 * Each option: {visual, en, pt, ok, line, play}. `play` acts out what the
 * choice leads to; `line` explains it.
 * @param {object[]} options
 */
function teethRenderChoices(options) {
  teethState.options = options;
  activeKeyMap = {};
  choicesEl.className = 'choices teeth-choices';
  choicesEl.style.setProperty('--teeth-cols', options.length);
  choicesEl.innerHTML = '';
  options.forEach((opt, i) => {
    const keyNum = String(i + 1);
    const btn = document.createElement('button');
    btn.className = 'choice-btn teeth-choice';
    btn.dataset.key = keyNum;
    btn.innerHTML = `<span class="choice-visual">${opt.visual}</span>${bilingualLabel(opt.en, opt.pt)}` +
      `<span class="choice-keycap">${keycapHTML(keyNum)}</span>`;
    btn.addEventListener('click', () => teethPick(i));
    choicesEl.appendChild(btn);
    activeKeyMap[keyNum] = i;
  });
  setKeyHint(t('teethHintPick').replace('%d', options.length));
}

/**
 * Handles a choice (key or tap). The choice is acted out either way. A good
 * one earns the star; any other shows its consequence, explains it, then puts
 * the scene back so the child can decide again (one resetStreak per pick).
 * @param {number} i - Choice index
 */
function teethPick(i) {
  const st = teethState;
  if (!st || inputLocked || st.busy || st.done || !st.options) return;
  const opt = st.options[i];
  const btn = choicesEl.querySelectorAll('.choice-btn')[i];
  if (!opt || !btn) return;

  if (opt.ok) {
    btn.classList.add('correct');
    opt.play();
    teethWin(opt.line, opt.wait || 2800);
    return;
  }
  st.busy = true;
  btn.classList.add('wrong');
  teethUhOh();
  resetStreak();
  opt.play();
  teethLater(() => Audio_.speak(opt.line), 450);
  teethAfterSpeech(() => {
    btn.classList.remove('wrong');
    if (st.reset) st.reset();
    st.busy = false;
  }, opt.wait || 3200, 9000);
}

// ── The stage (levels 2 and 4): the tooth hero and the monster ──

/**
 * The stage: a bathroom wall (or a night sky), the pink gum hill, the tooth
 * hero, the Cavity Monster and two friends who only show up for parties.
 * @param {{night?: boolean}} setup
 * @returns {string} HTML
 */
function teethStageHTML(setup) {
  return `<div class="teeth-field teeth-stage${setup.night ? ' night' : ''}" id="teeth-field">
    <div class="teeth-window"><span>${setup.night ? '🌙' : '☀️'}</span></div>
    <div class="teeth-gum"></div>
    ${teethMonHTML('friend f1', '#26de81')}${teethMonHTML('friend f2', '#fd9644')}
    <div class="teeth-hero" data-mood="happy"><div class="teeth-hero-in">${teethHeroSVG()}</div></div>
    ${teethMonHTML('main', '#a55eea')}
    <div class="teeth-fx"></div>
  </div>`;
}

/**
 * Puts the stage (back) into a round's starting state.
 * @param {{goo?: boolean, ouch?: boolean, mood?: string, mon?: string}} setup
 */
function teethStageSet(setup) {
  const st = teethState;
  const f = st.field;
  f.classList.remove('party', 'flood');
  const hero = f.querySelector('.teeth-hero');
  hero.classList.toggle('gooey', !!setup.goo);
  hero.classList.toggle('ouchy', !!setup.ouch);
  hero.dataset.mood = setup.mood || 'happy';
  const mon = f.querySelector('.teeth-mon.main');
  mon.className = 'teeth-mon main' + (setup.mon ? ' ' + setup.mon : '');
  mon.querySelector('.teeth-bub').classList.remove('show');
  f.querySelectorAll('.teeth-mon.friend').forEach(m => m.classList.remove('show'));
  f.querySelector('.teeth-fx').innerHTML = '';
}

/** Builds a stage round's scene and wires its taps. */
function teethStageOpen(setup) {
  extraArea.innerHTML = teethStageHTML(setup);
  const field = extraArea.querySelector('#teeth-field');
  field.addEventListener('pointerdown', teethPointer);
  return field;
}

/** Tosses a snack from the bottom of the stage to the tooth or the monster. */
function teethToss(emoji, to) {
  const fx = teethState.field.querySelector('.teeth-fx');
  const el = document.createElement('span');
  el.className = 'teeth-toss to-' + to;
  el.textContent = emoji;
  fx.appendChild(el);
  Audio_.tone(520, 0.1, 'sine', 0.12);
  teethLater(() => Audio_.tone(780, 0.12, 'sine', 0.1), 70);
  setTimeout(() => el.remove(), 750);
}

/**
 * Acts out what a choice leads to on the stage. The good endings: 'clean'
 * (brushing: bubbles, sparkle, the monster floats away), 'splash' (water),
 * 'heal' (the dentist), 'strong' (a tooth-friendly snack). The consequences:
 * 'sugar' (the tooth gets sticky and the monster comes over), 'party' (…and
 * brings friends), 'stay' (he settles in), 'foam' (bubbles everywhere),
 * 'peek' (a sloppy brush: he hides behind the tooth), 'silly' (a helper who
 * can't help).
 * @param {string} fx
 * @param {string} icon - The choice's emoji (tossed or shown), if any
 * @param {string} [bub] - I18N key of the monster's speech bubble
 */
function teethPlayFx(fx, icon, bub) {
  const st = teethState;
  const f = st.field;
  const hero = f.querySelector('.teeth-hero');
  const mon = f.querySelector('.teeth-mon.main');
  const layer = f.querySelector('.teeth-fx');
  const emoji = /^</.test(icon || '') ? '' : icon;

  if (fx === 'clean') {
    const brush = document.createElement('span');
    brush.className = 'teeth-swipe';
    brush.innerHTML = teethBrushSVG(0);
    layer.appendChild(brush);
    teethScrub(8);
    teethBubbles(layer, 40, 45, 12, 34);
    teethLater(() => teethBubbles(layer, 40, 45, 10, 34), 500);
    mon.classList.add('giggle');
    teethGiggle();
    teethBubble(mon, t('teethBubTickles'), 1200);
    teethLater(() => {
      brush.remove();
      hero.classList.remove('gooey');
      hero.dataset.mood = 'strong';
      teethKick(hero, 'bounce');
      [[30, 28], [50, 20], [42, 55], [24, 60], [56, 62]].forEach(([x, y], i) => teethSparkle(layer, x, y, i * 110));
      teethTing(3);
      mon.classList.remove('giggle', 'at-tooth', 'hide');
      mon.classList.add('float-away');
      teethBubble(mon, t('teethBubBye'), 1600);
    }, 1300);
  } else if (fx === 'strong') {
    teethToss(emoji, 'hero');
    teethLater(() => {
      teethCrunch();
      hero.dataset.mood = 'strong';
      teethKick(hero, 'bounce');
      [[28, 30], [52, 22], [40, 58]].forEach(([x, y], i) => teethSparkle(layer, x, y, i * 120));
      mon.classList.add('pout');
      teethBubble(mon, t('teethBubAww'), 2200);
    }, 650);
  } else if (fx === 'splash') {
    teethSplashSound();
    const wave = document.createElement('span');
    wave.className = 'teeth-wave';
    layer.appendChild(wave);
    for (let i = 0; i < 7; i++) teethPop(layer, 'teeth-drop', 22 + Math.random() * 36, 18 + Math.random() * 30, '💧', 1300).style.animationDelay = (i * 0.08) + 's';
    teethLater(() => {
      wave.remove();
      hero.dataset.mood = 'strong';
      teethKick(hero, 'bounce');
      [[30, 28], [50, 22], [42, 56]].forEach(([x, y], i) => teethSparkle(layer, x, y, i * 120));
      teethTing(3);
      mon.classList.add('pout');
      teethBubble(mon, t('teethBubAww'), 2200);
    }, 900);
  } else if (fx === 'heal') {
    const doc = teethPop(layer, 'teeth-prop', 13, 62, emoji, 0);
    doc.classList.add('helper');
    Audio_.tone(659, 0.12, 'sine', 0.14);
    teethLater(() => {
      hero.classList.remove('ouchy');
      hero.dataset.mood = 'strong';
      teethKick(hero, 'bounce');
      [[54, 26], [48, 18], [58, 34], [30, 30]].forEach(([x, y], i) => teethSparkle(layer, x, y, i * 110));
      teethTing(2);
      teethLater(() => teethTing(5), 180);
    }, 1100);
  } else if (fx === 'sugar' || fx === 'party') {
    if (emoji) teethToss(emoji, 'hero');
    teethLater(() => {
      hero.classList.add('gooey');
      hero.dataset.mood = 'worried';
      mon.classList.remove('far', 'away', 'pout');
      mon.classList.add('at-tooth', 'giggle');
      teethGiggle();
      teethBubble(mon, t(bub || (fx === 'party' ? 'teethBubParty' : 'teethBubYum')), 2800);
      if (fx === 'party') {
        f.classList.add('party');
        f.querySelectorAll('.teeth-mon.friend').forEach((m, i) => teethLater(() => {
          m.classList.add('show');
          Audio_.tone(440 + i * 120, 0.1, 'triangle', 0.1);
        }, 350 + i * 300));
        teethLater(teethToot, 500);
        ['🎉', '🎈', '🎊', '🍬', '🎉'].forEach((c, i) => {
          teethPop(layer, 'teeth-confetti', 12 + i * 19, 18 + (i % 2) * 14, c, 2600).style.animationDelay = (0.4 + i * 0.15) + 's';
        });
      }
    }, emoji ? 650 : 100);
  } else if (fx === 'stay') {
    mon.classList.remove('far', 'away');
    mon.classList.add('at-tooth');
    hero.dataset.mood = 'worried';
    Audio_.tone(523, 0.08, 'sine', 0.1);
    teethLater(() => Audio_.tone(698, 0.1, 'sine', 0.1), 110);
    teethLater(() => {
      mon.classList.add('snug');
      teethBubble(mon, t(bub || 'teethBubStay'), 2800);
    }, 500);
  } else if (fx === 'foam') {
    f.classList.add('flood');
    teethScrub(6);
    for (let i = 0; i < 4; i++) teethLater(() => teethBubbles(layer, 50, 55, 14, 90), i * 280);
    hero.dataset.mood = 'worried';
    mon.classList.add('giggle');
    teethLater(teethGiggle, 500);
    teethBubble(mon, t(bub || 'teethBubWhoa'), 2600);
  } else if (fx === 'peek') {
    const brush = document.createElement('span');
    brush.className = 'teeth-swipe quick';
    brush.innerHTML = teethBrushSVG(0);
    layer.appendChild(brush);
    teethScrub(2);
    mon.classList.remove('far', 'away');
    mon.classList.add('hide');
    teethLater(() => {
      brush.remove();
      hero.dataset.mood = 'worried';
      mon.classList.add('giggle');
      teethGiggle();
      // He is tucked behind the tooth, so his words pop up beside it instead
      teethPop(layer, 'teeth-bub free', 78, 30, t(bub || 'teethBubMissed'), 0);
    }, 600);
  } else if (fx === 'silly') {
    const prop = teethPop(layer, 'teeth-prop', 13, 62, emoji, 0);
    prop.classList.add('wobble');
    Audio_.tone(330, 0.14, 'square', 0.06);
    teethLater(() => Audio_.tone(277, 0.2, 'square', 0.06), 180);
  }
}

// ── Level 2: Snack Time ──

/**
 * "Which one keeps teeth strong?" — one tooth-friendly snack among sugary
 * treats (2 choices, 3 at 3+ stars). At 3+ stars the question sometimes
 * flips to "Which one does the Cavity Monster love?".
 */
function teethSnackRound() {
  teethFreshSeed(TEETH_GOOD.length, i => TEETH_GOOD[i].en);
  const good = TEETH_GOOD[Math.floor(Math.random() * TEETH_GOOD.length)];
  teethRemember(good.en, 3);
  const hard = stars >= 3;
  const flip = hard && Math.random() < 0.4;
  const n = hard ? 3 : 2;
  const sugary = shuffle(TEETH_SUGARY);
  const others = shuffle(TEETH_GOOD.filter(g => g !== good));
  const items = flip
    ? shuffle([sugary[0], good, ...others.slice(0, n - 2)])
    : shuffle([good, ...sugary.slice(0, n - 1)]);

  const field = teethStageOpen({});
  const qText = flip
    ? t('teethSnackFlipQ').replace('%s', t('teethMonster'))
    : t('teethSnackQ').replace('%s', t('teethStrong'));
  teethState = {
    kind: 'snack', field, busy: false, done: false,
    say: qText, intro: t('teethSnackIntro'),
    desc: { label: qText, emoji: flip ? '🍭' : '🦷' },
    reset: () => teethStageSet({}),
  };
  teethStageSet({});

  const sugarLine = (s) => {
    if (lang === 'pt') return t('teethSugarHas').replace('%s', s.pt);
    return t(s.many ? 'teethSugarHave' : 'teethSugarHas').replace('%s', s.say);
  };
  const cheer = () => {
    const enc = t('encouragements');
    return enc[Math.floor(Math.random() * enc.length)];
  };
  const options = items.map(item => {
    const isGood = TEETH_GOOD.includes(item);
    const opt = { visual: item.emoji, en: item.en, pt: item.pt, ok: flip ? !isGood : isGood };
    if (!flip && isGood) {
      opt.play = () => teethPlayFx('strong', item.emoji);
      opt.line = `${cheer()} ${teethL(item, 'fact')} ${t('teethNoSugar')}`;
    } else if (!flip) {
      opt.play = () => teethPlayFx('sugar', item.emoji);
      opt.line = `${sugarLine(item)} ${t('teethMonLoves')} ${qText}`;
    } else if (!isGood) {
      opt.play = () => teethMonEats(item.emoji, true);
      opt.line = `${t('teethYes')} ${sugarLine(item)} ${t('teethFlipYes')}`;
      opt.wait = 3400;
    } else {
      opt.play = () => teethMonEats(item.emoji, false);
      opt.line = `${t('teethFlipNo')} ${qText}`;
    }
    return opt;
  });
  teethRenderChoices(options);
  const hl = flip ? t('teethMonster') : t('teethStrong');
  teethSetPrompt((flip ? t('teethSnackFlipQ') : t('teethSnackQ')).replace('%s', `<span class="prompt-highlight teeth-hl${flip ? ' mon' : ''}">${hl}</span>`));
}

/** A snack goes to the monster: he dances for sugar, or goes "Blech!". */
function teethMonEats(emoji, yum) {
  const st = teethState;
  const mon = st.field.querySelector('.teeth-mon.main');
  teethToss(emoji, 'mon');
  teethLater(() => {
    if (yum) {
      mon.classList.add('dance');
      teethGiggle();
      teethBubble(mon, t('teethBubYum'), 2600);
    } else {
      mon.classList.add('yuck');
      Audio_.tone(196, 0.2, 'triangle', 0.12);
      teethBubble(mon, t('teethBubBlech'), 2600);
    }
  }, 650);
}

// ── Level 3: Brushing Steps ──

/**
 * One brushing routine is the whole game: each star is the next step, so the
 * scene is derived from `stars` (and replays exactly). The big mouth starts
 * sticky with the monster on it and ends sparkling.
 */
function teethStepsRound() {
  const step = Math.min(stars, TEETH_STEPS.length - 1);
  const target = TEETH_STEPS[step];
  const n = stars >= 3 ? 4 : 3;
  const others = shuffle(TEETH_STEPS.filter(s => s !== target));
  const silly = shuffle(TEETH_SILLY);
  const picks = shuffle([target, ...others.slice(0, n - 2), silly[0]]);

  // The scene so far: sticky (steps 0-2), foamy (3), clean (4)
  const teeth = [];
  for (let i = 0; i < 8; i++) {
    if (step >= 4) teeth.push({ state: 'clean' });
    else if (step === 3) teeth.push({ state: 'foam' });
    else if (TEETH_STEP_DIRTY.includes(i)) teeth.push({ state: 'dirty', goo: teethGooSVG(false, mulberry32(11 + i)) });
    else teeth.push({ state: 'clean' });
  }
  let strip = '<div class="teeth-steps">';
  TEETH_STEPS.forEach((s, i) => {
    const cls = i < step ? 'done' : (i === step ? 'now' : '');
    strip += `<span class="teeth-step ${cls}">${i < step ? teethIcon(s.id) : (i === step ? '?' : i + 1)}</span>`;
  });
  strip += '</div>';
  extraArea.innerHTML = `${strip}<div class="teeth-field teeth-show" id="teeth-field">${teethMouthHTML(teeth, false)}</div>`;

  const field = extraArea.querySelector('#teeth-field');
  const over = field.querySelector('.teeth-over');
  const qText = t(step === 0 ? 'teethStepFirst' : (step === 4 ? 'teethStepLast' : 'teethStepNext'));
  teethState = {
    kind: 'steps', field, over, step, mon: null, busy: false, done: false,
    say: qText, desc: { label: `${step + 1}. ${lang === 'pt' ? target.pt : target.en}`, emoji: '🪥' },
  };
  let overHTML = '';
  if (step < 3) overHTML += teethMonHTML('lil party', '#a55eea');
  overHTML += `<span class="teeth-tool${step >= 1 ? ' rest' : ''}${step === 2 ? ' pasted' : ''}">${teethBrushSVG(3)}</span>`;
  over.innerHTML = overHTML;
  if (step < 3) {
    teethState.mon = over.querySelector('.teeth-mon');
    teethMonSit(2);
  }

  const options = picks.map(s => {
    if (s === target) {
      return { visual: teethIcon(s.id), en: s.en, pt: s.pt, ok: true, line: teethL(s, 'yay'),
        wait: step === 2 ? 3600 : 2600, play: () => teethStepPlay(step) };
    }
    const idx = TEETH_STEPS.indexOf(s);
    if (idx < 0) {
      return { visual: s.emoji, en: s.en, pt: s.pt, ok: false, wait: 2600,
        line: `${teethL(s, 'say')} ${qText}`, play: () => teethStepNope(true) };
    }
    return { visual: teethIcon(s.id), en: s.en, pt: s.pt, ok: false, wait: 2200,
      line: `${t(idx < step ? 'teethAlready' : 'teethNotYet')} ${qText}`, play: () => teethStepNope(false) };
  });
  teethRenderChoices(options);
  teethSetPrompt(qText);
}

/** A wrong step: the monster (if still around) giggles at the mix-up. */
function teethStepNope(silly) {
  const st = teethState;
  if (!st.mon) return;
  teethKick(st.mon, 'giggle');
  if (silly) teethGiggle();
  teethBubble(st.mon, t('teethBubHee'), 1800);
  teethLater(() => st.mon.classList.remove('giggle'), 900);
}

/** Acts out a brushing step on the big mouth. */
function teethStepPlay(step) {
  const st = teethState;
  const tool = st.over.querySelector('.teeth-tool');
  const teeth = [...st.field.querySelectorAll('.teeth-tooth')];
  if (step === 0) {
    tool.classList.add('rest', 'fly-in');
    Audio_.tone(520, 0.1, 'sine', 0.12);
    teethLater(() => Audio_.tone(780, 0.14, 'sine', 0.12), 90);
  } else if (step === 1) {
    tool.classList.add('pasted', 'squeeze');
    Audio_.pop(500, 0.4);
    teethLater(() => teethTing(1), 250);
  } else if (step === 2) {
    tool.classList.add('scrubbing');
    teethScrub(12);
    st.mon.classList.add('giggle');
    teethGiggle();
    teethBubble(st.mon, t('teethBubTickles'), 1300);
    teeth.forEach((el, i) => teethLater(() => {
      el.classList.remove('dirty');
      el.classList.add('foam');
      const p = teethSpot(i);
      teethBubbles(st.over, p.x, p.y, 4, p.w);
    }, (i < 4 ? 250 + i * 170 : 1050 + (7 - i) * 170)));
    teethLater(() => {
      st.mon.classList.remove('giggle');
      st.mon.classList.add('float-away');
      teethBubble(st.mon, t('teethBubBye'), 1600);
      teethGiggle();
    }, 1500);
    teethLater(() => {
      tool.classList.remove('scrubbing', 'pasted');
    }, 1900);
  } else if (step === 3) {
    const wave = document.createElement('span');
    wave.className = 'teeth-wave';
    st.over.appendChild(wave);
    teethSplashSound();
    teethLater(teethSplashSound, 400);
    teeth.forEach((el, i) => teethLater(() => {
      el.classList.remove('foam');
      el.classList.add('clean', 'fresh');
    }, 250 + (i % 4) * 150));
    teethLater(() => wave.remove(), 1100);
  } else {
    st.field.classList.add('happy');
    teeth.forEach((el, i) => {
      const p = teethSpot(i);
      teethSparkle(st.over, p.x, p.y, i * 110);
      teethLater(() => { teethKick(el, 'gleam'); teethTing(i % 6); }, i * 110);
    });
  }
}

// ── Level 4: You Decide! ──

/**
 * A little story with a decision. Every choice is acted out, so the child
 * sees what it leads to: 2 choices, 3 at 3+ stars.
 */
function teethStoryRound() {
  teethFreshSeed(TEETH_STORIES.length, i => TEETH_STORIES[i].id);
  const story = TEETH_STORIES[Math.floor(Math.random() * TEETH_STORIES.length)];
  teethRemember(story.id, TEETH_STORIES.length - 2);
  const n = stars >= 3 ? 3 : 2;
  const wrong = stars >= 3 ? story.opts.slice(1) : [story.opts[1 + Math.floor(Math.random() * (story.opts.length - 1))]];
  const picks = shuffle([story.opts[0], ...wrong]).slice(0, n);
  const qText = teethL(story, 'q');

  const field = teethStageOpen(story.setup);
  teethState = {
    kind: 'story', field, busy: false, done: false,
    say: teethL(story, 'say'), intro: t('teethStoryIntro'),
    desc: { label: qText, emoji: story.emoji },
    reset: () => teethStageSet(story.setup),
  };
  teethStageSet(story.setup);

  const options = picks.map(o => {
    const visual = /^(brush|pea|mountain)$/.test(o.icon) ? teethIcon(o.icon) : o.icon;
    const ok = o === story.opts[0];
    return {
      visual, en: o.en, pt: o.pt, ok,
      line: ok ? teethL(o, 'say') : `${teethL(o, 'say')} ${qText}`,
      wait: ok ? 3400 : 3600,
      play: () => teethPlayFx(o.fx, o.icon, o.bub),
    };
  });
  teethRenderChoices(options);
  teethSetPrompt(`<span class="teeth-story-emoji">${story.emoji}</span> ${qText}`);
}

updateHomeLevelBadges();
