// Berlin Life — district Treptow and Oberschöneweide. What belongs in here: docs/DISTRICTS.md.
//   memorial.js  Soviet War Memorial · spreepark.js  big wheel, Werkhalle, teacups, dome, Eierhäuschen · funkhaus.js  Block A and B · places.js  observatory,
//   Abteibrücke, town hall, Badeschiff, Treptowers · studio.js + sounds.js  the radio play · stars.js  the telescope and the real sky · tour.js  over the building site ·
//   live.js  everything you can do · stories.js  scenes, people with a name, words
import { EHRENMAL, MEMORIAL_SKIP } from './memorial.js';
import { SPREE_MARKS, SPREE_SKIP } from './spreepark.js';
import { FUNK_MARKS, FUNK_SKIP } from './funkhaus.js';
import { PLACE_MARKS, PLACE_SKIP } from './places.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';

export default { id: 'treptow', name: 'Treptow and Oberschöneweide', x: 5300, z: 4300, r: 2900, skip: [...MEMORIAL_SKIP, ...SPREE_SKIP, ...FUNK_SKIP, ...PLACE_SKIP], marks: [EHRENMAL, ...SPREE_MARKS, ...FUNK_MARKS, ...PLACE_MARKS], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
