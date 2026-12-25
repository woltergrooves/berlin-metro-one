// Berlin Life — district Grunewald: one of the six quiet ones at the edge of the map (docs/DISTRICTS.md, Quiet districts).
//   places.js  lodge, column, ferry, posts · live.js  orienteering, ferry, sand slope · engine.js  the machine house · stories.js  scenes, people, words
import { MARKS, SKIP } from './places.js';
import { create, ITEMS } from './live.js';
import { scenes, regulars, lines, kiez, sight } from './stories.js';

export default { id: 'grunewald', name: 'Grunewald', x: -12300, z: 3900, r: 3200, skip: SKIP, marks: MARKS, create, scenes, queued: {}, regulars, kiez, sight, lines, items: ITEMS };
