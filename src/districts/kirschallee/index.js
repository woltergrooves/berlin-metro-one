// Berlin Life — district Kirschblütenallee and Schönow: one of the six quiet ones at the edge of the map (docs/DISTRICTS.md, Quiet districts).
//   places.js  the rows of trees, stall · live.js  picnic, petals, wishes · stories.js  scenes, people, words
import { MARKS } from './places.js';
import { create, ITEMS } from './live.js';
import { scenes, regulars, lines, kiez, sight } from './stories.js';

export default { id: 'kirschallee', name: 'Kirschblütenallee and Schönow', x: -9000, z: 12000, r: 2800, skip: [], marks: MARKS, create, scenes, queued: {}, regulars, kiez, sight, lines, items: ITEMS };
