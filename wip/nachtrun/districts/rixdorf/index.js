// Berlin Life — district Rixdorf and Karl-Marx-Straße, inside Neukölln (which keeps the smithy, the town hall, the water tower and the Körnerpark). What belongs in here: docs/DISTRICTS.md.
import { church, CHURCH, yard, YARD, villa, VILLA, school, SCHOOL } from './village.js';
import { magdalena, MAGDA, post, POST, saal, SAAL, passage, PASS } from './town.js';
import { kindl, KINDL } from './kindl.js';
import { comenius, COM, gottesacker, GOD, rollberg, ROLL } from './garden.js';
import { row } from './shops.js';
import { create } from './live.js';
import { scenes, queued, regulars, lines, kiez, sight, items } from './stories.js';

export default { id: 'rixdorf', name: 'Rixdorf and Karl-Marx-Straße', x: 2060, z: 4830, r: 1100, skip: [
  [2556.8, 5091.7, 1.27], [2568, 5089.5, 6.62], [2577.5, 5094.3, 1.23], [2457.9, 5115.5, 0.43], [2456.7, 5113.4, 1.19], [2459.3, 5120.6, 2.8], [2468.9, 5115, 1.21], [2361.8, 5066.2, 0.74], [2367.7, 5057.4, 1.72], [2360.4, 5042.4, 1.87], [2427, 4944.9, 8.9], [2166.1, 5310.2, 0.15],
  [1869.5, 4463.9, 0.26], [1848.1, 4429.5, 1.79], [2010.3, 4766.1, 0.61], [1438.7, 4476.9, 0.19], [1461.9, 4452.2, 0.24], [1432, 4470.7, 1.81], [1428, 4467.3, 0.29], [1429.8, 4478.8, 0.32], [1407.7, 4459.4, 1.83], [1419.9, 4461, 4.58], [1431.3, 4466.7, 1.81], [1437.5, 4477, 0.82], [1467.8, 4471.9, 0.23], [1431.6, 4490.8, 0.37],
], marks: [
  { n: 'Bethlehemskirche', ...CHURCH, far: 900, near: 30, make: church },
  { n: 'Kutschen am Richardplatz', ...YARD, far: 500, near: 30, make: yard },
  { n: 'Villa Rixdorf', ...VILLA, far: 500, near: 24, make: villa },
  { n: 'Museum im Böhmischen Dorf', ...SCHOOL, far: 600, near: 28, make: school },
  { n: 'Magdalenenkirche', ...MAGDA, far: 1800, near: 36, make: magdalena },
  { n: 'Alte Post', ...POST, far: 700, near: 38, make: post },
  { n: 'Saalbau Neukölln', ...SAAL, far: 600, near: 22, make: saal },
  { n: 'Passage', ...PASS, far: 400, near: 24, make: passage },
  { n: 'Kindl', ...KINDL, far: 1800, near: 46, make: kindl },
  { n: 'Comenius-Garten', ...COM, far: 420, near: 60, make: comenius },
  { n: 'Böhmischer Gottesacker', ...GOD, far: 420, near: 60, make: gottesacker },
  { n: 'Rollbergviertel', ...ROLL, far: 420, near: 1, make: rollberg },
  ...[[0, 2], [2, 5], [5, 8]].map(([a, b], i) => ({ n: `Sonnenallee Ost ${i + 1}`, far: 330, near: 1, ...row(a, b) })),
], create, scenes, queued, regulars, kiez, sight, lines, items };
