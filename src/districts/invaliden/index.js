// Berlin Life — district Invalidenstrasse museums: the Museum für Naturkunde and the Hamburger Bahnhof.
import { NAT } from './lib.js';
import { NAT_SKIP } from './skips.js';
import { makeNature } from './nature.js';

export default { id: 'invaliden', name: 'Invalidenstrasse museums', x: -2190, z: -1170, r: 430, skip: [...NAT_SKIP], marks: [{ n: 'Museum für Naturkunde', x: NAT.x, z: NAT.z, yaw: NAT.yaw, far: 1500, near: 60, make: makeNature }], scenes: [], queued: {}, regulars: [], kiez: {}, sight: {}, lines: [], items: [] };
