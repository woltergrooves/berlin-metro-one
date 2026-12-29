// Berlin Life — district Kottbusser Damm: the street house by house. How: docs/STREETS.md.
//   data.js, skips.js  outlines from the survey (script) · houses.js  how every house looks · extras.js  what is special about single houses · stories.js  plates, lines, scenes · live.js  reading
import { extra, groups, named, sight } from './marks.js';
import { SKIPS } from './skips.js';
import { create } from './live.js';
import { SCENES, LINES } from './stories.js';
// the front block of the department store lies outside the piece build.py looks at
const STORE = [[1023.655, 3521.015, 0, 0], [1054.665, 3539.43, 0, 0], [956.378, 3599.42, 0, 0], [955.015, 3607.793, 0, 0], [970.63, 3632.345, 0, 0], [948.43, 3614.93, 0, 0]];
export default { id: 'kottbusserdamm', name: 'Kottbusser Damm', x: 930, z: 3102, r: 578, skip: [...SKIPS, ...STORE], marks: [...groups, ...extra, ...named], create, scenes: SCENES, queued: {}, regulars: [], kiez: {}, sight, lines: LINES, items: [] };
