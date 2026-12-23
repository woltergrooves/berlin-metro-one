// Berlin Life — district Mahlsdorf and Kaulsdorf. What belongs in here: docs/DISTRICTS.md.
//   haus.js  the manor house and its park · museum.js  the Gründerzeitmuseum from the inside, the tour · mulack.js  the pub in its cellar · musik.js  tunes, music machines, all sounds ·
//   kirchen.js  the two village churches · bahnhof.js  the station, the end of the tram 62, the pond · siedlung.js  garden, mowing, party, the caravan of books · see.js  the lakes ·
//   live.js  everything you can do · stories.js  scenes, people with a name, words · lib.js  walls, roofs, fieldstones, boards
import { HAUS_MARKS, HAUS_SKIP } from './haus.js';
import { KIRCHEN_MARKS, KIRCHEN_SKIP } from './kirchen.js';
import { BHF_MARKS } from './bahnhof.js';
import { SIED_MARKS } from './siedlung.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';

// The radius is larger than the 2.7 km of the plan: Kaulsdorf with its church and its lakes lies in the west, up to 3.2 km from the middle.
export default { id: 'mahlsdorf', name: 'Mahlsdorf and Kaulsdorf', x: 14700, z: 2500, r: 3300, skip: [...HAUS_SKIP, ...KIRCHEN_SKIP], marks: [...HAUS_MARKS, ...KIRCHEN_MARKS, ...BHF_MARKS, ...SIED_MARKS], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
