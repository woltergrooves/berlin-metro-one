// Berlin Life — CutMesh (22 Dec 2026): a railway cutting in one tile (runs in CityWorker; depths from CityCuts.js).
// The ground is painted flat; where a track lies deep the ground is left open and you look down on slopes, ballast and tracks. Streets, pavements,
// paths and big houses stay up: they become the deck of a bridge, with an edge and an underside. Along every edge runs a fence you cannot cross.
//   → { open: 500×500 (1 = no ground), tex: the same with soft edges, mesh: { p, q, s, i }, edges: [x0, z0, x1, z1 …], fence, depth(x, z), sink: per building }
import { Cuts, DEEP } from './CityCuts.js';

const N = 500;
export function cutTile(ti, tj, nav, platforms, houses, road = null) {   // road(x, z): the sunken A100 beside it (Dips.js) = its depth, 0 where there is none (below 0 where it goes up: nothing to do with the cutting)
  if (!Cuts.has(ti, tj)) return null; const X = ti * N, Z = tj * N, D = new Float32Array(N * N), open = new Uint8Array(N * N), plat = new Uint8Array(N * N); let any = 0;
  for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) { const d = Cuts.at(X + x + 0.5, Z + z + 0.5); D[z * N + x] = d; if (d < DEEP) any++; } if (any < 60) return null;
  for (const p of platforms || []) { if (p[0] || p[1]) continue; const q = []; for (let i = 3; i + 1 < p.length; i += 2) q.push([p[i] / 40 + 250, p[i + 1] / 40 + 250]); const x0 = Math.max(0, Math.floor(Math.min(...q.map(a => a[0]))) - 1), x1 = Math.min(N - 1, Math.ceil(Math.max(...q.map(a => a[0]))) + 1), z0 = Math.max(0, Math.floor(Math.min(...q.map(a => a[1]))) - 1), z1 = Math.min(N - 1, Math.ceil(Math.max(...q.map(a => a[1]))) + 1);
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if (q[i][1] > z + 0.5 !== q[j][1] > z + 0.5 && x + 0.5 < (q[j][0] - q[i][0]) * (z + 0.5 - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) c = !c; if (c) plat[z * N + x] = 1; } }
  const deck = k => { const n = nav[k]; return !plat[k] && (n === 1 || n === 2 || n === 3 || n === 4 || n === 6); };
  for (let k = 0; k < N * N; k++) open[k] = D[k] < DEEP && !deck(k) ? 1 : 0;
  // Small islands (a hut or a bit of pavement between the tracks) are down there as well; so are tiny holes left out
  const seen = new Uint8Array(N * N), st = []; for (let k = 0; k < N * N; k++) {
    if (seen[k] || D[k] >= DEEP) continue; const v = open[k], list = [k]; seen[k] = 1; st.push(k); let edge = false; while (st.length) { const c = st.pop(), x = c % N, z = c / N | 0; if (!x || !z || x === N - 1 || z === N - 1) edge = true; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X1 = x + a, Z1 = z + b; if (X1 < 0 || Z1 < 0 || X1 >= N || Z1 >= N) continue; const q = Z1 * N + X1; if (seen[q]) continue; if (D[q] >= DEEP) { if (!v) edge = true; continue; } if (open[q] !== v) continue; seen[q] = 1; list.push(q); st.push(q); } }
    if (!edge && list.length < (v ? 40 : 700)) for (const c of list) open[c] = v ? 0 : 1;
  }
  const M = new Float32Array(N * N), T = new Float32Array(N * N), cl = v => (v < 0 ? 0 : v > N - 1 ? N - 1 : v); for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) T[z * N + x] = (open[z * N + cl(x - 1)] + open[z * N + x] * 2 + open[z * N + cl(x + 1)]) / 4; for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) M[z * N + x] = (T[cl(z - 1) * N + x] + T[z * N + x] * 2 + T[cl(z + 1) * N + x]) / 4;
  const tex = new Uint8Array(N * N); for (let k = 0; k < N * N; k++) { tex[k] = M[k] * 255; open[k] = M[k] > 0.5 ? 1 : 0; }
  const m = { p: [], q: [], s: [], i: [] }, v = (x, y, z, nx, ny, nz, s) => { m.p.push(x - 250, y, z - 250); m.q.push(nx * 127, ny * 127, nz * 127, 0); return m.s.push(s) - 1; };
  // Slopes and bed: a net of 4 m on the depths themselves
  const G = N / 4 + 1, H = new Float32Array(G * G), tr = new Float32Array(G * G), id = new Int32Array(G * G).fill(-1); for (let z = 0; z < G; z++) for (let x = 0; x < G; x++) { H[z * G + x] = Cuts.at(X + x * 4, Z + z * 4); tr[z * G + x] = Cuts.track(X + x * 4 + 0.01, Z + z * 4 + 0.01) ? 1 : 0; }
  const inR = new Uint8Array(G * G); if (road) for (let k = 0; k < G * G; k++) { const x = X + (k % G) * 4, z = Z + (k / G | 0) * 4; let d = tr[k] ? 0 : road(x, z); if (d > 0) inR[k] = 1; else if (!tr[k]) for (const [a, b] of [[4, 0], [-4, 0], [0, 4], [0, -4], [4, 4], [-4, 4], [4, -4], [-4, -4]]) d = Math.max(d, road(x + a, z + b)); if (d > 0) { H[k] = Math.min(H[k], -d - 0.5); } }
  const vert = (x, z) => { const k = z * G + x; if (id[k] >= 0) return id[k]; const gx = (Cuts.at(X + x * 4 + 3, Z + z * 4) - Cuts.at(X + x * 4 - 3, Z + z * 4)) / 6, gz = (Cuts.at(X + x * 4, Z + z * 4 + 3) - Cuts.at(X + x * 4, Z + z * 4 - 3)) / 6, l = Math.hypot(gx, 1, gz); return (id[k] = v(x * 4, H[k] - 0.05 - tr[k] * 0.16, z * 4, -gx / l, 1 / l, -gz / l, tr[k] * 0.5)); };
  for (let z = 0; z < G - 1; z++) for (let x = 0; x < G - 1; x++) { const k = z * G + x; if (Math.min(H[k], H[k + 1], H[k + G], H[k + G + 1]) > -0.02 || (inR[k] && inR[k + 1] && inR[k + G] && inR[k + G + 1])) continue; const a = vert(x, z), b = vert(x + 1, z), c = vert(x + 1, z + 1), d = vert(x, z + 1); if (Math.abs(H[k] - H[k + G + 1]) < Math.abs(H[k + 1] - H[k + G])) m.i.push(a, c, b, a, d, c); else m.i.push(a, d, b, b, d, c); }
  // Edge of the hole (marching squares, 2 m): fence, wall; the open side is to the right of p → q
  const at = (x, z) => M[cl(z) * N + cl(x)], edges = [], S = 2, wall = (p, q, top, low) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l, nz = (q[0] - p[0]) / l, a = v(p[0], low, p[1], nx, 0, nz, 1), b = v(q[0], low, q[1], nx, 0, nz, 1), c = v(q[0], top, q[1], nx, 0, nz, 1), d = v(p[0], top, p[1], nx, 0, nz, 1); m.i.push(a, b, c, a, c, d); };
  const CASE = { 1: [[3, 2]], 2: [[2, 1]], 3: [[3, 1]], 4: [[1, 0]], 5: [[3, 0], [1, 2]], 6: [[2, 0]], 7: [[3, 0]], 8: [[0, 3]], 9: [[0, 2]], 10: [[0, 1], [2, 3]], 11: [[0, 1]], 12: [[1, 3]], 13: [[1, 2]], 14: [[2, 3]] };
  for (let z = 0; z < N; z += S) for (let x = 0; x < N; x += S) {
    const a = at(x, z), b = at(x + S, z), c = at(x + S, z + S), d = at(x, z + S), k = (a > 0.5 ? 8 : 0) | (b > 0.5 ? 4 : 0) | (c > 0.5 ? 2 : 0) | (d > 0.5 ? 1 : 0), L = CASE[k]; if (!L) continue; const f = (u, w) => S * Math.max(0.02, Math.min(0.98, (0.5 - u) / (w - u || 1))), P = [[x + f(a, b), z], [x + S, z + f(b, c)], [x + f(d, c), z + S], [x, z + f(a, d)]].map(o => [o[0] + 0.5, o[1] + 0.5]);
    for (let [i, j] of L) { let p = P[i], q = P[j]; const mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2, l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 0.05) continue; let nx = -(q[1] - p[1]) / l, nz = (q[0] - p[0]) / l; if (at(Math.round(mx + nx * 1.3 - 0.5), Math.round(mz + nz * 1.3 - 0.5)) < at(Math.round(mx - nx * 1.3 - 0.5), Math.round(mz - nz * 1.3 - 0.5))) { [p, q] = [q, p]; nx = -nx; nz = -nz; }
      edges.push(p[0] - 250, p[1] - 250, q[0] - 250, q[1] - 250); const o = cl(Math.round(mz - nz * 1.2 - 0.5)) * N + cl(Math.round(mx - nx * 1.2 - 0.5)), dp = Math.min(Cuts.at(X + mx, Z + mz), D[o]); if (dp > -0.4) continue;
      const over = Cuts.track(X + mx, Z + mz) || Cuts.track(X + mx - nx * 3, Z + mz - nz * 3); wall(p, q, 0.02, over && dp < -2.5 ? -0.95 : dp - 0.5); }
  }
  // Underside of the decks
  for (let z = 1; z < N; z += 2) { let run = -1; for (let x = 0; x <= N; x += 2) { const k = z * N + Math.min(N - 1, x + 1), on = x < N && !open[k] && D[k] < -2; if (on && run < 0) run = x; if (!on && run >= 0) { const a = v(run, -0.95, z - 1, 0, -1, 0, 2), b = v(x, -0.95, z - 1, 0, -1, 0, 2), c = v(x, -0.95, z + 1, 0, -1, 0, 2), d = v(run, -0.95, z + 1, 0, -1, 0, 2); m.i.push(a, b, c, a, c, d); run = -1; } } }
  const cell = (x, z) => cl(Math.floor(z + 250)) * N + cl(Math.floor(x + 250)), sink = b => { const h = houses[b]; if (!h) return 0; const k = cell(h[0], h[1]); return open[k] && D[k] < -0.4 ? D[k] : 0; };
  return { open, tex, edges, sink, depth: (x, z) => D[cell(x, z)], isOpen: (x, z) => open[cell(x, z)] === 1, mesh: m.i.length ? { p: new Float32Array(m.p), q: new Int8Array(m.q), s: new Float32Array(m.s), i: m.s.length > 65535 ? new Uint32Array(m.i) : new Uint16Array(m.i) } : null };
}
