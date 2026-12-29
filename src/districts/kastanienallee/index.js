// Berlin Life — district Kastanienallee: the street house by house. How: docs/STREETS.md.
//   data.js, skips.js  outlines from the survey (script) · houses.js  how every house looks · extras.js  what is special about single houses · stories.js  plates, lines, scenes · live.js  reading
import { groups, named, sight } from './marks.js';
import { SKIPS } from './skips.js';
import { create } from './live.js';
import { SCENES, LINES } from './stories.js';
export default { id: 'kastanienallee', name: 'Kastanienallee', x: 24, z: -1946, r: 588, skip: SKIPS, marks: [...groups, ...named], create, scenes: SCENES, queued: {}, regulars: [], kiez: {}, sight, lines: LINES, items: [] };
