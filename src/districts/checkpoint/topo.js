// Berlin Life — checkpoint/topo: Topographie des Terrors, Niederkirchnerstraße 8. The flat square building of 2010 on its surveyed outline (55 × 55 m, 9.8 m high) with slats of metal in front of
// the glass and a courtyard with water, the field of broken stone, the glass roof over the uncovered cellar walls and above them the piece of the Berlin Wall in its original place (195 m, line
// from the map). In reality the walk along the cellars lies about a storey below the street. The city cannot dig, so here it lies level and the earth under the Wall is a bank behind the bricks.
import { Build, M, THREE, put, sign } from '../kit.js';
import { Boards, PI, brick, ground, lay, rnd, rubble, sheet3 } from './lib.js';
import { TRENCH_TEXT, WALL_TEXT } from './texts.js';

const W0 = [-1779.5, 1319.6], CO = 0.99702, SI = 0.07713, WY = 0.0772, HALF = 97.9;
/** u metres along the Wall from its west end, v metres from it to the south → city metres. */
export const wall = (u, v) => [W0[0] + u * CO + v * SI, W0[1] - u * SI + v * CO];
export const HOUSE = [-1699, 1378.7]; const HY = 0.0801, HC = Math.cos(HY), HS = Math.sin(HY), R = 27.45;
export const local = (x, z) => [HOUSE[0] + x * HC + z * HS, HOUSE[1] - x * HS + z * HC];
export const DOOR = local(-8, -R - 2.6), DOOR_YAW = HY + PI;
export const SPOTS = [28, 62, 97, 132, 166].map(u => wall(u, 6.4)), WALL_SPOT = wall(97.9, -4);
/** The field of stone and the walk under the glass roof. */
export const FIELD = [wall(20, 10.4), wall(190, 10.4), [-1589, 1345], [-1590, 1386], [-1605, 1393], [-1623, 1399], [-1650, 1407], [-1686, 1415], [-1704, 1421], [-1722, 1425], [-1756, 1423], [-1756, 1332]], WALK = [wall(9, 3.7), wall(192, 3.7), wall(192, 10.7), wall(9, 10.7)];

/** An uneven outline round (x, y), the way a hammer leaves it. */
const broken = (x, y, rx, ry, seed, n = 13) => { const p = new THREE.Path(); for (let i = 0; i < n; i++) { const a = -i / n * PI * 2, k = 0.7 + 0.22 * rnd(seed, i, 2) + (i % 2 ? 0 : 0.12); p[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k); } return p; };
function concrete(g) {
  const S = new Build(), I = new Build(), n = 82, w = HALF * 2 / n, H = 3.6;
  for (let i = 0; i < n; i++) {
    const x = -HALF + (i + 0.5) * w, r = rnd(i, 1), torn = r < 0.26, hole = !torn && r > 0.74 || r < 0.06, top = [[w / 2, H]]; if (torn) { const lo = H - 0.35 - rnd(i, 2) * 0.85; top.length = 0; top.push([w / 2, H], [w / 2 - 0.25, H]); for (let k = 0; k < 5; k++) top.push([w / 2 - 0.42 - k * (w - 0.84) / 4, lo + rnd(i, k, 3) * 0.32]); top.push([-w / 2 + 0.25, H]); for (let k = 0; k < 9; k++) I.box('#6a4a38', 0.022, H - lo + 0.12 - rnd(i, k) * 0.35, 0.022, x - w / 2 + 0.35 + k * 0.21, lo - 0.05, 0); I.box('#6a4a38', w - 0.6, 0.02, 0.02, x, lo + 0.42, 0); }
    const outline = turn => { const s = new THREE.Shape(); s.moveTo(-w / 2 + 0.008, 0); s.lineTo(w / 2 - 0.008, 0); if (turn) s.lineTo(w / 2 - 0.008, H); for (const [a, b] of turn ? top.map(q => [-q[0], q[1]]).reverse() : top) s.lineTo(Math.max(-w / 2 + 0.008, Math.min(w / 2 - 0.008, a)), b); s.lineTo(-w / 2 + 0.008, H); return s; }, hx = (rnd(i, 4) - 0.5) * 0.7, hy = 1.5 + rnd(i, 5) * 0.5, hr = 0.3 + rnd(i, 6) * 0.35, core = outline(); if (hole) { core.holes.push(broken(hx, hy, hr, hr * 1.15, i)); for (let k = -3; k <= 3; k++) { I.box('#6a4a38', 0.02, hr * 2, 0.02, x + hx + k * 0.17, hy - hr, 0); } I.box('#6a4a38', hr * 2, 0.02, 0.02, x + hx, hy + 0.12, 0).box('#6a4a38', hr * 2, 0.02, 0.02, x + hx, hy - 0.2, 0); }
    const v = rnd(i, 7); S.add(new THREE.ExtrudeGeometry(core, { depth: 0.1, bevelEnabled: false }), v < 0.5 ? '#81776a' : '#8a8074', x, 0, -0.05);
    // the smooth skin on both sides, with the places where it is gone
    for (const s of [0, 1]) { const q = outline(s); if (hole) q.holes.push(broken(s ? -hx : hx, hy, hr + 0.2, hr + 0.24, i + 50, 14)); else if (rnd(i, s, 8) < 0.7) q.holes.push(broken((rnd(i, s, 9) - 0.5) * 0.9, 1.75, 0.25 + rnd(i, s, 10) * 0.42, 0.2 + rnd(i, s, 11) * 0.42, i * 3 + s, 15)); if (rnd(i, s, 12) < 0.62) q.holes.push(broken((rnd(i, s, 13) - 0.5) * 1.1, 0.68, 0.16 + rnd(i, s, 14) * 0.36, 0.12 + rnd(i, s, 15) * 0.28, i * 5 + s, 12)); const m = new THREE.ShapeGeometry(q); if (s) m.rotateY(PI); S.add(m, ['#b7b4aa', '#a5a299', '#c0bcb1', '#9a968d', '#aeaba2'][Math.floor(rnd(i, 16) * 5)], x, 0, s ? -0.068 : 0.068); }
  }
  g.add(S.mesh(M.stone()), I.mesh(M.metal()));
}
function cellar(g) {
  // the brick wall of the cellars, uneven at the top, one piece of shape with a corner every two metres
  const L = 90, s = new THREE.Shape(); s.moveTo(-L, 0); for (let x = -L + 3; x <= L; x += 3) s.lineTo(x, 0); const T = []; for (let x = L; x >= -L; x -= 1.5) { const k = Math.floor((x + 200) / 9), low = rnd(k, 3) < 0.25 ? 0.95 : 1.35 + rnd(k, 4) * 0.45; T.push([x, low + rnd(x, 5) * 0.22]); } for (const [x, y] of T) s.lineTo(x, y); const e = new THREE.ExtrudeGeometry(s, { depth: 0.42, bevelEnabled: false }).toNonIndexed(), uv = e.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 1.04, uv.getY(i) / 1.04); e.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(uv.count * 3).fill(1), 3)); const m = new THREE.Mesh(e, brick()); m.position.set(3.1, 0, 3.42); m.castShadow = m.receiveShadow = true; g.add(m);
  const S = new Build(), I = new Build(), C = new Build(); for (let i = 0; i < 30; i++) { const a = -87 + i * 6, y = 0.55, b = a + 6; sheet3(S, i % 3 ? '#7f776c' : '#877d70', [[a, y, 0.1], [a, 1.02, 3.5], [b, 1.02, 3.5], [b, y, 0.1]]); } for (const x of [-87.1, 93.1]) S.box('#a29d93', 0.3, 1.5, 3.8, x, 0, 2);
  // blocked cellar windows, stumps of cross walls, a strip of white tiles
  for (let i = 0; i < 15; i++) { const x = -82 + i * 11.6 + rnd(i, 21) * 3; S.box('#4a3d35', 1.05, 0.62, 0.05, x, 0.28, 3.83).box('#8d857a', 1.3, 0.12, 0.12, x, 0.9, 3.84); S.box('#8f5f4b', 0.42, 0.45 + rnd(i, 22) * 0.6, 0.55, x + 4.2, 0, 4.1); if (i % 5 === 2) for (let k = 0; k < 8; k++) S.box('#d9d8d0', 0.26, 0.24, 0.02, x + 1.4 + (k % 4) * 0.28, 0.35 + (k >> 2) * 0.27, 3.85); }
  // glass roof on steel, a bay every 3.75 m
  const n = 48, d = 3.75, x0 = -86.8, top = 3.08, low = 2.68; for (let i = 0; i <= n; i++) { const x = x0 + i * d; I.box('#aeb6b6', 0.1, top, 0.1, x, 0, 4.35).box('#aeb6b6', 0.1, low, 0.1, x, 0, 9.7).bar('#bcc4c3', [x, top + 0.02, 4], [x, low - 0.02, 10.75], 0.09, 0.2); if (i === n) break; for (const t of [0.04, 0.36, 0.68, 0.98]) I.box('#aeb6b6', d, 0.06, 0.06, x + d / 2, top + (low - top) * t + 0.02, 4.1 + 6.3 * t); const q = (a, z, y) => [a, y, z]; sheet3(C, '#b9d2cb', [q(x + 0.03, 4.05, top + 0.13), q(x + 0.03, 10.5, low + 0.11), q(x + d - 0.03, 10.5, low + 0.11), q(x + d - 0.03, 4.05, top + 0.13)]); }
  const b = new Boards(); TRENCH_TEXT.forEach((t, i) => { const [x, z] = [[28, 62, 97, 132, 166][i] - HALF, 4.6]; b.add(t, 1.95, 1.3, x, 1.42, z + 0.04, 0); for (const s of [-1, 1]) I.box('#596064', 0.07, 2.1, 0.07, x + s * 0.98, 0, z - 0.03); I.box('#596064', 1.95, 1.34, 0.04, x, 0.75, z); });
  b.add(WALL_TEXT, 1.95, 1.3, 0, 1.42, -2.64, PI); for (const s of [-1, 1]) I.box('#596064', 0.07, 2.1, 0.07, s * 0.98, 0, -2.57); I.box('#596064', 1.95, 1.34, 0.04, 0, 0.75, -2.6); g.add(S.mesh(M.stone()), I.mesh(M.metal()), b.mesh()); const c = C.mesh(M.clear(), false); c.renderOrder = 6; g.add(c);
}
export const MAUER = { n: 'Berliner Mauer, Niederkirchnerstraße', x: -1681.9, z: 1312.05, yaw: WY, far: 700, near: 40, make(g) { concrete(g); cellar(g); } };

const PANELS = [[-15, -20.5, 12, 4], [-1, -21, 13, 4], [17, -21, 13, 4.5], [-14, -13, 12, 5.5], [0, -15.5, 14, 2.8], [17, -14, 13, 6], [-14.5, -5.5, 11, 6.5], [18, -6.5, 11, 6.5], [-14.5, 3.8, 11, 6], [18.5, 2.5, 11, 6.5], [-15, 12, 9, 7], [1, 14, 14, 3], [18, 11, 13, 6.5], [-14, 20.5, 9, 2.5], [18.5, 19.5, 11, 5]];
function house(g) {
  const S = new Build(), I = new Build(), G = new Build(), q = r => [[-r, -r], [r, -r], [r, r], [-r, r]], y1 = 9.8, L = R * 2;
  S.slab('#a7a399', q(R - 0.2), 0.12, 0).slab('#3a4143', q(R - 1.35), 9.2, 0.1, [q(8.9)]).slab('#a89d88', q(R - 0.5), 0.3, 9.3, [q(8.5)]); S.slab('#c5ced4', q(R), 0.75, 9.05, [q(R - 0.75)]).slab('#e2e6e6', q(9.3), 0.5, 9.5, [q(8.5)]).slab('#26312f', q(8.8), 0.1, 0.05).slab('#8b8478', q(8.8), 0.12, 0.05, [q(7.2)]);
  for (const [x, z, w, d] of PANELS) for (let k = 0; k < 2; k++) S.box('#232b3c', w, 0.1, d / 2 - 0.15, x, 9.72, z + (k - 0.5) * d / 2); S.box('#dfe4e6', 18, 1.1, 2.6, 5, 9.6, 21.5).box('#cfd5d6', 1, 1.4, 1.4, -4.5, 9.6, 16.5);
  // glass behind, posts and slats in front, open where one goes in
  for (let s = 0; s < 4; s++) { const a = s * PI / 2; for (const k of [G, I]) k.at(0, 0, 0, a); G.box('#464d4f', L - 2.6, 8.9, 0.05, 0, 0.12, R - 1.3); const N = s === 2, gap = [-8, 20]; for (let i = 0; i <= 24; i++) { const x = -R + 0.1 + i * (L - 0.2) / 24, open = N && x > gap[0] + 0.3 && x < gap[1] - 0.3; I.box('#9aa2a5', 0.09, open ? 4.6 : 9.1, 0.12, x, open ? 4.4 : 0, R - 0.14); I.box('#2f3638', 0.07, 8.9, 0.08, x * 0.95, 0.1, R - 1.24); } for (let y = 0.2; y < 9; y += 0.3) { if (N && y < 4.4) { I.box('#d6dbdd', R + gap[0], 0.12, 0.035, (-R + gap[0]) / 2, y, R - 0.05).box('#d6dbdd', R - gap[1], 0.12, 0.035, (R + gap[1]) / 2, y, R - 0.05); } else I.box('#d6dbdd', L, 0.12, 0.035, 0, y, R - 0.05); } G.box('#4a5a5e', 17, 8.9, 0.05, 0, 0.12, -8.93); for (let i = 0; i <= 8; i++) I.box('#c8cfd1', 0.08, 8.9, 0.1, -8.5 + i * 2.125, 0.12, -8.86); } for (const k of [G, I]) k.at();
  // the way in: paving, long shallow steps and a rail, two doors
  S.box('#b0aba0', 29, 0.07, 9.4, -6, 0, -R - 4.4).box('#8f8a80', 28, 0.1, 1.5, -6, 0, -R + 0.5); I.box('#d5dadb', 5.2, 0.14, 0.3, -8, 2.65, -R + 1.18); for (const x of [-10.5, -9.2, -8, -6.8, -5.5]) I.box('#d5dadb', 0.09, 2.6, 0.12, x, 0.12, -R + 1.18); for (const x of [-8.35, -7.65]) I.box('#e6e9e9', 0.05, 0.9, 0.08, x, 0.75, -R + 1.1); for (const [a, b] of [[-19, -12], [-3, 7]]) { I.box('#8a9194', b - a, 0.05, 0.05, (a + b) / 2, 0.95, -R - 3.2); for (let x = a; x <= b; x += 1.75) I.box('#8a9194', 0.05, 0.95, 0.05, x, 0, -R - 3.2); }
  // west: the low yard behind a glass rail · east: two walls that run out into the field · south: a small bridge
  S.box('#6f5647', 4.6, 0.06, 47, -R - 2.6, 0, 1).box('#a8a398', 0.3, 0.5, 48, -R - 5.1, 0, 1); G.box('#6f8a80', 0.04, 0.7, 47.6, -R - 5.1, 0.5, 1); for (const z of [-21.5, 26]) for (let i = 0; i < 4; i++) S.box('#b4b0a5', 3.1, 0.95 - i * 0.2, 0.3, R + 1.6 + i * 3.1, 0, z + i * 0.1); S.box('#aaa69b', 2.4, 0.08, 6.5, 12, 0, R + 3.2);
  g.add(S.mesh(M.stone()), I.mesh(M.metal()), G.mesh(M.glass())); g.add(put(sign('TOPOGRAPHIE DES TERRORS', 8.4, 0.5, { color: '#2b3032', bg: '#c3cacd', day: 0.04, night: 0.4 }), -14.5, 4.95, -R - 0.09, PI));
}
function field(g) {
  const o = new THREE.Group(), [ox, oz] = HOUSE, line = (a, b, w, y, col) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / L * w / 2, (b[0] - a[0]) / L * w / 2]; return ground([[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]], y, ox, oz, col); }; o.rotation.y = -HY; g.add(o);
  // grey stone, a little brown in the west, some moss and dry weeds in the east as on the aerial view
  const tone = (x, z) => { const m = rnd(Math.floor(x / 21), Math.floor(z / 14), 3) + rnd(Math.floor(x / 7), Math.floor(z / 7), 4) * 0.5; return x > -1668 && m > 0.95 ? (m > 1.2 ? '#c2c3a4' : '#c6c5b4') : x < -1730 ? '#cdbfb6' : ['#d0ccc8', '#c9c5c1', '#d6d2cd'][Math.floor(rnd(Math.floor(x / 14), Math.floor(z / 14)) * 3)]; }; o.add(lay(ground(FIELD, 0.03, ox, oz, tone, { size: 7, scale: 3 }), rubble(), 2));
  const plain = [ground(WALK, 0.04, ox, oz, '#a5a096'), ground([wall(11, 22.5), wall(189, 22.5), wall(189, 27.3), wall(11, 27.3)], 0.055, ox, oz, '#b3aea3'), line(local(-6, -R - 9), local(-6, -R - 14), 29, 0.06, '#b3aea3')];
  // the plan of the prison cells in the gravel west of the house
  const P = (a, b) => line(local(...a), local(...b), 0.2, 0.05, '#c6bd9c'); plain.push(P([-54, -1.5], [-34, -3]), P([-54, 4.5], [-34, 3]), P([-54, 13], [-34, 11.5]), P([-50, -1.7], [-50, 4.2])); for (let i = 0; i < 4; i++) plain.push(P([-48 + i * 1.7, -1.9], [-48 + i * 1.7, 1.4]), P([-46 + i * 1.7, 7.5], [-46 + i * 1.7, 12.4])); plain.push(P([-48, 1.4], [-42.9, 1.1]), P([-46, 7.5], [-40.9, 7.2]));
  const S = new Build(); for (const geo of plain) { geo.deleteAttribute('uv'); S.g.push(geo); }
  // low walls of the ramps, benches of concrete
  const low = ([a, b], h = 0.45) => { const [p, q] = [wall(...a), wall(...b)], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.ceil(L / 8), yaw = Math.atan2(-(q[1] - p[1]), q[0] - p[0]); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; S.box('#bab5a9', L / n + 0.01, h, 0.34, p[0] + (q[0] - p[0]) * t - ox, 0, p[1] + (q[1] - p[1]) * t - oz, yaw); } }; for (const q of LOW) low(q); for (const [u, v] of [[24, 29.5], [160, 29.5], [176, 29.5]]) low([[u, v], [u + 2.4, v]], 0.44); o.add(S.mesh(M.stone()));
}
const LOW = [[[12, 21.9], [58, 21.9]], [[76, 20.5], [128, 12.5]], [[136, 12.5], [186, 20.5]], [[92, 14.6], [116, 13.2]].map(([a, b]) => [a, b + 0.01])];
export const TOPO = { n: 'Topographie des Terrors', x: HOUSE[0], z: HOUSE[1], yaw: HY, far: 1000, near: 45, make(g) { house(g); field(g); } };

/** Walls to bump into, and the survey blocks and map walls that go. */
const seg = (a, b) => [...wall(...a), ...wall(...b)], run = (v, u0, u1) => [[u0, v], [u1, v]];
export const TOPO_WALLS = [seg(...run(0, 0, 195.8)), seg(...run(4.35, 10.8, 191)), seg([10.8, 0], [10.8, 4.35]), seg([191, 0], [191, 4.35]), ...LOW.slice(0, 3).map(q => seg(...q)), ...[28, 62, 97, 132, 166].map(u => seg([u - 1, 4.75], [u + 1, 4.75])), seg([96.9, -2.65], [98.9, -2.65]), [...local(-R - 5.1, -23), ...local(-R - 5.1, 25)], [...local(R, -21.5), ...local(R + 12.4, -21.2)], [...local(R, 26), ...local(R + 12.4, 26.3)], [...local(-19, -R - 3.2), ...local(-12, -R - 3.2)], [...local(-3, -R - 3.2), ...local(7, -R - 3.2)]];
// Neighbours that the big circle of the long trench would take along: the middle of the survey block and -1 lets them stay.
const NEIGHBOURS = [[-1669.4, 1285.9], [-1694, 1288.2], [-1683.9, 1258.4], [-1626.8, 1278.7], [-1603.2, 1266.7], [-1655.1, 1275.2], [-1688.7, 1161.4], [-1647.2, 1262.4]].map(q => [...q, -1]);
export const TOPO_SKIP = [[-1699, 1378.7, 7.2, 0], [-1678.2, 1318.8, 53, 0], ...NEIGHBOURS, ...[[-1681.9, 1312.05], [-1678.4, 1314.95], [-1768.65, 1330.7], [-1586.85, 1316.35], [-1677.85, 1326], [-1746.7, 1343.35]].map(([x, z]) => [x, z, 0.7, 1])];
