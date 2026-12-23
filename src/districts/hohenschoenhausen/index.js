// Berlin Life — district Hohenschönhausen and Malchow. What belongs in here: docs/DISTRICTS.md.
//   see.js  the Orankesee: beach, slide, hut, ice · dip.js  into the water in winter, the hut from inside · mies.js  Landhaus Lemke · town.js  water tower, Schloss, Taborkirche, Linden-Center, terminus,
//   Sportforum · skate.js  the oval · malchow.js  church ruin, bells, storks, farm shop · live.js  what you can do · stories.js  scenes, people with a name, words · lib.js  tools
// The centre lies a little south-west of the one in the brief, so that both the Sportforum and Malchow are well inside.
import { SEE_MARKS, SEE_SKIP } from './see.js';
import { MIES_MARKS, MIES_SKIP } from './mies.js';
import { TOWN_MARKS, TOWN_SKIP } from './town.js';
import { VILLAGE_MARKS, VILLAGE_SKIP } from './malchow.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';
export default { id: 'hohenschoenhausen', name: 'Hohenschönhausen and Malchow', x: 6450, z: -4550, r: 2900, skip: [...SEE_SKIP, ...MIES_SKIP, ...TOWN_SKIP, ...VILLAGE_SKIP], marks: [...SEE_MARKS, ...MIES_MARKS, ...TOWN_MARKS, ...VILLAGE_MARKS], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
