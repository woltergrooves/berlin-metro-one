// Berlin Life — turmstrasse/extras: what is special about single houses: the folded brick of the Schultheiss Quartier and the chimney behind it, the scaffolding at 31, the pier of the former Hertie, the roof garden of 38, copper, mosaic, bays, tents. c: docs/STREETS.md.
//   Everything along a wall: P(e, u, d) = u metres along it (left to right as you face it), d in front of it.
import { Build, M } from '../kit.js';
import { edge, SANS } from '../street.js';

const PI = Math.PI, P = (e, u, d = 0) => [e.a[0] + e.t[0] * u + e.n[0] * d, e.a[1] + e.t[1] * u + e.n[1] * d];
/** Another front on a part of a wall. */
const patch = (c, e, u0, u1, y0, y1, col, style, o = {}, d = 0.05) => c.f.wall(P(e, u0, d), P(e, u1, d), y0, y1, col, style, o);
/** A box of windows in front of a wall, with its two sides and a lid. */
function box(c, e, u0, u1, y0, y1, d, col, style, o = {}) { const L = [P(e, u0), P(e, u0, d), P(e, u1, d), P(e, u1)]; for (let i = 0; i < 3; i++) c.f.wall(L[i], L[i + 1], y0, y1, col, i === 1 ? style : 'wall', { from: y0, ...o }); for (const y of [y0 - 0.1, y1]) c.r.on(e, u0 - 0.05, u1 + 0.05, y, y + 0.14, d + 0.06, c.o.line || col); }
/** A tent of slate or metal over a corner. */
const hat = (c, x, z, r, y, h, col, n = 8) => { const [X, Z] = c.at(x, z), k = new Build(); k.cyl(c.o.line || c.o.col, r, r, 0.3, X, y - 0.1, Z, n).spire(col, r, h, X, y + 0.2, Z, n); c.far.add(k.mesh(M.stone())); };
/** A house door for walls without a ground floor of their own: round or straight head, two leaves, a step. */
function portal(c, x, z, w, h, { round = 1, col = c.o.line, door = '#4a3a2c' } = {}) {
  const a = c.wall(x, z), [X, Z] = P(a.e, a.p, 0.03), k = new Build(), r = w / 2, s = round ? h - r : h, pts = m => { const q = [[-r - m, 0], [r + m, 0], [r + m, s + (round ? 0 : m)]]; if (round) for (let i = 1; i < 9; i++) q.push([Math.cos(i / 9 * PI) * (r + m), s + Math.sin(i / 9 * PI) * (r + m)]); q.push([-r - m, s + (round ? 0 : m)]); return q; };
  k.prism(col, pts(0.32), 0.16, X, 0, Z, a.yaw).prism(door, pts(0), 0.2, X, 0, Z, a.yaw).at(X, 0, Z, a.yaw).box('#1d1814', 0.05, s, 0.04, 0, 0, 0.21).box('#9a968c', w + 0.9, 0.14, 0.9, 0, 0, 0.45); for (const m of [-1, 1]) for (const y of [0.35, s * 0.5]) k.box('#66523f', w * 0.34, s * 0.36, 0.03, m * w * 0.24, y, 0.2); k.at(); c.far.add(k.mesh(M.stone()));
}
/** The new brick of the Quartier: fields with wide and with narrow windows, a fold between every two of them. parts: [wide?, windows]. */
function dudler(c, e, parts, y0, y1) {
  const W = p => p[1] * (p[0] ? 3.15 : 2.05), k = e.l / parts.reduce((s, p) => s + W(p), 0); let u = 0; const top = y0 + 4 * (y1 - y0 - 1.1) / 4;
  for (const p of parts) { const v = u + W(p) * k; patch(c, e, u, v, y0, top, c.o.col, p[0] ? 'dudQ' : 'dudS', { st: (top - y0) / 4, bay: W(p) * k / p[1] }); const b = (v - u) / p[1]; for (let i = 0; i <= p[1]; i++) { const x = Math.min(e.l - 0.2, Math.max(0.2, u + i * b)); c.r.on(e, x - 0.17, x + 0.17, y0 - 1, y1 - 0.3, i % 2 ? 0.16 : 0.28, c.o.line); } u = v; }
}

export const EXTRA = {
  t25_2: c => {
    const w = c.wall(-4329, -880); dudler(c, w.e, [[1, 2], [0, 3], [1, 9], [0, 3], [1, 3], [0, 2], [1, 4], [0, 3], [1, 5]], 9.2, w.y1); const s = c.wall(-4376, -890); if (s.e.l < 30) dudler(c, s.e, [[1, 3], [0, 2]], 9.2, s.y1);
    // the name stands on the edge of the roof, plain letters
    c.word('SCHULTHEISS QUARTIER', 15, 1.1, -4362, -882, w.y1 + 0.7, { font: SANS, color: '#2e2a26', far: 1, d: 0.1 });
  },
  // Chimney of the brewery (height estimated)
  brau3: c => { const [X, Z] = c.at(-4303, -1036), k = new Build(); k.box('#b98d58', 4.6, 7, 4.6, X, 0, Z); k.lathe('#b5713f', [[1.95, 0], [1.75, 8], [1.35, 27], [1.3, 29], [1.65, 29.6], [1.65, 30.6], [1.3, 31.2], [0.01, 31.2]], X, 7, Z, 14); for (let i = 0; i < 7; i++) k.cyl('#6f5a48', 1.86 - i * 0.075, 1.86 - i * 0.075, 0.12, X, 11 + i * 3.4, Z, 14); c.far.add(k.mesh(M.stone())); },
  // the little round turret at the corner of the hall
  brau: c => { const [X, Z] = c.at(-4373.6, -972.6), k = new Build(); k.cyl('#d9b877', 1, 1, 4, X, 19.5, Z, 10).cyl('#c99a5a', 1.2, 1.2, 0.35, X, 23.3, Z, 10).spire('#56636b', 1.25, 2.6, X, 23.6, Z, 10).cyl('#c99a5a', 0.4, 1.05, 1.2, X, 18.3, Z, 10); c.far.add(k.mesh(M.stone())); },
  // former Hertie: the white pier gets narrower on its way down
  t29: c => { const { e, yaw, y1 } = c.wall(-4474, -889), k = new Build(), [X, Z] = P(e, e.l * 0.58, 0.05); k.prism('#eceeee', [[-0.55, 0], [0.55, 0], [0.95, y1 - 5], [2.6, y1 - 1.6], [2.6, y1 - 0.4], [-2.6, y1 - 0.4], [-2.6, y1 - 1.6], [-0.95, y1 - 5]], 0.5, X, 0, Z, yaw); for (let i = 1; i < 5; i++) c.r.on(e, 0, e.l, 5.2 + i * 4.45 - 0.55, 5.2 + i * 4.45 - 0.4, 0.22, '#8d9396'); c.far.add(k.mesh(M.stone())); },
  // no. 31 in 2025: poles, planks and a net along the whole front
  t31: c => {
    const { e, y1, yaw } = c.wall(-4547, -893), k = new Build(), n = Math.round(e.l / 2.5), H = y1 + 1, G = '#9aa0a2', A = d => u => P(e, u, d), near = A(0.35), out = A(1.25); for (let i = 0; i <= n; i++) { const u = Math.min(e.l - 0.1, 0.1 + i * e.l / n); for (const f of [near, out]) { const [x, z] = f(u); k.box(G, 0.06, H, 0.06, x, 0, z); } }
    for (let y = 3; y < H; y += 2.1) { const [x, z] = P(e, e.l / 2, 0.8); k.at(x, y, z, yaw).box('#b79a6c', e.l, 0.07, 0.85, 0, 0, 0).box(G, e.l, 0.05, 0.05, 0, 0.5, 0.45).box(G, e.l, 0.05, 0.05, 0, 1, 0.45).box('#c9a86f', e.l, 0.16, 0.03, 0, 0.05, 0.47); k.at(); }
    for (let i = 0; i < n; i += 3) for (let j = 0; j < 8; j++) { const a = out(i * e.l / n), b = out((i + 1) * e.l / n), y = 3 + j * 2.1; if (y + 2.1 < H) k.bar(G, [a[0], y, a[1]], [b[0], y + 2.1, b[1]], 0.05); } c.far.add(k.mesh(M.stone()));
  },
  // no. 38: the heavy bay with its pavilion in the roof garden, green edge, planting
  t38: c => {
    const { e, y1, yaw } = c.wall(-4843, -932), m = e.l * 0.5, w = 2.9, k = new Build(), [X, Z] = P(e, m, 0); box(c, e, m - w, m + w, 4.9, y1 + 0.4, 0.95, '#cdc7b8', 'eng', { st: (y1 - 4.5) / 4, bay: 2.8 }); c.f.wall(P(e, m - w, 0.9), P(e, m + w, 0.9), y1 + 0.4, y1 + 3, '#cdc7b8', 'klein', { st: 2.6, bay: 1.7 }); for (const s of [-1, 1]) c.f.wall(...(s < 0 ? [P(e, m - w, -3), P(e, m - w, 0.9)] : [P(e, m + w, 0.9), P(e, m + w, -3)]), y1 + 0.2, y1 + 3, '#cdc7b8', 'wall', {});
    k.at(X, y1 + 3, Z, yaw); k.prism('#c3cdd2', [[-w - 0.25, 0], [w + 0.25, 0], [w + 0.2, 0.5], [w - 0.8, 1.35], [1, 1.75], [-1, 1.75], [-w + 0.8, 1.35], [-w - 0.2, 0.5]], 4.3, 0, 0, -3.1); for (const s of [-1, 1]) { k.box('#8dbfae', e.l / 2 - w - 0.3, 1, 0.18, s * (e.l / 4 + w / 2), -2.9, 0.1); for (let i = 0; i < 4; i++) k.ball(i % 2 ? '#55753f' : '#6d8a48', 0.5 + (i % 3) * 0.14, s * (w + 0.9 + i * 1.35), -1.75, -0.5, 6); } k.at(); c.far.add(k.mesh(M.stone()));
  },
  // no. 42: white wall that falls apart into green tiles
  t42: c => { const { e } = c.wall(-4946, -949), r = c.r, G = ['#2f6b52', '#3c7d61', '#27594a']; let s = 7; const R = () => (s = s * 16807 % 2147483647) / 2147483647, q = 0.62; for (let u = e.l * 0.5; u < e.l - 0.3; u += q) for (let y = 4.4; y < 9.8; y += q) if (R() < ((u / e.l - 0.5) * 2) ** 0.8 * 1.05) r.on(e, u + 0.03, u + q - 0.03, y, y + q - 0.06, -1.05, G[Math.floor(R() * 3)], -1.3); },
  // no. 20: cream bays and a strip of glass on the wall above the stilts
  t20: c => { const e = longest(c, -4038, -871, 2, 5); if (!e) return; for (const u of [0.24, 0.76]) box(c, e, e.l * u - 1.6, e.l * u + 1.6, 3.2, 18.3, 0.7, '#ecd3a6', 'quer', { st: 3.02, bay: 3.1 }); patch(c, e, e.l * 0.5 - 0.6, e.l * 0.5 + 0.6, 3.3, 18, '#3a3f44', 'glass', { st: 3 }); for (const u of [0.06, 0.94]) { const [X, Z] = P(e, e.l * u, -0.4), k = new Build(); k.box('#cfc8ba', 0.6, 3, 0.6, X, 0, Z); c.far.add(k.mesh(M.stone())); } },
  // no. 9: tent roof over the lavender corner · 10: glass pavilion over the corner
  t9: c => { const w = c.wall(-3800, -885); patch(c, w.e, 0.02, 5.2, 4.3, Math.min(w.y1, 16.3), '#c3c1b9', 'eng', { st: 4, bay: 2.5 }, 0.12); hat(c, -3808, -888, 3.5, 20.2, 2.6, '#6b7679', 6); },
  t10: c => { const [X, Z] = c.at(-3834, -885.5), k = new Build(), y = 20.6; k.cyl('#dfe3e4', 2.7, 2.7, 0.2, X, y, Z, 8).cyl('#5f7f8c', 2.35, 2.35, 2.1, X, y + 0.2, Z, 8).spire('#e6e9e9', 2.9, 1.1, X, y + 2.3, Z, 8); c.far.add(k.mesh(M.stone())); },
  // hospital: dark stripes between the storeys, white stones over the middle
  tx_7: c => { portal(c, -4052, -871, 1.6, 3.2, { door: '#5a4a3a' }); for (const w of [c.wall(-4071, -871), longest(c, -4062, -871, 2, 4), c.wall(-4052, -871)]) { if (!w) continue; const e = w.e || w, y1 = 19.4, y0 = w.e ? 0 : 3.2; for (let i = 1; i < 4; i++) c.r.on(e, 0, e.l, i * y1 / 4 - 0.1, i * y1 / 4 + 0.32, 0.1, '#b9a690'); for (let y = y0 + 1; y < y1 - 1; y += 1.2) c.r.on(e, 0.1, e.l - 0.1, y, y + 0.09, 0.02, '#6f2a24'); } },
  // doors of the two schools: one for the boys, one for the girls
  t75: c => { portal(c, -5060, -934, 1.9, 3.4, { round: 0 }); portal(c, -5000, -923, 1.9, 3.4, { round: 0 }); }, t86: c => { portal(c, -3966, -838, 1.7, 3.5); portal(c, -3931, -839, 1.7, 3.5); },
  // health office and post office: plain letters of our own
  t22: c => c.word('GESUNDHEITSAMT', 9, 0.6, -4110, -870, 3.25, { font: SANS, color: '#e9ecee' }), tx_6: c => { const { e } = c.wall(-4221, -875); c.word('POST', 3.2, 0.7, -4236, -875, 4.1, { font: SANS, color: '#4a4f52' }); c.r.on(e, 0, e.l, 0, 1.1, 0.12, '#aeb1ae'); portal(c, -4235, -876, 1.9, 3.1, { round: 0, col: '#aeb1ae' }); },
  t33: c => { const { e, y1 } = c.wall(-4600, -897); c.r.on(e, 0, e.l, y1 - 1.6, y1 - 0.1, 0.12, '#6fc4b4'); },
};
/** The longest wall near a point that begins between y0 and y1. */
function longest(c, x, z, ya, yb) { const [X, Z] = c.at(x, z); let b = null; for (const [y0, , yard, L] of c.H.W) if (!yard && y0 > ya && y0 < yb) for (let i = 0; i + 1 < L.length; i++) { const [a, q] = [L[i], L[i + 1]], l = Math.hypot(q[0] - a[0], q[1] - a[1]); if (l > 6 && Math.hypot((a[0] + q[0]) / 2 - X, (a[1] + q[1]) / 2 - Z) < 6 && (!b || l > b.l)) b = edge(a, q); } return b; }
