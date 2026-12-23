// Berlin Life — district Zoo: the garden behind the elephant gate, the aquarium, the towers and Wittenbergplatz. How districts work: docs/DISTRICTS.md.
import { HOUSES, HOUSE_SKIP } from './houses.js';
import { TOWN, TOWN_SKIP } from './town.js';
export default { id: 'zoo', name: 'Zoo and Budapester Straße', x: -4850, z: 1200, r: 850, skip: [...HOUSE_SKIP, ...TOWN_SKIP], marks: [...HOUSES, ...TOWN], scenes: [], queued: {}, regulars: [], kiez: {}, sight: {}, lines: [], items: [] };
