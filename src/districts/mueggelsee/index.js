// Berlin Life — district Friedrichshagen and Müggelsee. What belongs in here: docs/DISTRICTS.md.
//   turm.js  Müggelturm, Baude, the climb · town.js  Christophoruskirche, brewery, the two houses of the Spreetunnel · werk.js  old waterworks and its machine hall · see.js  Strandbad,
//   Seebad, landing stages, ship and sails · ship.js  the crossing · tunnel.js  under the Spree · live.js  everything you can do · stories.js  scenes, people, words · lib.js  tools, sounds
import { TURM, TURM_SKIP } from './turm.js';
import { TOWN_MARKS, TOWN_SKIP } from './town.js';
import { WERK, WERK_SKIP } from './werk.js';
import { SEE_MARKS, SEE_SKIP } from './see.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';

export default { id: 'mueggelsee', name: 'Friedrichshagen and Müggelsee', x: 14500, z: 8800, r: 3300, skip: [...TURM_SKIP, ...TOWN_SKIP, ...WERK_SKIP, ...SEE_SKIP], marks: [TURM, ...TOWN_MARKS, WERK, ...SEE_MARKS], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
