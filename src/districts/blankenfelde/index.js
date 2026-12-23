// Berlin Life — district Blankenfelde and Französisch Buchholz, the quiet north of Pankow. What belongs in here: docs/DISTRICTS.md.
//   bed.js + plants.js  a season's work in Bed 6 of the school garden · garden.js  gate, beds, geological wall, world field, deer, cranes · glass.js  inside the glasshouse · houses.js  the glasshouse and two village churches
//   hill.js  up the Arkenberge · gut.js  the Stadtgut · live.js  everything you can do · stories.js  scenes, people with a name, words · lib.js  tools. The centre lies a little further north than in the brief, because of the hill.
import { HOUSE_MARKS, HOUSE_SKIP } from './houses.js';
import { GARDEN_MARKS } from './garden.js';
import { HILL_MARKS } from './hill.js';
import { GUT_MARKS } from './gut.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';
export default { id: 'blankenfelde', name: 'Blankenfelde and Französisch Buchholz', x: -200, z: -10900, r: 2750, skip: HOUSE_SKIP, marks: [...HOUSE_MARKS, ...GARDEN_MARKS, ...HILL_MARKS, ...GUT_MARKS], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
