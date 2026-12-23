// Berlin Life — district Wedding, Moabit and Tiergarten.
import { FLAK } from './flak.js';
import { COLUMN } from './climb.js';
import { MOABIT_MARKS, MOABIT_SKIP } from './moabit.js';
import { TOWN_MARKS, TOWN_SKIP } from './town.js';
import { create } from './live.js';
export default { id: 'wedding', name: 'Wedding, Moabit and Tiergarten', x: -3400, z: -1700, r: 2800, skip: [...MOABIT_SKIP, ...TOWN_SKIP], marks: [FLAK, COLUMN, ...MOABIT_MARKS, ...TOWN_MARKS], create, scenes: [], queued: {}, regulars: [], kiez: {}, sight: {}, lines: [], items: [] };
