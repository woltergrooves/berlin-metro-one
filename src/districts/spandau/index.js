// Berlin Life — district Spandau.
import { ZIT_MARKS, ZIT_SKIP } from './zitadelle.js';
import { TOWN_MARKS, TOWN_SKIP } from './town.js';
import { SIEMENS_MARKS, SIEMENS_SKIP } from './siemens.js';
import { create, ITEMS } from './live.js';

export default { id: 'spandau', name: 'Spandau', x: -12300, z: -2200, r: 3300, skip: [...ZIT_SKIP, ...TOWN_SKIP, ...SIEMENS_SKIP], marks: [...ZIT_MARKS, ...TOWN_MARKS, ...SIEMENS_MARKS], create, scenes: [], queued: {}, regulars: [], kiez: {}, sight: {}, lines: [], items: ITEMS };
