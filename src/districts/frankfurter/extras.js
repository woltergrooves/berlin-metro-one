// Berlin Life — frankfurter/extras: what makes single houses themselves: the loggias and coloured panels of the slabs, Garbe's gable, the glass tower and the bay of the Plaza, corner bays, the black front, the shops at the station. c: docs/STREETS.md.
//   Everything along a wall: P(e, u, d) = u metres along it (left to right as you face it), d in front of it.
import { Build, M } from '../kit.js';
import { edge, SANS } from '../street.js';
import { LOOK } from './houses.js';

const PI = Math.PI, P = (e, u, d = 0) => [e.a[0] + e.t[0] * u + e.n[0] * d, e.a[1] + e.t[1] * u + e.n[1] * d], NORTH = new Set(['f28', 'f36a', 'f44', 'f46a', 'f62', 'f72', 'fx_4', 'f86', 'f90', 'f94', 'f104']);
/** All walls of a house that are no yard walls. */
const walls = c => { const L0 = []; for (const [y0, y1, yard, L] of c.H.W) if (!yard) for (let i = 0; i + 1 < L.length; i++) if (Math.hypot(L[i + 1][0] - L[i][0], L[i + 1][1] - L[i][1]) > 0.5) L0.push({ e: edge(L[i], L[i + 1]), y0, y1 }); return L0; };
const patch = (c, e, u0, u1, y0, y1, col, style, o = {}, d = 0.05) => c.f.wall(P(e, u0, d), P(e, u1, d), y0, y1, col, style, o);
/** A flat lid at height y over the wall, from u0 to u1, d in front of it. */
const lid = (c, e, u0, u1, d, y, col) => c.f.face([[u0, 0], [u1, 0], [u1, d], [u0, d]].map(([u, w]) => (p => [p[0], y, p[1]])(P(e, u, w))), col, 'wall');
/** A part that stands forward: front, two sides, lid and floor. */
function box(c, e, u0, u1, d, y0, y1, col, style, o = {}, side = col) { patch(c, e, u0, u1, y0, y1, col, style, o, d); c.f.wall(P(e, u0), P(e, u0, d), y0, y1, side, 'wall'); c.f.wall(P(e, u1, d), P(e, u1), y0, y1, side, 'wall'); lid(c, e, u0, u1, d, y1, side); }
/** The slabs: letter by letter along their fronts to the road (zug in houses.js). */
function zug(c) {
  const o = c.o, z = o.zug, dir = NORTH.has(c.id) ? -1 : 1; if (!z) return;
  for (const { e, y0, y1 } of walls(c)) {
    if (y0 > 1 || e.l < 9 || (c.id === 'fx_4' ? e.n[0] > -0.6 : e.n[1] * dir < 0.8)) continue; const n = Math.max(1, Math.round(e.l / 2.95)), w = e.l / n, k = Math.max(1, Math.round((y1 - o.h0) / o.st)), h = (y1 - o.h0) / k, top = o.h0 + h * Math.round(k * (o.high || 1) - (o.high ? 0.01 : 0)), S = { st: h, from: o.h0 };
    for (let i = 0, j; i < n; i = j) { const t = z[i % z.length]; j = i + 1; while (j < n && z[j % z.length] === t) j++; const u0 = i * w, u1 = j * w;
      if (t === 'y' || t === 'p') patch(c, e, u0, u1, o.h0 + 0.1, top, t === 'y' ? '#dcc083' : '#d8aa9c', 'wbs', { ...S, bay: w }, 0.03);
      if (t === 'L') { box(c, e, u0 + 0.15, u1 - 0.15, 1.05, o.h0 + 0.2, top, o.rail, 'wbsl', { ...S, bay: w }, o.edge || o.line); for (let q = 0; q <= Math.round((top - o.h0) / h); q++) c.r.on(e, u0 + 0.1, u1 - 0.1, o.h0 + q * h - 0.08, o.h0 + q * h + 0.1, 1.15, o.edge || o.line, 1.0); } }
  }
}
/** A round bay on a corner under a cap of zinc. a, b: from and to (0 = south, + = east). */
function corner(c, x, z, r, y0, y1, a, b, n, cap, o = {}) {
  const [X, Z] = c.at(x, z), q = Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [X + Math.sin(t) * r, Z + Math.cos(t) * r]; }), k = new Build(), s = c.o, line = o.line || s.line || s.col;
  for (let i = 0; i < n; i++) c.f.wall(q[i], q[i + 1], y0, y1, o.col || s.col, o.style || s.body, { st: o.st || s.st, bay: o.bay || 1.6, from: o.from ?? s.h0 }); if (y0 > 1) k.cyl(line, r + 0.12, r - 0.7, 0.6, X, y0 - 0.5, Z, 20); k.cyl(line, r + 0.25, r + 0.25, 0.35, X, y1 - 0.25, Z, 20);
  if (cap) k.lathe(cap, o.hat || [[r + 0.35, 0], [r + 0.2, 0.7], [r * 0.72, 1.6], [r * 0.3, 2.2], [0.12, 2.5], [0.01, 3.6]], X, y1 + 0.1, Z, 20); c.far.add(k.mesh(M.stone())); return [X, Z];
}
/** Block G: narrow windows three storeys high in a flat bay, brackets under the cornice, piers with lamps on the arcade. */
const palace = (list = []) => c => {
  for (const { e, y0, y1 } of walls(c)) { if (y1 < 20 || e.l < 7 || y1 - y0 < 8) continue; const n = Math.round(e.l / 0.85); for (let i = 0; i < n; i++) { const u = (i + 0.5) * e.l / n; c.r.on(e, u - 0.13, u + 0.13, y1 - 1.15, y1 - 0.62, 0.62, '#e0d6c0', 0, true); } }
  for (const [x, z, w, a, b] of list) { const q = c.wall(x, z), e = q.e, h0 = c.o.h0, k = Math.round((q.y1 - h0) / c.o.st), h = (q.y1 - h0) / k, u0 = Math.max(0.1, q.p - w / 2), u1 = Math.min(e.l - 0.1, q.p + w / 2); box(c, e, u0, u1, 0.45, h0 + a * h, h0 + b * h, '#e4dac6', 'trip', { st: h, from: h0 }); c.r.on(e, u0 - 0.15, u1 + 0.15, h0 + b * h - 0.1, h0 + b * h + 0.22, 0.7, '#ece3d0'); c.r.on(e, u0 - 0.1, u1 + 0.1, h0 + a * h - 0.25, h0 + a * h + 0.05, 0.6, '#ece3d0'); }
};

const ONE = {
  f2: palace([[3107, 546, 6, 1, 5], [3249.5, 521, 6, 1, 5], [3190, 510.5, 6, 1, 5], [3294, 530, 6, 1, 5]]), f16: palace([[3344, 539, 6, 1, 5]]), f18: palace(), f20: palace([[3386, 547, 6, 1, 5]]), f22: palace(), f24: palace([[3429, 555, 6, 1, 5]]), f26: palace(), fx_1: palace([[3471, 563, 6, 1, 5]]),
  // Garbe's gable: a double curve over the Erker, a lantern on the ridge
  f40: c => {
    const w = c.wall(3661, 595), e = w.e, y = 23, k = new Build(), [X, Z] = (() => { const a = c.wall(3657, 594).e, b = c.wall(3674, 597).e; return [(a.a[0] + b.b[0] + a.b[0] + b.a[0]) / 4, (a.a[1] + b.b[1] + a.b[1] + b.a[1]) / 4]; })(), S = [[-6.6, -1.6], [6.6, -1.6], [6.4, 1.3], [5.4, 2.3], [4.4, 2.8], [4, 4], [3.2, 5.6], [1.8, 6.8], [0, 7.3], [-1.8, 6.8], [-3.2, 5.6], [-4, 4], [-4.4, 2.8], [-5.4, 2.3], [-6.4, 1.3]];
    k.at(X, y, Z, e.yaw).prism(c.o.line, S.map(([a, b]) => [a * 1.05, b * 1.04]), 0.7, 0, 0, -0.2).prism(c.o.col, S, 0.3, 0, 0, 0.35); for (const [a, b] of [[-2.6, 1], [0, 1], [2.6, 1], [0, 4]]) k.box('#e9e6dc', 1.35, 1.9, 0.08, a, b, 0.62).box('#2a2d2c', 0.5, 1.6, 0.06, a - 0.31, b + 0.15, 0.68).box('#2a2d2c', 0.5, 1.6, 0.06, a + 0.31, b + 0.15, 0.68);
    k.prism('#c9402f', [[-5.6, 0.3], [5.6, 0.3], [0, 7]], 7, 0, 0, -7.3).at(); c.far.add(k.mesh(M.stone()));
  },
  f41: c => corner(c, 3687.4, 554.2, 2.3, 4.3, 21.4, -0.6, 2.1, 3, '#6f7a80', { bay: 1.9, style: 'eng' }),
  // the dark storey with a white frame on the roof of 43
  f43: c => { for (const { e, y0, y1 } of walls(c)) if (y0 < 1 && y1 > 20 && e.l > 15) { box(c, e, 0.5, e.l - 0.5, 0.06, y1 + 0.1, y1 + 2.9, '#33373c', 'erker', { st: 2.8 }, '#e9eae7'); c.r.on(e, 0.3, e.l - 0.3, y1 + 2.8, y1 + 3.1, 0.3, '#eceded'); } },
  // offices beside the citizens' office: one bay more, the glass over the way in
  f37: c => {
    const a = c.wall(3596, 540), e = a.e; box(c, e, 2.5, 6.4, 0.9, 4.6, 19.5, '#5f6d7c', 'erker', { st: 3.5, from: 4.6 }); const b = c.wall(3606, 542), k = new Build(), g = new Build(), [X, Z] = P(b.e, b.e.l / 2, -4), L = b.e.l; k.at(X, 0, Z, b.yaw); g.at(X, 0, Z, b.yaw).box('#5f7480', L - 0.2, 0.1, 9, 0, 9.2, 0).box('#5f7480', L - 0.3, 4.4, 0.1, 0, 4.8, 4).at(); for (let i = 0; i <= 6; i++) k.box('#4b5157', 0.14, 0.22, 9.2, (i / 6 - 0.5) * (L - 0.3), 9.25, 0).box('#4b5157', 0.12, 4.4, 0.16, (i / 6 - 0.5) * (L - 0.3), 4.8, 4.1); k.at(); c.far.add(k.mesh(M.metal()), g.mesh(M.glass()));
    c.word('BÜRGERAMT', 6, 0.6, 3606, 542, 4.1, { font: SANS, color: '#2b2f33', d: 0.4 });
  },
  // the corner of the Plaza: a curved tower of glass, five blades that stand out like ribs, a round canopy on a post
  f69: c => {
    const [X, Z] = corner(c, 4026.6, 612.6, 6.4, 5.4, 29.6, -2.1, 0.55, 7, null, { style: 'erker', col: '#66808a', st: 3.45, from: 5.4, bay: 1.3, line: '#2c2b2d' }), k = new Build(), m = new Build(); k.cyl('#2c2b2d', 6.3, 6.3, 0.3, X, 29.5, Z, 24);
    for (let i = 0; i < 6; i++) { const y = 11.6 + i * 3.45, n = 9; for (let j = 0; j < n; j++) { const t = -2.05 + (j + 0.5) * 2.5 / n, r = 7.5; m.box('#aab4b6', 2.45, 0.12, 1.5, X + Math.sin(t) * r, y, Z + Math.cos(t) * r, t); } } for (const t of [-1.9, -1.1, -0.4, 0.4]) m.cyl('#8d989b', 0.1, 0.1, 19, X + Math.sin(t) * 7.9, 11, Z + Math.cos(t) * 7.9, 8);
    const q = [X + Math.sin(-0.78) * 7.6, Z + Math.cos(-0.78) * 7.6]; m.cyl('#8d989b', 2.5, 2.5, 0.35, q[0], 6, q[1], 28).cyl('#8d989b', 0.22, 0.22, 6, q[0], 0, q[1], 12); c.far.add(k.mesh(M.stone()), m.mesh(M.metal()));
  },
  // the Plaza: a curved bay of glass over the way into the passage, letters on it, black piers between the shops
  f77a: c => {
    const a = c.wall(4055, 626), b = c.wall(4075, 630), p0 = P(a.e, a.e.l - 7), p1 = P(b.e, 7.5), e = edge(p0, p1), n = 9, k = new Build(), q = Array.from({ length: n + 1 }, (_, i) => P(e, e.l * i / n, Math.sin(PI * i / n) * 2.6 + 0.1)); for (let i = 0; i < n; i++) { c.f.wall(q[i], q[i + 1], 7.6, 15.6, '#4a5a62', 'erker', { st: 4 }); c.f.wall(q[i], q[i + 1], 6.7, 7.6, '#29282a', 'wall'); c.f.wall(q[i], q[i + 1], 15.6, 16.1, '#8d989b', 'wall'); }
    const m = P(e, e.l / 2); for (const [y, up] of [[16.1, 1], [6.7, 0]]) for (let i = 0; i < n; i++) c.f.face([[m[0], y, m[1]], [q[i][0], y, q[i][1]], [q[i + 1][0], y, q[i + 1][1]]], up ? '#8d989b' : '#29282a', 'wall', (x, ny) => (up ? ny < 0 : ny > 0));
    for (const w of [a.e, b.e]) { const s = Math.round(w.l / 4.4); for (let i = 0; i <= s; i++) { const u = Math.min(w.l - 0.35, Math.max(0.35, i * w.l / s)), [x, z] = P(w, u, 0.1); k.box('#1f1e20', 0.62, 7.2, 0.36, x, 0, z, w.yaw); } } c.far.add(k.mesh(M.stone())); const [wx, wz] = P(e, e.l / 2); c.word('PLAZA', 5, 1.05, wx + c.m[0], wz + c.m[1], 12.6, { font: SANS, color: '#f2f0ea', night: 1.6, d: 3.1, far: 1 }); c.word('PASSAGE', 6.4, 0.95, wx + c.m[0], wz + c.m[1], 9.6, { font: SANS, color: '#f2f0ea', night: 1.6, d: 3.1, far: 1 });
  },
  // Friedrichsberger Bank: an Erker with its own gable on the side to Finowstraße, points on the gables
  f84: c => { const w = c.wall(4134, 694), a = c.wall(4126, 682), k = new Build(); c.r.on(w.e, w.e.l * 0.3, w.e.l * 0.3 + 4.4, 5, w.y1 - 0.4, 0.75, c.o.col); patch(c, w.e, w.e.l * 0.3, w.e.l * 0.3 + 4.4, 5, w.y1 - 0.5, c.o.col, 'stone', { st: 4.2, bay: 2.2 }, 0.78); for (const [q, u, y] of [[a, a.e.l / 2, a.y1 + 5.2], [w, w.e.l * 0.3 + 2.2, w.y1 + 3]]) { const [x, z] = P(q.e, u, 0); k.box('#cdc8bc', 0.9, 0.5, 0.7, x, y, z, q.yaw).cyl('#6f7a80', 0.34, 0.12, 0.9, x, y + 0.5, z, 8).spire('#6f7a80', 0.12, 1.5, x, y + 1.4, z, 8); } const [x, z] = P(w.e, w.e.l * 0.3 + 2.2, 0.1); k.prism('#cdc8bc', [[-2.6, 0], [2.6, 0], [2.3, 1.4], [1.2, 2.5], [0, 3], [-1.2, 2.5], [-2.3, 1.4]], 0.5, x, w.y1, z, w.yaw); c.far.add(k.mesh(M.stone())); },
  // 98: one black skin over the crooked pieces of the survey, white frames a little out of line, red awning
  f98: c => {
    const [ax, az] = c.at(4368, 727.4), [bx, bz] = c.at(4348, 723.6), e = edge([ax, az], [bx, bz]), k = new Build(), D = 0.25; patch(c, e, 0, e.l, 0, 4.2, '#4b4648', 'shop', { st: 4.2 }, D); patch(c, e, 0, e.l, 4.2, 21.4, '#2c2c30', 'wall', {}, D); for (const u of [0, e.l]) c.f.wall(P(e, u, u ? D : -1.5), P(e, u, u ? -1.5 : D), 0, 21.4, '#2c2c30', 'wall');
    for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { const u = (i + 0.5) * e.l / 5 + [0.35, -0.3, 0.2, -0.4][(i + j * 2) % 4], y = 5.2 + j * 4.05 + [0, 0.25, -0.15][(i + j) % 3], [x, z] = P(e, u, D); k.at(x, y, z, e.yaw).box('#f1f1ec', 2.7, 2.15, 0.14).box('#27323a', 1.12, 1.85, 0.06, -0.6, 0.15, 0.09).box('#27323a', 1.12, 1.85, 0.06, 0.6, 0.15, 0.09); } k.at(); c.far.add(k.mesh(M.stone())); const g = edge(P(e, 0, D), P(e, e.l, D)); c.r.awning(g, 1, e.l - 1, 2.6, 3.5, 1.5, '#7c2132'); lid(c, g, 0, e.l, -2.6, 21.4, '#3a3a3e');
  },
  // 100: the strip of glass for the stairs with its round head, a flat bay on the cut corner
  f100: c => { const w = c.wall(4376, 729), e = w.e, k = new Build(), u = e.l * 0.68, y1 = w.y1, [x, z] = P(e, u, 0.08); k.at(x, 0, z, e.yaw).prism('#eceae2', [[-1.15, 4.4], [1.15, 4.4], [1.15, y1 - 1.2], [0.8, y1 - 0.4], [0, y1 - 0.05], [-0.8, y1 - 0.4], [-1.15, y1 - 1.2]], 0.25).at(); patch(c, e, u - 0.9, u + 0.9, 4.6, y1 - 1.3, '#7d3f35', 'erker', { st: 3.05, bay: 0.9 }, 0.35); c.far.add(k.mesh(M.stone())); },
  // Ring-Center 1: letters, a porch of glass over the doors
  f111: c => { const w = c.wall(4462, 702), e = w.e, k = new Build(), g = new Build(), [x, z] = P(e, e.l / 2, 1.6); box(c, e, e.l / 2 - 7, e.l / 2 + 7, 0.7, 0, 20.4, '#9fb0b3', 'glass', { st: 4 }, '#bdb7a9'); g.at(x, 0, z, e.yaw).box('#7f9296', 16, 0.12, 4.6, 0, 5.2, 0.6).at(); k.at(x, 0, z, e.yaw).box('#8e9796', 16.2, 0.25, 0.25, 0, 5.05, 2.9); for (const u of [-7.6, 7.6]) k.cyl('#8e9796', 0.16, 0.16, 5.1, u, 0, 2.7, 10); k.at(); c.far.add(k.mesh(M.metal()), g.mesh(M.glass())); for (const u of [15, e.l - 15]) { const [X, Z] = P(e, u); c.word('RING-CENTER', 13, 1.5, X + c.m[0], Z + c.m[1], 19.4, { font: SANS, color: '#f4f3ee', night: 1.8, d: 0.35, far: 1 }); } },
  // the shops at the station: cubes in steps, bands of brick, a flat roof that stands out
  fx_6: c => {
    const k = new Build(); for (const { e, y1 } of walls(c)) { if (e.l < 3) continue; for (const y of [0.35, 3.75, 4.35, 4.75]) c.r.on(e, 0, e.l, y, y + 0.16, 0.09, '#b58258'); } const S = c.wall(4509, 710), W = walls(c).filter(w => w.e.n[0] < -0.6).sort((a, b) => b.e.l - a.e.l)[0];
    if (W) { const e = W.e; for (const [i, h] of [[0, 1.7], [1, 1.1], [2, 0.5]]) { const w = 5, u = e.l - 2.6 - i * w, [x, z] = P(e, u, -2.2); k.at(x, W.y1, z, e.yaw).box('#8a5638', w - 0.1, h, 4.2).box('#b58258', w + 0.1, 0.14, 4.4, 0, h * 0.5, 0).box('#c9b9a0', w + 0.2, 0.12, 4.6, 0, h, 0); } k.at(); } const [x, z] = P(S.e, S.e.l / 2, 0.2); k.box('#c9b9a0', S.e.l + 0.6, 0.16, 1.2, x, 3.2, z, S.yaw); c.far.add(k.mesh(M.stone()));
  },
};
export const EXTRA = Object.fromEntries(Object.keys(LOOK).filter(id => ONE[id] || LOOK[id].zug).map(id => [id, c => { zug(c); ONE[id]?.(c); }]));
