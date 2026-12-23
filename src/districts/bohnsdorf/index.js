// Berlin Life — district Altglienicke and Bohnsdorf. What belongs in here: docs/DISTRICTS.md.
//   siedlung.js + data.js  the Gartenstadt Falkenberg, house by house on its slope · town.js  water tower, two churches, village pond, spy tunnel, planets, memorial · fest.js  the party of the
//   estate · wash.js  the wash house · fly.js  planes, the field edge, the kestrel · live.js  everything you can do · stories.js  scenes, people with a name, words ·
//   lib.js  walls from outlines, small sounds
import { FALK_MARKS } from './siedlung.js';
import { TOWN_MARKS } from './town.js';
import { SKIP } from './data.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';
export default { id: 'bohnsdorf', name: 'Altglienicke and Bohnsdorf', x: 9600, z: 12800, r: 2800, skip: [...SKIP], marks: [...FALK_MARKS, ...TOWN_MARKS], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
