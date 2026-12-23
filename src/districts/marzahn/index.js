// Berlin Life — district Marzahn-Hellersdorf. What belongs in here: docs/DISTRICTS.md.
import { SEILBAHN_MARKS, SEILBAHN_SKIP } from './seilbahn.js';
import { KIENBERG_MARKS, KIENBERG_SKIP } from './kienberg.js';

export default { id: 'marzahn', name: 'Marzahn-Hellersdorf', x: 11700, z: -1300, r: 3200, skip: [...SEILBAHN_SKIP, ...KIENBERG_SKIP], marks: [...SEILBAHN_MARKS, ...KIENBERG_MARKS], scenes: [], queued: {}, regulars: [], kiez: {}, sight: {}, lines: [], items: [] };
