// Berlin Life — Lichtenberg/lib: walls along surveyed lines (Kits), all lettering of a building on one sheet (Sheet), skins with a pattern (Skin), windows.
//   const K = new Kits(cx, cz); K.wall([x, z], [x, z], (L, K) => K.stone.box(…)); K.into(group)
// In wall(): local x runs from the first point (−L/2) to the second (L/2), z = 0 is the wall, +z is outside, on the right hand when you walk from the
// first to the second (so: round a house against the clock, seen from above). Points in city metres; cx, cz = where the mark stands.
import { Build, M, THREE, picture } from '../kit.js';

export const TAU = Math.PI * 2;
/** The same number for the same place, on every device. */
export const rnd = (a, b = 0, c = 0) => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s); };
export const of = (L, r) => L[Math.floor(r * L.length) % L.length];

export class Kits {
  constructor(cx, cz) { this.cx = cx; this.cz = cz; for (const k of Kits.all) this[k] = new Build(); this.m = null; }
  at(x, y = 0, z = 0, yaw = 0) { for (const k of Kits.all) this[k].at(x, y, z, yaw); this.m = x === undefined ? null : new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z); return this; }
  p([x, z]) { return [x - this.cx, z - this.cz]; }
  here(x, z, yaw, f, y = 0) { this.at(x - this.cx, y, z - this.cz, yaw); f(this); return this.at(); }
  wall(A, B, f) { const dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz); if (L < 0.05) return this; this.at((A[0] + B[0]) / 2 - this.cx, 0, (A[1] + B[1]) / 2 - this.cz, Math.atan2(-dz, dx)); f(L, this); return this.at(); }
  line(P, f) { for (let i = 1; i < P.length; i++) this.wall(P[i - 1], P[i], (L, K) => f(L, K, i - 1)); return this; }
  block(kit, col, P, y0, y1, holes = []) { this[kit].slab(col, P.map(q => this.p(q)), y1 - y0, y0, holes.map(h => h.map(q => this.p(q)))); return this; }
  pane(kit, col, w, h, x, y, z) { this[kit].add(new THREE.PlaneGeometry(w, h), col, x, y + h / 2, z); return this; }
  into(g) { for (const k of Kits.all) if (this[k].g.length) g.add(this[k].mesh(M[k](), k !== 'glow' && k !== 'clear' && k !== 'glass')); return g; }
}
Kits.all = ['stone', 'lit', 'plain', 'metal', 'gold', 'glass', 'clear', 'glow'];

/** Railing: top bar, bottom bar, uprights every `gap` metres. */
export function rail(K, L, y, h = 1, { z = 0, gap = 0.5, col = '#3a4044', kit = 'metal', t = 0.05, x = 0 } = {}) { K[kit].box(col, L, t, t, x, y + h - t, z).box(col, L, t * 0.8, t * 0.8, x, y + 0.1, z); const n = Math.max(1, Math.round(L / gap)); for (let i = 0; i <= n; i++) K[kit].box(col, t * 0.6, h, t * 0.6, x - L / 2 + i * L / n, y, z); }
/** A window that sits on a plain wall: frame, pane, bars, sill. bars = [upright, across]. */
export function win(K, w, h, x, y, { z = 0, frame = '#e9e6dc', pane = '#2a333a', sill = frame, bars = [1, 1], edge = 0.1, kit = 'stone' } = {}) {
  K[kit].box(frame, w + edge * 2, h + edge * 2, 0.08, x, y - edge, z + 0.03); K.pane('glass', pane, w, h, x, y, z + 0.08); if (sill) K[kit].box(sill, w + edge * 2 + 0.14, 0.09, 0.2, x, y - edge - 0.08, z + 0.09);
  for (let i = 1; i <= bars[0]; i++) K.pane('plain', frame, 0.07, h, x - w / 2 + i * w / (bars[0] + 1), y, z + 0.095); for (let i = 1; i <= bars[1]; i++) K.pane('plain', frame, w, 0.06, x, y + h * (bars[1] === 1 ? 0.68 : i / (bars[1] + 1)), z + 0.095);
}
/** Window or blind arch with a pointed (point = 1), round (0) or flat segment (-1) top, with a moulding of bricks round it. */
export function arched(K, w, h, x, y, { z = 0, point = 0, ring = '#7b5148', pane = '#232a30', bar = '#d8d2c4', kit = 'stone', edge = 0.2, deep = 0.12, mull = 1, sill = true, glass = 'glass' } = {}) {
  const path = (r, s, q = new THREE.Shape(), rev = false) => { const P = []; if (point > 0) { const R = r * 2, c = r; for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 3; P.push([c - R + R * Math.cos(a), s + R * Math.sin(a)]); } for (let i = 4; i >= 0; i--) { const a = i / 5 * Math.PI / 3; P.push([R - c - R * Math.cos(a), s + R * Math.sin(a)]); } } else if (point < 0) for (let i = 0; i <= 6; i++) { const u = 1 - i / 3; P.push([r * u, s + r * 0.32 * (1 - u * u)]); } else for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI; P.push([r * Math.cos(a), s + r * Math.sin(a)]); } const L = [[-r, 0], [r, 0], ...P]; if (rev) L.reverse(); L.forEach((p, i) => (i ? q.lineTo(...p) : q.moveTo(...p))); return q; };
  const r = w / 2, top = point > 0 ? r * 1.732 : point < 0 ? r * 0.32 : r, s = h - top, o = path(r + edge, s); o.holes.push(path(r, s, new THREE.Path(), true)); if (glass) K[glass].add(new THREE.ShapeGeometry(path(r, s)), pane, x, y, z + 0.03);
  K[kit].add(new THREE.ExtrudeGeometry(o, { depth: deep, bevelEnabled: false }), ring, x, y, z); if (sill) K[kit].box(ring, w + edge * 2 + 0.2, 0.14, deep + 0.16, x, y - 0.12, z + deep / 2); if (bar) { for (let i = 1; i <= mull; i++) K.pane('plain', bar, 0.07, s + top * 0.75, x - r + i * w / (mull + 1), y, z + 0.05); K.pane('plain', bar, w, 0.06, x, y + s, z + 0.05); }
}

/** One picture for all lettering of a building: s.put('TEXT', w, h, x, y, z, yaw, { … }) lays a board in the axes of the group; s.mesh() makes one mesh of them. */
export class Sheet {
  constructor(size = 1024) { this.c = document.createElement('canvas'); this.c.width = this.c.height = this.size = size; this.x = this.c.getContext('2d'); this.X = this.Y = this.row = 2; this.p = []; this.u = []; this.K = null; this.seen = new Map(); }
  area(W, H) { if (this.X + W + 2 > this.size) { this.X = 2; this.Y += this.row + 3; this.row = 0; } const q = [this.X, this.Y, W, H]; this.X += W + 3; this.row = Math.max(this.row, H); return q; }
  text(t, w, h, { bg = '#1f2a35', color = '#ffffff', font = '800 {s}px "Helvetica Neue", Arial, sans-serif', px = 90, edge = null, align = 'center', pad = 0.14 } = {}) {
    const key = t + w + h + bg + color + font, old = this.seen.get(key); if (old) return old; const H = Math.round(px), W = Math.min(this.size - 6, Math.round(px * w / h)), q = this.area(W, H), x = this.x; x.save(); x.beginPath(); x.rect(...q); x.clip(); x.fillStyle = bg; x.fillRect(...q); if (edge) { x.strokeStyle = edge; x.lineWidth = Math.max(2, H * 0.05); x.strokeRect(q[0] + H * 0.05, q[1] + H * 0.05, W - H * 0.1, H - H * 0.1); }
    const L = t.split('\n'); let s = H * (1 - pad * 2) / L.length; x.font = font.replace('{s}', s); const m = Math.max(...L.map(k => x.measureText(k).width)), room = W - H * pad; if (m > room) { s *= room / m; x.font = font.replace('{s}', s); } x.fillStyle = color; x.textAlign = align; x.textBaseline = 'middle'; L.forEach((k, i) => x.fillText(k, align === 'left' ? q[0] + H * pad * 0.6 : q[0] + W / 2, q[1] + H / 2 + (i - (L.length - 1) / 2) * s * 1.14)); x.restore(); this.seen.set(key, q); return q;
  }
  draw(W, H, f) { const q = this.area(W, H), x = this.x; x.save(); x.beginPath(); x.rect(...q); x.clip(); x.translate(q[0], q[1]); f(x, W, H); x.restore(); return q; }
  /** q = an area of the picture. If `K` is set, the axes of that Kits (at, here, wall) are used. */
  board(q, w, h, x, y, z, yaw = 0, tilt = 0) { const g = new THREE.PlaneGeometry(w, h).toNonIndexed(), a = g.attributes.uv, S = this.size; if (tilt) g.rotateX(tilt); if (yaw) g.rotateY(yaw); g.translate(x, y, z); if (this.K?.m) g.applyMatrix4(this.K.m); for (let i = 0; i < a.count; i++) this.u.push((q[0] + a.getX(i) * q[2]) / S, 1 - (q[1] + (1 - a.getY(i)) * q[3]) / S); this.p.push(...g.attributes.position.array); g.dispose(); return this; }
  put(t, w, h, x, y, z, yaw = 0, o = {}) { return this.board(this.text(t, w, h, o), w, h, x, y, z, yaw, o.tilt); }
  mesh({ day = 0.12, night = 0.7 } = {}) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.computeVertexNormals(); const o = picture(this.c, 1, 1, { day, night }); o.geometry.dispose(); o.geometry = g; return o; }
}
/** Walls with a repeated pattern (boulders, tiles). skin.quad(a, b, c, d, u0, v0, u1, v1): corners against the clock seen from outside, u and v in metres. */
export class Skin {
  constructor() { this.p = []; this.u = []; this.K = null; }
  quad(a, b, c, d, U, V) { const P = [a, b, c, a, c, d], T = [[0, 0], [U, 0], [U, V], [0, 0], [U, V], [0, V]], v = new THREE.Vector3(); P.forEach((p, i) => { v.set(...p); if (this.K?.m) v.applyMatrix4(this.K.m); this.p.push(v.x, v.y, v.z); this.u.push(...T[i]); }); return this; }
  /** Three corners, for gables; UV straight from the wall (x, y). */
  tri(a, b, c) { const v = new THREE.Vector3(); for (const p of [a, b, c]) { v.set(...p); if (this.K?.m) v.applyMatrix4(this.K.m); this.p.push(v.x, v.y, v.z); this.u.push(p[0], p[1]); } return this; }
  wall(L, y0, y1, z = 0) { return this.quad([-L / 2, y0, z], [L / 2, y0, z], [L / 2, y1, z], [-L / 2, y1, z], L, y1 - y0); }
  mesh(size, metres, f, { rough = 0.92 } = {}) {
    const c = document.createElement('canvas'); c.width = c.height = size; f(c.getContext('2d'), size); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 6; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u.map(v => v / metres), 2)); g.computeVertexNormals(); g.computeBoundingSphere();
    const m = new THREE.MeshStandardMaterial({ name: 'Lichtenberg_Skin', map: t, roughness: rough }); m.userData = { outdoor: true }; m.addEventListener('dispose', () => t.dispose()); const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o;
  }
}
/** Boards on two legs with something to read, German headline: all in the Kits and on the Sheet. Stands on its axes, reads towards +z. */
export function infoBoard(K, S, title, { w = 0.9, h = 1.25, bg = '#23303a', color = '#f2efe6', post = '#4a5054' } = {}) { K.metal.box(post, 0.06, 2, 0.06, -w / 2 + 0.05, 0, -0.04).box(post, 0.06, 2, 0.06, w / 2 - 0.05, 0, -0.04).box(post, w, h, 0.03, 0, 0.72, -0.015); S.K = K; const q = S.draw(180, Math.round(180 * h / w), (x, W, H) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); x.fillStyle = color; x.font = '800 19px Arial'; title.split('\n').forEach((t, i) => x.fillText(t, 12, 30 + i * 22, W - 24)); const y = 44 + title.split('\n').length * 22; x.fillStyle = '#8d958f'; x.fillRect(12, y, W - 24, 66); x.fillStyle = '#6a736f'; x.fillRect(20, y + 30, W - 40, 30); x.fillStyle = color; for (let i = 0; i < 7; i++) x.fillRect(12, y + 78 + i * 11, (W - 24) * (i % 3 === 2 ? 0.6 : 0.95), 3); }); S.board(q, w - 0.02, h - 0.02, 0, 0.72 + h / 2, 0.006); return K; }
/** Words that stay long enough to read them: a paper strip low in view, in rooms and outside. card.show(['One.', 'Two.'], 'Headline'); update(dt, eye) every frame. */
export class Card {
  constructor(parent, player) { this.p = player; const c = this.c = document.createElement('canvas'); c.width = 1024; c.height = 300; this.t = new THREE.CanvasTexture(c); this.t.colorSpace = THREE.SRGBColorSpace; this.m = new THREE.MeshBasicMaterial({ name: 'Lichtenberg_Card', map: this.t, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false }); this.m.userData.outdoor = true; this.o = new THREE.Mesh(new THREE.PlaneGeometry(1, 300 / 1024), this.m); this.o.renderOrder = 890; this.o.frustumCulled = false; this.o.visible = false; parent.add(this.o); this.q = []; this.left = 0; }
  show(L, head = '') { this.q = (Array.isArray(L) ? L : [L]).map(t => [t, head]); this.left = 0; this.next(); return this; }
  get on() { return this.left > 0; }
  next() { const n = this.q.shift(); if (!n) { this.o.visible = false; this.left = 0; return; } const [t, head] = n, x = this.c.getContext('2d'), W = 1024, H = 300; x.clearRect(0, 0, W, H); let s = 44, L; do { s -= 2; x.font = `500 ${s}px "Helvetica Neue", Arial, sans-serif`; L = ['']; for (const w of t.split(' ')) { const k = L.length - 1, v = L[k] ? `${L[k]} ${w}` : w; if (x.measureText(v).width > W - 96) L.push(w); else L[k] = v; } } while (L.length * s * 1.28 > (head ? 196 : 244) && s > 22);
    const hh = L.length * s * 1.28 + (head ? 58 : 0) + 48, y0 = H - hh; x.fillStyle = 'rgba(247,244,236,.97)'; x.beginPath(); x.roundRect(4, y0, W - 8, hh - 4, 22); x.fill(); x.fillStyle = '#1b1f22'; x.textBaseline = 'middle'; let y = y0 + 24; if (head) { x.font = '800 30px "Helvetica Neue", Arial, sans-serif'; x.fillStyle = '#a63a26'; x.fillText(head, 48, y + 22, W - 96); y += 56; x.fillStyle = '#1b1f22'; } x.font = `500 ${s}px "Helvetica Neue", Arial, sans-serif`; L.forEach((k, i) => x.fillText(k, 48, y + (i + 0.55) * s * 1.28)); this.t.needsUpdate = true; this.left = Math.max(3.2, 1.6 + t.length / 15); this.o.visible = true; }
  update(dt, eye) { if (!this.o.visible) return; if ((this.left -= dt) <= 0) { this.next(); if (!this.o.visible) return; } const yaw = (this.p?.yaw || 0) + Math.PI, pitch = (this.p?.pitch || 0) - 0.3, d = 1.3, c = Math.cos(pitch); this.o.position.set(eye.x + Math.sin(yaw) * c * d, eye.y + Math.sin(pitch) * d, eye.z + Math.cos(yaw) * c * d); this.o.rotation.set(pitch, yaw + Math.PI, 0, 'YXZ'); this.o.scale.set(0.92, 0.92, 1); }
  drop() { this.o.removeFromParent(); this.o.geometry.dispose(); this.m.dispose(); this.t.dispose(); }
}
