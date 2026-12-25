// Berlin Life — museum/Shell: the house of a picture gallery: walls, doorways, floors and the light from above, all from the plan (gg.plan.js, ang.plan.js).
// Nothing here is lit by lamps of three.js: the light is worked out once per corner point and painted on (Geo.light), so a whole room is a handful of cheap draw calls.
//   Stuff      the few materials everybody shares, and what the hour does to them (tone)
//   Geo        triangles with painted light, one per material and room. Points are [u, y, d]: along the wall, up, out from the wall (frame()), or plain x y z
//   Hall       one room: polygon, walls (edges with their doors), light, and build()
import { THREE } from '../districts/kit.js';

const PI = Math.PI, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const noise = (i, j = 0) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
export { clamp, mix, smooth, noise };
const cols = new Map(), rgb = c => { if (Array.isArray(c)) return c; let q = cols.get(c); if (!q) { const k = new THREE.Color(c); cols.set(c, q = [k.r, k.g, k.b]); } return q; };
export const tint = (c, k) => rgb(c).map(v => v * k);

// ── Drawn surfaces ──
const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const grainy = (x, w, h, k) => { const m = x.getImageData(0, 0, w, h), d = m.data; let s = 7; for (let i = 0; i < d.length; i += 4) { s = (s * 16807) % 2147483647; const q = (s / 2147483647 - 0.5) * k; d[i] += q; d[i + 1] += q; d[i + 2] += q; } x.putImageData(m, 0, 0); };
const plank = (x, X, Y, w, h, i, long) => {
  const v = noise(i, 3), L = 0.86 + v * 0.17, warm = noise(i, 9) * 0.05; x.fillStyle = `rgb(${172 * L},${(136 - warm * 60) * L},${(100 - warm * 140) * L})`; x.fillRect(X, Y, w, h); x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip();
  const n = 9 + (v * 6 | 0); for (let k = 0; k < n; k++) { const q = noise(i * 13 + k, 5), a = 0.05 + 0.13 * noise(k, i); x.strokeStyle = `rgba(${q > 0.7 ? '235,205,160' : '84,54,28'},${a})`; x.lineWidth = 0.6 + q * 1.8; x.beginPath(); const s = q * (long ? h : w), b = (noise(i, k) - 0.5) * 9; if (long) { x.moveTo(X, Y + s); x.bezierCurveTo(X + w * 0.3, Y + s + b, X + w * 0.6, Y + s - b, X + w, Y + s + b * 0.4); } else { x.moveTo(X + s, Y); x.bezierCurveTo(X + s + b, Y + h * 0.3, X + s - b, Y + h * 0.6, X + s + b * 0.4, Y + h); } x.stroke(); }
  x.restore(); x.strokeStyle = 'rgba(46,28,14,.55)'; x.lineWidth = 1.3; x.strokeRect(X, Y, w, h);
};
const FLOOR = {
  /** Oak blocks 8 × 48 cm in herringbone; the picture repeats after 1.92 m and lies at 45 degrees. */
  oak: { size: 1.92, turn: 1, gloss: 0.5, draw: (x, W) => { const w = W / 24, L = w * 6; for (let k = 0; k < 31; k++) for (let j = -4; j < 3; j++) { const i = (k % 24) * 7, m = ((j + (k > 23 ? 2 : 0) + 24) % 2) * 100, X = k * w + j * 2 * L; if (k < 24 && X < W && X > -L) plank(x, X, k * w, L, w, i + m + 1, true); if (X + L < W && X + L > -w) plank(x, X + L, k * w + w - L, w, L, i + m + 51, false); } grainy(x, W, W, 9); } },
  boards: { size: 2.4, gloss: 0.5, draw: (x, W) => { const w = W / 16; for (let k = 0; k < 16; k++) { const o = noise(k, 2) * W; for (const s of [-W, 0]) { plank(x, k * w, o + s, w, W * 0.6, k * 2 + 1, false); plank(x, k * w, o + s + W * 0.6, w, W * 0.4, k * 2 + 2, false); } } grainy(x, W, W, 9); } },
  stone: { size: 3.2, gloss: 0.8, draw: (x, W) => { const w = W / 4, h = W / 4; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const q = 0.95 + noise(i, j) * 0.07; x.fillStyle = `rgb(${214 * q},${204 * q},${187 * q})`; x.fillRect(i * w, j * h, w, h); x.save(); x.beginPath(); x.rect(i * w, j * h, w, h); x.clip(); for (let k = 0; k < 26; k++) { const a = noise(k, i + j * 4), b = noise(k + 40, i + j * 4), r = 3 + 26 * noise(k + 80, j + i * 4), g = x.createRadialGradient((i + a) * w, (j + b) * h, 0, (i + a) * w, (j + b) * h, r); g.addColorStop(0, `rgba(${k % 3 ? '150,138,118' : '244,240,230'},.16)`); g.addColorStop(1, 'rgba(180,170,150,0)'); x.fillStyle = g; x.fillRect(i * w, j * h, w, h); } x.restore(); } x.strokeStyle = 'rgba(112,104,90,.6)'; x.lineWidth = 1.4; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(i * w, 0); x.lineTo(i * w, W); x.moveTo(0, i * h); x.lineTo(W, i * h); x.stroke(); } grainy(x, W, W, 12); } },
  terrazzo: { size: 1.6, gloss: 0.8, draw: (x, W) => { x.fillStyle = '#c3bbab'; x.fillRect(0, 0, W, W); const C = ['#9d9384', '#dcd5c6', '#ab7f6c', '#837b6e', '#cfc1a2', '#e0d9ca']; for (let i = 0; i < 7600; i++) { const X = noise(i, 1) * W, Y = noise(i, 2) * W, r = 1 + 3.4 * noise(i, 3) ** 2, a = noise(i, 4) * 6; x.fillStyle = C[i % 6]; for (const ox of [0, W]) for (const oy of [0, W]) { if (X - ox < -9 && ox === 0) continue; x.beginPath(); for (let k = 0; k < 5; k++) { const q = a + k * 1.257, R = r * (0.7 + 0.6 * noise(i, k + 9)); x[k ? 'lineTo' : 'moveTo'](X - ox + Math.cos(q) * R, Y - oy + Math.sin(q) * R); } x.fill(); } } grainy(x, W, W, 8); } },
};
const FABRIC = (x, W) => { const m = x.createImageData(W, W), d = m.data; for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const q = 238 + 9 * (noise(i, j) - 0.5) + 7 * (noise(i >> 1, (j >> 4) + (i >> 1) * 3) - 0.5) + 7 * (noise((i >> 4) + (j >> 1) * 5, j >> 1) - 0.5) + ((i >> 1) + (j >> 1) & 1 ? 3 : -3), o = (j * W + i) * 4; d[o] = d[o + 1] = d[o + 2] = q; d[o + 3] = 255; } x.putImageData(m, 0, 0); };

export class Stuff {
  constructor(renderer) { this.renderer = renderer; this.mats = []; this.texs = []; this.floors = {}; const B = THREE.MeshBasicMaterial; this.wall = this.own(new B({ name: 'MuseumWall', map: this.tex(256, FABRIC), vertexColors: true })); this.sky = { value: new THREE.Color(1, 1, 1) }; this.soft = this.own(softMaterial()); this.lit = [this.wall]; }
  own(m) { m.userData.outdoor = true; m.toneMapped = false; m.fog = false; m.dithering = true; this.mats.push(m); return m; }
  tex(size, draw, srgb = true) { const t = new THREE.CanvasTexture(typeof draw === 'function' ? canvas(size, size, draw) : draw); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; this.texs.push(t); return t; }
  floor(kind) { return (this.floors[kind] ||= (() => { const f = FLOOR[kind] || FLOOR.oak, m = this.own(new THREE.MeshBasicMaterial({ name: 'MuseumFloor_' + kind, map: this.tex(1024, f.draw), vertexColors: true })); shine(m, f.gloss); this.lit.push(m); return m; })()); }
  /** Everything painted in one go: woodwork (white point of the lettering), paper with print, and the glass that shines (uv above 2: its own brightness). grey = one byte a point. */
  house(grey) { const m = this.house1 = this.own(new THREE.MeshBasicMaterial({ name: 'MuseumHouse', map: grey, vertexColors: true })); m.onBeforeCompile = s => { s.uniforms.sky = this.sky; s.fragmentShader = 'uniform vec3 sky;\n' + s.fragmentShader.replace('#include <map_fragment>', 'float printK = pow(texture2D(map, vMapUv, -.4).r, 2.2); if (vMapUv.y > 1.5) diffuseColor.rgb = sky; else diffuseColor.rgb *= printK;'); }; m.customProgramCacheKey = () => 'museum-house'; this.lit.push(m); return m; }
  /** day 0 … 1, drift = a cloud: the glass roof first, the room after it, the pictures hardly at all. */
  tone(day, drift = 0) { const k = 0.90 + 0.10 * day + drift, w = (1 - day) * 0.075; for (const m of this.lit) m.color.setRGB(k * (1 + w * 0.5), k, k * (1 - w)); const g = 0.80 + 0.2 * day + drift * 2.2; this.sky.value.setRGB(g * (1 + w * 0.6), g * (1 - w * 0.2), g * (1 - w * 2.2)); this.soft.uniforms.tone.value.copy(this.wall.color); this.level = 0.955 + 0.03 * day + drift * 0.5; }
  dispose() { for (const m of this.mats) m.dispose(); for (const t of this.texs) { t.dispose(); if (t.image?.getContext) t.image.width = t.image.height = 1; } }
}
/** Waxed floor: at a low angle it shows the bright ceiling and the dark of the walls, worked out per pixel from the box of the room (attribute box: centre and half size; high: ceiling, edge of the glass). */
function shine(m, gloss) {
  m.onBeforeCompile = s => { s.uniforms.gloss = { value: gloss };
    s.vertexShader = 'attribute vec4 box; attribute vec2 high; attribute vec3 side; varying vec4 vBox; varying vec2 vHigh; varying vec3 vSide; varying vec3 vP, vV;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvBox = box; vHigh = high; vSide = side; vP = position; vV = (modelMatrix * vec4(position, 1.)).xyz - cameraPosition;');
    s.fragmentShader = 'uniform float gloss; varying vec4 vBox; varying vec2 vHigh; varying vec3 vP, vV, vSide;\n' + s.fragmentShader.replace('#include <color_fragment>', `float grainL = dot(diffuseColor.rgb, vec3(.33)); { float n = sin(vP.x * 1.7 + sin(vP.z * 1.1) * 1.3) * sin(vP.z * 1.3 + 2.); diffuseColor.rgb *= 1. + n * .035; }
      #include <color_fragment>
      { vec3 v = normalize(vV); float c = clamp(-v.y, .02, 1.), f = (.03 + .97 * pow(1. - c, 4.)) * gloss * (.75 + grainL * .5); vec2 q = vP.xz + v.xz / c * vHigh.x - vBox.xy, a = abs(q); float far = length(v.xz) / c * vHigh.x, e = max(a.x - vBox.z + vHigh.y, a.y - vBox.w + vHigh.y), g = smoothstep(.25 + far * .12, -.25 - far * .12, e);
      vec3 wallC = vSide * diffuse, up = mix(wallC, vec3(.95, .97, 1.) * diffuse, g); diffuseColor.rgb = mix(diffuseColor.rgb, up, min(f, .5)); }`); };
  m.customProgramCacheKey = () => 'museum-floor';
}
/** Soft shadows (alpha) and the brighter light round a picture (colour, added) in one draw call per room: every quad knows its own box in metres. */
function softMaterial() {
  return new THREE.ShaderMaterial({ name: 'MuseumSoft', uniforms: { tone: { value: new THREE.Color(1, 1, 1) } }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
    vertexShader: 'attribute vec2 at; attribute vec4 half4; attribute vec4 wash; varying vec2 p; varying vec4 b, w; void main(){ p = at; b = half4; w = wash; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 tone; varying vec2 p; varying vec4 b, w; float edge(float x, float h, float s){ return 1. / (1. + exp(-(h - abs(x)) * 2. / s)); }
      float box(vec2 q, vec2 h, float s){ return edge(q.x, h.x, s) * edge(q.y, h.y, s); }
      void main(){ float s = abs(b.z), o = max(0., b.z), k = b.w, a = k * (.55 * box(p + vec2(0., o * .9), b.xy, s * .55) + .45 * box(p + vec2(0., o * 2.), b.xy, s * 1.8)); float q = 1. - min(1., length(max(abs(p) - b.xy * .8, 0.)) / (.9 + min(b.x, b.y) * .2)), l = w.a * q * q * (3. - 2. * q) * (1. - a);
        gl_FragColor = vec4(w.rgb * tone * l, a); gl_FragColor.rgb += (fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) - .5) / 500. * step(.001, w.a); }` });
}

// ── Triangles with painted light ──
export class Geo {
  constructor(light = null) { this.P = []; this.N = []; this.C = []; this.T = []; this.I = []; this.more = {}; this.light = light; this.F = null; }
  /** The wall you work on: { a: [x, z] its left end as you face it, r: to the right, n: into the room }. None = plain x, y, z. */
  frame(f) { this.F = f; return this; }
  to([u, y, d]) { const f = this.F; return f ? [f.a[0] + f.r[0] * u + f.n[0] * d, y, f.a[1] + f.r[1] * u + f.n[1] * d] : [u, y, d]; }
  vert(p, n, c, t) { const k = this.light ? this.light(p, n) : 1; this.P.push(p[0], p[1], p[2]); this.N.push(n[0], n[1], n[2]); if (typeof k === 'number') this.C.push(c[0] * k, c[1] * k, c[2] * k); else this.C.push(c[0] * k[0], c[1] * k[1], c[2] * k[2]); this.T.push(t[0], t[1]); return this.P.length / 3 - 1; }
  /** Four points in world metres, counter-clockwise as you look at it. n = one normal, or four. */
  face(A, B, C, D, col, uv = [[0, 0], [1, 0], [1, 1], [0, 1]], n = null) {
    if (!n) { const a = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], b = [D[0] - A[0], D[1] - A[1], D[2] - A[2]]; let q = cross(a, b); if (Math.hypot(...q) < 1e-9) q = cross([C[0] - A[0], C[1] - A[1], C[2] - A[2]], b); const l = Math.hypot(...q) || 1; n = [q[0] / l, q[1] / l, q[2] / l]; } const four = Array.isArray(n[0]), c = Array.isArray(col) && Array.isArray(col[0]) ? col : null, k = c || rgb(col), i = [A, B, C, D].map((p, j) => this.vert(p, four ? n[j] : n, c ? c[j] : k, uv[j])); this.I.push(i[0], i[1], i[2], i[0], i[2], i[3]); return this;
  }
  quad(a, b, c, d, col, uv, n) { return this.face(this.to(a), this.to(b), this.to(c), this.to(d), col, uv, n); }
  /** A piece of wall cut in small ones, so that the light can change over it. */
  sheet(U, Y, d, col, scale = 1) { const f = this.F, n = [f.n[0], 0, f.n[1]], c = rgb(col), id = Y.map(y => U.map(u => this.vert(this.to([u, y, d]), n, c, [u * scale + f.a[0] + f.a[1], y * scale]))); for (let j = 0; j + 1 < Y.length; j++) for (let i = 0; i + 1 < U.length; i++) { const a = id[j][i], b = id[j][i + 1], e = id[j + 1][i + 1], g = id[j + 1][i]; this.I.push(a, b, e, a, e, g); } return this; }
  /** Box from corner to corner; leave = faces nobody sees: l r (ends) t b (top, bottom) k f (back at d0, front at d1). */
  box(u0, u1, y0, y1, d0, d1, col, leave = '') { const q = (...L) => this.quad(...L, col); if (!leave.includes('f')) q([u0, y0, d1], [u1, y0, d1], [u1, y1, d1], [u0, y1, d1]); if (!leave.includes('k')) q([u1, y0, d0], [u0, y0, d0], [u0, y1, d0], [u1, y1, d0]); if (!leave.includes('l')) q([u0, y0, d0], [u0, y0, d1], [u0, y1, d1], [u0, y1, d0]); if (!leave.includes('r')) q([u1, y0, d1], [u1, y0, d0], [u1, y1, d0], [u1, y1, d1]); if (!leave.includes('t')) q([u0, y1, d1], [u1, y1, d1], [u1, y1, d0], [u0, y1, d0]); if (!leave.includes('b')) q([u0, y0, d0], [u1, y0, d0], [u1, y0, d1], [u0, y0, d1]); return this; }
  /** Box with soft edges on top: cushions, seats, table tops. */
  pad(u0, u1, y0, y1, d0, d1, col, r = 0.03) { this.box(u0, u1, y0, y1 - r, d0, d1, col, 't'); const a = [[u0, d0], [u0, d1], [u1, d1], [u1, d0]], b = [[u0 + r, d0 + r], [u0 + r, d1 - r], [u1 - r, d1 - r], [u1 - r, d0 + r]]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.quad([a[i][0], y1 - r, a[i][1]], [a[j][0], y1 - r, a[j][1]], [b[j][0], y1, b[j][1]], [b[i][0], y1, b[i][1]], col); } return this.quad(...[0, 1, 2, 3].map(i => [b[i][0], y1, b[i][1]]), col); }
  /** Turned: pts [[radius, y], …] from the bottom up round (x, z). arc from … to in turns of the clock seen from above. */
  turn(pts, x, z, col, n = 16, from = 0, to = PI * 2) { const c = rgb(col), S = []; for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[1] - a[1], b[0] - a[0]) || 1; S.push([(b[1] - a[1]) / l, -(b[0] - a[0]) / l]); } const id = pts.map(([r, y], j) => Array.from({ length: n + 1 }, (_, i) => { const t = from + (to - from) * i / n, s = Math.sin(t), k = Math.cos(t), f = this.F, p = f ? this.to([x + s * r, y, z + k * r]) : [x + s * r, y, z + k * r], q = [s * S[j][0], S[j][1], k * S[j][0]], N = f ? [f.r[0] * q[0] + f.n[0] * q[2], q[1], f.r[1] * q[0] + f.n[1] * q[2]] : q; return this.vert(p, N, c, [i / n, y]); })); for (let j = 0; j + 1 < pts.length; j++) for (let i = 0; i < n; i++) this.I.push(id[j][i], id[j][i + 1], id[j + 1][i + 1], id[j][i], id[j + 1][i + 1], id[j + 1][i]); return this; }
  /** Extra numbers for the last n points. */
  put(name, size, v, n) { const a = (this.more[name] ||= { size, v: [] }).v; for (let i = 0; i < n; i++) a.push(...(Array.isArray(v[0]) ? v[i] : v)); return this; }
  /** Takes over another Geo; uv = the one point of the picture all of it gets (none: it keeps its own). */
  join(o, uv = null) { const n = this.P.length / 3; for (const [a, b] of [[this.P, o.P], [this.N, o.N], [this.C, o.C]]) for (const v of b) a.push(v); for (let i = 0; i < o.T.length; i += 2) this.T.push(uv ? uv[0] : o.T[i], uv ? uv[1] : o.T[i + 1]); for (const i of o.I) this.I.push(i + n); return this; }
  mesh(mat, parent) { if (!this.I.length) return null; const g = new THREE.BufferGeometry(), F = (n, a, s) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), s)); F('position', this.P, 3); F('normal', this.N, 3); F('color', this.C, 3); F('uv', this.T, 2); for (const [k, o] of Object.entries(this.more)) F(k, o.v, o.size); g.setIndex(this.P.length / 3 > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.I), 1) : new THREE.BufferAttribute(new Uint16Array(this.I), 1)); const m = new THREE.Mesh(g, mat); m.name = mat.name; m.matrixAutoUpdate = false; m.castShadow = m.receiveShadow = false; parent.add(m); this.P = this.N = this.C = this.T = this.I = []; return m; }
}
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// ── One room ──
const NAMES = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'];
export class Hall {
  constructor(plan, r, i) {
    Object.assign(this, { r, id: r.id, i, H: r.H, x0: r.x - r.W / 2, x1: r.x + r.W / 2, z0: r.z - r.D / 2, z1: r.z + r.D / 2, doors: [], works: [], blocks: [], posts: [] }); const { x0, x1, z0, z1 } = this, c = r.shape === 'oct' ? r.cut || Math.min(r.W, r.D) * 0.29 : 0;
    this.poly = c ? [[x0 + c, z0], [x1 - c, z0], [x1, z0 + c], [x1, z1 - c], [x1 - c, z1], [x0 + c, z1], [x0, z1 - c], [x0, z0 + c]] : [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]; const N = this.poly.length;
    this.edges = this.poly.map((a, k) => { const b = this.poly[(k + 1) % N], len = Math.hypot(b[0] - a[0], b[1] - a[1]), R = [(b[0] - a[0]) / len, (b[1] - a[1]) / len]; return { id: c ? NAMES[k] : NAMES[k * 2], a, b, len, r: R, n: [-R[1], R[0]], gaps: [], works: [], hall: this }; });
    this.edges.forEach((e, k) => { const p = this.edges[(k + N - 1) % N], q = this.edges[(k + 1) % N], m = (s, t) => { const d = 1 + s.n[0] * t.n[0] + s.n[1] * t.n[1]; return [(s.n[0] + t.n[0]) / d, (s.n[1] + t.n[1]) / d]; }; e.m0 = m(p, e); e.m1 = m(e, q); e.yaw = Math.atan2(e.n[0], e.n[1]); });
    this.roof(r.light === 'side'); this.windows = []; this.light = this.light.bind(this);
  }
  /** side = daylight through windows and a flat ceiling, else a glass roof. */
  roof(side) { const { r } = this; this.side = side; this.cove = r.cove ?? (this.side ? 0.35 : clamp(r.H * 0.13, 0.6, 1.15)); this.Hw = r.H - this.cove; this.rim = this.side ? 0 : this.cove + clamp(Math.min(r.W, r.D) * 0.1, 0.7, 1.4); }
  edge(id) { return this.edges.find(e => e.id === id); }
  /** Which wall a point lies on, and how far along it. */
  on(x, z, reach = 0.4) { let best = null, bd = reach; for (const e of this.edges) { const dx = x - e.a[0], dz = z - e.a[1], d = Math.abs(dx * e.n[0] + dz * e.n[1]), u = dx * e.r[0] + dz * e.r[1]; if (d < bd && u > -0.01 && u < e.len + 0.01) { bd = d; best = { e, u }; } } return best; }
  inset(d) { return this.edges.map(e => [e.a[0] + e.m0[0] * d, e.a[1] + e.m0[1] * d]); }
  /** Metres to the nearest wall, negative outside. */
  deep(x, z) { let m = 1e9; for (const e of this.edges) m = Math.min(m, (x - e.a[0]) * e.n[0] + (z - e.a[1]) * e.n[1]); return m; }
  // calm: white walls stay a little darker, so that the glass above is always the brightest thing in the room
  /** Where the light comes from: points of the glass roof, or the windows (and a soft lamp light from the ceiling). Everything is measured against the middle of the walls at eye level. */
  lamps(list = null) {
    const { r, H } = this, S = []; if (list) for (const [x, z, k = 1] of list) S.push([x, H, z, 0, -1, 0, k]); else if (!this.side) { const hx = r.W / 2 - this.rim, hz = r.D / 2 - this.rim, nx = Math.max(2, Math.round(hx)), nz = Math.max(2, Math.round(hz)); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = r.x + hx * ((i + 0.5) / nx * 2 - 1), z = r.z + hz * ((j + 0.5) / nz * 2 - 1); if (this.deep(x, z) > this.rim * 0.8) S.push([x, H + 0.3, z, 0, -1, 0, 1]); } }
    else { for (const w of this.windows) for (const y of [-0.9, 0.9]) S.push([w.x, w.y + y, w.z, w.n[0], 0, w.n[1], 1.5]); const n = this.windows.length, k = n ? 0.32 : 1; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]]) S.push([r.x + a * r.W * 0.27, H, r.z + b * r.D * 0.27, 0, -1, 0, k * Math.max(1, n * 0.5)]); }
    this.S = S; const at = this.edges.map(e => this.shine([e.a[0] + e.r[0] * e.len / 2, 1.7, e.a[1] + e.r[1] * e.len / 2], [e.n[0], 0, e.n[1]])); this.ref = at.reduce((a, b) => a + b, 0) / at.length; const c = rgb(r.wall), l = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11; this.calm = 1 - 0.15 * smooth(0.45, 0.8, l); this.refUp = this.shine([r.x, 0, r.z], [0, 1, 0]);
  }
  shine(p, n) { let s = 0; for (const [x, y, z, a, b, c, k] of this.S) { const dx = x - p[0], dy = y - p[1], dz = z - p[2], q = dx * dx + dy * dy + dz * dz + 0.6, i = dx * n[0] + dy * n[1] + dz * n[2], o = -(dx * a + dy * b + dz * c); if (i > 0 && o > 0) s += k * i * o / (q * q); } return s; }
  /** How bright a point is that looks to n: light from the glass, some from everywhere, darker in corners and near the floor. */
  light(p, n) {
    if (!this.S) this.lamps(); const y = p[1], up = n[1], soft = this.side ? 0.60 : 0.50; let e; if (up > 0.7) e = 0.36 + 0.46 * Math.min(1.3, this.shine(p, n) / this.refUp); else if (up < -0.5) e = this.side ? 0.74 : 0.60; else e = soft + (1 - soft) * Math.min(1.7, this.shine(p, n) / this.ref) ** 0.85; if (Math.abs(up) < 0.7) e *= 1 - 0.20 * Math.exp(-Math.max(0, y) / 0.18);
    for (const q of this.edges) { if (n[0] * q.n[0] + n[2] * q.n[1] > 0.6) continue; const d = Math.max(0, (p[0] - q.a[0]) * q.n[0] + (p[2] - q.a[1]) * q.n[1]); if (d < 3) e *= 1 - (up > 0.7 ? 0.34 : 0.20) * Math.exp(-d / 0.5); }
    e *= up > 0.7 ? 1 : this.calm; const b = Math.abs(up) < 0.7 && this.r.floor !== 'stone' ? 0.06 * (1 - smooth(0, 1.8, y)) : 0; return [e * (1 + b * 0.5), e, e * (1 - b)];
  }
  /** Free stretches of a wall [[u0, u1], …]: without doors, windows and boards. */
  free(e, edge = 0.35) { let L = [[edge, e.len - edge]]; for (const g of e.gaps) L = L.flatMap(([a, b]) => (g[1] <= a || g[0] >= b ? [[a, b]] : [[a, g[0]], [g[1], b]].filter(q => q[1] - q[0] > 0.2))); return L; }

  /** G = { wall, trim, floor, glow, soft }: one Geo each. st = colours of this museum (extra.style). */
  build(G, st) {
    const { r, Hw, edges } = this, wc = r.wall, tc = st.trim, dado = r.dado || st.dado;
    for (const e of edges) {
      for (const g of Object.values(G)) g.frame(e); const holes = [...e.doors || [], ...(e.panes || [])].sort((a, b) => a.u0 - b.u0), cut = [0, e.len], U = [0, 0.12, 0.35, 0.8, 1.6]; for (const o of holes) cut.push(o.u0, o.u1); for (const u of U) cut.push(Math.min(u, e.len / 2), Math.max(e.len - u, e.len / 2)); for (let u = 3; u < e.len - 1.6; u += 1.5) cut.push(u);
      const L = [...new Set(cut.map(u => Math.round(u * 1000) / 1000))].sort((a, b) => a - b).map(u => (u > e.len - 0.002 ? e.len : u)), rows = (a, b) => [a, ...[0.1, 0.25, 0.6, 1.2, 2, 3, 4.2, 5.6, 7].filter(y => y > a + 0.05 && y < b - 0.05), b];
      for (let i = 0; i + 1 < L.length;) { const u = (L[i] + L[i + 1]) / 2, o = holes.find(q => u > q.u0 && u < q.u1); let j = i + 1; while (j + 1 < L.length && holes.find(q => (L[j] + L[j + 1]) / 2 > q.u0 && (L[j] + L[j + 1]) / 2 < q.u1) === o) j++; const S = L.slice(i, j + 1); if (o) { if (o.y0 > 0) G.wall.sheet(S, rows(0, o.y0), 0, wc, 2.4); if (Hw > o.h + 0.01) G.wall.sheet(S, rows(o.h, Hw), 0, wc, 2.4); } else G.wall.sheet(S, rows(0, Hw), 0, wc, 2.4); i = j; }
      // Skirting, dado and cornice run round the room and stop at the doors
      const runs = [], stop = [...e.doors || []].sort((a, b) => a.u0 - b.u0); let from = 0; for (const o of stop) { runs.push([from, o.u0 - st.arch]); from = o.u1 + st.arch; } runs.push([from, e.len]);
      for (const [a, b] of runs) if (b > a + 0.02) { this.run(G.trim, e, st.skirt, a, b, st.skirtColor || tc); if (dado) this.run(G.trim, e, dado.map(([d, y]) => [d, y]), a, b, st.dadoColor || tc); }
      this.run(G.trim, e, st.cornice.map(([d, y]) => [d, Hw + y]), 0, e.len, tc);
      for (const o of e.doors || []) this.doorway(G, e, o, st); for (const o of e.panes || []) this.pane(G, e, o, st);
    }
    for (const g of Object.values(G)) g.frame(null); this.ground(G); const own = st.ceilings?.[r.id]; if (own) own(this, G, st); else if (this.side) this.flat(G, st); else this.sky(G, st);
  }
  /** A moulding along a wall: profile [[out, y], …] from the bottom up, mitred in the corners of the room. */
  run(g, e, prof, a, b, col) { const end = (u, d, y) => { if (u < 0.001) return [e.a[0] + e.m0[0] * d, y, e.a[1] + e.m0[1] * d]; if (u > e.len - 0.001) return [e.b[0] + e.m1[0] * d, y, e.b[1] + e.m1[1] * d]; return [e.a[0] + e.r[0] * u + e.n[0] * d, y, e.a[1] + e.r[1] * u + e.n[1] * d]; }; const n = Math.max(1, Math.round((b - a) / 3)); for (let k = 0; k < n; k++) { const u0 = a + (b - a) * k / n, u1 = a + (b - a) * (k + 1) / n; for (let i = 0; i + 1 < prof.length; i++) { const [d0, y0] = prof[i], [d1, y1] = prof[i + 1]; g.face(end(u0, d0, y0), end(u1, d0, y0), end(u1, d1, y1), end(u0, d1, y1), col); } } }
  /** Half of the opening (to the middle of the wall) and the moulding round it. */
  doorway(G, e, o, st) {
    const g = G.trim, { u0, u1, h } = o, t = o.t / 2 + 0.002, c = st.reveal || st.trim, lo = tint(c, 0.93); g.quad([u0, 0, 0], [u0, 0, -t], [u0, h, -t], [u0, h, 0], lo).quad([u1, 0, -t], [u1, 0, 0], [u1, h, 0], [u1, h, -t], lo).quad([u0, h, -t], [u1, h, -t], [u1, h, 0], [u0, h, 0], tint(c, 1.15)); g.quad([u0, 0.002, 0], [u1, 0.002, 0], [u1, 0.002, -t], [u0, 0.002, -t], st.sill);
    const P = st.arched; for (let i = 0; i + 1 < P.length; i++) { const [s0, d0] = P[i], [s1, d1] = P[i + 1], A = c; g.quad([u0 - s1, 0, d1], [u0 - s0, 0, d0], [u0 - s0, h + s0, d0], [u0 - s1, h + s1, d1], A).quad([u1 + s0, 0, d0], [u1 + s1, 0, d1], [u1 + s1, h + s1, d1], [u1 + s0, h + s0, d0], A).quad([u0 - s0, h + s0, d0], [u1 + s0, h + s0, d0], [u1 + s1, h + s1, d1], [u0 - s1, h + s1, d1], A); }
    if (st.hood) { const w = st.arch, y = h + w; for (const [y0, y1, d, x] of st.hood) g.box(u0 - w - x, u1 + w + x, y + y0, y + y1, 0, d, c, 'k'); }
    if (o.out) this.gate(G, u0, u1, h, t);
  }
  /** The way out: bright doors of glass. */
  gate(G, u0, u1, h, t) { G.glow.quad([u0, 0, -t], [u1, 0, -t], [u1, h, -t], [u0, h, -t], [[0.72, 0.76, 0.78], [0.72, 0.76, 0.78], [0.94, 0.97, 1], [0.94, 0.97, 1]]); const m = (u0 + u1) / 2, k = '#5b5d5e'; for (const u of [u0 + 0.04, m, u1 - 0.04]) G.trim.box(u - 0.04, u + 0.04, 0, h, -t + 0.01, -t + 0.07, k, 'k'); for (const y of [0.05, 2.35, h - 0.05]) G.trim.box(u0, u1, y - 0.05, y + 0.05, -t + 0.01, -t + 0.07, k, 'k'); for (const s of [-1, 1]) G.trim.box(m + s * 0.13 - 0.015, m + s * 0.13 + 0.015, 0.9, 1.5, -t + 0.1, -t + 0.13, '#b9b3a4'); }
  /** A tall window with white cloth in front: the light comes in, the street does not. */
  pane(G, e, o, st) { const { u0, u1, y0, h } = o, t = 0.32, c = st.reveal || st.trim, w = u1 - u0; G.trim.quad([u0, y0, 0], [u0, y0, -t], [u0, h, -t], [u0, h, 0], c).quad([u1, y0, -t], [u1, y0, 0], [u1, h, 0], [u1, h, -t], c).quad([u0, h, -t], [u1, h, -t], [u1, h, 0], [u0, h, 0], c).quad([u0, y0, 0], [u1, y0, 0], [u1, y0, -t], [u0, y0, -t], tint(c, 1.1)); const s = 8; for (let i = 0; i < s; i++) { const a = u0 + w * i / s, b = u0 + w * (i + 1) / s, q = 0.95 + 0.05 * Math.cos(i * 2.6), T = [0.93 * q, 0.95 * q, 0.96 * q], B = [0.80 * q, 0.82 * q, 0.82 * q]; G.glow.quad([a, y0, -t], [b, y0, -t], [b, h, -t], [a, h, -t], [B, B, T, T]); }
    for (const u of [u0 + 0.03, u0 + w / 2, u1 - 0.03]) G.trim.box(u - 0.03, u + 0.03, y0, h, -t + 0.01, -t + 0.06, c, 'k'); const n = Math.max(2, Math.round((h - y0) / 0.9)); for (let i = 0; i <= n; i++) { const y = clamp(y0 + (h - y0) * i / n, y0 + 0.03, h - 0.03); G.trim.box(u0, u1, y - 0.025, y + 0.025, -t + 0.01, -t + 0.05, c, 'k'); }
    const P = st.arched; for (let i = 0; i + 1 < P.length; i++) { const [s0, d0] = P[i], [s1, d1] = P[i + 1]; G.trim.quad([u0 - s1, y0, d1], [u0 - s0, y0, d0], [u0 - s0, h + s0, d0], [u0 - s1, h + s1, d1], c).quad([u1 + s0, y0, d0], [u1 + s1, y0, d1], [u1 + s1, h + s1, d1], [u1 + s0, h + s0, d0], c).quad([u0 - s0, h + s0, d0], [u1 + s0, h + s0, d0], [u1 + s1, h + s1, d1], [u0 - s1, h + s1, d1], c); } G.trim.box(u0 - st.arch - 0.04, u1 + st.arch + 0.04, y0 - 0.07, y0, 0, 0.12, c, 'k'); }
  ground(G) {
    const g = G.floor, f = FLOOR[this.r.floor] || FLOOR.oak, c = [1, 1, 1], R = [0, 0.12, 0.35, 0.8, 1.5].map(d => this.inset(d)), uv = p => { const a = p[0] / f.size, b = p[2] / f.size; return f.turn ? [(a + b) * 0.7071, (b - a) * 0.7071] : this.r.W > this.r.D && this.r.floor === 'boards' ? [b, a] : [a, b]; }, N = this.poly.length, up = [0, 1, 0], n0 = g.P.length / 3, id = R.map(q => q.map(([x, z]) => g.vert([x, 0, z], up, c, uv([x, 0, z]))));
    for (let j = 0; j + 1 < R.length; j++) for (let i = 0; i < N; i++) { const b = (i + 1) % N; g.I.push(id[j][i], id[j + 1][i], id[j + 1][b], id[j][i], id[j + 1][b], id[j][b]); } const m = g.vert([this.r.x, 0, this.r.z], up, c, uv([this.r.x, 0, this.r.z])), L = id[R.length - 1]; for (let i = 0; i < N; i++) g.I.push(L[i], m, L[(i + 1) % N]); const n = g.P.length / 3 - n0; g.put('box', 4, [this.r.x, this.r.z, this.r.W / 2, this.r.D / 2], n).put('high', 2, [this.H, this.side ? 1.2 : this.rim], n).put('side', 3, tint(this.r.wall, 0.8).map(v => v + 0.02), n);
  }
  /** Horizontal polygon at height y between two insets (looking down). */
  ring(g, d0, y0, d1, y1, col, bits = 1) { const A = this.inset(d0), B = this.inset(d1), N = A.length; for (let i = 0; i < N; i++) { const j = (i + 1) % N; for (let k = 0; k < bits; k++) { const p = (P, Q, t, y) => [mix(P[0], Q[0], t), y, mix(P[1], Q[1], t)], a = k / bits, b = (k + 1) / bits; g.face(p(A[i], A[j], a, y0), p(A[i], A[j], b, y0), p(B[i], B[j], b, y1), p(B[i], B[j], a, y1), col); } } }
  /** Light from above: a hollow curve, a flat rim, a raised edge, and glass in steel. */
  sky(G, st) {
    const g = G.trim, c = st.ceiling, { Hw, H, cove, rim } = this, n = 7, keep = g.light; for (let i = 0; i < n; i++) { const a = i / n * PI / 2, b = (i + 1) / n * PI / 2, P = t => [cove * (1 - Math.cos(t)), Hw + cove * Math.sin(t)], k = 0.90 + 0.1 * Math.sin((i + 0.5) / n * PI); g.light = () => k; const [d0, y0] = P(a), [d1, y1] = P(b); this.ring(g, d0, y0, d1, y1, c); } g.light = () => 0.86; this.ring(g, cove, H, rim - 0.12, H, c); g.light = () => 0.95; this.ring(g, rim - 0.12, H, rim - 0.12, H - 0.05, c); g.light = () => 0.8; this.ring(g, rim - 0.12, H - 0.05, rim, H - 0.05, c); g.light = () => 1; this.ring(g, rim, H - 0.05, rim, H + 0.5, c); this.glass(G, this.inset(rim), H + 0.46, st.grid || 1.15, st.steel); g.light = keep;
  }
  /** A field of milky glass over a convex outline, with bars both ways. */
  glass(G, P, y, cell, steel, k = 1) {
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, g = G.glow, N = P.length, L = g.light, hx = (x1 - x0) / 2, hz = (z1 - z0) / 2; g.light = null; const col = (x, z, q = 1) => { const r = Math.hypot((x - cx) / hx, (z - cz) / hz), v = k * q * (1.02 - 0.10 * r * r); return [v * 0.965, v * 0.985, v]; };
    for (let i = 0; i < N; i++) { const a = P[i], b = P[(i + 1) % N], n = 4; for (let j = 0; j < n; j++) { const t0 = j / n, t1 = (j + 1) / n, p = (q, t) => [mix(cx, q[0], t), y, mix(cz, q[1], t)], q = [p(a, t0), p(b, t0), p(b, t1), p(a, t1)]; g.face(q[3], q[2], q[1], q[0], [q[3], q[2], q[1], q[0]].map(v => col(v[0], v[2])), undefined, [0, -1, 0]); } } g.light = L;
    const span = (v, along) => { const T = []; for (let i = 0; i < N; i++) { const a = P[i], b = P[(i + 1) % N], q = along ? 0 : 1, s = 1 - q; if ((a[q] - v) * (b[q] - v) <= 0 && Math.abs(a[q] - b[q]) > 1e-6) T.push(a[s] + (b[s] - a[s]) * (v - a[q]) / (b[q] - a[q])); } return T.length > 1 ? [Math.min(...T), Math.max(...T)] : null; }, B = G.trim, l = B.light, w = 0.025; B.light = (p, n) => (n[1] < -0.5 ? 0.62 : 0.85); const nx = Math.max(1, Math.round((x1 - x0) / cell)), nz = Math.max(1, Math.round((z1 - z0) / cell));
    for (let i = 1; i < nx; i++) { const x = x0 + (x1 - x0) * i / nx, s = span(x, true); if (s) B.box(x - w, x + w, y - 0.07, y, s[0], s[1], steel, 'kft'); } for (let i = 1; i < nz; i++) { const z = z0 + (z1 - z0) * i / nz, s = span(z, false); if (s) B.box(s[0], s[1], y - 0.07, y, z - w, z + w, steel, 'lrt'); } B.light = l;
  }
  /** Light from the side: a flat ceiling with shallow panels. */
  flat(G, st) {
    const g = G.trim, c = st.ceiling, { Hw, H, cove, r } = this, keep = g.light, n = 4; for (let i = 0; i < n; i++) { const a = i / n * PI / 2, b = (i + 1) / n * PI / 2, P = t => [cove * (1 - Math.cos(t)), Hw + cove * Math.sin(t)], [d0, y0] = P(a), [d1, y1] = P(b); this.ring(g, d0, y0, d1, y1, c, 4); }
    const ax = r.W - cove * 2, az = r.D - cove * 2, nx = Math.max(2, Math.round(ax / 1.9)), nz = Math.max(2, Math.round(az / 1.9)), sx = ax / nx, sz = az / nz, m = 0.16, t = 0.14, down = (x0, x1, z0, z1, y, k = c) => g.face([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], k); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const X = r.x - ax / 2 + i * sx, Z = r.z - az / 2 + j * sz, a = X + m, b = X + sx - m, p = Z + m, q = Z + sz - m, o = 0.1; down(X, X + sx, Z, p, H); down(X, X + sx, q, Z + sz, H); down(X, a, p, q, H); down(b, X + sx, p, q, H); const y1 = H + t; for (const [A, B, C, D] of [[[a, p], [b, p], [b - o, p + o], [a + o, p + o]], [[b, p], [b, q], [b - o, q - o], [b - o, p + o]], [[b, q], [a, q], [a + o, q - o], [b - o, q - o]], [[a, q], [a, p], [a + o, p + o], [a + o, q - o]]]) g.face([A[0], H, A[1]], [B[0], H, B[1]], [C[0], y1, C[1]], [D[0], y1, D[1]], tint(c, 0.95)); down(a + o, b - o, p + o, q - o, y1, st.coffer || c); } g.light = keep;
  }
}
