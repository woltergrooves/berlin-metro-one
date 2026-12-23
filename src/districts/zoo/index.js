// Berlin Life — district Zoo: the garden behind the elephant gate, the aquarium, the towers and Wittenbergplatz. How districts work: docs/DISTRICTS.md.
import { HOUSES, HOUSE_SKIP } from './houses.js';
import { TOWN, TOWN_SKIP } from './town.js';
import { GARTEN_MARK } from './garden.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';
export default { id: 'zoo', name: 'Zoo and Budapester Straße', x: -4850, z: 1200, r: 850, skip: [...HOUSE_SKIP, ...TOWN_SKIP], marks: [GARTEN_MARK, ...HOUSES, ...TOWN], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
