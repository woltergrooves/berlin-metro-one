// Berlin Life — district Buch, Karow and Blankenburg. What belongs in here: docs/DISTRICTS.md.
import { HOUSE_MARKS, HOUSE_SKIP } from './houses.js';
import { SCHLOSS_MARKS } from './schloss.js';
import { VILLAGE_MARKS, VILLAGE_SKIP } from './villages.js';
import { CAMPUS_MARKS, CAMPUS_SKIP } from './campus.js';
import { POND_MARKS } from './teiche.js';
import { create, ITEMS } from './live.js';
export default { id: 'buch', name: 'Buch, Karow and Blankenburg', x: 5000, z: -11000, r: 3500, skip: [...HOUSE_SKIP, [6395.1, -12780.9, 0.3, 0], ...VILLAGE_SKIP, ...CAMPUS_SKIP], marks: [...HOUSE_MARKS, ...SCHLOSS_MARKS, ...VILLAGE_MARKS, ...CAMPUS_MARKS, ...POND_MARKS], create, scenes: [], queued: {}, regulars: [], kiez: {}, sight: {}, lines: [], items: ITEMS };
