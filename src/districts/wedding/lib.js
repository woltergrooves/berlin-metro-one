// Berlin Life — wedding/lib: tools of this district. Faces by hand (walls with real holes in them, rough concrete), level floors on a hill, small helpers.
//   HILL   heights of the ground every 16 m around the flak tower (DGM1 of the city, the same numbers as CityHeights.js): the game draws everything on a flat map
//          and lifts every corner by the height of the ground below it, level() gives a building on a slope its straight floor back
import { M, Build, THREE } from '../kit.js';

export const PI = Math.PI, TAU = PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
/** The same number for the same place, on every device. */
export const rnd = (a, b = 0, c = 0) => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s); };
export const pick = (L, n) => L[((Math.floor(n) % L.length) + L.length) % L.length];
/** Local place of a mark → city metres, and back. */
export const world = (m, x, z) => { const c = Math.cos(m.yaw || 0), s = Math.sin(m.yaw || 0); return [m.x + x * c + z * s, m.z - x * s + z * c]; };
export const local = (m, X, Z) => { const c = Math.cos(m.yaw || 0), s = Math.sin(m.yaw || 0), x = X - m.x, z = Z - m.z; return [x * c - z * s, x * s + z * c]; };
/** yaw of eyes that look along (dx, dz). */
export const looking = (dx, dz) => Math.atan2(-dx, -dz);

const HILL = [[473,472,469,463,458,456,455,455,457,460,464,466,466,466,463,459,452,444],[471,469,464,458,453,451,450,450,452,456,461,465,468,469,469,467,462,455],[471,469,463,456,451,450,449,450,452,457,464,471,478,484,488,490,488,484],[471,469,465,458,452,450,450,453,458,468,481,494,505,512,516,517,515,514],[471,470,467,462,457,455,459,469,484,502,520,535,544,545,540,533,528,525],[472,472,471,469,468,474,488,509,533,556,575,586,588,579,562,543,532,527],[473,474,476,480,490,509,537,566,593,614,629,634,628,612,585,555,535,528],[474,478,485,497,520,554,590,621,644,660,668,667,655,634,601,562,537,528],
  [475,481,494,515,547,589,627,656,673,681,684,681,668,642,603,562,536,527],[475,483,499,524,560,602,641,669,682,686,686,683,667,635,592,554,533,526],[473,481,496,521,554,595,635,665,680,684,683,675,653,614,572,542,528,523],[469,473,484,505,535,570,609,642,662,669,666,651,622,584,550,529,521,518],[462,463,468,483,507,538,570,600,621,630,626,610,584,553,528,515,511,512],[457,456,458,465,481,506,532,554,572,580,577,564,543,522,507,501,501,505],[454,454,455,457,465,482,500,515,526,532,529,520,508,498,492,491,493,499],[453,453,454,455,458,467,478,487,492,493,492,489,486,484,483,484,487,493]];
/** Height of the ground (metres above the sea) on the Humboldthain hill. */
export function ground(x, z) { const u = clamp(x / 16 + 104, 0, 16.999), v = clamp(z / 16 + 204, 0, 14.999), i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j; return ((HILL[j][i] * (1 - f) + HILL[j][i + 1] * f) * (1 - g) + (HILL[j + 1][i] * (1 - f) + HILL[j + 1][i + 1] * f) * g) / 10; }
const v = new THREE.Vector3();
/** y in the group means: above `base` (metres above the sea). */
export function level(g, m, base) { g.traverse(o => { if (!o.isMesh || !o.geometry || o.userData.leveled) return; o.userData.leveled = true; o.updateMatrix(); const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrix); const [x, z] = world(m, v.x, v.z); p.setY(i, p.getY(i) + base - ground(x, z)); } p.needsUpdate = true; o.geometry.computeBoundingSphere(); }); return g; }

const COL = new Map(), rgb = c => { if (Array.isArray(c)) return c; let q = COL.get(c); if (!q) { const k = new THREE.Color(c); COL.set(c, (q = [k.r, k.g, k.b])); } return q; }, tint = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
/** Faces one by one, corners counter-clockwise as seen from the front. geo() fits into the list of a Build (k.g.push). */
export class Faces {
  constructor() { this.p = []; this.c = []; }
  tri(a, b, c, col, cb = col, cc = col) { this.p.push(...a, ...b, ...c); this.c.push(...rgb(col), ...rgb(cb), ...rgb(cc)); return this; }
  quad(a, b, c, d, col) { return this.tri(a, b, c, col).tri(a, c, d, col); }
  /** Flat polygon at height y, outline [[x, z], …], up = seen from above. */
  flat(P, y, col, up = true) { const T = THREE.ShapeUtils.triangulateShape(P.map(q => new THREE.Vector2(q[0], q[1])), []); for (const [a, b, c] of T) { const A = P[a], B = P[b], C = P[c], s = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]), w = (s < 0) === up, X = q => [q[0], y, q[1]]; this.tri(X(A), X(w ? B : C), X(w ? C : B), col); } return this; }
  /** A wall from a to b ([x, z]) that looks to the right of the way from a to b, from y0 to y1. holes [[u0, u1, v0, v1, arch 0|1], …] in metres along the wall and above y0.
   *  Every hole gets its reveals (deep), a pane into `glass` (or a dark back), a cross of bars and a sill. o: { col, deep, glass, pane, frame, bars [across, up], sill } */
  wall(a, b, y0, y1, holes = [], { col = '#cccccc', deep = 0.3, glass = null, pane = '#26303a', frame = '#e8e4da', bars = [2, 3], sill = null, reveal = null } = {}) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, nx = -dz, nz = dx, H = y1 - y0, P = (u, w, q = 0) => [a[0] + dx * u + nx * q, y0 + w, a[1] + dz * u + nz * q], C = rgb(col), D = reveal ? rgb(reveal) : tint(C, 0.82);
    const q4 = (p, q, r, t, c, to = this) => to.quad(t, r, q, p, c);   // the same corners the other way round
    const Q = (u0, u1, w0, w1, q, c, to = this) => { if (u1 - u0 > 1e-3 && w1 - w0 > 1e-3) to.quad(P(u0, w0, q), P(u1, w0, q), P(u1, w1, q), P(u0, w1, q), c); };
    const rows = new Map(); for (const h of holes) { const k = h[2].toFixed(2) + '|' + h[3].toFixed(2); if (!rows.has(k)) rows.set(k, []); rows.get(k).push(h); } const R = [...rows.values()].sort((p, q) => p[0][2] - q[0][2]); let y = 0;
    for (const r of R) { const [, , w0, w1] = r[0]; Q(0, L, y, w0, 0, C); let u = 0; for (const h of r.sort((p, q) => p[0] - q[0])) { Q(u, h[0], w0, w1, 0, C); u = h[1]; } Q(u, L, w0, w1, 0, C); y = w1; } Q(0, L, y, H, 0, C);
    for (const [u0, u1, w0, w1, arch] of holes) {
      const m = (u0 + u1) / 2, r = (u1 - u0) / 2, ws = arch ? Math.max(w0, w1 - r) : w1, k = r && arch ? (w1 - ws) / r : 0, bk = -deep, T = glass || this, pc = glass ? pane : '#14161a';
      this.quad(P(u0, w0, 0), P(u0, w0, bk), P(u0, ws, bk), P(u0, ws, 0), D).quad(P(u1, w0, bk), P(u1, w0, 0), P(u1, ws, 0), P(u1, ws, bk), D).quad(P(u1, w0, 0), P(u1, w0, bk), P(u0, w0, bk), P(u0, w0, 0), tint(D, 1.1)); Q(u0, u1, w0, ws, bk, pc, T);
      if (arch) { const N = 8; for (let i = 0; i < N; i++) { const t0 = PI * i / N, t1 = PI * (i + 1) / N, A = [m - Math.cos(t0) * r, ws + Math.sin(t0) * r * k], B = [m - Math.cos(t1) * r, ws + Math.sin(t1) * r * k]; q4(P(B[0], B[1]), P(A[0], A[1]), P(A[0], w1), P(B[0], w1), C); q4(P(B[0], B[1], bk), P(A[0], A[1], bk), P(A[0], A[1]), P(B[0], B[1]), D); T.tri(P(A[0], A[1], bk), P(B[0], B[1], bk), P(m, ws, bk), pc); } } else q4(P(u1, w1, bk), P(u0, w1, bk), P(u0, w1, 0), P(u1, w1, 0), tint(D, 0.8));
      if (frame) { const [n, o] = bars, t = 0.045, f = bk + 0.04; for (let i = 1; i < n; i++) { const u = u0 + (u1 - u0) * i / n, top = arch ? ws + Math.sqrt(Math.max(0, 1 - ((u - m) / r) ** 2)) * r * k : ws; Q(u - t, u + t, w0, top, f, frame); } for (let i = 1; i < o; i++) Q(u0, u1, w0 + (ws - w0) * i / o - t, w0 + (ws - w0) * i / o + t, f, frame); for (const [p, q, e, g] of [[u0, u0 + 0.07, w0, ws], [u1 - 0.07, u1, w0, ws], [u0, u1, w0, w0 + 0.08], [u0, u1, ws - (arch ? 0.05 : 0.08), ws + (arch ? 0.05 : 0)]]) Q(p, q, e, g, f + 0.01, frame); }
      if (sill) { const s = rgb(sill), e = 0.12, h = 0.14; q4(P(u1 + 0.12, w0 - h, e), P(u0 - 0.12, w0 - h, e), P(u0 - 0.12, w0, e), P(u1 + 0.12, w0, e), s); q4(P(u1 + 0.12, w0, e), P(u0 - 0.12, w0, e), P(u0 - 0.12, w0, -0.02), P(u1 + 0.12, w0, -0.02), s); q4(P(u0 - 0.12, w0 - h, 0), P(u0 - 0.12, w0 - h, e), P(u1 + 0.12, w0 - h, e), P(u1 + 0.12, w0 - h, 0), tint(s, 0.6)); }
    } return this;
  }
  /** Rough skin between lines of points (rows of [x, y, z], all equally long): concrete, rubble, a grassy bank. shade(x, y, z) → colour. */
  skin(rows, amp, shade) { const J = p => { const a = Math.round(p[0] * 5), b = Math.round(p[1] * 5), c = Math.round(p[2] * 5); return [p[0] + (rnd(a, b, c) - 0.5) * amp, p[1] + (rnd(b, c, a) - 0.5) * amp * 0.7, p[2] + (rnd(c, a, b) - 0.5) * amp]; }; const R = rows.map(r => r.map(J)), S = rows.map(r => r.map(p => shade(...p))); for (let i = 0; i + 1 < R.length; i++) for (let j = 0; j + 1 < R[i].length; j++) this.tri(R[i][j], R[i][j + 1], R[i + 1][j + 1], S[i][j], S[i][j + 1], S[i + 1][j + 1]).tri(R[i][j], R[i + 1][j + 1], R[i + 1][j], S[i][j], S[i + 1][j + 1], S[i + 1][j]); return this; }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.c), 3)); g.computeVertexNormals(); this.p = []; this.c = []; return g; }
}
/** n equal windows w × h in a row (or several rows) on a wall of length L: for the holes of Faces.wall. rows = [[sill, height, arch], …] */
export const bays = (L, n, w, rows, { from = 0, to = L, skip = null } = {}) => { const H = []; rows.forEach(([y, h, arch = 0, ww = w], j) => { for (let i = 0; i < n; i++) { if (skip?.(i, j)) continue; const m = from + (to - from) * (i + 0.5) / n; H.push([m - ww / 2, m + ww / 2, y, y + h, arch]); } }); return H; };
/** Faces and boxes of one material → one mesh. */
export const join = (k, f, mat, shadow = true) => { if (f && f.p.length) k.g.push(f.geo()); return k.mesh(mat, shadow); };
/** Hipped roof over an outline of a rectangle w × d (centre x, z), eaves at y, h high; over = how far it sticks out. */
export function hip(F, col, w, d, x, y, z, h, over = 0.6) { const W = w / 2 + over, D = d / 2 + over, r = Math.max(0, W - D), q = Math.max(0, D - W), A = [x - W, y, z - D], B = [x + W, y, z - D], C = [x + W, y, z + D], E = [x - W, y, z + D], R0 = w >= d ? [x - r, y + h, z] : [x, y + h, z - q], R1 = w >= d ? [x + r, y + h, z] : [x, y + h, z + q]; if (w >= d) F.quad(E, C, R1, R0, col).quad(B, A, R0, R1, col).tri(C, B, R1, col).tri(A, E, R0, col); else F.quad(C, B, R0, R1, col).quad(A, E, R1, R0, col).tri(E, C, R1, col).tri(B, A, R0, col); F.quad(A, B, C, E, tint(rgb(col), 0.5)); return F; }
export const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
/** Length along a line [[x, z], …] and the place at s metres. */
export function path(P) { const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const L = S[S.length - 1]; return { P, S, L, at(s) { s = clamp(s, 0, L); let i = 1; while (i < P.length - 1 && S[i] < s) i++; const k = (s - S[i - 1]) / (S[i] - S[i - 1] || 1), dx = P[i][0] - P[i - 1][0], dz = P[i][1] - P[i - 1][1], d = Math.hypot(dx, dz) || 1; return { x: P[i - 1][0] + dx * k, z: P[i - 1][1] + dz * k, dx: dx / d, dz: dz / d }; } }; }
/** The nearest place on a line: { d, x, z, s }. */
export function nearest(P, x, z) { let b = { d: 1e9 }, s = 0; for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], dx = P[i][0] - ax, dz = P[i][1] - az, l = dx * dx + dz * dz || 1, k = clamp(((x - ax) * dx + (z - az) * dz) / l), X = ax + dx * k, Z = az + dz * k, d = Math.hypot(X - x, Z - z), n = Math.sqrt(l); if (d < b.d) b = { d, x: X, z: Z, s: s + n * k }; s += n; } return b; }
export const inside = (P, x, z) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) r = !r; return r; };
/** The surveyed trees that would grow through a building made by hand: they get height 0 (only on this device's copy of the tile). */
export function clearTrees(S, x, z, r, test) { const seen = new Set(); let n = 0; for (const [a, b] of [[-r, -r], [r, -r], [-r, r], [r, r], [0, 0]]) { const t = S.tileAt(x + a, z + b); if (!t?.treeA || seen.has(t)) continue; seen.add(t); const A = t.treeA; let hit = false; for (let i = 0; i < A.length; i += 4) if (A[i + 2] > 0.02 && Math.abs(A[i] + t.cx - x) < r && Math.abs(A[i + 1] + t.cz - z) < r && test(A[i] + t.cx, A[i + 1] + t.cz)) { A[i + 2] = 0.01; A[i + 3] = 0.01; hit = true; n++; } if (hit) t.root?.traverse(o => { if (o.name === 'City_Trees' && o.geometry.attributes.iA) o.geometry.attributes.iA.needsUpdate = true; }); } return n; }
export { M, Build, THREE };
