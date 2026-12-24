// Berlin Life — Dents: what damage looks like (roadmap 13d). The rules are in state/Damage.js.
//   bend(geometry, hits, box)      a new geometry: triangles near a blow are cut smaller, pushed in and creased; `wear` says where the paint is gone. The one that is shared stays as it is.
//   paintOf(material, mode, box)   paint with a colour, a finish, stickers and scratches (OwnCar.js, Wrecks.js)
//   Shell                          the meshes of one car: shell.add(geometry, material, parent, part), then shell.harm(D) as often as you like
//   Smoke                          from under the bonnet
// Only your own car and the few cars that you have hit are made this way; everything else in the street stays light.
import * as THREE from 'three';
import { BENT, whole } from '../state/Damage.js';

const MID = 0.58, RY = 0.56, FINE = 0.13, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
/** Triangles without an index, once for every geometry. */
const flats = new WeakMap(); const flat = g => { let q = flats.get(g); if (!q) { const n = g.index ? g.toNonIndexed() : g; q = { P: n.attributes.position.array, N: n.attributes.normal.array, T: n.attributes.uv?.array || new Float32Array(n.attributes.position.count * 2) }; flats.set(g, q); } return q; };
/** A hit as a soft box around the place: middle, reach, the way in, how deep. */
function field([u, w, s], { hl, hw }, i) { const end = hl - Math.abs(u) < hw - Math.abs(w) + 0.05, thin = s < BENT; return { x: u, z: w, y: thin ? 0.62 + ((i * 0.37) % 0.2) : MID, rx: end ? 0.55 + 0.6 * s : 0.5 + 0.4 * s, rz: end ? 0.44 + 0.36 * s : 0.5 + 0.4 * s, ry: thin ? 0.1 : RY + 0.1 * s, nx: end ? -Math.sign(u) : 0, nz: end ? 0 : -Math.sign(w), a: thin ? 0 : Math.min(0.3, 0.035 + 0.2 * s), s, end, hl, i: i * 1.7 + u * 3, thin }; }
const at = (F, x, y, z) => { const q = ((x - F.x) / F.rx) ** 2 + ((y - F.y) / F.ry) ** 2 + ((z - F.z) / F.rz) ** 2; return q < 1 ? (1 - q) ** 2 : 0; };
/** How far a point moves. */
function move(L, x, y, z, o) {
  o[0] = o[1] = o[2] = 0; for (const F of L) { if (!F.a) continue; const f = at(F, x, y, z); if (!f) continue; const n1 = Math.sin(x * 12.3 + y * 8.1 + F.i) * Math.sin(y * 13.7 - z * 9.7 + F.i * 2), n2 = Math.sin(z * 11.9 + x * 7.3 + F.i * 3) * Math.sin(x * 15.1 - y * 6.1 + F.i), d = F.a * f * (0.88 + 0.34 * n1), up = F.end && y > 0.66 && F.s > 0.45 ? F.a * 0.75 * f * Math.exp(-(((Math.abs(x) - F.hl + 0.62) / 0.24) ** 2)) : 0; o[0] += F.nx * d + (F.nx ? 0 : n2 * F.a * f * 0.22); o[1] += n2 * F.a * f * 0.24 + up; o[2] += F.nz * d + (F.nz ? 0 : n2 * F.a * f * 0.22); }
}
export function bend(geo, hits, box, only = null) {
  const { P, N, T } = flat(geo), L = hits.map((h, i) => field(h, box, i)), V = [], NN = [], TT = [], WW = [], o = [0, 0, 0], e = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], E = 0.012;
  const near = (x0, y0, z0, x1, y1, z1) => L.some(F => ((clamp(F.x, x0, x1) - F.x) / F.rx) ** 2 + ((clamp(F.y, y0, y1) - F.y) / F.ry) ** 2 + ((clamp(F.z, z0, z1) - F.z) / F.rz) ** 2 < 1);
  const put = q => {
    let [x, y, z, nx, ny, nz] = q, w = 0; for (const F of L) { const f = at(F, x, y, z); if (f) w = Math.max(w, F.thin ? f * 0.8 : f * (0.12 + 0.66 * Math.min(1, F.s))); }
    if (w) { move(L, x, y, z, o); if (o[0] || o[1] || o[2]) { move(L, x + E, y, z, e[0]); move(L, x, y + E, z, e[1]); move(L, x, y, z + E, e[2]);   // the way a normal turns when the sheet bends
      const a = 1 + (e[0][0] - o[0]) / E, b = (e[1][0] - o[0]) / E, c = (e[2][0] - o[0]) / E, d = (e[0][1] - o[1]) / E, f = 1 + (e[1][1] - o[1]) / E, g = (e[2][1] - o[1]) / E, h = (e[0][2] - o[2]) / E, i = (e[1][2] - o[2]) / E, j = 1 + (e[2][2] - o[2]) / E, X = nx * (f * j - g * i) - ny * (b * j - c * i) + nz * (b * g - c * f), Y = -nx * (d * j - g * h) + ny * (a * j - c * h) - nz * (a * g - c * d), Z = nx * (d * i - f * h) - ny * (a * i - b * h) + nz * (a * f - b * d), l = Math.hypot(X, Y, Z) || 1; nx = X / l; ny = Y / l; nz = Z / l; x += o[0]; y += o[1]; z += o[2]; } }
    V.push(x, y, z); NN.push(nx, ny, nz); TT.push(q[6], q[7]); WW.push(w);
  };
  const half = (a, b) => { const q = a.map((v, i) => (v + b[i]) / 2), l = Math.hypot(q[3], q[4], q[5]) || 1; q[3] /= l; q[4] /= l; q[5] /= l; return q; };
  // an edge is cut because of its own length and place alone, so two triangles that share it always agree and nothing tears
  const cut = (a, b) => { const l = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2; if (l < FINE * FINE) return false; return near(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.max(a[2], b[2])); };
  const tri = (a, b, c, n) => {
    const x = n < 6 && cut(a, b), y = n < 6 && cut(b, c), z = n < 6 && cut(c, a); if (!x && !y && !z) { put(a); put(b); put(c); return; } const ab = x && half(a, b), bc = y && half(b, c), ca = z && half(c, a); n++;
    if (x && y && z) { tri(a, ab, ca, n); tri(ab, b, bc, n); tri(ca, bc, c, n); tri(ab, bc, ca, n); } else if (x && y) { tri(ab, b, bc, n); tri(a, ab, bc, n); tri(a, bc, c, n); } else if (y && z) { tri(bc, c, ca, n); tri(b, bc, ca, n); tri(b, ca, a, n); } else if (z && x) { tri(ca, a, ab, n); tri(c, ca, ab, n); tri(c, ab, b, n); } else if (x) { tri(a, ab, c, n); tri(ab, b, c, n); } else if (y) { tri(b, bc, a, n); tri(bc, c, a, n); } else { tri(c, ca, b, n); tri(ca, a, b, n); }
  };
  const get = i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2], N[i * 3], N[i * 3 + 1], N[i * 3 + 2], T[i * 2], T[i * 2 + 1]];
  for (let i = 0; i < P.length / 3; i += 3) { if (only && !only(i / 3)) continue; const a = get(i), b = get(i + 1), c = get(i + 2); if (L.length && near(Math.min(a[0], b[0], c[0]), Math.min(a[1], b[1], c[1]), Math.min(a[2], b[2], c[2]), Math.max(a[0], b[0], c[0]), Math.max(a[1], b[1], c[1]), Math.max(a[2], b[2], c[2]))) tri(a, b, c, 0); else for (const q of [a, b, c]) { V.push(q[0], q[1], q[2]); NN.push(q[3], q[4], q[5]); TT.push(q[6], q[7]); WW.push(0); } }
  const g = new THREE.BufferGeometry(); for (const [n, A, k] of [['position', V, 3], ['normal', NN, 3], ['uv', TT, 2], ['wear', WW, 1]]) g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(A), k)); return g;
}

// ── Paint ──
const NOISE = `uniform vec3 tone, tone2, stick, dim; uniform vec4 fin; varying float vWear; varying vec3 vLoc;
float ch(vec2 p) { p = fract(p * vec2(127.13, 311.71)); p += dot(p, p + 34.23); return fract(p.x * p.y); }
float cn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(ch(i), ch(i + vec2(1.0, 0.0)), f.x), mix(ch(i + vec2(0.0, 1.0)), ch(i + vec2(1.0, 1.0)), f.x), f.y); }
`;
/** Paint from a picture: takes the colour where the picture is light and has no colour of its own (like Props.js). mode 1: the paint in the picture has a colour, so it is made grey first. mode 2: pure green is paint. */
export function paintOf(m, mode, [L, W, H]) {
  const v = n => ({ value: new THREE.Vector3(n, n, n) }), map = !!m.map, K = (m.userData.paint = { tone: { value: new THREE.Color(1, 1, 1) }, tone2: { value: new THREE.Color(1, 1, 1) }, stick: { value: new THREE.Color(1, 1, 1) }, dim: v(1), fin: { value: new THREE.Vector4() } }); K.dim.value.set(L, H, W); K.fin.value.set(0, 0, 0, 0); if (!map) m.color.set('#ffffff');
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, K); s.vertexShader = 'attribute float wear; varying float vWear; varying vec3 vLoc;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWear = wear; vLoc = position;');
    s.fragmentShader = NOISE + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
    { vec3 T = tone; float side = step(dim.z * 0.36, abs(vLoc.z));
      if (fin.x > 0.0) T = mix(T, tone2, fin.x * pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 1.3)); if (fin.y > 0.0) T *= 1.0 + fin.y * (ch(floor(vLoc.xz * 900.0) + floor(vLoc.y * 900.0)) - 0.45);
      if (fin.z > 0.5) { float k = 0.0; if (fin.z < 1.5) { float a = abs(vLoc.z); k = step(0.07, a) * step(a, 0.27) * step(dim.y * 0.3, vLoc.y); } else if (fin.z < 2.5) { float y = (vLoc.y - dim.y * 0.3) / 0.085; k = side * step(0.0, y) * step(y, 2.0) * mod(floor(vLoc.x / 0.085) + floor(y), 2.0); } else { float d = vLoc.x + dim.x * 0.06 - (vLoc.y - dim.y * 0.5) * 1.5 + 0.07 * sin(vLoc.y * 19.0); k = 1.0 - step(0.0, d); } T = mix(T, stick, k); }
      vec3 c0 = diffuseColor.rgb; float hi = max(c0.r, max(c0.g, c0.b)), lo = min(c0.r, min(c0.g, c0.b)), sat = (hi - lo) / max(hi, 0.02); ${!map ? 'diffuseColor.rgb = T;' : mode === 2 ? 'float k = smoothstep(0.08, 0.3, c0.g - max(c0.r, c0.b)); diffuseColor.rgb = mix(c0, T, k);' : mode ? 'float k = smoothstep(0.3, 0.55, sat) * smoothstep(0.05, 0.16, hi); diffuseColor.rgb = mix(c0, T * clamp(hi * 1.35, 0.0, 1.25), k);' : 'float k = smoothstep(0.16, 0.42, hi) * (1.0 - smoothstep(0.12, 0.3, sat)); diffuseColor.rgb = mix(c0, c0 * T, k);'}
      if (vWear > 0.01) { float a = cn(vec2((vLoc.x + vLoc.z) * 3.0 + vLoc.y * 2.0, vLoc.y * 150.0)), b = cn(vec2(vLoc.x + vLoc.y * 0.7, vLoc.z + vLoc.y) * 26.0), w = smoothstep(0.0, 0.16, vWear - mix(a, b, 0.55) - 0.02); diffuseColor.rgb = mix(diffuseColor.rgb * (1.0 - 0.3 * vWear), mix(vec3(0.1, 0.09, 0.085), vec3(0.3, 0.31, 0.32), a), w * 0.85); } }`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * fin.w;');
  }; m.customProgramCacheKey = () => `own-paint4${mode}${map}`; return m;
}
/** finish: gloss, matt, metal, pearl · stick 0 none, 1 stripes, 2 checks, 3 two colours */
export function finish(m, col, how = 'gloss', stick = 0) {
  const K = m.userData.paint; if (!K) return; const c = K.tone.value.set(col), q = c.getHSL({}); K.tone2.value.setHSL((q.h + 0.42) % 1, Math.max(0.55, q.s), clamp(q.l + 0.16, 0.28, 0.72)); K.fin.value.set(how === 'pearl' ? 0.95 : 0, how === 'metal' ? 0.5 : how === 'pearl' ? 0.22 : 0, stick, K.fin.value.w); K.stick.value.set(stick === 3 ? (q.l > 0.45 || q.s > 0.5 && Math.abs(q.h - 0.13) < 0.07 ? '#1b1e22' : '#e8b520') : q.l > 0.42 ? '#17191c' : '#f1f1ec');
  const g = m.userData.gloss ||= [m.roughness, m.metalness, m.envMapIntensity]; [m.roughness, m.metalness, m.envMapIntensity] = how === 'matt' ? [0.7, 0.05, 0.5] : how === 'metal' ? [0.26, 0.62, 1.5] : how === 'pearl' ? [0.18, 0.4, 1.6] : g;
}

// ── Broken glass and dead lamps ──
let glassM = null, deadM = null;
export function crackTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = 'rgba(196,212,214,.2)'; g.fillRect(0, 0, 512, 512); let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (const [x, y, R] of [[190, 250, 300], [390, 130, 170], [70, 440, 150]]) { const n = 17, A = Array.from({ length: n }, (_, i) => (i + r() * 0.7) / n * 6.283); g.strokeStyle = 'rgba(244,250,250,.85)'; for (const a of A) { g.lineWidth = 0.8 + r() * 1.6; g.beginPath(); g.moveTo(x, y); let q = a; for (let d = 14; d < R * (0.5 + r() * 0.6); d += 22) { q += (r() - 0.5) * 0.16; g.lineTo(x + Math.cos(q) * d, y + Math.sin(q) * d); } g.stroke(); } for (let d = 12; d < R * 0.62; d *= 1.5) { g.lineWidth = 1; g.beginPath(); A.forEach((a, i) => { const k = d * (0.86 + r() * 0.28); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * k, y + Math.sin(a) * k); }); g.closePath(); g.stroke(); } g.fillStyle = 'rgba(250,252,252,.7)'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
const outdoor = m => { m.userData.outdoor = true; return m; };
export const crackMat = () => (glassM ||= outdoor(new THREE.MeshStandardMaterial({ name: 'Cracked', map: crackTexture(), transparent: true, depthWrite: false, roughness: 0.35, metalness: 0.1, side: THREE.DoubleSide })));
const deadMat = () => (deadM ||= outdoor(new THREE.MeshStandardMaterial({ name: 'DeadLamp', color: '#1a1c1e', roughness: 0.5, side: THREE.DoubleSide })));
/** Which window or lamp a triangle belongs to. cab = middle of the cabin */
function partAt(P, i, glass, H, cab) {
  const j = i * 9, x = (P[j] + P[j + 3] + P[j + 6]) / 3, y = (P[j + 1] + P[j + 4] + P[j + 7]) / 3, z = (P[j + 2] + P[j + 5] + P[j + 8]) / 3; if (!glass || y < H * 0.55) return (x > 0 ? 'f' : 'r') + (z > 0 ? 'r' : 'l');
  const ax = P[j + 3] - P[j], ay = P[j + 4] - P[j + 1], az = P[j + 5] - P[j + 2], bx = P[j + 6] - P[j], by = P[j + 7] - P[j + 1], bz = P[j + 8] - P[j + 2], nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; return Math.abs(nz) > 0.62 * (Math.hypot(nx, ny, nz) || 1) ? (z < 0 ? 'wl' : 'wk') : x > cab ? 'wf' : 'wr';
}

export class Shell {
  /** box: { hl, hw, H, cab } */
  constructor(box) { this.box = box; this.L = []; }
  add(geo, mat, parent, part = '') { const o = new THREE.Mesh(geo, mat); o.castShadow = mat.name !== 'Glass'; o.receiveShadow = true; if (mat.name === 'Glass') o.renderOrder = 2; parent.add(o); this.L.push({ o, geo, part, extra: [] }); return o; }
  /** Makes the car look like D. */
  harm(D) {
    const none = whole(D), hits = none ? [] : D.h, P = none ? {} : D.p, { H, cab } = this.box; for (const q of this.L) {
      for (const m of q.extra) { m.removeFromParent(); m.geometry.dispose(); } q.extra = []; if (q.o.geometry !== q.geo) { q.o.geometry.dispose(); q.o.geometry = q.geo; } q.o.visible = true; if (none) continue;
      const glass = q.o.material.name === 'Glass', lamp = /^Lamp/.test(q.o.material.name), off = (glass || lamp) && ['wf', 'wr', 'wl', 'wk', 'fl', 'fr', 'rl', 'rr'].some(n => P[n]), box = q.geo.boundingBox || (q.geo.computeBoundingBox(), q.geo.boundingBox), hit = hits.some(([u, w, s]) => box.distanceToPoint(new THREE.Vector3(u, MID, w)) < 0.62 + s * 0.6); if (!hit && !off) continue; if (!off) { q.o.geometry = bend(q.geo, hits, this.box); continue; }
      const F = flat(q.geo).P, of = i => partAt(F, i, glass, H, cab); q.o.geometry = bend(q.geo, hits, this.box, i => !P[of(i)]); const more = (f, m) => { const g = bend(q.geo, hits, this.box, f); if (!g.attributes.position.count) return g.dispose(); const o = new THREE.Mesh(g, m); if (m.map) { const A = g.attributes.position, N = g.attributes.normal, T = g.attributes.uv; for (let i = 0; i < A.count; i++) { const s = Math.abs(N.getZ(i)) > 0.6; T.setXY(i, (s ? A.getX(i) : A.getZ(i)) * 0.82 + 0.45, A.getY(i) * 1.1 - 0.4); } o.renderOrder = 3; } q.o.parent.add(o); q.extra.push(o); };
      more(i => { const n = of(i); return n[0] !== 'w' && P[n]; }, deadMat()); more(i => { const n = of(i); return n[0] === 'w' && P[n] === 1; }, crackMat());
    }
  }
  drop() { for (const q of this.L) { for (const m of q.extra) m.geometry.dispose(); if (q.o.geometry !== q.geo) q.o.geometry.dispose(); } this.L = []; }
}

// ── Smoke ──
let puff = null; const puffs = () => { if (puff) return puff; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 1, 32, 32, 31); q.addColorStop(0, 'rgba(255,255,255,.85)'); q.addColorStop(0.45, 'rgba(255,255,255,.36)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return (puff = new THREE.CanvasTexture(c)); };
export class Smoke {
  constructor(root, n = 16) { this.g = new THREE.Group(); this.g.name = 'City_Smoke'; root.add(this.g); this.t = 0; this.k = 0; this.L = Array.from({ length: n }, () => { const m = outdoor(new THREE.SpriteMaterial({ map: puffs(), color: '#b9bcbc', transparent: true, opacity: 0, depthWrite: false })), o = new THREE.Sprite(m); o.visible = false; this.g.add(o); return { o, m, life: 0, v: [0, 0, 0] }; }); }
  /** how: 0 nothing, 1 white steam, 2 dark smoke · x, y, z where it comes from · light 0 … 1 */
  update(dt, how, x, y, z, light = 1) {
    this.t += dt; if (how && this.t > (how > 1 ? 0.11 : 0.19)) { this.t = 0; const q = this.L[this.k++ % this.L.length], a = this.k * 2.4; q.life = 1; q.how = how; q.o.position.set(x + Math.cos(a) * 0.22, y, z + Math.sin(a) * 0.22); q.v = [Math.cos(a) * 0.22, 0.85 + (this.k % 3) * 0.2, Math.sin(a) * 0.22]; q.o.visible = true; }
    for (const q of this.L) { if (q.life <= 0) continue; if ((q.life -= dt * 0.55) <= 0) { q.o.visible = false; continue; } const p = q.o.position; p.x += q.v[0] * dt; p.y += q.v[1] * dt; p.z += q.v[2] * dt; q.o.scale.setScalar(mix(1.7, 0.35, q.life)); q.m.opacity = Math.sin(Math.PI * Math.min(1, q.life * 1.02)) * (q.how > 1 ? 0.5 : 0.3); q.m.color.setScalar((q.how > 1 ? 0.2 : 0.74) * mix(0.3, 1, light)); }
  }
}
