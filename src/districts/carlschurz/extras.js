// Berlin Life — carlschurz/extras: what is special about single houses: the onion dome of 53, the portal and the eyebrows of the school, the pediment and the stone gateway of the post office, the glass bow of 12, the fronts of the department store, the round roof of the U-Bahn stairs. c: docs/STREETS.md.
//   Everything along a wall: P(e, u, d) = u metres along it (left to right as you face it), d in front of it.
import { Build, M } from '../kit.js';
import { edge } from '../street.js';

const PI = Math.PI, P = (e, u, d = 0) => [e.a[0] + e.t[0] * u + e.n[0] * d, e.a[1] + e.t[1] * u + e.n[1] * d];
/** Another front on a part of a wall. */
const patch = (c, e, u0, u1, y0, y1, col, style, o = {}, d = 0.06) => c.f.wall(P(e, u0, d), P(e, u1, d), y0, y1, col, style, o);
/** Half a circle or a flat bow: points for a prism, open side below. */
const bow = (w, h, n = 14) => Array.from({ length: n + 1 }, (_, i) => [Math.cos(i / n * PI) * w / 2, Math.sin(i / n * PI) * h]);

/** Four walls, a hip roof: u0 to u1, v0 to v1 in the grid of the wing. */
function wing(c) {
  const T = [0.744, 0.668], G = (u, v) => c.at(-14005.6 + T[0] * u + T[1] * v, -2129.9 + T[1] * u - T[0] * v), E = 16.6, W = '#a79a86', L = '#bdb19b', R = '#cc6243';
  const house = (u0, u1, v0, v1, top, hip0, hip1) => {
    const q = [G(u0, v0), G(u1, v0), G(u1, v1), G(u0, v1)], m = (v0 + v1) / 2, o = 0.5, a = [G(u0 - o, v0 - o), G(u1 + o, v0 - o), G(u1 + o, v1 + o), G(u0 - o, v1 + o)].map(p => [p[0], E, p[1]]), [r0, r1] = [G(u0 + hip0, m), G(u1 - hip1, m)].map(p => [p[0], top, p[1]]);
    q.forEach((p, i) => { const n = q[(i + 1) % 4], e = edge(n, p), mx = (e.a[0] + e.b[0]) / 2 + e.n[0], mz = (e.a[1] + e.b[1]) / 2 + e.n[1], cx = (q[0][0] + q[2][0]) / 2, cz = (q[0][1] + q[2][1]) / 2, w = Math.hypot(mx - cx, mz - cz) > Math.hypot(mx - 2 * e.n[0] - cx, mz - 2 * e.n[1] - cz) ? e : edge(p, n); c.f.wall(w.a, w.b, 0, 4.4, '#938775', 'foot', { st: 4.4, bay: 3 }); c.f.wall(w.a, w.b, 4.4, E, W, 'police', { st: 4.05 }); c.r.on(w, -0.1, w.l + 0.1, 4.3, 4.6, 0.16, L); c.r.on(w, -0.4, w.l + 0.4, E - 0.45, E + 0.04, 0.45, L); });
    c.f.face([a[0], a[1], r1, r0], R, 'pan'); c.f.face([a[2], a[3], r0, r1], R, 'pan'); c.f.face([a[1], a[2], r1], R, 'pan'); c.f.face([a[3], a[0], r0], R, 'pan');
  };
  // behind the store: a wall that the survey forgot in the house at the corner of Mauerstraße
  c.f.wall(c.at(-13918.9, -2122.6), c.at(-13923.4, -2118.1), 3.3, 18.9, '#e4dfd2', 'yard', { st: 3.1 }); c.f.wall(c.at(-13923.4, -2118.1), c.at(-13918.9, -2122.6), 3.3, 18.9, '#e4dfd2', 'yard', { st: 3.1 });
  house(0, 15, 0, 16.3, 21.6, 7, 7); house(7, 85, 0.2, 14, 20.4, 0.1, 0.1); house(75, 93.4, 0, 15.4, 21.4, 7, 7);
  // the covered way over the lane: solid from 4.6 m up, green roof
  const g = [G(8.6, 0.3), G(13.8, 0.3), G(13.8, -13), G(8.6, -13)], y0 = 4.6, y1 = 13, at = (p, y) => [p[0], y, p[1]], mid = (p, q) => [(p[0] + q[0]) / 2, 15.6, (p[1] + q[1]) / 2], f = mid(g[0], g[1]), b = mid(g[2], g[3]);
  for (const [p, q, s] of [[g[1], g[2], 1], [g[3], g[0], -1]]) { const e = edge(p, q), k = (e.n[0] * T[0] + e.n[1] * T[1]) * s > 0 ? e : edge(q, p); c.f.wall(k.a, k.b, y0, y1, W, 'police', { st: 4.1 }); }
  c.f.face([at(g[1], y1), at(g[2], y1), b, f], '#4f8a76', 'seam'); c.f.face([at(g[3], y1), at(g[0], y1), f, b], '#4f8a76', 'seam'); c.f.face(g.map(p => at(p, y0)), L, 'wall', (nx, ny) => ny > 0);
}

export const EXTRA = {
  // an onion of green copper on the round Erker
  c53: c => { for (const [x, z] of [[-13753.6, -2469.2], [-13748.8, -2478.8]]) { const v = c.wall(x, z), y = 4.3 + (v.y1 - 4.3) * 0.77; c.r.on(v.e, 0, v.e.l, y - 0.1, y + 0.28, 0.55, '#a8473a'); } const w = c.wall(-13753.6, -2469.2), k = new Build(), [x, z] = P(w.e, w.e.l * 0.52, 0.25), G = '#7fa58f'; k.cyl(c.o.line, 1.95, 1.95, 0.3, x, 18.9, z, 20).lathe(G, [[1.95, 0], [1.75, 0.35], [1.3, 0.6], [1.75, 1.15], [1.95, 1.8], [1.7, 2.5], [1.05, 3.1], [0.45, 3.5], [0.28, 3.8], [0.36, 4], [0.1, 4.4], [0.03, 5.6]], x, 19.2, z, 20); c.far.add(k.mesh(M.stone())); },
  // portal: two columns in front of the house door, a heavy slab with a balcony, and three eyebrows in the tiles
  c59: c => {
    const w = c.wall(-13731.8, -2516.4), k = new Build(), S = '#a89f90', [x, z] = P(w.e, w.e.l * 0.8125, 0); k.at(x, 0, z, w.yaw); for (const s of [-1, 1]) k.cyl(S, 0.3, 0.25, 3.3, s * 1.75, 0.35, 1.05, 14).box(S, 0.8, 0.35, 0.8, s * 1.75, 0, 1.05).box(S, 0.75, 0.25, 0.75, s * 1.75, 3.65, 1.05).box(S, 0.55, 3.9, 0.22, s * 1.75, 0, 0.11); k.box(S, 4.4, 0.55, 1.6, 0, 3.9, 0.8).box(S, 4.2, 0.7, 0.16, 0, 4.45, 1.5).at(); c.near.add(k.mesh(M.stone()));
    c.word('Münzen und Briefmarken', 4.6, 0.5, -13724.8, -2530, 3.5, { color: '#f2efe4', bg: '#2c4a78' });
    const r = new Build(), g = new Build(); for (const u of [0.32, 0.5, 0.68]) { const [a, b] = P(w.e, w.e.l * u, -4.4); r.prism('#6f4a40', bow(3.4, 1.05), 2.9, a, w.y1 + 1.7, b, w.yaw); const [p, q] = P(w.e, w.e.l * u, -1.47); g.prism('#2a333a', bow(2.7, 0.75), 0.03, p, w.y1 + 1.75, q, w.yaw); } c.far.add(r.mesh(M.stone())); c.near.add(g.mesh(M.glass()));
  },
  // the middle of the post office: pediment, portal, and the stone gateway of the yard beside it
  c17: c => {
    const w = c.wall(-13955.3, -2212.8), S = '#c9b790', k = new Build(), n = new Build(), [x, z] = P(w.e, w.e.l / 2, 0); k.at(x, w.y1, z, w.yaw).prism(S, [[-5, 0], [5, 0], [5, 0.35], [0, 2.3], [-5, 0.35]], 2.2, 0, 0, -1.9).prism('#a4ad9c', [[-5.3, 0.3], [0, 2.35], [5.3, 0.3], [5.3, 0.5], [0, 2.6], [-5.3, 0.5]], 5, 0, 0, -4.4).at();
    n.at(x, 0, z, w.yaw); for (const s of [-1, 1]) n.cyl(S, 0.3, 0.26, 3.4, s * 1.5, 0.5, 0.85, 12).box(S, 0.8, 0.5, 0.9, s * 1.5, 0, 0.8); n.box(S, 4, 0.5, 1.4, 0, 3.9, 0.7).prism(S, bow(3.8, 1.1), 0.9, 0, 4.4, 0.2).box('#4a3528', 1.9, 3.3, 0.1, 0, 0.3, 0.08).box('#a89d86', 3.4, 0.3, 1.3, 0, 0, 0.6).at(); c.near.add(n.mesh(M.stone()));
    const q = c.wall(-13966, -2198.9), [gx, gz] = P(q.e, -3.6, -0.6), half = s => [[s * 1.7, 0], [s * 3, 0], [s * 3, 3.7], [s * 1.7, 3.7]]; k.at(gx, 0, gz, q.yaw); for (const s of [-1, 1]) k.prism('#bda67c', s > 0 ? half(1) : half(-1).reverse(), 0.8, 0, 0, -0.4).box('#d8cfb6', 1.6, 0.25, 1, s * 2.35, 3.7, 0);
    k.prism('#bda67c', [...bow(3.4, 1.7, 12).map(p => [p[0], p[1] + 2.6]), [-1.7, 5], [-0.9, 5.2], [0, 5.7], [0.9, 5.2], [1.7, 5]], 0.7, 0, 0, -0.35).at(); c.far.add(k.mesh(M.stone()));
  },
  // the survey outline is solid only from half a metre behind the front: nobody walks into the shop windows
  c31: c => { const L = []; for (const [x, z] of [[-13895.5, -2287.9], [-13887.9, -2294.3]]) { const e = c.wall(x, z).e; L.push(...[e.a, e.b].map(p => [p[0] + c.m[0], p[1] + c.m[1]])); } c.solid(L.sort((p, q) => p[0] - q[0]), true); },
  // the bow of glass in the roof over a strip of glass, the gaps that the survey leaves in the front, and the wing that closes the south side: the police building of the town hall (1910 to 1913), four rows, orange tiles, creeper, a covered way to the Rathaus.
  // The survey has it in one block with the Rathaus, which spandau/town.js builds without it. U along the wing from the street, V towards the store
  c12: c => { wing(c); for (const [a, b, h] of [[[-13969, -2168.75], [-13976.7, -2160.65], 6.9], [[-13990.35, -2146.45], [-13992.65, -2144.1], 19.2]]) { const p = c.at(...b), q = c.at(...a), y = Math.min(h, 5); c.f.wall(q, p, 0, y, c.o.baseCol, 'shop', { st: y }); if (h > 5) c.f.wall(q, p, y, h, c.o.col, 'blind'); } const w = c.wall(-13983.9, -2153.2), g = new Build(), k = new Build(), [x, z] = P(w.e, w.e.l / 2, 0); patch(c, w.e, 0.5, w.e.l - 0.5, 5.2, w.y1 - 0.4, '#9aa3a4', 'glass', { st: 3.6 }); g.at(x, w.y1, z, w.yaw).prism('#6f8288', bow(5.6, 2.9), 2.6, 0, 0, -2.5).at(); k.at(x, w.y1, z, w.yaw); for (let i = 0; i < 12; i++) { const a = i / 12 * PI, b = (i + 1) / 12 * PI; k.bar('#c9ccc8', [Math.cos(a) * 2.85, Math.sin(a) * 2.95, 0.12], [Math.cos(b) * 2.85, Math.sin(b) * 2.95, 0.12], 0.16); } for (const u of [-1.4, 0, 1.4]) k.bar('#c9ccc8', [u, 0, 0.12], [u, Math.sqrt(1 - (u / 2.85) ** 2) * 2.9, 0.12], 0.08); k.at(); c.far.add(g.mesh(M.glass()), k.mesh(M.stone())); },
  // north: pale slabs, a corner of glass, one tall slot. South, over the low shops: small tiles, a long band of glass, a tall dark window
  c20: c => {
    const w = c.wall(-13902.3, -2248.9), e = w.e, y = w.y1; patch(c, e, 0.5, 6.5, 5.6, y - 2, '#59686a', 'glass', { st: 3.6 }); patch(c, e, 21, 24, 5.6, y - 2, '#59686a', 'glass', { st: 3.6 }); for (let u = 7.5; u < 20; u += 2.4) c.r.on(e, u, u + 0.06, 4.8, y - 0.4, 0.03, '#a8a398'); for (const h of [8.4, 12, 15.6]) c.r.on(e, 6.7, 20.8, h, h + 0.06, 0.03, '#a8a398');
    const s = edge(c.at(-13912.4, -2235.3), c.at(-13940.6, -2201.6)), band = (a, b, y0, y1) => c.f.wall(P(s, a, 0.1), P(s, b, 0.1), y0, y1, '#59686a', 'glass', { st: 3.6 }); band(4, 26, 7.4, 10.2); band(30, 35.5, 5.4, 16.5);
  },
  // the pale barrel over the stairs of the U-Bahn
  c60: c => { const w = c.wall(-13714.2, -2513.4), k = new Build(), [x, z] = P(w.e, w.e.l / 2, -0.1); k.at(x, 4.2, z, w.yaw).prism('#e6e3d8', bow(5.2, 1.7), 2.6).prism('#cfccc0', [[-2.7, -0.25], [2.7, -0.25], [2.7, 0], [-2.7, 0]], 2.7).at(); for (const s of [-1, 1]) { const [a, b] = P(w.e, w.e.l / 2 + s * 2.4, 2.4); k.cyl('#8a8d8c', 0.09, 0.09, 4, a, 0, b, 8); } c.far.add(k.mesh(M.stone())); },
};
