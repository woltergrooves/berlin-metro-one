// Berlin Life — grunewald/places: what stands in the forest. Jagdschloss Grunewald (1542) with its yard, the column on the Schildhorn (1845), the chimney of the old waterworks by the Teufelssee, the ferry
// jetty to Lindwerder, the posts of the orienteering course. Outlines and heights from the survey, colours and roofs of the lodge as seen on the aerial view of 2025. Estimated: height of the column and of the chimney.
import { Build, M, Skin, brick, plates, post, slabAt, cottage, PI } from '../calm.js';

const WHITE = '#f1efe8', ROOF = '#c05a44', STONE = '#cbb795', COPPER = '#7fae95';
const box = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
/** Local axes: x along the lodge to the north-east, z to the yard. */
export const LODGE = { x: -10103.2, z: 5559.5, yaw: 0.6632 };

function lodge(g) {
  const k = new Skin(), gl = new Skin(), s = new Build(), m = new Build(), o = { bay: 3.1, ww: 1.15, wh: 1.85, sill: 1.6, sh: 3.35, rows: 3, col: WHITE, trim: '#ddd8ca', frame: '#8b8880', bars: [1, 2] };
  const main = box(-12.8, 10.8, -3.2, 5), ne = box(5.2, 13.9, -9.7, -2.2), sw = box(-14.8, -7.1, -9.8, -2.5), hall = box(-3.7, 2.2, 4.9, 9.4);
  k.house(gl, main, 0, 11, o); k.house(gl, ne, 0, 11, { ...o, bay: 3.8 }); k.house(gl, sw, 0, 11, { ...o, bay: 3.8 }); k.house(gl, box(8.2, 11.4, -10.9, -9.7), 0, 10, { col: WHITE, n: 1, ww: 0.7, wh: 1.2, sill: 1.8, sh: 3.35, trim: '#ddd8ca' }).house(gl, box(-12.2, -9, -11, -9.8), 0, 10, { col: WHITE, n: 1, ww: 0.7, wh: 1.2, sill: 1.8, sh: 3.35, trim: '#ddd8ca' });
  for (const [P, y] of [[main, 0.7], [ne, 0.7], [sw, 0.7], [hall, 0.5]]) k.band(P, 0, y, 0.08, '#b9b3a6'); for (const P of [main, ne, sw]) k.band(P, 10.7, 0.3, 0.22, '#e2ddd0');
  k.roof(main, 11, 6.7, { hip: 3.6, over: 0.5, col: ROOF, wall: WHITE }).roof(ne, 11, 6.5, { hip: 4.2, over: 0.45, col: ROOF }).roof(sw, 11, 6.5, { hip: 3.7, over: 0.45, col: ROOF }).roof(box(8.2, 11.4, -10.9, -9.5), 10, 1.1, { hip: 0.9, over: 0.2, col: ROOF }).roof(box(-12.2, -9, -11, -9.6), 10, 1.1, { hip: 0.9, over: 0.2, col: ROOF });
  // The porch in front of the stairs, with the door of 1542 in sandstone
  k.house(gl, hall, 0, 5.4, { ...o, rows: 1, sill: 2, wh: 1.7, sides: (i, L, a, b) => (a[1] > 9 && b[1] > 9 ? null : {}) }).roof(hall, 5.4, 3.9, { hip: 1.9, over: 0.35, col: ROOF });
  s.box('#4a3524', 1.7, 2.7, 0.12, -0.75, 0, 9.42); for (const x of [-1, 1]) s.box(STONE, 0.42, 3.1, 0.34, -0.75 + x * 1.15, 0, 9.5).box(STONE, 0.56, 0.24, 0.44, -0.75 + x * 1.15, 3.1, 9.52); s.box(STONE, 3.1, 0.42, 0.4, -0.75, 3.3, 9.5).box(STONE, 2.2, 1, 0.22, -0.75, 3.72, 9.46).prism(STONE, [[-1.35, 0], [1.35, 0], [0, 0.55]], 0.3, -0.75, 4.72, 9.36).box('#a99c84', 2.6, 0.16, 1, -0.75, 0, 9.9);
  // Stair tower with its green cap
  s.cyl(WHITE, 2.25, 2.25, 15.2, 4.1, 0, 5.9, 8).cyl('#e2ddd0', 2.55, 2.5, 0.35, 4.1, 15.2, 5.9, 8); for (const [y, a] of [[2.6, 0.4], [6, 0], [9.4, -0.4], [12.7, 0]]) s.box('#6f6c66', 0.7, 1.1, 0.16, 4.1 + Math.sin(a) * 2.05, y, 5.9 + Math.cos(a) * 2.05, a);
  m.lathe(COPPER, [[2.5, 0], [2.45, 0.5], [2.05, 1.3], [1.35, 1.9], [0.95, 2.1]], 4.1, 15.55, 5.9, 8).cyl(COPPER, 0.95, 0.95, 0.25, 4.1, 17.6, 5.9, 8).lathe(COPPER, [[1, 0], [0.85, 0.5], [0.4, 0.95], [0.08, 1.7], [0.05, 2.3]], 4.1, 19.1, 5.9, 8).ball('#c9a24a', 0.16, 4.1, 21.5, 5.9, 8); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + 0.39; m.box(COPPER, 0.16, 1.3, 0.16, 4.1 + Math.cos(a) * 0.82, 17.85, 5.9 + Math.sin(a) * 0.82, -a); }
  // Eyebrow dormers and chimneys
  for (const x of [-8.4, 8.2]) { const P = Array.from({ length: 9 }, (_, i) => [-1.4 + i * 0.35, 0.62 * Math.sin(i / 8 * PI)]); s.prism(ROOF, P, 1.7, x, 13.2, 1.5).prism('#3a3f42', P.map(([a, b]) => [a * 0.78, b * 0.78]), 0.05, x, 13.22, 3.2); } for (const [x, z] of [[-9.8, -2.6], [7.4, -3.2], [-2, 0.6]]) s.box('#e6e2d6', 0.95, 2.2, 0.8, x, 16, z).box('#b9b3a6', 1.15, 0.18, 1, x, 18.2, z);
  g.add(k.mesh(M.stone()), gl.mesh(M.glass()), s.mesh(M.stone()), m.mesh(M.stone()));
}
/** The buildings round the yard: long store for hunting gear, stables, the half-timbered house, the gate. */
function yard(g) {
  const ox = LODGE.x, oz = LODGE.z, k = new Skin(ox, oz), gl = new Skin(ox, oz), t = new Build(), low = { ww: 0.95, wh: 1.25, sill: 1.1, rows: 1, bay: 3.3, frame: '#7f8b7b' };
  cottage(k, gl, slabAt(-10076, 5592.1, 62, 10.3, 143), 4.6, 10.6, { ...low, roof: '#b9604a', bay: 5.2 }); cottage(k, gl, slabAt(-10121.7, 5581.6, 18.2, 7.5, 55), 3.2, 7.9, { ...low, roof: ROOF }); cottage(k, gl, slabAt(-10109.6, 5597.6, 13.8, 8.4, 53), 4, 9.7, { ...low, roof: ROOF }); cottage(k, gl, slabAt(-10059.6, 5563, 12, 6, 53), 3.9, 9.8, { ...low, roof: ROOF });
  const H = slabAt(-10080.9, 5545.4, 21, 9.6, 50); cottage(k, gl, H, 3.5, 9, { ...low, roof: '#5c5350', bay: 2.6 }); k.band(H, 3.3, 0.2, 0.09, '#4a3b30'); k.band(H, 1.9, 0.14, 0.05, '#4a3b30');
  for (let i = 0; i < 4; i++) { const a = H[i], b = H[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 1.3), yaw = -Math.atan2(b[1] - a[1], b[0] - a[0]); for (let j = 0; j <= n; j++) { const u = j / n, x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u; t.box('#4a3b30', 0.16, 3.4, 0.16, x - ox, 0, z - oz, yaw); } }
  cottage(k, gl, slabAt(-10065.5, 5551.4, 13.6, 6.2, 139), 3.6, 9, { ...low, roof: ROOF }); g.add(k.mesh(M.stone()), gl.mesh(M.glass()), t.mesh(M.stone()));
}
/** The column: a tree of stone, a shield half way up, a cross on a disc. */
function column(g) {
  const k = new Build(); k.cyl('#b5a78c', 1.5, 1.45, 0.35, 0, -0.1, 0, 8).cyl('#c2b394', 1.05, 1, 0.45, 0, 0.25, 0, 8); let r = 0.46; for (let i = 0; i < 9; i++) { k.cyl(i % 2 ? '#c4b492' : '#b9a987', r, r - 0.018, 0.62, 0, 0.7 + i * 0.62, 0, 8); if (i % 2 === 0 && i) for (const a of [0.7, 2.9, 4.8]) k.bar('#a99a7a', [Math.cos(a + i) * r * 0.8, 0.8 + i * 0.62, Math.sin(a + i) * r * 0.8], [Math.cos(a + i) * (r + 0.2), 1.05 + i * 0.62, Math.sin(a + i) * (r + 0.2)], 0.15); r -= 0.018; }
  k.cyl('#c9b998', 0.5, 0.62, 0.3, 0, 6.28, 0, 8); const d = new Build(); d.cyl('#c9b998', 0.68, 0.68, 0.16, 0, -0.08, 0, 28).cyl('#b3a37f', 0.52, 0.5, 0.05, 0, 0.08, 0, 28).ball('#c9b998', 0.17, 0, 0.12, 0, 12); const shield = d.mesh(M.stone()); shield.rotation.x = PI / 2; shield.position.set(0, 3.9, 0.46);
  k.box('#c9b998', 0.26, 1.7, 0.24, 0, 6.55, 0).box('#c9b998', 1.24, 0.26, 0.24, 0, 7.35, 0); g.add(k.mesh(M.stone()), shield);
}
function chimney(g) { const k = new Build(); k.box('#b0915e', 3, 5, 3, 0, 0, 0).box('#8f4f38', 3.3, 0.4, 3.3, 0, 5, 0).cyl('#b0915e', 1.25, 0.86, 20, 0, 5.4, 0, 8); for (const y of [9.5, 15.5, 21.5]) k.cyl('#8f4f38', 1.2 - (y - 5.4) * 0.018, 1.19 - (y - 5.4) * 0.018, 0.35, 0, y, 0, 8); k.cyl('#a07f50', 1, 1.12, 0.6, 0, 25, 0, 8).cyl('#8f4f38', 1.16, 1.16, 0.25, 0, 25.6, 0, 8); g.add(k.mesh(brick())); }

export const QUAY = [-14591.5, 5421.5], BELL = [-14591, 5425.4], ISLE = [-14724, 5461.4], WAY = [[-14601, 5423.4], [-14640, 5433], [-14682, 5451], [-14706.4, 5459.6]], TABLE = [-14752, 5470.5];
function quay(g) { const k = new Build(); k.box('#6b5a45', 0.14, 2.3, 0.14, 0, 0, 0).box('#6b5a45', 0.7, 0.1, 0.1, 0.25, 2.2, 0).cyl('#b98f3c', 0.16, 0.1, 0.24, 0.5, 1.86, 0, 12).box('#7a6a55', 5, 0.14, 2, -8.5, 0.12, -2.4).box('#7a6a55', 0.16, 1.4, 0.16, -10.8, -0.6, -1.5).box('#7a6a55', 0.16, 1.4, 0.16, -10.8, -0.6, -3.3); g.add(k.mesh(M.stone()), plates([{ t: 'LINDWERDER\nGLOCKE LÄUTEN', w: 1.1, h: 0.42, x: 0, y: 1.5, z: 0.09, yaw: 0, bg: '#23445c', col: '#f3efe2' }])); }
function table(g) { const k = new Build(); for (const [x, z] of [[0, 0], [4.5, 2.4], [-1.2, 4.4]]) { k.box('#7c5f3f', 1.9, 0.07, 0.8, x, 0.72, z); for (const s of [-1, 1]) k.box('#7c5f3f', 1.9, 0.06, 0.28, x, 0.44, z + s * 0.72).box('#5c4832', 0.09, 0.72, 1.6, x + s * 0.7, 0, z); } k.box('#3d5a4a', 2.6, 2.3, 1.8, 7.5, 0, -2.5).box('#e9e2cf', 2, 0.9, 0.06, 7.5, 1.1, -1.58).box('#8a7350', 2.8, 0.08, 0.6, 7.5, 1.02, -1.4); g.add(k.mesh(M.stone()), plates([{ t: 'KAFFEE  KUCHEN  FISCH', w: 2.4, h: 0.3, x: 7.5, y: 2.12, z: -1.56, yaw: 0, bg: '#e8d9a8', col: '#2d3a32' }])); }

/** Orienteering: where the posts stand (all on or beside a path) and what they say about themselves. */
export const START = [-11706, 2763.5], POSTS = [[-11684, 2862, 'where the path forks'], [-11578, 3018, 'at the bend above the sand'], [-11826, 3127, 'on the long straight path'], [-11874, 2929, 'at the south end of the lake'], [-11870, 2698, 'behind the bathing meadow']];
export const SLOPE = [[-11472, 2984], [-11478, 3012], [-11488, 3046], [-11484, 3088]];
function flags(g) { const k = new Build(), P = [], o = POSTS[1]; const S = [...POSTS.map((p, i) => [p[0] + 1.2, p[1], String(31 + i)]), [START[0] + 2, START[1] + 1, 'OL']]; for (const [x, z, t] of S) { const X = x - o[0], Z = z - o[1]; k.box('#6d5a43', 0.1, 1.25, 0.1, X, 0, Z); for (let j = 0; j < 3; j++) { const a = j / 3 * PI * 2; k.box('#f2efe6', 0.34, 0.17, 0.02, X + Math.sin(a) * 0.1, 0.98, Z + Math.cos(a) * 0.1, a).box('#e8641f', 0.34, 0.17, 0.02, X + Math.sin(a) * 0.1, 0.81, Z + Math.cos(a) * 0.1, a); } P.push({ t, w: 0.2, h: 0.13, x: X, y: 1.32, z: Z, yaw: 0, bg: '#f2efe6', col: '#a03a10', res: 260 }); } g.add(k.mesh(M.plain()), plates(P)); }

export const MARKS = [
  { n: 'Jagdschloss Grunewald', ...LODGE, far: 2200, near: 45, make: lodge }, { n: 'Hof am Jagdschloss', x: LODGE.x, z: LODGE.z, yaw: 0, far: 900, near: 2, make: yard },
  { n: 'Schildhorndenkmal', x: -14519, z: 2250.5, yaw: 0.5, far: 700, near: 20, make: column }, { n: 'Ökowerk am Teufelssee', x: -11793, z: 2740, yaw: 0.7, far: 1800, near: 45, make: chimney },
  { n: 'Fähre Lindwerder', x: BELL[0], z: BELL[1], yaw: PI / 2, far: 420, near: 14, make: quay }, { n: 'Lindwerder', x: TABLE[0], z: TABLE[1], yaw: 0.5, far: 500, near: 20, make: table }, { n: 'Orientierungslauf', x: POSTS[1][0], z: POSTS[1][1], yaw: 0, far: 600, near: 3, make: flags },
  post('Tafel am Jagdschloss', -10090.5, 5576, 0.66, ['JAGDSCHLOSS GRUNEWALD', 'Erbaut 1542\nfür Kurfürst Joachim II.']), post('Tafel am Schildhorn', -14513.5, 2246.4, 0.4, ['SCHILDHORN', 'Die Sage vom Fürsten,\nder durch die Havel schwamm']), post('Tafel am Friedhof', -13489, 2657, -0.7, ['FRIEDHOF GRUNEWALD-FORST', 'Bitte leise'], { bg: '#4b4f4a' }), post('Tafel in der Sandgrube', -11476, 2981, 2.9, ['SANDGRUBE IM JAGEN 86', 'Naturschutzgebiet\nRutschen nur auf dem Hang'], { bg: '#8a6a2f' }),
];
// Exactly the survey blocks of the lodge and its yard (tools/district/exact.mjs)
export const SKIP = [[-10098.128, 5563.432], [-10114.613, 5565.325], [-10107.85, 5559.103], [-10052.258, 5572.055], [-10102.187, 5552.225], [-10113.645, 5557.788], [-10115.228, 5587.557], [-10103.3, 5546.84], [-10119.325, 5559.24], [-10122.633, 5586.92], [-10074.332, 5553.525], [-10063.507, 5557.237], [-10100.935, 5604.433], [-10072.38, 5552.835], [-10059.54, 5569.58], [-10060.637, 5560.447], [-10064.072, 5546.025]].map(p => [...p, 0]);
