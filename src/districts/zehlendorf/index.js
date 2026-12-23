// Berlin Life — district Zehlendorf and Nikolassee. What belongs in here: docs/DISTRICTS.md.
//   see, folk, row, round  the lake · stations · taut · dorf  Düppel, church, school · allied · rooms · live  what you can do · stories · lib  tools
// The centre lies a little west of the one in the brief, so that Nikolassee and the museum on Clayallee are both inside.
import { SEE_MARKS, SEE_SKIP } from './see.js';
import { STATION_MARKS, STATION_SKIP } from './stations.js';
import { TAUT, TAUT_SKIP } from './taut.js';
import { DORF_MARKS, DORF_SKIP, CHURCH_SKIP } from './dorf.js';
import { ALLIED, ALLIED_SKIP } from './allied.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';
export default { id: 'zehlendorf', name: 'Zehlendorf and Nikolassee', x: -11900, z: 8700, r: 3250, skip: [...SEE_SKIP, ...STATION_SKIP, ...TAUT_SKIP, ...DORF_SKIP, ...CHURCH_SKIP, ...ALLIED_SKIP], marks: [...SEE_MARKS, ...STATION_MARKS, TAUT, ...DORF_MARKS, ALLIED], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
