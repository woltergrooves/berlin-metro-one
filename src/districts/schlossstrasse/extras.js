// Berlin Life — schlossstrasse/extras: what makes single houses themselves: the lantern of Schloss 110, the zigzag of 95, stair towers of the Forum, a pavilion, a manor house, spires and names. c: docs/STREETS.md.
//   Everything along a wall: P(e, u, d) = u metres along it (left to right as you face it), d in front of it.
import * as THREE from 'three';
import { Build, M } from '../kit.js';
import { SANS, edge } from '../street.js';

const PI = Math.PI, P = (e, u, d = 0) => [e.a[0] + e.t[0] * u + e.n[0] * d, e.a[1] + e.t[1] * u + e.n[1] * d];
const WHITE = { font: SANS, color: '#f3f3ef' }, DARK = { font: SANS, color: '#33373a' };
/** A pointed roof (n sides) on a corner. */
const spire = (c, x, z, r, y, h, col, n = 8) => { const [X, Z] = c.at(x, z), k = new Build(); k.cyl(c.o.line, r + 0.15, r + 0.15, 0.3, X, y - 0.2, Z, n).spire(col, r, h, X, y + 0.1, Z, n).cyl('#6d7a80', 0.04, 0.07, 1.6, X, y + h - 0.2, Z, 6); c.far.add(k.mesh(M.stone())); };
const patch = (c, e, y0, y1, style) => c.f.wall(P(e, 0, 0.08), P(e, e.l, 0.08), y0, y1, c.o.col, style, { st: y1 - y0 });
/** Walls of the house to the street that begin on the ground: f(edge, top). */
const each = (c, f) => { for (const [y0, y1, yard, L] of c.H.W) if (!yard && y0 < 2) for (let i = 0; i + 1 < L.length; i++) f(edge(L[i], L[i + 1]), y1); };

export const EXTRA = {
  sx_1: c => c.word('SCHLOSS-STRASSEN-CENTER', 19, 1.1, -5618, 5944, 21.75, { ...WHITE, d: 0.4, far: 1 }),
  // six stair towers without windows on the south side, a parapet of white panels round the cars on the roof
  s1: c => {
    const k = new Build(), s = c.wall(-5713, 5974); for (let i = 0; i < 6; i++) { const [X, Z] = P(s.e, s.e.l * (i + 0.5) / 6, 0.9); k.at(X, 0, Z, s.yaw).box('#e6e9eb', 5.4, 27.6, 1.8, 0, 0, 0).box('#c3c9cd', 5.6, 0.3, 2, 0, 27.6, 0); for (let j = 1; j < 6; j++) k.box('#2b3236', 0.5, 1.7, 0.06, 1.6, j * 4.4, 0.92); }
    k.at(); c.far.add(k.mesh(M.stone())); c.word('FORUM STEGLITZ', 13, 1.3, -5630, 5994, 20.45, { ...DARK, d: 0.36, far: 1 });
  },
  s10: c => c.word('BOULEVARD BERLIN', 15, 0.9, -5766, 6241, 4.75, { ...WHITE, d: 0.5, far: 1 }),
  // the drum over the round corner, a globe of steel rings on top, the red edge of the running track
  s110: c => {
    const k = new Build(), m = new Build(), [X, Z] = c.at(-5788.3, 6349), Y = 21.6; k.cyl('#aebbc4', 4.6, 4.6, 0.5, X, Y, Z, 24); m.cyl('#5f7884', 3.3, 3.3, 5.2, X, Y + 0.4, Z, 20); for (let i = 0; i < 4; i++) k.cyl('#d5dce0', 3.5, 3.5, 0.22, X, Y + 1 + i * 1.5, Z, 20); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; k.cyl('#c3ccd1', 0.1, 0.1, 6, X + Math.sin(a) * 3.6, Y + 0.4, Z + Math.cos(a) * 3.6, 6); }
    k.lathe('#c3ccd1', [[3.7, 0], [2.4, 0.7], [0.5, 1.1], [0.35, 3]], X, Y + 5.8, Z, 20); const y = Y + 10.8; for (let i = 0; i < 6; i++) k.add(new THREE.TorusGeometry(2.1, 0.06, 5, 26), '#dfe4e6', X, y, Z, i / 6 * PI); for (const h of [-1.3, 0, 1.3]) { const r = Math.sqrt(4.41 - h * h); k.add(new THREE.TorusGeometry(r, 0.06, 5, 26).rotateX(PI / 2), '#dfe4e6', X, y + h, Z); } c.far.add(k.mesh(M.stone()), m.mesh(M.glass()));
    each(c, (e, y1) => { if (y1 > 20) c.r.on(e, -0.05, e.l + 0.05, y1 + 0.1, y1 + 0.75, 0.12, '#a8323a', -0.1); }); c.word('SCHLOSS 110', 9, 1.1, -5798, 6351, 16.9, { ...WHITE, d: 0.36, far: 1 });
  },
  s26: c => spire(c, -5941.4, 6526.6, 3.4, 23.7, 9.5, '#b54a3c', 8),
  s102: c => each(c, (e, y1) => { if (y1 < 11 && e.l > 1.5) c.r.on(e, -0.1, e.l + 0.1, 4.55, 4.75, 1.4, '#d6d5ce'); }),
  // green glass along the upper edge of the curved front
  s101: c => { each(c, (e, y1) => { if (y1 > 22.8 && y1 < 23.2) c.f.wall(P(e, 0, 0.07), P(e, e.l, 0.07), 19.6, 22.6, '#8fa04a', 'gruen', { st: 3 }); }); },
  // five pointed dormers of white metal: the zigzag
  s95: c => { const a = c.wall(-5977, 6642), k = new Build(), n = 5, w = a.e.l / n, y = a.y1 ?? 20.2; for (let i = 0; i < n; i++) { const [X, Z] = P(a.e, (i + 0.5) * w, -2.6); k.prism('#e8ebed', [[-w / 2, 0], [w / 2, 0], [0, 3.1]], 2.75, X, y, Z, a.yaw).prism('#23282c', [[-w * 0.29, 0.35], [w * 0.29, 0.35], [0, 2.1]], 2.8, X, y, Z, a.yaw); } c.far.add(k.mesh(M.stone())); },
  s33: c => { c.word('DAS SCHLOSS', 9.5, 1, -6079, 6748, 20.4, { color: '#3b2b26', d: 0.3, far: 1 }); each(c, (e, y1) => { if (y1 > 21 && e.l > 12) { c.r.on(e, 0, e.l, y1 - 5.3, y1 - 4.95, 0.5, '#c3b49d'); const n = Math.round(e.l / 5.2), w = e.l / n; for (let i = 0; i <= n; i++) { const u = Math.min(e.l - 0.55, Math.max(0.55, i * w)); c.r.on(e, u - 0.55, u + 0.55, 0, y1 - 6.3, 0.4, '#b3a38c'); c.r.on(e, u - 0.7, u + 0.7, y1 - 6.3, y1 - 5.3, 0.55, '#c3b49d'); } } }); },
  // the survey calls the front behind the canopy a party wall: pillars and small windows once more in front of it
  s122: c => { for (const [y0, y1, yard, L] of c.H.W) if (yard === 2 && y0 > 2 && y0 < 5 && y1 > 15) for (let i = 0; i + 1 < L.length; i++) { const e = edge(L[i], L[i + 1]); if (e.l < 3) continue; patch(c, e, 0, 11.6, 'pfeiler'); patch(c, e, 11.6, y1, 'luken'); c.r.on(e, 0, e.l, 11.45, 11.75, 0.25, c.o.line); c.r.on(e, 0, e.l, y1 - 0.2, y1 + 0.15, 0.35, c.o.line); } },
  // two discs of concrete, a little lantern
  s38: c => {
    const [X, Z] = c.at(-6151, 6821.6), k = new Build(), g = new Build(); k.cyl('#a9a79f', 11.35, 11.35, 0.4, X, 0, Z, 48).cyl('#cbc9c0', 12.1, 12.1, 0.42, X, 3.7, Z, 48).cyl('#bdbbb2', 8.1, 8.1, 0.34, X, 6, Z, 36).cyl('#d6d4cb', 1.7, 1.7, 0.25, X, 7.6, Z, 18).cyl('#8b9092', 0.06, 0.06, 3, X, 7.7, Z, 6); g.cyl('#3b4b50', 11.25, 11.25, 3.35, X, 0.4, Z, 48).cyl('#56686d', 7.4, 7.4, 1.9, X, 4.1, Z, 32).cyl('#6b7f84', 1.3, 1.3, 1.4, X, 6.3, Z, 14);
    for (let i = 0; i < 40; i++) { const t = i / 40 * PI * 2; k.box('#dcdad1', 0.1, 3.3, 0.14, X + Math.sin(t) * 11.27, 0.4, Z + Math.cos(t) * 11.27, t); } c.far.add(k.mesh(M.stone()), g.mesh(M.glass()));
  },
  // Gutshaus: four columns before the middle, a half round window in the roof on both sides
  s48: c => {
    for (const [x, z, col] of [[-6299, 7070, 1], [-6286, 7055.6, 0]]) { const a = c.wall(x, z), k = new Build(), g = new Build(), [X, Z] = P(a.e, a.e.l / 2, 0), W = '#ece5d6'; k.at(X, 0, Z, a.yaw); g.at(X, 0, Z, a.yaw); const half = (r, y0) => Array.from({ length: 13 }, (_, i) => [Math.cos(i / 12 * PI) * r, y0 + Math.sin(i / 12 * PI) * r]);
      k.prism(W, half(2.3, 0), 2.2, 0, 10.2, -4.2); g.prism('#2a3336', half(1.85, 0.12), 0.05, 0, 10.2, -2.02); for (const u of [-0.62, 0.62]) k.cyl(W, 0.12, 0.13, 1.7, u, 10.3, -1.95, 10);
      if (col) { for (let i = 0; i < 4; i++) k.cyl(W, 0.3, 0.36, 4.3, (i - 1.5) * 1.75, 0.35, 1.15, 14).box(W, 0.86, 0.2, 0.86, (i - 1.5) * 1.75, 4.6, 1.15); k.box(W, 6.4, 0.45, 1.7, 0, 4.8, 0.85).box('#b9b2a3', 6.6, 0.18, 2.1, 0, 0, 1).box('#c9c2b3', 6, 0.18, 1.7, 0, 0.18, 0.85); for (let i = 0; i <= 14; i++) k.box(W, 0.07, 0.8, 0.07, -3.05 + i * 0.436, 5.25, 1.6); k.box(W, 6.3, 0.09, 0.14, 0, 6.05, 1.6); }
      k.at(); g.at(); c.far.add(k.mesh(M.stone()), g.mesh(M.glass())); }
  },
};
