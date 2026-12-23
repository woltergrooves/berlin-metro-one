// Berlin Life — district Falkenhagener Feld and Spektefeld. What belongs in here: docs/DISTRICTS.md. The centre lies 400 m further north-east than the lake asks for, so that the Johannesstift is awake as well.
//   park.js  the Spektesee, stage, climbing tower, labyrinth, trailer · fest.js  the long Saturday · spiel.js  tournament of the staircases · tun.js  tug, climb, labyrinth, angler · bahn.js  goods train · zoo.js  goats
//   kirchen.js  St. Markus, Jeremia · stift.js, stiftdata.js  Stiftskirche, Advent market · feld.js  library, swap shelf · rooms.js  library and Stiftskirche inside · live.js  everything you can do · stories.js · lib.js · data.js
import { KIRCHEN, KIRCHEN_SKIP } from './kirchen.js';
import { STIFT_MARKS, STIFT_SKIP } from './stift.js';
import { PARK } from './park.js';
import { PITCH_MARK } from './spiel.js';
import { BAHN_MARK } from './bahn.js';
import { ZOO_MARK } from './zoo.js';
import { FELD } from './feld.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';

export default { id: 'falkenhagen', name: 'Falkenhagener Feld and Spektefeld', x: -16100, z: -4500, r: 2400, skip: [...KIRCHEN_SKIP, ...STIFT_SKIP], marks: [...PARK, PITCH_MARK, ...KIRCHEN, ...FELD, BAHN_MARK, ZOO_MARK, ...STIFT_MARKS], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
