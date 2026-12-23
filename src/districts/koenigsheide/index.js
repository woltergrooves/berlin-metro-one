// Berlin Life — district Karlshorst and Biesdorf. What belongs in here: docs/DISTRICTS.md.
//   karlshorst.js  museum, theatre, church, colony stone · heide.js  FEZ, fountain, stage, water tower, model park · bahn.js  park railway: line, timetable, train · halt.js  its stations ·
//   dienst.js  on duty with it · renn.js  grandstand, track, stable, the lap in the morning · see.js  Baggersee, birds, swimming · rooms.js  hall of the museum, church with its organ ·
//   live.js  everything you can do · stories.js  scenes, people with a name, words · lib.js  walls and lines · sounds.js
import { KARL_MARKS, KARL_SKIP } from './karlshorst.js';
import { HEIDE_MARKS, HEIDE_SKIP } from './heide.js';
import { HALT_MARKS, HALT_SKIP } from './halt.js';
import { RENN_MARKS, RENN_SKIP } from './renn.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';

// The radius is a little over the 2.5 km of the plan: the FEZ and the southern loop of the park railway lie 2.8 km from the middle.
export default { id: 'koenigsheide', name: 'Karlshorst and Biesdorf', x: 9500, z: 3900, r: 3000, skip: [...KARL_SKIP, ...HEIDE_SKIP, ...HALT_SKIP, ...RENN_SKIP], marks: [...KARL_MARKS, ...HEIDE_MARKS, ...HALT_MARKS, ...RENN_MARKS], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
