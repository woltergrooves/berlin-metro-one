// Berlin Life — graefekiez/lib: walls worked out by hand, one set of buckets per material, brick, water, a few sounds made on the spot, a ride that brings its own button.
//   const K = new Kits(x, z); K.s.quad(…) … ; K.into(group)        everything in metres from the middle (x, z) of the mark
//   s stone and plaster · b brick · p painted · g window glass · m iron · l lamps
import { Build, M, THREE } from '../kit.js';
import { U } from '../../city/CityMaterials.js';
import { Ambience } from '../../systems/Ambience.js';

export const PI = Math.PI, TAU = PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/** The same number for the same place and day, on every device. */
export const rnd = (a, b = 0, c = 0) => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s); };
export const near = (x, z, p, r) => Math.hypot(x - p[0], z - p[1]) < r;
export const inside = (P, x, z) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) r = !r; return r; };
/** Most streets here run 25 degrees off the map. */
export const YAW = -25 * PI / 180;
/** Darker or lighter by a factor. */
export const shade = (c, k) => '#' + [1, 3, 5].map(i => Math.round(clamp(parseInt(c.slice(i, i + 2), 16) * k, 0, 255)).toString(16).padStart(2, '0')).join('');

export class Works extends Build {
  constructor() { super(); this.q = new Map(); }
  tri(col, a, b, c) { let L = this.q.get(col); if (!L) this.q.set(col, (L = [])); if (this.m) { const v = new THREE.Vector3(); for (const p of [a, b, c]) { v.set(p[0], p[1], p[2]).applyMatrix4(this.m); L.push(v.x, v.y, v.z); } } else L.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); return this; }
  /** Corners counter-clockwise as seen from the front. */
  quad(col, a, b, c, d) { return this.tri(col, a, b, c).tri(col, a, c, d); }
  /** A flat outline [[x, z], …] at height y. */
  flat(col, P, y, up = true) { const V = P.map(p => new THREE.Vector2(p[0], p[1])); for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(V, [])) { const a = P[i], b = P[j], c = P[k], u = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0, q = u === up ? [a, b, c] : [a, c, b]; this.tri(col, ...q.map(p => [p[0], y, p[1]])); } return this; }
  mesh(mat, shadow = true) { const m = this.m; this.m = null; for (const [col, L] of this.q) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(L), 3)); g.computeVertexNormals(); this.add(g, col); } this.q.clear(); this.m = m; return super.mesh(mat, shadow); }
  get full() { return this.g.length || this.q.size; }
}
const mats = {};
/** Brick, worked out in the shader from the place on the wall. */
export function brick() {
  if (mats.b) return mats.b; const m = (mats.b = new THREE.MeshStandardMaterial({ name: 'Graefe_Brick', vertexColors: true, roughness: 0.9 })); m.userData.outdoor = m.userData.shared = true;
  m.onBeforeCompile = s => {
    s.vertexShader = 'varying vec3 bP, bN;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nbP = position; bN = normal;');
    s.fragmentShader = 'varying vec3 bP, bN;\nfloat bh(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 n = normalize(bN); if (abs(n.y) < .5) { float u = dot(bP.xz, normalize(vec2(-n.z, n.x) + 1e-5)) / .25, v = bP.y / .077, r = floor(v); u += .5 * mod(r, 2.) + 200.; float fu = fwidth(u), fv = fwidth(v), near = 1. - smoothstep(.35, .9, max(fv, fu * .6)); vec2 f = vec2(fract(u), fract(v));
        float j = min(smoothstep(.0, .05 + fu, min(f.x, 1. - f.x)), smoothstep(.0, .13 + fv, min(f.y, 1. - f.y))), c = bh(vec2(floor(u), r)); diffuseColor.rgb *= mix(1., mix(.74, 1., j) * (.86 + .28 * c), near); diffuseColor.rgb *= .94 + .12 * bh(floor(vec2(u * .17, v * .035))); diffuseColor.rgb *= .88 + .12 * smoothstep(0., 2.5, bP.y); } }`);
  }; m.customProgramCacheKey = () => 'graefe-brick'; return m;
}
/** The canal as you see it from a boat: the same green black and the same ripples as in the street view, but really lying down there. */
export function water() {
  if (mats.w) return mats.w; const m = (mats.w = new THREE.MeshStandardMaterial({ name: 'Graefe_Water', color: '#2b3a30', roughness: 0.09, metalness: 0.1, envMapIntensity: 1.15 })); m.userData.outdoor = m.userData.shared = true;
  m.onBeforeCompile = s => { s.uniforms.time = U.time; s.vertexShader = 'varying vec3 wP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nwP = position;');
    s.fragmentShader = 'uniform float time; varying vec3 wP;\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec2 q = wP.xz; float far = clamp(9. / (length(vViewPosition) + 5.), .1, 1.); vec2 r = vec2(sin(q.x * 1.3 + time * .9) + sin(q.y * 2.1 - time * 1.1 + q.x * .6) + .6 * sin(q.x * 5.1 - q.y * 3.3 + time * 2.1), cos(q.y * 1.7 + time * .8) + sin(q.x * 2.6 + time * 1.3) + .6 * cos(q.y * 4.7 + q.x * 2.2 - time * 1.8)) * .035 * far; normal = normalize(normal + (viewMatrix * vec4(r.x, 0., r.y, 0.)).xyz); }`); };
  m.customProgramCacheKey = () => 'graefe-water'; return m;
}
/** What you see behind the shop windows: eight small rooms, drawn here. 0 café · 1 books · 2 clothes · 3 fruit and jars · 4 bar · 5 flowers · 6 pictures · 7 ice cream */
export function rooms() {
  if (mats.r) return mats.r; const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1024; c.height = 512; const R = (col, a, b, w, h) => { x.fillStyle = col; x.fillRect(a, b, w, h); }, C = ['#b8493c', '#d9a441', '#3f6f78', '#e6dcc4', '#5c7a48', '#8a5a7a', '#2f3b4c', '#c97c4a'];
  for (let k = 0; k < 8; k++) {
    x.save(); x.translate(k % 4 * 256, (k >> 2) * 256); x.beginPath(); x.rect(0, 0, 256, 256); x.clip(); const w = ['#6b5a48', '#5a4b3c', '#8d8a86', '#7c7a5e', '#3a2626', '#6f7c68', '#a39f96', '#8fa3a0'][k], g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, shade(w, 0.75)); g.addColorStop(0.45, w); g.addColorStop(1, shade(w, 0.55)); x.fillStyle = g; x.fillRect(0, 0, 256, 256); R(shade(w, 0.5), 0, 214, 256, 42);
    if (k === 0 || k === 4 || k === 7) { R('#3a2a1e', 20, 150, 216, 74); R('#a5804f', 14, 142, 228, 10); for (let j = 0; j < 2; j++) { R('#4a3628', 30, 62 + j * 36, 196, 5); for (let i = 0; i < 17; i++) R(k === 4 ? ['#3f6b45', '#8a5a2a', '#c9b98a', '#5a2a2a'][(i * 3 + j) % 4] : C[(i * 5 + j * 3) % 8], 34 + i * 11.4, 62 + j * 36 - (k === 4 ? 24 : 12), k === 4 ? 6 : 9, k === 4 ? 24 : 12); } for (let i = 0; i < 6; i++) R(k === 7 ? ['#f3d9df', '#f4ecc8', '#cfe3c4', '#7a4a34', '#e7a59a', '#dfe9f2'][i] : ['#c98a3c', '#e8d3a0', '#8a4a2a'][i % 3], 46 + i * 28, 128, 22, 14); R('#c9ced0', 190, 104, 40, 38); }
    if (k === 1) for (let j = 0; j < 5; j++) { R('#3b2a1c', 8, 52 + j * 40, 240, 5); let u = 10; for (let i = 0; u < 242; i++) { const s = 4 + (i * 7 + j * 5) % 7, h = 22 + (i * 11 + j) % 12; R(C[(i * 3 + j * 5) % 8], u, 52 + j * 40 - h, s, h); u += s + 1; } }
    if (k === 2) { R('#d9d9d4', 16, 74, 224, 4); for (let i = 0; i < 18; i++) R(C[(i * 5) % 8], 20 + i * 12, 78, 10, 62 + (i * 13) % 26); for (const a of [70, 180]) { R('#e9e2d2', a - 14, 128, 28, 70); R('#e9e2d2', a - 5, 112, 10, 18); R('#55504a', a - 2, 196, 4, 30); } }
    if (k === 3) for (let j = 0; j < 4; j++) { R('#8d6a3e', 12, 96 + j * 36, 232, 22); for (let i = 0; i < 22; i++) { x.fillStyle = ['#d8742c', '#b53a2c', '#7f9a3a', '#e2c04a', '#6a3a5a'][(i >> 2) + j * 2 & 3]; x.beginPath(); x.arc(20 + i * 10.4, 94 + j * 36 - (i % 2) * 4, 6, 0, 7); x.fill(); } }
    if (k === 5) for (let i = 0; i < 46; i++) { const a = 12 + (i * 53) % 232, b = 110 + (i * 37) % 96; R('#3f5f34', a - 1, b, 3, 34); x.fillStyle = ['#d8506a', '#f0e6d8', '#e2a52a', '#8a5aa8', '#e88a6a'][i % 5]; x.beginPath(); x.arc(a, b, 7 + i % 4, 0, 7); x.fill(); }
    if (k === 6) for (const [a, b, s, h, i] of [[24, 60, 60, 80, 0], [104, 48, 84, 58, 2], [104, 120, 36, 48, 7], [154, 120, 34, 48, 5], [204, 70, 34, 90, 4]]) { R('#2b2622', a, b, s, h); R('#efeadf', a + 3, b + 3, s - 6, h - 6); R(C[i], a + 10, b + 10, s - 20, h - 20); R(C[(i + 3) % 8], a + 12, b + h * 0.55, s - 24, h * 0.22); }
    for (const a of [52, 128, 204]) { R('#1f1b18', a - 1, 0, 2, 26); x.fillStyle = '#ffe2a8'; x.beginPath(); x.arc(a, 32, 8, 0, 7); x.fill(); const h = x.createRadialGradient(a, 34, 4, a, 40, 60); h.addColorStop(0, 'rgba(255,214,150,.42)'); h.addColorStop(1, 'rgba(255,214,150,0)'); x.fillStyle = h; x.fillRect(a - 60, 0, 120, 110); } x.restore();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = (mats.r = new THREE.MeshStandardMaterial({ name: 'Graefe_Rooms', map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.1, roughness: 0.12, metalness: 0.1, envMapIntensity: 0.9 })); m.userData.outdoor = m.userData.shared = true;
  m.onBeforeCompile = s => { s.uniforms.night = U.night; s.fragmentShader = 'uniform float night;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= 1. + 8. * night;'); }; m.customProgramCacheKey = () => 'graefe-rooms'; return m;
}
export class Kits {
  constructor(x = 0, z = 0) { this.x = x; this.z = z; this.win = []; for (const k of 'spgmlb') this[k] = new Works(); }
  /** City metres → metres from the middle of the mark. */
  to(p) { return [p[0] - this.x, p[1] - this.z]; }
  /** Everything after this stands at a city point, turned by yaw. at() goes back. */
  at(x, z, yaw = 0, y = 0) { for (const k of 'spgmlb') this[k].at(x === undefined ? undefined : x - this.x, y, z - this.z, yaw); return this; }
  /** A shop window with the room k behind it, u0 … u1 of that room (0 … 1). */
  show(k, W, a, e, y, t, q, u0 = 0, u1 = 1) { const L = [[a, y, u0, 0], [e, y, u1, 0], [e, t, u1, 1], [a, t, u0, 1]].map(([u, v, s, h]) => [...W.P(u, v, q), (k % 4 + 0.01 + s * 0.98) / 4, (1 - (k >> 2) + 0.01 + h * 0.98) / 2]); for (const i of [0, 1, 2, 0, 2, 3]) this.win.push(L[i]); return this; }
  into(g) { if (this.win.length) { const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(this.win.flatMap(v => v.slice(0, 3)), 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(this.win.flatMap(v => v.slice(3)), 2)); o.computeVertexNormals(); g.add(new THREE.Mesh(o, rooms())); this.win = []; } for (const [k, m, sh] of [['s', M.stone(), true], ['p', M.plain(), true], ['g', M.glass(), false], ['m', M.metal(), true], ['l', M.glow(), false], ['b', brick(), true]]) if (this[k].full) g.add(this[k].mesh(m, sh)); return g; }
}
/** Points on a wall from A (left) to B (right, seen from outside): u along it, v up, q out of it. */
export const plane = (A, B, y0 = 0) => { const dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L; return { L, ux, uz, yaw: Math.atan2(-uz, ux), P: (u, v, q = 0) => [A[0] + ux * u - uz * q, y0 + v, A[1] + uz * u + ux * q] }; };
/** A sheet on the wall, and a bump of faces that stands out of it. */
export const sheet = (k, c, W, u0, u1, v0, v1, q = 0) => { if (u1 - u0 > 0.004 && v1 - v0 > 0.004) k.quad(c, W.P(u0, v0, q), W.P(u1, v0, q), W.P(u1, v1, q), W.P(u0, v1, q)); };
export const bump = (k, c, W, u0, u1, v0, v1, q, q0 = 0, sides = true, up = true, low = true) => { const P = W.P; sheet(k, c, W, u0, u1, v0, v1, q); if (up) k.quad(c, P(u0, v1, q), P(u1, v1, q), P(u1, v1, q0), P(u0, v1, q0)); if (low) k.quad(c, P(u0, v0, q0), P(u1, v0, q0), P(u1, v0, q), P(u0, v0, q)); if (sides) k.quad(c, P(u0, v0, q0), P(u0, v0, q), P(u0, v1, q), P(u0, v1, q0)).quad(c, P(u1, v0, q), P(u1, v0, q0), P(u1, v1, q0), P(u1, v1, q)); };
/** The sides of a hole from q down to d. */
export const reveal = (k, c, W, a, e, y, t, q, d, floor = true) => { const P = W.P; k.quad(c, P(a, y, q), P(a, y, d), P(a, t, d), P(a, t, q)).quad(c, P(e, y, d), P(e, y, q), P(e, t, q), P(e, t, d)).quad(c, P(a, t, d), P(e, t, d), P(e, t, q), P(a, t, q)); if (floor) k.quad(c, P(a, y, q), P(e, y, q), P(e, y, d), P(a, y, d)); };
/** What is left of the wall above a round arch (c middle, r half width, s spring line, top). */
export const spandrel = (k, col, W, c, r, s, top, n = 8, q = 0, rise = r) => { const y = z => s + rise * Math.sqrt(Math.max(0, 1 - z * z)); for (let j = 0; j < n; j++) { const f = -1 + 2 * j / n, g = f + 2 / n; k.quad(col, W.P(c + f * r, y(f), q), W.P(c + g * r, y(g), q), W.P(c + g * r, top, q), W.P(c + f * r, top, q)); } };
/** The underside and the raised edge of an arch. */
export const archring = (k, col, W, c, r, s, q, d, edge = 0.22, out = 0.05, n = 8, rise = r) => { const at = (i, e) => { const a = PI - i / n * PI; return [c + Math.cos(a) * (r + e), s + Math.sin(a) * (rise + e)]; }, P = W.P, o = q + out; for (let i = 0; i < n; i++) { const [a, b] = at(i, 0), [x, y] = at(i + 1, 0), [a2, b2] = at(i, edge), [x2, y2] = at(i + 1, edge); k.quad(col, P(a, b, d), P(x, y, d), P(x, y, o), P(a, b, o)); if (edge) k.quad(col, P(a, b, o), P(x, y, o), P(x2, y2, o), P(a2, b2, o)); } };
/** An iron railing: uprights as thin sheets, seen from both sides because there are two of them. */
export const railing = (k, c, W, a, e, y, q, { h = 0.95, gap = 0.17, back = false } = {}) => { const n = Math.max(2, Math.round((e - a) / gap)); for (let i = 0; i <= n; i++) { const u = a + (e - a) * i / n; sheet(k, c, W, u - 0.012, u + 0.012, y, y + h, q); if (back) k.quad(c, W.P(u + 0.012, y, q - 0.01), W.P(u - 0.012, y, q - 0.01), W.P(u - 0.012, y + h, q - 0.01), W.P(u + 0.012, y + h, q - 0.01)); } bump(k, c, W, a, e, y + h - 0.02, y + h + 0.03, q + 0.02, q - 0.03, false); if (back) k.quad(c, W.P(e, y + h - 0.02, q - 0.03), W.P(a, y + h - 0.02, q - 0.03), W.P(a, y + h + 0.03, q - 0.03), W.P(e, y + h + 0.03, q - 0.03)); bump(k, c, W, a, e, y + 0.08, y + 0.11, q + 0.01, q - 0.01, false); };

// ── Sounds ──
let buf = null; const hiss = c => { if (buf?.sampleRate === c.sampleRate) return buf; buf = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = buf.getChannelData(0); let s = 7; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823 - 1; } return buf; };
const out = () => Snd.to || Ambience.master;
export const puff = (f, q, t, v, at = 0, type = 'bandpass', to = 0) => { const c = Ambience.ctx; if (!c) return; const s = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain(), T = c.currentTime + at; s.buffer = hiss(c); s.loop = true; l.type = type; l.frequency.setValueAtTime(f, T); if (to) l.frequency.exponentialRampToValueAtTime(to, T + t); l.Q.value = q; g.gain.setValueAtTime(0.0001, T); g.gain.linearRampToValueAtTime(v, T + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, T + t); s.connect(l).connect(g).connect(out()); s.start(T, (at * 7) % 0.7); s.stop(T + t + 0.05); };
export const tone = (f, t, v, at = 0, type = 'sine', to = 0, rise = 0.012) => { const c = Ambience.ctx; if (!c) return; const o = c.createOscillator(), g = c.createGain(), T = c.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, T); if (to) o.frequency.exponentialRampToValueAtTime(to, T + t); g.gain.setValueAtTime(0.0001, T); g.gain.linearRampToValueAtTime(v, T + rise); g.gain.exponentialRampToValueAtTime(0.0001, T + t); o.connect(g).connect(out()); o.start(T); o.stop(T + t + 0.05); };
export const Snd = {
  to: null, paddle: (v = 1) => { puff(620, 0.8, 0.45, 0.22 * v, 0, 'bandpass', 300); puff(2300, 0.7, 0.25, 0.05 * v, 0.03, 'highpass'); }, drip: () => { for (let i = 0; i < 3; i++) tone(900 + i * 210, 0.05, 0.02, i * 0.11, 'sine', 1300); }, splash: () => { puff(700, 0.5, 0.9, 0.34, 0, 'bandpass', 280); puff(2800, 0.5, 0.6, 0.1, 0.05, 'highpass'); }, rubber: () => { puff(300, 3, 0.16, 0.25, 0, 'bandpass', 180); tone(95, 0.18, 0.12, 0, 'triangle', 60); },
  bonk: () => { tone(180, 0.16, 0.3, 0, 'triangle', 90); puff(1200, 2, 0.05, 0.25); for (const f of [523, 660]) tone(f, 0.7, 0.03, 0.05); }, hiss: () => { puff(3600, 0.8, 0.9, 0.16, 0, 'bandpass', 2600); puff(520, 2, 0.5, 0.12, 0.1); }, cheer: (v = 1) => { puff(900, 0.6, 1.4, 0.12 * v, 0, 'bandpass', 1400); tone(520, 0.3, 0.04 * v, 0.05, 'sawtooth', 700); tone(390, 0.35, 0.03 * v, 0.12, 'sawtooth', 560); }, clink: () => { tone(2350, 0.5, 0.06); tone(3140, 0.35, 0.03, 0.01); },
  steel: () => { tone(1480, 0.28, 0.16, 0, 'triangle', 1300); tone(2960, 0.4, 0.07); puff(2400, 2, 0.05, 0.3); }, gravel: (v = 1) => { puff(1700, 0.7, 0.25, 0.2 * v); puff(500, 0.8, 0.14, 0.24 * v); }, pump: () => { puff(240, 3, 0.4, 0.2); tone(210, 0.3, 0.07, 0.02, 'sawtooth', 160); tone(620, 0.12, 0.03, 0.3, 'square', 480); }, gush: () => puff(900, 0.6, 1.5, 0.22, 0, 'bandpass', 600), cup: () => { tone(1900, 0.12, 0.08, 0, 'triangle'); puff(3000, 2, 0.04, 0.12); }, steam: () => puff(5200, 0.8, 0.9, 0.1, 0, 'highpass'), wood: () => { puff(420, 2, 0.09, 0.32); tone(120, 0.12, 0.12, 0, 'triangle', 80); }, bell: (f = 392, v = 1) => { for (const [k, a, l] of [[1, 0.13, 3], [2.01, 0.07, 2], [2.42, 0.05, 1.5], [3.98, 0.03, 0.8]]) tone(f * k, l, a * v); }, page: () => puff(3200, 0.8, 0.18, 0.1, 0, 'bandpass', 2000), horn: () => { for (const [k, a] of [[1, 0.13], [1.5, 0.08], [2.01, 0.05]]) tone(196 * k, 1.1, a, 0, 'sawtooth', 0, 0.05); },
};
/** The boat with music: our own four chords and our own tune, eight bars that go round. d = metres away. */
export class Combo {
  constructor() { this.n = 0; this.at = 0; this.v = 0; }
  play(d) {
    const c = Ambience.ctx; if (!c || c.state !== 'running') return; if (!this.g) { this.g = c.createGain(); this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.g.gain.value = 0; this.g.connect(this.lp).connect(Ambience.master); }
    const v = document.hidden || d > 95 ? 0 : clamp(5 / (d + 4), 0, 0.9) * (1 - d / 95); this.g.gain.setTargetAtTime(v, c.currentTime, 0.2); this.lp.frequency.setTargetAtTime(mix(900, 9000, clamp(1 - d / 70)), c.currentTime, 0.2); if (v < 0.01) { this.at = 0; return; } const S = 60 / 112 / 2; if (this.at < c.currentTime) this.at = c.currentTime + 0.06; Snd.to = this.g;
    while (this.at < c.currentTime + 0.3) { const i = this.n % 64, b = i >> 3, s = i % 8, t = this.at - c.currentTime, R = [57, 53, 48, 55][b % 4], f = m => 440 * 2 ** ((m - 69) / 12), third = b % 4 === 0 ? 3 : 4; if (s % 4 === 0) { tone(110, 0.16, 0.42, t, 'sine', 45); } if (s % 4 === 2) puff(1900, 0.7, 0.13, 0.22, t); puff(7000, 1, 0.04, s % 2 ? 0.1 : 0.05, t, 'highpass'); if (s === 0 || s === 3 || s === 6) tone(f(R - 12), S * 1.7, 0.26, t, 'triangle'); if (s % 2) for (const q of [0, third, 7]) tone(f(R + 12 + q), 0.12, 0.05, t, 'square'); const N = [76, 0, 72, 74, 0, 72, 69, 0, 69, 0, 72, 77, 0, 76, 72, 0, 67, 0, 72, 76, 0, 79, 76, 0, 74, 0, 71, 74, 0, 79, 0, 0][i % 32]; if (N && b > 1) { tone(f(N), S * 1.4, 0.11, t, 'sawtooth'); tone(f(N) * 1.004, S * 1.4, 0.07, t, 'sawtooth'); } this.at += S; this.n++; } Snd.to = null;
  }
  stop() { const c = Ambience.ctx; if (this.g && c) { this.g.gain.setTargetAtTime(0, c.currentTime, 0.15); const g = this.g; this.g = null; setTimeout(() => g.disconnect(), 900); } this.at = 0; }
}
/** Your eyes go somewhere and the yellow button says something of its own. f(t) → { x, y, z, turn (0 = to the south), pitch, end } in city metres. */
export function ride(ctx, act, button) { const G = ctx.ground(), me = ctx.game.player; if (!G.grkAt) { const at = G.at.bind(G); G.grkAt = true; G.at = (x, z) => { const b = G.act?.grk?.(); return b ? { ...b, hold: true } : at(x, z); }; } me.pitch = 0; me.__speed = 0; act.t = 0; act.x = act.z = act.yaw = 0; act.grk = button; G.act = act; return act; }
/** Trees of the city that stand where none can stand: test(x, z) says which, inside r metres round (x, z). The tile forgets it when it goes, so call it again now and then. */
export function clearTrees(S, x, z, r, test) { const seen = new Set(); let n = 0; for (const [a, b] of [[-r, -r], [r, -r], [-r, r], [r, r], [0, 0]]) { const t = S.tileAt(x + a, z + b); if (!t?.treeA || seen.has(t)) continue; seen.add(t); const A = t.treeA; let hit = false; for (let i = 0; i < A.length; i += 4) if (A[i + 2] > 0.02 && Math.abs(A[i] + t.cx - x) < r && Math.abs(A[i + 1] + t.cz - z) < r && test(A[i] + t.cx, A[i + 1] + t.cz)) { A[i + 2] = 0.01; A[i + 3] = 0.01; hit = true; n++; } if (hit) t.root?.traverse(o => { if (o.name === 'City_Trees' && o.geometry.attributes.iA) o.geometry.attributes.iA.needsUpdate = true; }); } return n; }
