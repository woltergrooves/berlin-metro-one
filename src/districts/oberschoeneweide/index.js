// Berlin Life — district Oberschöneweide and Köllnische Vorstadt: the Elektropolis on the Spree. What belongs in here: docs/DISTRICTS.md.
//   works.js  Peter-Behrens-Bau, campus of the HTW, Rathenau-Hallen, Reinbeckhallen, Industriesalon, Kranhaus · town.js  Kaisersteg, Kranbahn, Christuskirche, Villa Rathenau, the
//   grave · salon.js + tubes.js  test bench for picture tubes, wall of televisions, stranding machine · tower.js  up the tower · hall.js  the hall that answers · live.js  everything you
//   can do · stories.js  scenes, people with a name, words · skips.js  survey blocks that go · lib.js  walls, windows, brick · snd.js
import { WORKS_MARKS } from './works.js';
import { TOWN_MARKS } from './town.js';
import { SKIP } from './skips.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';

export default { id: 'oberschoeneweide', name: 'Oberschöneweide and Köllnische Vorstadt', x: 7900, z: 6500, r: 2000, skip: SKIP, marks: [...WORKS_MARKS, ...TOWN_MARKS], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
