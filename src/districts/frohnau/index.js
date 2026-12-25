// Berlin Life — district Frohnau and Heiligensee: one of the six quiet ones at the edge of the map (docs/DISTRICTS.md, Quiet districts).
//   houses.js  the 48 brick houses · places.js  tower, nursery, garden · live.js  trees that grow, collage · stories.js  scenes, people, words
import { MARKS } from './places.js';
import { SKIP } from './houses.js';
import { create, ITEMS } from './live.js';
import { scenes, regulars, lines, kiez, sight } from './stories.js';

export default { id: 'frohnau', name: 'Frohnau and Heiligensee', x: -9800, z: -13000, r: 4250, skip: SKIP, marks: MARKS, create, scenes, queued: {}, regulars, kiez, sight, lines, items: ITEMS };
