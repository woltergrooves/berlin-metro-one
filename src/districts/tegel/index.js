// Berlin Life — district Tegel and Reinickendorf. What belongs in here: docs/DISTRICTS.md.
//   txl.js  the closed airport: terminal A, hall, tower · field.js  runway and Follow-me car · borsig.js  Borsigturm and works gate · north.js  Sechserbrücke, promenade, church, Schloss Tegel, Weiße Stadt, town hall
//   flight.js + hall.js  the last flight of Tegel · live.js  everything else you can do · stories.js  scenes, people with a name, words
import { TXL_MARKS, TXL_SKIP } from './txl.js';
import { RUNWAY } from './field.js';
import { BORSIG_MARKS, BORSIG_SKIP } from './borsig.js';
import { NORTH_MARKS, NORTH_SKIP } from './north.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';
export default { id: 'tegel', name: 'Tegel and Reinickendorf', x: -7700, z: -6100, r: 4050, skip: [...TXL_SKIP, ...BORSIG_SKIP, ...NORTH_SKIP], marks: [...TXL_MARKS, RUNWAY, ...BORSIG_MARKS, ...NORTH_MARKS], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
