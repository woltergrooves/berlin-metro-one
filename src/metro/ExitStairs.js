// Berlin Life — ExitStairs: the stairs at the end of every U2 and U8 platform that lead to the street, with their green signs. Alexanderplatz has its own (Hub.js).
// Built once per line and shared by all its stations. How you walk up them: Walking.js; the last step into the open city: Exits.js.
import * as THREE from 'three';
import { Kit } from './Kit.js';
import { palette, sign } from './Paint.js';

const P = palette(), STAIR = 0xb9b7b0, EDGE = 0x555a5f, GREEN = 0x236f42, FRAME = 0x267449, made = {};
/** What walking needs to know: where the slope begins and ends, seen from the middle of the platform, how high it gets, and its sides. */
export const SLOPE = { u2: { from: 18.4, to: 31.5, rise: 1.24, x: [2.35, 7] }, u8: { from: 11.2, to: 22, rise: 1.08, z: 3.1 } };

const green = (w, h, lines) => sign(w, h, x => { x.fillStyle = '#236f42'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.textBaseline = 'middle'; for (const [text, size, y, colour] of lines) { x.font = `${size > 40 && size !== 47 ? 900 : size === 47 ? 800 : 700} ${size}px Arial`; x.fillStyle = colour || '#fff'; x.fillText(text, w / 2, y); } }).material;
const exit = (letter, side, line) => green(1000, 310, [[`AUSGANG ${letter}  ↑`, 78, 105], [side, 47, 205], [`${line} · Straßenebene`, 30, 267, '#dff3e7']]);
let out = null; const over = () => (out ||= green(1200, 240, [['AUSGANG  ↑', 82, 120]]));
const copy = g => { const q = new THREE.Group(); q.add(...g.children.map(o => o.clone())); return q; };

export function exitStairsU2() {
  if (!made.u2) {
    const k = new Kit(), stair = P.lam(STAIR), edge = P.lam(EDGE), glass = P.glow(0x9fc4cf, 0.16), z0 = 18.6, z1 = 31.2, n = 16, run = (z1 - z0) / n, rise = 1.24;
    for (let i = 0; i < n; i++) { const h = rise * (i + 1) / n; k.box(stair, 4.05, h + 0.08, run + 0.035, 4.7, h / 2, z0 + (i + 0.5) * run); } k.box(stair, 4.3, 0.18, 3.2, 4.7, rise - 0.09, 32);
    for (const x of [2.55, 6.85]) k.box(glass, 0.16, 1.45, 13.8, x, 0.78, 25.2); for (const x of [2.6, 6.8]) k.bar(edge, [x, 0.86, z0], [x, 2.1, z1]); k.box(P.lam(GREEN), 0.14, 1.45, 3, 4.7, 1.78, 30.7); k.box(edge, 5.5, 0.18, 5.4, 4.7, 3.82, 29.5);
    k.sheet(exit('A', 'Nordseite', 'U2'), 2.7, 0.84, 3.55, 3.1, 31.4, Math.PI); k.sheet(exit('B', 'Südseite', 'U2'), 2.7, 0.84, 5.85, 3.1, 31.4, Math.PI);
    k.box(P.lam(FRAME), 4.2, 0.18, 0.24, 4.7, 4.05, 32.4); for (const x of [2.7, 6.7]) k.box(P.lam(FRAME), 0.2, 2.6, 0.24, x, 2.75, 32.4); k.box(P.lam(0x171919), 4.25, 0.12, 0.12, 4.7, 1.42, 32.4); k.sheet(over(), 3.95, 0.86, 4.7, 3.35, 32.26, Math.PI);
    made.u2 = k.build('U2:Stairs');
  }
  return copy(made.u2);
}
export function exitStairsU8() {
  if (!made.u8) {
    const k = new Kit(), stair = P.lam(STAIR), edge = P.lam(EDGE), glass = P.glow(0x9fc4cf, 0.16), x0 = 11.5, x1 = 21.8, n = 14, run = (x1 - x0) / n, rise = 1.08;
    for (let i = 0; i < n; i++) { const h = rise * (i + 1) / n; k.box(stair, run + 0.035, h + 0.08, 5.05, x0 + (i + 0.5) * run, h / 2, 0); } k.box(stair, 3.2, 0.18, 5.35, 22.25, rise - 0.09, 0);
    for (const s of [-1, 1]) { k.box(glass, 11.8, 1.35, 0.14, 16.7, 0.72, s * 2.65); k.bar(edge, [x0, 0.82, s * 2.55], [x1, 1.88, s * 2.55]); k.box(P.lam(FRAME), 0.24, 3.55, 0.2, 22.7, 2.2, s * 2.45); } k.box(P.lam(GREEN), 3, 1.35, 0.14, 21, 1.6, 0); k.box(edge, 5.2, 0.18, 6.6, 20.2, 3.56, 0);
    k.sheet(exit('A', 'Nordseite', 'U8'), 2.7, 0.84, 21.72, 2.72, -1.55, -Math.PI / 2); k.sheet(exit('B', 'Südseite', 'U8'), 2.7, 0.84, 21.72, 2.72, 1.55, -Math.PI / 2);
    k.box(P.lam(FRAME), 0.24, 0.18, 5.1, 22.7, 3.95, 0); k.sheet(over(), 4.8, 0.85, 22.56, 3.22, 0, -Math.PI / 2); made.u8 = k.build('U8:Stairs');
  }
  return copy(made.u8);
}
