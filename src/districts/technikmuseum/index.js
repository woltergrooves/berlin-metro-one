// Berlin Life — district Technikmuseum: the museum by the canal with its Raisin Bomber, the engine sheds of the Anhalter Bahnhof behind it. What belongs in here: docs/DISTRICTS.md.
import { MUSEUM } from './museum.js';
import { SHED, MILL } from './lok.js';
import { create } from './live.js';

const LINES = [
  ['The plane over there hangs on four rods. I have counted them. I always walk on the other side.', { only: ['Kreuzberg'], when: [8, 20] }],
  ['My grandfather got a bar of chocolate from the sky once. He told us every Christmas, and every time the bar was bigger.', { only: ['Kreuzberg'], when: [9, 19] }],
  ['We only wanted to look at the engines for ten minutes. That was at eleven.', { only: ['Kreuzberg'], when: [13, 18] }],
  ['He is four. He knows the difference between a tank engine and a tender engine. He does not know where his shoes are.', { only: ['Kreuzberg'], when: [10, 18] }],
];
const SIGHT = { 'Deutsches Technikmuseum': 'A silver C-47 over the canal, coming in to land since the new building opened.', Lokschuppen: 'The old depot of the Anhalter Bahnhof.', Bockwindmühle: 'One post, one house, all the wind.' };

export default { id: 'technikmuseum', name: 'Technikmuseum', x: -2163, z: 2301, r: 260, skip: [[-2150.35, 2292.86, 1.96, 0], [-2247.14, 2408.39, 9.94, 0], [-2261.72, 2387.56, 1.07, 0], [-2313.6, 2482.31, 1.25, 0]], marks: [MUSEUM, SHED, MILL], create, scenes: [], queued: {}, regulars: [], kiez: {}, sight: SIGHT, lines: LINES, items: [] };
