// Berlin Life — district Kladow and Gatow. What belongs in here: docs/DISTRICTS.md.
//   ufer.js  landing stage, ship, beer garden, paddock, stand · old.js  the two village churches, the mill, the water tower · guts.js  Gutshaus Neukladow and its terrace
//   field.js  the airfield: tower, hangar 3, aircraft · sail.js  the crossing with the F10 · rooms.js  mill, hangar, round salon · live.js  what you can do · stories.js  scenes and people
//   data.js, lib.js  numbers, tools
// The centre lies further south-east than in the brief, so that the crossing of the F10 stays inside the circle until it meets the waters of the district Wannsee.
import { KLADOW, GATOW, MILL, BERG, OLD_SKIP } from './old.js';
import { GUTSHAUS, TERRASSE, GUTS_SKIP } from './guts.js';
import { TOWER, HANGAR, VORFELD, FIELD_SKIP } from './field.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, kiez, sight, lines } from './stories.js';
import { ANLEGER, BIERGARTEN, KOPPEL, UFER_SKIP } from './ufer.js';
export default { id: 'gatow', name: 'Kladow and Gatow', x: -17500, z: 5500, r: 3550, skip: [...OLD_SKIP, ...GUTS_SKIP, ...FIELD_SKIP, ...UFER_SKIP], marks: [ANLEGER, BIERGARTEN, KLADOW, GUTSHAUS, TERRASSE, TOWER, HANGAR, VORFELD, GATOW, MILL, BERG, KOPPEL], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
