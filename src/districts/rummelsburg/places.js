// Berlin Life — rummelsburg/places: what stands between Victoriastadt and the Köpenicker Chaussee (26 Dec 2026). Outlines, heights and storeys: OpenStreetMap and the official survey. Years and architects: district office Lichtenberg, visitBerlin, VDE.
// Shot tower (Juhl & Söhne, 1908, 38 m) · Erlöserkirche (Spitta and Hase, 1892) · Max-Taut-Schule (1929 to 1932, hall rebuilt by Max Dudler in 2007) · power station Klingenberg (Klingenberg and Issel, 1925/26) · Splanemann-Siedlung (1926 to 1930, the first slab houses of Germany).
// Estimated: windows and doors everywhere, the colour of school and power station, height of the church tower (62 m) and which of the two heights (146 or 169 m) the chimney has that still stands on the aerial picture of 2024.
import { Build, M, THREE, put, sign, post, PI } from '../calm.js';
import { ARC, WEST, EAST, SOUTH, AULA, RING, FRONT, TOWER } from './shapes.js';

const pane = '#2b363d', turn = a => -a * PI / 180, done = (g, k, gl, ...rest) => g.add(k.mesh(M.stone()), gl.mesh(M.glass(), false), ...rest);
/** Windows on every wall of an outline: bay, w wide, h high, sill s, n storeys of sh from y0; pier = colour of a pillar between them; only(L, i) picks walls. */
function walls(k, gl, P, { y0 = 0, n = 3, sh = 3.6, bay = 3.2, w = 2.2, h = 1.9, s = 0.95, frame = '#eceae2', bars = 1, pier, pierD = 0.35, only = () => true, min = 3 }) {
  P.forEach((a, i) => {
    const b = P[(i + 1) % P.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L < min || !only(L, i)) return; const m = Math.max(1, Math.floor(L / bay)), B = L / m, yaw = -Math.atan2(dz, dx), nx = dz / L, nz = -dx / L, W = Math.min(w, B - 0.5);
    for (let j = 0; j < m; j++) { const u = (j + 0.5) * B / L, x = a[0] + dx * u, z = a[1] + dz * u; for (let q = 0; q < n; q++) { const y = y0 + q * sh + s; gl.box(pane, W, h, 0.08, x + nx * 0.02, y, z + nz * 0.02, yaw); k.box(frame, W + 0.16, 0.08, 0.14, x + nx * 0.05, y - 0.08, z + nz * 0.05, yaw).box(frame, W + 0.16, 0.08, 0.14, x + nx * 0.05, y + h, z + nz * 0.05, yaw); for (let v = 1; v <= bars; v++) { const t = (v / (bars + 1) - 0.5) * W / L; k.box(frame, 0.06, h, 0.1, x + dx * t + nx * 0.06, y, z + dz * t + nz * 0.06, yaw); } } if (pier && j) { const t = j * B / L; k.box(pier, 0.5, n * sh, pierD, a[0] + dx * t + nx * pierD / 2, y0, a[1] + dz * t + nz * pierD / 2, yaw); } }
  });
}
const disc = (k, c, r, d, x, y, z) => k.add(new THREE.CylinderGeometry(r, r, d, 20).rotateX(PI / 2), c, x, y, z);
const body = (k, P, col, h, top = '#6d7072', y = 0) => k.slab(col, P, h, y).slab(top, P.map(p => p), 0.12, y + h);

// ── The shot tower: dark brick with pale bands, five storeys of arches, a crown of battlements ──
function shot(g) {
  const k = new Build(), gl = new Build(), B = '#6f5147', T = '#cdc0ac', D = '#231a18', w = 3.5, d = 4.3; k.box(B, w, 34, d, 0, 0, 0); for (let i = 0; i < 4; i++) { const y = 20.6 + i * 3.7, c = w + 0.16 + i * 0.04, e = d + 0.16 + i * 0.04; for (const h of [0, 0.42, 0.84]) k.box(T, c, 0.16, e, 0, y + h, 0); for (const s of [-1, 1]) for (const u of i === 3 ? [-0.95, 0, 0.95] : [-0.75, 0.75]) { k.box(D, 0.56, 1.5, 0.1, u, y + 1.45, s * (d / 2 + 0.02)); disc(k, D, 0.28, 0.1, u, y + 2.95, s * (d / 2 + 0.02)); k.box(D, 0.1, 1.5, 0.6, s * (w / 2 + 0.02), y + 1.45, u * 1.15); } }
  for (let i = 0; i < 4; i++) { const y = 4 + i * 4; for (const s of [-1, 1]) gl.box(pane, 0.7, 1.5, 0.1, 0, y, s * (d / 2 + 0.02)); } for (let i = 0; i < 3; i++) k.box(i === 1 ? T : B, w + 0.4 + i * 0.22, 0.34, d + 0.4 + i * 0.22, 0, 34 + i * 0.34, 0); k.box(B, w + 0.9, 1.4, d + 0.9, 0, 35, 0); for (const s of [-1, 1]) for (const u of [-1.75, -0.6, 0.6, 1.75]) k.box(B, 0.62, 1.4, 0.5, u, 36.4, s * (d / 2 + 0.2)).box(B, 0.5, 1.4, 0.68, s * (w / 2 + 0.2), 36.4, u * 1.2); done(g, k, gl);
}

// ── Erlöserkirche: tower to the north, green spire with four small ones, clock, gabled arms, a round sacristy ──
function church(g) {
  const k = new Build(), gl = new Build(), B = '#7f584b', R = '#5b5856', C = '#7f9c8e', T = '#c9b79c', D = '#2a2020', W = 17.4; k.box(B, W, 9.6, 31, 0, 0, -3.5).gable(R, 32, 9.6, W + 1, 0, 9.5, -3.5, PI / 2); for (const z of [-19.05, 12.05]) k.gable(B, 0.5, 9.8, W + 0.2, 0, 9.5, z, PI / 2); k.box(B, 27.4, 9.6, 8.6, 0, 0, 1.6).gable(R, 27, 7, 9.4, 0, 9.5, 1.6); for (const s of [-1, 1]) k.gable(B, 0.5, 7.4, 8.8, s * 13.5, 9.5, 1.6);
  k.box(B, 10.6, 9, 7, 0, 0, 15).gable(R, 8, 6, 11.2, 0, 9, 15, PI / 2); k.cyl(B, 4.7, 4.7, 6.4, 0, 0, 22.6, 8).spire(R, 5.4, 4.4, 0, 6.4, 22.6, 8); const lancet = (x, z, y, h, w, side) => { const [a, b] = side ? [0.12, w] : [w, 0.12]; gl.box(pane, a, h, b, x, y, z); k.box(T, side ? 0.16 : w + 0.3, 0.16, side ? w + 0.3 : 0.16, x, y - 0.16, z); k.bar(B, [x, y + h, z], [x, y + h + 0.01, z], 0.1); };
  for (const s of [-1, 1]) { for (const z of [-15.5, -11, -6.5, 8.4]) { lancet(s * (W / 2 + 0.03), z, 2.6, 5, 1.5, 1); k.box(B, 0.9, 7.6, 0.8, s * (W / 2 + 0.4), 0, z + 2.2); } lancet(s * 13.74, 1.6, 2.8, 7.6, 2.6, 1); for (const z of [-2.6, 5.8]) k.box(B, 1, 9, 1, s * 13.6, 0, z); }
  const z0 = -23.4; k.box(B, 7.4, 29, 7.4, 0, 0, z0); for (const x of [-3.7, 3.7]) for (const z of [-3.7, 3.7]) k.box(B, 1.5, 21, 1.5, x, 0, z0 + z).box(B, 1.3, 9.6, 1.3, x * 0.93, 21, z0 + z * 0.93).spire(C, 1.15, 5.4, x * 0.93, 30.6, z0 + z * 0.93, 8); for (let q = 0; q < 4; q++) { const s = q * PI / 2, X = Math.sin(s), Z = Math.cos(s), at = (c, w, h, d, u, y, v) => k.box(c, w, h, d, Math.cos(s) * u + X * v, y, z0 - Math.sin(s) * u + Z * v, s); for (const u of [-1.1, 1.1]) at(D, 1.2, 6, 0.1, u, 18.4, 3.72); at(T, 6, 0.3, 0.2, 0, 16.8, 3.7); at(T, 6, 0.3, 0.2, 0, 25.2, 3.7); at('#e8e2d0', 2.5, 2.5, 0.12, 0, 26, 3.74); at(D, 0.12, 1, 0.1, 0, 27.2, 3.84); at(D, 0.7, 0.12, 0.1, 0.35, 27.2, 3.84); }
  for (let q = 0; q < 4; q++) k.gable(B, 0.5, 5.4, 6.4, q % 2 ? (q > 1 ? -3.5 : 3.5) : 0, 29, z0 + (q % 2 ? 0 : q ? -3.5 : 3.5), q % 2 ? 0 : PI / 2); k.spire(C, 4.3, 31, 0, 30.5, z0, 8).box('#c9a24b', 0.16, 2.4, 0.16, 0, 60.6, z0).box('#c9a24b', 1.2, 0.14, 0.14, 0, 61.9, z0);
  k.gable(B, 0.8, 3.4, 5.4, 0, 6.2, z0 - 4.2, PI / 2).box(B, 5.4, 6.2, 0.8, 0, 0, z0 - 4.2).box(D, 2.8, 4.2, 0.1, 0, 0, z0 - 4.62); disc(k, D, 1.4, 0.1, 0, 4.2, z0 - 4.62); k.box(T, 0.16, 5, 0.12, 0, 0, z0 - 4.66); done(g, k, gl);
}

// ── Max-Taut-Schule: a bow, two wings, a hall in the middle like an eye ──
export const SCHOOL = [5245, 2140];
function school(g) {
  const k = new Build(), gl = new Build(), Y = '#c9b58a', C = '#d6d1c4', R = '#84594e'; for (const P of [ARC, WEST, EAST]) { body(k, P, Y, 14.6); walls(k, gl, P, { n: 3, sh: 4.1, y0: 1.2, bay: 3.4, w: 2.7, h: 2.35, s: 0.95, bars: 2, pier: C, pierD: 0.22 }); } body(k, SOUTH, Y, 18.4); walls(k, gl, SOUTH, { n: 4, sh: 4.1, y0: 1.2, bay: 3.6, w: 2.8, h: 2.35, bars: 2, pier: C, pierD: 0.22 });
  for (const P of RING) { body(k, P, C, 6.6); walls(k, gl, P, { n: 1, y0: 0.4, bay: 2.2, w: 1.7, h: 4.9, s: 0.2, bars: 1, pier: C, pierD: 0.3, min: 5 }); } body(k, AULA, C, 15.4); walls(k, gl, AULA, { n: 1, y0: 7, bay: 2.5, w: 1.9, h: 6.6, s: 0.5, bars: 1, pier: C, pierD: 0.4, min: 5 }); k.box(R, 5, 3.1, 0.2, 0, 0, -36.2, 0.06);
  done(g, k, gl, put(sign('MAX-TAUT-AULA', 8, 0.85, { color: '#2b3036', day: 0.05, night: 0.5 }), 0, 5.6, -35.75, PI + 0.06));
}

// ── Klingenberg: a front of dark brick in steps along the street, the house of eleven storeys, one of the two tall chimneys ──
export const POWER = [5795, 3546];
function power(g) {
  const k = new Build(), gl = new Build(), B = '#64483f', S = '#77584d', T = '#b9a48c'; body(k, FRONT, B, 18.6); walls(k, gl, FRONT, { n: 4, sh: 4.3, y0: 0.8, bay: 3.6, w: 2.1, h: 2.5, s: 0.9, bars: 2, frame: '#d8d2c4', pier: S, pierD: 0.5, min: 8 }); k.slab(T, FRONT.map(p => p), 0.4, 18.72); body(k, TOWER, B, 40); walls(k, gl, TOWER, { n: 11, sh: 3.45, y0: 0.9, bay: 2.9, w: 1.7, h: 1.9, s: 0.8, bars: 1, frame: '#d8d2c4', pier: S, pierD: 0.4, min: 7 }); k.slab(T, TOWER.map(p => p), 0.5, 40.1);
  const cx = 177.3, cz = 3; k.lathe('#c9c6bd', [[8.4, 0], [6.6, 40], [5.4, 90], [4.7, 146]], cx, 0, cz, 40); for (const [y, r] of [[118, 5.08], [128, 4.96], [138, 4.84]]) k.lathe('#a8382c', [[r, y], [r - 0.12, y + 5]], cx, 0, cz, 40); for (const y of [60, 100, 144]) k.lathe('#7d7c78', [[y > 90 ? 6 : 7.2, y], [y > 90 ? 6 : 7.2, y + 0.3]], cx, 0, cz, 28); done(g, k, gl);
}

// ── The slab houses: x, z, length, depth, angle, storeys, red or grey, which side the street is on (+1 = local +z) ──
const SLABS = [[7529.5, 2953, 62.5, 11.4, 107, 2, 0, 1], [7571.3, 2914.6, 69.2, 11.1, 5, 3, 1, -1], [7640.6, 2922.3, 45.5, 11.6, 5, 3, 1, -1], [7619.9, 2977.7, 83.1, 11.8, 106, 2, 0, 1], [7558.4, 3015.1, 70, 11.4, 17, 2, 0, -1], [7589.9, 2965.9, 66.1, 11.8, 107, 2, 0, -1], [7552.9, 2983.9, 24.8, 11, 17, 2, 0, 1]];
const slabs = ([, , L, D, , n, grey, s]) => g => {
  const k = new Build(), gl = new Build(), C = grey ? '#8f979c' : '#a0675a', W = '#efece2', sh = 2.85, H = n * sh + 0.7, m = Math.round(L / 7.4), b = L / m; k.box(C, L, H, D, 0, 0, 0).box('#6a5a50', L + 0.06, 0.55, D + 0.06, 0, 0, 0).gable('#9c7564', L + 0.3, 4, D + 0.7, 0, H, 0); for (const e of [-1, 1]) k.gable(C, 0.4, 4.1, D + 0.2, e * (L / 2 - 0.1), H, 0).box(C, 1.3, 5.4, 1, e * (L / 2 - 0.7), H, 0);
  for (let i = 0; i <= m; i++) for (const y of [H * 0.36, H * 0.7]) for (const z of [-1, 1]) k.box('#7d544a', 0.03, 0.03, 0.02, -L / 2 + i * b, y, z * D / 2);
  for (let i = 0; i < m; i++) { const x = -L / 2 + (i + 0.5) * b; k.box(C, 2.5, H + 1.3, 0.5, x, 0, s * (D / 2 + 0.2)).box('#e2ddd0', 1.3, 2.3, 0.1, x, 0.35, s * (D / 2 + 0.46)).box('#4a5a64', 1.02, 2.1, 0.1, x, 0.35, s * (D / 2 + 0.5)).box('#9a958a', 1.6, 0.34, 1.1, x, 0, s * (D / 2 + 0.9)); gl.box(pane, 0.8, 1.7, 0.1, x, H - 2.1, s * (D / 2 + 0.46)); k.box('#9c7564', 2.7, 0.16, 0.8, x, H + 1.3, s * (D / 2 + 0.1)); const win = (u, y, z, w) => { gl.box(pane, w, 1.3, 0.1, x + u, y, z); for (const v of [-0.5, -0.17, 0.17, 0.5]) k.box(W, 0.07, 1.3, 0.15, x + u + v * w, y, z); for (const v of [0, 0.62, 1.24]) k.box(W, w + 0.06, 0.07, 0.15, x + u, y + v, z); }; for (let q = 0; q < n; q++) { const y = 1.35 + q * sh; for (const u of [-2.45, 2.45]) { win(u, y, s * (D / 2 + 0.01), 1.45); win(u, y, -s * (D / 2 + 0.01), 1.45); } k.box(C, 2.6, 0.9, 1, x, y - 0.75, -s * (D / 2 + 0.5)).box(W, 2.7, 0.08, 1.1, x, y + 0.15, -s * (D / 2 + 0.5)); } } done(g, k, gl);
};

/** Survey blocks that go: exactly these. */
export const skip = [[4782.178, 2025.49], [4899.863, 2120.12], [5141.707, 2205.288], [5257.427, 2118.06], [5270.363, 2121.362], [5352.978, 2230.283], [5778.98, 3503.505], [5904.89, 3565.252], [7563.645, 2986.213], [7584.245, 2973.692], [7517.587, 2974.2], [7589.093, 3028.345], [7546.747, 2917.627], [7606.758, 3009.355], [7627.425, 2914.958], [7535.318, 2951.935], [7538.2, 2944.878], [7530.81, 2966.31], [7543.975, 2928.163], [7526.33, 2980.675], [7540.64, 2925.94], [7576.087, 2920.943], [7558.112, 2919.217], [7593.97, 2922.667], [7540.072, 2917.472], [7605.655, 2923.792], [7651.263, 2928.277], [7636.287, 2926.845], [7661.455, 2930.828], [7621.022, 2925.37], [7617.297, 3000.812], [7566.38, 3023.058], [7553.88, 3019.168], [7579.265, 3027.082], [7540.908, 3015.12], [7590.955, 3024.258], [7524.885, 3008.385], [7585.475, 2968.115], [7581, 2982.6], [7590.632, 2951.402], [7588.19, 2945.847], [7577.913, 2994.205], [7592.365, 2935.798], [7563.942, 2989.1], [7543.005, 2978.8]].map(p => [...p, 0]);
export const marks = [
  { n: 'Schrotkugelturm', x: 4783, z: 2029.5, yaw: turn(-6), far: 2200, near: 8, make: shot }, { n: 'Erlöserkirche', x: 4907.3, z: 2107, yaw: 0.087, far: 2400, near: 32, make: church }, { n: 'Max-Taut-Schule', x: SCHOOL[0], z: SCHOOL[1], yaw: 0, far: 1700, near: 120, make: school }, { n: 'Kraftwerk Klingenberg', x: POWER[0], z: POWER[1], yaw: 0, far: 6000, near: 130, make: power },
  ...SLABS.map((q, i) => ({ n: i ? `Splanemann-Siedlung ${i + 1}` : 'Splanemann-Siedlung', x: q[0], z: q[1], yaw: turn(q[4]), far: 1100, near: q[2] / 2, make: slabs(q) })),
  post('Gedenkort Rummelsburg', 5122, 2976.4, PI, ['Gedenkort Rummelsburg', 'Arbeitshaus 1879–1951', 'Haftanstalt 1951–1990'], { bg: '#3a3f42', w: 1.5, h: 1.1 }), post('Tafel Splanemann-Siedlung', 7607, 2947.6, PI, ['Splanemann-Siedlung', '1926–1930', 'Die ersten Häuser aus Platten'], { bg: '#7a4a3e' }),
];
