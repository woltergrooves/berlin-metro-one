// Berlin Life — district Märkisches Viertel and Rosenthal. What belongs in here: docs/DISTRICTS.md.
//   jammer.js + data.js  the long house · town.js  Fontane-Haus, St. Martin, two village churches, the last stop of the M1 · border.js  what is left of the Wall, boards, PankowPark, the old
//   platform · green.js  adventure playground, pond, hill · roof.js  up with Frau Rabe · rooms.js  the library · live.js  everything you can do · stories.js  scenes, people, words · sounds.js
import { JAMMER, JAMMER_SKIP } from './jammer.js';
import { TOWN_MARKS, TOWN_SKIP } from './town.js';
import { BORDER_MARKS, BORDER_SKIP } from './border.js';
import { GREEN_MARKS } from './green.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';
export default { id: 'maerkisches', name: 'Märkisches Viertel and Rosenthal', x: -3000, z: -8800, r: 2700, skip: [...JAMMER_SKIP, ...TOWN_SKIP, ...BORDER_SKIP], marks: [JAMMER, ...TOWN_MARKS, ...BORDER_MARKS, ...GREEN_MARKS], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
