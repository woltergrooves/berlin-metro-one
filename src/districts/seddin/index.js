// Berlin Life — district Krossinsee and Seddinsee: one of the six quiet ones at the edge of the map (docs/DISTRICTS.md, Quiet districts).
//   places.js  landing, buoys, southern tip · live.js  the raft · stories.js  scenes, people, words
import { MARKS } from './places.js';
import { create, ITEMS } from './live.js';
import { scenes, regulars, lines, kiez, sight } from './stories.js';

export default { id: 'seddin', name: 'Krossinsee and Seddinsee', x: 17500, z: 16500, r: 4250, skip: [], marks: MARKS, create, scenes, queued: {}, regulars, kiez, sight, lines, items: ITEMS };
