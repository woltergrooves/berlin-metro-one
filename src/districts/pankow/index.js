// Berlin Life — district Pankow and Weißensee. What belongs in here: docs/DISTRICTS.md.
//   schloss.js  Schloss Schönhausen and a flat of the guest house · town.js  town hall, parish church, park gate, Brotfabrik, Delphi, Bethanien tower, water tower, cemetery gate
//   see.js  everything round the Weißer See · boat.js  rowing · film.js  the silent film evening · live.js  what you can do · stories.js  scenes, people with a name, words · lib.js  tools
import { SCHLOSS, SCHLOSS_SKIP } from './schloss.js';
import { TOWN_MARKS, TOWN_SKIP } from './town.js';
import { SEE_MARKS, SEE_SKIP } from './see.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';
export default { id: 'pankow', name: 'Pankow and Weißensee', x: 1700, z: -5000, r: 2900, skip: [...SCHLOSS_SKIP, ...TOWN_SKIP, ...SEE_SKIP], marks: [SCHLOSS, ...TOWN_MARKS, ...SEE_MARKS], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
