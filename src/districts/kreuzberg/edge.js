// Berlin Life — Kreuzberg/edge: walls along surveyed lines. Every landmark here stands on the outline of the official survey (LoD2), edge by edge.
//   const K = new Kits(cx, cz); K.wall([x, z], [x, z], (L, K) => K.stone.box(…)); K.into(group)
// In wall(): local x runs from the first point (−L/2) to the second (L/2), z = 0 is the wall, +z is outside. Outside is on the right hand when you walk
// from the first point to the second. All points in city metres; cx, cz = where the mark stands.
import { Build, M, THREE } from '../kit.js';

export class Kits {
  constructor(cx, cz) { this.cx = cx; this.cz = cz; for (const k of Kits.all) this[k] = new Build(); }
  at(...a) { for (const k of Kits.all) this[k].at(...a); return this; }
  /** Local coordinates of a city point. */
  p([x, z]) { return [x - this.cx, z - this.cz]; }
  /** Everything in f stands at this city point, turned by yaw. */
  here(x, z, yaw, f) { this.at(x - this.cx, 0, z - this.cz, yaw); f(this); return this.at(); }
  wall(A, B, f) { const dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz); if (L < 0.05) return this; this.at((A[0] + B[0]) / 2 - this.cx, 0, (A[1] + B[1]) / 2 - this.cz, Math.atan2(-dz, dx)); f(L, this); return this.at(); }
  /** The same along a whole line of points. */
  line(P, f) { for (let i = 1; i < P.length; i++) this.wall(P[i - 1], P[i], (L, K) => f(L, K, i - 1)); return this; }
  /** Outline in city metres, from y0 to y1. */
  block(kit, col, P, y0, y1, holes = []) { this[kit].slab(col, P.map(q => this.p(q)), y1 - y0, y0, holes.map(h => h.map(q => this.p(q)))); return this; }
  /** A flat pane or panel looking outside, 2 triangles. */
  pane(kit, col, w, h, x, y, z) { this[kit].add(new THREE.PlaneGeometry(w, h), col, x, y + h / 2, z); return this; }
  into(g, only = Kits.all) { for (const k of only) if (this[k].g.length) g.add(this[k].mesh(M[k](), k !== 'glow' && k !== 'clear' && k !== 'glass')); return g; }
}
Kits.all = ['stone', 'lit', 'plain', 'metal', 'gold', 'glass', 'clear', 'glow'];
/** The same number for the same place, everywhere and always. */
export const rnd = (a, b = 0, c = 0) => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s); };
export const of = (L, r) => L[Math.floor(r * L.length) % L.length];
/** Railing: top bar, bottom bar and uprights every `gap` metres. */
export function rail(K, L, y, h = 1, { z = 0, gap = 0.5, col = '#3a4044', kit = 'metal', t = 0.05 } = {}) { K[kit].box(col, L, t, t, 0, y + h - t, z).box(col, L, t * 0.8, t * 0.8, 0, y + 0.1, z); const n = Math.max(1, Math.round(L / gap)); for (let i = 0; i <= n; i++) K[kit].box(col, t * 0.6, h, t * 0.6, -L / 2 + i * L / n, y, z); }
/** A window with a round top in a brick wall: pane, frame, bar and the ring of bricks around it. */
export function arched(K, w, h, x, y, z = 0, { ring = '#7b5148', pane = '#232a30', bar = '#d8d2c4', kit = 'stone', deep = 0.1 } = {}) {
  const r = w / 2, s = h - r, q = new THREE.Shape(); q.moveTo(-r, 0); q.lineTo(r, 0); q.lineTo(r, s); q.absarc(0, s, r, 0, Math.PI, false); q.lineTo(-r, 0); K.glass.add(new THREE.ShapeGeometry(q, 5), pane, x, y, z + 0.03);
  const o = new THREE.Shape(), R = r + 0.22; o.moveTo(-R, -0.05); o.lineTo(-r, -0.05); o.lineTo(-r, s); o.absarc(0, s, r, Math.PI, 0, true); o.lineTo(r, -0.05); o.lineTo(R, -0.05); o.lineTo(R, s); o.absarc(0, s, R, 0, Math.PI, false); o.lineTo(-R, -0.05); K[kit].add(new THREE.ExtrudeGeometry(o, { depth: deep + 0.08, bevelEnabled: false, curveSegments: 4 }), ring, x, y, z).box(ring, w + 0.6, 0.16, deep + 0.2, x, y - 0.18, z + 0.08); if (bar) K.pane('plain', bar, 0.07, s + r * 0.9, x, y, z + 0.06).pane('plain', bar, w, 0.07, x, y + s, z + 0.06);
}
/** A shop at street level: base, big panes, door, coloured board above it and a strip of neon. The names come from the street itself (CityLife signs). */
export function shops(K, L, h, seed, { wide = 4.6, z = 0, wall = '#b9b4a8' } = {}) {
  const n = Math.max(1, Math.round(L / wide)), b = L / n, BOARD = ['#b3261f', '#e2b21c', '#1f6b43', '#1f4f8a', '#d8641c', '#f1ede2', '#2a2a2c', '#7a1f4a', '#c9c3b2', '#2f7f86'], NEON = ['#ff4a3a', '#ffd34a', '#4affa0', '#4ac8ff', '#ff5ac8', '#fff0c8'];
  K.stone.box(wall, L, h, 0.3, 0, 0, z - 0.17); for (let i = 0; i < n; i++) {
    const x = -L / 2 + (i + 0.5) * b, r = rnd(seed, i), door = rnd(seed, i, 5) > 0.5 ? 1 : -1, c = of(BOARD, r), g = h - 1.55; K.stone.box(wall, 0.34, h, 0.2, x - b / 2, 0, z + 0.05); K.pane('plain', '#3a3a3a', b - 0.5, 0.35, x, 0, z + 0.06); K.pane('glass', '#39424a', b - 0.5, g - 0.35, x, 0.35, z + 0.06);
    K.pane('metal', '#4a4f52', 0.07, g, x + door * 0.45, 0, z + 0.1).pane('metal', '#4a4f52', 0.07, g, x + door * 1.5, 0, z + 0.1).pane('metal', '#4a4f52', b - 0.45, 0.08, x, g, z + 0.1); K[r > 0.55 ? 'glow' : 'plain'].box(c, b - 0.36, 0.78, 0.14, x, g + 0.14, z + 0.1); for (let q = 0; q < 7; q++) { const u = (q - 3) / 7 * (b - 0.8), t = rnd(seed + q, i, 3); if (t > 0.3) K.pane('plain', of(['#c8382c', '#e9b93a', '#3f7f4a', '#e8e2d2', '#2f6fa5', '#d8742a', '#7a4a2a'], t * 9 % 1), 0.34, 0.2 + 0.5 * rnd(q, seed, i), x + u, 0.42, z + 0.08); if (rnd(q, i, seed + 1) > 0.72) K.pane('plain', of(['#f4f0e4', '#f0d23a', '#d8325a', '#d9e6ea'], t * 5 % 1), 0.4, 0.56, x + u, 1.35 + 0.3 * t, z + 0.085); } if (r > 0.28) K.pane('glow', of(NEON, rnd(seed, i, 2)), b - 0.7, 0.06, x, g + 0.08, z + 0.2);
    if (rnd(seed, i, 7) > 0.62) { const A = of(['#8f2a20', '#2a5a3c', '#23456b', '#c98a1c'], rnd(seed, i, 8)); K.plain.add(new THREE.BoxGeometry(b - 0.5, 0.04, 1.35).rotateX(0.42), A, x, g + 0.02, z + 0.75).box(A, b - 0.5, 0.18, 0.03, x, g - 0.42, z + 1.36); }
  }
}
