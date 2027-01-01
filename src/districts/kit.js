// Berlin Life — districts/kit: what every district builds its own landmarks with (23 Dec 2026). Units are metres, y up, everything in local axes.
//   const k = new Build(); k.box(col, w, h, d, x, y, z).cyl(…).dome(…).portico(…); g.add(k.mesh(M.stone()))   → one mesh per material
// Use as few materials as possible: M.stone, M.lit (stone, floodlit at night), M.metal, M.glass (lit at night), M.plain, M.glow, sign(). Colours are sRGB strings.
import * as THREE from 'three';
import { mergeGeometries } from '../vendor/utils/BufferGeometryUtils.js';
import { U } from '../city/CityMaterials.js';
import { drawn } from '../state/Weight.js';
import { edgesOf, wear } from '../state/Wear.js';

const PI = Math.PI, NONE = [];
const CUBE = (() => { const g = new THREE.BoxGeometry(1, 1, 1).toNonIndexed(); return [g.attributes.position.array, g.attributes.normal.array]; })(), tints = new Map(), tint = c => { if (typeof c !== 'string') return new THREE.Color(c); let q = tints.get(c); if (!q) tints.set(c, q = new THREE.Color(c)); return q; };
/** Turned by ry, moved, and then as a whole by m (at): places and directions in one go. m only turns and moves. */
function settle(P, N, x, y, z, ry, m) {
  const C = Math.cos(ry), S = Math.sin(ry), e = m?.elements; for (let i = 0; i < P.length; i += 3) {
    let a = P[i], b = P[i + 1], f = P[i + 2], n = N[i], q = N[i + 1], r = N[i + 2]; if (ry) { const a1 = C * a + S * f, n1 = C * n + S * r; f = C * f - S * a; r = C * r - S * n; a = a1; n = n1; } a += x; b += y; f += z;
    if (e) { const a1 = e[0] * a + e[4] * b + e[8] * f + e[12], b1 = e[1] * a + e[5] * b + e[9] * f + e[13], n1 = e[0] * n + e[4] * q + e[8] * r, q1 = e[1] * n + e[5] * q + e[9] * r; f = e[2] * a + e[6] * b + e[10] * f + e[14]; r = e[2] * n + e[6] * q + e[10] * r; a = a1; b = b1; n = n1; q = q1; }
    const l = n * n + q * q + r * r; if (l > 0 && Math.abs(l - 1) > 1e-6) { const k = 1 / Math.sqrt(l); n *= k; q *= k; r *= k; }   // a lathe does not give directions of length one
    P[i] = a; P[i + 1] = b; P[i + 2] = f; N[i] = n; N[i + 1] = q; N[i + 2] = r;
  }
}
/** Triangles without an index: place and direction only (nothing here has a picture). */
function loose(geo) { const I = geo.index.array, g = new THREE.BufferGeometry(); for (const k of ['position', 'normal']) { if (!geo.attributes[k]) continue; const a = geo.attributes[k].array, o = new Float32Array(I.length * 3); for (let i = 0, j = 0; i < I.length; i++) { const v = I[i] * 3; o[j++] = a[v]; o[j++] = a[v + 1]; o[j++] = a[v + 2]; } g.setAttribute(k, new THREE.BufferAttribute(o, 3)); } return g; }
/** All pieces of one mesh as one shape. Small boxes get their edges (state/Wear.js, 4 bytes a corner; slim in state/Weight.js wins that back on the colours once a building is finished). */
function joined(G, mat) {
  const B = mat?.userData?.worn ? G.filter(g => g.userData.box && Math.max(...g.userData.box.slice(4)) < 400) : [], E = B.length ? edgesOf(B.map(g => g.userData.box)) : [], o = mergeGeometries(G); if (!o) return o;
  if (E.some(Boolean)) { const a = new Int8Array(o.attributes.position.count * 4), at = new Map(B.map((g, i) => [g, E[i]])); let n = 0; for (const g of G) { const e = at.get(g); if (e) a.set(e, n * 4); n += g.attributes.position.count; } o.setAttribute('aE', new THREE.BufferAttribute(a, 4, true)); }
  return o;
}
export class Build {
  constructor() { this.g = []; this.m = null; }
  /** Everything after this is turned and moved as a whole: k.at(x, y, z, yaw).box(…) … .at() goes back. */
  at(x, y = 0, z = 0, yaw = 0) { this.m = x === undefined ? null : new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z); return this; }
  add(geo, col, x = 0, y = 0, z = 0, ry = 0) { const g = geo.index ? loose(geo) : geo; settle(g.attributes.position.array, g.attributes.normal?.array || NONE, x, y, z, ry, this.m); g.deleteAttribute('uv'); g.deleteAttribute('aE'); const n = g.attributes.position.count, c = tint(col), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); this.g.push(g); return this; }
  /** y = the bottom of the box. */
  box(col, w, h, d, x = 0, y = 0, z = 0, ry = 0) {   // nine out of ten things are boxes: written out at once, the same numbers as BoxGeometry
    const [P0, N0] = CUBE, P = new Float32Array(108), N = N0.slice(), A = new Float32Array(108), c = tint(col); for (let i = 0; i < 108; i += 3) { P[i] = P0[i] * w; P[i + 1] = P0[i + 1] * h; P[i + 2] = P0[i + 2] * d; A[i] = c.r; A[i + 1] = c.g; A[i + 2] = c.b; } settle(P, N, x, y + h / 2, z, ry, this.m);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(A, 3)); { const e = this.m?.elements, Y = y + h / 2; g.userData.box = e ? [e[0] * x + e[8] * z + e[12], Y + e[13], e[2] * x + e[10] * z + e[14], ry + Math.atan2(e[8], e[0]), w / 2, h / 2, d / 2] : [x, Y, z, ry, w / 2, h / 2, d / 2]; } this.g.push(g); return this;
  }
  cyl(col, r0, r1, h, x = 0, y = 0, z = 0, n = 20) { return this.add(new THREE.CylinderGeometry(r1, r0, h, n), col, x, y + h / 2, z); }
  ball(col, r, x, y, z, n = 14) { return this.add(new THREE.SphereGeometry(r, n, Math.max(6, n * 0.7 | 0)), col, x, y, z); }
  /** A bar from a to b ([x, y, z]), t thick. */
  bar(col, a, b, t = 0.1, t2 = t) { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), L = d.length(), g = new THREE.BoxGeometry(t, L, t2).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); return this.add(g, col, A.x + d.x / 2, A.y + d.y / 2, A.z + d.z / 2); }
  /** Turned on a wheel: pts [[r, y], …] from the bottom up. */
  lathe(col, pts, x = 0, y = 0, z = 0, n = 32, from = 0, arc = PI * 2) { return this.add(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n, from, arc), col, x, y, z); }
  /** A dome: r wide, h high, its foot at y; ribs = that many raised lines. */
  dome(col, r, h, x, y, z, { n = 36, ribs = 0, rib = col, top = 0 } = {}) { const p = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * PI / 2; p.push([Math.max(top, r * Math.cos(a)) + 0.001, h * Math.sin(a)]); } this.lathe(col, p, x, y, z, n); for (let i = 0; i < ribs; i++) { const a = i / ribs * PI * 2; for (let j = 0; j < 12; j++) { const [r0, y0] = p[j], [r1, y1] = p[j + 1]; this.bar(rib, [x + Math.cos(a) * r0 * 1.01, y + y0, z + Math.sin(a) * r0 * 1.01], [x + Math.cos(a) * r1 * 1.01, y + y1, z + Math.sin(a) * r1 * 1.01], r * 0.03); } } return this; }
  /** Prism: outline [[x, y], …] standing up, d deep along z, from z. */
  prism(col, pts, d, x = 0, y = 0, z = 0, ry = 0) { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))); return this.add(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), col, x, y, z, ry); }
  /** Flat outline on the ground [[x, z], …] raised to h (a floor, a roof, a plinth). holes = outlines cut out of it. */
  slab(col, pts, h, y = 0, holes = []) { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], -p[1]))); for (const q of holes) s.holes.push(new THREE.Path(q.map(p => new THREE.Vector2(p[0], -p[1])))); return this.add(new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }).rotateX(-PI / 2), col, 0, y, 0); }
  /** Saddle roof, ridge along x. */
  gable(col, w, h, d, x, y, z, ry = 0) { const g = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, h)]), { depth: w, bevelEnabled: false }).translate(0, 0, -w / 2).rotateY(PI / 2); return this.add(g, col, x, y, z, ry); }
  /** Pyramid or cone with n sides (n = 4: a square one). */
  spire(col, r, h, x, y, z, n = 4, ry = PI / 4) { return this.add(new THREE.ConeGeometry(r, h, n), col, x, y + h / 2, z, n === 4 ? ry : 0); }
  /** n columns in a row along x, centred, at z; order: 'doric' | 'ionic' | 'corinth'. */
  columns(col, n, gap, r, h, x, y, z, order = 'ionic') { for (let i = 0; i < n; i++) { const X = x + (i - (n - 1) / 2) * gap, c = order === 'doric' ? 0.05 : order === 'ionic' ? 0.07 : 0.12; const f = new THREE.CylinderGeometry(r * 0.84, r, h * (1 - c) - (order === 'doric' ? 0 : r * 0.5), 16, 1), p = f.attributes.position; for (let q = 0; q < p.count; q++) { const k = q % 2 ? 1 : 0.95; p.setX(q, p.getX(q) * k); p.setZ(q, p.getZ(q) * k); } this.add(f, col, X, y + (order === 'doric' ? 0 : r * 0.5) + (h * (1 - c) - (order === 'doric' ? 0 : r * 0.5)) / 2, z); if (order !== 'doric') this.cyl(col, r * 1.25, r * 1.1, r * 0.5, X, y, z, 16); this.cyl(col, r * 0.86, r * (order === 'corinth' ? 1.3 : 1.15), h * c * 0.7, X, y + h * (1 - c), z, 16).box(col, r * 2.5, h * c * 0.3, r * 2.5, X, y + h * (1 - c * 0.3), z); } return this; }
  /** Temple front looking to +z: steps, columns, beam, gable. Its back edge is at z, the columns stand d in front of it. */
  portico(col, { n = 6, gap = 3, r = 0.6, h = 9, d = 4, x = 0, y = 0, z = 0, order = 'ionic', gable = 0.2, steps = 0, dark = col } = {}) { const w = (n - 1) * gap + r * 3.4; if (steps) for (let i = 0; i < steps; i++) this.box(dark, w + 1, 0.17, d + r + 0.6 + (steps - i) * 0.34, x, y - (steps - i) * 0.17, z + (d + r + 0.6 + (steps - i) * 0.34) / 2); this.columns(col, n, gap, r, h, x, y, z + d, order); this.box(col, w, h * 0.13, d + r * 1.4, x, y + h, z + (d + r * 1.4) / 2).box(dark, w + r, h * 0.03, d + r * 2.2, x, y + h * 1.13, z + (d + r * 2.2) / 2); if (gable) { const H = w * gable; this.prism(col, [[-w / 2, 0], [w / 2, 0], [0, H]], d + r, x, y + h * 1.16, z).prism(dark, [[-w / 2 - r, 0], [-w / 2 - r, 0.35], [0, H + 0.5], [w / 2 + r, 0.35], [w / 2 + r, 0], [0, H + 0.05]], d + r * 2.2, x, y + h * 1.16, z); } return this; }
  /** Stairs going up towards −z: n steps, w wide, foot at z. */
  stairs(col, w, n, x, y, z, rise = 0.16, tread = 0.32) { for (let i = 0; i < n; i++) this.box(col, w, rise * (i + 1), tread, x, y, z - (i + 0.5) * tread); return this; }
  /** Round arch in a wall that looks to +z: wall w × h, opening ow wide, spring line at s. */
  arch(col, w, h, ow, s, d, x, y, z, ry = 0) { const r = ow / 2, q = new THREE.Shape(); q.moveTo(-w / 2, 0); q.lineTo(-r, 0); q.lineTo(-r, s); q.absarc(0, s, r, PI, 0, true); q.lineTo(r, 0); q.lineTo(w / 2, 0); q.lineTo(w / 2, h); q.lineTo(-w / 2, h); return this.add(new THREE.ExtrudeGeometry(q, { depth: d, bevelEnabled: false, curveSegments: 10 }), col, x, y, z, ry); }
  mesh(mat, shadow = true) { if (!this.g.length) return new THREE.Group(); const m = new THREE.Mesh(joined(this.g, mat), mat); this.g.forEach(g => g.dispose()); this.g = []; m.castShadow = m.receiveShadow = shadow; return m; }
  /** A front with real windows: wall w × h looking to +z at (x, y, z); nx × ny windows ww × wh, sill at y0, storeys sh apart. Panes go into the kit `glass`. */
  front(col, glass, { w, h, x = 0, y = 0, z = 0, ry = 0, nx, ny, ww = 1.2, wh = 1.9, y0 = 1, sh = 3.6, trim = col, pane = '#2a333a', deep = 0.22, cornice = 0.5, arched = false }) {
    const c = Math.cos(ry), s = Math.sin(ry), P = (u, v, q) => [x + u * c + q * s, y + v, z - u * s + q * c], b = w / nx, B = (kit, colr, W, H, D, u, v, q) => kit.box(colr, W, H, D, ...P(u, v, q), ry);
    B(this, col, w, h, 0.3, 0, 0, -deep - 0.15); for (let i = 0; i <= nx; i++) { const L = i === 0 || i === nx ? (b - ww) / 2 : b - ww, u = -w / 2 + (i === 0 ? L / 2 : i === nx ? w - L / 2 : i * b); B(this, col, L, h, deep, u, 0, -deep / 2); }
    for (let j = 0; j <= ny; j++) { const a = j === 0 ? 0 : y0 + (j - 1) * sh + wh, e = j === ny ? h : y0 + j * sh; if (e > a) for (let i = 0; i < nx; i++) B(this, col, ww + 0.02, e - a, deep, -w / 2 + (i + 0.5) * b, a, -deep / 2); }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const u = -w / 2 + (i + 0.5) * b, v = y0 + j * sh; B(glass, pane, ww, wh, 0.05, u, v, -deep + 0.04); B(this, trim, ww + 0.4, 0.14, 0.34, u, v - 0.14, 0.02); B(this, trim, ww + 0.4, 0.2, 0.3, u, v + wh + (arched ? 0.25 : 0), 0.02); B(this, trim, 0.06, wh, 0.06, u, v, -deep + 0.1); } if (cornice) B(this, trim, w + 0.5, cornice, 0.9, 0, h - cornice, 0.15); return this;
  }
}
// ── Materials, shared by all districts ──
const cache = {}, grain = (m, lit = false) => { m.onBeforeCompile = s => { s.uniforms.gndC = U.gndC; s.uniforms.night = U.night; s.vertexShader = 'varying vec3 kW, kN;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nkN = mat3(modelMatrix) * normal; kW = (modelMatrix * vec4(position, 1.)).xyz;'); s.fragmentShader = 'precision highp sampler2DArray; uniform sampler2DArray gndC; uniform float night; varying vec3 kW, kN;\n' + (lit ? s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .80, .55) * night * (1. - abs(kN.y)) * mix(.75, .3, smoothstep(0., 24., kW.y));') : s.fragmentShader).replace('#include <color_fragment>', '#include <color_fragment>\n{ vec3 a = abs(kN); vec2 q = a.y > .6 ? kW.xz : a.x > a.z ? kW.zy : kW.xy; q = mod(q, 480.); float g = texture(gndC, vec3(q * .55, 1.)).g / .49, b = texture(gndC, vec3(q.yx * .06, 8.)).g / .36; diffuseColor.rgb *= mix(1., g, .45) * mix(1., b, .28);' + (lit ? '' : ' diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.3, .59, .11))), .38 * night);') + ' }'); }; m.customProgramCacheKey = () => 'district-stone' + lit; return m; };
const make = (k, o, f = m => m) => (cache[k] ||= (() => { const m = f(new THREE.MeshStandardMaterial({ name: 'District_' + k, vertexColors: true, ...o })); m.userData.outdoor = m.userData.shared = true; return k === 'glass' || k === 'clear' ? m : wear(m); })());
export const M = {
  stone: () => make('stone', { roughness: 0.88 }, m => grain(m)), /** Stone with floodlights on it at night: only for sights that really are lit. */
  lit: () => make('lit', { roughness: 0.88 }, m => grain(m, true)), plain: () => make('plain', { roughness: 0.6 }), metal: () => make('metal', { roughness: 0.42, metalness: 0.55 }), gold: () => make('gold', { roughness: 0.24, metalness: 0.95 }),
  /** Windows: dark and reflecting by day, warm light at night (the colour you give is the pane; every pane its own brightness). */
  glass: () => make('glass', { roughness: 0.08, metalness: 0.25, envMapIntensity: 1.3 }, m => { m.onBeforeCompile = s => { s.uniforms.night = U.night; s.vertexShader = 'varying vec3 kW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nkW = (modelMatrix * vec4(position, 1.)).xyz;'); s.fragmentShader = 'uniform float night; varying vec3 kW;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '{ vec3 c = floor(kW / vec3(2.4, 3.2, 2.4)); float r = fract(sin(dot(c, vec3(12.9, 78.2, 37.7))) * 43758.5); totalEmissiveRadiance += mix(vec3(1., .66, .34), vec3(1., .87, .68), fract(r * 9.)) * step(kW.y < 5. ? -1. : .45, r) * night * (.5 + .6 * fract(r * 5.)); }'); }; m.customProgramCacheKey = () => 'district-glass'; return m; }),
  /** See-through: domes, halls, railings of glass. */
  clear: () => make('clear', { transparent: true, opacity: 0.38, roughness: 0.06, metalness: 0.3, side: THREE.DoubleSide, depthWrite: false }),
  /** Lamps, neon, screens: always as bright as their colour (toned down by day). */
  glow: () => (cache.glow ||= (() => { const m = new THREE.MeshBasicMaterial({ name: 'District_glow', vertexColors: true, toneMapped: false }); m.userData.outdoor = m.userData.shared = true; return m; })()),
};
/** Once a frame (Districts.update): lamps burn at night. */
export function light(night) { if (cache.glow) cache.glow.color.setScalar(0.4 + night * 1.0); for (const s of signs) s.emissiveIntensity = s.userData.day + night * s.userData.night; }
const signs = new Set();
/** Lettering without a board (bg null) or on one. → Mesh looking to +z, w × h metres. font: any CSS font shorthand without the size. */
export function sign(text, w, h, { color = '#ffffff', bg = null, font = '800 {s}px "Helvetica Neue", Arial, sans-serif', day = 0.15, night = 0.9, pad = 0.12 } = {}) {
  return picture(drawn(() => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.height = 192; c.width = Math.min(2048, Math.max(64, Math.round(192 * w / h))); if (bg) { x.fillStyle = bg; x.fillRect(0, 0, c.width, 192); } const L = text.split('\n'); let s = 192 * (1 - pad * 2) / L.length; x.font = font.replace('{s}', s); const m = Math.max(...L.map(t => x.measureText(t).width)); if (m > c.width * (1 - pad / 2)) { s *= c.width * (1 - pad / 2) / m; x.font = font.replace('{s}', s); } x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; L.forEach((t, i) => x.fillText(t, c.width / 2, 96 + (i - (L.length - 1) / 2) * s * 1.12)); return c; }), w, h, { day, night, cut: !bg });
}
/** Any canvas (or a texture of one, see state/Weight.js) as a flat picture looking to +z (own drawings only). */
export function picture(canvas, w, h, { day = 0.1, night = 0.5, cut = false, rough = 0.6 } = {}) { const t = canvas.isTexture ? canvas : new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 6; const m = new THREE.MeshStandardMaterial({ name: 'District_Sign', map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: day, roughness: rough, alphaTest: cut ? 0.5 : 0 }); m.userData = { outdoor: true, day, night }; signs.add(m); m.addEventListener('dispose', () => { signs.delete(m); t.dispose(); }); return new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); }
/** Put a mesh somewhere: yaw 0 looks to +z. */
export const put = (o, x, y, z, yaw = 0) => { o.position.set(x, y, z); o.rotation.y = yaw; return o; };
/** Many of the same thing in one draw call: L = [[x, y, z, yaw, sx, sy, sz, colour], …] */
export function many(geo, mat, L, shadow = true) { const m = new THREE.InstancedMesh(geo, mat, Math.max(1, L.length)), X = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), c = new THREE.Color(); L.forEach((o, i) => { m.setMatrixAt(i, X.compose(p.set(o[0], o[1], o[2]), q.setFromAxisAngle(Y, o[3] || 0), s.set(o[4] ?? 1, o[5] ?? 1, o[6] ?? 1))); if (o[7]) m.setColorAt(i, c.set(o[7])); }); m.count = L.length; m.castShadow = m.receiveShadow = shadow; m.computeBoundingSphere(); return m; }
export { THREE };
