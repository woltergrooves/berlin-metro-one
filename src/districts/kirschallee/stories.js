// Berlin Life — kirschallee/stories: street scenes that only fit here, one person with a name and a story in three parts (all invented), what people say in passing, a line for places and sights.
// Same format as src/data/encountersBerlin.js and regulars.js.
const Z = 'ABCDEFGIKLMOPRSVWYZ-', round = (x, z, r) => (_, E) => Math.hypot((E.px ?? 1e6) - x, (E.pz ?? 1e6) - z) < r;
const ready = (c, m) => (m.k.step || -9) < c.day, done = (c, m, part) => { m.k.part = part; m.k.step = c.day; }, pick = (c, a) => a[Math.abs(c.cityDay * 7 + a.length) % a.length];
const AVE = round(-7340, 12430, 330);
export const scenes = [
  { id: 'ki-foto', zone: Z, w: 2.4, hours: [9, 20], again: 5, when: AVE, at: ['green', 'walk', 'bench', 'plaza', 'path'], cast: [{ k: 'm_suit', seed: 9901, at: [-0.7, 0], name: 'Bridegroom' }, { k: 'f_long', seed: 9902, at: [0.7, 0], face: -0.6, name: 'Bride' }], call: ['Where is the photographer?'], label: 'Shall I take one?',
    async talk(c) { const a = await c.ask('“He is in Teltow,” says the bride. “We are in Lichterfelde. It is the same path. He is standing at the other end and says he has the better light.”', ['Take a photo of them', 'Meet in the middle', 'Who is right?']);
      if (a === 0) { await c.ask('You take eleven. In ten of them he has his eyes shut. In the eleventh both of them are laughing at something that is behind you. “That one,” she says.'); c.rep(2, 'Wedding photographer, once'); } else if (a === 1) await c.ask('They look along the avenue. “In the middle,” says the groom slowly, “that is where the Wall was.” “Then there,” says the bride, and gathers up her dress.'); else await c.ask('“He is,” says the groom. “Never,” says the bride. They look at each other. It is going to be a good marriage.'); } },
  { id: 'ki-zaehl', zone: Z, w: 2, hours: [9, 19], again: 6, when: AVE, at: ['green', 'walk', 'path', 'plaza', 'bench'], cast: [{ k: 'f_old', seed: 9904, at: [0, 0], name: 'Frau Sasaki-Lehmann' }], call: ['This one is mine.'], label: 'The tree?',
    async talk(c) { const a = await c.ask('“My grandmother in Nagano gave a thousand yen in 1990. She did not know Berlin. She only knew that people were glad.” She pats the bark. “I have worked it out. It is about this much.” She shows you a piece of trunk, as high as a hand.', ['Did she ever see it?', 'And the rest of the tree?', 'Pat it as well']);
      if (a === 0) { await c.ask('“I sent her a leaf every year. She ironed them.” She smiles. “Twenty-two leaves. They hang in the kitchen, with the date. My cousin now says that the kitchen is a listed monument.”'); c.rep(1); } else if (a === 1) await c.ask('“Belongs to other grandmothers. We share.”'); else await c.ask('It is smooth and has fine stripes going round it, like a jumper. “Not there,” she says. “There is a Herr Tanaka.”'); } },
];
export const regulars = [
  { id: 'ki-uwe', name: 'Uwe', k: 'm_parka', seed: 9910, stranger: 'The man with the broom', call: 'Do not step in the heap. Or do.',
    day: [[8, 16, -7364, 12382, {}]],
    hello: (m, d) => (m.k.part > 2 ? 'I have left you a heap.' : d > 3 ? 'A lot has fallen in the meantime.' : 'Morning. To the left it is clean.'),
    async talk(c, m) {
      if (c.first) { c.told(); await c.ask('“Uwe, parks department. In April I sweep up pink, in October red. In between dogs.”', ['And in the winter?']); await c.ask('“In the winter I look up and wait.”'); }
      const a = await c.ask('He leans on the broom.', ['Were you always here?', 'Is it not a shame to sweep it away?', 'I will not keep you']); if (a === 2) return void await c.ask('“You are not keeping me. I am keeping the broom.”'); if (a === 1) return void await c.ask('“On the first day yes. On the third day it is slippery.”');
      const p = m.k.part || 0; if (!ready(c, m)) return void await c.ask('“First this bit. Up to the lantern. Then you can ask again.” It is a long way up to the lantern.');
      if (p === 0) { await c.ask('“I was already here before the trees. With a rake.” He draws a line in the ground with his shoe. “Conscript, eighteen years old. We had to rake the sand, so that you could see every footprint. There never was one, thank God, not on my shifts.”'); done(c, m, 1); }
      else if (p === 1) { await c.ask('“And then years later I am with the parks department, and they put a list in my hand: planting, border strip, 200 trees. I say, I know the way.”', ['And the Japanese?']); await c.ask('“They stood there in suits, in the mud, and bowed. In front of the holes. One of them bowed in front of me too. I had a spade in my hand and did not know where to put it.”'); done(c, m, 2); }
      else if (p === 2) { await c.ask('“My colleagues ask why I still sweep by hand. There is a blower.” He looks along the avenue. “I raked here so that nobody could leave a trace. Now a hundred thousand people come in April and I sweep up after all of them.” He sweeps the heap together, quite small. “You do not do that with a blower.”'); c.rep(2, 'Knows why he sweeps by hand'); done(c, m, 3); }
      else await c.ask(pick(c, ['“That one there always blossoms three days before the others. It cannot wait. I know somebody like that.”', '“They hang their wishes in the tree. If one falls down I hang it up again. I do not read them. Almost never.”', '“In May the whole business is over, and then it is really beautiful. Then it is mine.”'])); } },
];
const S = { only: ['Steglitz'] };
export const lines = [['Two weeks a year it is pink here, and fifty weeks people ask when.', S], ['Where the Wall was, they now sell rice cakes. I have nothing against that.', { ...S, when: [11, 20] }], ['I hung up a wish. It has been raining on it since. That softens it up.', S], ['Teltow is over there. You notice it because nothing happens.', S]];
export const kiez = { Schönow: 'A village that was swallowed by Zehlendorf and has not noticed yet.' };
export const sight = { 'TV-Asahi-Kirschblütenallee': 'A present from Japan, planted where the border was.' };
