// Berlin Life — district Staaken and Heerstraße. What belongs in here: docs/DISTRICTS.md.
//   fort.js  Fort Hahneberg from outside, its ditch and ramparts · tour.js  its casemates · garten.js  garden city: gables, church, arcade, cupboard at the fence · dorf.js  village church, milestone, marks of
//   the border, film box · hill.js  Hahneberg: glider, kites, observatory · nord.js  kitchen on Obstallee, balcony on the seventeenth floor · live.js  everything you can do · stories.js  scenes, people with a
//   name, words · lib.js  walls, brick, turf · sounds.js
import { FORT_MARKS, FORT_SKIP } from './fort.js';
import { GARTEN_MARKS, GARTEN_SKIP } from './garten.js';
import { DORF_MARKS, DORF_SKIP } from './dorf.js';
import { HILL_MARKS, HILL_SKIP } from './hill.js';
import { NORD_MARKS } from './nord.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';

// The middle lies a little further north-west than in the plan (-16500, -300): so the garden city, 2.8 km from there, is inside the same radius.
export default { id: 'staaken', name: 'Staaken and Heerstraße', x: -17000, z: -900, r: 2600, skip: [...FORT_SKIP, ...GARTEN_SKIP, ...DORF_SKIP, ...HILL_SKIP], marks: [...FORT_MARKS, ...GARTEN_MARKS, ...DORF_MARKS, ...HILL_MARKS, ...NORD_MARKS], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
