// Berlin Life — district Westend and Charlottenburg-Nord. What belongs in here: docs/DISTRICTS.md.
//   rundfunk.js  Haus des Rundfunks, Halle 19 · towers.js  three water towers · houses.js  Corbusierhaus, Georg-Kolbe-Museum, Maria Regina Martyrum · park.js  cascades, open-air stage, Branitzer Platz ·
//   atrium.js  court, paternoster, radio play · hall.js  the orchestra · live.js  everything you can do · stories.js  scenes, people with a name, words · lib.js  outlines, walls, water, sounds
import { HDR, H19, RF_SKIP } from './rundfunk.js';
import { WEST, OST, JUNG, TOWER_SKIP } from './towers.js';
import { CORB, KOLBE, REGINA, HOUSE_SKIP } from './houses.js';
import { GROSS, KLEIN, BUEHNE, PLATZ } from './park.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';

export default { id: 'westend', name: 'Westend and Charlottenburg-Nord', x: -9150, z: -650, r: 2650, skip: [...RF_SKIP, ...TOWER_SKIP, ...HOUSE_SKIP], marks: [HDR, H19, WEST, OST, JUNG, CORB, KOLBE, REGINA, GROSS, KLEIN, BUEHNE, PLATZ], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
