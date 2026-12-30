// Berlin Life — kastanienallee/extras: what is special about single houses: the Prater, corner towers, bays, two new buildings under one number, painted words. c: docs/STREETS.md.
//   Everything along a wall: P(e, u, d) = u metres along it (left to right as you face it), d in front of it.
import { Build, M, put, sign } from '../kit.js';
import { SANS } from '../street.js';

const PI = Math.PI, P = (e, u, d = 0) => [e.a[0] + e.t[0] * u + e.n[0] * d, e.a[1] + e.t[1] * u + e.n[1] * d], HAND = 'italic 700 {s}px "Segoe Print", "Bradley Hand", "Comic Sans MS", cursive';
/** Another front on a part of a wall. */
const patch = (c, e, u0, u1, y0, y1, col, style, o = {}, d = 0.05) => c.f.wall(P(e, u0, d), P(e, u1, d), y0, y1, col, style, o);
/** A corner tower: walls on an arc round a point behind the corner, a ledge and a cap. a, b: from and to (0 = south, + = east), n sides. hat: [[radius, height] …]. */
function tower(c, x, z, r, y0, y1, a, b, n, cap, hat, o = {}) {
  const [X, Z] = c.at(x, z), q = Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [X + Math.sin(t) * r, Z + Math.cos(t) * r]; }), k = new Build(), s = c.o, line = s.line || s.col, N = Math.round(2 * PI / Math.abs((b - a) / n)), st = o.st || s.st;
  for (let i = 0; i < n; i++) c.f.wall(q[i], q[i + 1], y0, y1, o.col || s.col, o.style || 'plain', { st: (y1 - y0) / Math.max(1, Math.round((y1 - y0) / st)), bay: o.bay || 1.9 });
  const top = c.wall(x, z).y1 - 0.6; if (y1 > top + 1) for (let i = 0, m = Math.max(1, N - n), g = 2 * PI - Math.abs(b - a), at = t => [X + Math.sin(t) * r, Z + Math.cos(t) * r]; i < m; i++) c.f.wall(at(b + g * i / m), at(b + g * (i + 1) / m), top, y1, o.col || s.col, 'wall');
  const turn = PI / N - a; k.at(X, 0, Z, -turn + PI / N); k.cyl(line, r + 0.25, r + 0.25, 0.35, 0, y1 - 0.2, 0, N); if (y0 > 1) k.cyl(line, r - 0.7, r + 0.08, 0.6, 0, y0 - 0.55, 0, N); k.lathe(cap, hat, 0, y1 + 0.12, 0, N); k.at(); c.far.add(k.mesh(M.stone()));
}
/** A wall painted with a few words of our own. */
const paint = (c, x, z, u, text, w, h, y, color, font = HAND, o = {}) => { const a = c.wall(x, z), [X, Z] = P(a.e, u * a.e.l, o.d ?? 0.1); c.near.add(put(sign(text, w, h, { color, font, night: 0.15, day: 0.02, ...o }), X, y, Z, a.yaw)); };
/** Cream bands and piers over the red fields, storey by storey. */
const bands = (c, x, z, col) => { const w = c.wall(x, z), e = w.e, { h0, st, bay } = c.o, n = Math.max(1, Math.round((w.y1 - h0) / st)), h = (w.y1 - h0) / n, m = Math.round(e.l / bay); for (let i = 0; i < n; i++) c.r.on(e, 0, e.l, h0 + (i + 1) * h - 0.35, h0 + (i + 1) * h + 0.32, 0.14, col); for (let i = 0; i < m; i++) for (const s of [-1, 1]) { const u = (i + 0.5) * e.l / m + s * 0.72; c.r.on(e, u - 0.14, u + 0.14, h0 + 0.3, w.y1 - 0.4, 0.1, col, 0, true); } };

export const EXTRA = {
  // Prater: three eyebrow dormers, a round gateway at the right, the name, a string of lamps over the way into the garden
  k7: c => {
    const w = c.wall(221, -2269), e = w.e, k = new Build(), n = new Build(), g = new Build();
    for (const u of [0.3, 0.53, 0.76]) { const [X, Z] = P(e, e.l * u, -1.5); k.at(X, 0, Z, w.yaw); const brow = (w2, h) => Array.from({ length: 13 }, (_, i) => { const t = i / 6 - 1; return [t * w2, h * Math.cos(t * PI / 2) ** 2]; }), q = m => [X + Math.sin(w.yaw) * m, Z + Math.cos(w.yaw) * m], [ax, az] = q(-2.4), [bx, bz] = q(0.62); k.at(); k.prism('#c05a3e', brow(1.9, 1.05), 3, ax, 11.75, az, w.yaw).prism('#33291f', brow(1.15, 0.6), 0.04, bx, 11.85, bz, w.yaw); } k.at(); c.far.add(k.mesh(M.stone()));
    const [gx, gz] = P(e, e.l - 2, 0.04), R = 1.55, s = 2.3, arch = m => { const q = [[-R - m, 0], [R + m, 0], [R + m, s]]; for (let i = 1; i < 10; i++) q.push([Math.cos(i / 10 * PI) * (R + m), s + Math.sin(i / 10 * PI) * (R + m)]); q.push([-R - m, s]); return q; }; n.prism('#c9c0aa', arch(0.35), 0.14, gx, 0, gz, w.yaw).prism('#2b2620', arch(0), 0.18, gx, 0, gz, w.yaw); c.near.add(n.mesh(M.stone()));
    c.word('PRATER', 6.4, 1.05, 219, -2266, 5.35, { font: SANS, color: '#5a3a2a', far: 1, d: 0.12 });
    const A = c.at(209.5, -2253.5), B = c.at(197.5, -2234.5), L = Math.hypot(B[0] - A[0], B[1] - A[1]), yaw = Math.atan2(-(B[1] - A[1]), B[0] - A[0]), m = new Build(), at = t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
    for (const t of [0.12, 0.42, 0.72]) { const [X, Z] = at(t); m.cyl('#3b3a36', 0.06, 0.08, 4.2, X, 0, Z, 6); } for (let i = 0; i < 24; i++) { const t = 0.12 + 0.6 * i / 23, f = (i / 23 * 2) % 1, [X, Z] = at(t); g.ball(['#ffd27a', '#ff9a6a', '#ffe9b0', '#b8e08a'][i % 4], 0.09, X, 4.05 - Math.sin(f * PI) * 0.55, Z, 5); } c.near.add(m.mesh(M.stone())); c.near.add(g.mesh(M.glow()));
    const [sx, sz] = at(0.27); void L; c.near.add(put(sign('BIERGARTEN', 4.6, 0.7, { color: '#f3e7c6', bg: '#2f4a34', font: SANS, night: 0.8 }), sx, 3, sz, yaw + PI)); c.near.add(put(sign('BIERGARTEN', 4.6, 0.7, { color: '#f3e7c6', bg: '#2f4a34', font: SANS, night: 0.8 }), sx, 3, sz, yaw));
  },
  // the two corners of Oderberger Straße: eight sided, low red caps
  k15: c => tower(c, 143, -2154.6, 2.5, 4.2, 21.6, -1.96, 1.96, 5, '#a8513a', [[2.75, 0], [2.6, 0.25], [1.4, 0.85], [0.01, 1.15]], { bay: 1.8, col: '#eee8da' }),
  k93: c => tower(c, 167.4, -2139.4, 2.6, 4.2, 23, -2.75, 1.18, 5, '#9a5a48', [[3.1, 0], [2.7, 0.5], [1.5, 1.5], [0.01, 2.3]], { bay: 1.9 }),
  k85: c => bands(c, 84, -2019, '#e6dcc6'),
  k91: c => { bands(c, 137, -2099, '#e8e0cc'); tower(c, 145.8, -2106.6, 1.9, 4.3, 19, 2.0, 4.6, 4, '#c4573a', [[2.05, 0], [1.6, 0.7], [0.01, 1.2]], { col: '#e0d8c3', bay: 1.4 }); },
  // the blunt head of the block at Schwedter Straße, one storey more
  k36a: c => tower(c, -80.2, -1821.4, 3, 4.2, 24.6, -0.2, 3.1, 5, '#8d8875', [[3.2, 0], [2.4, 0.4], [0.01, 0.6]], { bay: 1.9, style: 'plain' }),
  k60: c => tower(c, -157.2, -1634, 2.7, 0.02, 20.6, -2.95, -0.2, 4, '#4d5256', [[3.05, 0], [2.6, 0.5], [1.2, 1.7], [0.01, 2.3]], { bay: 1.9, st: 3.1 }),
  k59: c => tower(c, -171, -1610.4, 2.9, 4.1, 24.4, 1.9, 4.7, 3, '#66686a', [[3.05, 0], [2.7, 0.2], [0.01, 0.35]], { bay: 2.1 }),
  // sky blue corner with a round balcony on every floor
  k55: c => { const [X, Z] = c.at(-214.4, -1539), b = '#9fb0bd', k = new Build(); tower(c, -214.4, -1539, 2.8, 4.1, 24.2, -2.9, -0.25, 6, '#9aa1a6', [[2.9, 0], [0.01, 0.1]], { col: b, style: 'punch', bay: 1.5 }); for (let i = 0; i < 6; i++) { const y = 4.1 + i * 3.35; if (y > 22) break; k.cyl('#d8dad8', 3.7, 3.7, 0.16, X, y - 0.08, Z, 20).cyl('#7d8a96', 3.72, 3.72, 0.08, X, y + 0.96, Z, 20).cyl('#9aa7b0', 3.68, 3.68, 0.5, X, y + 0.3, Z, 20); } c.far.add(k.mesh(M.stone())); },
  // right half of 63 and 64: a frame of stone with loggias as deep as a room
  k63: c => { const w = c.wall(-125, -1692), e = w.e, m = e.l * 0.53; patch(c, e, m, e.l, 4, 21, '#d3cbb9', 'rahmen', { st: 3.4 }, 0.12); patch(c, e, m, e.l, 0, 4, '#b9b09d', 'shop', { st: 4 }, 0.12); c.r.on(e, m - 0.25, m + 0.25, 0, 21.4, 0.3, '#c9c0ad'); c.r.on(e, m, e.l, 20.7, 21.2, 0.4, '#c9c0ad'); },
  // two houses that were occupied and stayed: the words are ours, no banner of the real houses is copied
  k86: c => {
    paint(c, 94, -2033, 0.5, 'WIR WOHNEN HIER NOCH', 8.2, 0.66, 4.42, '#f0e6ee', HAND, { bg: '#6a3f7d', d: 0.24 }); paint(c, 94, -2033, 0.2, 'bunt bleibt', 2.4, 0.5, 3.45, '#d98ab8'); paint(c, 94, -2033, 0.82, 'grau steht uns', 2.8, 0.5, 3.45, '#e8dcae');
    const w = c.wall(94, -2033), k = new Build(), cols = ['#c7576f', '#d98a4a', '#e0c65a', '#5f9a6a', '#4f7fb0', '#8a5fa0']; for (let i = 0; i < 17; i++) { const t = (i + 0.5) / 17, [X, Z] = P(w.e, 0.8 + (w.e.l - 1.6) * t, 0.3); k.at(X, 11.35 - Math.sin(t * PI) * 0.9, Z, w.yaw).box(cols[i % 6], 0.42, 0.55, 0.02, 0, -0.55, 0); } k.at(); c.near.add(k.mesh(M.stone()));
  },
  k77: c => { paint(c, 6, -1902, 0.5, 'OFFENER HOF', 3.2, 0.55, 3.75, '#e9dfc4', SANS, { bg: '#3f5f4c', d: 0.2 }); paint(c, 6, -1902, 0.18, 'Kino im Hof, zweite Tür', 2.2, 0.32, 2.7, '#4a4034', HAND); },
  k71: c => { const w = c.wall(-39, -1837); for (const u of [0.02, 0.98]) c.r.on(w.e, w.e.l * u - 0.35, w.e.l * u + 0.35, 4.8, 21.6, 0.35, '#6a4e42'); },
};
