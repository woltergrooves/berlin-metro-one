// Berlin Life — district Friedenau and the Insulaner. What belongs in here: docs/DISTRICTS.md.
//   insulaner.js  observatory and planetarium, the real shape of the hill · sky.js  stars, planets and Moon of today · dome.js  the show · refraktor.js  the telescope · bad.js  pool, minigolf, sledge ·
//   town.js  town hall, church, Niedstraße 13 · garten.js  Ceciliengärten, lamps · papier.js  paper shop · live.js  everything you can do · stories.js  scenes, people with a name, words · lib.js  tools
import { HILL_MARKS, HILL_SKIP } from './insulaner.js';
import { BAD_MARKS } from './bad.js';
import { TOWN_MARKS, TOWN_SKIP } from './town.js';
import { COURT_MARKS } from './garten.js';
import { SHOP_MARK } from './papier.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';
export default { id: 'friedenau', name: 'Friedenau and the Insulaner', x: -4300, z: 6300, r: 2000, skip: [...HILL_SKIP, ...TOWN_SKIP], marks: [...HILL_MARKS, ...BAD_MARKS, ...TOWN_MARKS, ...COURT_MARKS, SHOP_MARK], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
