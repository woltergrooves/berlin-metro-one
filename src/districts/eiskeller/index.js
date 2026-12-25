// Berlin Life — district Eiskeller and Spandauer Forst: one of the six quiet ones at the edge of the map (docs/DISTRICTS.md, Quiet districts).
//   places.js  mound, ice yard, fence · live.js  ice, toads, fireflies, cranes, the cellar · stories.js  scenes, people, words
import { MARKS } from './places.js';
import { create, ITEMS } from './live.js';
import { scenes, regulars, lines, kiez, sight } from './stories.js';

export default { id: 'eiskeller', name: 'Eiskeller and Spandauer Forst', x: -17300, z: -8000, r: 2300, skip: [], marks: MARKS, create, scenes, queued: {}, regulars, kiez, sight, lines, items: ITEMS };
