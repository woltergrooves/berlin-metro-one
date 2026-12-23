// Berlin Life — friedenau/lib: building from real outlines (the Skin of our own district Spandau): walls with openings that really go in, bands, roofs. Below: sounds, a seat for the eyes, the note.
// Raw faces are given in CITY metres and moved to the origin of the mark, box() and the rest of the kit take local metres (l() converts). Outlines run with the outside on the right hand.
import * as THREE from 'three';
import { Build, M } from '../kit.js';
import { Ambience } from '../../systems/Ambience.js';

export const PI = Math.PI, TAU = PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
/** The same number for the same place, on every device. */
export const rnd = (a, b = 0, c = 0) => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s); };
export const eur = c => `€${(c / 100).toFixed(2)}`, hhmm = h => `${Math.floor(h)}:${String(Math.floor(h % 1 * 60)).padStart(2, '0')}`;
const area = P => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
export const out = P => (area(P) > 0 ? [...P].reverse() : P);
/** Moves an outline outwards by d (inwards when negative), corners kept sharp. */
export function grow(P, d) { return P.map((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], l = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, m = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, n1 = [-(p[1] - a[1]) / l, (p[0] - a[0]) / l], n2 = [-(b[1] - p[1]) / m, (b[0] - p[0]) / m], k = 1 + n1[0] * n2[0] + n1[1] * n2[1], f = d / Math.max(0.35, k); return [p[0] + (n1[0] + n2[0]) * f, p[1] + (n1[1] + n2[1]) * f]; }); }
/** A frame standing on the ground: u along the front, v inwards. to(u, v) → city metres. */
export function frame(a, b) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), c = (b[0] - a[0]) / l, s = (b[1] - a[1]) / l; return { a, l, c, s, yaw: Math.atan2(-s, c), to: (u, v) => [a[0] + u * c + v * s, a[1] + u * s - v * c] }; }
/** Four corners from a frame: u0…u1 along, v0…v1 inwards. Outside on the right. */
export const rect = (F, u0, u1, v0, v1) => [F.to(u0, v0), F.to(u1, v0), F.to(u1, v1), F.to(u0, v1)];

const COL = new Map(), rgb = c => { let q = COL.get(c); if (!q) { const k = new THREE.Color(c); COL.set(c, (q = [k.r, k.g, k.b])); } return q; };
export class Skin extends Build {
  constructor(ox = 0, oz = 0) { super(); this.ox = ox; this.oz = oz; this.P = []; this.C = []; }
  tri(a, b, c, col) { const { ox, oz } = this; for (const p of [a, b, c]) this.P.push(p[0] - ox, p[1], p[2] - oz); const k = rgb(col); this.C.push(...k, ...k, ...k); return this; }
  /** Counter-clockwise as seen from the front. */
  quad(a, b, c, d, col) { return this.tri(a, b, c, col).tri(a, c, d, col); }
  /** Local place of a city point, for box(), cyl() and the rest of the kit. */
  l(x, z) { return [x - this.ox, z - this.oz]; }
  /** A plain wall from A to B, the outside on the right hand. top: other foot and head outline for battered walls. */
  plain(A, B, y0, y1, col, At = A, Bt = B) { return this.quad([A[0], y0, A[1]], [B[0], y0, B[1]], [Bt[0], y1, Bt[1]], [At[0], y1, At[1]], col); }
  /** Flat top looking up (or down): outline, height, holes. */
  cap(P, y, col, holes = [], down = false) { const V = p => new THREE.Vector2(p[0], p[1]), a = P.map(V), H = holes.map(h => h.map(V)), all = [...P, ...holes.flat()]; for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(a, H)) { const q = [all[i], all[j], all[k]], up = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]) < 0; const t = q.map(p => [p[0], y, p[1]]); if (up !== down) this.tri(t[0], t[1], t[2], col); else this.tri(t[0], t[2], t[1], col); } return this; }
  /** A band that sticks out d round an outline (or along an open line), h high. */
  band(P, y, h, d, col, open = false) { const Q = grow(P, d), n = open ? P.length - 1 : P.length; for (let i = 0; i < n; i++) { const j = (i + 1) % P.length, a = P[i], b = P[j], c = open && i === 0 ? out1(P[0], P[1], d) : Q[i], e = open && j === P.length - 1 ? out1(P[j], P[j - 1], -d) : Q[j]; this.plain(c, e, y, y + h, col); this.quad([c[0], y + h, c[1]], [e[0], y + h, e[1]], [b[0], y + h, b[1]], [a[0], y + h, a[1]], col); this.quad([a[0], y, a[1]], [b[0], y, b[1]], [e[0], y, e[1]], [c[0], y, c[1]], col); if (open && i === 0) this.quad([a[0], y, a[1]], [c[0], y, c[1]], [c[0], y + h, c[1]], [a[0], y + h, a[1]], col); if (open && j === P.length - 1) this.quad([e[0], y, e[1]], [b[0], y, b[1]], [b[0], y + h, b[1]], [e[0], y + h, e[1]], col); } return this; }
  /** A wall with rows of openings. o: n or bay, ww, wh, sill (first sill above y0), sh (storey), rows, head 0 | rise of the arch, deep, col, trim, frame, pane, bars [across, up], skip(i, j), door. */
  wall(glass, A, B, y0, y1, o = {}) {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), { bay = 3.2, ww = 1.2, wh = 1.9, sill = 1, sh = 3.6, head = 0, deep = 0.22, col = '#a0604a', trim = null, frame: fr = '#e8e4da', pane = '#2a333a', bars = [1, 1], skip = null, lintel = true, point = false } = o, n = o.n ?? Math.max(0, Math.round(L / bay)), rows = o.rows ?? Math.max(1, Math.floor((y1 - y0 - sill - wh * 0.6) / sh) + 1); if (L < 0.05) return this;
    if (!n || L < ww + 0.5) return this.plain(A, B, y0, y1, col); const dx = (B[0] - A[0]) / L, dz = (B[1] - A[1]) / L, nx = -dz, nz = dx, p = (u, y, d = 0) => [A[0] + dx * u + nx * d, y, A[1] + dz * u + nz * d], b = L / n, F = (u0, u1, v0, v1, c, d = 0) => { if (u1 - u0 > 0.004 && v1 - v0 > 0.004) this.quad(p(u0, v0, d), p(u1, v0, d), p(u1, v1, d), p(u0, v1, d), c); }, K = head ? (head > ww * 0.35 ? 6 : 4) : 0;
    for (let i = 0; i < n; i++) {
      const m = (i + 0.5) * b, a = m - ww / 2, e = m + ww / 2; F(i * b, a, y0, y1, col); F(e, (i + 1) * b, y0, y1, col); let from = y0;
      for (let j = 0; j < rows; j++) {
        const s = y0 + sill + j * sh, t = s + wh; if (t > y1 - 0.05) break; if (skip?.(i, j, n)) continue; F(a, e, from, s, col); from = t; const D = -deep, arc = K ? Array.from({ length: K + 1 }, (_, k) => { const q = PI * (1 - k / K), c = Math.cos(q); return [m + c * ww / 2, t - head + (point ? (1 - Math.abs(c)) ** 0.62 : Math.sin(q)) * head]; }) : [[a, t], [e, t]], sp = t - head;
        this.quad(p(a, s), p(a, s, D), p(a, sp, D), p(a, sp), col).quad(p(e, s, D), p(e, s), p(e, sp), p(e, sp, D), col).quad(p(a, s), p(e, s), p(e, s, D), p(a, s, D), trim || col); for (let k = 0; k + 1 < arc.length; k++) { const [u0, v0] = arc[k], [u1, v1] = arc[k + 1]; this.quad(p(u0, v0, D), p(u1, v1, D), p(u1, v1), p(u0, v0), col); if (K) { this.quad(p(u0, v0), p(u1, v1), p(u1, t), p(u0, t), col); glass.quad(p(u0, sp, D), p(u1, sp, D), p(u1, v1, D), p(u0, v0, D), pane); } }
        glass.quad(p(a, s, D), p(e, s, D), p(e, sp, D), p(a, sp, D), pane); if (fr) { const w = 0.05, z = D + 0.03; F(a, a + w, s, sp, fr, z); F(e - w, e, s, sp, fr, z); F(a, e, s, s + w, fr, z); for (let k = 1; k <= bars[0]; k++) F(a + ww * k / (bars[0] + 1) - w / 2, a + ww * k / (bars[0] + 1) + w / 2, s, sp + head * 0.8, fr, z); for (let k = 1; k <= bars[1]; k++) F(a, e, s + (sp - s) * (k + (bars[1] === 1 ? 0.35 : 0)) / (bars[1] + 1) - w / 2, s + (sp - s) * (k + (bars[1] === 1 ? 0.35 : 0)) / (bars[1] + 1) + w / 2, fr, z); }
        if (trim) { this.quad(p(a - 0.1, s - 0.14, 0.09), p(e + 0.1, s - 0.14, 0.09), p(e + 0.1, s, 0.09), p(a - 0.1, s, 0.09), trim).quad(p(a - 0.1, s, 0.09), p(e + 0.1, s, 0.09), p(e + 0.1, s), p(a - 0.1, s), trim); if (lintel) for (let k = 0; k + 1 < arc.length; k++) { const [u0, v0] = arc[k], [u1, v1] = arc[k + 1], g = K ? 0.22 : 0.2, q = K ? (u, v) => { const l = Math.hypot(u - m, (v - sp) * ww / 2 / head) || 1; return [u + (u - m) / l * g, v + Math.max(0.12, (v - sp) / head) * g]; } : (u, v) => [u + (u < m ? -0.1 : 0.1), v + g], c = q(u0, v0), f = q(u1, v1); this.quad(p(u0, v0, 0.03), p(u1, v1, 0.03), p(f[0], f[1], 0.03), p(c[0], c[1], 0.03), trim); } }
      } F(a, e, from, y1, col);
    } return this;
  }
  /** All sides of an outline. o.sides(i, L) → options for that side, or null for a plain one. */
  house(glass, P, y0, y1, o = {}) { P = out(P); P.forEach((a, i) => { const b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), s = o.sides ? o.sides(i, L, a, b) : o; if (s === null) this.plain(a, b, y0, y1, o.col || '#a0604a'); else this.wall(glass, a, b, y0, y1, s === o ? o : { ...o, ...s }); }); return this; }
  /** Roof on four corners (0→1 the long side): hip = how far the ridge ends lie inside (0 = gables), over = eaves. */
  roof(R, y, h, { hip = 0, over = 0.5, col = '#8a4432', wall = '#a0604a', ridge = null } = {}) {
    R = out(R); if (Math.hypot(R[1][0] - R[0][0], R[1][1] - R[0][1]) < Math.hypot(R[2][0] - R[1][0], R[2][1] - R[1][1])) R = [R[1], R[2], R[3], R[0]]; const Q = grow(R, over), M = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], e0 = M(Q[3], Q[0]), e1 = M(Q[1], Q[2]), L = Math.hypot(e1[0] - e0[0], e1[1] - e0[1]), t = hip / L, r0 = [mix(e0[0], e1[0], t), mix(e0[1], e1[1], t)], r1 = [mix(e1[0], e0[0], t), mix(e1[1], e0[1], t)], g = y - over * h / (Math.hypot(R[2][0] - R[1][0], R[2][1] - R[1][1]) / 2), V = (p, q) => [p[0], q, p[1]], T = y + h;
    this.quad(V(Q[0], g), V(Q[1], g), V(r1, T), V(r0, T), col).quad(V(Q[2], g), V(Q[3], g), V(r0, T), V(r1, T), col); if (hip) this.tri(V(Q[1], g), V(Q[2], g), V(r1, T), col).tri(V(Q[3], g), V(Q[0], g), V(r0, T), col); else { const m0 = M(R[3], R[0]), m1 = M(R[1], R[2]); this.tri(V(R[1], y), V(R[2], y), V(m1, T - 0.1), wall).tri(V(R[3], y), V(R[0], y), V(m0, T - 0.1), wall); for (const [a, b, r, s] of [[Q[1], Q[2], r1, 1], [Q[3], Q[0], r0, 1]]) this.quad(V(a, g), V(r, T), V(r, T - 0.28), V(a, g - 0.28), col).quad(V(r, T), V(b, g), V(b, g - 0.28), V(r, T - 0.28), col); }
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.plain(Q[i], Q[j], g - 0.22, g, ridge || col); this.quad(V(R[i], g - 0.22), V(R[j], g - 0.22), V(Q[j], g - 0.22), V(Q[i], g - 0.22), ridge || col); } return this;
  }
  /** Steep lower part up to an inset outline, flat on top: a mansard on any outline. */
  slope(P, y, h, d, col) { P = out(P); const Q = grow(P, -d); P.forEach((a, i) => { const j = (i + 1) % P.length, b = P[j]; this.quad([a[0], y, a[1]], [b[0], y, b[1]], [Q[j][0], y + h, Q[j][1]], [Q[i][0], y + h, Q[i][1]], col); }); return Q; }
  get tris() { return this.P.length / 9 + this.g.reduce((n, g) => n + g.attributes.position.count / 3, 0); }
  mesh(m, shadow = true) { if (this.P.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.P), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.C), 3)); g.computeVertexNormals(); this.g.push(g); this.P = []; this.C = []; } return super.mesh(m, shadow); }
}
const out1 = (p, q, d) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [p[0] - (q[1] - p[1]) / l * d, p[1] + (q[0] - p[0]) / l * d]; };


export const near = (x, z, p, r) => (x - p[0]) ** 2 + (z - p[1]) ** 2 < r * r;
/** A line of points on the ground: { P, L, at(s) → { x, z, dx, dz } }. */
export function along(P) { const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const L = S[S.length - 1]; return { P, L, at(s) { s = clamp(s, 0, L); let i = 1; while (i < P.length - 1 && S[i] < s) i++; const l = S[i] - S[i - 1] || 1, k = (s - S[i - 1]) / l, dx = (P[i][0] - P[i - 1][0]) / l, dz = (P[i][1] - P[i - 1][1]) / l; return { x: P[i - 1][0] + dx * l * k, z: P[i - 1][1] + dz * l * k, dx, dz }; }, find(x, z) { let b = [1e9, 0]; for (let i = 1; i < P.length; i++) { const l = S[i] - S[i - 1] || 1, dx = (P[i][0] - P[i - 1][0]) / l, dz = (P[i][1] - P[i - 1][1]) / l, k = clamp((x - P[i - 1][0]) * dx + (z - P[i - 1][1]) * dz, 0, l), d = Math.hypot(P[i - 1][0] + dx * k - x, P[i - 1][1] + dz * k - z); if (d < b[0]) b = [d, S[i - 1] + k]; } return { d: b[0], s: b[1] }; } }; }
export const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
/** Stone, glass and metal of one mark, already with its origin; done(g) adds them. */
export function kits(m) { const k = new Skin(m.x, m.z), w = new Skin(m.x, m.z), e = new Skin(m.x, m.z); return { k, w, e, done(g, stone = M.stone()) { for (const [q, mat, sh] of [[k, stone, true], [w, M.glass(), false], [e, M.metal(), true]]) if (q.P.length || q.g.length) g.add(q.mesh(mat, sh)); } }; }
/** Box in city metres. */
export const cbox = (k, col, w, h, d, x, y, z, yaw = 0) => { const [a, b] = k.l(x, z); return k.box(col, w, h, d, a, y, b, yaw); };
// ── Sounds, all worked out here. Without the audio of the city everything stays silent and works all the same. ──
let hiss = null; const buf = c => { if (hiss?.sampleRate === c.sampleRate) return hiss; const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); let s = 1; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823 - 1; } return (hiss = b); };
/** Noise through a filter, from now + at, len seconds, to = the pitch it slides to. */
export function noise(hz, len, vol, { at = 0, q = 1, type = 'bandpass', rise = 0.005, to = 0 } = {}) { const c = Ambience.ctx; if (!c) return; const t = c.currentTime + at, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = buf(c); s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(hz, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + rise); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f).connect(g).connect(Ambience.master); s.start(t, (hz % 7) / 5); s.stop(t + len + 0.05); }
export function tone(hz, len, vol, { at = 0, type = 'sine', to = 0 } = {}) { const c = Ambience.ctx; if (!c) return; const t = c.currentTime + at, s = c.createOscillator(), g = c.createGain(); s.type = type; s.frequency.setValueAtTime(hz, t); if (to) s.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(g).connect(Ambience.master); s.start(t); s.stop(t + len + 0.05); }
/** A noise that stays until stop(): set(volume, pitch). */
export function hum(hz, q = 0.7) { const c = Ambience.ctx; if (!c) return { set() {}, stop() {} }; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = buf(c); s.loop = true; f.type = 'bandpass'; f.Q.value = q; f.frequency.value = hz; g.gain.value = 0; s.connect(f).connect(g).connect(Ambience.master); s.start(); return { set(v, p = hz) { g.gain.setTargetAtTime(v, c.currentTime, 0.12); f.frequency.setTargetAtTime(p, c.currentTime, 0.15); }, stop() { g.gain.setTargetAtTime(0, c.currentTime, 0.2); s.stop(c.currentTime + 1); } }; }

/** Eyes that go somewhere: ride(act, button) with act.f(t) → { x, y, z, turn, pitch, end } in city metres; button() is what the yellow button says meanwhile. */
export function rider(ctx) {
  const me = ctx.game.player; const ride = (act, button) => { const G = ctx.ground(); if (!G.friedenauAt) { const own = G.at.bind(G); G.friedenauAt = true; G.at = (x, z) => { const b = G.act?.friedenau?.(); return b ? { ...b, hold: true } : own(x, z); }; } me.pitch = 0; me.__speed = 0; act.t = 0; act.x = act.z = act.yaw = 0; act.friedenau = button; G.act = act; return act; };
  const stick = () => { const i = me.input; return [clamp(i?.moveX || 0, -1, 1), clamp(i?.moveY || 0, -1, 1)]; };
  /** Sit and look along yaw (0 = south, as figures stand). Walking off ends it. */
  const sit = (x, z, yaw, h, button) => { let push = 0, end = false; return ride({ n: 'fn-bench', f: () => { push = Math.hypot(...stick()) > 0.5 ? push + 0.03 : 0; if (push > 0.5) end = true; return { x, y: h, z, turn: yaw, end }; } }, () => button(() => { end = true; })); };
  return { me, ride, stick, sit };
}
/** Indoors the title of the city is switched off, so a room brings its own note: a paper strip in the lower half of the picture. note.say(who, text, seconds) · note.update(eye) once a frame. */
export class Note {
  constructor(room, ctx) {
    const k = room.kit; this.me = ctx.game.player; this.t = 0; this.tex = k.tex(1024, 320, () => {}); this.m = k.mat({ map: this.tex, transparent: true, depthTest: false, depthWrite: false, opacity: 0 }, true); this.o = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.169), this.m); k.geos.push(this.o.geometry); this.o.renderOrder = 1000; this.o.frustumCulled = false; this.o.visible = false; this.o.userData.keep = true; room.group.add(this.o);
  }
  say(who, text, s = 0) {
    const c = this.tex.image, x = c.getContext('2d'), F = '"Helvetica Neue",Helvetica,Arial,sans-serif'; x.clearRect(0, 0, 1024, 320); let z = 40, L; do { z -= 2; x.font = `500 ${z}px ${F}`; L = []; let q = ''; for (const w of text.split(' ')) { const t = q ? q + ' ' + w : w; if (x.measureText(t).width > 950 && q) { L.push(q); q = w; } else q = t; } L.push(q); } while (L.length * z * 1.24 > (who ? 236 : 290) && z > 24);
    const top = who ? 54 : 0, h = top + 26 + L.length * z * 1.24; x.fillStyle = 'rgba(250,247,238,.96)'; x.fillRect(0, 0, 1024, h); if (who) { x.fillStyle = '#f0c419'; x.fillRect(0, 0, 1024, top); x.fillStyle = '#16181c'; x.font = `800 32px ${F}`; x.fillText(who, 34, 38); } x.fillStyle = '#16181c'; x.font = `500 ${z}px ${F}`; L.forEach((l, i) => x.fillText(l, 34, top + z * 1.05 + 6 + i * z * 1.24)); this.tex.needsUpdate = true; this.t = s || Math.max(4.5, text.length * 0.062); this.text = text;
  }
  get on() { return this.t > 0; }
  hide() { this.t = 0; }
  update(dt, eye) { this.t -= dt; this.m.opacity += ((this.t > 0 ? 1 : 0) - this.m.opacity) * Math.min(1, dt * 7); this.o.visible = this.m.opacity > 0.02; if (!this.o.visible) return; const p = this.me, a = p.pitch || 0, c = Math.cos(a), s = Math.sin(a), r = 0.8, d = -0.2; const fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw); this.o.position.set(eye.x + fx * (c * r - s * d), eye.y + s * r + c * d, eye.z + fz * (c * r - s * d)); this.o.rotation.set(a, p.yaw, 0, 'YXZ'); }
}
export { THREE, M };
