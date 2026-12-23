// Berlin Life — district Grünau and Schmöckwitz. What belongs in here: docs/DISTRICTS.md.
//   course.js  stand, finish tower, dolphins, buoys, board, landing stage · town.js  Riviera and Gesellschaftshaus, church of Schmöckwitz, ferry landings, Strandbad, kiosk, stone of 1916
//   crew.js  boats and rowers · row.js  the single, the eight, the judge · ferry.js  F12 and F21 · rooms.js  boathouse, museum, ballroom · live.js  everything you can do · stories.js · lib.js  tools, sounds
import { COURSE_MARKS, COURSE_SKIP } from './course.js';
import { TOWN_MARKS, TOWN_SKIP } from './town.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';
export default { id: 'gruenau', name: 'Grünau and Schmöckwitz', x: 13800, z: 13900, r: 3480, skip: [...COURSE_SKIP, ...TOWN_SKIP], marks: [...COURSE_MARKS, ...TOWN_MARKS], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
