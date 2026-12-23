// Berlin Life — district Marzahn-Hellersdorf. What belongs in here: docs/DISTRICTS.md.
//   rope.js + data.js  course of the cable car, heights, hedges, trees   seilbahn.js  stations, masts, cabins   kienberg.js  Wolkenhain, sledge run, wood   garten.js  tea house, maze
//   alt.js  mill, church, town hall, museum door   schloss.js  Biesdorf   ride.js + live.js  what you can do   rooms.js  three rooms   stories.js  scenes, people, lines
import { SEILBAHN_MARKS, SEILBAHN_SKIP } from './seilbahn.js';
import { KIENBERG_MARKS, KIENBERG_SKIP } from './kienberg.js';
import { GARTEN_MARKS, GARTEN_SKIP } from './garten.js';
import { ALT_MARKS, ALT_SKIP } from './alt.js';
import { SCHLOSS_MARKS, SCHLOSS_SKIP } from './schloss.js';
import { create } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight, items } from './stories.js';

export default { id: 'marzahn', name: 'Marzahn-Hellersdorf', x: 11700, z: -1300, r: 3200, skip: [...SEILBAHN_SKIP, ...KIENBERG_SKIP, ...GARTEN_SKIP, ...ALT_SKIP, ...SCHLOSS_SKIP], marks: [...SEILBAHN_MARKS, ...KIENBERG_MARKS, ...GARTEN_MARKS, ...ALT_MARKS, ...SCHLOSS_MARKS], create, scenes, queued, regulars, kiez, sight, lines, items };
