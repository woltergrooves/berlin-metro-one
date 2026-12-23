// Berlin Life — Adlershof/lib: walls along surveyed lines (Kits), tubes along a line (tube), all lettering of a building on one sheet (Sheet), windows, railings,
// boards to read, words that stay long enough (Card), eyes that go somewhere (rider), the few sounds this district makes itself (Snd).
//   const K = new Kits(cx, cz); K.ring([[x, z], …], (L, K, i) => K.stone.box(…)); K.into(group)
// In wall() and ring(): local x runs along the wall from −L/2 to L/2, z = 0 is the wall, +z is outside. Points in city metres; cx, cz = where the mark stands.
import { Build, M, THREE, picture } from '../kit.js';
import { Ambience } from '../../systems/Ambience.js';

export const TAU = Math.PI * 2;
/** The same number for the same place, on every device. */
export const rnd = (a, b = 0, c = 0) => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s); };
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
export const of = (L, r) => L[Math.floor(r * L.length) % L.length];

export class Kits {
  constructor(cx, cz) { this.cx = cx; this.cz = cz; for (const k of Kits.all) this[k] = new Build(); this.m = null; }
  at(x, y = 0, z = 0, yaw = 0) { for (const k of Kits.all) this[k].at(x, y, z, yaw); this.m = x === undefined ? null : new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z); return this; }
  p([x, z]) { return [x - this.cx, z - this.cz]; }
  here(x, z, yaw, f, y = 0) { this.at(x - this.cx, y, z - this.cz, yaw); f(this); return this.at(); }
  wall(A, B, f) { const dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz); if (L < 0.05) return this; this.at((A[0] + B[0]) / 2 - this.cx, 0, (A[1] + B[1]) / 2 - this.cz, Math.atan2(-dz, dx)); f(L, this); return this.at(); }
  line(P, f) { for (let i = 1; i < P.length; i++) this.wall(P[i - 1], P[i], (L, K) => f(L, K, i - 1)); return this; }
  /** Every wall of a closed outline, whichever way round it is written. */
  ring(P, f) { let a = 0; for (let i = 0; i < P.length; i++) { const [x, z] = P[i], [u, v] = P[(i + 1) % P.length]; a += x * v - u * z; } const Q = a > 0 ? [...P].reverse() : P; for (let i = 0; i < Q.length; i++) this.wall(Q[i], Q[(i + 1) % Q.length], (L, K) => f(L, K, i, Q[i], Q[(i + 1) % Q.length])); return this; }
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
/** Boards on two legs with something to read, German headline: all in the Kits and on the Sheet. Stands on its axes, reads towards +z. */
export function infoBoard(K, S, title, { w = 0.9, h = 1.25, bg = '#23303a', color = '#f2efe6', post = '#4a5054' } = {}) { K.metal.box(post, 0.06, 2, 0.06, -w / 2 + 0.05, 0, -0.04).box(post, 0.06, 2, 0.06, w / 2 - 0.05, 0, -0.04).box(post, w, h, 0.03, 0, 0.72, -0.015); S.K = K; const q = S.draw(180, Math.round(180 * h / w), (x, W, H) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); x.fillStyle = color; x.font = '800 19px Arial'; title.split('\n').forEach((t, i) => x.fillText(t, 12, 30 + i * 22, W - 24)); const y = 44 + title.split('\n').length * 22; x.fillStyle = '#8d958f'; x.fillRect(12, y, W - 24, 66); x.fillStyle = '#6a736f'; x.fillRect(20, y + 30, W - 40, 30); x.fillStyle = color; for (let i = 0; i < 7; i++) x.fillRect(12, y + 78 + i * 11, (W - 24) * (i % 3 === 2 ? 0.6 : 0.95), 3); }); S.board(q, w - 0.02, h - 0.02, 0, 0.72 + h / 2, 0.006); return K; }
/** Words that stay long enough to read them: a paper strip low in view, in rooms and outside. card.show(['One.', 'Two.'], 'Headline'); update(dt, eye) every frame. */
export class Card {
  constructor(parent, player) { this.p = player; const c = this.c = document.createElement('canvas'); c.width = 1024; c.height = 300; this.t = new THREE.CanvasTexture(c); this.t.colorSpace = THREE.SRGBColorSpace; this.m = new THREE.MeshBasicMaterial({ name: 'Adlershof_Card', map: this.t, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false }); this.m.userData.outdoor = true; this.o = new THREE.Mesh(new THREE.PlaneGeometry(1, 300 / 1024), this.m); this.o.renderOrder = 890; this.o.frustumCulled = false; this.o.visible = false; parent.add(this.o); this.q = []; this.left = 0; }
  show(L, head = '') { this.q = (Array.isArray(L) ? L : [L]).map(t => [t, head]); this.left = 0; this.next(); return this; }
  get on() { return this.left > 0; }
  next() { const n = this.q.shift(); if (!n) { this.o.visible = false; this.left = 0; return; } const [t, head] = n, x = this.c.getContext('2d'), W = 1024, H = 300; x.clearRect(0, 0, W, H); let s = 44, L; do { s -= 2; x.font = `500 ${s}px "Helvetica Neue", Arial, sans-serif`; L = ['']; for (const w of t.split(' ')) { const k = L.length - 1, v = L[k] ? `${L[k]} ${w}` : w; if (x.measureText(v).width > W - 96) L.push(w); else L[k] = v; } } while (L.length * s * 1.28 > (head ? 196 : 244) && s > 22);
    const hh = L.length * s * 1.28 + (head ? 58 : 0) + 48, y0 = H - hh; x.fillStyle = 'rgba(247,244,236,.97)'; x.beginPath(); x.roundRect(4, y0, W - 8, hh - 4, 22); x.fill(); x.fillStyle = '#1b1f22'; x.textBaseline = 'middle'; let y = y0 + 24; if (head) { x.font = '800 30px "Helvetica Neue", Arial, sans-serif'; x.fillStyle = '#a63a26'; x.fillText(head, 48, y + 22, W - 96); y += 56; x.fillStyle = '#1b1f22'; } x.font = `500 ${s}px "Helvetica Neue", Arial, sans-serif`; L.forEach((k, i) => x.fillText(k, 48, y + (i + 0.55) * s * 1.28)); this.t.needsUpdate = true; this.left = Math.max(3.2, 1.6 + t.length / 15); this.o.visible = true; }
  update(dt, eye) { if (!this.o.visible) return; if ((this.left -= dt) <= 0) { this.next(); if (!this.o.visible) return; } const yaw = (this.p?.yaw || 0) + Math.PI, pitch = (this.p?.pitch || 0) - 0.3, d = 1.3, c = Math.cos(pitch); this.o.position.set(eye.x + Math.sin(yaw) * c * d, eye.y + Math.sin(pitch) * d, eye.z + Math.cos(yaw) * c * d); this.o.rotation.set(pitch, yaw + Math.PI, 0, 'YXZ'); this.o.scale.set(0.92, 0.92, 1); }
  drop() { this.o.removeFromParent(); this.o.geometry.dispose(); this.m.dispose(); this.t.dispose(); }
}

/** A tube along a line of points [x, y, z], cut at an angle in every corner: r wide, n sides; ribs every `rib` metres. Colour per piece from col(i). inside = seen from within. */
export function tube(b, P, r, { n = 36, col = () => '#a9a59b', inside = false, step = 3.4, rib = null, bump = 0.07, seam = null } = {}) {
  const V = P.map(p => new THREE.Vector3(...p)), up = new THREE.Vector3(0, 1, 0), rings = [], cut = (at, dir, q) => { const side = new THREE.Vector3().crossVectors(up, dir).normalize(), out = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, p = at.clone().addScaledVector(side, Math.cos(a) * r).addScaledVector(up, Math.sin(a) * r); if (q) p.addScaledVector(dir, q.clone().sub(p).dot(q.m) / dir.dot(q.m)); out.push(p); } return out; };
  for (let k = 1; k < V.length; k++) { const A = V[k - 1], B = V[k], d = B.clone().sub(A), L = d.length(); d.normalize(); const m = Math.max(1, Math.round(L / step)); const plane = (at, e) => { if (!e) return null; const q = at.clone(); q.m = d.clone().add(e).normalize(); return q; }, pa = plane(A, k > 1 ? A.clone().sub(V[k - 2]).normalize() : null), pb = plane(B, k < V.length - 1 ? V[k + 1].clone().sub(B).normalize() : null); const a = cut(A, d, pa), z = cut(B, d, pb); for (let j = 0; j <= m; j++) { const t = j / m; rings.push([a.map((p, i) => p.clone().lerp(z[i], t)), j === 0]); } }
  for (let j = 1; j < rings.length; j++) { if (rings[j][1]) continue; const a = rings[j - 1][0], z = rings[j][0], pos = []; for (let i = 0; i < n; i++) { const i2 = (i + 1) % n, q = [a[i], z[i], z[i2], a[i], z[i2], a[i2]]; if (!inside) q.reverse(); for (const v of q) pos.push(v.x, v.y, v.z); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); b.add(g, col(j)); if (seam) for (let i = 0; i < n; i += 4) b.bar(seam, [a[i].x, a[i].y, a[i].z], [z[i].x, z[i].y, z[i].z], bump * 0.6); if (rib) { const c = new THREE.Vector3(); a.forEach(v => c.addScaledVector(v, 1 / n)); for (let i = 0; i < n; i++) { const o = v => { const w = v.clone().sub(c); return v.clone().addScaledVector(w.normalize(), inside ? -bump * 0.4 : bump * 0.4); }, u = o(a[i]), w = o(a[(i + 1) % n]); b.bar(rib, [u.x, u.y, u.z], [w.x, w.y, w.z], bump, bump); } } }
}
/** Your eyes go somewhere and the yellow button says something of its own (the act of CityPlaces). */
export function rider(ctx) { const me = ctx.game.player; return (act, button) => { const G = ctx.ground(); if (!G.adlershofAt) { const at = G.at.bind(G); G.adlershofAt = true; G.at = (x, z) => { const b = G.act?.adlershof?.(); return b ? { ...b, hold: true } : at(x, z); }; } me.pitch = 0; me.__speed = 0; act.t = 0; act.x ??= 0; act.z ??= 0; act.yaw ??= 0; act.adlershof = button; G.act = act; return act; }; }

// ── Sounds, worked out here ──
let noise = null; const hiss = c => { if (noise && noise.sampleRate === c.sampleRate) return noise; const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); let s = 7; for (let i = 0; i < d.length; i++) { s = s * 16807 % 2147483647; d[i] = s / 1073741823 - 1; } return (noise = b); };
/** Noise through a filter: hertz, sharpness, seconds, volume, when, type, rise. */
function n(hz, q, len, vol, at = 0, type = 'bandpass', rise = 0.002) { const c = Ambience.ctx; if (!c) return; const t = c.currentTime + at, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = hiss(c); s.loop = true; b.type = type; b.frequency.value = hz; b.Q.value = q; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + rise); g.gain.exponentialRampToValueAtTime(0.0001, t + rise + len); s.connect(b).connect(g).connect(Ambience.master); s.start(t); s.stop(t + rise + len + 0.05); }
/** One tone. */
function o(hz, len, vol, at = 0, type = 'sine', to = 0) { const c = Ambience.ctx; if (!c) return; const t = c.currentTime + at, s = c.createOscillator(), g = c.createGain(); s.type = type; s.frequency.setValueAtTime(hz, t); if (to) s.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(g).connect(Ambience.master); s.start(t); s.stop(t + len + 0.05); }
export const Snd = {
  step: i => { n(i % 2 ? 1500 : 1300, 1.2, 0.05, 0.14); n(420, 1, 0.08, 0.16); }, gust: v => n(420, 0.6, 2.2, 0.1 * v, 0, 'bandpass', 0.9), slate: () => { n(2300, 0.8, 0.05, 0.5); n(700, 1, 0.07, 0.4); }, bell: () => { for (const [f, v] of [[1180, 0.1], [2370, 0.05]]) o(f, 0.9, v); }, off: () => { o(660, 0.16, 0.08); o(440, 0.3, 0.08, 0.17); }, rustle: () => n(3400, 0.7, 0.25, 0.06, 0, 'bandpass', 0.06), whoosh: () => n(900, 0.8, 0.5, 0.08, 0, 'bandpass', 0.12), thud: () => { n(240, 1.2, 0.14, 0.25); o(80, 0.18, 0.18, 0, 'triangle', 50); }, coin: () => { for (let i = 0; i < 3; i++) o(2600 + i * 410, 0.14, 0.05, i * 0.07); },
  /** A clap in a tube of concrete: it runs to the far bend and comes back, five times. */
  echo: (hz = 0) => { for (let k = 0; k < 7; k++) { const v = 0.34 * Math.exp(-k * 0.42); if (hz) { o(hz, 0.5, v * 0.5, k * 0.34, 'triangle', hz * 0.99); o(hz * 2, 0.3, v * 0.12, k * 0.34); } else n(1500 - k * 130, 0.8, 0.07 + k * 0.03, v, k * 0.34); } },
};
