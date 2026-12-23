// Berlin Life — tegel/borsig: what is left of the locomotive works: the Borsigturm (Eugen Schmohl, 1922 to 1924, the first high-rise of Berlin, 65 m, 12 storeys) and the
// works gate (Reimer and Körte, 1898). Outlines from the survey, colours of the gate from OpenStreetMap.
import { M, sign, put } from '../kit.js';
import { Works, plates, TAU, PI, THREE } from './lib.js';

const B1 = '#7c4334', B2 = '#6d3a2e', B3 = '#8a4d3a', TR = '#c9b795', T = { x: -8143, z: -7313.3, yaw: 0.047, w: 15.7, d: 20.1 };
export const GATE = { x: -7913.2, z: -7228.9, yaw: 1.018 };
export const BORSIG_SKIP = [[-8143, -7308, 15, 0], [-7913.1, -7229, 6, 1]];

function turm(g) {
  const k = new Works(), w = new Works(), { w: W, d: D } = T, SH = [0, 6.4, 10.6, 14.8, 19, 23.2, 27.4, 31.6, 35.8, 40, 44.2, 48.4, 52.6]; k.box(B2, W - 0.7, 58, D - 0.7, 0, 0, 0);
  // four sides: piers from the ground to the crown, three floors after every light ledge
  for (const [len, dist, yaw, n] of [[W, D / 2, 0, 5], [W, D / 2, PI, 5], [D, W / 2, PI / 2, 6], [D, W / 2, -PI / 2, 6]]) {
    k.at(0, 0, 0, yaw); w.at(0, 0, 0, yaw); const b = (len - 1.8) / n; for (let i = 0; i <= n; i++) { const x = -len / 2 + 0.9 + i * b, e = i === 0 || i === n; k.box(e ? B1 : B3, e ? 1.8 : 0.95, 57.4, 0.75, x, 0, dist - 0.375); if (!e) k.box(B1, 0.4, 47, 0.25, x, 6.4, dist + 0.1); }
    for (let f = 0; f < 12; f++) for (let i = 0; i < n; i++) { const x = -len / 2 + 0.9 + (i + 0.5) * b, y = SH[f], h = f ? 2.35 : 4.2, a = b - 0.95; w.box('#232c31', a, h, 0.1, x, y + 1.05, dist - 0.42); k.box(f % 3 ? B2 : B1, a, SH[f + 1] - y - h, 0.5, x, y + 1.05 + h, dist - 0.3).box(TR, a, 0.16, 0.62, x, y + 0.98, dist - 0.26).box('#ddd3bd', 0.09, h, 0.14, x, y + 1.05, dist - 0.34).box('#ddd3bd', a, 0.09, 0.14, x, y + 1.05 + h * 0.62, dist - 0.34); if (!f) k.box(B2, a, 1.05, 0.6, x, 0, dist - 0.32); }
    for (const y of [6.05, 18.7, 31.3, 43.9]) k.box(TR, len + 0.5, 0.42, 1.1, 0, y, dist - 0.3).box(B1, len + 0.2, 0.3, 0.95, 0, y - 0.3, dist - 0.3);
    // the crown: pointed blind arches, a ledge, then a row of zigzag gables that everybody in Tegel can draw
    for (let i = 0; i < n * 2; i++) { const s = (len - 1.8) / (n * 2), x = -len / 2 + 0.9 + (i + 0.5) * s; k.prism(TR, [[-s / 2 + 0.1, 0], [s / 2 - 0.1, 0], [0, 1.5]], 0.3, x, 53.6, dist - 0.1).box(B1, 0.24, 2.6, 0.35, x - s / 2, 52.8, dist - 0.05); } k.box(TR, len + 1, 0.5, 1.3, 0, 55.4, dist - 0.25).box(B1, len + 0.4, 1.7, 0.8, 0, 55.9, dist - 0.4);
    for (let i = 0; i < n; i++) { const s = len / n, x = -len / 2 + (i + 0.5) * s; k.prism(B3, [[-s / 2, 0], [s / 2, 0], [s / 2 - 0.35, 1], [0, 3.6], [-s / 2 + 0.35, 1]], 0.7, x, 57.6, dist - 0.75).prism(TR, [[-s / 2 + 0.3, 1.05], [0, 3.62], [s / 2 - 0.3, 1.05], [s / 2 - 0.3, 1.35], [0, 3.95], [-s / 2 + 0.3, 1.35]], 0.85, x, 57.6, dist - 0.8); }
  }
  k.at(); w.at(); k.box(B2, W - 4, 4.6, D - 4, 0, 57.8, 0).box(TR, W - 3.4, 0.4, D - 3.4, 0, 62.4, 0).box('#5a5f60', W - 5.4, 1.6, D - 5.4, 0, 62.8, 0).box('#6d7274', 3, 1.2, 3, 2, 64.4, -3); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.box(B1, 1.9, 4.4, 1.9, a * (W / 2 - 0.95), 57.4, b * (D / 2 - 0.95)).spire(TR, 1.45, 1.5, a * (W / 2 - 0.95), 61.8, b * (D / 2 - 0.95));
  // the low house in front of it on the north side, and the door
  k.box(B1, 14.6, 6.6, 15.6, 0.5, 0, -17.8).box(TR, 15, 0.4, 16, 0.5, 6.4, -17.8); for (const [z, y] of [[-25.7, PI], [-17.8, 0]]) if (y) for (let i = 0; i < 4; i++) { w.box('#232c31', 2.2, 3.6, 0.1, -5 + i * 3.6, 1.1, z); k.box(TR, 2.5, 0.2, 0.3, -5 + i * 3.6, 0.95, z); } for (const s of [-1, 1]) for (let i = 0; i < 4; i++) w.box('#232c31', 0.1, 3.6, 2.2, 0.5 + s * 7.33, 1.1, -23.6 + i * 3.9);
  k.box(TR, 4.4, 5, 0.6, 0, 0, D / 2 + 0.1).box('#3a2c24', 2.6, 3.8, 0.7, 0, 0.35, D / 2 + 0.12).box(TR, 5, 0.17, 1.6, 0, 0, D / 2 + 0.9).box(TR, 5, 0.34, 0.9, 0, 0, D / 2 + 0.7);
  const s = sign('BORSIG', 6.4, 1.3, { color: '#e2cfa2', day: 0.08, night: 0.8, font: '700 {s}px Georgia, serif' }); put(s, 0, 5.15, D / 2 + 0.44); g.add(s, k.mesh(M.stone()), w.mesh(M.glass()));
}

function tor(g) {   // two round towers, 12.6 m apart, and the portal between them: the road goes through
  const R = '#96553f', D = '#7e4434', TI = '#472a29', L = '#d3c19c', k = new Works(), w = new Works(), o = 6.29;
  for (const s of [-1, 1]) {
    const x = s * o; k.cyl('#8f8677', 2.25, 2.2, 1.1, x, 0, 0, 24).cyl(R, 2.02, 2.02, 8.6, x, 1.1, 0, 24); for (const y of [2.2, 4.9, 7.6]) k.cyl(D, 2.06, 2.06, 0.22, x, y, 0, 24); k.cyl(L, 2.2, 2.2, 0.3, x, 5.3, 0, 24).cyl(D, 2.05, 2.5, 0.8, x, 9.1, 0, 24).cyl(R, 2.5, 2.5, 1.1, x, 9.9, 0, 24);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; k.box(R, 0.62, 0.8, 0.36, x + Math.sin(a) * 2.34, 11, Math.cos(a) * 2.34, a).box(L, 0.7, 0.1, 0.44, x + Math.sin(a) * 2.34, 11.8, Math.cos(a) * 2.34, a); } k.cyl(TI, 2, 0.05, 3.1, x, 11, 0, 24).ball('#8a7a52', 0.16, x, 14.2, 0, 8).cyl('#8a7a52', 0.03, 0.02, 1, x, 14.2, 0, 6);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.39; for (const y of [2.9, 6.1]) { w.box('#262a2c', 0.5, 1.4, 0.12, x + Math.sin(a) * 2, y, Math.cos(a) * 2, a); k.box(L, 0.72, 0.14, 0.2, x + Math.sin(a) * 2.03, y - 0.12, Math.cos(a) * 2.03, a).box(D, 0.72, 0.2, 0.2, x + Math.sin(a) * 2.03, y + 1.4, Math.cos(a) * 2.03, a); } }
  }
  k.arch(R, 9.2, 8, 6.6, 3.2, 1.2, 0, 0, -0.6).box(D, 9.2, 0.25, 1.36, 0, 8, -0.0).box(R, 9.2, 1.4, 0.4, 0, 8.2, 0.4).box(R, 9.2, 1.4, 0.4, 0, 8.2, -0.4); for (let i = 0; i < 7; i++) for (const z of [-0.4, 0.4]) k.box(R, 0.72, 0.7, 0.4, -3.9 + i * 1.3, 9.6, z).box(L, 0.8, 0.1, 0.5, -3.9 + i * 1.3, 10.3, z);
  for (const z of [-0.72, 0.72]) for (let i = 0; i < 13; i++) { const a = PI * (i + 0.5) / 13; k.at(Math.cos(a) * 3.62, 3.2 + Math.sin(a) * 3.62, z); const q = new THREE.BoxGeometry(0.62, 0.72, 0.2).rotateZ(a); k.add(q, i % 2 ? D : L); } k.at();
  // iron wings of the gate, open to both sides since the works are gone
  for (const s of [-1, 1]) { k.at(s * 3.2, 0, 0.5, s * 1.45); for (let i = 0; i < 9; i++) k.box('#262b2a', 0.05, 2.6 + Math.sin(i / 8 * PI) * 0.35, 0.05, s * -(0.1 + i * 0.33), 0.12, 0); for (const y of [0.3, 1.4, 2.5]) k.box('#262b2a', 2.8, 0.07, 0.06, s * -1.4, y, 0); k.at(); }
  g.add(k.mesh(M.stone()), w.mesh(M.glass()), plates([{ t: 'A. BORSIG', w: 5.2, h: 0.95, x: 0, y: 7.45, z: 0.64, yaw: 0, bg: '#d3c19c', col: '#3a2620', font: 800 }, { t: 'A. BORSIG', w: 5.2, h: 0.95, x: 0, y: 7.45, z: -0.64, yaw: PI, bg: '#d3c19c', col: '#3a2620', font: 800 }], { day: 0.05, night: 0.35 }));
}
export const BORSIG_MARKS = [{ n: 'Borsigturm', x: T.x, z: T.z, yaw: T.yaw, far: 3200, near: 34, make: turm }, { n: 'Borsigtor', ...GATE, far: 700, near: 26, make: tor }];
