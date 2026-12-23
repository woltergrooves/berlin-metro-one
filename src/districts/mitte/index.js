// Berlin Life — district Mitte. What belongs in here: docs/DISTRICTS.md.
import { MUSEUMS } from './museums.js';
import { DOM } from './dom.js';
import { LINDEN } from './linden.js';
import { REGIERUNG } from './regierung.js';
import { sight } from './facts.js';
import { create } from './live.js';
import { SCENES, QUEUED } from './scenes.js';
import { PEOPLE, LINES, kiez } from './people.js';
import { SKIPS } from './skips.js';


export default { id: 'mitte', name: 'Mitte', x: -1300, z: 150, r: 2300, skip: SKIPS, marks: [...MUSEUMS, DOM, ...LINDEN, ...REGIERUNG], create, scenes: SCENES, queued: QUEUED, regulars: PEOPLE, kiez, sight, lines: LINES, items: [['fischbroetchen', 'Fish roll from Hamburg', 450, '🐟']] };
