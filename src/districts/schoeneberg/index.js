// Berlin Life — district Schöneberg and Tempelhof. What belongs in here: docs/DISTRICTS.md.
//   rathaus.js  the two town halls · kiez.js  U Nollendorfplatz, St. Matthias, Königskolonnaden, village church · viktoria.js  monument and waterfall ·
//   works.js  Gasometer, Ullsteinhaus · sued.js  Südgelände: turntable, locomotive, water tower, harbour cranes
//   market.js + goods.js  the market on the Winterfeldtplatz · rooms.js  bell chamber, cab of the locomotive · live.js  everything you can do · stories.js  scenes, people, words
import { SCHOENEBERG, TEMPELHOF, TOWN_SKIP } from './rathaus.js';
import { NOLLE, MATTHIAS, KOLONNADEN, DORFKIRCHE, KIEZ_SKIP } from './kiez.js';
import { DENKMAL, WASSERFALL, VIK_SKIP } from './viktoria.js';
import { GASOMETER, ULLSTEIN, WORK_SKIP } from './works.js';
import { TURNTABLE, LOK, WASSERTURM, GELAENDE, HAFEN, SUED_SKIP } from './sued.js';
import { ITEMS } from './goods.js';
import { create } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';

export default { id: 'schoeneberg', name: 'Schöneberg and Tempelhof', x: -2900, z: 4500, r: 3100, skip: [...TOWN_SKIP, ...KIEZ_SKIP, ...VIK_SKIP, ...WORK_SKIP, ...SUED_SKIP], marks: [SCHOENEBERG, TEMPELHOF, NOLLE, MATTHIAS, KOLONNADEN, DORFKIRCHE, DENKMAL, WASSERFALL, GASOMETER, ULLSTEIN, TURNTABLE, LOK, WASSERTURM, GELAENDE, HAFEN], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
