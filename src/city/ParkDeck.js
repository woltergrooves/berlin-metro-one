// Berlin Life — ParkDeck: one multi-storey car park (roadmap 44): four floors of 48 × 28 m, the top one is the roof. In the middle one ramp after another, all of them going up the same way: up a ramp, round the aisle, up the next one.
// The city stays flat for everybody else. Who is in here has a height of his own: y above the ground floor, and `step` says where he can go from there. Own coordinates: u along the house (the gate is at −u), v across it.
import * as THREE from 'three';
import { Kit } from '../street/RoomKit.js';
export const L = 48, W = 28, FLOOR = 3, TOP = 3, BASE = 0.12, BAYS = 11, BAY = 2.55, GATE = 7.5, GW = 2.7;
const RU = 15, RV = 2.5;
export class ParkDeck {
  constructor(d) { this.d = d; this.c = Math.cos(d.a); this.s = Math.sin(d.a); this.cars = []; }
  w(u, v) { return [this.d.x + this.c * u - this.s * v, this.d.z + this.s * u + this.c * v]; }
  local(x, z) { const dx = x - this.d.x, dz = z - this.d.z; return [dx * this.c + dz * this.s, -dx * this.s + dz * this.c]; }
  inside(x, z, m = 0) { const [u, v] = this.local(x, z); return Math.abs(u) < L / 2 + m && Math.abs(v) < W / 2 + m; }
  /** On the way from the road to the gate? */
  drive(x, z) { const [u, v] = this.local(x, z); return u < 0 && u > -L / 2 - this.d.d - 1 && Math.abs(v - GATE) < 3.4; }
  gate(m = 1) { return this.w(-L / 2 - m, GATE); }
  /** Bay i (0 … 21) of a floor → [x, z, direction with the nose to the wall] */
  bay(i) { const side = i < BAYS ? 1 : -1, u = ((i % BAYS) - (BAYS - 1) / 2) * BAY; return [...this.w(u, side * 11.4), this.d.a + side * Math.PI / 2]; }
  /** The height at a place for somebody who is at y now, or null: a wall. r = how much room he needs. */
  step(u, v, y, r = 0.3) {
    const n = Math.round(y / FLOOR), flat = n * FLOOR; if (Math.abs(v) > W / 2 - r) return null; if (u < -L / 2 + r) return y < 1 && Math.abs(v - GATE) < GW - r ? 0 : null; if (u > L / 2 - r) return null;
    if (Math.abs(u) < RU && Math.abs(v) < RV + 0.3 + r) { if (Math.abs(v) > RV - Math.min(r, 0.25)) return null; const t = (u + RU) / (2 * RU), k = Math.max(0, Math.min(TOP - 1, Math.round(y / FLOOR - t))), h = (k + t) * FLOOR; return Math.abs(h - y) < 0.7 ? h : null; }
    return Math.abs(flat - y) < 0.7 ? flat : null;
  }
  /** Does a car stand here on this floor? */
  hit(x, z, y, r, not = null) { for (const q of this.cars) { if (q === not || Math.abs(q.y - y) > 1.6) continue; const dx = x - q.x, dz = z - q.z, k = Math.cos(q.a), s = Math.sin(q.a); if (Math.abs(dx * k + dz * s) < q.l / 2 + r && Math.abs(-dx * s + dz * k) < 0.92 + r) return q; } return null; }
  /** One step on foot. → [x, z, y] */
  walk(x0, z0, x, z, y) {
    const go = (a, b) => { const [u, v] = this.local(a, b), h = this.step(u, v, y); return h === null || this.hit(a, b, h, 0.22) ? null : [a, b, h]; }, [u0, v0] = this.local(x0, z0), [u, v] = this.local(x, z); return go(x, z) || go(...this.w(u, v0)) || go(...this.w(u0, v)) || [x0, z0, y];
  }
  /** Is there room for a car? → its height in the middle, or null */
  fits(x, z, a, y, len, not = null) {
    const [u, v] = this.local(x, z), h = this.step(u, v, y, 0.1), c = Math.cos(a), s = Math.sin(a), l = len / 2 - 0.1; if (h === null) return null;
    for (const [p, q] of [[l, 0.8], [l, 0], [l, -0.8], [-l, 0.8], [-l, 0], [-l, -0.8], [0, 0.82], [0, -0.82]]) { const X = x + p * c - q * s, Z = z + p * s + q * c, [a1, b1] = this.local(X, Z); if (a1 < -L / 2 && y < 1 && Math.abs(b1 - GATE) < GW) continue; if (this.step(a1, b1, h, 0.05) === null || this.hit(X, Z, h, 0.02, not)) return null; } return h;
  }
  /** Lines that hold back everybody outside: all round, open at the gate. */
  block(S) { const P = (u, v) => this.w(u, v), a = L / 2, b = W / 2; for (const [p, q] of [[P(a, -b), P(a, b)], [P(a, b), P(-a, b)], [P(-a, -b), P(a, -b)], [P(-a, b), P(-a, GATE + GW)], [P(-a, GATE - GW), P(-a, -b)]]) for (let i = 0; i < 6; i++) S.block(p[0] + (q[0] - p[0]) * i / 6, p[1] + (q[1] - p[1]) * i / 6, p[0] + (q[0] - p[0]) * (i + 1) / 6, p[1] + (q[1] - p[1]) * (i + 1) / 6); }
  // ── What you see. No side longer than 12 m: every corner goes up with the hills by itself (CityHeights.js) ──
  build(root) {
    const g = (this.g = new THREE.Group()), k = (this.kit = new Kit(g)), b = new THREE.Group(), con = k.c('#a7a59e', 0.92), floor = k.c('#75756f', 0.88), dark = k.c('#4c4e4e', 0.9), white = k.c('#e4e2d8', 0.8), yel = k.c('#f0c419', 0.7), blue = k.c('#1d4e9a', 0.6), steel = k.c('#6b7276', 0.45, 0.5), lamp = k.mat({ color: '#fff3d4' }, true); g.name = 'ParkDeck'; g.position.set(this.d.x, BASE, this.d.z); g.rotation.y = -this.d.a; root.add(g);
    const bar = (m, u0, u1, v0, v1, y0, y1) => { const n = Math.max(1, Math.ceil(Math.abs(u1 - u0) / 12)), q = Math.max(1, Math.ceil(Math.abs(v1 - v0) / 12)); for (let i = 0; i < n; i++) for (let j = 0; j < q; j++) k.box(m, (u1 - u0) / n, y1 - y0, (v1 - v0) / q, u0 + (u1 - u0) * (i + 0.5) / n, (y0 + y1) / 2, v0 + (v1 - v0) * (j + 0.5) / q, b); }, H = L / 2, B = W / 2;
    bar(floor, -H - this.d.d - 1, -H, GATE - GW - 0.5, GATE + GW + 0.5, -0.1, 0.01); for (let f = 0; f <= TOP; f++) {
      const y = f * FLOOR, t = f ? 0.24 : 0.1; for (const s of [-1, 1]) bar(floor, -H, H, s * (RV + 0.15), s * B, y - t, y); for (const s of [-1, 1]) bar(floor, s * RU, s * H, -RV - 0.15, RV + 0.15, y - t, y); if (!f) bar(dark, -RU, RU, -RV, RV, -0.1, 0);
      // the parapet, and a band of concrete that is the edge of the floor
      const p = f === TOP ? 1.15 : 0.95; for (const s of [-1, 1]) bar(con, -H, H, s * B, s * (B + 0.22), y - 0.45, y + p); bar(con, H, H + 0.22, -B, B, y - 0.45, y + p); if (f) bar(con, -H - 0.22, -H, -B, B, y - 0.45, y + p); else { bar(con, -H - 0.22, -H, -B, GATE - GW, y - 0.45, y + p); bar(con, -H - 0.22, -H, GATE + GW, B, y - 0.45, y + p); }
      for (const s of [-1, 1]) for (let u = -RU; u < RU; u += 8) k.box(con, 8, 0.9, 0.14, u + 4, y + 0.45, s * (RV + 0.1), b);
      for (const s of [-1, 1]) for (let i = 0; i <= BAYS; i++) k.box(white, 0.1, 0.012, 4.8, (i - BAYS / 2) * BAY, y + 0.006, s * 11.5, b); for (const s of [-1, 1]) for (const u of [-9, 3]) { k.box(yel, 1.5, 0.012, 0.16, u, y + 0.007, s * 6, b); for (const q of [-1, 1]) { const o = k.box(yel, 0.75, 0.012, 0.16, u + s * -0.55, y + 0.007, s * 6 + q * 0.24, b); o.rotation.y = q * s * -0.7; } }
      if (f < TOP) { for (const s of [-1, 1]) for (let i = 0; i <= 6; i++) { k.box(con, 0.45, FLOOR - 0.24, 0.45, -H + 1 + i * (L - 2) / 6, y + (FLOOR - 0.24) / 2, s * (B - 0.35), b); if (i % 5) k.box(con, 0.4, FLOOR - 0.24, 0.3, -H + 1 + i * (L - 2) / 6, y + (FLOOR - 0.24) / 2, s * (RV + 0.2), b); } for (const s of [-1, 1]) for (let u = -20; u <= 20; u += 8) k.box(lamp, 1.5, 0.05, 0.14, u, y + FLOOR - 0.28, s * 6, b); }
      if (f < TOP) for (let i = 0; i < 4; i++) { const n = Math.hypot(2 * RU, FLOOR) / 4, o = k.box(floor, n, 0.22, RV * 2 + 0.1, -RU + (i + 0.5) * RU / 2, y + (i + 0.5) * FLOOR / 4 - 0.11, 0, b); o.rotation.z = Math.atan2(FLOOR, 2 * RU); }
      const q = k.tex(256, 128, (x, w, h) => { x.fillStyle = ['#c8391f', '#1d4e9a', '#23614a', '#e8b72e'][f]; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '900 92px Arial'; x.fillText(f ? (f === TOP ? 'DACH' : `E${f}`) : 'EG', w / 2, 97, 236); }); if (f < TOP) for (const s of [-1, 1]) k.panel(1.6, 0.8, q, s * (H - 0.3), y + 1.8, -6, -s * Math.PI / 2, g);
    }
    for (const [u, v] of [[-RU, 0]]) for (const s of [-1, 1]) k.box(steel, 0.12, 1.1, RV * 2, u, TOP * FLOOR + 0.55, v + s * 0, b); k.box(steel, 0.12, 1.1, RV * 2, RU, 0.55, 0, b);   // no ramp begins on the roof, and none ends on the ground floor
    for (const s of [-1, 1]) for (const u of [-21, -7, 7, 21]) { k.box(steel, 0.09, 3.4, 0.09, u, TOP * FLOOR + 1.7, s * (B - 0.15), b); k.box(lamp, 0.5, 0.08, 0.22, u, TOP * FLOOR + 3.4, s * (B - 0.35), b); }
    k.box(blue, 0.3, 2.6, 2.6, -H - 0.5, 5.6, GATE, b); const P = k.tex(256, 256, (x, w, h) => { x.fillStyle = '#1d4e9a'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '900 230px Arial'; x.fillText('P', w / 2, 210); }), N = k.tex(1024, 128, (x, w, h) => { x.fillStyle = '#f4f2ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#16181a'; x.textAlign = 'center'; x.font = '800 74px Arial'; x.fillText(this.d.name, w / 2, 90, 980); }); k.panel(2.5, 2.5, P, -H - 0.67, 5.6, GATE, -Math.PI / 2, g, true); k.panel(12, 1.5, N, -H - 0.26, 5.2, -3, -Math.PI / 2, g);
    k.box(yel, 0.35, 1.35, 0.5, -H + 1.2, 0.68, GATE - GW - 0.6, b); k.box(dark, 0.02, 0.4, 0.36, -H + 1.01, 1, GATE - GW - 0.6, b);   // the machine where they fetch a car for you
    k.box(steel, 2.6, 0.9, 0.7, H - 2.2, 0.45, 12.6, b); k.box(k.c('#b3261e', 0.4, 0.3), 0.8, 1.1, 0.5, H - 4.4, 0.55, 12.8, b);   // the corner of whoever works on cars here
    k.bake(b); g.add(b); for (const o of b.children) o.castShadow = o.receiveShadow = true;
  }
  drop() { this.g?.removeFromParent(); this.kit?.dispose(); this.g = this.kit = null; }
}
