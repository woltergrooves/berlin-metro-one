// Berlin Life — ber/terminal: Terminal 1 (gmp, opened 31 October 2020) with its main pier, the garages and the tower. Outlines, sizes and heights from OpenStreetMap and the survey of Brandenburg (LoD2);
// rhythm of the front, colours and what you see behind the glass by eye. The two drives (arrivals below, departures above) lie on one level here. Terminal 2, the two side piers and everything else are the survey's own.
// Axes of the terminal: X along the main pier to the north, Z towards the forecourt, middle of the hall roof at (0, 0). to(X, Z) → city metres.
import { Build, M, THREE, sign, put, many } from '../kit.js';
import { STANDS, door } from './stands.js';
import { U } from '../../city/CityMaterials.js';

const PI = Math.PI, YAW = 110 * PI / 180, C = Math.cos(YAW), S = Math.sin(YAW);
export const T = { x: 6456, z: 17412, yaw: YAW }, to = (X, Z) => [T.x + X * C + Z * S, T.z - X * S + Z * C], from = (x, z) => { const a = x - T.x, b = z - T.z; return [a * C - b * S, a * S + b * C]; };
const LIGHT = '#dcd6c8', STONE = '#cfc6b2', WALNUT = '#6b4a33', STEEL = '#a7a9a6', DARK = '#3a4146', ROOF = '#e4e6e3', BAY = 7.29;
/** Glass with floors, ribs and a plinth on the four sides of a block: x0…x1, z0…z1, foot at y0. ribs collects the fins. */
function glassHouse(k, gl, ribs, x0, x1, z0, z1, y0, h, { sh = 4.8, bay = BAY, cap = 0.9 } = {}) {
  const w = x1 - x0, d = z1 - z0, x = (x0 + x1) / 2, z = (z0 + z1) / 2; gl.box('#33434c', w, h, d, x, y0, z); for (let y = y0; y < y0 + h - 1; y += sh) k.box(LIGHT, w + 0.5, 0.55, d + 0.5, x, y, z); k.box(ROOF, w + 1.6, cap, d + 1.6, x, y0 + h, z);
  for (let i = 0; i <= Math.round(w / bay); i++) for (const e of [z0, z1]) ribs.push([x0 + i * w / Math.round(w / bay), y0 + h / 2, e, 0, 0.22, h, 0.9]); for (let i = 1; i < Math.round(d / bay); i++) for (const e of [x0, x1]) ribs.push([e, y0 + h / 2, z0 + i * d / Math.round(d / bay), PI / 2, 0.22, h, 0.9]);
}
function hall(g) {
  const k = new Build(), gl = new Build(), cl = new Build(), lit = new Build(), gw = new Build(), ribs = [], cols = [];
  // the roof: 242 × 199 m on slender columns, twenty fields of 43.75 m with a flat pyramid each
  k.box(ROOF, 242, 1.7, 199, 0, 33, 0).box('#cfd2cf', 243, 0.5, 200, 0, 34.2, 0); for (let i = -2; i <= 2; i++) for (let j = 0; j < 4; j++) k.spire('#d3dcdc', 27.5, 2.6, i * 43.75, 34.7, (j - 1.5) * 43.75, 4); for (let i = -2.5; i <= 2.5; i++) k.box('#8fb3b4', 1.6, 0.5, 199, i * 43.75, 34.7, 0); for (let j = 0; j < 5; j++) k.box('#8fb3b4', 242, 0.5, 1.6, 0, 34.7, (j - 2) * 43.75);
  for (let i = 0; i <= 10; i++) for (const z of [94, 67]) cols.push([(i - 5) * 21.875, 16.5, z, 0, 1, 33, 1]);
  // the front: 213 m of glass, 33 m high, in fields of 7.29 × 4.7 m
  cl.box('#a9bec4', 213, 32.6, 0.08, 0, 0.3, 40); for (let i = 0; i <= 29; i++) ribs.push([-106.5 + i * 213 / 29, 16.5, 40, 0, 0.2, 33, 1.1]); for (let y = 4.7; y < 33; y += 4.7) k.box(STEEL, 213, 0.16, 0.35, 0, y, 40.2); k.box('#8d877c', 214, 0.35, 0.8, 0, 0, 40.2);
  for (const x of [-60, -20, 0, 20, 60]) { k.box(DARK, 5.4, 0.4, 2.6, x, 2.75, 41.2); for (const e of [-2.62, -0.9, 0.9, 2.62]) k.box(DARK, 0.14, 2.8, 0.14, x + e, 0, 42.4); for (const e of [-2.62, 2.62]) cl.box('#dfe9ec', 0.05, 2.7, 2.2, x + e, 0.05, 41.3); lit.box('#cbbfa8', 5, 2.7, 0.06, x, 0.05, 40.35); for (const e of [-0.42, 0.42]) k.box('#c9c6bb', 0.05, 1.1, 0.06, x + e, 0.75, 42.45); cl.box('#dfe9ec', 5.1, 2.7, 0.05, x, 0.05, 42.4); gw.box('#fff1d2', 4.9, 0.06, 2.2, x, 2.7, 41.3); }
  // behind it: departures above, arrivals below, walnut, and lamps under the roof
  lit.box('#b9ad98', 212, 0.7, 74, 0, 6.1, 1).box('#cbbfa8', 212, 0.3, 84, 0, 0, -2).box(STONE, 212, 6, 0.6, 0, 0, 22).box(WALNUT, 212, 13, 0.8, 0, 6.8, -40).box(LIGHT, 212, 13.2, 0.8, 0, 19.8, -40).box('#efece4', 212, 0.4, 124, 0, 32.4, -22);
  for (let i = 0; i < 8; i++) { const x = (i - 3.5) * 25; lit.box(WALNUT, 8.5, 4.4, 34, x, 6.8, 0).box('#e9e4d8', 12.5, 1.1, 32, x, 6.8, 0); gw.box('#ffe9bd', 8.7, 0.22, 34.2, x, 11.25, 0); }
  for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) gw.box('#fff0cf', 1.3, 0.12, 1.3, (i - 5.5) * 17.5, 32.2, 30 - j * 18);
  // the closed sides: stone with tall strips of glass
  for (const s of [-1, 1]) { k.box(STONE, 0.7, 33, 119, s * 106.3, 0, -19.5); for (let i = 0; i < 13; i++) gl.box('#33434c', 0.5, 22, 3.4, s * 106.6, 7, 34 - i * 8.75); }
  // main pier: 714 m long, 36 m deep. Below the working level, above it gates on two floors, on top the set-back floor of the flights to far away
  k.box('#77746c', 712, 5.2, 34, 0, 0, -96); glassHouse(k, gl, ribs, -357, 357, -114, -78, 5.2, 18.8, { sh: 6.2 }); glassHouse(k, gl, ribs, -350, 350, -110, -88, 24.9, 3.6, { sh: 9, bay: 14.58, cap: 0.6 }); for (let i = -24; i <= 24; i++) k.box('#8f8c84', 1.1, 5.2, 0.5, i * 14.58, 0, -113.4);
  // two buildings between hall and pier, and the colonnades in front of the courts
  for (const s of [-1, 1]) glassHouse(k, gl, ribs, s > 0 ? 107 : -142, s > 0 ? 142 : -107, -71, 22, 0, 18.4, { sh: 4.6 });
  for (const P of [[[6455, 17155.6], [6414, 17171.4], [6445, 17254.6], [6335.6, 17293.6]], [[6623, 17607.6], [6579, 17623.6], [6549, 17541.6], [6440, 17581]]]) for (let i = 0; i < 3; i++) { const a = from(...P[i]), b = from(...P[i + 1]), L = Math.hypot(b[0] - a[0], b[1] - a[1]), y = -Math.atan2(b[1] - a[1], b[0] - a[0]); k.box(ROOF, L + 6.6, 0.8, 6.8, (a[0] + b[0]) / 2, 19.6, (a[1] + b[1]) / 2, y); for (let q = 0; q <= Math.round(L / BAY); q++) { const f = q / Math.round(L / BAY), X = a[0] + (b[0] - a[0]) * f, Z = a[1] + (b[1] - a[1]) * f, n = [-(b[1] - a[1]) / L * 2.7, (b[0] - a[0]) / L * 2.7]; for (const s of [-1, 1]) ribs.push([X + n[0] * s, 9.8, Z + n[1] * s, y, 0.45, 19.6, 0.45]); } }
  // bridges to the aircraft: a fixed arm from the pier, a drum on a leg, a movable arm to the door
  for (const s of STANDS) if (s.bridge) { const d = from(...door(s)), a = s.bridge.map(p => p && from(...p)), y = 4.9; const arm = (p, q, w, y0, y1, up = 3.1) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), r = Math.atan2(q[0] - p[0], q[1] - p[1]), x = (p[0] + q[0]) / 2, z = (p[1] + q[1]) / 2, sl = Math.atan2(y1 - y0, L); for (const [b, c, h, o, W] of [[k, '#d9d7d0', 0.25, 0, w + 0.2], [gl, '#3b4a52', up - 0.5, 0.25, w], [k, '#c9c8c2', 0.25, up - 0.25, w + 0.3]]) b.add(new THREE.BoxGeometry(W, h, L).translate(0, h / 2 + o, 0).rotateX(-sl), c, x, (y0 + y1) / 2, z, r); }; if (a[0]) { arm(a[0], a[1], 4.4, y, y); } const e = a[1]; k.cyl('#c9c8c2', 2.9, 2.9, 3.5, e[0], y - 0.1, e[1], 16).cyl('#8f9294', 0.55, 0.55, y, e[0], 0, e[1], 12); arm(e, d, 3.1, y + 0.05, 3.5, 2.9); const m = [e[0] + (d[0] - e[0]) * 0.72, e[1] + (d[1] - e[1]) * 0.72]; k.cyl('#8f9294', 0.35, 0.35, 3.9, m[0], 0, m[1], 10).box('#5d6163', 3.6, 0.9, 1, m[0], 0, m[1], Math.atan2(d[0] - e[0], d[1] - e[1])); }
  const fins = many(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ name: 'BER_Fins', color: '#c9c6bb', roughness: 0.55, metalness: 0.25 }), ribs.map(r => [...r]), false), posts = many(new THREE.CylinderGeometry(0.42, 0.42, 1, 12), new THREE.MeshStandardMaterial({ name: 'BER_Columns', color: '#dfddd5', roughness: 0.5 }), cols); fins.material.userData.outdoor = posts.material.userData.outdoor = true;
  // at night the hall stands there like a lantern: warm light behind the whole front, brighter where people are
  const lamp = new THREE.Mesh(new THREE.PlaneGeometry(212, 32, 1, 8), new THREE.MeshBasicMaterial({ name: 'BER_Lantern', color: '#ffd69c', vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); { const p = lamp.geometry.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const f = 0.45 + 0.55 * (1 - (p.getY(i) + 16) / 32); c.push(f, f, f); } lamp.geometry.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); }
  lamp.position.set(0, 16.4, 39.4); lamp.renderOrder = 2; lamp.material.userData.outdoor = true; lamp.onBeforeRender = () => { lamp.material.opacity = U.night.value * 0.55; }; g.add(lamp);
  // and the floodlights from the roofs lie in pools on the concrete and under the big canopy
  const P = [], K = [], I = []; const pool = (x, z, rx, rz, f) => { const n = P.length / 3; P.push(x, 0.06, z); K.push(f, f, f); for (let i = 0; i < 24; i++) for (const [r, e] of [[0.5, 0.42], [1, 0]]) { const a = i / 12 * PI; P.push(x + Math.sin(a) * rx * r, 0.06, z + Math.cos(a) * rz * r); K.push(f * e, f * e, f * e); } for (let i = 0; i < 24; i++) { const a = n + 1 + i * 2, b = n + 1 + ((i + 1) % 24) * 2; I.push(n, a, b, a, a + 1, b, b, a + 1, b + 1); } };
  for (let i = -5; i <= 5; i++) pool(i * 68, -165, 62, 66, 0.3); for (let i = -3; i <= 3; i++) pool(i * 36, 74, 34, 36, 0.26); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); q.setIndex(I); const pools = new THREE.Mesh(q, lamp.material); pools.renderOrder = 2; g.add(pools);
  const glass = cl.mesh(M.clear(), false); glass.renderOrder = 3; g.add(k.mesh(M.stone()), gl.mesh(M.glass(), false), lit.mesh(M.lit(), false), gw.mesh(M.glow(), false), fins, posts, glass);
  g.add(put(sign('Flughafen Berlin Brandenburg  Willy Brandt', 74, 3.1, { color: '#f0ebdd', font: '500 {s}px "Helvetica Neue", Arial, sans-serif', night: 1, day: 0.25 }), 0, 36.4, 99.7), put(sign('Terminal 1', 15, 2.5, { color: '#f4f1e6' }), 0, 27.4, 41.2));
}
/** Middle in city metres, length, depth, height, name. The long side lies like the axis Z of the terminal. Same rectangles as GARAGES in tools/city/build_ber.py. */
const GARAGES = [[6538.1, 17685, 87.9, 56.8, 20.6, ''], [6511.4, 17611.7, 88.4, 75.9, 20, 'P1'], [6708.9, 17624.5, 213.3, 54, 19.8, 'P2'], [6721.3, 17495.4, 143.6, 50.8, 22.8, 'P3'], [6774.2, 17117.1, 162.3, 50.8, 22.9, 'P7'], [6618.2, 17173.9, 169.7, 50.8, 22.8, 'P8']];
function garage([, , w, d, h, n]) { return g => {
  const k = new Build(), fins = [], F = Math.round(h / 2.85), sh = h / F; k.box('#26292a', w - 5, h - 0.6, d - 5, 0, 0, 0); for (let i = 0; i <= F; i++) k.box('#b9b6ac', w, 0.34, d, 0, Math.max(0, i * sh - 0.34), 0); for (let i = 0; i < F; i++) for (const s of [-1, 1]) k.box('#cfccc1', w, 0.95, 0.16, 0, i * sh, s * d / 2).box('#cfccc1', 0.16, 0.95, d, s * w / 2, i * sh, 0); for (const [x, z] of [[-1, -1], [1, 1]]) k.box('#8b5f43', 9, h + 2.6, 7, x * (w / 2 - 7), 0, z * (d / 2 - 3.2));
  const step = 1.55; for (let i = 0; i <= w / step; i++) for (const s of [-1, 1]) fins.push([-w / 2 + i * step, h / 2, s * (d / 2 + 0.3), 0, 0.09, h, 0.34]); for (let i = 1; i < d / step; i++) for (const s of [-1, 1]) fins.push([s * (w / 2 + 0.3), h / 2, -d / 2 + i * step, 0, 0.34, h, 0.09]); const m = new THREE.MeshStandardMaterial({ name: 'BER_Lamella', color: '#a79c88', roughness: 0.5, metalness: 0.3 }); m.userData.outdoor = true; g.add(k.mesh(M.stone()), many(new THREE.BoxGeometry(1, 1, 1), m, fins, false));
  if (n) for (const [x, z, y] of [[-w / 2 - 0.7, 0, -PI / 2], [w / 2 + 0.7, 0, PI / 2]]) g.add(put(sign(n, 7, 4.6, { color: '#ffffff', bg: '#1d4f91' }), x, h - 4.5, z, y));
}; }
/** The tower of the air traffic control, 72 m: a shaft, the round of glass, the aerials. */
function tower(g) {
  const k = new Build(), gl = new Build(), gw = new Build(); k.box('#d9d7d0', 11, 58, 15.5, 0, 0, 0).box('#b9b7af', 11.3, 57, 0.7, 0, 0.5, -4.8).box('#b9b7af', 11.3, 57, 0.7, 0, 0.5, 4.8).box('#c9c7bf', 9.6, 10.5, 21.8, -4.5, 0, 0); for (let i = 0; i < 17; i++) gl.box('#33434c', 11.1, 1.5, 1.3, 0, 3 + i * 3.25, 0);
  const oct = (r, h, y, b, c, r1 = r) => b.add(new THREE.CylinderGeometry(r1, r, h, 8).rotateY(PI / 8), c, 0, y + h / 2, 0); oct(8.5, 3, 56, k, '#c9c7bf', 11); oct(11, 2.6, 59, k, '#dfddd6'); oct(10.2, 1.1, 61.6, k, '#b9b7af'); oct(9.2, 4.2, 62.7, gl, '#3a4d56', 10.4); oct(11, 0.8, 66.9, k, '#dfddd6'); oct(5, 2.2, 67.7, k, '#a9a7a0'); for (const [x, z, h] of [[-2, 1, 5], [2, -1.6, 3.6], [0.6, 2.4, 2.6]]) k.cyl('#8f9294', 0.09, 0.05, h, x, 69.9, z, 6); for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; k.box('#9a9c99', 0.07, 1.1, 0.07, Math.sin(a) * 10.3, 67.7, Math.cos(a) * 10.3); } gw.ball('#ff3a2a', 0.42, -2, 75, 1, 10).ball('#ff3a2a', 0.3, 5.6, 30, 7.9, 8).ball('#ff3a2a', 0.3, -5.6, 30, -7.9, 8);
  g.add(k.mesh(M.stone()), gl.mesh(M.glass(), false), gw.mesh(M.glow(), false));
}
/** Willy-Brandt-Platz between the houses: pillars that say where you are, a row of trolleys, the canopy over the way down to the trains. */
export const TROLLEYS = to(-24, 104), PILLAR = to(8, 118);
function square(g) {
  const k = new Build(), gw = new Build(); k.box('#1d4f91', 1.5, 4.6, 0.42, 0, 0, 0).box('#e9e6dd', 1.62, 0.22, 0.54, 0, 4.6, 0); const [tx, tz] = [-32, -14];
  for (let i = 0; i < 9; i++) { k.at(tx, 0, tz + i * 0.42, 0); k.box('#b9bcbe', 0.62, 0.05, 0.95, 0, 0.24, 0).box('#8f9294', 0.6, 0.05, 0.05, 0, 0.98, -0.5); for (const s of [-1, 1]) k.bar('#b9bcbe', [s * 0.28, 0.24, -0.4], [s * 0.28, 0.98, -0.52], 0.045); k.box('#1d4f91', 0.58, 0.32, 0.03, 0, 0.56, -0.46); for (const [a, b] of [[-0.25, 0.4], [0.25, 0.4], [0, -0.42]]) k.cyl('#2c2f31', 0.08, 0.08, 0.05, a, 0.02, b, 8); } k.at(); g.add(k.mesh(M.stone())); void gw;
  for (const y of [0, PI]) g.add(put(sign('Terminal 1\nBahnhof ↓\nBus ←', 1.36, 2.1, { color: '#ffffff', night: 0.8 }), 0, 3.1, y ? -0.22 : 0.22, y));
}
/** Two glass houses over the escalators to the trains, over the survey's own blocks. */
function huts(g) {
  const k = new Build(), gl = new Build(), lit = new Build(), gw = new Build(); for (const X of [-0.4, -19.25]) {
    gl.box('#3b4a52', 6.9, 4.3, 24.2, X, 0.25, 0); k.box('#8d877c', 7.2, 0.25, 24.6, X, 0, 0).box(ROOF, 8.4, 0.4, 27.4, X, 4.6, -0.8); for (const e of [-1, 1]) for (let i = 0; i <= 8; i++) k.box(STEEL, 0.16, 4.4, 0.2, X + e * 3.5, 0.2, -12 + i * 3);
    // the open end towards the terminal: light from below
    k.box('#3a3833', 5, 3.3, 0.1, X, 0.1, -12.16); k.box(DARK, 5.6, 0.3, 0.5, X, 3.4, -12.3); for (const e of [-2.65, 2.65]) k.box(DARK, 0.3, 3.4, 0.5, X + e, 0, -12.3); gw.box('#fff1d2', 4.8, 0.08, 0.3, X, 3.32, -12.36); for (let i = 0; i < 6; i++) k.box(i % 2 ? '#6a6f72' : '#a9adae', 1.5, 0.05, 0.03, X - 1.1, 0.25 + i * 0.32, -12.25).box(i % 2 ? '#6a6f72' : '#a9adae', 1.5, 0.05, 0.03, X + 1.1, 0.25 + i * 0.32, -12.25);
    g.add(put(sign('Bahnhof  S9 · S85 · FEX', 5.6, 0.72, { color: '#ffffff', bg: '#1d4f91' }), X, 4.25, -12.72, PI));
  } g.add(k.mesh(M.stone()), gl.mesh(M.glass(), false), lit.mesh(M.lit(), false), gw.mesh(M.glow(), false));
}
const D = -20 * PI / 180;
export const MARKS = [{ n: 'Flughafen Berlin Brandenburg', ...T, far: 3400, near: 130, make: hall }, ...GARAGES.map((q, i) => ({ n: q[5] ? `Parkhaus ${q[5]}` : `Parkhaus am Pier ${i + 1}`, x: q[0], z: q[1], yaw: -D, far: 1900, near: 40, make: garage(q) })), { n: 'Tower BER', x: 5836, z: 17569, yaw: YAW, far: 3500, near: 30, make: tower }, { n: 'Willy-Brandt-Platz', x: PILLAR[0], z: PILLAR[1], yaw: YAW, far: 420, near: 26, make: square }, { n: 'Bahnhof Flughafen BER', x: to(0, 209.4)[0], z: to(0, 209.4)[1], yaw: YAW, far: 900, near: 14, make: huts }];
/** Walls you bump into, in pieces of at most 40 m so that each belongs to its own tile. */
export function walls() {
  const L = [], line = (x0, z0, x1, z1) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 40); for (let i = 0; i < n; i++) { const f = q => to(x0 + (x1 - x0) * q, z0 + (z1 - z0) * q), a = f(i / n), b = f((i + 1) / n); L.push([a, () => [[...a, ...b]]]); } }, box = (x0, x1, z0, z1) => { line(x0, z0, x1, z0); line(x1, z0, x1, z1); line(x1, z1, x0, z1); line(x0, z1, x0, z0); };
  line(-106.5, 40.3, 106.5, 40.3); box(-357, 357, -114, -78); box(107, 142, -71, 22); box(-142, -107, -71, 22); line(106.7, 22, 106.7, 40); line(-106.7, 22, -106.7, 40); for (const [x, z, w, d] of GARAGES) { const [X, Z] = from(x, z); box(X - d / 2, X + d / 2, Z - w / 2, Z + w / 2); } for (let i = 0; i <= 10; i++) for (const z of [94, 67]) { const X = (i - 5) * 21.875; line(X - 0.4, z, X + 0.4, z); line(X, z - 0.4, X, z + 0.4); } return L;
}
