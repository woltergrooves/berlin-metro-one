// Berlin Life — district Westend, Grunewald and Köpenick. What belongs in here: docs/DISTRICTS.md.
//   stadium.js + bowl.js  Olympiastadion, gate towers, bell tower     koepenick.js  Alte Försterei, town hall, palace     forest.js  Teufelsberg, Grunewaldturm, ICC, path
//   live.js  what you can do · matchday.js + match.js + sound.js  the match · rooms.js  four rooms · stories.js  scenes, people, lines
import { STADIUM_MARKS, STADIUM_SKIP } from './stadium.js';
import { KOEPENICK_MARKS, KOEPENICK_SKIP } from './koepenick.js';
import { FOREST_MARKS, FOREST_SKIP } from './forest.js';
import { ITEMS } from './matchday.js';
import { create } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';

export default { id: 'outer', name: 'Westend, Grunewald and Köpenick', x: -11200, z: 1200, r: 30000, skip: [...STADIUM_SKIP, ...KOEPENICK_SKIP, ...FOREST_SKIP], marks: [...STADIUM_MARKS, ...KOEPENICK_MARKS, ...FOREST_MARKS], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
