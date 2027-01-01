// Berlin Life — stationhalls (1 Jan 2027, roadmap B8): the big halls of Spandau, Südkreuz and the Ostbahnhof. The survey has one block with windows for each of them.
// Place, widths and every height are measured in the surface model of the city (one point per metre); how the steel, the glass and the walls are divided is by eye from the aerial photo.
// Local axes of every hall: x along the tracks, z across, y = 0 the street. Places: src/data/stationHalls.js.
import { Build, M, THREE, sign, put } from '../kit.js';
import { U } from '../../city/CityMaterials.js';
import { SPANDAU, SUEDKREUZ, OSTBAHNHOF } from '../../data/stationHalls.js';

const PI = Math.PI, STEEL = '#c9ced0', DARK = '#4b555a', RAIL = 5, FLOOR = RAIL + 0.96, at = h => ({ x: h.x, z: h.z, yaw: -h.a * PI / 180 });
/** Glass of a roof: you see the sky through it by day, the lamps of the platforms behind it at night. */
let pane = null; const glass = () => pane ||= (() => {
  const m = new THREE.MeshStandardMaterial({ name: 'District_hallglass', vertexColors: true, transparent: true, opacity: 0.56, roughness: 0.16, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false }); m.userData.outdoor = m.userData.shared = true;
  m.onBeforeCompile = s => { s.uniforms.night = U.night; s.fragmentShader = 'uniform float night;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vec3(1., .84, .6) * night * .2;'); }; m.customProgramCacheKey = () => 'district-hallglass'; return m;
})();
/** Loose faces with a colour, joined to one mesh. */
class Faces {
  constructor() { this.p = []; this.n = []; this.c = []; }
  quad(a, b, c, d, col) { const A = new THREE.Vector3(...a), n = new THREE.Vector3(...b).sub(A).cross(new THREE.Vector3(...d).sub(A)).normalize(), k = new THREE.Color(col); for (const v of [a, b, c, a, c, d]) { this.p.push(...v); this.n.push(n.x, n.y, n.z); this.c.push(k.r, k.g, k.b); } return this; }
  mesh(mat, shadow = false) { const g = new THREE.BufferGeometry(); for (const [k, v] of [['position', this.p], ['normal', this.n], ['color', this.c]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, 3)); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = shadow; return m; }
}
const steps = (a, b, d) => { const n = Math.max(1, Math.round((b - a) / d)); return [...Array(n + 1)].map((_, i) => a + (b - a) * i / n); };
/** Points [z, y] of a curve that goes through the measured ones, n pieces. */
const curve = (L, n) => { const c = new THREE.SplineCurve(L.map(p => new THREE.Vector2(...p))); return c.getPoints(n).map(p => [p.x, p.y]); };
/** What stands on a platform: benches, a name, a clock, lamps. z = its middle. */
function furniture(g, k, l, name, z, from, to, y) {
  for (const x of steps(from + 14, to - 14, 36)) { k.box('#3d4a52', 2.4, 0.08, 0.5, x, y + 0.45, z).box('#3d4a52', 2.4, 0.45, 0.06, x, y + 0.55, z).box(DARK, 0.1, 0.45, 0.4, x - 0.9, y, z).box(DARK, 0.1, 0.45, 0.4, x + 0.9, y, z).cyl('#6c757a', 0.26, 0.26, 0.85, x + 2.4, y, z, 10); l.box('#fff0d2', 7, 0.07, 0.22, x + 9, y + 4.1, z); k.box(DARK, 7.2, 0.1, 0.3, x + 9, y + 4.17, z); for (const s of [-3, 3]) k.box(DARK, 0.05, 0.9, 0.05, x + 9 + s, y + 4.25, z); }
  for (const x of steps(from + 30, to - 30, 95)) { k.box('#1d3f7a', 3.4, 0.62, 0.1, x, y + 2.9, z).box(DARK, 0.07, 1.6, 0.07, x - 1.5, y + 3.5, z).box(DARK, 0.07, 1.6, 0.07, x + 1.5, y + 3.5, z); for (const s of [0, PI]) { const n = sign(name, 3.2, 0.5, { bg: '#1d3f7a', day: 0.15, night: 0.5 }); g.add(put(n, x, y + 3.21, z + (s ? -0.06 : 0.06), s)); } }
}

// ── Spandau (1998): barrels of glass side by side over the tracks ──
// across: [[z, height], …] from valley to valley; the one in the middle is a whole barrel east of x = −141 and only its southern half west of it
const A = [[-37, 9.3], [-36, 11], [-34, 13.6], [-31.7, 14.5], [-29.5, 13.7], [-27.3, 10.9]], B = [[-27.3, 10.9], [-25, 12.4], [-21.5, 14.6], [-17.3, 15.4], [-13, 14.2], [-9.5, 11]], B2 = [[-16, 15.3], [-14.5, 14.8], [-12, 13.7], [-9.5, 11.2]], C = [[-9.5, 11], [-7, 13], [-3.5, 14.8], [0, 15.4], [3.5, 14.7], [7.5, 11.2]], D = [[7.5, 11.2], [9.5, 13], [13, 14.5], [15.5, 13.6], [17.5, 9]];
function spandau(g) {
  const k = new Build(), c = new Build(), pn = new Build(), l = new Build(), G = new Faces(), [W, E] = SPANDAU.t, CUT = -141, GIRDER = 10.7;
  const barrel = (L, n, x0, x1) => {
    const P = curve(L, n), X = steps(x0, x1, 9); X.forEach((x, i) => { for (let j = 0; j < n; j++) { const [z0, y0] = P[j], [z1, y1] = P[j + 1], nx = X[i + 1]; if (nx !== undefined) G.quad([x, y0, z0], [nx, y0, z0], [nx, y1, z1], [x, y1, z1], j % 3 === 1 ? '#dfe9e8' : '#c9d9d8'); k.bar(STEEL, [x, y0 - 0.1, z0], [x, y1 - 0.1, z1], i % 2 ? 0.12 : 0.24); } });
    for (let j = 0; j <= n; j += 2) for (let i = 0; i + 1 < X.length; i += 2) { const b = X[Math.min(i + 2, X.length - 1)]; k.box(STEEL, b - X[i], 0.09, 0.09, (X[i] + b) / 2, P[j][1] - 0.12, P[j][0]); }
  };
  barrel(A, 7, CUT, E); barrel(B, 9, CUT, E); barrel(B2, 5, W, CUT); barrel(C, 9, W, E); barrel(D, 7, W, E);
  for (const x of steps(W + 4, E - 4, 18)) {   // girders across from valley to valley, on round columns in the middle of the platforms
    const north = x > CUT + 2, z0 = north ? -36.6 : -15.8; k.box(STEEL, 0.34, 0.5, 17.2 - z0, x, GIRDER - 0.55, (17.2 + z0) / 2); for (const z of north ? [-22.5, -5, 8.9] : [-5, 8.9]) { k.cyl('#dfe3e3', 0.3, 0.24, GIRDER - 0.5 - FLOOR, x, FLOOR, z, 14).cyl(DARK, 0.42, 0.42, 0.12, x, FLOOR, z, 14); for (const s of [-1, 1]) k.bar(STEEL, [x, GIRDER - 2, z], [x, GIRDER - 0.45, z + s * 2.6], 0.16); }
    for (const z of north ? [-27.3, -9.5, 7.5] : [-9.5, 7.5]) k.box('#aab3b4', 18, 0.3, 0.7, Math.min(x + 9, E - 9), 10.75, z);
  }
  // the side to the street: stone below, a band of glass above, open at the top; the side to the freight track the same without the stone
  for (const [x0, x1, z, low] of [[CUT, E, -37, 0], [W, E, 17.5, RAIL]]) { const X = steps(x0, x1, 6); X.forEach((x, i) => { k.box(DARK, 0.16, 9.2 - RAIL, 0.2, x, RAIL, z); const n = X[i + 1]; if (n === undefined) return; G.quad([x, RAIL + 0.9, z], [n, RAIL + 0.9, z], [n, 8.6, z], [x, 8.6, z], '#b9cdce'); k.box('#b6b1a5', n - x, low ? 0.9 : 0.9, 0.3, (x + n) / 2, RAIL, z).box(DARK, n - x, 0.14, 0.14, (x + n) / 2, 8.6, z); }); }
  // what the tracks lie on: a bank of ballast between two walls, the one to the street with the windows of the concourse
  for (const [x0, x1, z0, z1] of [[CUT, E, -37, 17.5], [W, CUT, -16.6, 17.5]]) { const X = steps(x0, x1, 18); X.slice(0, -1).forEach((x, i) => c.box('#7d776d', X[i + 1] - x, 0.4, z1 - z0, (x + X[i + 1]) / 2, RAIL - 0.95, (z0 + z1) / 2)); }
  c.front('#b6b1a5', pn, { w: E - CUT, h: RAIL, x: (E + CUT) / 2, y: 0, z: -37.1, ry: PI, nx: 26, ny: 1, ww: 5.2, wh: 3, y0: 0.5, trim: '#a39d90', pane: '#3b464b', cornice: 0.4 }).front('#b6b1a5', pn, { w: CUT - W, h: RAIL, x: (W + CUT) / 2, y: 0, z: -16.7, ry: PI, nx: 30, ny: 1, ww: 1.4, wh: 1.2, y0: 2.6, trim: '#a39d90', pane: '#3b464b', cornice: 0.4 });
  for (const x of steps(W, E, 18).slice(0, -1)) c.box('#a8a296', 18.1, RAIL, 0.5, x + 9, 0, 17.6);
  for (const x of steps(W, CUT, 9)) k.box(DARK, 0.14, 0.14, 0.5, x, 14.9, -16);
  furniture(g, k, l, 'Berlin-Spandau', -5, W, E - 10, FLOOR); furniture(g, k, l, 'Berlin-Spandau', 8.9, W, E - 10, FLOOR); furniture(g, k, l, 'Spandau', -22.5, CUT + 8, E - 5, FLOOR);
  const n = sign('SPANDAU', 15, 1.9, { color: '#f4f7f8', bg: '#3f4a50', day: 0.2, night: 1 }); g.add(k.mesh(M.metal()), c.mesh(M.stone()), pn.mesh(M.glass()), l.mesh(M.glow(), false), G.mesh(glass()), put(n, 24, 7.3, -37.3, PI));
}

// ── Südkreuz (2006): a flat hall over the Ringbahn, seven bands of glass across it, the long-distance trains cross below ──
const ROOF = 21.5, TOP = 23.7, BANDS = [[-91, -83], [-60.5, -53], [-31, -23.7], [-1.3, 6], [28, 35.5], [57.3, 65], [87, 94.8]];
function suedkreuz(g) {
  const k = new Build(), c = new Build(), l = new Build(), G = new Faces(), [S0, S1] = SUEDKREUZ.s, mid = (S0 + S1) / 2, wide = S1 - S0;
  BANDS.forEach(([a, b], i) => {
    for (const x of [a, b]) { k.box(STEEL, 0.5, TOP - ROOF + 1.1, wide, x, ROOF - 1.1, mid); for (const z of [S0, S1]) k.box(STEEL, 0.5, TOP - RAIL, 0.6, x, RAIL, z); }   // the frames stand on the edge of the deck
    const Z = steps(S0, S1, 4); Z.forEach((z, j) => { k.box(DARK, b - a, 0.12, 0.12, (a + b) / 2, TOP, z); const n = Z[j + 1]; if (n !== undefined) for (const [p, q] of [[a, (a + b) / 2], [(a + b) / 2, b]]) G.quad([p, TOP + 0.08, z], [p, TOP + 0.08, n], [q, TOP + 0.08, n], [q, TOP + 0.08, z], j % 2 ? '#a9c3cf' : '#9fbac8'); });
    for (const z of [S0, S1]) for (const y of [8.5, 12, 15.5, 19, 22]) { k.box(DARK, b - a, 0.12, 0.14, (a + b) / 2, y, z); } for (const z of [S0, S1]) G.quad([a, RAIL + 0.4, z], [b, RAIL + 0.4, z], [b, TOP, z], [a, TOP, z], '#a9c3cf');
    const n = BANDS[i + 1]; if (!n) return; const x0 = b + 0.25, x1 = n[0] - 0.25, w = x1 - x0, x = (x0 + x1) / 2;
    c.box('#c3c5c2', w, 0.5, wide - 2.4, x, ROOF - 0.5, mid).box('#a9acaa', w, 0.9, 1.2, x, ROOF - 0.9, S0 + 0.6).box('#a9acaa', w, 0.9, 1.2, x, ROOF - 0.9, S1 - 0.6).box('#8f9492', w, 0.35, 0.5, x, ROOF, mid);
    for (const p of steps(x0 + 1.5, x1 - 1.5, 3)) c.box('#b3b6b3', 0.16, 0.12, wide - 3, p, ROOF, mid); for (const z of [S0 + 9, mid, S1 - 9]) k.box(STEEL, w, 1.3, 0.35, x, ROOF - 1.8, z);
    const X = steps(x0, x1, 3.8); for (const z of [S0, S1]) X.forEach((p, j) => { k.box(DARK, 0.12, ROOF - RAIL - 1, 0.18, p, RAIL + 0.4, z); const q = X[j + 1]; if (q === undefined) return; for (const [y0, y1, col] of [[RAIL + 0.4, 8.5, '#8fa9b2'], [8.5, 12, '#a3bcc5'], [12, 15.5, '#aac3cb'], [15.5, ROOF - 0.9, '#b3cad1']]) { G.quad([p, y0, z], [q, y0, z], [q, y1, z], [p, y1, z], col); k.box(DARK, q - p, 0.1, 0.14, (p + q) / 2, y1, z); } });
  });
  for (const [a, b, z0, z1] of [[-114, -91.3, -10.5, 14], [95.1, 115, -16, 8]]) { const X = steps(a, b, 3.9), Z = steps(z0, z1, 4); X.forEach((x, i) => { k.box(DARK, 0.2, 0.35, z1 - z0, x, 16.9, (z0 + z1) / 2); if (X[i + 1] !== undefined) Z.slice(0, -1).forEach((z, j) => G.quad([x, 17.3, z], [x, 17.3, Z[j + 1]], [X[i + 1], 17.3, Z[j + 1]], [X[i + 1], 17.3, z], '#9fbac8')); }); for (const z of Z) k.box(DARK, b - a, 0.14, 0.14, (a + b) / 2, 17.2, z); for (const x of [a + 1.5, (a + b) / 2, b - 1.5]) k.cyl('#dfe3e3', 0.26, 0.22, 16.9 - FLOOR, x, FLOOR, (z0 + z1) / 2, 12); }   // glass roofs over the ends of the platform
  // the deck of the Ringbahn and what carries it: concrete, and glass between the pillars where people go in
  const way = x => x > -62 && x < 40;   // here the long-distance tracks go through below
  for (const z of [S0, S1]) { c.box('#b9b5aa', 186, 1.5, 0.7, 2, RAIL - 1.2, z); for (const x of steps(-91, 95, 7.75)) c.box('#a8a499', 0.8, RAIL - 1.2, 0.8, x, 0, z); for (const x of steps(-91, 95, 7.75).slice(0, -1)) if (!way(x + 3.9)) { G.quad([x + 0.4, 0.3, z], [x + 7.35, 0.3, z], [x + 7.35, RAIL - 1.2, z], [x + 0.4, RAIL - 1.2, z], '#93aab0'); c.box('#a8a499', 7, 0.3, 0.3, x + 3.9, 0, z); for (const p of [2.3, 4.7]) k.box(DARK, 0.1, RAIL - 1.5, 0.12, x + 0.4 + p, 0.3, z); } }
  const P = -1.5; for (const [a, b] of BANDS) for (const x of [(a + b) / 2]) { k.cyl('#dfe3e3', 0.42, 0.34, TOP - 1 - FLOOR, x, FLOOR, P, 16); for (const s of [-1, 1]) for (const e of [-1, 1]) k.bar(STEEL, [x, ROOF - 5.5, P], [x + e * 3.2, ROOF - 0.9, P + s * 9], 0.24); }
  furniture(g, k, l, 'Südkreuz', P, -88, 92, FLOOR);
  for (const [x, z, r] of [[-87, S0 - 0.35, PI], [91, S0 - 0.35, PI], [-87, S1 + 0.35, 0], [91, S1 + 0.35, 0]]) { const n = sign('SÜDKREUZ', 7.4, 0.95, { color: '#f4f7f8', bg: '#3f4a50', day: 0.2, night: 1 }); g.add(put(n, x, RAIL + 2.3, z, r)); }
  g.add(k.mesh(M.metal()), c.mesh(M.stone()), l.mesh(M.glow(), false), G.mesh(glass()));
}

// ── Ostbahnhof: two long halls on iron arches, glass in strips across the roof and in both ends ──
const N = { z: [-26, 29], y: [[-26, 14], [-20, 17.8], [-12, 22.4], [-4, 24.4], [2.4, 24.7], [9, 24], [16, 21.8], [23, 18.9], [29, 17]] }, S = { z: [30, 70], y: [[30, 17], [36, 18.8], [42, 21.5], [49, 22.4], [56, 21.4], [62, 19], [70, 17]] };
function ostbahnhof(g) {
  const k = new Build(), c = new Build(), l = new Build(), G = new Faces(), F = new Faces(), pn = new Build(), [W, E] = OSTBAHNHOF.t;
  for (const h of [N, S]) {
    const n = 14, P = curve(h.y, n), X = steps(W, E, 5.2), lit = j => j > 1 && j < 6 || j > 7 && j < 12;
    X.forEach((x, i) => {
      const q = X[i + 1]; for (let j = 0; j < n; j++) { const [z0, y0] = P[j], [z1, y1] = P[j + 1]; if (q !== undefined) { if (i % 2 && i > 1 && lit(j)) G.quad([x, y0, z0], [x, y1, z1], [q, y1, z1], [q, y0, z0], j % 2 ? '#7f99a6' : '#8ba5b0'); else { F.quad([x, y0, z0], [x, y1, z1], [q, y1, z1], [q, y0, z0], '#cfd0cb'); F.quad([x, y0 - 0.25, z0], [q, y0 - 0.25, z0], [q, y1 - 0.25, z1], [x, y1 - 0.25, z1], '#b9b4a6'); } } if (i % 2 === 0) k.bar('#66706c', [x, y0 - 0.55, z0], [x, y1 - 0.55, z1], 0.3, 0.55); }
      if (i % 4 === 0) { k.bar('#66706c', [x, P[1][1] - 0.9, P[1][0]], [x, P[n - 1][1] - 0.9, P[n - 1][0]], 0.09); for (const j of [4, 7, 10]) k.bar('#66706c', [x, P[j][1] - 0.6, P[j][0]], [x, 16.4, P[j][0]], 0.07); }
    });
    for (const x of [W, E]) { const low = 11.2; for (let j = 0; j < n; j++) { const [z0, y0] = P[j], [z1, y1] = P[j + 1]; G.quad([x, low, z0], [x, low, z1], [x, y1, z1], [x, y0, z0], j % 2 ? '#a5bac0' : '#9ab1b8'); k.box('#59635f', 0.16, y0 - low, 0.16, x, low, z0).bar('#d8d8d2', [x, y0 + 0.1, z0], [x, y1 + 0.1, z1], 0.7, 0.5); } for (const y of [low, 14.2, 17.2, 20.2]) { const a = P.findIndex(p => p[1] > y), b = n - [...P].reverse().findIndex(p => p[1] > y); if (a >= 0 && b > a) k.box('#59635f', 0.18, y === low ? 0.5 : 0.14, P[b][0] - P[a][0], x, y, (P[a][0] + P[b][0]) / 2); } }
  }
  const len = E - W, mx = (E + W) / 2; c.box('#9b9d98', len, 0.5, 1.4, mx, 16.6, 29.5); for (const x of steps(W + 0.6, E - 0.6, 10.4)) { k.cyl('#66706c', 0.3, 0.26, 16.6 - FLOOR, x, FLOOR, 29.5, 12); for (const s of [-1, 1]) k.bar('#66706c', [x, 14.2, 29.5], [x, 16.8, 29.5 + s * 3], 0.18); }
  for (const [z, r, top] of [[-26, PI, 14], [70, 0, 17]]) { c.front('#c9bfa9', pn, { w: len, h: top, x: mx, y: 0, z, ry: r, nx: 40, ny: 2, ww: 3, wh: 3.6, y0: 1.1, sh: 6.4, trim: '#b3a890', pane: '#3b464b', arched: true, cornice: 0.7 }); c.box('#8f8a7e', len + 0.3, 0.9, 0.5, mx, 0, z + (r ? -0.1 : 0.1)); }
  for (const x of [W + 0.2, E - 0.2]) for (const [z0, z1] of [[-26, -23.4], [67.6, 70]]) c.box('#c9bfa9', 1.4, 14, z1 - z0, x, 0, (z0 + z1) / 2);
  for (const z of [-15.5, -2, 13, 38, 55]) furniture(g, k, l, 'Ostbahnhof', z, W + 4, E - 4, FLOOR);
  g.add(put(sign('OSTBAHNHOF', 21, 2.1, { color: '#26418f', day: 0.1, night: 1 }), 23.3, 18.3, 133, 0)); k.box(DARK, 21, 0.12, 0.3, 23.3, 17.1, 132.8);
  g.add(k.mesh(M.metal()), c.mesh(M.stone()), pn.mesh(M.glass()), l.mesh(M.glow(), false), F.mesh(M.plain(), true), G.mesh(glass()));
}
const marks = [{ n: 'Bahnhof Spandau', ...at(SPANDAU), far: 2600, near: 60, make: spandau }, { n: 'Bahnhof Südkreuz', ...at(SUEDKREUZ), far: 2600, near: 60, make: suedkreuz }, { n: 'Ostbahnhof', ...at(OSTBAHNHOF), far: 2600, near: 60, make: ostbahnhof }];
export default {
  id: 'stationhalls', name: 'Station halls', x: 1812, z: 1016, r: 120, marks, scenes: [], queued: {}, regulars: [], kiez: {}, lines: [], items: [],
  skip: [[-14208.82, -2042.578, 0, 0], [-14425.938, -2048.73, 0, 0], [-14339.017, -2071.848, 0, 0], [-3025.97, 4698.635, 0, 0], [1852.242, 1130.687, 0, 0]],
  sight: { 'Bahnhof Spandau': 'Glass barrels over six tracks. The ICE stops here, Spandau has never said thank you', 'Bahnhof Südkreuz': 'The Ring on top, the rest of Germany underneath', 'Ostbahnhof': 'Has been called five different things. The trains came anyway' },
};
