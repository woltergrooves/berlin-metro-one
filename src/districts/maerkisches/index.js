// Berlin Life — district Märkisches Viertel and Rosenthal. What belongs in here: docs/DISTRICTS.md.
import { JAMMER, JAMMER_SKIP } from './jammer.js';
import { TOWN_MARKS, TOWN_SKIP } from './town.js';
import { BORDER_MARKS } from './border.js';
import { GREEN_MARKS } from './green.js';
import { create, ITEMS } from './live.js';
export default { id: 'maerkisches', name: 'Märkisches Viertel and Rosenthal', x: -3000, z: -8800, r: 2700, skip: [...JAMMER_SKIP, ...TOWN_SKIP], marks: [JAMMER, ...TOWN_MARKS, ...BORDER_MARKS, ...GREEN_MARKS], create, scenes: [], queued: {}, regulars: [], kiez: {}, sight: {}, lines: [], items: ITEMS };
