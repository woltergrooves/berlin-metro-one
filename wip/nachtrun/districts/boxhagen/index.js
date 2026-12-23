// Berlin Life — district Boxhagener Kiez and Ostkreuz: the streets between Warschauer Straße and Ostkreuz, inside Friedrichshain (which keeps Boxhagener Platz, RAW and the Kegel).
import { GONE } from './plots.js';
import { marks as houses } from './houses.js';
import { mark as project } from './project.js';
import { marks as rail, skip as railSkip } from './rail.js';
import { marks as squares } from './squares.js';
import { create } from './live.js';
import { scenes, queued, regulars, kiez, sight, lines } from './story.js';

export default { id: 'boxhagen', name: 'Boxhagener Kiez and Ostkreuz', x: 3600, z: 1100, r: 1040, skip: [...GONE, ...railSkip], marks: [...houses, project, ...rail, ...squares], create, scenes, queued, regulars, kiez, sight, lines, items: [['bx_papier', 'Something hot in paper', 450, '🌯'], ['bx_deckel', 'Beer mat with four stamps', 0, '🍺']] };
