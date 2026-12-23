// Berlin Life — district Treptow and Oberschöneweide.
import { EHRENMAL, MEMORIAL_SKIP } from './memorial.js';
import { SPREE_MARKS, SPREE_SKIP } from './spreepark.js';
import { FUNK_MARKS, FUNK_SKIP } from './funkhaus.js';
import { PLACE_MARKS, PLACE_SKIP } from './places.js';
export default { id: 'treptow', name: 'Treptow and Oberschöneweide', x: 5300, z: 4300, r: 2900, skip: [...MEMORIAL_SKIP, ...SPREE_SKIP, ...FUNK_SKIP, ...PLACE_SKIP], marks: [EHRENMAL, ...SPREE_MARKS, ...FUNK_MARKS, ...PLACE_MARKS], scenes: [], queued: {}, regulars: [], kiez: {}, sight: {}, lines: [], items: [] };
