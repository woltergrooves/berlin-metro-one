// Berlin Life — district Buckow (30 Dec 2026, Nine quarters): the food forest, the village church and its pond, the little museum, the back room of a pub, kites on the Britzer Höhe.
import { calm, read, Folk, Catch, Herd, chore, lore, beds, thing, Snd, eur } from '../quarter.js';
import { chance, span } from '../../state/Chance.js';
import { scenes, regulars, lines, kiez, sight } from './stories.js';

const WOOD = [1171, 10301], CHURCH = [1300, 10868], POND = [1335, 10822], PUB = [1474, 11013], HILL = [679, 9760];
const marks = [
  beds('Waldgarten', WOOD[0] + 3, WOOD[1] + 2, 0.7, 'WALDGARTEN', 9),
  thing('Drachenwiese', ...HILL, 0, k => { k.box('#8a6a45', 0.09, 2.2, 0.09, 0, 0, 0).bar('#c8391f', [0, 2.15, 0], [1.1, 2, 0.2], 0.09).bar('#efe8d8', [1.1, 2, 0.2], [1.9, 1.7, 0.35], 0.07); for (let i = 0; i < 6; i++) k.box('#8a6a45', 0.5, 0.35, 0.35, -2.4 + (i % 3) * 0.7, 0, 1.2 + (i > 2) * 0.6); }),
];
const create = calm('buckow', o => {
  const windy = q => q.month > 7 && q.month < 12 || q.month > 1 && q.month < 5;
  return {
    parts: [new Herd(o, [['goose', POND[0] - 1, POND[1] - 3, 3], ['goose', POND[0] - 2, POND[1] + 2, 3, 2], ['goose', POND[0] + 1, POND[1] + 5, 4, 4]], q => q.open(7, 20)), new Folk(o, [{ x: WOOD[0] - 1.5, z: WOOD[1] + 2, yaw: 2.2, kind: 'f_stripe', seed: 9291, when: q => q.C.weekday === 5 && q.open(10, 16) }, { x: PUB[0] + 1.6, z: PUB[1] + 0.4, yaw: 2.8, kind: 'm_old', seed: 9292, when: q => q.open(17, 24) }]),
      new Catch(o, { p: HILL, r: 6, sec: 1.8, when: q => windy(q) && q.open(10, 19) && q.season.rain < 0.6, text: '🪁 Hold the kite for a boy', looks: ['He runs. No wind', 'The grass lies down', 'It pulls on your arms', 'It has gone past'], right: 2, verb: 'Let go', win: q => { if (q.daily('kite')) q.rep(2, 'A kite over Buckow'); q.title('Up', 'It goes up as if it had only been waiting for you to stop holding it. The boy runs backwards. He falls over, stays lying there and goes on flying from down there.', 8500); }, miss: q => q.title('Down', 'It turns once and stands on its nose in front of a dachshund. “Again,” says the boy. He has got the whole afternoon.', 6500) })],
    spots: [
      lore(WOOD, '🌳 Walk through the food forest', 'Waldgarten', ['Seven storeys: big trees, small trees, bushes, herbs, roots, climbers, and what creeps. Whoever lives at the bottom gets the least light and has the best conversations.', 'A sign: HAZELNUT. PLEASE SHARE WITH THE SQUIRREL. Below in small letters: HE DOES NOT SHARE.', 'Here you can eat the wood. Not the wood itself. You know what they mean.'], { r: 5 }),
      chore({ p: [WOOD[0] + 6, WOOD[1] + 4], r: 4, key: 'forest', n: 3, cents: 0, when: q => q.C.weekday === 5 && q.open(10, 16) && q.month > 2 && q.month < 12, what: 'Saturday in the Waldgarten', text: ['🧑‍🌾 Push a barrow of woodchips', '🌳 The Waldgarten'], each: (q, i) => q.title(`Barrow ${i}`, ['', '“Round the trunk, not on the trunk,” says the woman in charge. “Would you like to stand in wet socks?”', 'A worm. It is moved with great ceremony.'][i], 6500), end: q => { if (q.daily('forestpay')) q.ctx.give('obst'); q.rep(2, 'Three barrows for the Waldgarten'); q.title('Paid in kind', 'There is no money, there is a bag: two apples, something that looks like a pear and denies it, and mint that smells through your jacket all day.', 8500); } }),
      { p: POND, r: 6, when: q => q.open(7, 20), text: '🪿 Past the geese', fn: q => { Snd.squeak?.(0.5); if (q.daily('geese')) q.rep(1); q.title('Village pond', ['The first one puts down its head. That does not mean anything good. You say “good evening”. It considers the matter. You may pass.', 'You walk quite normally. Behind you so do three geese. You walk a little quicker. So do three geese.'][q.cityDay % 2], 7500); } },
      { p: PUB, r: 3.4, when: q => q.open(17, 24), text: `🎲 One round of Schocken · ${eur(200)}`, fn: q => { if (!q.pay(200, 'A round of dice')) return; q.time(20); const w = chance('buckow-dice', 'round', span(5)) < 0.45; if (w) q.ctx.earn(400, 'The round of dice'); if (q.daily('dice')) q.rep(1); q.title(w ? `Three ones · ${eur(400)}` : 'A two, a three and a four', w ? 'The leather cup goes up. Silence. “Schock out,” says the whole table. You do not know what you have done, but it was good.' : '“That is a street,” says the landlord. “It leads home.” The table laughs. They have been laughing about it since 1983.', 7500); } },
      read(CHURCH, 'The village church', 'Buckow', ['Field stones, the size of heads, laid in rows: the church is from the thirteenth century. It is older than the oldest written mention of the village.', 'Buckow was a village for seven hundred years and has been part of Berlin since 1920. From the churchyard you see both: a barn, and a tower block of the Gropiusstadt.'], 4),
    ],
  };
});
export default { id: 'buckow', name: 'Buckow', x: 1240, z: 10380, r: 1200, skip: [], marks, create, scenes, queued: {}, regulars, kiez, sight, lines, items: [] };
