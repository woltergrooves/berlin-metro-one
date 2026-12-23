// Berlin Life — district Friedrichshain. What belongs in here: docs/DISTRICTS.md.
import { mark as bridge } from './bridge.js';
import { mark as gallery } from './wall.js';
import { marks as allee, skip as alleeSkip } from './allee.js';
import { marks as works, skip as worksSkip } from './works.js';
import { create } from './live.js';
import { scenes, queued, regulars, kiez, sight, lines, items } from './story.js';

export default { id: 'friedrichshain', name: 'Friedrichshain', x: 2700, z: 1100, r: 2300, skip: [...alleeSkip, ...worksSkip], marks: [bridge, gallery, ...allee, ...works], create, scenes, queued, regulars, kiez, sight, lines, items };
