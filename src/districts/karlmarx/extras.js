// Berlin Life — karlmarx/extras: what is special about single houses: the courthouse with its two red onion domes, the glass head of the Arcaden, the golden bays of the old C&A, domes and points at the corners, a painted side wall.
//   EXTRA[id](c): c.far, c.near groups; c.at(x, z) city metres → metres in the group; c.word(text, w, h, x, z, y) letters on the wall (docs/STREETS.md). P(e, u, d) = u metres along a wall, d in front of it.
import { Build, M, picture, put } from '../kit.js';
import { SANS, edge } from '../street.js';

const PI = Math.PI, P = (e, u, d = 0) => [e.a[0] + e.t[0] * u + e.n[0] * d, e.a[1] + e.t[1] * u + e.n[1] * d], RED = '#b5402f';
/** Fronts that lie back over a row of shops: the survey calls them yard walls. They get the look (col, style, o) when they look towards n. */
const fill = (n, col, style, o = {}) => c => { for (const [y0, y1, yard, q] of c.H.W) if (yard && y0 < 24 && y1 - y0 > 2.4) for (let i = 0; i + 1 < q.length; i++) { const e = edge(q[i], q[i + 1]); if (e.l > 1.5 && e.n[0] * n[0] + e.n[1] * n[1] > 0.75) c.f.wall(P(e, 0, 0.06), P(e, e.l, 0.06), y0, y1, col, style, o); } };
/** A round corner: walls on an arc from angle a to b (0 = south, + = east). */
function round(c, x, z, r, y0, y1, a, b, n, col, style, o = {}) { const [X, Z] = c.at(x, z), q = Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [X + Math.sin(t) * r, Z + Math.cos(t) * r]; }); for (let i = 0; i < n; i++) c.f.wall(q[i], q[i + 1], y0, y1, col, style, o); }
/** A little tower on a corner: drum, roof (dome, onion or point) and a knob. */
function cap(c, x, z, y, r, { kind = 'dome', col = '#7f878c', wall = '#e6dcc6', drum = 1.6, h = r * 1.1 } = {}) {
  const [X, Z] = c.at(x, z), k = new Build(); k.cyl(wall, r, r, drum, X, y, Z, 16).cyl(wall, r + 0.25, r + 0.25, 0.3, X, y + drum - 0.2, Z, 16); const t = y + drum;
  if (kind === 'dome') k.dome(col, r * 0.98, h, X, t, Z, { n: 18, ribs: 8, rib: col }).cyl(wall, r * 0.24, r * 0.2, r * 0.45, X, t + h - 0.1, Z, 10).dome(col, r * 0.28, r * 0.3, X, t + h + r * 0.3, Z, { n: 10 }).cyl('#8d8a80', 0.07, 0.03, 1.3, X, t + h + r * 0.55, Z, 5);
  else if (kind === 'onion') k.lathe(col, [[r * 1.02, 0], [r * 1.12, h * 0.16], [r * 1.02, h * 0.36], [r * 0.62, h * 0.55], [r * 0.34, h * 0.66], [r * 0.36, h * 0.74], [r * 0.16, h * 0.86], [0.03, h]], X, t, Z, 16).cyl('#8d8a80', 0.06, 0.03, 1.2, X, t + h - 0.2, Z, 5);
  else k.spire(col, r * 1.12, h, X, t, Z, 8).cyl('#8d8a80', 0.06, 0.03, 1.2, X, t + h - 0.3, Z, 5);
  c.far.add(k.mesh(M.stone()));
}
/** A tiled roof over a wing from a to b (city metres), w = half its width, y = eaves, h = height of the ridge. e0, e1: how far the ends slope in. */
function wing(c, a, b, w, y, h, e0 = 0, e1 = 0) {
  const A = c.at(...a), B = c.at(...b), e = edge(A, B), q = (u, d, up) => { const p = P(e, u, d); return [p[0], y + up, p[1]]; }, L = e.l, face = V => c.f.face(V, RED, 'pan');
  face([q(0, w, 0), q(L, w, 0), q(L - e1, 0, h), q(e0, 0, h)]); face([q(0, -w, 0), q(L, -w, 0), q(L - e1, 0, h), q(e0, 0, h)]);
  // the roof goes on down behind the cornice, so no sky shows under it
  c.f.wall(P(e, 0, w), P(e, L, w), y - 1, y, '#cbb68c', 'wall'); c.f.wall(P(e, L, -w), P(e, 0, -w), y - 1, y, '#cbb68c', 'wall');
  for (const [u, i] of [[0, e0], [L, -e1]]) c.f.face([q(u, w, 0), q(u, -w, 0), q(u + i, 0, h)], i ? RED : '#e7d8b2', i ? 'pan' : 'wall', i ? undefined : (nx, ny, nz) => (nx * e.t[0] + nz * e.t[1]) * (u ? 1 : -1) < 0);
}
/** The outline of a curved gable with shoulders, w wide and h high. */
const curl = (w, h) => { const H = [[1, 0], [1, 0.2], [0.84, 0.25], [0.74, 0.4], [0.7, 0.56], [0.52, 0.6], [0.42, 0.76], [0.36, 0.9], [0.2, 0.95], [0, 1.06]].map(([a, b]) => [a * w / 2, b * h]); return [...H, ...H.slice(0, -1).reverse().map(([a, b]) => [-a, b])]; };

export const EXTRA = {
  // the courthouse: roofs over the four wings, the sandstone front at the crossing between two round towers, curled gables along the street
  k79: c => {
    const S = '#c4b08a', L = '#d8c7a2', y = 17.6; for (const [, R] of c.H.F) c.f.flat(R, y - 0.6, '#8d5a48', 'bitumen');
    wing(c, [1657.4, 4195.8], [1693, 4233], 5.9, y, 6.6); wing(c, [1702, 4233.4], [1751.6, 4192], 5.3, y, 6.4, 0, 4); wing(c, [1705.6, 4197], [1719, 4213], 5, y, 5.4); wing(c, [1680.6, 4208], [1699, 4192], 5, y, 5.4); wing(c, [1697, 4241.2], [1697.6, 4221], 8.2, y, 8.4, 0, 6);
    const W = new Build(), k = new Build(), [x, z] = c.at(1696.8, 4241.4), g = 11.6; W.at(x, 0, z + 0.55, -0.02); k.prism(S, curl(g, 9), 0.7, x, y - 0.3, z - 0.2, -0.02).prism(L, curl(g + 0.7, 9.5), 0.4, x, y - 0.3, z - 0.3, -0.02); k.at(x, 0, z + 0.55, -0.02);
    k.box('#e0d0a8', g, 13, 0.3, 0, 4.5, -0.17);
    for (let f = 0; f < 3; f++) for (let i = -2; i <= 2; i++) { k.box(L, 1.75, 0.22, 0.3, i * 2.2, 5.3 + f * 4.2, 0).box('#e9dfc6', 1.25, 0.09, 0.14, i * 2.2, 7.2 + f * 4.2, 0.04).box('#e9dfc6', 0.1, 2.3, 0.14, i * 2.2, 5.7 + f * 4.2, 0.04).box(L, 0.2, 2.6, 0.26, i * 2.2 - 0.74, 5.5 + f * 4.2, 0.03).box(L, 0.2, 2.6, 0.26, i * 2.2 + 0.74, 5.5 + f * 4.2, 0.03); W.box('#2b2f31', 1.25, 2.3, 0.1, i * 2.2, 5.7 + f * 4.2, 0.02); k.box(L, 1.75, 0.24, 0.34, i * 2.2, 8.05 + f * 4.2, 0); }
    for (let i = -1; i <= 1; i++) k.box('#2b2f31', 1.1, 2.1, 0.1, i * 1.9, y + 1.6, 0.02).box(L, 1.5, 0.22, 0.3, i * 1.9, y + 3.75, 0); k.box(L, g, 0.3, 0.5, 0, y - 0.2, 0).cyl('#2b2f31', 0.55, 0.55, 0.1, 0, y + 5.6, 0, 14);
    k.arch(L, 4.4, 5, 2.6, 2.2, 0.7, 0, 0, 0.1).box('#4a3526', 2.5, 3.4, 0.1, 0, 0, 0.05); for (let i = 0; i < 4; i++) k.box('#a59c8c', 5.4 - i * 0.3, 0.15 * (i + 1), 0.4, 0, 0, 1.9 - i * 0.38); k.at();
    for (const [tx, tz] of [[1688.6, 4238.3], [1705, 4239]]) { const [X, Z] = c.at(tx, tz); k.cyl(S, 2.75, 2.75, 21, X, 0, Z, 18); for (const v of [4.6, 9, 13.2, 17.4, 20.9]) k.cyl(L, 2.95, 2.95, 0.3, X, v, Z, 18); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; for (const v of [6, 10.3, 14.6, 18.1]) { const at = (d, s = 0) => [X + Math.sin(a) * d + Math.cos(a) * s, Z + Math.cos(a) * d - Math.sin(a) * s], put = (kit, col, w, h, t, d, y, s) => { const [px, pz] = at(d, s); kit.box(col, w, h, t, px, y, pz, a); }; put(W, '#2b2f31', 0.76, 1.9, 0.08, 2.76, v); for (const s of [-0.47, 0.47]) put(k, L, 0.18, 2.1, 0.26, 2.78, v - 0.05, s); put(k, L, 1.2, 0.2, 0.34, 2.8, v + 1.9); put(k, L, 1.2, 0.14, 0.4, 2.8, v - 0.15); put(k, '#e9dfc6', 0.07, 1.9, 0.06, 2.82, v); put(k, '#e9dfc6', 0.76, 0.07, 0.06, 2.82, v + 1.25); } } W.at(); }
    c.far.add(W.mesh(M.glass()));
    c.far.add(k.mesh(M.stone())); cap(c, 1688.6, 4238.3, 21, 2.7, { kind: 'onion', col: '#8f3a2d', wall: S, drum: 0.4, h: 6.6 }); cap(c, 1705, 4239, 21, 2.7, { kind: 'onion', col: '#8f3a2d', wall: S, drum: 0.4, h: 6.6 });
    const G = new Build(); for (const [gx, gz, w, h] of [[1657, 4204, 10.6, 7.6], [1669.5, 4214.6, 6, 6], [1679.6, 4225.4, 6, 6], [1720, 4225.4, 6, 6], [1751, 4202, 9.6, 7]]) { const a = c.wall(gx, gz), [X, Z] = P(a.e, Math.max(w / 2, Math.min(a.e.l - w / 2, a.p)), -0.3); G.prism('#e7d8b2', curl(w, h), 0.6, X, y - 0.2, Z, a.yaw).prism(L, curl(w + 0.5, h + 0.35), 0.4, X, y - 0.2, Z, a.yaw); G.at(X, y, Z, a.yaw); for (const i of [-1, 0, 1]) G.box('#2b2f31', w * 0.13, 1.9, 0.08, i * w * 0.2, 0.9, 0.62); G.at(); } c.far.add(G.mesh(M.stone()));
  },
  k37b: c => { for (const [, R] of c.H.F) c.f.flat(R, 21.6, '#a9aeac', 'seam'); },
  // the shopping centre: the street side over its canopies, a round head of glass with rings of metal, coloured fields to the south
  k66: c => {
    fill([0.68, -0.73], '#8f999e', 'ribbon', { st: 3.6 })(c); round(c, 1612.6, 4204.6, 8.2, 8.8, 24.6, -0.35, 2.75, 12, '#a7b0b3', 'glass', { st: 3.6 }); round(c, 1614.6, 4204.6, 9.6, 0.4, 8.9, 0.2, 2.15, 8, '#a7b0b3', 'glass', { st: 4.2 });
    const k = new Build(), [x, z] = c.at(1612.6, 4204.6); for (let y = 9; y < 25; y += 3.6) k.cyl('#c3c9ca', 8.4, 8.4, 0.5, x, y, z, 36); k.cyl('#8f979a', 8.6, 8.6, 0.5, x, 24.6, z, 36).cyl('#8d8f52', 8.1, 8.1, 0.15, x, 25.1, z, 30); for (let i = 0; i < 15; i++) { const a = -0.3 + i / 14 * 3, X = x + Math.sin(a) * 7.8, Z = z + Math.cos(a) * 7.8; k.bar('#b7bdbe', [X, 9.6, Z], [x + Math.sin(a) * 12.4, 8.6, z + Math.cos(a) * 12.4], 0.14); } c.far.add(k.mesh(M.stone()));
    const q = [[1560, 4219, '#e3d87a', 7.5, 13], [1573, 4218, '#5f86b8', 7, 13.4], [1512, 4227, '#a84a78', 7, 15]]; for (const [a, b, col, y0, y1] of q) { const w = c.wall(a, b), e = w.e, h = Math.min(y1, w.y1 - 0.4); if (h > y0 + 1) c.f.wall(P(e, 0.3, 0.12), P(e, e.l - 0.3, 0.12), y0, h, col, 'wall', {}); } c.word('NEUKÖLLN ARCADEN', 11, 1, 1616, 4192, 7.2, { font: SANS, color: '#f4f2ec', night: 1, far: 1 });
  },
  // golden bays from the ground up, closed ribs between them, over the shop windows
  k95: c => { fill([-0.8, 0.6], '#c49a62', 'ribs', { st: 14 })(c); fill([0.2, 1], '#c49a62', 'ribs', { st: 14 })(c); }, k92: c => fill([0.8, -0.6], '#b3bdc5', 'ribbon', { st: 4.3, bay: 4.2 })(c),
  k2: c => cap(c, 1022, 3732.4, 21.4, 3.4, { kind: 'point', col: '#4a4e55', wall: '#b9a78d', drum: 1.2, h: 6.4 }), k1: c => cap(c, 1034.4, 3693.4, 20.1, 3.3, { kind: 'point', col: '#9aa0a2', drum: 1.1, h: 1.3 }), k12: c => cap(c, 1138.4, 3821.8, 23.4, 2.5, { kind: 'point', col: '#5f9a8c', wall: '#e4e4df', drum: 2, h: 7.5 }),
  k16: c => cap(c, 1160.6, 3836.4, 18.2, 2.4, { col: '#c9ccca', wall: '#e2d6be', drum: 2.6, h: 1.6 }), k24: c => cap(c, 1228.6, 3892, 21.4, 2.3, { kind: 'point', col: '#355e4a', wall: '#d9dfe2', h: 5.2 }), k34: c => cap(c, 1326, 3969.6, 19.2, 3.2, { kind: 'point', col: '#45484d', wall: '#cbc8c1', drum: 0.8, h: 4.6 }),
  k100: c => cap(c, 1846.6, 4484.2, 21, 2.9, { col: '#a3abae', wall: '#d8cbb0', drum: 2.4, h: 4 }), k104: c => cap(c, 1868.2, 4529.8, 21.2, 2.7, { col: '#7c8894', wall: '#ece4d0', drum: 2.6, h: 4.2 }), k108: c => cap(c, 1875.4, 4549.4, 18.8, 2.8, { col: '#4d4a4a', wall: '#e8dfca', drum: 2.6, h: 2.6 }),
  k75: c => { round(c, 1649, 4187.4, 4.6, 4.2, 20.4, -2.2, -1, 4, '#dcd8d0', 'plain', { st: 4.05, bay: 2.2 }); },
  // round the corner without a break: the survey cuts it into short pieces
  k53: c => { const a = c.wall(1486.5, 4050), k = new Build(), [x, z] = P(a.e, a.e.l / 2, 0.12); k.box('#234f9a', Math.min(2.6, a.e.l - 0.2), 2.4, 0.1, x, 4.7, z, a.yaw); c.near.add(k.mesh(M.stone())); },
  // our own picture on the bare side wall: hills of colour and a kite
  k50: c => {
    const q = document.createElement('canvas'); q.width = 512; q.height = 640; const g = q.getContext('2d'), sh = (col, ...p) => { g.fillStyle = col; g.beginPath(); p.forEach((v, i) => (i ? g.lineTo(...v) : g.moveTo(...v))); g.fill(); }; g.fillStyle = '#b9d0d8'; g.fillRect(0, 0, 512, 640);
    ['#7fa6a0', '#5d8a86', '#d8b56a', '#c47a58', '#6f4c62'].forEach((col, i) => { const y = 300 + i * 66; g.fillStyle = col; g.beginPath(); g.moveTo(0, y + 30); g.bezierCurveTo(140, y - 80 + i * 25, 300, y + 110 - i * 20, 512, y - 20); g.lineTo(512, 640); g.lineTo(0, 640); g.fill(); }); sh('#c9452f', [330, 90], [400, 150], [350, 240], [290, 150]); sh('#e8c65a', [330, 90], [400, 150], [340, 160]); g.strokeStyle = '#3d4448'; g.lineWidth = 3; g.beginPath(); g.moveTo(350, 240); g.bezierCurveTo(300, 330, 220, 330, 190, 430); g.stroke();
    const [x, z] = c.at(1458.2, 4075), n = [0.79, 0.61]; c.far.add(put(picture(q, 8.6, 11, { day: 0.03, night: 0.05 }), x + n[0] * 0.3, 8.6, z + n[1] * 0.3, Math.atan2(n[0], n[1])));
  },
};
