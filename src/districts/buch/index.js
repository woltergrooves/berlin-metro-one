// Berlin Life — district Buch, Karow and Blankenburg. What belongs in here: docs/DISTRICTS.md.
//   houses.js  the hospital town of red brick with its garden courts · schloss.js  palace church, park, Panke · villages.js  churches of Karow and Blankenburg, bookcase, garden gate · campus.js  Timoféeff-Ressovsky-Haus
//   teiche.js  Karower Teiche: hide, birds, cattle, the count · ward.js  Station 2 and the book trolley · round.js  out into the garden with the old plan · patients.js  who they are and what they read · lab.js  the strawberry
//   live.js  everything you can do · stories.js  scenes, people with a name, words · lib.js  tools. The centre lies 500 m east of the one in the brief, so that the hospitals are well inside.
import { HOUSE_MARKS, HOUSE_SKIP } from './houses.js';
import { SCHLOSS_MARKS } from './schloss.js';
import { VILLAGE_MARKS, VILLAGE_SKIP } from './villages.js';
import { CAMPUS_MARKS, CAMPUS_SKIP } from './campus.js';
import { POND_MARKS } from './teiche.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';
export default { id: 'buch', name: 'Buch, Karow and Blankenburg', x: 5000, z: -11000, r: 3500, skip: [...HOUSE_SKIP, [6395.1, -12780.9, 0.3, 0], ...VILLAGE_SKIP, ...CAMPUS_SKIP], marks: [...HOUSE_MARKS, ...SCHLOSS_MARKS, ...VILLAGE_MARKS, ...CAMPUS_MARKS, ...POND_MARKS], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
