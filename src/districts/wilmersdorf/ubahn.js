// Berlin Life — wilmersdorf/ubahn: Fehrbelliner Platz. The entrance building of the U-Bahn from 1971 in glazed red, all round corners, with its round tower: outline from OpenStreetMap, heights from
// the survey. And the flea market beside the Parkcafé, Saturdays and Sundays from 10 to 16: tables, clothes rails, boxes, people behind them.
import { M, THREE } from '../kit.js';
import { Walker } from '../../people/Crowd.js';
import { StillCrowd } from '../../people/StillCrowd.js';
import { Works, Boards, brick, grow, loft, circle, wipe, rnd, PI, TAU } from './lib.js';

export const BOX = [-6448.7, 3132.7]; const RED = '#b5281c', RED2 = '#931d14', LIGHT = '#e9e4d8';
const OUT = [[8.5, 15.2], [8.1, 16.2], [8.9, 16.9], [9.2, 17.9], [9, 19.8], [8.6, 20.4], [7.6, 21.2], [6, 21.6], [4.8, 21.3], [3.6, 20.5], [-5.8, 8.5], [-5.6, 7.9], [-4.7, 6.7], [-11.7, 1.1], [-11.9, 0.7], [-11.8, -0.1], [-10.8, -1.4], [-14.6, -9.2], [-15.1, -9.7], [-15.4, -10.7], [-15.1, -11.7], [-14.3, -12.4], [-13.2, -12.5], [-12.8, -12.9], [-7.5, -15.4], [-1.7, -14.1], [-1.4, -13.9], [-1.2, -13.4], [-1.7, -10.9], [2.2, -9.9], [2.7, -12.1], [3.2, -13], [4, -13.5], [5.4, -13.7], [6.8, -13], [7.6, -11.8], [7.1, -8.7], [10.4, -8.1], [12.1, -7.2], [12.4, -6.8], [12.6, -5.3], [12.5, -4.5], [9.2, 10.9], [10.5, 11.4], [10.5, 11.8], [9.8, 15.1], [9.2, 15.4]];
export const PAVILION = { n: 'U-Bahnhof Fehrbelliner Platz', x: -6410, z: 3095, yaw: 0, far: 1500, near: 26, make(g) {
  const k = new Works(), gl = new Works(), p = new Works(), B = new Boards(2, 8), wall = 3.15;
  // walls: shop windows with round corners between red pillars, plain red where the wall turns
  k.ring(gl, OUT, (i, L) => (L > 2.6 ? { h: wall, col: RED, trim: RED2, frame: '#ded9cc', margin: 0.3, pitch: 2.5, deep: 0.16, rows: [{ y: 0.42, h: 2.45, w: 2.15, arch: 0.42, bars: [2, 1], sill: 0, pane: '#3a4246' }] } : { h: wall, col: RED, trim: RED }));
  p.ring(p, grow(OUT, 0.05), { h: 0.28, col: '#4a4643' });
  // the red band above, one soft edge at the foot and one at the top, and the roof set back
  loft(k, RED, [[wall - 0.12, grow(OUT, 0.02)], [wall, grow(OUT, 0.3)], [4.45, grow(OUT, 0.34)], [4.72, grow(OUT, 0.2)], [4.8, grow(OUT, -0.12)]]); p.slab('#8f8c85', grow(OUT, -0.1), 0.2, 4.5); p.slab(LIGHT, grow(OUT, 0.28), 0.06, wall - 0.06);
  for (const [x, z, r, h] of [[6.1, 17.9, 2.6, 0.55], [-1.7, 5.9, 1.9, 0.5], [5, -11.6, 1.8, 0.55]]) p.cyl('#a9a59c', r, r, h, x, 4.6, z, 24); p.box('#77736c', 2.4, 0.9, 1.6, 2, 4.6, -3).box('#8a867e', 1.4, 0.6, 1.4, 6, 4.6, 3);
  // the tower: a round shaft with a soft top, two grooves, the blue U on three sides
  const tx = -13.4, tz = -10.8, r = 1.9; k.lathe(RED, [[r + 0.12, 0], [r, 0.3], [r, 10.4], [r - 0.12, 10.9], [r - 0.45, 11.2], [0.01, 11.3]], tx, 0, tz, 30); for (const y of [7.1, 10.1]) k.lathe(RED2, [[r + 0.005, 0], [r + 0.06, 0.05], [r + 0.06, 0.13], [r + 0.005, 0.18]], tx, y, tz, 30);
  for (const a of [-PI / 2, PI, 0]) { const X = tx + Math.sin(a) * (r + 0.12), Z = tz + Math.cos(a) * (r + 0.12); B.add('U', 1.75, 1.75, X, 8.65, Z, a, { bg: '#1b4f9c', color: '#ffffff', font: '800 {s}px "Helvetica Neue", Arial, sans-serif', pad: 0.02 }); p.box('#d8d6cf', 1.86, 1.86, 0.1, X - Math.sin(a) * 0.08, 7.72, Z - Math.cos(a) * 0.08, a); }
  // letters on the band: along the pavement and towards the crossing
  const H = '700 {s}px "Helvetica Neue", Arial, sans-serif', on = (i, text, w, o = 0.4) => { const a = OUT[i], b = OUT[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L, s = nx * ((a[0] + b[0]) / 2 - 0) + nz * ((a[1] + b[1]) / 2 - 2) > 0 ? 1 : -1; B.add(text, w, w / 11, (a[0] + b[0]) / 2 + nx * s * o, 3.92, (a[1] + b[1]) / 2 + nz * s * o, Math.atan2(nx * s, nz * s), { bg: RED, color: '#f6f1e6', font: H, pad: 0.1 }); };
  on(9, 'U Fehrbelliner Platz', 8.6); on(16, 'U Fehrbelliner Platz', 6.6); on(24, 'Blumen · Zeitungen', 4.6); on(41, 'U Fehrbelliner Platz', 8.6); on(12, 'Backwaren · Kaffee', 5.6);
  // the red telephone box with books in it, a gift to the square where the British had their headquarters
  const [bx, bz] = [BOX[0] + 6410, BOX[1] - 3095]; p.at(bx, 0, bz, 0.4).box('#a5201c', 0.92, 0.18, 0.92, 0, 0, 0).box('#a5201c', 0.96, 0.4, 0.96, 0, 2.15, 0).box('#a5201c', 0.8, 0.14, 0.8, 0, 2.55, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) p.box('#a5201c', 0.1, 2.05, 0.1, a * 0.4, 0.14, b * 0.4); for (let q = 0; q < 4; q++) { p.at(bx, 0, bz, 0.4 + q * PI / 2); for (let i = 1; i < 6; i++) p.box('#a5201c', 0.72, 0.035, 0.03, 0, 0.14 + i * 0.34, 0.4); for (const u of [-0.2, 0.2]) p.box('#a5201c', 0.035, 2, 0.03, u, 0.16, 0.4); } p.at(bx, 0, bz, 0.4); for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) p.box(['#3d6a94', '#d8b24a', '#8a3b34', '#e6dfcd', '#4f7a4a'][(i * 3 + j) % 5], 0.05, 0.2 + rnd(i, j) * 0.08, 0.17, -0.28 + i * 0.07, 0.35 + j * 0.45, -0.18); p.at(); B.add('BÜCHER', 0.62, 0.16, bx + Math.sin(0.4) * 0.49, 2.35, bz + Math.cos(0.4) * 0.49, 0.4, { bg: '#f4efe2', color: '#26221e' });
  g.add(k.mesh(brick('tile')), gl.mesh(M.glass()), p.mesh(M.stone()), B.mesh({ day: 0.2, night: 0.9 }));
} };
export const PAV_SKIP = [[-6405.8, 3099.4, 3.97], [-6401.6, 3110.3, 0.15], [-6413.3, 3099.7, 1.38]], PAV_DOOR = [-6421.5, 3103.5];

// ── Flea market. Tables in two rows between the café and the street; every weekend other things lie on them. ──
export const FLEA = [-6456, 3015.5], FY = 0.43;
/** What the seven sellers with a lot to say have: [text on the board, person, seed, what lies there]. */
export const SELLERS = [['ALLES 1 EURO', 'm_old', 9701, 'box'], ['PORZELLAN', 'f_old', 9702, 'cup'], ['SCHALLPLATTEN', 'm_shirt', 9703, 'disc'], ['LAMPEN', 'f_long', 9704, 'lamp'], ['KAMERAS', 'm_parka', 9705, 'cam'], ['BÜCHER', 'f_office', 9706, 'book'], ['KLEIDER', 'f_stripe', 9707, 'rail']];
const F0 = [[-25, -4.2], [-19.6, -4.2], [-14.2, -4.2], [-8.8, -4.2], [-3.4, -4.2], [2, -4.2], [7.4, -4.2], [-22, 3.6], [-16.6, 3.6], [-11.2, 3.6], [-5.8, 3.6], [-0.4, 3.6], [5, 3.6]];
/** Where the tables stand: { x, z, yaw (looking to the customers), s: seller or null }. */
export const TABLES = F0.map(([u, v], i) => { const c = Math.cos(FY), s = Math.sin(FY), front = v < 0 ? 1 : -1; return { x: FLEA[0] + (u + 9) * c + v * s, z: FLEA[1] - (u + 9) * s + v * c, yaw: FY + (front > 0 ? 0 : PI), s: i % 2 ? null : SELLERS[i / 2 | 0] || null, i }; });
const COL = ['#b8463a', '#3d6a94', '#d8b24a', '#4f7a4a', '#8a5a8a', '#c9c3b2', '#6d4a32', '#5a5d60'];
export class Flea {
  constructor(root, S, day) {
    this.g = new THREE.Group(); root.add(this.g); this.men = []; const k = new Works(), B = new Boards(2, 8), crowd = [], c = (a, b) => COL[Math.floor(rnd(a, b, day) * COL.length)];
    for (const T of TABLES) {
      k.at(T.x, 0, T.z, T.yaw).box('#8a6d4c', 3.2, 0.05, 0.85, 0, 0.74, 0).box(['#e6dfcd', '#6a7f8f', '#8a3b34', '#d9cfae'][T.i % 4], 3.24, 0.34, 0.89, 0, 0.45, 0); for (const u of [-1.4, 1.4]) for (const v of [-0.32, 0.32]) k.box('#5b5148', 0.05, 0.74, 0.05, u, 0, v);
      const kind = T.s?.[3] || ['box', 'cup', 'book', 'lamp', 'disc'][Math.floor(rnd(T.i, day) * 5)];
      for (let i = 0; i < 16; i++) { const u = -1.42 + (i % 8) * 0.4 + rnd(i, T.i, day) * 0.1, v = (i > 7 ? 0.2 : -0.17) + rnd(i, T.i, 3) * 0.07, y = 0.79; if (kind === 'cup') k.lathe(i % 3 ? '#e9e6dc' : c(i, T.i), [[0.03, 0], [0.05, 0.02], [0.065, 0.09], [0.06, 0.09], [0.045, 0.03]], u, y, v, 10).cyl('#efece2', 0.08, 0.1, 0.015, u, y, v, 12); else if (kind === 'book') { for (let j = 0; j < 3; j++) k.box(c(i * 3 + j, T.i), 0.05 + rnd(i, j) * 0.03, 0.2 + rnd(j, i) * 0.06, 0.15, u + j * 0.09, y, v); } else if (kind === 'disc') k.box(c(i, T.i), 0.32, 0.32, 0.02 + rnd(i) * 0.04, u, y, v, rnd(i, 2) * 0.1); else if (kind === 'lamp') { if (i % 2) k.cyl('#a07a3a', 0.06, 0.03, 0.24, u, y, v, 8).cyl(c(i, T.i), 0.15, 0.08, 0.16, u, y + 0.24, v, 12); } else if (kind === 'cam') { if (i % 2) k.box('#2b2a29', 0.14, 0.09, 0.06, u, y, v).add(new THREE.CylinderGeometry(0.035, 0.035, 0.06, 10).rotateX(PI / 2), '#55585a', u, y + 0.045, v + 0.05).box('#b9bcbd', 0.14, 0.02, 0.055, u, y + 0.09, v); } else if (kind !== 'rail') k.box(c(i, T.i), 0.12 + rnd(i, 4) * 0.14, 0.05 + rnd(i, 5) * 0.16, 0.12 + rnd(i, 6) * 0.1, u, y, v, rnd(i, 7)); }
      if (kind === 'rail') { for (const u of [-1.5, 1.5]) k.box('#8d9295', 0.04, 1.6, 0.04, u, 0, 0.75).box('#8d9295', 0.04, 0.04, 0.5, u, 0, 0.75); k.bar('#8d9295', [-1.5, 1.6, 0.75], [1.5, 1.6, 0.75], 0.035); for (let i = 0; i < 17; i++) k.box(c(i, 77), 0.05, 0.8 + rnd(i, 9) * 0.3, 0.44, -1.4 + i * 0.17, 0.55, 0.75); }
      for (const u of [-1.1, 0.9]) k.box('#a98a5e', 0.55, 0.3, 0.4, u, 0, -0.1); if (T.i % 3 === 0) { k.cyl('#7d8285', 0.03, 0.03, 2.4, 1.55, 0, -0.5, 6); k.add(new THREE.ConeGeometry(1.7, 0.5, 8), c(T.i, 5), 0.6, 2.5, -0.3); k.cyl('#7d8285', 0.02, 0.02, 0.2, 0.6, 2.2, -0.3, 6); } k.at();
      const co = Math.cos(T.yaw), si = Math.sin(T.yaw), at = (u, v) => [T.x + u * co + v * si, T.z - u * si + v * co]; if (T.s) { const [x, z] = at(0, 0.46); B.add(T.s[0], 1.5, 0.3, x, 0.6, z, T.yaw, { bg: '#efe6c8' }); const [a, b] = at(0.2, -0.85), w = new Walker(this.g, { x: a, y: 0, z: b, yaw: T.yaw, kind: T.s[1], seed: T.s[2] }); w.stall = T; this.men.push(w); } else { const [a, b] = at(-0.4, -0.95); crowd.push([a, 0, b, T.yaw, T.i % 4 === 1 ? 'phone' : 'stand', 30 + T.i * 7]); }
      const n = 1 + Math.floor(rnd(T.i, day, 8) * 2.4); for (let i = 0; i < n; i++) { const [a, b] = at(-1.1 + i * 1.05 + rnd(i, T.i) * 0.3, 1.45 + rnd(T.i, i) * 0.5); crowd.push([a, 0, b, T.yaw + PI + (rnd(i, T.i, 4) - 0.5) * 0.8, i % 3 === 1 ? 'talk' : 'stand', 90 + T.i * 5 + i * 3]); }
    }
    this.g.add(k.mesh(M.plain()), B.mesh({ day: 0.05, night: 0.1 })); this.many = new StillCrowd(this.g, { max: 60, shadow: false }); this.many.set(crowd); this.walls = TABLES.map(T => { const co = Math.cos(T.yaw), si = Math.sin(T.yaw); return [T.x - 1.6 * co, T.z + 1.6 * si, T.x + 1.6 * co, T.z - 1.6 * si]; });
  }
  update(dt, eye, x, z) { this.many.update(dt); for (const w of this.men) { const n = Math.hypot(w.pos.x - x, w.pos.z - z) < 5; w.face = n ? Math.atan2(x - w.pos.x, z - w.pos.z) : w.stall.yaw; w.update(dt, eye, 40); } }
  near(x, z) { let b = null, d = 3.1; for (const w of this.men) { const q = Math.hypot(w.stall.x + Math.sin(w.stall.yaw) * 1.5 - x, w.stall.z + Math.cos(w.stall.yaw) * 1.5 - z); if (q < d) { d = q; b = w; } } return b; }
  drop() { for (const w of this.men) w.drop(); this.many.dispose(); wipe(this.g); }
}
