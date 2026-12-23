// Berlin Life — district Britz, Gropiusstadt and Rudow.
import { TAUT_MARKS, TAUT_SKIP } from './taut.js';
import { TOWER_MARKS, TOWER_SKIP } from './towers.js';
import { VILLAGE_MARKS, VILLAGE_SKIP } from './village.js';
import { GARTEN_MARKS } from './garten.js';
import { create, ITEMS } from './live.js';
export default { id: 'britz', name: 'Britz, Gropiusstadt and Rudow', x: 3200, z: 9500, r: 3300, skip: [...TAUT_SKIP, ...TOWER_SKIP, ...VILLAGE_SKIP], marks: [...TAUT_MARKS, ...TOWER_MARKS, ...VILLAGE_MARKS, ...GARTEN_MARKS], create, scenes: [], queued: {}, regulars: [], kiez: {}, sight: {}, lines: [], items: ITEMS };
