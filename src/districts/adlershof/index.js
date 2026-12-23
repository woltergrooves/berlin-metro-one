// Berlin Life — district Adlershof and Johannisthal. What belongs in here: docs/DISTRICTS.md.
import { AERO_MARKS, AERO_SKIP } from './aero.js';
import { CAMPUS_MARKS, CAMPUS_SKIP } from './campus.js';
import { TOWN_MARKS, TOWN_SKIP } from './town.js';
import { FIELD_MARKS } from './field.js';
export default { id: 'adlershof', name: 'Adlershof and Johannisthal', x: 8000, z: 9800, r: 3200, skip: [...AERO_SKIP, ...CAMPUS_SKIP, ...TOWN_SKIP], marks: [...AERO_MARKS, ...CAMPUS_MARKS, ...TOWN_MARKS, ...FIELD_MARKS], scenes: [], queued: {}, regulars: [], kiez: {}, sight: {}, lines: [], items: [] };
