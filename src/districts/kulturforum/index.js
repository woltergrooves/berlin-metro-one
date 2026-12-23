// Berlin Life — district Potsdamer Platz and Kulturforum, a quarter inside `mitte`. What belongs in here: docs/DISTRICTS.md.
//   forum.js, towers.js, a_houses.js  the houses (outlines: data.js, a_data.js, fronts: lib.js, a_lib.js) · a_square.js  Potsdamer Platz, the line of the Wall · ground.js  lawn, seesaws, boards · hall.js, foyer.js, kirche.js  rooms · view.js  lift and tower · orchestra.js  music · live.js · stories.js
import { FORUM } from './forum.js';
import { TOWERS } from './towers.js';
import { A_HOUSES, A_SIGHT } from './a_houses.js';
import { A_SQUARE } from './a_square.js';
import { SKIPS } from './skips.js';
import { create } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';

export default { id: 'kulturforum', name: 'Potsdamer Platz and Kulturforum', x: -2350, z: 1150, r: 850, skip: SKIPS, marks: [...FORUM, ...TOWERS, ...A_HOUSES, ...A_SQUARE], create, scenes, queued, regulars, lines, kiez, sight: { ...sight, ...A_SIGHT }, items: [] };
