// Berlin Life — savignyplatz/platz: the two halves of the square as a garden of 1926 (Erwin Barth): borders of shrubs and flowers inside the lawn fences, arbours of trellis with a bench in
// them, a paved round for the south half (the north has one in the city data), the corner of the garden volunteers with water butt and tools.
// The bronze of the boy with the goat is left out: its place could not be checked.
//   HU, HW, HF = where the fences of the city stand (sides, Kantstraße, far side). Local axes of a half: u along the Kantstraße to the east, w away from the Kantstraße. H.s = the south half, H.n = the north half.
//   JOBS     four beds to look after, one after the other (live.js), BUTT where the tools are      PWALLS()  what you bump into      Tend  what your work looks like
import { Kits, frame, PI, TAU, rnd, drop, bush } from './lib.js';
import { Build, M, THREE, sign, put } from '../kit.js';
import { season } from '../../state/Season.js';

const Y = -0.112, HU = 23.1, HW = 11.3, HF = 14.7, half = (x, z, m) => { const F = frame(x, z, Y); return { x, z, m, to: (u, w) => F.to(u, w * m) }; };
export const H = { n: half(-5857.2, 1350.7, -1), s: half(-5864.1, 1407.3, 1) };
/** Arbours: half, u, w, turned (0 = open towards the Kantstraße, ±1 = open to the east or west). */
const LAUBEN = [['n', -12.5, 19.8, 0], ['n', 15.5, 19.8, 0], ['n', -28.6, 3, 1], ['s', -14.5, 20.4, 0], ['s', 3.5, 20.4, 0], ['s', -28.6, 5.6, 1]], GREEN = ['#4a6338', '#587043', '#435a35', '#637a48'];
const faces = (m, t) => Y + (t ? PI / 2 * t : m > 0 ? PI : 0);
/** What is in flower. */
const bloom = () => { const m = season.month; return m === 4 || m === 5 ? ['#c8372f', '#e6c33c', '#efe9dc', '#b04a78'] : m > 5 && m < 9 ? ['#c25a78', '#4f62a8', '#eee6d6', '#b5342f', '#8a5aa0'] : m === 9 || m === 10 ? ['#7a5a9a', '#d8a234', '#a8483a'] : []; };

function laube(K, h, u, w, t) {
  const [x, z] = h.to(u, w), a = faces(h.m, t), p = K.p, s = K.s, G = '#4d5e52', G2 = '#435349'; for (const k of [p, s]) k.at(x - K.x, 0, z - K.z, a);
  s.box('#9a9384', 3.2, 0.15, 2.2, 0, 0, 0.25); for (const e of [-1, 1]) { for (const d of [-0.7, 0.75]) p.box(G, 0.1, 2.35, 0.1, e * 1.4, 0.16, d); for (let i = 1; i < 5; i++) p.box(G2, 0.035, 2.1, 0.035, e * 1.4, 0.3, -0.7 + i * 0.29); for (let i = 0; i < 7; i++) p.box(G2, 0.03, 0.035, 1.45, e * 1.4, 0.35 + i * 0.31, 0.02); p.box(G, 0.12, 0.12, 1.9, e * 1.4, 2.5, 0.05); }
  for (let i = 1; i < 11; i++) p.box(G2, 0.035, 2.1, 0.035, -1.4 + i * 0.255, 0.3, -0.72); for (let i = 0; i < 7; i++) p.box(G2, 2.8, 0.035, 0.03, 0, 0.35 + i * 0.31, -0.7); for (let i = 0; i < 9; i++) p.box(G, 3.3, 0.05, 0.05, 0, 2.62, -0.8 + i * 0.21);
  for (let i = 0; i < 3; i++) p.box('#b9a27c', 2.3, 0.045, 0.12, 0, 0.6, -0.42 + i * 0.15).box('#b9a27c', 2.3, 0.1, 0.035, 0, 0.76 + i * 0.15, -0.55); for (const e of [-0.95, 0, 0.95]) p.box('#3a3f3c', 0.06, 0.45, 0.42, e, 0.16, -0.3);
  const F = bloom(), D = season.month > 10 || season.month < 4; for (let i = 0; i < 9; i++) { const q = rnd(i, x), ex = i < 5 ? -1.2 + i * 0.6 : (i % 2 ? -1.45 : 1.45), y = i < 5 ? 2.68 : 0.6 + (i - 5) * 0.5, ez = i < 5 ? -0.5 + q * 0.7 : -0.5 + q * 0.5; bush(s, D ? '#5d5240' : GREEN[i % 4], ex, y, ez, D ? 0.16 : 0.32 + q * 0.14, i + x, 0.75); if (i % 2 && F.length) for (let j = 0; j < 4; j++) p.add(new THREE.TetrahedronGeometry(0.075), F[2], ex + (rnd(i, j) - 0.5) * 0.7, y + 0.2 + rnd(j, i) * 0.14, ez + 0.3); }
  for (const k of [p, s]) k.at();
}
/** A strip of border: box in front, shrubs and flowers behind. A and B in local metres. */
function border(K, h, A, B, seed) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.round(L / 1.25), F = bloom(), D = season.month > 10 || season.month < 4, a = Math.atan2(B[0] - A[0], B[1] - A[1]), [mx, mz] = h.to((A[0] + B[0]) / 2, (A[1] + B[1]) / 2), P = h.to(...A), Q = h.to(...B), W = Math.atan2(-(Q[1] - P[1]), Q[0] - P[0]); void a; K.s.box('#3c3026', L, 0.16, 1.8, mx - K.x, 0.02, mz - K.z, W);
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, q = rnd(i, seed), x = P[0] + (Q[0] - P[0]) * t - K.x, z = P[1] + (Q[1] - P[1]) * t - K.z, o = (q - 0.5) * 0.9, r = 0.34 + rnd(seed, i) * 0.3, X = x + Math.sin(W) * o, Z = z + Math.cos(W) * o; if (D && i % 3) { bush(K.s, '#6a5a42', X, 0.14, Z, r * 0.5, i + seed, 0.8); continue; } bush(K.s, GREEN[(i + seed) % 4], X, 0.14, Z, r, i + seed, 0.7 + q * 0.5);
    if (F.length && q > 0.25) { const c = F[(i >> 2) % F.length], tall = (i >> 2) % 3 === 1; for (let j = 0; j < 7; j++) { const b = j * 0.9 + q * 6, R = r * (0.4 + rnd(j, i) * 0.6), y = (tall ? 0.75 : 0.3) + r * 0.6 + rnd(i, j, 2) * (tall ? 0.45 : 0.18); K.p.add(tall ? new THREE.ConeGeometry(0.055, 0.34, 4, 1, true) : new THREE.TetrahedronGeometry(0.085), c, X + Math.cos(b) * R, y, Z + Math.sin(b) * R); } } }
}
const bench = (K, h, u, w, t = 0) => { const [x, z] = h.to(u, w), p = K.p; p.at(x - K.x, 0.1, z - K.z, faces(h.m, t)); for (let i = 0; i < 4; i++) p.box('#8a6a44', 1.9, 0.045, 0.1, 0, 0.42, -0.2 + i * 0.13).box('#8a6a44', 1.9, 0.1, 0.04, 0, 0.55 + i * 0.13, -0.28 - i * 0.02); for (const e of [-0.75, 0.75]) p.box('#2f3533', 0.06, 0.42, 0.5, e, 0, -0.02).box('#2f3533', 0.05, 0.6, 0.05, e, 0.42, -0.34); p.at(); };

/** The corner of the volunteers: water butt, box of tools, broom, a board. */
export const BUTT = [-5877.4, 1433.6];
function corner(K, g) { const [x, z] = [BUTT[0] - K.x, BUTT[1] - K.z], p = K.p; p.cyl('#3f5a48', 0.34, 0.38, 0.95, x, 0.1, z, 16).cyl('#22302a', 0.35, 0.35, 0.02, x, 1.02, z, 16).box('#7a6448', 1.5, 0.62, 0.62, x + 1.35, 0.1, z + 0.1, Y).box('#5d4b36', 1.6, 0.06, 0.72, x + 1.35, 0.72, z + 0.1, Y); for (let i = 0; i < 3; i++) p.cyl('#6f7f78', 0.13, 0.15, 0.26, x - 0.75 - (i % 2) * 0.1, 0.1, z - 0.2 + i * 0.36, 12).bar('#6f7f78', [x - 0.63, 0.2, z - 0.2 + i * 0.36], [x - 0.42, 0.42, z - 0.2 + i * 0.36], 0.03); p.bar('#a88a5c', [x + 2.35, 0.1, z + 0.4], [x + 2.2, 1.6, z + 0.55], 0.035).box('#8a5a30', 0.4, 0.22, 0.07, x + 2.36, 0.1, z + 0.4); for (const e of [-0.55, 0.55]) p.box('#5d4b36', 0.07, 1.5, 0.07, x + 1.35 + e, 0.1, z + 0.75); g.add(put(sign('GIESSGEMEINSCHAFT\nSAVIGNYPLATZ', 1.6, 0.5, { color: '#f1ead8', bg: '#3d5a48', day: 0.1, night: 0.2, pad: 0.2 }), x + 1.35, 1.38, z + 0.7, PI + Y)); }

function make(id) { return function (g) {
  const h = H[id], K = new Kits(h.x, h.z), s = K.s, y = -(HU - 1.3); border(K, h, [y, -9.6], [y, 8.2], 3); border(K, h, [-y, -9.6], [-y, 8.2], 7); border(K, h, [-18.6, HF - 1.4], [18.6, HF - 1.4], 11);
  for (const [i, u, w, t] of LAUBEN) if (i === id) laube(K, h, u, w, t);
  if (id === 's') { s.at(0, 0, 0, Y); const C = '#aaa394', E = '#8b857a'; for (const [x0, x1, z0, z1] of [[-HU - 4, -HU - 0.4, -11, 18.6], [-HU - 0.4, HU + 0.4, HF + 0.5, 18.6], [HU + 0.4, HU + 3.4, -11, 18.6]]) s.box(C, x1 - x0, 0.125, z1 - z0, (x0 + x1) / 2, 0, (z0 + z1) / 2); for (const [x0, x1, z0, z1] of [[-HU - 4.15, -HU - 4, -11, 18.75], [-HU - 4, HU + 3.4, 18.6, 18.75], [HU + 3.4, HU + 3.55, -11, 18.75]]) s.box(E, x1 - x0, 0.14, z1 - z0, (x0 + x1) / 2, 0, (z0 + z1) / 2); s.at(); bench(K, h, 15, 19.3); bench(K, h, -HU - 5, -3, 1); corner(K, g); } else { bench(K, h, 1.5, 17.6); bench(K, h, -HU - 5, -4.5, 1); }
  K.into(g);
}; }
export const PLATZ = [{ n: 'Savignyplatz, Nordhälfte', x: H.n.x, z: H.n.z, yaw: 0, far: 300, near: 1, make: make('n') }, { n: 'Savignyplatz, Südhälfte', x: H.s.x, z: H.s.z, yaw: 0, far: 300, near: 1, make: make('s') }];
/** Seats in the arbours: where you stand and which way you look. */
export const SEATS = LAUBEN.map(([i, u, w, t]) => { const h = H[i], a = faces(h.m, t), [x, z] = h.to(u, w); return [x + Math.sin(a) * 1.7, z + Math.cos(a) * 1.7, a, x, z]; });
export const PWALLS = () => [...LAUBEN.map(([i, u, w, t]) => { const h = H[i], F = frame(...h.to(u, w), faces(h.m, t)); return [[-1.5, 0.8, -1.5, -0.8], [-1.5, -0.8, 1.5, -0.8], [1.5, -0.8, 1.5, 0.8], [-1.2, -0.05, 1.2, -0.05]].map(([a, b, c, d]) => [...F.to(a, b), ...F.to(c, d)]); }).flat(), [BUTT[0] - 0.9, BUTT[1], BUTT[0] + 2.2, BUTT[1] + 0.2]];

/** Beds that need somebody: where you stand, and the middle of the bed. */
export const JOBS = [[-HU - 1.6, -1, -HU + 1.3, -1], [-12, HF + 1.8, -12, HF - 1.4], [9, HF + 1.8, 9, HF - 1.4], [HU + 1.6, 1, HU - 1.3, 1]].map(([a, b, c, d]) => [...H.s.to(a, b), ...H.s.to(c, d)]);
/** Spring and summer: water · autumn: leaves · winter: fir branches over the roses. */
export const work = () => (season.month >= 4 && season.month <= 9 ? 'water' : season.month < 12 && season.month > 9 ? 'rake' : 'cover');
export class Tend {
  constructor(root) { this.root = root; this.g = null; this.k = ''; }
  show(n, kind) { const key = n + kind; if (key === this.k) return; this.k = key; drop(this.g); this.g = null; if (!n) return; const s = new Build(), g = this.g = new THREE.Group(); JOBS.slice(0, n).forEach(([, , x, z], j) => { for (let i = 0; i < 14; i++) { const X = x + (rnd(i, j) - 0.5) * 2.6, Z = z + (rnd(j, i, 3) - 0.5) * 1.5, a = rnd(i, j, 5) * TAU; if (kind === 'water') s.add(new THREE.CylinderGeometry(0.3, 0.3, 0.012, 9), '#241a12', X, 0.19, Z); else if (kind === 'rake') s.add(new THREE.OctahedronGeometry(0.16).scale(1, 0.4, 1), ['#a86a2c', '#8a4a24', '#c08a3a'][i % 3], x + Math.cos(a) * rnd(i) * 0.7, 0.2 + rnd(i, 1) * 0.35, z + Math.sin(a) * rnd(i) * 0.7); else s.add(new THREE.ConeGeometry(0.2, 1, 5).scale(1, 1, 0.3).rotateX(PI / 2 - 0.35).rotateY(a), ['#2c4430', '#36523a'][i % 2], X, 0.36, Z); } }); g.add(s.mesh(M.stone())); this.root.add(g); }
  drop() { drop(this.g); this.g = null; this.k = ''; }
}
