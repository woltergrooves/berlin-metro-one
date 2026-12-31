// Berlin Life — carlschurz/stories: PLATES to read on the wall [house, x, z, title, text], LINES of passers-by, SCENES in the street. What stands on a plate is certain (monument office of Berlin), everybody in a scene is invented.
/** Memorials and Stolpersteine of the old town (the list of spandau/stories.js): no scene begins within 150 m of them. That leaves the south end, by the town hall. */
const QUIET = [[-13552, -2269], [-13644, -2450], [-13642, -2362], [-13759, -2316], [-13835, -2354], [-13772, -2196], [-13812, -2156], [-13868, -2107], [-13738, -2102]], Z = 'ABCDEFGIKLMOPRSVWYZ-';
const SOUTH = (_, E) => { const a = E.px ?? 1e6, b = E.pz ?? 1e6; return Math.hypot(a + 14040, b + 2130) < 70 && !QUIET.some(q => Math.hypot(a - q[0], b - q[1]) < 150); };

export const PLATES = [
  ['c17', -13955, -2213, 'Hauptpostamt Spandau', 'Built in 1890 by the Imperial Post, when Spandau was still a town of its own. It was altered and enlarged again and again, for the last time in the early eighties. Letters have moved out. Lessons and books have moved in.'],
  ['c38', -13837.6, -2317.7, 'Spandauer Bank', 'Offices and shops, built in 1929 and 1930 for the Spandauer Bank. Richard Ermisch and Adolf Steil had a hand in the plans. Five rows of windows look down on the market.'],
  ['c47', -13777.2, -2416.8, 'Hotel zum Stern', 'The house goes back to the years after 1740. As a hotel it was rebuilt around 1900, in 1914 and in 1922. It has kept its two storeys and its long roof all the same.'],
  ['c59', -13731.8, -2516.4, 'Schule', 'Built from 1913 to 1915. The Kant-Gymnasium and the Freiherr-vom-Stein-Oberschule were at home here. Today it is a place where adults go to school. Three eyebrows look out of the roof. Whether they were raised at the pupils is not recorded.'],
];
const T = (t, when) => [t, { only: ['Spandau'], ...(when ? { when } : {}) }];
export const LINES = [
  T('I am only going down Carl-Schurz. That takes two hours, I know everybody.', [9, 19]), T('That tower on 53 is an onion. My mother said so, and she sold onions.'), T('We say the old town. Berlin says the pedestrian zone. That tells you everything.'),
  T('They teach pottery where the parcels used to be. Mine is still in there somewhere.', [9, 20]), T('Red roof, red roof, grey box, red roof. You can read the war from up there.'), T('Meet me at the church. You cannot miss it, it is the thing with the church on it.'), T('Eight dogs, one lamp post. That is Sunday morning here.', [7, 11]),
];
export const SCENES = [
  { id: 'cs-stadtplan', zone: Z, w: 2, hours: [10, 18], again: 6, when: SOUTH, at: ['walk', 'plaza', 'wall', 'station'], cast: [{ k: 'm_parka', seed: 56201, at: [-0.4, 0], name: 'Man with a rucksack' }, { k: 'f_old', seed: 56202, at: [0.7, 0.1], face: -0.4, name: 'Frau Lehnigk' }], call: ['Excuse me, is this the way to Berlin?', 'Do not answer him yet. I am enjoying this.'], label: 'The way to where?',
    async talk(c) {
      const a = await c.ask('“To Berlin,” says the man. “I asked this lady and she said she was not there often.” Frau Lehnigk nods. “Twice a year. For the dentist.”', ['You are in Berlin', 'Take the U7', 'Why the dentist?']);
      if (a === 0) await c.ask('“Since 1920,” says Frau Lehnigk. “We are still getting used to each other.” The man looks at the town hall, at the tower, at her. “It looks like a town.” “Thank you,” she says.');
      else if (a === 1) { await c.ask('“It starts behind the town hall,” you say. “And where does it end?” Frau Lehnigk answers for you. “In Rudow. But you can get out before that.” He writes it down, word for word.'); c.rep(2, 'One more person on the U7'); }
      else await c.ask('“He is good. And it hurts less when you are away from home.” She pats the man on the rucksack. “Go and see it once. You can always come back.”');
    } },
];
