// Berlin Life — eiskeller/places: the coldest corner of Berlin. The mound with the ice cellar (rebuilt by us as such cellars were, the old one is gone), the thermometer, the ice yard, the toad fence along the
// road, a seat for the cranes. Roads, farms and meadows are the real ones.
import { Build, M, plates, post, rnd, PI } from '../calm.js';

export const CELLAR = { x: -17905, z: -7968, yaw: 0.35 }, THERMO = [-17884, -7979], YARD = [-17926, -7955], SEAT = [-17862, -7950], ROAD = [-17884, -8060], PAIL = [-17880.6, -8018];
const c = Math.cos(CELLAR.yaw), s = Math.sin(CELLAR.yaw);
export const DOOR = { x: CELLAR.x + s * 4.6, z: CELLAR.z + c * 4.6, yaw: CELLAR.yaw };
function mound(g) {
  const k = new Build(), t = new Build(); t.lathe('#5f6f3c', [[7.2, -0.3], [6.7, 0.5], [5.6, 1.7], [4, 2.7], [2.2, 3.25], [0.05, 3.45]], 0, 0, -1.6, 22); for (let i = 0; i < 70; i++) { const a = rnd(i, 1) * 6.3, r = 2 + rnd(i, 2) * 4.4, y = 3.45 - (r / 7.1) ** 2 * 3.4; t.box(['#6f7f46', '#59693a', '#8a8450'][i % 3], 0.07, 0.35 + rnd(i, 3) * 0.3, 0.07, Math.cos(a) * r, y - 0.05, Math.sin(a) * r - 1.6, a); }
  k.arch('#9a5a44', 4.4, 3.1, 1.3, 1.55, 0.6, 0, -0.1, 3.75).box('#8a4d3a', 4.8, 0.25, 0.85, 0, 3, 4).box('#8a4d3a', 0.7, 2.1, 2.6, -2.3, -0.1, 4.5, 0.35).box('#8a4d3a', 0.7, 2.1, 2.6, 2.3, -0.1, 4.5, -0.35).box('#4b3b2c', 1.25, 2.1, 0.12, 0, 0, 3.9).box('#2c2a27', 0.08, 0.3, 0.06, 0.45, 1, 4).box('#7a7468', 2.2, 0.12, 1.2, 0, -0.02, 4.8); for (const y of [0.4, 1.6]) k.box('#2c2a27', 1.2, 0.08, 0.05, 0, y, 3.98);
  g.add(t.mesh(M.stone()), k.mesh(M.stone()), plates([{ t: 'EISKELLER', w: 1.5, h: 0.26, x: 0, y: 2.62, z: 4.37, yaw: 0, bg: '#9a5a44', col: '#f0e6d2' }]));
}
function thermo(g) { const k = new Build(); k.box('#6d5a43', 0.12, 2.1, 0.12, 0, 0, 0).box('#f1eee4', 0.5, 1.25, 0.06, 0, 0.85, 0.09).box('#3a3f42', 0.05, 0.95, 0.02, 0, 1, 0.13).box('#c23a2a', 0.035, 0.4, 0.025, 0, 1, 0.135).ball('#c23a2a', 0.055, 0, 0.98, 0.14, 10).gable('#5b4632', 0.8, 0.25, 0.5, 0, 2.1, 0.06); for (let i = 0; i < 9; i++) k.box('#3a3f42', i % 2 ? 0.08 : 0.14, 0.012, 0.015, 0.12, 1.08 + i * 0.1, 0.13); g.add(k.mesh(M.stone())); }
function yard(g) { const k = new Build(); for (const [x, z, w, d] of [[0, -4, 11, 0.3], [0, 4, 11, 0.3], [-5.5, 0, 0.3, 8.2], [5.5, 0, 0.3, 8.2]]) k.box('#6d5a43', w, 0.28, d, x, -0.02, z); k.box('#7a6347', 0.1, 1.2, 0.1, 6.4, 0, 2).box('#7a6347', 1.6, 0.1, 0.1, 6.4, 1.1, 2).box('#b9bdbe', 0.05, 0.16, 1.3, 6.1, 0.9, 2.08, 1.2).box('#8a6a45', 1.4, 0.08, 0.7, 7.6, 0.3, -1).box('#6d5a43', 1.6, 0.1, 0.07, 7.6, 0.12, -0.7).box('#6d5a43', 1.6, 0.1, 0.07, 7.6, 0.12, -1.3); g.add(k.mesh(M.stone())); }
function fence(g) { const k = new Build(); for (let i = 0; i < 40; i++) { const z = -40 + i * 2; k.box('#3f6b46', 0.03, 0.42, 1.98, 3.6 + Math.sin(i * 0.4) * 0.05, 0, z); if (i % 2) k.box('#6d5a43', 0.05, 0.6, 0.05, 3.66, 0, z); } k.cyl('#e0a92f', 0.19, 0.15, 0.36, PAIL[0] - ROAD[0], 0, PAIL[1] - ROAD[1], 14).box('#e7e2d3', 0.6, 0.4, 0.04, PAIL[0] - ROAD[0] + 0.5, 1.1, PAIL[1] - ROAD[1]).box('#6d5a43', 0.07, 1.2, 0.07, PAIL[0] - ROAD[0] + 0.5, 0, PAIL[1] - ROAD[1] - 0.04); g.add(k.mesh(M.stone()), plates([{ t: 'KRÖTEN\nWANDERN', w: 0.56, h: 0.36, x: PAIL[0] - ROAD[0] + 0.5, y: 1.3, z: PAIL[1] - ROAD[1] + 0.03, yaw: 0, bg: '#f2c230', col: '#1d1c18' }])); }
function seat(g) { const k = new Build(); k.cyl('#7a6347', 0.3, 0.28, 0.45, -0.8, 0, 0, 10).cyl('#7a6347', 0.3, 0.28, 0.45, 0.8, 0, 0, 10).box('#8a7152', 2.4, 0.12, 0.42, 0, 0.45, 0); g.add(k.mesh(M.stone())); }

export const MARKS = [
  { n: 'Eiskeller', x: CELLAR.x, z: CELLAR.z, yaw: CELLAR.yaw, far: 600, near: 40, make: mound }, { n: 'Thermometer', x: THERMO[0], z: THERMO[1], yaw: 0.2, far: 160, near: 4, make: thermo }, { n: 'Eishof', x: YARD[0], z: YARD[1], yaw: 0.35, far: 300, near: 6, make: yard },
  { n: 'Krötenzaun', x: ROAD[0], z: ROAD[1], yaw: 0, far: 300, near: 6, make: fence }, { n: 'Kranichbank', x: SEAT[0], z: SEAT[1], yaw: PI * 0.8, far: 200, near: 5, make: seat },
  post('Tafel am Eiskeller', -17880.5, -7977.5, 0.2, ['EISKELLER', 'Drei Höfe hinter der Grenze\n1961 bis 1989'], { bg: '#4b4f4a' }),
];
