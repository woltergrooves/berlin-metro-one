// Berlin Life — eiskeller/stories: street scenes that only fit here, one person with a name and a story in three parts (all invented), what people say in passing, a line for places and sights.
// Same format as src/data/encountersBerlin.js and regulars.js. Nothing happens near the pillars for the victims of the Wall on the Schönwalder Allee.
const Z = 'ABCDEFGIKLMOPRSVWYZ-', round = (x, z, r) => (_, E) => Math.hypot((E.px ?? 1e6) - x, (E.pz ?? 1e6) - z) < r;
const ready = (c, m) => (m.k.step || -9) < c.day, done = (c, m, part) => { m.k.part = part; m.k.step = c.day; }, pick = (c, a) => a[Math.abs(c.cityDay * 7 + a.length) % a.length];
const FARM = round(-17900, -8000, 330);
export const scenes = [
  { id: 'ek-muetze', zone: Z, w: 2.4, hours: [8, 18], again: 5, when: FARM, at: ['green', 'walk', 'bench', 'plaza', 'path', 'wall'], cast: [{ k: 'f_sweater', seed: 9881, at: [0, 0], name: 'Woman in two hats' }], call: ['Do not lick anything made of metal.'], label: 'Is it that bad?',
    async talk(c) { const a = await c.ask('“My husband collects the temperatures. Every day at seven. For the weather service, and for himself.” She pulls the upper hat over the lower one. “I collect the husband.”', ['What is the record?', 'And in the summer?', 'Offer her your gloves']);
      if (a === 0) await c.ask('“Below twenty. He came in, white as a baker, and said: Gisela, it has been worth it.” She shakes her head. “Then we could not get the glove off the thermometer until March.”'); else if (a === 1) await c.ask('“In the summer it is the warmest place. Then he sits there in his bathing trunks and is just as happy.”'); else { await c.ask('She looks at your gloves, and at you. “You are from the city,” she says. She gives them back, and with them a boiled egg, hot, one for each pocket.'); c.rep(1, 'Two warm pockets'); } } },
  { id: 'ek-kuh', zone: Z, w: 2, hours: [8, 19], again: 6, when: FARM, at: ['green', 'walk', 'path', 'plaza', 'wall'], cast: [{ k: 'm_parka', seed: 9883, at: [0, 0], name: 'Farmer with a phone' }], call: ['No bars. Not one.'], label: 'Whom do you want to call?',
    async talk(c) { const a = await c.ask('“The vet. She is calving, it is all going well, but I would like somebody to tell me so.” He holds the phone up to the sky like a small torch.', ['It is all going well', 'Take my phone', 'Go and look with him (15 min)']);
      if (a === 0) { await c.ask('He looks at you. “Really?” Really. He breathes out. “You see, that was all it needed.” He goes back into the shed, one head taller.'); c.rep(1); } else if (a === 1) await c.ask('Yours has no bars either. You both stand there and hold your phones up. From a distance it must look like a concert.'); else { c.time(15); await c.ask('It is warm in there and smells of milk. Then there are suddenly four legs more in the room. Nobody says anything. The mother looks at all of you as if you had been in the way.'); c.rep(2, 'There when it happened'); } } },
];
export const regulars = [
  { id: 'ek-gisbert', name: 'Gisbert', k: 'm_old', seed: 9890, stranger: 'The man at the thermometer', call: 'Minus. No. Yes, minus.',
    day: [[7, 11, -17881, -7974, {}]],
    hello: (m, d) => (m.k.part > 2 ? 'You have brought the cold with you. Thank you.' : d > 3 ? 'Four readings you have missed.' : 'Do not breathe on it.'),
    async talk(c, m) {
      if (c.first) { c.told(); await c.ask('“Gisbert. Seven o’clock, every day, since 1978.” He notes something in a little oilcloth book. “My wife has two hats on. She must be about somewhere.”'); }
      const a = await c.ask('He knocks on the glass, once, gently.', ['Why do you do that?', 'What does it say?', 'I will leave you to it']); if (a === 2) return void await c.ask('“It leaves itself to it. I only write along.”'); if (a === 1) return void await c.ask('“What it says you can read yourself. What it means I tell only friends.”');
      const p = m.k.part || 0; if (!ready(c, m)) return void await c.ask('“One reading a day. Two would be gossip.”');
      if (p === 0) { await c.ask('“I was a customs officer. Down at the barrier. Out here nothing ever came past except for three farmers and the cold. So I wrote down the cold.”'); done(c, m, 1); }
      else if (p === 1) { await c.ask('“On the other side stood one of theirs, in a tower. One morning he holds up a sheet of paper. It says: 19. I had 18.” He holds up an invisible sheet. “The next day I held up mine.”', ['For how long?']); await c.ask('“Eleven years. We never said a word. That was not allowed. But numbers are not words.”'); done(c, m, 2); }
      else if (p === 2) { await c.ask('“When it was over he stood here at the fence, in a jumper. He was called Olaf. He had a little book as well.” He opens his own at the back. Two columns, two hands. “We compared all of it. In eleven years he was wrong four times.” He shuts it. “I was wrong six times. He never told me that until he was sixty.”'); c.rep(2, 'Has seen both columns'); done(c, m, 3); }
      else await c.ask(pick(c, ['“Olaf comes on the first of every month. We read it together and then we quarrel about the half degree.”', '“People come here in order to freeze. They drive an hour for it. You cannot explain that to a farmer.”', '“The cold has got weaker. It used to have more character.”'])); } },
];
const S = { only: ['Spandau'] };
export const lines = [['In Eiskeller it was minus fourteen. We went there on purpose.', { ...S, when: [8, 20] }], ['She carries toads over the road in a bucket. In the evening, in the rain. I married the right one.', S], ['Behind the forest three farms, and behind the farms nothing. It is the best nothing in Spandau.', S], ['I heard the cranes and had to stop the car. The one behind me too.', { ...S, when: [15, 21] }]];
export const kiez = {};
export const sight = { Eiskeller: 'The coldest place in Berlin. For twenty-eight years it was also the most remote.', Kranichbank: 'Come at dusk, in autumn.' };
