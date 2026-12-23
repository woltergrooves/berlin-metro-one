// Berlin Life — district Unter den Linden, Friedrichstraße and Gendarmenmarkt: the streets house by house. What belongs in here: docs/DISTRICTS.md.
//   data.js  outlines from the survey (script) · houses.js  how every house looks · lib.js  the front shader and the builder · marks.js  groups of houses · extras.js  names, domes, flags · skips.js  survey blocks that go
//   stories.js  scenes, lines, plates · live.js  reading, walls
//   The famous houses in between (Neue Wache, Zeughaus, Staatsoper, Humboldt-Universität, the three on Gendarmenmarkt) are in `mitte`.
import { GROUPS, NAMED, sight } from './marks.js';
import { SKIPS } from './skips.js';
import { create } from './live.js';
import { SCENES, LINES } from './stories.js';

export default { id: 'linden', name: 'Unter den Linden', x: -1430, z: 450, r: 760, skip: SKIPS, marks: [...GROUPS, ...NAMED], create, scenes: SCENES, queued: {}, regulars: [], kiez: {}, sight, lines: LINES, items: [] };
