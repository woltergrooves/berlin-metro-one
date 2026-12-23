// Berlin Life — district Neukölln and the Tempelhofer Feld. What belongs in here: docs/DISTRICTS.md.
import { airport, AIRPORT_SKIP, AX, AZ } from './airport.js';
import { field, GX, GZ } from './ground.js';
import { radar, transport, wreck, garden, things, ropes, KX, KZ, KX0, KZ0 } from './field.js';
import { mosque, MOSQUE, townhall, RX, RZ, watertower, smithy, SMITHY, koerner, KP, hermannplatz, HP, sonnenallee, TOWN_SKIP } from './town.js';
import { create } from './life.js';
import { scenes, queued, regulars, lines, kiez, sight, items } from './people.js';
import { season } from '../../state/Season.js';

const breeding = () => season.md >= 401 && season.md <= 731;
export default { id: 'neukoelln', name: 'Neukölln', x: 600, z: 4650, r: 2650, skip: [...AIRPORT_SKIP, ...TOWN_SKIP], marks: [
  { n: 'Flughafen Tempelhof', x: AX, z: AZ, far: 2400, near: 60, make: airport },
  { n: 'Tempelhofer Feld', x: GX, z: GZ, far: 2600, near: 700, make: field },
  { n: 'Radarturm', x: -701, z: 4074.8, far: 3500, near: 60, make: radar },
  { n: 'Freighter of the airlift', x: -1392, z: 4400, yaw: 2.5, far: 1300, near: 26, make: transport },
  { n: 'The fire brigade’s aeroplane', x: -513.5, z: 4640.4, yaw: -0.2, far: 700, near: 24, make: wreck },
  { n: 'Allmende-Kontor', x: KX, z: KZ, far: 420, near: 48, make: garden },
  { n: 'Field', x: KX0, z: KZ0, far: 1500, near: 1, make: things },
  { n: 'Meadows', x: KX0, z: KZ0, far: 1200, near: 1, make: g => ropes(g, breeding()) },
  { n: 'Şehitlik-Moschee', ...MOSQUE, far: 1800, near: 34, make: mosque },
  { n: 'Rathaus Neukölln', x: RX, z: RZ, far: 2200, near: 62, make: townhall },
  { n: 'Wasserturm Neukölln', x: 1331.8, z: 4919.7, far: 1500, near: 34, make: watertower },
  { n: 'Rixdorfer Schmiede', ...SMITHY, far: 420, near: 28, make: smithy },
  { n: 'Körnerpark', ...KP, far: 520, near: 62, make: koerner },
  { n: 'Hermannplatz', ...HP, far: 420, near: 40, make: hermannplatz },
  ...[[0, 4], [4, 8], [8, 12], [12, 16]].map(([a, b], i) => ({ n: `Sonnenallee ${i + 1}`, far: 320, near: 1, ...sonnenallee(a, b) })),
], create, scenes, queued, regulars, kiez, sight, lines, items };
