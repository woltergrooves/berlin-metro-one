// Berlin Life — district Mariendorf and Lichtenrade.
import { TRAB_MARKS, TRAB_SKIP } from './trab.js';
import { VILLAGE_MARKS, VILLAGE_SKIP } from './villages.js';
import { WORKS_MARKS, WORKS_SKIP } from './works.js';
import { create, ITEMS } from './live.js';
export default { id: 'mariendorf', name: 'Mariendorf and Lichtenrade', x: -1500, z: 11400, r: 3400, skip: [...TRAB_SKIP, ...VILLAGE_SKIP, ...WORKS_SKIP], marks: [...TRAB_MARKS, ...VILLAGE_MARKS, ...WORKS_MARKS], create, scenes: [], queued: {}, regulars: [], kiez: {}, sight: {}, lines: [], items: ITEMS };
