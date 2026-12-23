// Berlin Life — helmholtz/stalls: what the market at Kollwitzplatz (Thursday 12 to 19, Saturday 10 to 17) and the small one at Helmholtzplatz (Saturday 9 to 16) look like.
// Two rows along Kollwitzstraße, their backs to the parked cars. One kind of stall = one geometry; everything in a row is one mesh per material.
import { THREE } from '../kit.js';
import { Pots, rnd, PI } from './lib.js';

/** Ours: Ulla's vegetables. yaw = where the customers stand (west, towards the square). */
export const MINE = { x: 701.4, z: -1882.2, yaw: 0.955 - PI }, VAN = { x: 711.2, z: -1896.0, yaw: -1.8 };
/** From the stall to the city: u along the counter, v towards the customers. */
export const spot = (u, v, S = MINE) => [S.x + Math.cos(S.yaw) * u + Math.sin(S.yaw) * v, S.z - Math.sin(S.yaw) * u + Math.cos(S.yaw) * v];
const row = (x, z, dx, dz, yaw, L) => L.map(([s, kind]) => ({ x: x + dx * s, z: z + dz * s, yaw, kind }));
const D = [0.577, -0.8165], Y = MINE.yaw;
/** [metres along the row, what they sell]. The neighbour of Ulla is Detlef with his fish, at the other end stands the coffee van. */
export const ROWS = [
  ...row(MINE.x, MINE.z, ...D, Y, [[-4.9, 'fisch'], [-10.6, 'kaese'], [-15, 'brot'], [-19.2, 'blumen'], [-23, 'honig'], [-28, 'gemuese'], [5.6, 'kaffee']]),
  ...row(713.7, -1870.6, ...D, Y + PI, [[-9.5, 'oliven'], [-5.1, 'wolle'], [-0.7, 'obst'], [6.3, 'brot'], [10.7, 'pasta']]),
];
export const SMALL = row(689, -2680, 0.594, -0.805, 0.935, [[-13, 'gemuese'], [-8.4, 'brot'], [-3.8, 'blumen'], [0.8, 'kaese'], [5.4, 'obst']]);
export const COFFEE = ROWS.find(q => q.kind === 'kaffee'), FISH = ROWS[0], CHEESE = ROWS[1];
/** Which market is on: 0 none, 1 Kollwitzplatz, 2 Helmholtzplatz. */
export const open = (wd, h) => ({ k: wd === 3 ? h >= 12 && h < 19 : wd === 5 && h >= 10 && h < 17, h: wd === 5 && h >= 9 && h < 16 });

const CLOTH = { fisch: ['#2f5f95', '#efece2'], kaese: ['#d9a92f', '#efece2'], brot: ['#7a4a2a', '#efe3c8'], blumen: ['#4f7f5a', '#efece2'], honig: ['#c9822a', '#f2e4c0'], gemuese: ['#3f7a4a', '#efece2'], obst: ['#b8382c', '#efece2'], oliven: ['#5f6f35', '#efe6c8'], wolle: ['#6a4a6a', '#efe6dc'], pasta: ['#a83a32', '#f2ead8'], kaffee: ['#3a4f55', '#e9dcc0'] };
/** Four posts with their rails. */
export function posts(P, w = 3.4) {
  for (const u of [-w / 2, w / 2]) { P.m.cyl('#c9cdcf', 0.025, 0.025, 2.2, u, 0, 1.15, 6).cyl('#c9cdcf', 0.025, 0.025, 2.6, u, 0, -1.05, 6).bar('#c9cdcf', [u, 2.2, 1.15], [u, 2.6, -1.05], 0.035); } P.m.bar('#c9cdcf', [-w / 2, 2.2, 1.15], [w / 2, 2.2, 1.15], 0.035).bar('#c9cdcf', [-w / 2, 2.6, -1.05], [w / 2, 2.6, -1.05], 0.035);
}
/** A striped awning that slopes towards the customers. */
export function awning(P, [a, b], w = 3.4) {
  const n = 12, q = w / n * 1.08; for (let i = 0; i < n; i++) { const u = (i - n / 2 + 0.5) * q; P.w.bar(i % 2 ? b : a, [u, 2.66, -1.35], [u, 2.2, 1.55], q, 0.02).box(i % 2 ? b : a, q, 0.24, 0.02, u, 1.98, 1.56); }
}
const table = (P, w = 3.2, c = '#4f5a4c') => P.w.box(c, w, 0.76, 0.04, 0, 0.02, 0.98).box('#a5855c', w + 0.1, 0.05, 1.0, 0, 0.78, 0.5).box(c, 0.05, 0.78, 0.9, -w / 2, 0, 0.5).box(c, 0.05, 0.78, 0.9, w / 2, 0, 0.5);
const CRATE = '#9a7550';
/** An open crate with things in it, tilted a little to the customers. f = 0…1 full. */
export function crate(P, x, y, z, col, r, f = 1, w = 0.52, d = 0.4, seg = 5) { P.w.box(CRATE, w, 0.03, d, x, y, z).box(CRATE, w, 0.17, 0.02, x, y, z + d / 2).box(CRATE, w, 0.17, 0.02, x, y, z - d / 2).box(CRATE, 0.02, 0.17, d, x - w / 2, y, z).box(CRATE, 0.02, 0.17, d, x + w / 2, y, z); const n = Math.round(10 * f); for (let i = 0; i < n; i++) P.w.ball(col[i % col.length], r, x + ((i % 4) - 1.5) * w * 0.22 + rnd(i, x) * 0.03, y + 0.12 + (i > 7 ? 0.05 : 0) + rnd(x, i) * 0.025, z + ((i >> 2) - 0.9) * d * 0.28, seg); }
const GOODS = {
  gemuese(P) { table(P); [['#d8682a'], ['#c3a068'], ['#7a3a5a', '#5a7a3c'], ['#8aa04a'], ['#c8322a'], ['#e6dfc8', '#9ab05a']].forEach((c, i) => crate(P, (i - 2.5) * 0.53, 0.84 + (i % 2) * 0.05, 0.55, c, 0.07)); },
  obst(P) { table(P, 3.2, '#5a4a4c'); [['#b8382c'], ['#d9b23a'], ['#7fa03a'], ['#d87a2a'], ['#6a2f4a'], ['#c8502a', '#d9b23a']].forEach((c, i) => crate(P, (i - 2.5) * 0.53, 0.84, 0.55, c, 0.065)); },
  kaese(P) { table(P, 3.2, '#8a8f8c'); P.g.box('#5f7076', 3.1, 0.42, 0.03, 0, 0.9, 0.96); for (let i = 0; i < 7; i++) P.w.cyl(['#e3b84a', '#efd58a', '#d99a3a', '#f0e6c8'][i % 4], 0.17, 0.17, 0.12, (i - 3) * 0.42, 0.83, 0.62, 14).cyl(['#efd58a', '#c9822a', '#f0e6c8'][i % 3], 0.13, 0.13, 0.1, (i - 3) * 0.42 + 0.1, 0.95, 0.5, 12); P.w.box('#e9e4d6', 0.34, 0.12, 0.26, 1.2, 0.83, 0.2); },
  brot(P) { table(P, 3.2, '#6a4c34'); for (let j = 0; j < 3; j++) { P.w.box('#8a6848', 3.1, 0.03, 0.36, 0, 0.86 + j * 0.3, 0.72 - j * 0.32); for (let i = 0; i < 8; i++) { const x = (i - 3.5) * 0.37; if (j === 1) P.w.cyl('#b8793c', 0.045, 0.035, 0.3, x, 1.19, 0.4, 7); else P.w.add(new THREE.SphereGeometry(1, 9, 6).scale(0.15, 0.085, 0.11), ['#a5652e', '#8a4f26', '#c08a4c'][(i + j) % 3], x, 0.96 + j * 0.3, 0.72 - j * 0.32); } } },
  blumen(P) { for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 0.54, z = 1.25 - j * 0.55, y = j * 0.26, c = ['#c8527a', '#e6c43a', '#f0ece2', '#8a5aa8', '#d8522a', '#e39ab8'][(i + j * 2) % 6]; if (j) P.w.box('#6a5a48', 0.5, y, 0.5, x, 0, z); P.w.cyl('#5f6f74', 0.12, 0.15, 0.3, x, y, z, 9).cyl('#4c6a34', 0.09, 0.17, 0.2, x, y + 0.3, z, 7); for (let k = 0; k < 8; k++) P.w.add(new THREE.IcosahedronGeometry(0.047, 0), c, x + Math.cos(k * 2.4) * 0.05 * Math.sqrt(k + 0.5), y + 0.53 + (k % 3) * 0.035, z + Math.sin(k * 2.4) * 0.05 * Math.sqrt(k + 0.5)); } },
  honig(P) { table(P, 3.2, '#6a4c34'); for (let j = 0; j < 3; j++) { P.w.box('#8a6848', 3, 0.16 * j + 0.02, 0.24, 0, 0.83, 0.8 - j * 0.26); for (let i = 0; i < 11; i++) P.w.cyl(['#d99a2a', '#b8651f', '#e9c25a', '#8f3a3a'][(i + j) % 4], 0.05, 0.05, 0.12, (i - 5) * 0.26, 0.85 + j * 0.16, 0.8 - j * 0.26, 8).cyl('#c9b27a', 0.053, 0.053, 0.025, (i - 5) * 0.26, 0.97 + j * 0.16, 0.8 - j * 0.26, 8); } },
  oliven(P) { table(P, 3.2, '#5a5f4a'); for (let i = 0; i < 12; i++) { const x = ((i % 6) - 2.5) * 0.5, z = i > 5 ? 0.3 : 0.72, y = i > 5 ? 0.95 : 0.83; P.w.cyl('#e9e2d0', 0.15, 0.2, 0.14, x, y, z, 12).cyl(['#5f6f2f', '#2f2a2a', '#8a9a3a', '#c8502a', '#e9d9b0', '#6a3a4a'][(i * 5) % 6], 0.18, 0.18, 0.02, x, y + 0.12, z, 12); } },
  wolle(P) { table(P, 3.2, '#5a4a5a'); for (let i = 0; i < 18; i++) P.w.ball(['#a83a4a', '#d9c7a0', '#4f6f7f', '#7a8a5a', '#6a4a6a', '#e0a04a'][(i * 5) % 6], 0.1, ((i % 9) - 4) * 0.33, 0.93, i > 8 ? 0.34 : 0.68, 8); for (let i = 0; i < 4; i++) P.w.box(['#a83a4a', '#4f6f7f', '#d9c7a0', '#7a8a5a'][i], 0.34, 0.6, 0.05, (i - 1.5) * 0.75, 1.45, -0.9); P.m.bar('#8d9295', [-1.6, 2.07, -0.9], [1.6, 2.07, -0.9], 0.03); },
  pasta(P) { table(P, 3.2, '#8a3a34'); for (let i = 0; i < 8; i++) crate(P, ((i % 4) - 1.5) * 0.74, i > 3 ? 0.98 : 0.83, i > 3 ? 0.28 : 0.7, ['#efd58a', '#e3c26a', '#9ab05a'].slice(i % 3, i % 3 + 1), 0.055, 0.8, 0.66, 0.34); },
  fisch(P) { table(P, 3.2, '#4a6a80'); P.w.box('#e4ecee', 3.0, 0.08, 0.72, 0, 0.83, 0.52); for (let i = 0; i < 12; i++) P.w.add(new THREE.SphereGeometry(1, 8, 5).scale(0.045, 0.035, 0.19), ['#b8893a', '#8a7a5a', '#c99a4a'][i % 3], (i - 5.5) * 0.235, 0.95, 0.52); P.m.box('#8d9295', 1.0, 0.9, 0.6, 1.15, 0, -1.3).cyl('#5b6063', 0.07, 0.07, 0.7, 1.15, 0.9, -1.3, 8); },
};
/** The coffee van: three wheels, a flap, a machine. */
function kaffee(P) { P.w.box('#3a4f55', 3.0, 1.0, 1.5, 0, 0.32, 0).box('#e9dcc0', 3.02, 0.12, 1.52, 0, 1.3, 0).box('#3a4f55', 3.0, 0.9, 0.06, 0, 1.4, -0.72).box('#3a4f55', 0.06, 0.9, 1.5, -1.47, 1.4, 0).box('#3a4f55', 0.06, 0.9, 1.5, 1.47, 1.4, 0).box('#e9dcc0', 3.2, 0.1, 1.7, 0, 2.3, 0).bar('#e9dcc0', [0, 2.34, 0.8], [0, 2.62, 1.75], 3.0, 0.04).box('#a5855c', 3.0, 0.05, 0.4, 0, 1.36, 0.92).box('#3a4f55', 1.1, 1.2, 1.3, 2.05, 0.32, 0); P.g.box('#2a333a', 0.9, 0.5, 1.2, 2.2, 1.05, 0); P.m.box('#c9cdcf', 0.9, 0.45, 0.45, -0.7, 1.4, 0.2).cyl('#8d9295', 0.05, 0.05, 0.16, -0.9, 1.85, 0.2, 8); for (const [u, v] of [[-0.9, 0.72], [-0.9, -0.72], [2.1, 0]]) P.m.add(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 14).rotateX(PI / 2), '#17181a', u, 0.28, v); for (let i = 0; i < 6; i++) P.w.cyl('#f4efe4', 0.04, 0.045, 0.1, 0.2 + i * 0.12, 1.42, 0.75, 8); }
/** A closed white van; its back doors look to −z of its yaw, open when op. */
export function van(P, col = '#dfe3dc', op = true) { P.w.box(col, 1.95, 1.75, 3.5, 0, 0.42, -0.7).prism(col, [[-0.97, 0], [0.97, 0], [0.97, 0.75], [-0.97, 0.75]], 0.9, 0, 1.2, 1.0).box(col, 1.95, 0.8, 1.6, 0, 0.42, 1.8).box('#2f7a4a', 1.97, 0.14, 5.2, 0, 1.0, 0.05); if (op) { P.w.box('#3a3f42', 1.7, 1.45, 0.05, 0, 0.6, -2.46); for (const s of [-1, 1]) P.w.box(col, 0.05, 1.6, 0.9, s * 1.0, 0.5, -2.9); } P.g.box('#2a333a', 1.7, 0.6, 0.06, 0, 1.28, 1.92).box('#2a333a', 2.0, 0.5, 0.7, 0, 1.35, 1.35); for (const u of [-0.95, 0.95]) for (const v of [-1.6, 1.7]) P.m.add(new THREE.CylinderGeometry(0.34, 0.34, 0.22, 16).rotateZ(PI / 2), '#17181a', u, 0.34, v); P.m.box('#2c3032', 1.9, 0.16, 0.12, 0, 0.36, 2.62); P.l.box('#fff3d0', 0.3, 0.16, 0.05, -0.7, 0.75, 2.61).box('#fff3d0', 0.3, 0.16, 0.05, 0.7, 0.75, 2.61); }

/** The rows as one group. */
export function rows(root, L) {
  const g = new THREE.Group(); root.add(g); const P = new Pots(); const at = q => { for (const k of P.all) k.at(q.x, 0.1, q.z, q.yaw); };
  for (const q of L) { at(q); if (q.kind === 'kaffee') kaffee(P); else { posts(P, 3.6); awning(P, CLOTH[q.kind], 3.6); GOODS[q.kind](P); P.w.box(CRATE, 0.5, 0.3, 0.4, 1.2, 0, -0.7).box(CRATE, 0.5, 0.3, 0.4, 0.6, 0, -0.85); } }
  P.into(g); return g;
}
