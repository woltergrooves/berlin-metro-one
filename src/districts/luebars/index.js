// Berlin Life — district Frohnau, Hermsdorf and Lübars. What belongs in here: docs/DISTRICTS.md.
//   village.js  Alt-Lübars: church, inn, farmhouses, fire station, kiosk, stable · fliess.js  the valley: walkway, riding path, reeds, mist, cranes, buffalo · horse.js  the horses · ride.js  out on Kartoffel ·
//   frohnau.js  Casinoturm, Johanneskirche, Hermsdorf · buddha.js  the Buddhist House · rooms.js  stable, church, quiet room · live.js  everything you can do · stories.js  scenes, people, words · sounds.js
import { VILLAGE_MARKS, VILLAGE_SKIP } from './village.js';
import { FROHNAU_MARKS, FROHNAU_SKIP } from './frohnau.js';
import { BUDDHA_MARKS, BUDDHA_SKIP } from './buddha.js';
import { FLIESS_MARKS } from './fliess.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';
export default { id: 'luebars', name: 'Frohnau, Hermsdorf and Lübars', x: -5600, z: -12100, r: 3300, skip: [...VILLAGE_SKIP, ...FROHNAU_SKIP, ...BUDDHA_SKIP], marks: [...VILLAGE_MARKS, ...FROHNAU_MARKS, ...BUDDHA_MARKS, ...FLIESS_MARKS], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
