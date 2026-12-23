// Berlin Life — district Steglitz and Dahlem. What belongs in here: docs/DISTRICTS.md.
//   glass.js  Großes Tropenhaus with all show houses, Mittelmeerhaus · garden.js  Italian garden, coffee van · town.js  Rathaus Steglitz, Kreisel, Bierpinsel, Titania-Palast, Fichtenberg ·
//   dorf.js  Domäne, Sankt Annen, U-Bahnhof Dahlem-Dorf, Philologische Bibliothek · skips.js  survey blocks they replace · jungle.js + plants.js  inside the Tropenhaus ·
//   brain.js  inside the library · farm.js  animals and market · sounds.js · live.js  everything you can do · stories.js  scenes, people with a name, words
import { SKIPS } from './skips.js';
import { TROPENHAUS, MITTELMEER } from './glass.js';
import { TOWN_MARKS } from './town.js';
import { GARTEN } from './garden.js';
import { DORF_MARKS } from './dorf.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';

export default { id: 'dahlem', name: 'Steglitz and Dahlem', x: -7300, z: 6900, r: 2700, skip: SKIPS, marks: [TROPENHAUS, MITTELMEER, GARTEN, ...TOWN_MARKS, ...DORF_MARKS], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
