// Berlin Life — warschauer/extras: what is special about single houses: the tower bay of the Industriepalast, the tower over the bridge, round dormers, the curved gable of 26, a corner pavilion, loggias of the slabs, letters on a roof. c: docs/STREETS.md.
//   Everything along a wall: P(e, u, d) = u metres along it (left to right as you face it), d in front of it.
import { Build, M, THREE, sign } from '../kit.js';
import { SANS } from '../street.js';

const PI = Math.PI, P = (e, u, d = 0) => [e.a[0] + e.t[0] * u + e.n[0] * d, e.a[1] + e.t[1] * u + e.n[1] * d];
/** Another front on a part of a wall. */
const patch = (c, e, u0, u1, y0, y1, col, style, o = {}, d = 0.05) => c.f.wall(P(e, u0, d), P(e, u1, d), y0, y1, col, style, o);
/** A round dormer (part of a circle) on the eaves: w wide, h high, at height y, its frame and its panes. */
const arc = (w, h, y0 = 0) => Array.from({ length: 13 }, (_, i) => { const t = i / 12 * PI; return [Math.cos(t) * w / 2, y0 + Math.sin(t) * h]; });
function dormer(c, x, z, u, w, h, y, roof, { d = 0.06, deep = 3.2, pane = '#33424a', bars = 5, wall = '#ddd9cf', foot = 0 } = {}) {
  const a = c.wall(x, z), [X, Z] = P(a.e, u * a.e.l, d), k = new Build(), g = new Build(), o = foot ? [[w / 2, 0], ...arc(w, h, foot), [-w / 2, 0]] : arc(w, h), i = foot ? [[w / 2 - 0.3, 0.2], ...arc(w - 0.6, h - 0.3, foot), [-w / 2 + 0.3, 0.2]] : arc(w - 0.7, h - 0.4, 0.2);
  k.at(X, y, Z, a.yaw).prism(roof, o, deep, 0, 0, -deep); k.prism(wall, o, 0.1, 0, 0, 0); g.at(X, y, Z, a.yaw).prism(pane, i, 0.06, 0, 0, 0.07); for (let j = 1; j < bars; j++) { const q = (j / bars - 0.5) * (w - 0.7), t = foot + Math.sqrt(Math.max(0, 1 - (q / (w / 2 - 0.35)) ** 2)) * (h - 0.4); k.box(wall, 0.09, t, 0.05, q, 0.2, 0.14); } k.at(); g.at(); c.far.add(k.mesh(M.stone())); c.far.add(g.mesh(M.glass(), false));
}
/** The deep loggias of a slab: dark strips with parapets, from u0 to u1 of the wall. */
function loggias(c, x, z, parts, st, h0, col = '#7d7a74', rail = '#d9d7cf') { const a = c.wall(x, z), e = a.e, n = Math.round((a.y1 - h0) / st), h = (a.y1 - h0) / n; for (const [u0, u1] of parts) { patch(c, e, u0, u1, h0, a.y1 - 0.3, col, 'balcony', { st: h, bay: 3.2 }); for (let i = 0; i < n; i++) c.r.on(e, u0, u1, h0 + i * h - 0.1, h0 + i * h + 0.95, 0.24, rail, 0, true); } }
/** Round plates of balconies in front of a blunt corner. */
function plates(c, x, z, r, ys, col, yaw, off = 0.2) { const [X, Z] = c.at(x, z), k = new Build(); for (const y of ys) { k.lathe(col, [[0.01, 0], [r - 0.3, 0], [r, 0.14], [r, 0.26], [0.01, 0.26]], X + Math.sin(yaw) * off, y - 0.2, Z + Math.cos(yaw) * off, 14, yaw - PI / 2, PI); k.lathe('#34373a', [[r - 0.06, 0], [r - 0.06, 0.05]], X + Math.sin(yaw) * off, y + 1, Z + Math.cos(yaw) * off, 14, yaw - PI / 2, PI); for (let i = 0; i <= 16; i++) { const t = yaw - PI / 2 + i / 16 * PI; k.box('#34373a', 0.035, 1, 0.035, X + Math.sin(yaw) * off + Math.sin(t) * (r - 0.06), y + 0.05, Z + Math.cos(yaw) * off + Math.cos(t) * (r - 0.06), t); } } c.near.add(k.mesh(M.stone())); }

export const EXTRA = {
  // Industriepalast: the bay at the left end grows out of the front, ends in a lantern of glass and a tent of zinc
  w43: c => {
    const a = c.wall(2627, 1768), e = a.e, m = 5.2, R = 3.1, [X, Z] = P(e, m, -1.1), k = new Build(), g = new Build(), q = Array.from({ length: 5 }, (_, i) => { const t = a.yaw + (i / 4 - 0.5) * PI * 0.86; return [X + Math.sin(t) * R, Z + Math.cos(t) * R]; });
    for (let i = 0; i < 4; i++) c.f.wall(q[i], q[i + 1], 5.2, 24.6, c.o.col, 'etage', { st: 4.1, bay: 2, from: 5.2 }); for (const p of q) k.box('#6b534c', 0.42, 21.6, 0.42, p[0], 5.2, p[1], a.yaw);
    k.cyl('#8f877a', R - 1.2, R + 0.15, 1.1, X, 4.2, Z, 16).cyl('#6f7678', R + 0.35, R + 0.35, 0.35, X, 24.5, Z, 8); g.cyl('#37464d', R - 0.35, R - 0.35, 2.3, X, 24.8, Z, 8); for (let i = 0; i < 8; i++) { const t = (i + 0.5) / 8 * PI * 2; k.box('#7d6158', 0.24, 2.3, 0.24, X + Math.sin(t) * (R - 0.2), 24.8, Z + Math.cos(t) * (R - 0.2), t); } k.cyl('#7e8688', R + 0.45, R + 0.45, 0.22, X, 27.05, Z, 8).spire('#868d90', R + 0.4, 2.2, X, 27.2, Z, 8);
    c.far.add(k.mesh(M.stone())); c.far.add(g.mesh(M.glass(), false)); c.word('INDUSTRIEPALAST', 9, 0.62, 2629, 1764, 4.95, { font: SANS, color: '#2b2622', d: 0.42 });
  },
  // the tower at the head of the bridge: upright ribs, a plain block on top
  w34: c => {
    // railings on both sides of the Warschauer Brücke, over the tracks (along the edge of the pavement in the city data)
    { const r = new Build(), G = '#3f4a46'; for (const L of [[[2792.4, 1400], [2782.4, 1425], [2779.6, 1430], [2741.4, 1525]], [[2812.4, 1415], [2784.2, 1484.5], [2780.5, 1490], [2766.4, 1525]]]) for (let i = 0; i + 1 < L.length; i++) { const a = c.at(...L[i]), b = c.at(...L[i + 1]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 2.5)), yaw = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], [mx, mz] = at(0.5); for (const [y, h, d] of [[0.1, 0.05, 0.05], [1.1, 0.07, 0.1]]) r.box(G, l, h, d, mx, y, mz, yaw); for (let k = 0; k <= n; k++) { const [x, z] = at(k / n); r.box(G, 0.08, 1.15, 0.08, x, 0, z, yaw); } const m = Math.round(l / 0.24); for (let k = 0; k < m; k++) { const [x, z] = at((k + 0.5) / m); r.box(G, 0.025, 0.96, 0.025, x, 0.14, z, yaw); } } c.far.add(r.mesh(M.metal ? M.metal() : M.stone())); }
    const a = c.wall(2697, 1628), e = a.e, k = new Build(); for (let i = 0; i <= 5; i++) { const u = 0.35 + i * (e.l - 0.7) / 5; c.r.on(e, u - 0.3, u + 0.3, 24.5, 38.2, 0.5, '#d9d7cf'); } patch(c, e, 0.6, e.l - 0.6, 26, a.y1 - 0.4, '#6f7577', 'schlitz', { st: 3.6, bay: 2.16 }, 0.08);
    c.r.on(e, -0.3, e.l + 0.3, a.y1 - 0.2, a.y1 + 0.5, 0.6, '#d9d7cf'); const [X, Z] = P(e, e.l / 2, -5.5); k.at(X, 0, Z, a.yaw); for (const [x, z] of [[-3, -2], [0, -3], [3, -1.5]]) k.box('#b9bbb8', 1.6, 1.4, 1.4, x, 41.7, z); k.bar('#8d9296', [2, 41.7, 2], [2, 46, 2], 0.12).at(); c.far.add(k.mesh(M.stone()));
  },
  // 41 and 42: small windows on the left part, a gate for lorries among the arches
  w41: c => { const a = c.wall(2643, 1736); patch(c, a.e, 0.5, 9.5, 5.4, a.y1 - 0.3, '#705851', 'punch', { st: 3.8, bay: 1.85 }, 0.32); },
  // barrel roof of 38 between the two narrow bays
  wx_5: c => { const a = c.wall(2671, 1681), [X, Z] = P(a.e, a.e.l / 2, 0.1), k = new Build(), w = 8.2; k.at(X, a.y1, Z, a.yaw).prism('#c4c4be', arc(w, 2.5), 7, 0, 0, -7).prism('#dcdad3', arc(w, 2.5), 0.14, 0, 0, 0).at(); c.far.add(k.mesh(M.stone())); },
  // the red house: a light panel with ornaments, a round dormer in black
  w69: c => { const x = 2984, z = 941, a = c.wall(x, z), e = a.e, m = e.l / 2; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const y = 5.6 + i * 3.8, u = m + s * 1.35; c.r.on(e, u - 0.24, u + 0.24, y, y + 2.3, 0.14, '#efe2c6'); c.r.on(e, u - 0.4, u + 0.4, y + 2.3, y + 2.62, 0.24, '#efe2c6'); } dormer(c, x, z, 0.5, 8.6, 2.6, 20.2, '#4e4f53', { wall: '#e9d2b0', bars: 7, d: 0.35, deep: 3 }); },
  w68: c => dormer(c, 2977, 961, 0.5, 6.6, 2.7, 20.9, '#9fb2b8', { wall: '#dfe6e8', pane: '#4f6a74', bars: 6, d: 0.35 }),
  w56: c => { for (const u of [0.18, 0.5, 0.82]) dormer(c, 2900, 1221, u, u === 0.5 ? 3 : 2.3, u === 0.5 ? 1.5 : 1.15, 19.5, '#6d7174', { wall: '#efe9d2', bars: 2, d: 0.3, foot: 1.1, deep: 2.5 }); },
  w17: c => dormer(c, 2953, 873, 0.5, 7.4, 2.4, 20.3, '#8f979b', { wall: '#e7d9ae', bars: 6, deep: 4 }), w9: c => dormer(c, 3005, 698, 0.5, 8, 2.5, 19.6, '#8b9194', { wall: '#eadcda', bars: 7, d: 0.35 }),
  // 26: the curved gable of 1900 in the middle of the roof, with a round window and a mask of plants
  w26: c => {
    const a = c.wall(2895, 1068), [X, Z] = P(a.e, a.e.l / 2, 0.15), k = new Build(), S = [[-2.7, 0], [2.7, 0], [2.7, 0.9], [2.25, 1.15], [2, 1.9], [2.05, 2.7], [1.5, 2.95], [1.15, 3.7], [0.55, 4.25], [0, 4.4], [-0.55, 4.25], [-1.15, 3.7], [-1.5, 2.95], [-2.05, 2.7], [-2, 1.9], [-2.25, 1.15], [-2.7, 0.9]], W = '#f1f4f4';
    k.at(X, 20.2, Z, a.yaw).prism('#dfe6ea', S, 0.4, 0, 0, -0.3).box('#b8473a', 3.6, 2.4, 3, 0, 0, -3.3); for (let i = 2; i < S.length; i++) { const p = S[i], q = S[(i + 1) % S.length]; if (i < S.length - 1) k.bar(W, [p[0], p[1], 0.06], [q[0], q[1], 0.06], 0.2, 0.24); } k.cyl(W, 0.12, 0.2, 0.7, 0, 4.4, 0, 8).ball(W, 0.22, 0, 5.2, 0, 10);
    k.prism(W, Array.from({ length: 20 }, (_, i) => [Math.cos(i / 20 * PI * 2) * 0.95, 2 + Math.sin(i / 20 * PI * 2) * 0.95]), 0.08, 0, 0, 0.1).prism('#2c3438', Array.from({ length: 20 }, (_, i) => [Math.cos(i / 20 * PI * 2) * 0.68, 2 + Math.sin(i / 20 * PI * 2) * 0.68]), 0.04, 0, 0, 0.17).box(W, 0.06, 1.36, 0.04, 0, 1.32, 0.2).box(W, 1.36, 0.06, 0.04, 0, 1.97, 0.2);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.ball(W, 0.2 - i * 0.03, s * (1.25 + i * 0.22), 0.75 + i * 0.16, 0.12, 7); k.at(); c.far.add(k.mesh(M.stone()));
  },
  // 65: a pavilion with windows all round over the cut corner
  w65: c => { const [X, Z] = c.at(2961.8, 1025.4), k = new Build(), g = new Build(), a = c.wall(2960, 1020); k.at(X, 24.6, Z, a.yaw); g.at(X, 24.6, Z, a.yaw); k.box('#e9e6dc', 5.6, 0.5, 5.6).box('#dfdcd2', 6.2, 0.22, 6.2, 0, 2.5); g.box('#38474e', 5, 2, 5, 0, 0.5); for (const x of [-2.6, 0, 2.6]) for (const z of [-2.6, 0, 2.6]) if (x || z) k.box('#efece2', 0.3, 2.1, 0.3, x, 0.4, z); k.at(X, 24.6, Z, a.yaw + PI / 4).spire('#8c959a', 4.5, 1.9, 0, 2.7, 0, 4).at(); g.at(); c.far.add(k.mesh(M.stone())); c.far.add(g.mesh(M.glass(), false)); },
  // the blunt tips: thin balconies round the corner
  w30: c => plates(c, 2857.6, 1187.4, 2.7, [8.2, 12, 15.8], '#ddd5c4', 0.3), w33: c => plates(c, 2807.6, 1359.8, 2.9, [8.3, 12, 15.7], '#e4e7e9', 0.85),
  // slabs of the years after the war
  w18: c => loggias(c, 2944, 903, [[1, 8.7], [20.3, 28], [34, 40.6]], 3.15, 3.1), w21: c => loggias(c, 2931, 947, [[4.2, 12.2]], 3.1, 3.1, '#5f5c50', '#b9ac72'), w14: c => { loggias(c, 2976, 790, [[27.4, 30.6]], 3.05, 3.2); const a = c.wall(2970, 804); c.r.on(a.e, 0.1, 2.2, 0, a.y1 - 0.2, 0.08, '#d98a4c'); },
  w55: c => loggias(c, 2897, 1236, [[0.3, 3.2]], 2.8, 3.8, '#4d4f52', '#808285'),
  // 58: somebody has been on the roof with a bucket of white paint. The word is ours
  w58: c => { const a = c.wall(2913, 1179), [X, Z] = P(a.e, a.e.l * 0.36, -1.75), s = sign('BLEIBT!', 9.4, 2.6, { color: '#eceae2', font: '900 {s}px Arial, sans-serif', day: 0.1, night: 0.12 }), g = new THREE.Group(); g.position.set(X, 21.7, Z); g.rotation.y = a.yaw; s.rotation.x = -0.72; s.position.set(0, 0, 0.35); g.add(s); c.far.add(g); },
};
