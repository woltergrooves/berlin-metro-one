// Berlin Life — maerkisches/border: what is left of the border and the walk along it. The listed pieces of wall behind the works of Bergmann-Borsig, four boards to read (Schillerstraße,
// the path at the railway, Quickborner Straße, the road from Lübars to Blankenfelde), the gate of the PankowPark with an old turbine rotor, the platform of the Heidekrautbahn at
// Wilhelmsruher Damm. Only look and read here: no games, no jokes, no money. Every sentence on the boards is known for certain.
import { M, sign, put, picture, many, Build, THREE } from '../kit.js';
import { Skin, PI, TAU } from './lib.js';

/** [x, z, yaw of the front, title, lines, text for the button] · the place to stand is 2 m in front of it */
export const BOARDS = [
  [-3230.5, -7766.6, 0, 'Bergmann-Borsig', ['The works lay in a corner of the border.', 'West Berlin began on two sides of it.', '', 'These pieces of the border wall are', '3.60 metres high. They were left standing', 'and are a listed monument.'], 'The wall behind you runs on between the works and the gardens. On the other side people went on shift every morning.'],
  [-2762, -8407.5, 0.2, 'Dorit Schmiel', ['25 April 1941 – 19 February 1962', '', 'She was shot at the border in Rosenthal', 'when she tried to reach the West', 'together with friends. She was twenty.', '', 'At least 140 people lost their lives', 'at the Berlin Wall.'], '25 April 1941 to 19 February 1962. She was twenty years old.'],
  [-2288, -8994.5, 2.6, 'Quickborner Straße', ['1961 to 1989', '', 'Along this railway ran the border', 'between East and West Berlin.', 'On one side the village of Rosenthal,', 'on the other, from 1963, the building site', 'of the Märkisches Viertel.'], 'The path you are standing on follows the strip. It goes all the way round what was West Berlin, about 160 kilometres.'],
  [-2126, -10924.2, 0.28, 'Checkpoint Qualitz', ['On 16 June 1990 a farmer from Lübars', 'opened the Wall at this spot', 'with his own machine.', '', 'Since then there has been a road again', 'between Lübars and Blankenfelde.'], 'The two villages lie two kilometres apart. For almost 29 years nobody could walk from one to the other.'],
];
export const boardAt = b => [b[0] + Math.sin(b[2]) * 2.2, b[1] + Math.cos(b[2]) * 2.2];
/** The pieces of wall that still stand (OpenStreetMap). */
export const WALLS = [[[-3268.4, -7621.8], [-3272.1, -7614.6]], [[-3267.2, -7628.2], [-3269.6, -7629.9], [-3263, -7679.4], [-3250.6, -7728.2], [-3237.9, -7768.2], [-3224, -7768.2], [-3211.7, -7798]]];
export const GATE = [-3274.6, -7441.2], HALT = { x: -2607.5, z: -8632.4, yaw: 0.914 };

function board(b) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 704; const x = c.getContext('2d'); x.fillStyle = '#2f3432'; x.fillRect(0, 0, 1024, 704); x.fillStyle = '#c98b4a'; x.fillRect(0, 0, 14, 704); x.fillStyle = '#efeadc'; x.font = '700 74px Georgia, serif'; x.fillText(b[3], 60, 112); x.font = '40px Georgia, serif'; b[4].forEach((l, i) => x.fillText(l, 60, 196 + i * 58)); return c;
}
function boards(g, o, L) { const k = new Build(); for (const b of L) { const [x, z] = [b[0] - o[0], b[1] - o[1]], c = Math.cos(b[2]), s = Math.sin(b[2]); k.box('#4c5250', 1.86, 1.32, 0.07, x, 0.95, z, b[2]); for (const u of [-0.8, 0.8]) k.box('#4c5250', 0.08, 2.35, 0.08, x + u * c, 0, z - u * s, b[2]); g.add(put(picture(board(b), 1.78, 1.224, { day: 0.05, night: 0.3 }), x + s * 0.045, 1.61, z + c * 0.045, b[2])); } g.add(k.mesh(M.plain())); }

function wall(g) {
  const o = [BOARDS[0][0], BOARDS[0][1]], L = [], k = new Build(); for (const W of WALLS) for (let i = 0; i + 1 < W.length; i++) { const [a, b] = [W[i], W[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 1.2)), y = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); for (let j = 0; j < n; j++) { const t = (j + 0.5) / n, v = 0.86 + ((j * 7 + i * 3) % 5) * 0.04, h = '#' + new THREE.Color(v * 0.72, v * 0.7, v * 0.65).getHexString(THREE.LinearSRGBColorSpace); L.push([a[0] + (b[0] - a[0]) * t - o[0], 0, a[1] + (b[1] - a[1]) * t - o[1], y, l / n / 1.2, 1, 1, h]); } k.bar('#8f8c84', [a[0] - o[0], 3.5, a[1] - o[1]], [b[0] - o[0], 3.5, b[1] - o[1]], 0.36, 0.36); }
  const q = new THREE.BoxGeometry(1.185, 3.45, 0.15).translate(0, 1.725, 0); g.add(many(q, new THREE.MeshStandardMaterial({ name: 'Wall', roughness: 0.95, userData: { outdoor: true } }), L), k.mesh(M.stone())); boards(g, o, [BOARDS[0]]);
}

function gate(g) {
  const o = GATE, k = new Skin(...o), gl = new Skin(...o), BR = '#8d4a3a', Y = 1.29, c = Math.cos(Y), s = Math.sin(Y), at = (u, v) => [-5.6 + u * c + v * s, -0.9 - u * s + v * c], B = (col, w, h, d, u, y, v) => { const [x, z] = at(u, v); k.box(col, w, h, d, x, y, z, Y); };
  // the southern gatehouse of clinker with its hipped roof (the other one is the survey’s: it hangs together with the hall)
  for (const [u, v, w, d] of [[7.4, -1.6, 6.5, 4.9]]) { B(BR, w, 3.6, d, u, 0, v); B('#7a3d2f', w + 0.12, 0.2, d + 0.12, u, 0.5, v); B('#7a3d2f', w + 0.12, 0.2, d + 0.12, u, 2.6, v); B('#c0b8a6', w + 0.7, 0.16, d + 0.7, u, 3.6, v); const [rx, rz] = at(u, v), r = new THREE.ConeGeometry(0.72, 2.5, 4, 1).rotateY(PI / 4).scale(w + 0.6, 1, d + 0.6); k.add(r, '#6b4a40', rx, 5, rz, Y); for (const [a, b, sx, sz] of [[u - w * 0.22, v + d / 2, 1.3, 0.06], [u + w * 0.22, v + d / 2, 1.3, 0.06], [u - Math.sign(u) * w / 2, v, 0.06, 1.8]]) { const [gx, gz] = at(a, b); gl.box('#33434b', sx, 1.3, sz, gx, 1.1, gz, Y); B('#e4dfd0', sx + 0.16, 0.1, sz + 0.12, a, 1, b); B('#e4dfd0', sx + 0.16, 0.1, sz + 0.12, a, 2.4, b); } }
  // two piers of clinker, a beam of steel, the wings of the gate standing open
  for (const u of [-3.4, 3.4]) { B(BR, 0.9, 5, 0.9, u, 0, 0); for (let i = 0; i < 6; i++) B('#7a3d2f', 0.98, 0.1, 0.98, u, 0.5 + i * 0.8, 0); B('#c0b8a6', 1.1, 0.18, 1.1, u, 5, 0); } B('#3f4748', 6, 0.16, 0.2, 0, 4.7, 0); B('#3f4748', 6, 0.1, 0.16, 0, 3.75, 0); for (const u of [-2.6, 2.6]) { for (let i = 0; i < 9; i++) B('#3f4748', 0.04, 2.3, 0.04, u, 0.15, -0.35 - i * 0.28); B('#3f4748', 0.06, 0.07, 2.6, u, 0.25, -1.5); B('#3f4748', 0.06, 0.07, 2.6, u, 2.3, -1.5); }
  // the rotor of a steam turbine on two blocks: a shaft, twelve wheels of blades that grow from one end to the other
  const R = at(-9.5, 6.6), t = new Build().at(R[0], 0, R[1], Y); for (const u of [-3.1, 3.1]) t.box('#8f8c84', 0.7, 0.9, 1.3, u, 0, 0); t.add(new THREE.CylinderGeometry(0.2, 0.2, 7, 18).rotateZ(PI / 2), '#7f8688', 0, 1.35, 0); for (let i = 0; i < 12; i++) { const r = 0.42 + i * 0.058, u = -2.35 + i * 0.42; t.add(new THREE.CylinderGeometry(r * 0.72, r * 0.72, 0.16, 26).rotateZ(PI / 2), '#8b9193', u, 1.35, 0); for (let j = 0; j < 22; j++) { const a = j / 22 * TAU; t.bar('#a3a9aa', [u - 0.03, 1.35 + Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7], [u + 0.03, 1.35 + Math.cos(a) * r, Math.sin(a) * r], 0.05, 0.02); } }
  const p = at(0, 0.12), q = at(0, 0.12); g.add(k.mesh(M.stone()), gl.mesh(M.glass(), false), t.mesh(M.metal()), put(sign('PANKOWPARK', 5.4, 0.86, { color: '#f3ecd8', bg: '#3f4748' }), p[0], 4.27, p[1], Y), put(sign('vormals Bergmann-Borsig', 5.4, 0.3, { color: '#d8d0bc', bg: '#3f4748' }), q[0], 3.58, q[1], Y));
}

function halt(g) {
  const o = [HALT.x, HALT.z], k = new Build().at(0, 0, 0, HALT.yaw), T = (m, u, y, v, r = 0) => { const c = Math.cos(HALT.yaw), s = Math.sin(HALT.yaw); return put(m, u * c + v * s, y, -u * s + v * c, HALT.yaw + r); };
  k.box('#a39f94', 34, 0.36, 3, 0, 0, 0).box('#d9d4c4', 34, 0.03, 0.35, 0, 0.36, 1.2); for (let i = 0; i < 17; i++) k.box('#8d897f', 0.04, 0.02, 3, -16 + i * 2, 0.36, 0); for (const u of [-9, 9]) { k.box('#3d4a44', 0.12, 4.6, 0.12, u, 0.3, -1).box('#3d4a44', 0.08, 0.08, 1.1, u, 4.7, -0.5).cyl('#3d4a44', 0.3, 0.08, 0.2, u, 4.45, 0, 12); } for (const u of [-1.5, 1.5]) k.box('#3d4a44', 0.1, 2.9, 0.1, u, 0.3, -1.1); k.box('#7d5e40', 2, 0.06, 0.45, 5, 0.8, -0.9).box('#7d5e40', 2, 0.4, 0.05, 5, 0.95, -1.14).box('#3d4a44', 1.7, 0.45, 0.08, 5, 0.36, -0.9); for (const u of [-4.6, -3.4]) k.box('#3d4a44', 0.07, 1.9, 0.07, u, 0.36, -1); k.at();
  const c = document.createElement('canvas'); c.width = 640; c.height = 420; const x = c.getContext('2d'); x.fillStyle = '#efe6cc'; x.fillRect(0, 0, 640, 420); x.fillStyle = '#3a3227'; x.font = '700 50px Georgia, serif'; x.fillText('Heidekrautbahn', 34, 72); x.font = '30px Georgia, serif'; ['Eröffnet 1901.', 'Nach dem August 1961 fuhr von hier', 'niemand mehr ab: Die Gleise lagen', 'im Grenzstreifen.', '', 'Heute: Museumszüge, an wenigen Tagen.'].forEach((l, i) => x.fillText(l, 34, 134 + i * 46));
  g.add(k.mesh(M.stone()), T(sign('Berlin-Wilhelmsruher Damm', 3.1, 0.52, { color: '#1f2523', bg: '#e9e4d3' }), 0, 2.8, -1.04), T(picture(c, 1.12, 0.74, { day: 0.05, night: 0.25 }), -4, 1.75, -0.95)); void o;
}
const single = b => g => boards(g, [b[0], b[1]], [b]);
export const BORDER_MARKS = [{ n: 'Grenzmauer Wilhelmsruh', x: BOARDS[0][0], z: BOARDS[0][1], yaw: 0, far: 700, near: 40, make: wall }, { n: 'Mauerweg Rosenthal', x: BOARDS[1][0], z: BOARDS[1][1], yaw: 0, far: 350, near: 14, make: single(BOARDS[1]) }, { n: 'Mauerweg Quickborner Straße', x: BOARDS[2][0], z: BOARDS[2][1], yaw: 0, far: 350, near: 14, make: single(BOARDS[2]) }, { n: 'Checkpoint Qualitz', x: BOARDS[3][0], z: BOARDS[3][1], yaw: 0, far: 350, near: 20, make: single(BOARDS[3]) }, { n: 'PankowPark', x: GATE[0], z: GATE[1], yaw: 0, far: 900, near: 32, make: gate }, { n: 'Haltepunkt Wilhelmsruher Damm', x: HALT.x, z: HALT.z, yaw: 0, far: 700, near: 24, make: halt }];
export const BORDER_SKIP = [[-3281.9, -7451.7, 2.1, 0]];
