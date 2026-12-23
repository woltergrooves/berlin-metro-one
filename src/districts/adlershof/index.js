// Berlin Life — district Adlershof and Johannisthal. What belongs in here: docs/DISTRICTS.md.
//   aero.js  wind tunnel, spin tower, engine test bed · campus.js  spherical laboratories, Schrödinger-Zentrum, photonics centre, BESSY II · town.js  town hall of Johannisthal, studio lot ·
//   field.js  the old airfield with its walks and sheep · studio.js + shows.js  an afternoon as an extra: two rooms, the parts, the referee · tunnel.js  inside the wind tunnel ·
//   play.js  spinners from the tower, a glider on the airfield · live.js  everything you can do · people.js  scenes, people with a name, words · lib.js  walls, tubes, boards, sounds
import { AERO_MARKS, AERO_SKIP } from './aero.js';
import { CAMPUS_MARKS, CAMPUS_SKIP } from './campus.js';
import { TOWN_MARKS, TOWN_SKIP } from './town.js';
import { FIELD_MARKS } from './field.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './people.js';
export default { id: 'adlershof', name: 'Adlershof and Johannisthal', x: 8000, z: 9800, r: 3200, skip: [...AERO_SKIP, ...CAMPUS_SKIP, ...TOWN_SKIP], marks: [...AERO_MARKS, ...CAMPUS_MARKS, ...TOWN_MARKS, ...FIELD_MARKS], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
