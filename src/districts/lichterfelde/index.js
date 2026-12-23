// Berlin Life — district Lankwitz and Lichterfelde. What belongs in here: docs/DISTRICTS.md.
//   castles.js  the small castles of Gustav Lilienthal · station.js  Lichterfelde West · churches.js  village churches, Pauluskirche · hill.js + flight.js  the Fliegeberg and a flight off it ·
//   lamps.js  gas lamps and the evening round · canal.js + tow.js  towing locomotive, first tram, a boat on a rope · park.js  deer · room.js  the workshop · live.js  everything you can do ·
//   stories.js  scenes, people with a name, words · lib.js  outlines, walls, sounds
import { CASTLE_MARKS, CASTLE_SKIP } from './castles.js';
import { CHURCH_MARKS, CHURCH_SKIP } from './churches.js';
import { STATION_MARKS, STATION_SKIP } from './station.js';
import { HILL_MARKS } from './hill.js';
import { CANAL_MARKS, CANAL_SKIP } from './canal.js';
import { create, ITEMS } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';

export default { id: 'lichterfelde', name: 'Lankwitz and Lichterfelde', x: -5800, z: 10100, r: 2850, skip: [...CASTLE_SKIP, ...CHURCH_SKIP, ...STATION_SKIP, ...CANAL_SKIP], marks: [...CASTLE_MARKS, ...CHURCH_MARKS, ...STATION_MARKS, ...HILL_MARKS, ...CANAL_MARKS], create, scenes, queued, regulars, kiez, sight, lines, items: ITEMS };
