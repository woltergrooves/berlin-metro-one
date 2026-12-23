// Berlin Life — district Britz, Gropiusstadt and Rudow. What belongs in here: docs/DISTRICTS.md.
//   taut.js + data.js  the horseshoe, the coloured rows, the Rote Front · towers.js  Ideal-Hochhaus, Gropiushaus, Gropius Passagen · village.js  Schloss Britz and its farm, two village
//   churches, the mill · garten.js  Kalenderplatz, flower beds, railway line · bahn.js  the park railway · flat.js + layers.js  the flat of 1926: scrape, mix, paint · roof.js  up the Ideal ·
//   rooms.js  Infostation, inside the mill · live.js  everything you can do · stories.js  scenes, people with a name, words · lib.js  walls from real outlines · sounds.js
import { TAUT_MARKS, TAUT_SKIP } from './taut.js';
import { TOWER_MARKS, TOWER_SKIP } from './towers.js';
import { VILLAGE_MARKS, VILLAGE_SKIP } from './village.js';
import { GARTEN_MARKS } from './garten.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';
export default { id: 'britz', name: 'Britz, Gropiusstadt and Rudow', x: 3200, z: 9500, r: 3300, skip: [...TAUT_SKIP, ...TOWER_SKIP, ...VILLAGE_SKIP], marks: [...TAUT_MARKS, ...TOWER_MARKS, ...VILLAGE_MARKS, ...GARTEN_MARKS], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
