// Berlin Life — district Falkenberg and Wartenberg: one of the six quiet ones at the edge of the map (docs/DISTRICTS.md, Quiet districts).
//   places.js  church, orchard, fields · live.js  a job for every season, cattle, sluice, birds · stories.js  scenes, people, words
import { MARKS } from './places.js';
import { create, ITEMS } from './live.js';
import { scenes, regulars, lines, kiez, sight } from './stories.js';

export default { id: 'falkenberg', name: 'Falkenberg and Wartenberg', x: 9600, z: -6300, r: 2900, skip: [], marks: MARKS, create, scenes, queued: {}, regulars, kiez, sight, lines, items: ITEMS };
