// Berlin Life — gesundbrunnen/lib: building from real outlines. Skin = the Build of the kit plus flat faces: walls with openings that go in, bands round an outline, roofs. Its raw
// faces are given in CITY metres and moved to the origin of the mark, so outlines from the map can be used as they are. The outside of an outline lies on the right hand (out() sees to it).
// Panes = all windows of a building in one draw call: steel sashes with many small panes, drawn in the shader, some of them lit at night. brick() = the brick of halls and churches.
import * as THREE from 'three';
import { Build } from '../kit.js';
import { U } from '../../city/CityMaterials.js';

export const PI = Math.PI, TAU = PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
/** The same number for the same place, on every device. */
export const rnd = (a, b = 0, c = 0) => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s); };
export const eur = c => `€${(c / 100).toFixed(2)}`, near = (x, z, p, r) => Math.hypot(x - p[0], z - p[1]) < r;
const area = P => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
export const out = P => (area(P) > 0 ? [...P].reverse() : P);
/** Moves an outline outwards by d (inwards when negative), corners kept sharp. */
export function grow(P, d) { return P.map((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], l = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, m = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, n1 = [-(p[1] - a[1]) / l, (p[0] - a[0]) / l], n2 = [-(b[1] - p[1]) / m, (b[0] - p[0]) / m], k = 1 + n1[0] * n2[0] + n1[1] * n2[1], f = d / Math.max(0.35, k); return [p[0] + (n1[0] + n2[0]) * f, p[1] + (n1[1] + n2[1]) * f]; }); }
/** A frame standing on the ground: u along the front, v inwards. to(u, v) → city metres. */
export function frame(a, b) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), c = (b[0] - a[0]) / l, s = (b[1] - a[1]) / l; return { a, l, c, s, yaw: Math.atan2(-s, c), to: (u, v) => [a[0] + u * c + v * s, a[1] + u * s - v * c] }; }
/** Four corners from a frame: u0…u1 along, v0…v1 inwards. Outside on the right. */
export const rect = (F, u0, u1, v0, v1) => [F.to(u0, v0), F.to(u1, v0), F.to(u1, v1), F.to(u0, v1)];

/** A place on the line A → B: u along it, d in front of it (outside = on the right hand). → [x, z, yaw of the wall] */
export const on = (A, B, u, d = 0) => { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), c = (B[0] - A[0]) / L, s = (B[1] - A[1]) / L; return [A[0] + c * u - s * d, A[1] + s * u + c * d, Math.atan2(-s, c)]; };
export const len = (A, B) => Math.hypot(B[0] - A[0], B[1] - A[1]);
/** Something of the kit, put at a city place inside a mark whose middle is (ox, oz). */
export const at = (o, ox, oz, [x, z, yaw], y = 0) => { o.position.set(x - ox, y, z - oz); o.rotation.y = yaw; return o; };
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
  /** A wall with rows of openings, the outside on the right hand. win = Panes that get the windows. o: n or bay, col, deep, base (height of a plinth), baseCol, rows [{ y (sill above y0), h, w, g: [panes across, up], arch, fr, lit, sillCol, skip(i, n) }],
   *  pil { w, d, col, y0, y1, every, cap } pilasters between the bays. */
  wall(win, A, B, y0, y1, o = {}) {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < 0.05) return this; const { bay = 4, col = '#b79a63', deep = 0.28, rows = [], pil = null, base = 0, baseCol = '#6b6459', min = 2 } = o, n = o.n ?? Math.round(L / bay), dx = (B[0] - A[0]) / L, dz = (B[1] - A[1]) / L, nx = -dz, nz = dx, yaw = Math.atan2(nx, nz), p = (u, y, d = 0) => [A[0] + dx * u + nx * d, y, A[1] + dz * u + nz * d], F = (u0, u1, v0, v1, c, d = 0) => { if (u1 - u0 > 0.004 && v1 - v0 > 0.004) this.quad(p(u0, v0, d), p(u1, v0, d), p(u1, v1, d), p(u0, v1, d), c); };
    if (base) { F(-0.12, L + 0.12, y0, y0 + base, baseCol, 0.12); this.quad(p(-0.12, y0 + base, 0.12), p(L + 0.12, y0 + base, 0.12), p(L, y0 + base), p(0, y0 + base), baseCol); }
    if (n < 1 || L < min) return this.plain(A, B, y0, y1, col); const b = L / n;
    for (let i = 0; i < n; i++) { const m = (i + 0.5) * b, R = rows.filter(r => !r.skip?.(i, n) && y0 + r.y + r.h < y1); let from = y0; for (const r of R) {
      const W = Math.min(r.w, b - 0.3), k = r.k || 1, gap = r.gap ?? 0.5, one = (W - gap * (k - 1)) / k, s = y0 + r.y, t = s + r.h, D = -deep; F(i * b, (i + 1) * b, from, s, col); from = t; let u = i * b;
      for (let q = 0; q < k; q++) { const a = m - W / 2 + q * (one + gap), e = a + one; F(u, a, s, t, col); u = e; this.quad(p(a, s), p(a, s, D), p(a, t, D), p(a, t), col).quad(p(e, s, D), p(e, s), p(e, t), p(e, t, D), col).quad(p(a, s, 0.06), p(e, s, 0.06), p(e, s, D), p(a, s, D), r.sill || '#8d8574').quad(p(a, t, D), p(e, t, D), p(e, t), p(a, t), col); F(a, e, s - 0.1, s, r.sill || '#8d8574', 0.06);
        if (r.arch) { const N = 6, V = z => { const c = Math.abs((z - (a + e) / 2) / (one / 2)); return t - r.arch * (1 - Math.sqrt(Math.max(0, 1 - c * c))); }; for (let j = 0; j < N; j++) { const u0 = a + one * j / N, u1 = a + one * (j + 1) / N; this.quad(p(u0, V(u0)), p(u1, V(u1)), p(u1, t), p(u0, t), col).quad(p(u0, V(u0), D), p(u1, V(u1), D), p(u1, V(u1)), p(u0, V(u0)), col); } }
        const c = p((a + e) / 2, (s + t) / 2, D + 0.05); win?.add(c[0], c[1], c[2], yaw, one, r.h, r.g || [2, 3], r.fr ?? 0, r.lit ?? 1); }
      F(u, (i + 1) * b, s, t, col); } F(i * b, (i + 1) * b, from, y1, col); }
    if (pil) for (let i = 0; i <= n; i += pil.every || 1) { const u = Math.max(pil.w / 2, Math.min(L - pil.w / 2, i * b)), [x, , z] = p(u, 0, pil.d / 2), a = y0 + (pil.y0 || 0), e = pil.y1 ? y0 + pil.y1 : y1; this.box(pil.col || col, pil.w, e - a, pil.d + 0.1, x - this.ox, a, z - this.oz, yaw); if (pil.cap) this.box(pil.cap, pil.w + 0.24, 0.35, pil.d + 0.34, x - this.ox, e - 0.35, z - this.oz, yaw); }
    return this;
  }
  /** All sides of an outline. o.sides(i, L) → options for that side, or null for a plain one. */
  house(glass, P, y0, y1, o = {}) { P = out(P); P.forEach((a, i) => { const b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), s = o.sides ? o.sides(i, L, a, b) : o; if (s === null) this.plain(a, b, y0, y1, o.col || '#b79a63'); else this.wall(glass, a, b, y0, y1, s === o ? o : { ...o, ...s }); }); return this; }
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

// ── Windows: [x, y, z (city), yaw, width, height, panes across, panes up, frame 0 dark steel | 1 white | 2 green, share that is lit] ──
const FRAME = ['#2c3335', '#dcd8cc', '#3f5a4c', '#6d3a30'], cache = {};
export class Panes {
  constructor(ox = 0, oz = 0) { this.ox = ox; this.oz = oz; this.L = []; }
  add(x, y, z, yaw, w, h, g = [2, 3], fr = 0, lit = 1) { this.L.push([x, y, z, yaw, w, h, g[0], g[1], fr, lit]); return this; }
  mesh() {
    const n = this.L.length, geo = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); geo.index = q.index; geo.attributes.position = q.attributes.position; geo.attributes.normal = q.attributes.normal; geo.attributes.uv = q.attributes.uv; const a = new Float32Array(n * 4), c = new Float32Array(n * 4), F = FRAME.map(f => new THREE.Color(f));
    const m = new THREE.InstancedMesh(geo, sash(), n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0); this.L.forEach((o, i) => { m.setMatrixAt(i, M.compose(P.set(o[0] - this.ox, o[1], o[2] - this.oz), Q.setFromAxisAngle(Y, o[3]), S.set(o[4], o[5], 1))); a.set([o[6], o[7], o[4], o[5]], i * 4); const f = F[o[8]] || F[0], r = rnd(o[0], o[1], o[2]); c.set([f.r, f.g, f.b, r < 0.42 * o[9] ? 0.4 + r : 0], i * 4); });
    geo.setAttribute('wA', new THREE.InstancedBufferAttribute(a, 4)); geo.setAttribute('wC', new THREE.InstancedBufferAttribute(c, 4)); m.count = n; m.castShadow = false; m.receiveShadow = true; m.computeBoundingSphere(); this.L = []; return m;
  }
}
function sash() {
  return (cache.sash ||= (() => { const m = new THREE.MeshStandardMaterial({ name: 'Gesundbrunnen_sash', color: '#ffffff', roughness: 0.16, metalness: 0.2, envMapIntensity: 1.2 }); m.userData = { outdoor: true, shared: true };
    m.onBeforeCompile = s => { s.uniforms.night = U.night; const V = 'varying vec2 wU; varying vec4 wV, wK;\n'; s.vertexShader = 'attribute vec4 wA, wC;\n' + V + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nwU = uv; wV = wA; wK = wC;');
      s.fragmentShader = 'uniform float night;\n' + V + 'float wBar;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        { vec2 p = wU * wV.xy, f = .5 - abs(fract(p) - .5), e = min(wU, 1. - wU) * wV.zw, b = .026 * wV.xy / wV.zw, w = fwidth(p) + 1e-4, c = (1. - smoothstep(b - w * .5, b + w * .5, f)); c = mix(c, 2. * b, smoothstep(.35, .8, w)); wBar = max(max(c.x, c.y), 1. - smoothstep(.05, .07, min(e.x, e.y)));
          float r = fract(sin(dot(floor(p) + wK.w * 91.7 + wV.zw, vec2(12.99, 78.23))) * 43758.5), k = 1. - smoothstep(.2, .6, max(w.x, w.y)); vec3 g = vec3(.035, .048, .055) * mix(1., .55 + r * 1.1, k); if (r > .93) g = mix(g, vec3(.16, .17, .15), k); diffuseColor.rgb = mix(g, wK.rgb, wBar); }`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .75, wBar);').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += mix(vec3(1., .74, .42), vec3(.86, .95, 1.), step(.62, wK.w)) * step(.01, wK.w) * (1. - wBar) * night * (.45 + .6 * wK.w) * mix(.7, 1.1, wU.y);'); };
    m.customProgramCacheKey = () => 'gesundbrunnen-sash'; return m; })());
}

// ── Brick: courses and joints near by, only the mottled colour from far away. Sloping faces get rows of tiles. ──
const HEAD = 'varying vec3 kW, kN;\n', PATTERN = `{ vec3 N = normalize(kN); float up = abs(N.y); vec2 t = normalize(vec2(N.z, -N.x) + vec2(1e-5)); float u = mod(dot(kW.xz, t), 480.), v = mod(kW.y, 480.); vec2 cell = up < .12 ? vec2(.29, .098) : vec2(.24, max(.05, .30 * sqrt(1. - up * up)));
  vec2 b = vec2(u / cell.x, v / cell.y); b.x += mod(floor(b.y), 2.) * .5; vec2 f = fract(b), w = fwidth(vec2(u / cell.x, v / cell.y)); float k = (1. - smoothstep(.25, .8, max(w.x, w.y))) * (up > .97 ? 0. : 1.);
  float r = fract(sin(dot(floor(b), vec2(12.9898, 78.233))) * 43758.5453); vec2 q = up > .97 ? kW.xz : vec2(u, v); vec2 i = floor(q * .7), g = fract(q * .7); g = g * g * (3. - 2. * g);
  #define H(o) fract(sin(dot(i + o, vec2(41.3, 289.1))) * 45758.5)
  float n = mix(mix(H(vec2(0., 0.)), H(vec2(1., 0.)), g.x), mix(H(vec2(0., 1.)), H(vec2(1., 1.)), g.x), g.y); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.3, .59, .11))), .2) * (.86 + .28 * n); diffuseColor.rgb *= mix(1., .78 + .44 * r, k);
  float j = up < .12 ? 1. - smoothstep(0., .07 + w.x, min(f.x, 1. - f.x)) * smoothstep(0., .16 + w.y, min(f.y, 1. - f.y)) : (1. - smoothstep(0., .35, f.y)) * .8; diffuseColor.rgb = mix(diffuseColor.rgb, up < .12 ? diffuseColor.rgb * .5 + vec3(.30, .27, .23) : diffuseColor.rgb * .45, j * k * .75); }`;
export function brick() {
  return (cache.brick ||= (() => { const m = new THREE.MeshStandardMaterial({ name: 'Gesundbrunnen_brick', vertexColors: true, roughness: 0.92 }); m.userData = { outdoor: true, shared: true };
    m.onBeforeCompile = s => { s.vertexShader = HEAD + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nkN = mat3(modelMatrix) * normal; kW = (modelMatrix * vec4(position, 1.)).xyz;'); s.fragmentShader = HEAD + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + PATTERN); }; m.customProgramCacheKey = () => 'gesundbrunnen-brick'; return m; })());
}
