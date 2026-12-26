// Berlin Life — district Hansaviertel: the city of tomorrow, as it was in 1957 (docs/DISTRICTS.md).
//   houses.js  the houses of the Interbau · live.js  what you can do · stories.js  scenes, people, words
import { marks, skip } from './houses.js';
import { create } from './live.js';
import { scenes, regulars, lines, kiez, sight } from './stories.js';

export default { id: 'hansaviertel', name: 'Hansaviertel', x: -4450, z: 160, r: 620, skip, marks, create, scenes, queued: {}, regulars, kiez, sight, lines, items: [] };
