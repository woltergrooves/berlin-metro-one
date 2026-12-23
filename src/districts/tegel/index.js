// Berlin Life — district Tegel and Reinickendorf.
import { TXL_MARKS, TXL_SKIP } from './txl.js';
import { BORSIG_MARKS, BORSIG_SKIP } from './borsig.js';
import { NORTH_MARKS, NORTH_SKIP } from './north.js';
export default { id: 'tegel', name: 'Tegel and Reinickendorf', x: -7700, z: -6100, r: 3500, skip: [...TXL_SKIP, ...BORSIG_SKIP, ...NORTH_SKIP], marks: [...TXL_MARKS, ...BORSIG_MARKS, ...NORTH_MARKS], scenes: [], queued: {}, regulars: [], kiez: {}, sight: {}, lines: [], items: [] };
