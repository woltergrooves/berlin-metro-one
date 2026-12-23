// Berlin Life — district Pankow and Weißensee.
import { SCHLOSS, SCHLOSS_SKIP } from './schloss.js';
import { TOWN_MARKS, TOWN_SKIP } from './town.js';
export default { id: 'pankow', name: 'Pankow and Weißensee', x: 1700, z: -5000, r: 2900, skip: [...SCHLOSS_SKIP, ...TOWN_SKIP], marks: [SCHLOSS, ...TOWN_MARKS], scenes: [], queued: {}, regulars: [], kiez: {}, sight: {}, lines: [], items: [] };
