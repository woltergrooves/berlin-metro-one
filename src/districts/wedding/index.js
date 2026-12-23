// Berlin Life — district Wedding, Moabit and Tiergarten. What belongs in here: docs/DISTRICTS.md.
//   flak.js  the flak tower   flaktour.js  the tour inside   climb.js  platforms and Siegessäule   moabit.js + town.js  ten buildings by hand
//   rooms.js  market hall and court   live.js  what you can do   stories.js  scenes, people, lines   lib.js  tools
import { FLAK } from './flak.js';
import { COLUMN } from './climb.js';
import { MOABIT_MARKS, MOABIT_SKIP } from './moabit.js';
import { TOWN_MARKS, TOWN_SKIP } from './town.js';
import { ITEMS } from './rooms.js';
import { create } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';

export default { id: 'wedding', name: 'Wedding, Moabit and Tiergarten', x: -3400, z: -1700, r: 2800, skip: [...MOABIT_SKIP, ...TOWN_SKIP], marks: [FLAK, COLUMN, ...MOABIT_MARKS, ...TOWN_MARKS], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
