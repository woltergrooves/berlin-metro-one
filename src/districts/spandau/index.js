// Berlin Life — district Spandau. What belongs in here: docs/DISTRICTS.md.
//   zitadelle.js  walls, bastions, gatehouse, Juliusturm, courtyard · town.js  Rathaus, St. Nikolai, Joachim II, Gotisches Haus, St. Marien · siemens.js  clock tower, Wernerwerk,
//   Schaltwerk, the disused Siemensbahn with two stations · turm.js  climbing the tower · bats.js  bat cellar and show room · live.js  everything you can do · stories.js  scenes,
//   people with a name, words · lib.js  walls with real openings, brick · sounds.js
import { ZIT_MARKS, ZIT_SKIP } from './zitadelle.js';
import { TOWN_MARKS, TOWN_SKIP } from './town.js';
import { SIEMENS_MARKS, SIEMENS_SKIP } from './siemens.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';

export default { id: 'spandau', name: 'Spandau', x: -12300, z: -2200, r: 3300, skip: [...ZIT_SKIP, ...TOWN_SKIP, ...SIEMENS_SKIP], marks: [...ZIT_MARKS, ...TOWN_MARKS, ...SIEMENS_MARKS], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
