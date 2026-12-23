// Berlin Life — marzahn/rope: the course of the cable car, 1.5 km from Kienbergpark over the Kienberg to the Gärten der Welt: where the rope hangs, how
// fast a cabin goes where, and where cabin number n is at this second. Places of the stations and of the six supports from OpenStreetMap; 64 cabins, six of
// them with a glass floor, 6 m/s on the rope, a crawl in the stations. The same second gives the same picture on every device.
import { ground } from './data.js';
import { clamp } from './lib.js';

export const CABINS = 64, LANE = 3.2, HANG = 4.55, FLOOR = 0.35, FAST = 6, SLOW = 0.42;
const A = [12343.4, -983.4], B = [11712.8, -1374.3], C = [10923.9, -1607.3], unit = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l, l]; };
const u1 = unit(A, B), u2 = unit(B, C), K0 = [A[0] - u1[0] * 14, A[1] - u1[1] * 14], G0 = [C[0] + u2[0] * 20, C[1] + u2[1] * 20], L1 = u1[2] + 14, L2 = u2[2] + 20;
export const LINE = L1 + L2, HALF = L1, DIR = { k: [u1[0], u1[1]], g: [u2[0], u2[1]] }, isGlass = n => n % 11 === 0 && n < 60;
/** Supports: [x, z, rope above the ground there]. */
export const MASTS = [[12218.1, -1060.9, 30], [11928.4, -1240.6, 34], [11788, -1327.7, 11], [11625.4, -1400.1, 15], [11359.9, -1478.4, 32], [11043, -1571.9, 22]];
export const STATIONS = {
  k: { name: 'Kienbergpark', x: 12356.5, z: -972.5, s: 8, out: [12331, -992], line: 'Down here the U5, up there the view.' }, w: { name: 'Wolkenhain', x: 11712, z: -1373.5, s: L1, out: [11738, -1384], line: 'Top station. Three minutes on foot to the cloud on legs.' }, g: { name: 'Gärten der Welt', x: 10893, z: -1615, s: LINE - 10, out: [10940, -1622], line: 'The gardens begin at the end of the platform.' },
};
const along = (p, o, u) => (p[0] - o[0]) * u[0] + (p[1] - o[1]) * u[1], Y = k => ground(STATIONS[k].x, STATIONS[k].z) + FLOOR + HANG;
let T = null;
/** Everything worked out once: rope heights, one point per metre of the loop, the second at which a cabin passes it. */
function table() {
  if (T) return T; const sup = [[0, Y('k')], [17, Y('k')], ...MASTS.map((m, i) => [i < 3 ? along(m, K0, u1) : L1 + along(m, B, u2), ground(m[0], m[1]) + m[2]])]; sup.splice(5, 0, [L1 - 26, Y('w')], [L1 + 30, Y('w')]); sup.push([LINE - 22, Y('g')], [LINE, Y('g')]);
  const rope = s => { s = clamp(s, 0, LINE); let i = 1; while (i < sup.length - 1 && sup[i][0] < s) i++; const [a, ya] = sup[i - 1], [b, yb] = sup[i], w = b - a, k = (s - a) / w; return ya + (yb - ya) * k - (w > 40 ? 0.9 * (w / 100) ** 2 * 4 * k * (1 - k) : 0); };
  const mid = s => { if (s < L1 - 10) return [K0[0] + u1[0] * s, K0[1] + u1[1] * s, u1[0], u1[1]]; if (s > L1 + 10) return [B[0] + u2[0] * (s - L1), B[1] + u2[1] * (s - L1), u2[0], u2[1]]; const t = (s - L1 + 10) / 20, p = [B[0] - u1[0] * 10, B[1] - u1[1] * 10], q = [B[0] + u2[0] * 10, B[1] + u2[1] * 10], f = i => (1 - t) ** 2 * p[i] + 2 * t * (1 - t) * B[i] + t * t * q[i], dx = u1[0] * (1 - t) + u2[0] * t, dz = u1[1] * (1 - t) + u2[1] * t, l = Math.hypot(dx, dz); return [f(0), f(1), dx / l, dz / l]; };
  const X = [], Z = [], H = [], S = [], E = [], put = (x, z, y, s, back) => { X.push(x); Z.push(z); H.push(y); S.push(s); E.push(back); }, N = Math.round(LINE), R = 10;
  for (let i = 0; i <= N; i++) { const s = i / N * LINE, [x, z, a, b] = mid(s); put(x - b * LANE, z + a * LANE, rope(s), s, 0); } { const [x, z, a, b] = mid(LINE); for (let i = 1; i < R; i++) { const w = i / R * Math.PI, c = Math.cos(w) * LANE, e = Math.sin(w) * LANE; put(x - b * c + a * e, z + a * c + b * e, rope(LINE), LINE, 0); } }
  for (let i = N; i >= 0; i--) { const s = i / N * LINE, [x, z, a, b] = mid(s); put(x + b * LANE, z - a * LANE, rope(s), s, 1); } { const [x, z, a, b] = mid(0); for (let i = 1; i < R; i++) { const w = i / R * Math.PI, c = Math.cos(w) * LANE, e = Math.sin(w) * LANE; put(x + b * c - a * e, z - a * c - b * e, rope(0), 0, 1); } }
  const zone = [[-9, 13], [L1 - 12, L1 + 12], [LINE - 15, LINE + 9]], v = s => { let d = 1e9; for (const [a, b] of zone) d = Math.min(d, s < a ? a - s : s > b ? s - b : 0); return Math.min(FAST, Math.sqrt(SLOW * SLOW + 1.8 * d)); }, n = X.length, t = [0]; for (let i = 0; i < n; i++) { const j = (i + 1) % n; t.push(t[i] + Math.hypot(X[j] - X[i], Z[j] - Z[i]) / ((v(S[i]) + v(S[j])) / 2)); }
  return (T = { sup, rope, mid, X, Z, H, S, E, t, n, all: t[n] });
}
export const rope = s => table().rope(s), middle = s => table().mid(s), loop = () => table().all;
/** Cabin n at second `sec` → o: { x, z, y (rope, metres above the sea), dx, dz, s (metres from Kienbergpark), back (1 = towards Kienbergpark), v }. */
export function cabin(n, sec, o = {}) {
  const q = table(), w = ((sec / q.all + n / CABINS) % 1) * q.all; let a = 0, b = q.n; while (b - a > 1) { const m = (a + b) >> 1; if (q.t[m] <= w) a = m; else b = m; } const j = (a + 1) % q.n, k = (w - q.t[a]) / (q.t[a + 1] - q.t[a]), dx = q.X[j] - q.X[a], dz = q.Z[j] - q.Z[a], l = Math.hypot(dx, dz) || 1;
  o.x = q.X[a] + dx * k; o.z = q.Z[a] + dz * k; o.y = q.H[a] + (q.H[j] - q.H[a]) * k; o.dx = dx / l; o.dz = dz / l; o.s = q.S[a] + (q.S[j] - q.S[a]) * k; o.back = q.E[a]; o.v = l / (q.t[a + 1] - q.t[a]); return o;
}
/** Which station the cabin is crawling through now, or null. */
export const inside = s => (s < 13 ? 'k' : s > LINE - 15 ? 'g' : Math.abs(s - L1) < 12 ? 'w' : null);
