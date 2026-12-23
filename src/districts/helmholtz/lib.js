// Berlin Life — helmholtz/lib: the small sums of this quarter, a wall of the survey to hang things on (Face), pots of material (Pots), and an act with a button of its own.
import { Build, M, THREE } from '../kit.js';

export const PI = Math.PI, TAU = PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
/** The same number for the same place, on every device. */
export const rnd = (a, b = 0, c = 0) => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s); };
export const eur = c => `€${(c / 100).toFixed(2)}`, near = (x, z, p, r) => Math.hypot(x - p[0], z - p[1]) < r, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export const tint = (c, k, add = 0) => '#' + new THREE.Color(c).multiplyScalar(k).addScalar(add).getHexString();

/** A front of the survey from a to b (the street lies on the left hand of a → b), h high. s runs from a to b, d = metres into the street. */
export class Face {
  constructor(a, b, h, rows, bays, col, ox = 0, oz = 0) {
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); Object.assign(this, { a, b, h, rows, bays, col, ox, oz, L, tx: dx / L, tz: dz / L, nx: dz / L, nz: -dx / L, sh: h / rows, bw: L / bays }); this.yaw = Math.atan2(this.nx, this.nz);
  }
  /** City point. */
  p(s, d = 0) { return [this.a[0] + this.tx * s + this.nx * d, this.a[1] + this.tz * s + this.nz * d]; }
  /** Sets the kits so that x = along the wall (to the left as seen from the street), y up, z = into the street, at s. */
  set(s, kits, y = 0, d = 0) { const [x, z] = this.p(s, d); for (const k of kits) k.at(x - this.ox, y, z - this.oz, this.yaw); return this; }
}
/** Boxes on a wall: nobody sees their back, and what sticks out less than a hand shows only its front (z looks into the street). */
export class Flat extends Build { box(col, w, h, d, x = 0, y = 0, z = 0, ry = 0) { const g = new THREE.BoxGeometry(w, h, d), I = [...g.index.array], f = n => I.slice(n * 6, n * 6 + 6); g.setIndex([...f(4), ...(d < 0.09 ? [] : [...f(0), ...f(1), ...f(3)]), ...(d < 0.16 ? [] : f(2))]); return this.add(g, col, x, y + h / 2, z, ry); } }
/** One Build per material: P.s stone, P.w plain, P.m metal, P.g glass (lit at night), P.l lamps. into(group) makes the meshes. */
export class Pots {
  constructor(Kind = Build) { for (const k of 'swmgl') this[k] = new Kind(); }
  get all() { return [this.s, this.w, this.m, this.g, this.l]; }
  at(...a) { for (const k of this.all) k.at(...a); return this; }
  into(g, shadow = true) { const L = [['s', M.stone], ['w', M.plain], ['m', M.metal], ['g', M.glass], ['l', M.glow]]; for (const [k, f] of L) if (this[k].g.length) { const o = this[k].at().mesh(f(), shadow && k !== 'l'); g.add(o); } return g; }
}
/** Throws a group away. */
export function drop(g) { g.removeFromParent(); g.traverse(o => { if (o.isMesh || o.isInstancedMesh) { o.geometry?.dispose(); if (o.material && !o.material.userData?.shared) o.material.dispose(); if (o.isInstancedMesh) o.dispose(); } }); }

/** Several signs on one sheet, one draw call: add(text | (x, w, h) => {}, w, h, x, y, z, yaw, { bg, color, border, font }). */
export class Sheet {
  constructor() { this.L = []; }
  add(text, w, h, x, y, z, yaw = 0, o = {}) { this.L.push({ text, w, h, x, y, z, yaw, o }); return this; }
  mesh(picture, { size = 1024, px = 150, day = 0.1, night = 0.45 } = {}) {
    if (!this.L.length) return new THREE.Group(); let s = px, rows; const fit = k => { let x = 0, y = 0, r = 0; for (const q of this.L) { q.cw = Math.min(size - 4, Math.ceil(q.w * k * (q.o.big || 1))); q.ch = Math.ceil(q.cw / q.w * q.h); if (x + q.cw + 2 > size) { x = 0; y += r + 2; r = 0; } q.cx = x; q.cy = y; x += q.cw + 2; r = Math.max(r, q.ch); } return y + r; };
    this.L.sort((a, b) => b.h * (b.o.big || 1) - a.h * (a.o.big || 1)); while ((rows = fit(s)) > size) s *= 0.94; const c = document.createElement('canvas'); c.width = size; c.height = Math.min(size, 2 ** Math.ceil(Math.log2(rows))); const x = c.getContext('2d'), P = [], T = [], N = [];
    for (const q of this.L) {
      const { bg = '#efe6d2', color = '#2b2219', border = null, font = '700 {s}px Georgia, serif', pad = 0.14 } = q.o; x.save(); x.translate(q.cx, q.cy); x.beginPath(); x.rect(0, 0, q.cw, q.ch); x.clip(); x.fillStyle = bg; x.fillRect(0, 0, q.cw, q.ch); if (border) { x.strokeStyle = border; x.lineWidth = Math.max(1.5, q.ch * 0.03); const i = x.lineWidth * 1.4; x.strokeRect(i, i, q.cw - i * 2, q.ch - i * 2); }
      if (typeof q.text === 'function') q.text(x, q.cw, q.ch); else { const L = q.text.split('\n'); let f = q.ch * (1 - pad * 2) / L.length; x.font = font.replace('{s}', f); const m = Math.max(...L.map(t => x.measureText(t).width)); if (m > q.cw * 0.88) { f *= q.cw * 0.88 / m; x.font = font.replace('{s}', f); } x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; L.forEach((t, i) => x.fillText(t, q.cw / 2, q.ch / 2 + (i - (L.length - 1) / 2) * f * 1.18)); } x.restore();
      const cy = Math.cos(q.yaw), sy = Math.sin(q.yaw), v = (a, b) => [q.x + a * q.w / 2 * cy, q.y + b * q.h / 2, q.z - a * q.w / 2 * sy], u0 = (q.cx + 0.5) / size, u1 = (q.cx + q.cw - 0.5) / size, t0 = 1 - (q.cy + 0.5) / c.height, t1 = 1 - (q.cy + q.ch - 0.5) / c.height; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { P.push(...v(a, b)); T.push(a < 0 ? u0 : u1, b < 0 ? t1 : t0); N.push(sy, 0, cy); }
    }
    const m = picture(c, 1, 1, { day, night }), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); m.geometry.dispose(); m.geometry = g; m.receiveShadow = true; return m;
  }
}

/** Your eyes go somewhere and the yellow button stays with us: act.hh() → { text, fn } while it lasts. now() → the act or null. */
export class Seat {
  constructor(ctx) { this.ctx = ctx; this.act = null; }
  take(act) { const G = this.ctx.ground(), me = this.ctx.game.player; if (!G) return null; if (!G.hhAt) { const own = G.at.bind(G); G.hhAt = true; G.at = (x, z) => { const b = G.act?.hh?.(); return b ? { hold: true, ...b } : own(x, z); }; } me.pitch = 0; me.__speed = 0; act.t = 0; act.x ??= 0; act.z ??= 0; act.yaw ??= 0; G.act = act; this.act = act; return act; }
  now() { if (this.act && this.ctx.ground()?.act !== this.act) { const a = this.act; this.act = null; a.done?.(); } return this.act; }
  leave() { const a = this.act; if (!a) return; this.act = null; if (this.ctx.ground()?.act === a) this.ctx.ground().stop?.(); a.done?.(); }
}
/** Which way do you look: the angle between your eyes and a point. */
export const off = (yaw, x, z, X, Z) => Math.abs(wrap(Math.atan2(-(X - x), -(Z - z)) - yaw));
/** Walls round things that only stand here for some hours. S = the stream; a rectangle is [x, z, yaw, u0, v0, u1, v1], u along it, v to its front. They come only when nobody stands inside, and go with rest(). */
export class Hold {
  constructor(S) { this.S = S; this.M = new Map(); }
  set(key, on, r, px, pz) {
    let o = this.M.get(key); if (!on) { if (o?.on) { o.on = false; for (const e of o.L) if (e.q) e.q[0] = e.q[2] = 1e9; } return; } const [x, z, yaw, u0, v0, u1, v1] = r, c = Math.cos(yaw), s = Math.sin(yaw); if (!o?.on) { const dx = px - x, dz = pz - z, u = dx * c - dz * s, v = dx * s + dz * c; if (u > u0 - 0.45 && u < u1 + 0.45 && v > v0 - 0.45 && v < v1 + 0.45) return; }
    if (!o) { const P = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => [x + c * u + s * v, z - s * u + c * v]); this.M.set(key, o = { on: false, L: P.map((p, i) => ({ c: [...p, ...P[(i + 1) % 4]], q: null, tile: null })) }); }
    for (const e of o.L) { const t = this.S.tileAt(e.c[0], e.c[1]); if (!t?.done) continue; if (e.tile !== t) { e.q = this.S.block(...e.c); e.tile = e.q ? t : null; } else if (!o.on) Object.assign(e.q, e.c); } o.on = true;
  }
  rest() { for (const k of this.M.keys()) this.set(k, false); }
}
