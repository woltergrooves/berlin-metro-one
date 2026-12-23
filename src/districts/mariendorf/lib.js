// Berlin Life — mariendorf/lib: tools of this district. Skin (walls with real openings from the outlines of the map, bands, roofs), brick, fieldstones, boards and small sounds come from the district
// Hohenschönhausen; new here: loft() for bodies (horses), hide() for a coat under floodlights, box walls. Skin takes CITY metres and moves them to the origin of the mark.
// Outlines run with the outside on the right hand (out() turns them round when they do not).
import * as THREE from 'three';
import { Build, M, picture } from '../kit.js';
import { Ambience } from '../../systems/Ambience.js';

export const PI = Math.PI, TAU = PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
/** The same number for the same place, on every device. */
export const rnd = (a, b = 0, c = 0) => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s); };
export const eur = c => `€${(c / 100).toFixed(2)}`;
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
  get tris() { return this.P.length / 9 + this.g.reduce((n, g) => n + g.attributes.position.count / 3, 0); }
  mesh(m, shadow = true) { if (this.P.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.P), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.C), 3)); g.computeVertexNormals(); this.g.push(g); this.P = []; this.C = []; } return super.mesh(m, shadow); }
}
const out1 = (p, q, d) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [p[0] - (q[1] - p[1]) / l * d, p[1] + (q[0] - p[0]) / l * d]; };

// ── Brick: courses and joints near by, only the mottled colour from far away. Sloping faces get rows of tiles. flood = lit from below at night. ──
export const NIGHT = { value: 0 }; const cache = {};
const HEAD = 'varying vec3 kW, kN;\n', PATTERN = `{ vec3 N = normalize(kN); float up = abs(N.y); vec2 t = normalize(vec2(N.z, -N.x) + vec2(1e-5)); float u = mod(dot(kW.xz, t), 480.), v = mod(kW.y, 480.); vec2 cell = up < .12 ? vec2(.29, .098) : vec2(.24, max(.05, .30 * sqrt(1. - up * up)));
  vec2 b = vec2(u / cell.x, v / cell.y); b.x += mod(floor(b.y), 2.) * .5; vec2 f = fract(b), w = fwidth(vec2(u / cell.x, v / cell.y)); float k = (1. - smoothstep(.25, .8, max(w.x, w.y))) * (up > .97 ? 0. : 1.);
  float r = fract(sin(dot(floor(b), vec2(12.9898, 78.233))) * 43758.5453); vec2 q = up > .97 ? kW.xz : vec2(u, v); vec2 i = floor(q * .7), g = fract(q * .7); g = g * g * (3. - 2. * g);
  #define H(o) fract(sin(dot(i + o, vec2(41.3, 289.1))) * 45758.5)
  float n = mix(mix(H(vec2(0., 0.)), H(vec2(1., 0.)), g.x), mix(H(vec2(0., 1.)), H(vec2(1., 1.)), g.x), g.y); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.3, .59, .11))), .2) * (.86 + .28 * n); diffuseColor.rgb *= mix(1., .78 + .44 * r, k);
  float j = up < .12 ? 1. - smoothstep(0., .07 + w.x, min(f.x, 1. - f.x)) * smoothstep(0., .16 + w.y, min(f.y, 1. - f.y)) : (1. - smoothstep(0., .35, f.y)) * .8; diffuseColor.rgb = mix(diffuseColor.rgb, up < .12 ? diffuseColor.rgb * .5 + vec3(.30, .27, .23) : diffuseColor.rgb * .45, j * k * .75); }`;
/** kind: 'day' plain brick · 'flood' brick with floodlights on it at night. NIGHT is set by live.js. */
export function brick(kind = 'day') {
  return (cache[kind] ||= (() => { const m = new THREE.MeshStandardMaterial({ name: 'Mdf_brick_' + kind, vertexColors: true, roughness: 0.92 }); m.userData = { outdoor: true, shared: true };
    m.onBeforeCompile = s => { s.uniforms.spN = NIGHT; s.vertexShader = HEAD + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nkN = mat3(modelMatrix) * normal; kW = (modelMatrix * vec4(position, 1.)).xyz;'); s.fragmentShader = 'uniform float spN;\n' + HEAD + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + PATTERN); if (kind === 'flood') s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .78, .5) * spN * (1. - abs(normalize(kN).y)) * mix(.8, .45, smoothstep(0., 30., kW.y));'); }; m.customProgramCacheKey = () => 'mdf-brick-' + kind; return m; })());
}



/** Short sounds, only while the ears of the player are open. */
const audio = f => { const c = Ambience.ctx; if (c && c.state === 'running' && Ambience.master) try { f(c, Ambience.master, c.currentTime + 0.02); } catch { /* no sound then */ } };
export const tone = (hz, t0 = 0, len = 0.4, vol = 0.08, type = 'sine') => audio((c, out, t) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = hz; g.gain.setValueAtTime(0, t + t0); g.gain.linearRampToValueAtTime(vol, t + t0 + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + t0 + len); o.connect(g).connect(out); o.start(t + t0); o.stop(t + t0 + len + 0.05); });
export const noise = (t0 = 0, len = 0.05, vol = 0.12, hz = 1800, q = 0.8) => audio((c, out, t) => { const n = Math.max(1, c.sampleRate * len | 0), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = q; g.gain.value = vol; s.connect(f).connect(g).connect(out); s.start(t + t0); });

/** Many small boards in one draw call: L = [{ t text (\n), w, h, x, y, z, yaw, bg, col, a align, font, size }], drawn on one sheet. Boards look to +z before turning. */
export function plates(L, { day = 0.06, night: lit = 0.05, res = 96 } = {}) {
  const c = document.createElement('canvas'), W = 1024; let x = 0, y = 0, row = 0; const P = L.map(o => { let pw = Math.min(1024, Math.max(24, Math.round(o.w * (o.res || res)))), ph = Math.max(16, Math.round(o.h * (o.res || res))); if (x + pw > W) { x = 0; y += row + 2; row = 0; } const q = [x, y, pw, ph]; x += pw + 2; row = Math.max(row, ph); return q; }); const H = Math.min(1024, 2 ** Math.ceil(Math.log2(y + row + 2))); c.width = W; c.height = H; const g = c.getContext('2d'), sc = Math.min(1, H / (y + row + 2)); g.setTransform(1, 0, 0, sc, 0, 0);
  const pos = [], uv = [], nor = []; L.forEach((o, i) => {
    const [a, b, w, h] = P[i], T = String(o.t).split('\n'), al = o.a || 'center'; g.fillStyle = o.bg || '#e8b92b'; g.fillRect(a, b, w, h); if (o.edge) { g.strokeStyle = o.edge; g.lineWidth = 3; g.strokeRect(a + 3, b + 3, w - 6, h - 6); } g.fillStyle = o.col || '#1c1a16'; g.textAlign = al; g.textBaseline = 'middle'; let s = Math.min(h * 0.78 / T.length, o.size ? o.size * (o.res || res) : 999); g.font = `${o.font || 700} ${s}px "Helvetica Neue", Arial, sans-serif`; const m = Math.max(...T.map(t => g.measureText(t).width)); if (m > w * 0.9) { s *= w * 0.9 / m; g.font = `${o.font || 700} ${s}px "Helvetica Neue", Arial, sans-serif`; } T.forEach((t, j) => g.fillText(t, al === 'left' ? a + w * 0.05 : a + w / 2, b + h / 2 + (j - (T.length - 1) / 2) * s * 1.16)); o.draw?.(g, a, b, w, h);
    const cy = Math.cos(o.yaw || 0), sy = Math.sin(o.yaw || 0), V = (u, v) => [o.x + u * cy, o.y + v, o.z - u * sy], u0 = a / W, u1 = (a + w) / W, v1 = 1 - b * sc / H, v0 = 1 - (b + h) * sc / H, A = V(-o.w / 2, -o.h / 2), B = V(o.w / 2, -o.h / 2), C = V(o.w / 2, o.h / 2), D = V(-o.w / 2, o.h / 2); pos.push(...A, ...B, ...C, ...A, ...C, ...D); uv.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1); for (let k = 0; k < 6; k++) nor.push(sy, 0, cy); });
  const m = picture(c, 1, 1, { day, night: lit }), geo = new THREE.BufferGeometry(); m.geometry.dispose(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3)); m.geometry = geo; return m;
}

/** Bench (looks to +z before turning), park lamp, in a Build in city metres minus its origin. */
export const bench = (k, x, z, yaw, wood = '#4f6b45') => { k.at(x, 0, z, yaw); for (const s of [-0.75, 0.75]) k.box('#2c332f', 0.07, 0.44, 0.44, s, 0, 0).box('#2c332f', 0.06, 0.5, 0.06, s, 0.44, -0.2); for (let i = 0; i < 4; i++) k.box(wood, 1.9, 0.035, 0.09, 0, 0.44, -0.16 + i * 0.11); for (let i = 0; i < 3; i++) k.box(wood, 1.9, 0.09, 0.035, 0, 0.56 + i * 0.13, -0.23 - i * 0.02); k.at(); };
export const near = (x, z, p, r) => Math.hypot(x - p[0], z - p[1]) < r;
/** Is (x, z) inside the outline? */
export const inside = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > z !== P[j][1] > z && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
// ── Fieldstones: round boulders in pale mortar, near by; only the mottled grey from far away ──
export function boulders() {
  return (cache.boulders ||= (() => { const m = new THREE.MeshStandardMaterial({ name: 'Mdf_boulders', vertexColors: true, roughness: 0.94 }); m.userData = { outdoor: true, shared: true };
    m.onBeforeCompile = s => { s.vertexShader = HEAD + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nkN = mat3(modelMatrix) * normal; kW = (modelMatrix * vec4(position, 1.)).xyz;'); s.fragmentShader = HEAD + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
{ vec3 N = normalize(kN); vec2 t = normalize(vec2(N.z, -N.x) + vec2(1e-5)); vec2 q = vec2(mod(dot(kW.xz, t), 480.), mod(kW.y, 480.)) * vec2(2.1, 2.7), i = floor(q), f = fract(q); float d1 = 9., d2 = 9., id = 0.;
for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) { vec2 g = vec2(a, b), c = i + g, o = fract(sin(vec2(dot(c, vec2(127.1, 311.7)), dot(c, vec2(269.5, 183.3)))) * 43758.5453) * .62 + .19; float d = length(g + o - f); if (d < d1) { d2 = d1; d1 = d; id = fract(sin(dot(c, vec2(12.98, 78.23))) * 43758.5); } else if (d < d2) d2 = d; }
float far = smoothstep(.3, 1.1, fwidth(q.x) + fwidth(q.y)), e = smoothstep(.05, .2, d2 - d1); vec3 st = diffuseColor.rgb * mix(vec3(.72, .70, .72), vec3(1.12, 1.03, .95), id) * (.8 + .35 * smoothstep(.75, .1, d1)); if (abs(N.y) < .5) diffuseColor.rgb = mix(mix(vec3(.55, .51, .44), st, e), diffuseColor.rgb * .92, far); }`); }; m.customProgramCacheKey = () => 'mdf-boulders'; return m; })());
}

/** A body: rings [y, z, half width, half height, tilt] joined into a skin, n corners. tilt = the way the ring looks (0 = along z). */
export function loft(k, col, R, n = 10, x = 0, y = 0, z = 0) {
  const P = R.map(([ry, rz, a, b, t = 0]) => Array.from({ length: n }, (_, i) => { const q = i / n * TAU, u = Math.sin(q) * b; return [x + Math.cos(q) * a, y + ry + u * Math.cos(t), z + rz - u * Math.sin(t)]; })), pos = [];
  for (let j = 0; j + 1 < P.length; j++) for (let i = 0; i < n; i++) { const a = P[j][i], b = P[j][(i + 1) % n], c = P[j + 1][(i + 1) % n], d = P[j + 1][i]; pos.push(...a, ...b, ...c, ...a, ...c, ...d); }
  const g = new THREE.BufferGeometry(), N = new Float32Array(pos.length); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); let o = 0; const C = R.map(r => [x, y + r[0], z + r[1]]);
  for (let j = 0; j + 1 < P.length; j++) for (let i = 0; i < n; i++) for (const [q, e] of [[j, i], [j, i + 1], [j + 1, i + 1], [j, i], [j + 1, i + 1], [j + 1, i]]) { const p = P[q][e % n], c = C[q], [, , a, b] = R[q], v = new THREE.Vector3((p[0] - c[0]) / (a * a || 1), (p[1] - c[1]) / (b * b || 1), (p[2] - c[2]) / (b * b || 1)); if (j === 0 && q === 0) v.z -= 4 / (b || 1); if (j === P.length - 2 && q === j + 1) v.z += 4 / (b || 1); v.normalize(); N[o++] = v.x; N[o++] = v.y; N[o++] = v.z; }
  g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return k.add(g, col);
}
/** Lamps over the track: 0 … 1, set by derby.js. */
export const LAMPS = { value: 0 };
/** Coat, silk, sand: ordinary colour that also shows under the floodlights. kind 'hide' a little shine, 'dull' none. */
export function hide(kind = 'hide') {
  return (cache['h' + kind] ||= (() => { const m = new THREE.MeshStandardMaterial({ name: 'Mdf_' + kind, vertexColors: true, roughness: kind === 'hide' ? 0.5 : 0.85 }); m.userData = { outdoor: true, shared: true }; m.onBeforeCompile = s => { s.uniforms.mdL = LAMPS; s.vertexShader = 'varying vec3 mdN;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nmdN = mat3(modelMatrix) * mat3(instanceMatrix) * normal;\n#else\nmdN = mat3(modelMatrix) * normal;\n#endif'); s.fragmentShader = 'uniform float mdL; varying vec3 mdN;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += min(diffuseColor.rgb * (1. + 1.1 * max(0., normalize(mdN).y)), vec3(.72)) * vec3(1., .95, .84) * mdL;'); }; m.customProgramCacheKey = () => 'mdf-hide-' + kind; return m; })());
}
/** The heads of the floodlights: as bright as LAMPS says (shine() once a frame). */
export const flood = () => (cache.flood ||= (() => { const m = new THREE.MeshBasicMaterial({ name: 'Mdf_flood', vertexColors: true, toneMapped: false }); m.userData = { outdoor: true, shared: true }; return m; })());
export const shine = v => { LAMPS.value = v; if (cache.flood) cache.flood.color.setScalar(0.32 + v * 1.3); };
/** Walls to bump into: four sides of a turned box, half sizes a × b. */
export const boxWalls = (x, z, a, b, yaw) => { const c = Math.cos(yaw), s = Math.sin(yaw), P = [[-a, -b], [a, -b], [a, b], [-a, b]].map(([u, v]) => [x + u * c + v * s, z - u * s + v * c]); return P.map((p, i) => [...p, ...P[(i + 1) % 4]]); };
/** Place in front of a turned thing: u along its front, v outwards. */
export const off = (x, z, yaw, u, v) => [x + u * Math.cos(yaw) + v * Math.sin(yaw), z - u * Math.sin(yaw) + v * Math.cos(yaw)];
export { THREE, M };
