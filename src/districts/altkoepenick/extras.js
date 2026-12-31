// Berlin Life — altkoepenick/extras: what is special about single houses: the town hall wing along Rosenstraße, its two round turrets, the spire of St. Laurentius, onion and copper on the corners, eyebrows in old roofs. c: docs/STREETS.md.
//   The tower and the street fronts of the town hall stand in ../outer/koepenick.js. P(e, u, d) = u metres along a wall (left to right as you face it), d in front of it.
import { Build, M, THREE } from '../kit.js';

const PI = Math.PI, P = (e, u, d = 0) => [e.a[0] + e.t[0] * u + e.n[0] * d, e.a[1] + e.t[1] * u + e.n[1] * d];
/** Outline of a small gable, w wide and h high: round, eye (a flat eyebrow), tri or box. */
const outline = (shape, w, h) => { const r = w / 2; if (shape === 'box') return [[-r, 0], [r, 0], [r, h], [-r, h]]; if (shape === 'tri') return [[-r, 0], [r, 0], [r, h * 0.5], [0, h], [-r, h * 0.5]]; const s = shape === 'eye' ? 0 : h - r, q = s > 0 ? [[-r, 0], [r, 0]] : []; for (let i = 0; i <= 10; i++) { const a = i / 10 * PI; q.push([Math.cos(a) * r, s + Math.sin(a) * (h - s)]); } return q; };
/** Dormers on the roof over the wall nearest to (x, z): at u metres along it, foot at height y, front d behind the wall, D deep. */
function dormers(c, x, z, us, y, { w = 1.4, h = 1.9, shape = 'round', col = '#a9b0b3', face = '#ece8dd', d = -0.4, D = 2.4 } = {}) {
  const a = c.wall(x, z), k = new Build(), rim = 0.16; for (const u of us) { const [X, Z] = P(a.e, u, d - D), [x1, z1] = P(a.e, u, d); k.prism(col, outline(shape, w, h), D, X, y, Z, a.yaw).prism(face, outline(shape, w - rim, h - rim * 0.6), 0.04, x1, y, z1, a.yaw).prism('#272d30', outline(shape, w - rim * 3.2, h - rim * 2.4), 0.07, x1, y + rim * 0.7, z1, a.yaw); if (shape !== 'eye') k.box(face, 0.07, h - rim * 2.4, 0.1, x1, y + rim * 0.7, z1, a.yaw); } c.far.add(k.mesh(M.stone()));
}
/** A door frame of stone with a small roof on it. */
const portal = (c, x, z, w, h, col, roof = 1) => { const a = c.wall(x, z), k = new Build(), [X, Z] = P(a.e, a.p, 0.02); k.at(X, 0, Z, a.yaw); for (const s of [-1, 1]) k.box(col, 0.32, h, 0.24, s * (w / 2 + 0.16), 0, 0.12).box(col, 0.42, 0.3, 0.32, s * (w / 2 + 0.16), h - 0.3, 0.14); k.box(col, w + 1, 0.34, 0.34, 0, h, 0.16); if (roof) k.prism(col, outline('eye', w + 0.9, 0.62), 0.26, 0, h + 0.34, 0.02); k.box('#a49c8c', w + 0.7, 0.16, 0.6, 0, 0, 0.3); k.at(); c.near.add(k.mesh(M.stone())); };

const BRICK = '#8f5042', TILE = '#b5452f', SLATE = '#4f545b', STONE = '#b06f5a', DARK = '#8a5543', WHITE = '#e6dcc4';
/** The town hall: what the survey block along Rosenstraße was. The old part of 1904 under slate, a round stair, the younger part under red tiles that joins the bent wing. */
function rathaus(c) {
  const f = c.f, A = (x, z) => c.at(x, z), V = (x, y, z) => { const q = A(x, z); return [q[0], y, q[1]]; }, wall = (a, b, rows, col = BRICK) => { for (const [y0, y1, s, st] of rows) f.wall(A(...a), A(...b), y0, y1, col, s, { st: st || y1 - y0 }); };
  const OLD = [[0, 4.4, 'rathbogen'], [4.4, 12.6, 'rathneu', 4.1], [12.6, 15.6, 'rathneu', 3], [15.6, 17, 'brick']], NEW = [[0, 4.2, 'rathbogen'], [4.2, 14.7, 'rath', 3.5], [14.7, 17.65, 'rathband']], CREAM = [[0, 17.65, 'altbau', 3.5]];
  wall([11177.7, 8479], [11179.4, 8451.1], OLD); wall([11168.7, 8451.4], [11166.5, 8479], OLD); wall([11171.9, 8505.6], [11173.4, 8482.6], NEW); wall([11165.1, 8505.1], [11171.9, 8505.6], CREAM, '#dfd3b4');
  // the round stair between the two parts
  const T = [11175.1, 8480.7], r = 2.5, n = 12, at = i => [T[0] + Math.sin(i / n * 2 * PI) * r, T[1] + Math.cos(i / n * 2 * PI) * r]; for (let i = 0; i < n; i++) wall(at(i), at(i + 1), [[0, 18.6, 'brick']]);
  f.face([V(11179.7, 17, 8451), V(11178.1, 17, 8480.4), V(11172.4, 23.2, 8480.4), V(11173.9, 23.2, 8451)], SLATE, 'tile'); f.face([V(11168.4, 17, 8451), V(11166.2, 17, 8480.4), V(11172.4, 23.2, 8480.4), V(11173.9, 23.2, 8451)], SLATE, 'tile'); f.face([V(11179.4, 17, 8451.1), V(11168.7, 17, 8451.1), V(11173.9, 23.1, 8451.1)], BRICK, 'brick', (x, y, z) => z > 0); f.face([V(11177.8, 17, 8480.3), V(11166.4, 17, 8480.3), V(11172.4, 23.1, 8480.3)], BRICK, 'brick', (x, y, z) => z < 0);
  const R1 = V(11165.2, 25, 8487.5), R2 = V(11164.4, 25, 8505.6), e0 = V(11173.9, 17.6, 8482.6), e1 = V(11172.4, 17.6, 8505.9), w1 = V(11156.3, 17.6, 8504.8), w0 = V(11157, 17.6, 8493.4); f.face([e0, e1, R2, R1], TILE, 'pan'); f.face([w0, w1, R2, R1], TILE, 'pan'); f.face([e0, V(11164.8, 17.6, 8479.6), R1], TILE, 'pan'); f.face([V(11171.9, 17.6, 8505.6), V(11156.7, 17.6, 8504.5), V(11164.4, 24.9, 8505.1)], '#dfd3b4', 'wall', (x, y, z) => z < 0);
  c.solid([[11168.7, 8451.4], [11179.4, 8451.1], [11177.7, 8479.5], [11173.4, 8483], [11171.9, 8505.6], [11165.1, 8505.1], [11166.5, 8478.2]]);
  const k = new Build(), d = new Build(), [tx, tz] = A(...T); k.cyl(DARK, r + 0.25, r + 0.25, 0.4, tx, 18.4, tz, 16).spire(SLATE, r + 0.4, 3.4, tx, 18.8, tz, 16); for (const y of [3.4, 7, 10.6, 14.2]) d.box('#262b2e', 0.55, 1.5, 0.1, ...[A(T[0] + 2.22, T[1] - 1.1)].flatMap(q => [q[0], y, q[1]]), PI / 2 + 0.44);
  // slate dormers with pointed roofs towards Rosenstraße
  for (const z of [8454.6, 8461.4, 8466.6, 8471.8]) { const [X, Z] = A(11178.6 - (z - 8454) * 0.055, z); k.prism(SLATE, [[-1.3, 0], [1.3, 0], [1.3, 1.25], [0, 2.7], [-1.3, 1.25]], 3, X - 3, 17.35, Z, PI / 2); d.box('#e9e6da', 0.08, 1.05, 2, X + 0.02, 17.6, Z).box('#262b2e', 0.1, 0.8, 0.46, X + 0.03, 17.72, Z - 0.62).box('#262b2e', 0.1, 0.8, 0.46, X + 0.03, 17.72, Z).box('#262b2e', 0.1, 0.8, 0.46, X + 0.03, 17.72, Z + 0.62); }
  // two round turrets on the street fronts: over the door (in truth it stands on the ground) and at the corner of Böttcherstraße
  const turret = (x, z, y0) => { const [X, Z] = A(x, z); if (y0 > 1) k.cyl(DARK, 0.5, 1.95, 1.3, X, y0 - 1.3, Z, 18); k.cyl(STONE, 1.85, 1.85, 17.6 - y0, X, y0, Z, 18).cyl(DARK, 2, 2, 0.35, X, 13.6, Z, 18).cyl(DARK, 1.9, 2.2, 0.7, X, 17, Z, 18).spire('#3a4046', 2.3, 4.6, X, 17.7, Z, 18).cyl('#c9a545', 0.05, 0.03, 1, X, 22.2, Z, 6); for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI; d.box(WHITE, 0.3, 2.3, 0.08, X + Math.sin(a) * 1.85, 14.3, Z + Math.cos(a) * 1.85, a); } for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI + 0.3; for (const y of [10.6, 5.4]) if (y > y0) d.box('#262b2e', 0.55, 1.5, 0.1, X + Math.sin(a) * 1.82, y, Z + Math.cos(a) * 1.82, a); } };
  turret(11130.7, 8430.9, 8.3); turret(11144.2, 8424.6, 0);
  // lanterns of green copper on the ridges
  for (const [x, z, y] of [[11131.6, 8451.2, 23.3], [11160, 8435.1, 23]]) { const [X, Z] = A(x, z); k.cyl('#7da892', 1, 0.95, 0.9, X, y - 0.2, Z, 8).cyl('#5f8a78', 0.7, 0.7, 0.8, X, y + 0.7, Z, 8).lathe('#86b29c', [[1.05, 0], [0.95, 0.35], [0.6, 0.8], [0.2, 1.1], [0.07, 1.9], [0.01, 2.6]], X, y + 1.5, Z, 10); }
  c.far.add(k.mesh(M.stone()), d.mesh(M.plain()));
}
/** St. Laurentius: slim spire, clocks, the door in the tower. */
function church(c) {
  const [X, Z] = c.at(11183.35, 8328.1), yaw = Math.atan2(-0.949, -0.316), k = new Build(), d = new Build(); k.at(X, 0, Z, yaw + PI / 4).lathe('#4b515b', [[4.95, 0], [4.8, 0.15], [3.45, 3.2], [2.5, 6], [0.04, 21]], 0, 37.3, 0, 4).cyl('#c9a545', 0.06, 0.04, 1.8, 0, 58, 0, 6); k.at(X, 0, Z, yaw).box('#a86a5a', 7.3, 0.7, 7.5, 0, 36.7, 0).box('#7c453b', 7.1, 0.35, 7.3, 0, 20.4, 0).box('#7c453b', 7.1, 0.35, 7.3, 0, 28.9, 0);
  for (const [f, o] of [[0, 3.3], [1, 3.62], [3, 3.62], [2, 3.3]]) { const a = yaw + f * PI / 2, x = X + Math.sin(a) * o, z = Z + Math.cos(a) * o; d.add(new THREE.CylinderGeometry(1.25, 1.25, 0.12, 28).rotateX(PI / 2), '#eee9da', x, 24.9, z, a); for (let i = 0; i < 12; i++) { const t = i / 6 * PI; d.box('#23262a', 0.08, 0.26, 0.06, x + Math.cos(a) * Math.sin(t) * 1.03 + Math.sin(a) * 0.07, 24.77 + Math.cos(t) * 1.03, z - Math.sin(a) * Math.sin(t) * 1.03 + Math.cos(a) * 0.07, a); } d.box('#23262a', 0.09, 0.9, 0.06, x + Math.sin(a) * 0.08, 24.9, z + Math.cos(a) * 0.08, a).box('#23262a', 0.62, 0.09, 0.06, x + Math.cos(a) * 0.3 + Math.sin(a) * 0.08, 24.86, z - Math.sin(a) * 0.3 + Math.cos(a) * 0.08, a); }
  k.at(X, 0, Z, yaw).arch('#7c453b', 4, 5.4, 2.1, 2.9, 0.5, 0, 0, 3.15).box('#5b4231', 2, 3.6, 0.1, 0, 0.3, 3.2).box('#a49c8c', 3.4, 0.3, 1.3, 0, 0, 3.8); k.at(); c.far.add(k.mesh(M.stone()), d.mesh(M.plain()));
}
/** Stripes of white stucco round a front of brick. */
const bands = (c, x, z, ys, col, h = 0.28) => { const { e } = c.wall(x, z); for (const y of ys) c.r.on(e, 0, e.l, y, y + h, 0.07, col); };
/** Window surrounds of stucco on a front of brick: jambs, with sills and hoods from `sill: 2` a frame all round. */
function frames(c, x, z, col, [w, h, s] = [1.12, 2.15, 0.8]) { const { e, y1 } = c.wall(x, z), o = c.o, top = o.eave || y1, n = Math.max(1, Math.round(e.l / o.bay)), m = Math.max(1, Math.round((top - o.h0) / o.st)), H = (top - o.h0) / m; for (let i = 0; i < m; i++) for (let k = 0; k < n; k++) { const u = (k + 0.5) * e.l / n, y = o.h0 + i * H + s; for (const q of [-1, 1]) c.r.on(e, u + q * (w / 2 + 0.11) - 0.11, u + q * (w / 2 + 0.11) + 0.11, y, y + h + 0.18, 0.09, col); c.r.on(e, u - w / 2 - 0.22, u + w / 2 + 0.22, y + h, y + h + 0.18, 0.09, col, 0, true); } }
/** The survey sets a strip of wall on the front line above a mansard, half a metre before its top edge: the mansard goes up straight to it. */
const mansard = (c, x, z) => { const { e, y1 } = c.wall(x, z), q = (u, y) => [e.a[0] + e.t[0] * u + e.n[0] * 0.03, y, e.a[1] + e.t[1] * u + e.n[1] * 0.03]; c.f.face([q(0, c.o.eave), q(e.l, c.o.eave), q(e.l, y1 + 0.05), q(0, y1 + 0.05)], c.o.slope, c.o.slopeSkin || 'pan', (a, b, d) => a * e.n[0] + d * e.n[1] < 0); };

export const EXTRA = {
  a23: rathaus, ax_4: church,
  // three bats in the mansard, the stone door, timber on the yellow north side
  a10: c => {
    dormers(c, 11162.3, 8310.6, [4.2, 10.1, 16], 8.5, { shape: 'eye', w: 3, h: 0.95, d: 0.12, D: 1.6, col: '#a34d3d' }); portal(c, 11162.3, 8310.6, 1.5, 2.9, '#d8d0bc');
    const [a, b] = [[11154.2, 8297.2], [11165.5, 8301]].map(p => c.at(...p)), l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(a[0] - b[0]) / l, (a[1] - b[1]) / l], e = { a: b, b: a, l, t, n: [-t[1], t[0]] }, T = '#4b382c'; { for (const y of [3.7, 7.2]) c.r.on(e, 0, e.l, y, y + 0.22, 0.06, T); for (let u = 0; u <= e.l; u += e.l / 6) c.r.on(e, Math.max(0, u - 0.1), Math.min(e.l, u + 0.1), 3.9, 7.4, 0.055, T); }
  },
  a15: c => { dormers(c, 11152.5, 8374, [3.4, 8], 10.4, { shape: 'eye', w: 3.2, h: 0.95, d: -0.9, D: 3.6, col: '#a04334' }); dormers(c, 11149.5, 8381, [2.4, 7.4], 10.4, { shape: 'eye', w: 3.2, h: 0.95, d: -0.9, D: 3.6, col: '#a04334' }); },
  a38: c => dormers(c, 11068, 8542.8, [4, 10.8, 17.6], 8.9, { shape: 'eye', w: 3, h: 0.85, d: -0.75, D: 3.2, col: '#a3483a' }),
  a36: c => dormers(c, 11076.1, 8521, [2.8, 8.3], 7.75, { shape: 'box', w: 2.9, h: 1.15, d: -1.1, D: 2.6, col: '#6e4038', face: '#7a5a4a' }),
  // six white dormers in the slate over the eaves
  a32: c => dormers(c, 11086.2, 8492.4, [1.5, 3.8, 6.1, 8.4, 10.7, 13], 15.6, { shape: 'round', w: 1.35, h: 2.2, d: 0.25, D: 1, col: '#e6e6e1' }),
  // stripes in the brick, white gables, slate dormers
  a31: c => {
    const s = [11107.2, 8512.9], w = [11100.2, 8498], L = '#eceae2', ys = [8.3, 10.2, 12.4, 14.3]; bands(c, ...s, ys, L, 0.2); bands(c, ...w, ys, L, 0.2); mansard(c, ...w);
    frames(c, ...s, L); frames(c, ...w, L); dormers(c, ...s, [6.8, 17.4, 21], 17.7, { shape: 'tri', w: 1.7, h: 2.3, d: 0.1, D: 1.8, col: '#50555b' }); dormers(c, ...w, [3.4, 6.8, 16.6], 17.7, { shape: 'tri', w: 1.7, h: 2.3, d: 0.1, D: 1.8, col: '#50555b' });
  },
  ax_3: c => { dormers(c, 11212, 8256, [5, 9, 19, 23.4], 16.7, { shape: 'box', w: 1.2, h: 1.5, d: -0.1, D: 1.4, col: '#b8443a' }); dormers(c, 11214, 8279, [4.4, 8.6, 12.6, 22.4], 16.7, { shape: 'box', w: 1.2, h: 1.5, d: -0.1, D: 1.4, col: '#b8443a' }); },
};
