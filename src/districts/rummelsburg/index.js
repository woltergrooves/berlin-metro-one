// Berlin Life — district Rummelsburg: Victoriastadt, the school with the eye, the power station and the first slab houses (docs/DISTRICTS.md).
//   shapes.js  real outlines · places.js  what stands there · live.js  what you can do · stories.js  scenes, people, words
import { marks, skip } from './places.js';
import { create } from './live.js';
import { scenes, regulars, lines, kiez, sight } from './stories.js';

export default { id: 'rummelsburg', name: 'Rummelsburg', x: 6150, z: 2700, r: 1850, skip, marks, create, scenes, queued: {}, regulars, kiez, sight, lines, items: [] };
