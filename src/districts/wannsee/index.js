// Berlin Life — district Wannsee and Glienicke. What belongs in here: docs/DISTRICTS.md.
//   lido.js  the Strandbad · day.js  a day there · island.js  Pfaueninsel, peacocks, ferry · houses.js  Haus der Wannsee-Konferenz, lion, Liebermann villa and garden, Nikolskoe
//   glien.js  Glienicke and the bridge, with their own ground · rooms.js  studio, bamboo room, winter store · live.js  what you can do · stories.js  scenes and people · data.js, lib.js  numbers, tools
// The centre lies a little west of the one in the brief, so that both the Strandbad and the bridge are well inside.
import { LIDO, EINGANG, LIDO_SKIP } from './lido.js';
import { PALACE, KAVALIER, TEMPEL, FOUNTAIN, VOLIERE, ISLAND_SKIP } from './island.js';
import { HAUS, LOEWE, VILLA, GARDEN, KIRCHE, BLOCKHAUS, HOUSE_SKIP } from './houses.js';
import { BRIDGE, LAND, PARK, PALAIS, CASINO, NEUGIERDE, POTSDAM } from './glien.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, kiez, sight, lines } from './stories.js';
export default { id: 'wannsee', name: 'Wannsee and Glienicke', x: -18800, z: 10050, r: 3700, skip: [...LIDO_SKIP, ...ISLAND_SKIP, ...HOUSE_SKIP], marks: [LIDO, EINGANG, PALACE, KAVALIER, TEMPEL, FOUNTAIN, VOLIERE, HAUS, LOEWE, VILLA, GARDEN, KIRCHE, BLOCKHAUS, LAND, PARK, BRIDGE, PALAIS, CASINO, NEUGIERDE, POTSDAM], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
