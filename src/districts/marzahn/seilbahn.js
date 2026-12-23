// Berlin Life — marzahn/seilbahn: the cable car of 2017 as you see it: two ropes over six steel masts, the stations Kienbergpark, Wolkenhain and
// Gärten der Welt (outlines and heights from OpenStreetMap and the survey), and the cabins for ten. Course and timing: rope.js · riding: ride.js.
import { Build, M, THREE, sign, put } from '../kit.js';
import { ground } from './data.js';
import { MASTS, STATIONS, DIR, LINE, LANE, HANG, HALF, rope, middle } from './rope.js';
import { level, along, rigid, rigidShadow, PI } from './lib.js';

const WHITE = '#e4e5e1', STEEL = '#8f979b', DARK = '#33393d', LIME = '#8fb52b', WOOD = '#a98258';
// ── Ropes and masts: heights above the sea, level() turns them into heights above their own ground ──
const LINE_AT = { x: 11640, z: -1330 };
function masts(g) {
  const k = new Build(), r = new Build(), X = LINE_AT.x, Z = LINE_AT.z; for (const side of [-1, 1]) { let a = null; for (let s = 0; s <= LINE; s += s < 20 || s > LINE - 26 || Math.abs(s - HALF) < 14 ? 4 : 9) { const [x, z, dx, dz] = middle(s), b = [x - dz * LANE * side - X, rope(s), z + dx * LANE * side - Z]; if (a) r.bar('#3b4043', a, b, 0.075); a = b; } }
  MASTS.forEach(([x, z, h], i) => {
    const y = ground(x, z), d = i < 3 ? DIR.k : DIR.g, u = x - X, v = z - Z, top = y + h, n = 24; k.cyl('#b9b7b0', 1.7, 1.5, 2.6, u, y - 2, v, 12).cyl('#a3abae', 0.72, 0.62, h * 0.5, u, y + 0.5, v, n).cyl('#a3abae', 0.62, 0.46, h * 0.5 - 0.6, u, y + 0.5 + h * 0.5, v, n).cyl(STEEL, 0.86, 0.86, 0.12, u, y + 0.55, v, n).cyl(STEEL, 0.72, 0.72, 0.1, u, y + 0.45 + h * 0.5, v, n);
    k.at(u, top, v, along(...d)); k.box('#a3abae', 0.7, 0.62, LANE * 2 + 1.1, 0, -0.95, 0).box('#a3abae', 0.42, 1.7, 0.42, 0, -0.4, 0).box(STEEL, 0.3, 0.3, LANE * 2 + 0.4, 0, 1.15, 0);
    for (const s of [-1, 1]) { const w = s * LANE, w2 = w + s * -0.24; k.box(DARK, 6.4, 0.24, 0.12, 0, -0.42, w2).box(DARK, 0.22, 1.6, 0.16, 0, -0.35, w2); for (let j = 0; j < 8; j++) k.add(new THREE.CylinderGeometry(0.24, 0.24, 0.13, 10).rotateX(PI / 2), j % 2 ? '#5b6266' : '#4a5054', -2.8 + j * 0.8, -0.28, w); k.box('#c9cdca', 7, 0.06, 0.7, 0, -0.9, w + s * 1.05); for (const q of [-3.4, 0, 3.4]) k.box('#c9cdca', 0.05, 1, 0.05, q, -0.9, w + s * 1.38); k.box('#c9cdca', 6.9, 0.05, 0.05, 0, 0.08, w + s * 1.38).box('#c9cdca', 6.9, 0.04, 0.04, 0, -0.4, w + s * 1.38); }
    for (const s of [-0.2, 0.2]) k.box('#c9cdca', 0.05, h - 3.4, 0.05, -0.95, 2.6 - h, s); for (let j = 0; j < (h - 3.5) / 0.6; j++) k.box('#c9cdca', 0.04, 0.04, 0.4, -0.95, 2.8 - h + j * 0.6, 0); k.box(LIME, 0.02, 0.6, 0.6, 0.74, 2.6 - h, 0).at();
  });
  g.add(k.mesh(M.metal()), r.mesh(M.metal(), false)); level(g, LINE_AT, 0); g.children.forEach(m => { m.frustumCulled = false; });
}
// ── The stations. Local x runs along the rope, towards the hill or the gardens, y = 0 is the pavement ──
/** A white wall of folded sheet metal: from (x0, z) to (x1, z), y0 … y1. */
const folded = (k, x0, x1, z, y0, y1, out, step = 1.5) => { const n = Math.round((x1 - x0) / step), w = (x1 - x0) / n, d = 0.42; for (let i = 0; i < n; i++) { const x = x0 + i * w, s = i % 2 ? 1 : -1, a = [x, z + out * (s > 0 ? d : 0)], b = [x + w, z + out * (s > 0 ? 0 : d)]; k.prism(i % 2 ? WHITE : '#d5d7d3', [[0, y0], [Math.hypot(w, d), y0], [Math.hypot(w, d), y1 - (i % 4) * 0.05], [0, y1 - (i % 4) * 0.05]], 0.1, a[0], 0, a[1], Math.atan2(-(b[1] - a[1]), w)); } };
/** Everything that turns and pushes below the roof: rails for the grips, bull wheel at a terminus, gates, floor, lamps, the hut of the operator. */
function works(k, gl, L, W, { wheel = 0, y0 = 0 } = {}) {
  const Y = 4.9; k.box('#b8b6af', L, 1.1, W, 0, -1 + y0, 0); for (const s of [-1, 1]) { k.box('#d7d5cd', L - 1, 0.04, 2.1, 0, 0.1, s * (LANE + 2.4)).box('#e9c53a', L - 1, 0.05, 0.12, 0, 0.11, s * (LANE + 1.35)).box(STEEL, L - 3, 0.34, 0.2, 0, Y + 0.25, s * LANE + 0.3).box(DARK, L - 3, 0.16, 0.5, 0, Y + 0.62, s * LANE); for (let x = -L / 2 + 2; x < L / 2 - 1; x += 1.05) k.add(new THREE.CylinderGeometry(0.2, 0.2, 0.09, 8).rotateX(PI / 2), '#22272a', x, Y + 0.5, s * LANE - 0.24); gl.box('#fff1cf', L * 0.8, 0.05, 0.16, 0, Y + 1.7, s * (LANE + 2.2)); }
  if (wheel) { k.cyl('#7e868a', LANE, LANE, 0.24, wheel, Y + 0.02, 0, 36).cyl(LIME, 1, 1, 0.5, wheel, Y - 0.1, 0, 20).cyl('#7e868a', 0.35, 0.35, 5, wheel, 0, 0, 12).box(WHITE, 5.4, 1.5, 2.4, wheel - Math.sign(wheel) * 1, Y + 1, 0); }
}
const label = (g, text, w, h, x, y, z, yaw, o = {}) => g.add(put(sign(text, w, h, { color: '#2c3438', night: 0.6, ...o }), x, y, z, yaw));
function terminus(g, key, L, W, H, dir) {
  const k = new Build(), m = new Build(), p = new Build(), c = new Build(), gl = new Build(), S = STATIONS[key];
  works(m, gl, L - 1, W - 3, { wheel: -Math.sign(dir) * (L / 2 - 8) }); for (const s of [-1, 1]) { folded(k, -L / 2, L / 2, s * (W / 2 - 0.4), key === 'g' ? 3.4 : 3.1, H, s); k.box('#cfd1cc', L, 0.35, 0.5, 0, key === 'g' ? 3.1 : 2.8, s * (W / 2 - 0.35)); for (let x = -L / 2 + 0.6; x < L / 2; x += 5.2) m.box(STEEL, 0.22, H - 0.5, 0.22, x, 0, s * (W / 2 - 0.75)); }
  k.box(WHITE, L + 0.5, 0.5, W + 0.4, 0, H - 1.5, 0); p.box(WOOD, L - 0.6, 0.06, W - 1.4, 0, H - 1.6, 0); for (let x = -L / 2 + 1; x < L / 2; x += 0.9) p.box('#8d6a46', 0.12, 0.14, W - 1.6, x, H - 1.74, 0);
  const b = -Math.sign(dir) * (L / 2 - 0.3); c.box('#9fb7bf', 0.08, H - 2, W - 2.4, b, 0.1, 0); for (let i = 0; i <= 8; i++) m.box(DARK, 0.12, H - 1.6, 0.12, b, 0, -W / 2 + 1.2 + i * (W - 2.4) / 8); m.box(DARK, 0.14, 0.12, W - 2.4, b, 2.9, 0);
  { const x = -Math.sign(dir) * (L / 2 - 4.5), z = 0; p.box('#4a5257', 3.2, 0.9, 2.6, x, 0.05, z).box('#4a5257', 3.4, 0.16, 2.8, x, 2.5, z); c.box('#9fb7bf', 3.1, 1.6, 2.5, x, 0.95, z); }   // the hut where somebody always looks at four screens
  for (const s of [-1, 1]) { const x = dir * (L / 2 - 3); p.box(LIME, 0.5, 1.5, 0.45, x - dir * 3, 0.1, s * (W / 2 - 2)).box('#1e2a30', 0.03, 0.4, 0.34, x - dir * 2.74, 1.05, s * (W / 2 - 2)); for (let i = 0; i < 3; i++) m.cyl(STEEL, 0.05, 0.05, 1, x - i * 1.2 * dir - 6 * dir, 0.1, s * (W / 2 - 3.2), 8).box(STEEL, 1.1, 0.05, 0.05, x - (i * 1.2 + 5.4) * dir, 1, s * (W / 2 - 3.2)); p.box(WOOD, 2.6, 0.08, 0.5, 0, 0.5, s * (W / 2 - 1.5)).box(DARK, 2.2, 0.4, 0.08, 0, 0.1, s * (W / 2 - 1.5)); }
  const F = dir > 0 ? PI / 2 : -PI / 2; label(g, S.name, Math.min(W - 4, S.name.length * 0.85), 1.25, dir * (L / 2 + 0.3), H - 1.26 + 0.05, 0, F, { color: '#ffffff', bg: '#5f7f1c', night: 1 });
  for (const s of [-1, 1]) label(g, 'SEILBAHN', 8.4, 1.5, 0, H - 2.4, s * (W / 2 + 0.16), s > 0 ? 0 : PI, { color: '#5f7f1c', night: 1 });
  g.add(k.mesh(M.stone()), m.mesh(M.metal()), p.mesh(M.plain()), c.mesh(M.clear(), false), gl.mesh(M.glow(), false));
}
/** Real outline of the top station: two round halves left and right of the ropes, and a flat roof with long arms over the cabins. */
const TOP = [[11704.2, -1372.9], [11688, -1377.5], [11690.3, -1385.3], [11706.7, -1380.7], [11706.8, -1381.4], [11707.4, -1385.2], [11709.3, -1388.4], [11713, -1392.4], [11724, -1387.7], [11724, -1383.7], [11723.6, -1381.6], [11723, -1378.9], [11721.4, -1375.4], [11720.3, -1374.5], [11734.5, -1365.7], [11730.2, -1358.8], [11715.9, -1367.6], [11715.7, -1364.7], [11715.3, -1362.7], [11714.5, -1361.7], [11712.8, -1359.7], [11711.3, -1358.5], [11709.7, -1357.3], [11699.5, -1361.8], [11699, -1363], [11699.8, -1366.6], [11701.1, -1370.2]];
function hilltop(g) {
  const S = STATIONS.w, P = TOP.map(([x, z]) => [x - S.x, z - S.z]), k = new Build(), m = new Build(), p = new Build(), gl = new Build(), c = new Build(), H = 8.6; k.slab(WHITE, P, 1.5, H - 1.5).slab('#b8b6af', P, 3.1, -3); p.slab(WOOD, P.map(([x, z]) => [x * 0.985, z * 0.985]), 0.06, H - 1.57);
  const wall = (i, j) => { for (let q = i; q < j; q++) { const a = P[q % P.length], b = P[(q + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 1.1)), yaw = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); for (let u = 0; u < n; u++) { const w = (u + 0.5) / n, x = a[0] + (b[0] - a[0]) * w, z = a[1] + (b[1] - a[1]) * w; k.box(u % 2 ? WHITE : '#d5d7d3', L / n + 0.05, H - 1.5, 0.22, x, 0, z, yaw + (u % 2 ? 0.14 : -0.14)); } } }; wall(5, 10); wall(18, 24);   // the round backs are closed, the platform between them is open
  for (const [a, b] of [[P[0], P[1]], [P[13], P[14]], [P[3], P[2]], [P[16], P[15]]]) for (const s of [0.3, 0.95]) m.cyl(STEEL, 0.16, 0.16, H - 1.4, a[0] + (b[0] - a[0]) * s, 0, a[1] + (b[1] - a[1]) * s, 10);
  for (const [d, x0, x1] of [[DIR.g, 0, 24], [DIR.k, -22, 0]]) { const n = [-d[1], d[0]]; for (const s of [-1, 1]) { const A = [d[0] * x0 + n[0] * LANE * s, 5.2, d[1] * x0 + n[1] * LANE * s], B = [d[0] * x1 + n[0] * LANE * s, 5.2, d[1] * x1 + n[1] * LANE * s]; m.bar(DARK, A, B, 0.3, 0.42); m.bar(STEEL, [A[0], 5.75, A[2]], [B[0], 5.75, B[2]], 0.5, 0.18); gl.bar('#fff1cf', [A[0] + n[0] * s * 2, 6.95, A[2] + n[1] * s * 2], [B[0] + n[0] * s * 2, 6.95, B[2] + n[1] * s * 2], 0.12); p.bar('#e9c53a', [A[0] + n[0] * s * 1.35, 0.14, A[2] + n[1] * s * 1.35], [B[0] * 0.5 + n[0] * s * 1.35, 0.14, B[2] * 0.5 + n[1] * s * 1.35], 0.12); } }
  p.box('#4a5257', 2.8, 0.9, 2.2, -2, 0.05, 10.2, 0.4).box('#4a5257', 3, 0.16, 2.4, -2, 2.5, 10.2, 0.4); c.box('#9fb7bf', 2.7, 1.6, 2.1, -2, 0.95, 10.2, 0.4); for (const [x, z, a] of [[8, -7, 0.4], [-6, 8.4, 0.4]]) p.box(WOOD, 2.6, 0.08, 0.5, x, 0.5, z, a).box(DARK, 2.2, 0.4, 0.08, x, 0.1, z, a);
  label(g, 'Wolkenhain', 7.6, 1.1, 20.7, H - 0.75, 11.5, 1.016, { color: '#ffffff', bg: '#5f7f1c', night: 1 }); label(g, 'Wolkenhain', 6.6, 1.1, -23.2, H - 0.75, -7.9, -PI / 2 - 0.27, { color: '#ffffff', bg: '#5f7f1c', night: 1 }); label(g, 'SEILBAHN', 7, 1.3, 6.75, H - 2.7, -17.1, PI - 0.4, { color: '#5f7f1c', night: 1 });
  g.add(k.mesh(M.stone()), m.mesh(M.metal()), p.mesh(M.plain()), c.mesh(M.clear(), false), gl.mesh(M.glow(), false));
}
const at = (key, yaw) => ({ x: STATIONS[key].x, z: STATIONS[key].z, yaw });
const made = (n, m, far, near, f) => ({ n, ...m, far, near, make(g) { f(g); level(g, m); } });
export const SEILBAHN_MARKS = [
  { n: 'Seilbahn', ...LINE_AT, far: 2900, near: 0.1, make: masts }, made('Seilbahn Kienbergpark', at('k', along(...DIR.k)), 1500, 30, g => terminus(g, 'k', 33, 17.6, 10.2, 1)), made('Seilbahn Gärten der Welt', at('g', along(-DIR.g[0], -DIR.g[1])), 1500, 40, g => terminus(g, 'g', 64, 20.4, 12.6, 1)), made('Seilbahn Wolkenhain', at('w', 0), 2200, 24, hilltop),
];
export const SEILBAHN_SKIP = [[12356.5, -972.5, 12, 1], [10893, -1615, 22, 1], [11712, -1375.5, 12, 1]];

// ── A cabin: floor at y = 0, forwards = +x, the grip at y = HANG. Everything as instances, one model for 64 cabins ──
const L2 = 1.18, W2 = 1.02, TOPY = 2.18;
const frame = () => { const k = new Build(), B = '#e8e9e5'; for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(DARK, 0.07, TOPY, 0.07, x * (L2 - 0.04), 0, z * (W2 - 0.04)); for (const z of [-1, 1]) { k.box(B, L2 * 2, 0.52, 0.05, 0, 0.02, z * W2).box(DARK, L2 * 2, 0.05, 0.07, 0, 0.54, z * W2).box(DARK, 0.05, TOPY, 0.06, -0.02, 0, z * W2).box(LIME, L2 * 2 - 0.1, 0.05, 0.01, 0, 0.44, z * (W2 + 0.03)); } for (const x of [-1, 1]) k.box(B, 0.05, 0.52, W2 * 2, x * L2, 0.02, 0).box(DARK, 0.07, 0.05, W2 * 2, x * L2, 0.54, 0);
  k.box(B, L2 * 2 + 0.12, 0.1, W2 * 2 + 0.12, 0, TOPY, 0).box('#d3d5d1', L2 * 2 - 0.3, 0.09, W2 * 2 - 0.3, 0, TOPY + 0.1, 0).box('#c9cbc6', L2 * 2 - 0.1, 0.03, W2 * 2 - 0.1, 0, TOPY - 0.04, 0); for (const x of [-1, 1]) k.box('#5a6166', 0.44, 0.06, W2 * 2 - 0.16, x * (L2 - 0.27), 0.44, 0).box('#5a6166', 0.05, 0.42, W2 * 2 - 0.16, x * (L2 - 0.06), 0.52, 0).box(DARK, 0.05, 0.42, W2 * 2 - 0.3, x * (L2 - 0.4), 0.02, 0);
  k.bar(STEEL, [0, TOPY + 0.15, 0], [0, TOPY + 0.8, 0], 0.16).bar(STEEL, [0, TOPY + 0.75, 0], [0, HANG - 0.7, -0.34], 0.13).bar(STEEL, [0, HANG - 0.7, -0.34], [0, HANG + 0.1, -0.3], 0.13).box(DARK, 0.62, 0.24, 0.3, 0, HANG - 0.06, -0.14); return k; };
export const cabinParts = () => {
  const one = (k, name, shadow) => { const m = k.mesh(rigid(name), shadow), q = new THREE.InstancedMesh(m.geometry, m.material, 64); q.frustumCulled = false; q.castShadow = shadow; q.receiveShadow = false; if (shadow) q.customDepthMaterial = rigidShadow(); q.instanceMatrix.setUsage(THREE.DynamicDrawUsage); return q; };
  const glass = new Build(), floor = new Build(), clear = new Build(), lamp = new Build(); for (const z of [-1, 1]) glass.box('#8fa9b3', L2 * 2 - 0.1, TOPY - 0.6, 0.02, 0, 0.58, z * W2); for (const x of [-1, 1]) glass.box('#8fa9b3', 0.02, TOPY - 0.6, W2 * 2 - 0.1, x * L2, 0.58, 0); floor.box('#6d7478', L2 * 2, 0.07, W2 * 2, 0, -0.05, 0).box(DARK, L2 * 2 - 0.5, 0.05, W2 * 2 - 0.5, 0, -0.1, 0); clear.box('#9cc4d0', L2 * 2 - 0.1, 0.04, W2 * 2 - 0.1, 0, -0.04, 0); lamp.box('#fff0cc', 0.5, 0.02, 0.12, 0, TOPY - 0.07, 0);
  return { frame: one(frame(), 'metal', true), glass: one(glass, 'clear', false), floor: one(floor, 'plain', true), clear: one(clear, 'clear', false), lamp: one(lamp, 'glow', false) };
};
export const EYE = 1.46;
