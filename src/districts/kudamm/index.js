// Berlin Life — district Kurfürstendamm: the street house by house. How: docs/STREETS.md.
//   data.js, skips.js  outlines from the survey (script) · houses.js  how every house looks · extras.js  what is special about single houses · stories.js  plates, lines, scenes · live.js  reading
// The last skip: nos. 195 and 196, a shapeless block in the survey, stands in extras.js (k50).
import { groups, named, sight } from './marks.js';
import { SKIPS } from './skips.js';
import { create } from './live.js';
import { SCENES, LINES } from './stories.js';
export default { id: 'kudamm', name: 'Kurfürstendamm', x: -6780, z: 1950, r: 2050, skip: [...SKIPS, [-6138, 1965.01, 0, 0]], marks: [...groups, ...named], create, scenes: SCENES, queued: {}, regulars: [], kiez: {}, sight, lines: LINES, items: [] };
