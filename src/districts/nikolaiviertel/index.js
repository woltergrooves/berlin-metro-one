// Berlin Life — district Nikolaiviertel and Fischerinsel: the oldest quarter, inside Mitte. What belongs in here: docs/DISTRICTS.md.
//   church.js  Nikolaikirche · nave.js  inside it · lanes.js  the houses round it, Knoblauchhaus, Ephraim-Palais, Zum Nußbaum, Gerichtslaube, fountain, Saint George · kloster.js  Altes
//   Stadthaus, Parochialkirche, ruin of the Klosterkirche, town wall, Zur letzten Instanz · water.js  Märkisches Museum, old harbour, lock with boats, dig · watch.js  round with the night
//   watchman · rooms.js  dig tent, two inns, carillon · live.js  everything you can do · stories.js  scenes, people, words · skips.js  survey blocks that go · lib.js, sounds.js
import { SKIP } from './skips.js';
import { CHURCH } from './church.js';
import { LANE_MARKS } from './lanes.js';
import { KLOSTER_MARKS } from './kloster.js';
import { WATER_MARKS } from './water.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';

export default { id: 'nikolaiviertel', name: 'Nikolaiviertel and Fischerinsel', x: 150, z: 450, r: 750, skip: SKIP, marks: [CHURCH, ...LANE_MARKS, ...KLOSTER_MARKS, ...WATER_MARKS], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
