// Berlin Life — district Kulturforum, a quarter inside `mitte`. Its neighbour `potsdamerplatz` has the houses east of Potsdamer Straße. What belongs in here: docs/DISTRICTS.md.
//   forum.js, b_*.js  the houses (outlines: data.js, b_data.js, fronts: lib.js, b_lib.js) · ground.js  lawn, seesaws, boards · hall.js, foyer.js, kirche.js  rooms · view.js  lift and tower · c_platz.js  what happens at Potsdamer Platz
//   c_stabi.js  library · c_street.js  swans, skateboard · c_folk.js  crowd · orchestra.js  music · live.js · stories.js
import { FORUM } from './forum.js';
import { SKIPS } from './skips.js';
import { MUSEUMS } from './b_museums.js';
import { UFER } from './b_ufer.js';
import { EMBASSIES } from './b_embassies.js';
import { SKIPS_B } from './b_skips.js';
import { SIGHT_B } from './b_texts.js';
import { create } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';

export default { id: 'kulturforum', name: 'Potsdamer Platz and Kulturforum', x: -2350, z: 1150, r: 1060, skip: [...SKIPS, ...SKIPS_B], marks: [...FORUM, ...MUSEUMS, ...UFER, ...EMBASSIES], create, scenes, queued, regulars, lines, kiez, sight: { ...sight, ...SIGHT_B }, items: [] };
