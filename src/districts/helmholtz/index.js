// Berlin Life — district Kollwitzplatz and Helmholtzplatz (inside Prenzlauer Berg, which keeps the water tower, the brewery and the churches).
//   houses  corner turrets, bay windows, gables on the survey's walls · platz  Husemannstraße, transformer house, terraces, yard · stalls, market  the market and your morning at Ulla's stall
//   tennis  Rundlauf on Helmholtzplatz · rooms  café, coal cellar, Marlis Quandt's flat · live  doors, crowds, pump · stories  scenes, people, lines
import { kollwitz, helmholtz, knaack, sredzki } from './houses.js';
import { husemann, trafo, TRAFO } from './platz.js';
import { create } from './live.js';
import { SCENES, QUEUED, REGULARS, LINES, KIEZ, SIGHT, ITEMS } from './stories.js';
export default {
  id: 'helmholtz', name: 'Kollwitzplatz and Helmholtzplatz', x: 800, z: -2500, r: 900, skip: [[835.7, -2570.1, 5.5, 0]],
  marks: [{ n: 'Kollwitzplatz', x: 680, z: -1880, yaw: 0, far: 620, near: 30, make: kollwitz }, { n: 'Helmholtzplatz', x: 790, z: -2610, yaw: 0, far: 620, near: 34, make: helmholtz }, { n: 'Husemannstraße', x: 672, z: -2090, yaw: 0, far: 460, near: 60, make: husemann }, { n: 'Altes Trafohaus', x: TRAFO.x, z: TRAFO.z, yaw: TRAFO.yaw, far: 380, near: 13, make: trafo }, { n: 'Knaackstraße', x: 757, z: -1700, yaw: 0, far: 420, near: 26, make: knaack }, { n: 'Sredzkistraße', x: 860, z: -2056, yaw: 0, far: 420, near: 26, make: sredzki }],
  create, scenes: SCENES, queued: QUEUED, regulars: REGULARS, kiez: KIEZ, sight: SIGHT, lines: LINES, items: ITEMS,
};
