// Berlin Life — district Invalidenstrasse museums: the Museum für Naturkunde and the Hamburger Bahnhof.
import { HAM, NAT } from './lib.js';
import { HAM_SKIP, NAT_SKIP } from './skips.js';
import { makeNature, makePalaces } from './nature.js';
import { makeStation } from './station.js';
import { create } from './live.js';

export default { id: 'invaliden', name: 'Invalidenstrasse museums', x: -2190, z: -1170, r: 430, skip: [...NAT_SKIP, ...HAM_SKIP], marks: [{ n: 'Museum für Naturkunde', x: NAT.x, z: NAT.z, yaw: NAT.yaw, far: 1500, near: 60, make: makeNature }, { n: 'Invalidenstraße 42 and 44', x: NAT.x, z: NAT.z, yaw: NAT.yaw, far: 1200, near: 0.01, make: makePalaces }, { n: 'Hamburger Bahnhof', x: HAM.x, z: HAM.z, yaw: HAM.yaw, far: 1500, near: 60, make: makeStation }], create, scenes: [], queued: {}, regulars: [], kiez: {}, sight: { 'Museum für Naturkunde': 'Thirty million things in drawers, and one that would not fit.', 'Hamburger Bahnhof': 'The oldest terminus still standing. The next train is due in never.' }, lines: [
  ['The dinosaur has no Instagram. Imagine.', { only: ['Mitte'], when: [10, 18] }], ['My son knows all their names. He is four. He does not know mine.', { only: ['Mitte'], when: [10, 18] }], ['I went in for the art and stayed for the roof.', { only: ['Mitte', 'Moabit'], when: [11, 20] }],
  ['It leaned towards me. I am telling you, it leaned.', { only: ['Mitte', 'Moabit'], when: [11, 20] }], ['Thirteen metres of neck and nobody to talk to.', { only: ['Mitte'], when: [10, 18] }],
], items: [] };
