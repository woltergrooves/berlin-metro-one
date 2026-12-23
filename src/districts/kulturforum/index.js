// Berlin Life — district Potsdamer Platz and Kulturforum, a quarter inside `mitte`. What belongs in here: docs/DISTRICTS.md.
//   b_*.js  the houses west of Potsdamer Straße, from the survey · forum.js, towers.js  the houses (outlines: data.js, fronts: lib.js) · ground.js  lawn, seesaws, boards · hall.js, foyer.js, kirche.js  rooms · view.js  lift and tower · orchestra.js  music · live.js · stories.js
import { FORUM } from './forum.js';
import { TOWERS } from './towers.js';
import { SKIPS } from './skips.js';
import { MUSEUMS } from './b_museums.js';
import { UFER } from './b_ufer.js';
import { EMBASSIES } from './b_embassies.js';
import { SKIPS_B } from './b_skips.js';
import { SIGHT_B } from './b_texts.js';
import { create } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight } from './stories.js';

export default { id: 'kulturforum', name: 'Potsdamer Platz and Kulturforum', x: -2350, z: 1150, r: 1060, skip: [...SKIPS, ...SKIPS_B], marks: [...FORUM, ...MUSEUMS, ...UFER, ...EMBASSIES, ...TOWERS], create, scenes, queued, regulars, lines, kiez, sight: { ...sight, ...SIGHT_B }, items: [] };
