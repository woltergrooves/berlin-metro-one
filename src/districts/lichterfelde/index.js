// Berlin Life — district Lankwitz and Lichterfelde.
import { CASTLE_MARKS, CASTLE_SKIP } from './castles.js';
import { CHURCH_MARKS, CHURCH_SKIP } from './churches.js';
import { STATION_MARKS, STATION_SKIP } from './station.js';
export default { id: 'lichterfelde', name: 'Lankwitz and Lichterfelde', x: -5700, z: 10150, r: 2850, skip: [...CASTLE_SKIP, ...CHURCH_SKIP, ...STATION_SKIP], marks: [...CASTLE_MARKS, ...CHURCH_MARKS, ...STATION_MARKS], scenes: [], queued: {}, regulars: [], kiez: {}, sight: {}, lines: [], items: [] };
