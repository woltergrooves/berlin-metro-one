// Berlin Life — district Potsdamer Platz and Kulturforum, a quarter inside `mitte`. What belongs in here: docs/DISTRICTS.md.
//   forum.js, towers.js  the houses (outlines: data.js, fronts: lib.js) · ground.js  lawn, seesaws, boards · hall.js, foyer.js, kirche.js  rooms · view.js  lift and tower · c_platz.js  Potsdamer Platz · c_stabi.js  library · c_street.js  swans, skateboard · c_folk.js  crowd · orchestra.js  music · live.js · stories.js
import { FORUM } from './forum.js';
import { TOWERS } from './towers.js';
import { SKIPS } from './skips.js';
import { create } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';

export default { id: 'kulturforum', name: 'Potsdamer Platz and Kulturforum', x: -2350, z: 1150, r: 850, skip: SKIPS, marks: [...FORUM, ...TOWERS], create, scenes, queued, regulars, lines, kiez, sight, items: [] };
