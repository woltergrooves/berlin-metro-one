// Berlin Life — hakenfelde/faehre: the car ferry over the Havel between the Aalemannufer in Hakenfelde and Tegelort. Two landings with slip, piles, bell and boards, the boat with its two ramps, what drives
// on it, and its timetable. The boat never turns round: it has a bow at both ends. s = metres along the crossing (0 = Aalemannufer, D = Tegelort), u = metres across it (north is plus).
// Everybody sees the same boat at the same moment (clock of the world); only who rings the bell or stands on the deck gets a boat of their own time.
import { Skin, rigid, plates, bench, rnd, clamp, mix, smooth, PI, THREE, M } from './lib.js';
import { sign } from '../kit.js';
import { Walker } from '../../people/Crowd.js';

export const A = [-12363.7, -6260.4], T = [-12219.5, -6286.9], D = Math.hypot(T[0] - A[0], T[1] - A[1]), DX = (T[0] - A[0]) / D, DZ = (T[1] - A[1]) / D, YAW = Math.atan2(DX, DZ), HB = 13.4, DECK = 0.78;
export const at = (s, u = 0) => [A[0] + DX * s + DZ * u, A[1] + DZ * s - DX * u], local = (x, z) => [(x - A[0]) * DX + (z - A[1]) * DZ, (x - A[0]) * DZ - (z - A[1]) * DX];
/** Where you ring and where you go on board, per side. */
export const BELL = [at(-5.2, 6.4), at(D + 5.2, 6.2)], SLIP = [at(-2.6), at(D + 2.6)], NAME = ['Aalemannufer', 'Tegelort'];
/** First and last boat: weekdays earlier than at the weekend. */
export const hours = wd => (wd < 5 ? [6, 20] : [8, 19]);

const CONC = '#a5a39a', DARK = '#3c3f40', WOOD = '#6d5640', BLUE = '#22466b', WHITE = '#e9e7df', GREY = '#7c8182', YEL = '#e2b52c';
/** One landing. side 0 = Aalemannufer (inland is −z of the group), 1 = Tegelort (inland is +z). */
function landing(g, side) {
  const k = new Skin(), w = new Skin(), q = side ? 1 : -1, slope = (z0, y0, z1, y1, hw, col) => { const P = [[-hw, z0, y0], [hw, z0, y0], [hw, z1, y1], [-hw, z1, y1]].map(([x, z, y]) => [x, y, z * q]); const f = q > 0 ? P : [...P].reverse(); k.quad(f[3], f[2], f[1], f[0], col).quad(f[0], f[1], f[2], f[3], col); };
  slope(-5, -0.35, 1.2, 0.06, 4.1, '#8f8d85'); slope(1.2, 0.06, 6.4, 0.07, 4.1, CONC); for (let i = 0; i < 9; i++) k.box('#77756d', 7.6, 0.035, 0.1, 0, 0.02 - i * 0.036, q * (0.6 - i * 0.62)); for (const e of [-1, 1]) { k.box(CONC, 0.35, 0.5, 11, e * 4.25, -0.32, q * 0.8).box(YEL, 0.36, 0.07, 6, e * 4.25, 0.18, q * 3.2); }
  // dolphins: three piles with their heads together, left and right of the way in; mooring rope
  for (const e of [-1, 1]) for (const d of [-6.5, -13]) { for (const [a, b] of [[0, 0.42], [-0.4, -0.25], [0.4, -0.25]]) w.bar(WOOD, [e * 5.4 + a * 1.5, -0.7, q * d + b * 1.5], [e * 5.4 + a * 0.4, 2.7, q * d + b * 0.4], 0.32); w.cyl('#2d2f2f', 0.5, 0.5, 0.16, e * 5.4, 2, q * d, 10).cyl(WHITE, 0.2, 0.12, 0.35, e * 5.4, 2.7, q * d, 8); }
  // the bell under its little roof
  const bx = side ? 6.2 : 6.4, bz = q * 5.2; k.box(WOOD, 0.16, 2.5, 0.16, bx, 0, bz).box(WOOD, 0.12, 0.12, 0.9, bx, 2.3, bz - q * 0.3).gable('#5c3a2e', 0.9, 0.3, 1.3, bx, 2.5, bz - q * 0.25); k.lathe('#b5913f', [[0.001, 0.32], [0.07, 0.31], [0.1, 0.22], [0.13, 0.08], [0.19, 0], [0.17, 0]], bx, 1.94, bz - q * 0.5, 14).bar('#d8cfb8', [bx, 1.98, bz - q * 0.5], [bx, 1.15, bz - q * 0.5], 0.028).ball('#d8cfb8', 0.05, bx, 1.12, bz - q * 0.5, 6);
  // post with the blue sign, post with the light, barrier pole that stands open
  for (const x of [-5.6, -4.9]) k.cyl(GREY, 0.045, 0.045, 3, x - 0.4, 0, q * 7.2, 8); k.cyl(GREY, 0.05, 0.05, 2.7, -5.1, 0, q * 4, 8).box(DARK, 0.3, 0.75, 0.22, -5.1, 2.3, q * 4).box('#c8c4b8', 0.3, 1, 0.3, 5, 0, q * 4.4); for (let i = 0; i < 6; i++) k.bar(i % 2 ? '#e9e7df' : '#b8372c', [5, 0.9 + i * 0.62, q * 4.4], [5, 0.9 + (i + 1) * 0.62, q * 4.4], 0.09);
  // ring, bench
  k.box(WOOD, 0.1, 1.6, 0.1, -6.6, 0, q * 5).add(new THREE.TorusGeometry(0.3, 0.075, 7, 18), '#d6512f', -6.6, 1.35, q * 5 - q * 0.1); bench(k, 8, q * 7.4, side ? PI : 0); if (!side) { bench(k, -8.5, q * 5.5, 0.1); }
  const glow = new Skin(); glow.box('#51d06a', 0.17, 0.17, 0.05, -5.1, 2.42, q * 4 + q * 0.13).box('#3a1512', 0.17, 0.17, 0.05, -5.1, 2.76, q * 4 + q * 0.13);
  g.add(k.mesh(M.stone()), w.mesh(M.plain()), glow.mesh(M.glow(), false)); const Y = side ? 0 : PI, P = [{ t: side ? 'Autofähre\nTegelort – Hakenfelde' : 'Autofähre\nHakenfelde – Tegelort', w: 1.7, h: 0.8, x: -5.65, y: 2.55, z: q * 7.27, yaw: Y, bg: BLUE, col: '#ffffff' }, { t: 'Fähre\nBitte läuten', w: 0.62, h: 0.34, x: bx, y: 1.5, z: bz + q * 0.1, yaw: Y, bg: '#efe9d8', col: '#1c1a16', res: 260 }, { t: 'Mo–Fr 6–20 Uhr · Sa, So 8–19 Uhr\nFußgänger · Fahrräder · Pkw bis 3,5 t\nAuf Zeichen des Fährmanns warten', w: 1.3, h: 0.55, x: -5.65, y: 1.75, z: q * 7.27, yaw: Y, bg: '#efe9d8', col: '#1c1a16', res: 220, font: 600 }];
  g.add(plates(P, { night: 0.35 }));
}
export const LANDINGS = [
  { n: 'Fähre Aalemannufer', x: A[0], z: A[1], yaw: YAW, far: 900, near: 30, make: g => landing(g, 0) },
  { n: 'Fähre Tegelort', x: T[0], z: T[1], yaw: YAW, far: 900, near: 30, make: g => landing(g, 1) },
];

// ── The boat, long side along z ──
function hull() {
  const g = new THREE.Group(), k = new Skin(), w = new Skin(), H = [[-3.7, -10.5], [3.7, -10.5], [3.9, -9], [3.9, 9], [3.7, 10.5], [-3.7, 10.5], [-3.9, 9], [-3.9, -9]]; k.slab(BLUE, H.map(([x, z]) => [x * 0.97, z * 0.985]), 0.75, -0.45).slab('#b23a2c', H.map(([x, z]) => [x * 0.975, z * 0.99]), 0.13, -0.02).slab('#6b7173', H, 0.28, 0.5); k.box('#595f61', 7.1, 0.012, 20.6, 0, 0.78, 0); for (const x of [-2.75, 0, 2.75]) k.box(YEL, 0.09, 0.008, 19.4, x, 0.79, 0); for (let i = 0; i < 26; i++) k.box('#4c5254', 5.2, 0.01, 0.05, 0, 0.79, -9.8 + i * 0.784);
  for (const e of [-1, 1]) { k.box(WHITE, 0.12, 0.78, 18.6, e * 3.84, 0.78, 0).box(BLUE, 0.14, 0.12, 18.6, e * 3.84, 1.32, 0).bar(WHITE, [e * 3.84, 1.86, -9.3], [e * 3.84, 1.86, 9.3], 0.07); for (let i = 0; i < 9; i++) k.box(WHITE, 0.06, 0.32, 0.06, e * 3.84, 1.54, -9.3 + i * 2.325); for (const z of [-9.6, 9.6]) k.box(DARK, 0.34, 2.5, 0.34, e * 3.72, 0.6, z).box(YEL, 0.36, 0.3, 0.36, e * 3.72, 2.7, z); for (let i = 0; i < 5; i++) k.add(new THREE.TorusGeometry(0.34, 0.12, 6, 12).rotateY(PI / 2), '#17191a', e * 3.98, 0.35, -7.6 + i * 3.8); }
  // wheelhouse on its balcony, south side
  k.box(GREY, 1.75, 0.18, 3.4, -4.7, 0.62, 0).box(WHITE, 1.6, 1.05, 3.1, -4.65, 0.8, 0).box(WHITE, 1.8, 0.14, 3.5, -4.65, 3.05, 0).box(BLUE, 1.62, 0.16, 3.12, -4.65, 1.62, 0); for (const x of [-5.42, -3.88]) for (const z of [-1.5, 0, 1.5]) k.box(WHITE, 0.09, 1.25, 0.09, x, 1.82, z); w.box('#2a3a42', 1.5, 1.22, 2.98, -4.65, 1.83, 0); k.cyl(GREY, 0.05, 0.035, 2, -4.65, 3.15, -0.9, 6).box(GREY, 1.1, 0.07, 0.07, -4.65, 4.5, -0.9).box('#cfd3d2', 0.9, 0.12, 0.2, -4.65, 3.6, 0.6).cyl(GREY, 0.04, 0.04, 0.42, -4.65, 3.18, 0.6, 6).bar(WHITE, [-3.86, 0.8, 1.3], [-3.86, 2.9, 1.3], 0.05);
  // bench for passengers along the north rail with a small roof, lifebelts, box
  for (const z of [-1.9, 0, 1.9]) k.box(DARK, 0.06, 1.75, 0.06, 3.66, 0.78, z); k.box('#c9d2d1', 1.05, 0.06, 4.4, 3.3, 2.75, 0).box(WOOD, 0.42, 0.06, 4, 3.5, 1.2, 0).box('#c26a2c', 0.6, 0.55, 1.1, 3.4, 0.78, -5.4).add(new THREE.TorusGeometry(0.3, 0.075, 7, 18).rotateY(PI / 2), '#d6512f', 3.72, 1.5, 4.6).add(new THREE.TorusGeometry(0.3, 0.075, 7, 18).rotateY(PI / 2), '#d6512f', -3.72, 1.5, -4.6);
  const l = new Skin(); l.box('#ffe6b0', 0.24, 0.16, 0.24, -4.65, 5.05, -0.9).box('#fff2d2', 0.5, 0.05, 0.16, 3.3, 2.7, 0); for (const z of [-9.6, 9.6]) l.box('#fff2d2', 0.2, 0.1, 0.2, 3.72, 3, z).box('#fff2d2', 0.2, 0.1, 0.2, -3.72, 3, z); g.add(k.mesh(rigid('plain')), w.mesh(rigid('glass')), l.mesh(rigid('glow'), false));
  for (const e of [-1, 1]) { const s = sign('Hol über', 3.4, 0.62, { color: '#ffffff', font: 'italic 700 {s}px Georgia, serif', night: 0.4 }); s.material = s.material.clone(); s.position.set(e * 3.93, 1.05, e * 5.2); s.rotation.y = e * PI / 2; s.material = lifted(s.material); g.add(s); }
  // the two ramps, hinged at the deck
  g.ramp = [-1, 1].map(e => { const r = new Skin(); r.box('#6b7173', 6.6, 0.12, 4.6, 0, -0.06, 2.3).box(YEL, 6.6, 0.02, 0.22, 0, 0.06, 4.4); for (let i = 0; i < 7; i++) r.box('#4c5254', 6.2, 0.03, 0.08, 0, 0.06, 0.5 + i * 0.58); for (const x of [-3.2, 3.2]) r.box(WHITE, 0.09, 0.32, 4.2, x, 0.05, 2.2); const m = r.mesh(rigid('plain')), h = new THREE.Group(); h.add(m); h.position.set(0, 0.72, e * 10.5); h.rotation.y = e < 0 ? PI : 0; m.rotation.order = 'YXZ'; g.add(h); return m; }); return g;
}
/** The lettering has to move with the boat as a whole as well. */
function lifted(m) { m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', 'vec2 cityA = ( modelMatrix * vec4( 0., 0., 0., 1. ) ).xz;\n' + THREE.ShaderChunk.project_vertex.replace('( modelMatrix * mvPosition ).xz', 'cityA')); }; m.customProgramCacheKey = () => 'hk-sign'; return m; }

// ── What drives on it, nose to +z: [length, weight, what the ferryman calls it] ──
export const KIND = { small: [3.7, 1, 'a small red one'], estate: [4.6, 1.6, 'an estate car'], van: [5.4, 2.6, 'the baker’s van'], pickup: [5.6, 3, 'a roofer with everything he owns'], moto: [2.2, 0.3, 'a motorbike'], taxi: [4.6, 1.7, 'a taxi, lost'], boat: [8.6, 2.4, 'a car with a boat behind it'], tractor: [3.9, 3.4, 'the tractor of the riding stable'], camper: [5.8, 3.1, 'a camper'] };
const PAINT = { small: '#a8352b', estate: '#46606e', van: '#e8e2cf', pickup: '#3d5b45', moto: '#24272a', taxi: '#e6d9a8', boat: '#8c9196', tractor: '#3f6b36', camper: '#eeeae0' };
function wheels(k, L, r = 0.33, w = 0.86) { for (const x of [-w, w]) for (const z of L) k.add(new THREE.CylinderGeometry(r, r, 0.22, 14).rotateZ(PI / 2), '#1b1c1e', x, r, z).add(new THREE.CylinderGeometry(r * 0.55, r * 0.55, 0.24, 10).rotateZ(PI / 2), '#9a9ea0', x, r, z); }
function car(kind) {
  const k = new Skin(), w = new Skin(), c = PAINT[kind], L = KIND[kind][0], P = (kit, col, pts, W, y = 0) => kit.prism(col, pts.map(([z, h]) => [-z, h]).reverse(), W, -W / 2, y, 0, PI / 2), ends = (f, r, y = 0.7) => { k.box('#f4efdc', 0.32, 0.14, 0.05, -0.62, y, f).box('#f4efdc', 0.32, 0.14, 0.05, 0.62, y, f).box('#9c2620', 0.24, 0.16, 0.05, -0.66, y, r).box('#9c2620', 0.24, 0.16, 0.05, 0.66, y, r).box('#e9e7df', 0.5, 0.12, 0.05, 0, y - 0.25, f + 0.01).box('#e9e7df', 0.5, 0.12, 0.05, 0, y - 0.25, r - 0.01); };
  const saloon = (l, z0 = 0) => { const a = l / 2; P(k, c, [[z0 - a, 0.32], [z0 - a, 0.98], [z0 + a * 0.42, 1], [z0 + a * 0.97, 0.82], [z0 + a, 0.32]], 1.76); P(w, '#1f2a30', [[z0 - a * 0.94, 0.98], [z0 - a * 0.78, 1.46], [z0 + a * 0.05, 1.47], [z0 + a * 0.44, 0.99]], 1.56); k.box(c, 1.5, 0.05, a * 0.86, 0, 1.46, z0 - a * 0.37); wheels(k, [z0 - a * 0.62, z0 + a * 0.62]); };
  if (kind === 'moto') { k.box(c, 0.3, 0.32, 1.1, 0, 0.55, 0).box('#6b2f24', 0.28, 0.12, 0.7, 0, 0.84, -0.3).bar('#8d9294', [0, 0.35, 0.8], [0, 1.05, 0.5], 0.08).bar('#8d9294', [-0.36, 1.05, 0.46], [0.36, 1.05, 0.46], 0.05).ball('#f4efdc', 0.1, 0, 0.9, 0.66, 8); for (const z of [-0.72, 0.78]) k.add(new THREE.TorusGeometry(0.29, 0.08, 7, 16).rotateY(PI / 2), '#1b1c1e', 0, 0.36, z); k.box('#33424f', 0.44, 0.6, 0.3, 0, 0.92, -0.25).bar('#33424f', [-0.2, 1.4, -0.2], [-0.32, 1.08, 0.4], 0.12).bar('#33424f', [0.2, 1.4, -0.2], [0.32, 1.08, 0.4], 0.12).ball('#e2b52c', 0.15, 0, 1.66, -0.2, 10); }
  else if (kind === 'van' || kind === 'camper') { P(k, c, [[-L / 2, 0.4], [-L / 2, 2.35], [L / 2 - 1.5, 2.4], [L / 2 - 0.75, 1.35], [L / 2, 1.1], [L / 2, 0.4]], 1.94); P(w, '#1f2a30', [[L / 2 - 1.42, 1.38], [L / 2 - 1.36, 2.2], [L / 2 - 0.86, 1.4]], 1.98); w.quad([-0.82, 1.42, L / 2 - 0.78], [0.82, 1.42, L / 2 - 0.78], [0.82, 2.24, L / 2 - 1.36], [-0.82, 2.24, L / 2 - 1.36], '#1f2a30'); wheels(k, [-L * 0.3, L * 0.32], 0.35, 0.9); ends(L / 2 + 0.01, -L / 2 - 0.01, 0.8); if (kind === 'camper') { k.box('#c26a2c', 1.97, 0.16, L * 0.6, 0, 1.15, -L * 0.17); w.box('#1f2a30', 1.99, 0.5, 0.9, 0, 1.5, -1.3); } else k.box('#a4682f', 1.97, 0.34, 1.9, 0, 1.5, -1).box('#e8d9a8', 1.98, 0.1, 1.6, 0, 1.62, -1); }
  else if (kind === 'pickup') { k.box(c, 1.86, 0.75, 1.9, 0, 0.42, 1.8).box(c, 1.86, 0.35, 3.5, 0, 0.55, -1).box(c, 1.7, 0.08, 1.2, 0, 1.92, 1.35); w.box('#1f2a30', 1.72, 0.78, 1.3, 0, 1.15, 1.35); for (const e of [-1, 1]) k.box(c, 0.08, 0.42, 3.5, e * 0.9, 0.9, -1).bar('#b9bdbb', [e * 0.4, 2.02, -2.7], [e * 0.4, 2.02, 2.1], 0.06); for (let i = 0; i < 12; i++) k.box('#b9bdbb', 0.8, 0.04, 0.05, 0, 2.02, -2.5 + i * 0.4); for (const z of [-2.6, 0.6]) k.box('#b9bdbb', 0.06, 1.15, 0.06, -0.4, 0.9, z).box('#b9bdbb', 0.06, 1.15, 0.06, 0.4, 0.9, z); k.box('#9c4a34', 1.5, 0.42, 1.2, 0, 0.9, -0.4).box('#8d8a80', 1.2, 0.3, 0.9, 0.1, 0.9, -1.9); wheels(k, [-1.7, 1.75], 0.36, 0.88); ends(2.76, -2.76, 0.72); }
  else if (kind === 'tractor') { k.box(c, 0.8, 0.7, 1.9, 0, 0.75, 0.85).box('#c9b23a', 0.82, 0.08, 1.9, 0, 1.2, 0.85).box(c, 1.4, 0.5, 1.4, 0, 0.6, -0.7).box(c, 1.35, 0.08, 1.4, 0, 2.55, -0.6).cyl('#2a2c2d', 0.05, 0.05, 1, 0.3, 1.45, 1.3, 7); w.box('#1f2a30', 1.25, 1.3, 1.25, 0, 1.2, -0.6); wheels(k, [-0.9], 0.75, 0.85); wheels(k, [1.35], 0.42, 0.72); }
  else if (kind === 'boat') { saloon(4.4, 2.1); ends(4.31, -0.11, 0.7); k.box('#5a5f60', 0.1, 0.1, 4, 0, 0.45, -2.1); wheels(k, [-2.7], 0.3, 0.85); k.box('#5a5f60', 1.5, 0.08, 0.1, 0, 0.45, -2.7); P(k, '#e9e7df', [[-4.3, 0.75], [-4.3, 1.5], [-0.3, 1.62], [-0.9, 0.85], [-1.5, 0.6]], 1.5); k.box('#7d4a2a', 1.3, 0.05, 3, 0, 1.55, -2.6).bar('#b9bdbb', [0, 1.75, -4.4], [0, 1.95, 1.8], 0.08).box('#22466b', 1.52, 0.12, 3.7, 0, 1.25, -2.4); }
  else { saloon(L); ends(L / 2 + 0.01, -L / 2 - 0.01, 0.68); if (kind === 'taxi') k.box('#e2b52c', 0.4, 0.14, 0.16, 0, 1.5, -0.6); }
  const g = new THREE.Group(); g.add(k.mesh(rigid('plain')), w.mesh(rigid('glass'), false)); g.visible = false; return g;
}
/** Places on deck, front ones first: list of [kind, lane −1 | 1] → adds the slot (metres in front of the middle of the boat). Too long → null. */
export function stow(L) { const f = { '-1': 9.6, 1: 9.6 }; return L.map(([kind, lane]) => { const l = KIND[kind][0], w = f[lane] - l / 2; if (w - l / 2 < -10.1) return { kind, lane, slot: null }; f[lane] = w - l / 2 - 0.55; return { kind, lane, slot: w }; }); }
export const listOf = C => C.reduce((s, c) => s + (c.slot === null ? 0 : c.lane * KIND[c.kind][1]), 0);
const KN = ['small', 'estate', 'taxi', 'moto', 'van', 'pickup', 'camper', 'boat'];
/** Who goes over on trip n, the same for everybody: full in the morning and towards evening. */
export function load(n, hour) { const busy = hour < 9 || hour > 15.5 && hour < 18.5 ? 4 : 2.2, m = Math.floor(rnd(n, 11) * busy + 0.6), L = []; for (let i = 0; i < m; i++) L.push([KN[Math.floor(rnd(n, i, 3) ** 1.3 * KN.length)], i % 2 ? -1 : 1]); return stow(L).filter(c => c.slot !== null); }

// ── The timetable of one leg, seconds: on 0–12 · ramp up –15 · over –47 · ramp down –50 · off –60 · wait –90 ──
export const LEG = { on: 12, up: 15, over: 47, down: 50, off: 60, all: 90 }, SPAN = D - 2 * HB;
/** Way of the boat's middle from the quay it leaves, 0…1. */
export const sail = k => { k = clamp(k); return k < 0.18 ? k * k / 0.36 / 0.82 : k > 0.82 ? 1 - (1 - k) ** 2 / 0.36 / 0.82 : (k - 0.09) / 0.82; };
export class Ferry {
  constructor(root) { this.root = root; this.off = 0; this.rush = null; this.own = null; this.hold = null; this.cars = {}; this.used = {}; this.list = 0; this.say = 0; this.g = hull(); root.add(this.g); this.man = new Walker(this.g, { x: -3.55, y: DECK, z: 0.6, yaw: PI / 2, kind: 'm_old', seed: 8801 }); this.P = { dir: 1, q: HB, a: 0, b: 1, cars: [] }; this.running = true; }
  clock() { const t = ((Date.now() / 1000 + this.off) % 1e6 + 1e6) % 1e6, n = Math.floor(t / LEG.all); return { n, u: t - n * LEG.all, dir: n % 2 ? -1 : 1 }; }
  /** Which quay the boat lies at with its ramp down, or −1. */
  quay() { if (this.own) return -1; if (!this.running) return 0; const { u, dir } = this.clock(); return u >= LEG.down ? (dir > 0 ? 1 : 0) : u < LEG.on - 4 ? (dir > 0 ? 0 : 1) : -1; }
  /** To the next leg (the one that starts here), at second u of it. */
  skip(u = 0) { const c = this.clock(); this.off += LEG.all - c.u + u; }
  /** Seconds till the boat is at that quay when it hurries. */
  call(side) { this.rush = side; }
  step(dt, hour) {
    if (this.own) { this.P = this.own; return; } const c = this.clock(); if (this.rush !== null) { if (this.quay() === this.rush) this.rush = null; else if (c.u >= LEG.off) this.skip(LEG.on - 1); else this.off += dt * 3.4; } if (!this.running) { this.P = { dir: 1, q: HB, a: 0, b: 1, cars: [] }; return; } const C = load(c.n, hour), u = c.u, P = this.P = { dir: c.dir, n: c.n, u, q: HB + SPAN * sail((u - LEG.up) / (LEG.over - LEG.up)), a: smooth((u - LEG.on) / 3), b: 1 - smooth((u - LEG.over) / 3), cars: [] };
    P.list = u > LEG.on && u < LEG.down + 2 ? listOf(C) : 0; if (this.hold !== null) P.b = this.hold; for (const [i, k] of C.entries()) P.cars.push({ ...k, q: this.where(k, i, u, P.q) });
  }
  /** Place of a car along the way, seen from the quay where the trip begins; null = gone. */
  where(c, i, u, q) { if (u < LEG.on) { const k = (u - 0.6 - i * 1.7) / 4.6; return k < 0 ? null : mix(-32, q + c.slot, 1 - (1 - clamp(k)) ** 2); } if (u > LEG.down) { const k = (u - LEG.down - 0.5 - i * 1.4) / 4.4; return k > 1 ? null : mix(q + c.slot, D + 32, clamp(k) ** 1.7); } return q + c.slot; }
  /** Height of the way at q: road, ramp, deck. */
  static high(q, m) { const d = Math.abs(q - m); return d < 10.5 ? DECK : d < 15.1 ? mix(DECK, 0.1, (d - 10.5) / 4.6) : 0.07; }
  /** Boat, ramps and cars at their places. P: { dir, q, a, b (ramp behind and in front, 0 down … 1 up), cars: [{ kind, lane, q }], list } */
  draw(dt, eye, show) {
    const { g, P } = this; g.visible = show; for (const L of Object.values(this.cars)) for (const m of L) m.visible = false; if (!show) { this.man.drop(); return; } const s = P.dir > 0 ? P.q : D - P.q, [x, z] = at(s), t = Date.now() / 1000; this.s = s; this.list += ((P.list || 0) - this.list) * Math.min(1, dt * 1.6); g.position.set(x, 0.03 + Math.sin(t * 0.9) * 0.015, z); g.rotation.set(Math.sin(t * 0.7) * 0.0025, YAW, -this.list * 0.011 + Math.sin(t * 0.55) * 0.002);
    const down = 0.15, up = -0.62; g.ramp[0].rotation.x = mix(down, up, P.dir > 0 ? P.a : P.b); g.ramp[1].rotation.x = mix(down, up, P.dir > 0 ? P.b : P.a); this.used = {};
    for (const c of P.cars) { if (c.q === null) continue; const L = (this.cars[c.kind] ||= []), i = this.used[c.kind] = (this.used[c.kind] || 0) + 1; let m = L[i - 1]; if (!m) { m = car(c.kind); L.push(m); this.root.add(m); } const y = Ferry.high(c.q, P.q), l = KIND[c.kind][0] * 0.36, p = at(P.dir > 0 ? c.q : D - c.q, c.lane * 1.4); m.visible = true; m.position.set(p[0], y - (Math.abs(c.q - P.q) < 10.5 ? c.lane * 1.4 * this.list * 0.011 : 0), p[1]); m.rotation.order = 'YXZ'; m.rotation.set(-Math.atan2(Ferry.high(c.q + l, P.q) - Ferry.high(c.q - l, P.q), 2 * l), YAW + (P.dir > 0 ? 0 : PI), 0); }
    const e = { x: (eye.x - x) * Math.cos(YAW) - (eye.z - z) * Math.sin(YAW), y: 1.6, z: (eye.x - x) * Math.sin(YAW) + (eye.z - z) * Math.cos(YAW) }; if (this.running) this.man.update(dt, e, 60); else this.man.drop();
  }
  drop() { this.man.drop(); this.g.removeFromParent(); for (const L of Object.values(this.cars)) for (const m of L) m.removeFromParent(); this.g.traverse(o => o.geometry?.dispose()); for (const L of Object.values(this.cars)) for (const m of L) m.traverse(o => o.geometry?.dispose()); }
}
