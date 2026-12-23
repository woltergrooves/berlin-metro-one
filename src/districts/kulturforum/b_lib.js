// Berlin Life — kulturforum/b_lib: houses from the survey (b_data.js) with one single material for all fronts. Every triangle carries the number of its front (SK below), the shader looks up in a small
// table how that front is made: window, frame, surround, depth of the reveal (you look into it at an angle), slabs or bricks, stripes, pilasters. So a whole palace is one draw call.
import { Build, M, sign, put, THREE } from '../kit.js';
import { U } from '../../city/CityMaterials.js';
import { Shell, clamp, grow, mix, out, PI } from './lib.js';
import { D } from './b_data.js';

// [bay, storey, window w, h] · [sill, panes side by side, bar at this height, 1 = round arch] · frame, lit · glass, shine · [depth, surround, 0, pilaster] · [slab w, h, shift of every second row, joint (negative: light mortar)] · [stripe from, to, rough, metal] · second colour (stripe) · colour of the surround, 0 = none
const SK = {
  plain: {}, roof: { sl: [0, 0, 0, 0], ro: 0.92 }, tin: { sl: [0.62, 60, 0, 0.35], ro: 0.5, me: 0.35 }, tile: { sl: [0.3, 0.36, 0.5, 0.3], ro: 0.9 }, big: { sl: [2.4, 1.2, 0, 0.28] }, rust: { sl: [1.35, 0.55, 0.5, 0.62] },
  brick: { sl: [0.25, 0.077, 0.5, -0.5] },
  // Kunstgewerbemuseum: brick between bands of raw concrete · Kunstbibliothek · hall in front of them · Gemäldegalerie
  kgm: { c: [7.2, 5.25], sl: [0.25, 0.077, 0.5, -0.45], st: [0, 0.85], c2: '#a7a39a' }, kgmw: { c: [2.4, 5.25], w: [2.2, 2.3, 1.7, 1], sl: [0.25, 0.077, 0.5, -0.45], st: [0, 0.85], c2: '#a7a39a', fr: '#4c4a46', lit: 0.4 },
  kk: { c: [3.6, 4.1], w: [2.5, 1.7, 1.35, 2], sl: [0.25, 0.077, 0.5, -0.4], st: [0, 0.3], c2: '#b7b0a2', fr: '#59595a', deep: 0.3, lit: 0.35 }, gg: { c: [5.4, 13], sl: [1.35, 0.54, 0.5, 0.3], pil: 0.95 },
  wall: { c: [1.5, 3.6], w: [1.42, 3.5, 0.05, 1], fr: '#8d9290', gl: '#3d4d52', lit: 0.9, deep: 0.04, sh: 0.5 }, villa: { c: [3.1, 4.4], w: [1.25, 2.5, 1, 2], bar: 1.8, sl: [1.1, 0.46, 0.5, 0.35], su: 0.24, sc: '#dccbaa', fr: '#e6dfcf', deep: 0.26, lit: 0.35 },
  // Wissenschaftszentrum: bands of rose and light blue, half a storey each, every window alike in a heavy frame · its old house at the canal
  stir: { c: [3.05, 3.9], w: [1.2, 1.5, 1.2, 2], st: [0.98, 2.93], c2: '#a9bccb', su: 0.3, sc: '#cfc7b4', deep: 0.45, fr: '#3f5a54', lit: 0.3 }, old: { c: [2.95, 4.75], w: [1.25, 2.55, 1.15, 2], bar: 1.75, su: 0.26, sc: '#d8caa8', sl: [1.2, 0.5, 0.5, 0.18], fr: '#d9d2c0', deep: 0.3, lit: 0.4 },
  oldb: { c: [2.95, 4.75], w: [1.3, 2.6, 1.2, 2], bar: 1.8, arch: 1, sl: [1.2, 0.52, 0.5, 0.7], fr: '#d9d2c0', deep: 0.4, lit: 0.4 }, arc: { c: [3.05, 3.9], w: [2.1, 3.1, 0, 1], arch: 1, st: [1.9, 3.9], c2: '#a9bccb', gl: '#2b3335', fr: '#3f5a54', deep: 0.6, lit: 0.3 },
  // Shell-Haus: long windows between bands of travertine
  shell: { c: [1.42, 3.297], w: [1.36, 1.62, 0.98, 1], sl: [1.42, 0.55, 0, 0.22], fr: '#2f3331', gl: '#2c383b', deep: 0.13, lit: 0.42, sh: 0.4 }, shop: { c: [2.84, 3.297], w: [2.7, 2.75, 0.25, 2], fr: '#2f3331', gl: '#33403f', deep: 0.2, lit: 0.8, sh: 0.4 },
  hotel: { c: [3.6, 3.55], w: [1.75, 2.35, 0.55, 2], sl: [1.2, 0.59, 0, 0.24], fr: '#4b463e', deep: 0.24, lit: 0.55 }, flat: { c: [2.9, 2.85], w: [1.45, 1.55, 0.9, 2], fr: '#e9e8e3', deep: 0.16, lit: 0.4 },
  // Bendlerblock: rusticated foot, tall windows · the plain wings of the 1930s
  mar: { c: [3.15, 4.6], w: [1.35, 2.6, 1.05, 2], bar: 1.8, su: 0.2, sc: '#c9bea6', sl: [1.3, 0.51, 0.5, 0.2], fr: '#e4ddcb', deep: 0.3, lit: 0.25 }, marb: { c: [3.15, 4.6], w: [1.3, 2.4, 1.2, 2], bar: 1.7, sl: [1.3, 0.51, 0.5, 0.75], fr: '#e4ddcb', deep: 0.42, lit: 0.25 },
  wing: { c: [3.05, 3.9], w: [1.2, 1.95, 1, 2], bar: 1.35, su: 0.16, sc: '#bdb39d', fr: '#ebe6d8', deep: 0.2, lit: 0.25 }, off: { c: [2.7, 3.5], w: [1.5, 2.1, 0.8, 1], fr: '#54585a', deep: 0.2, lit: 0.35, sl: [2.7, 1.17, 0, 0.18] },
  // embassies and state offices
  cop: { c: [2.4, 3.35], w: [0, 0, 0, 1], sl: [60, 0.42, 0, 0.4], ro: 0.6, me: 0.25 }, aus: { c: [2.6, 3.4], w: [1.1, 1.75, 0.9, 1], fr: '#45484a', deep: 0.22, lit: 0.35 },
  bw: { c: [3.4, 3.75], w: [1.3, 2.6, 0.55, 1], sl: [1.7, 0.75, 0, 0.24], fr: '#6d6a62', deep: 0.4, lit: 0.35 }, ind: { c: [2.7, 3.9], w: [0.85, 2.5, 0.7, 1], sl: [0.9, 0.39, 0.5, 0.3], jit: 0.2, fr: '#51342c', deep: 0.42, lit: 0.3 }, indw: { sl: [0.9, 0.39, 0.5, 0.3], jit: 0.2 },
  sa: { c: [3, 3.7], w: [1.7, 2, 0.95, 2], sl: [1.5, 0.61, 0.5, 0.3], jit: 0.2, fr: '#5b4a38', deep: 0.3, lit: 0.35 }, tur: { c: [2.4, 4.2], w: [0.95, 3.1, 0.55, 1], sl: [2.4, 1.05, 0, 0.22], fr: '#7d6647', deep: 0.5, lit: 0.35 }, lace: { c: [1.2, 1.2], w: [0.62, 0.62, 0.29, 1], fr: '#8a7458', gl: '#3b4746', deep: 0.18, lit: 0.8, ro: 0.45, me: 0.35 },
  egy: { c: [3.3, 3.6], w: [1.15, 2.2, 0.7, 1], sl: [1.1, 0.6, 0, 0.3], fr: '#3b2f29', deep: 0.32, lit: 0.3, ro: 0.55 }, pal: { c: [3.2, 4.5], w: [1.3, 2.7, 0.95, 2], bar: 1.85, su: 0.24, sc: '#e2dac6', fr: '#ece6d8', deep: 0.26, lit: 0.35 },
  fes: { c: [2.7, 3.35], w: [2.3, 1.75, 0.85, 2], sl: [1.35, 0.67, 0, 0.2], fr: '#707678', deep: 0.16, lit: 0.45 }, uae: { c: [3.4, 4.1], w: [1.35, 2.7, 0.8, 2], arch: 1, su: 0.26, sc: '#d9c394', sl: [1.2, 0.6, 0.5, 0.2], fr: '#6b5436', deep: 0.42, lit: 0.3 }, sim: { c: [3.6, 3.7], w: [3.1, 1.35, 1.2, 3], sl: [1.8, 3.7, 0, 0.2], fr: '#6d7476', deep: 0.18, lit: 0.45 }, simr: { sl: [0.6, 60, 0, 0.3], ro: 0.45, me: 0.4 },
  bronze: { sl: [0.6, 2.3, 0, 0.45], jit: 0.14, ro: 0.42, me: 0.55 },
};
const ID = new Map(Object.keys(SK).map((k, i) => [k, i])), ROWS = 9; let mat = null;
function table() {
  const n = ID.size, a = new Float32Array(n * ROWS * 4), c = v => { const k = new THREE.Color(v); return [k.r, k.g, k.b]; };
  for (const [k, i] of ID) { const o = SK[k], C = o.c || [3, 3.5], w = o.w || [0, 0, 0, 1], s = o.sl || [0, 0, 0, 0], t = o.st || [0, 0]; a.set([...C, w[0], w[1], w[2], w[3], o.bar || 0, o.arch || 0, ...c(o.fr || '#555555'), o.lit ?? 0.3, ...c(o.gl || '#28333a'), o.sh ?? 0.3, o.deep ?? 0.2, o.su || 0, 0, o.pil || 0, ...s, ...t, o.ro ?? 0.87, o.me ?? 0, ...c(o.c2 || '#ffffff'), o.jit ?? 0.12, ...c(o.sc || '#ffffff'), 0], i * ROWS * 4); }
  const t = new THREE.DataTexture(a, ROWS, n, THREE.RGBAFormat, THREE.FloatType); t.name = 'KulturforumB_Fronts'; t.needsUpdate = true; return t;
}
/** The one material. */
export function front() {
  if (mat) return mat; mat = new THREE.MeshStandardMaterial({ name: 'KulturforumB_Front', vertexColors: true, roughness: 0.87 }); const tab = { value: table() };
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, { gndC: U.gndC, night: U.night, bTab: tab });
    s.vertexShader = 'attribute float skin; varying vec3 bW, bN; varying vec2 bT; flat varying float bI;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nbN = mat3(modelMatrix) * normal; bW = (modelMatrix * vec4(position, 1.)).xyz; bT = uv; bI = skin;');
    s.fragmentShader = `precision highp sampler2DArray; uniform sampler2DArray gndC; uniform highp sampler2D bTab; uniform float night; varying vec3 bW, bN; varying vec2 bT; flat varying float bI; float bG = 0., bR = .87, bM = 0., bS = .3; vec3 bE = vec3(0.);
      vec4 bK(int i) { return texelFetch(bTab, ivec2(i, int(bI + .5)), 0); }
      float bh(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float bin(float v, float a, float b, float w) { return smoothstep(a - w, a + w, v) * (1. - smoothstep(b - w, b + w, v)); }
      float hole(vec2 f, vec4 A, vec4 B, float g, vec2 w) { float x = A.x * .5, h = A.z * .5 + g, y0 = B.x - g, y1 = B.x + A.w + g, r = bin(f.x, x - h, x + h, w.x) * bin(f.y, y0, y1, w.y); if (B.w > .5) { float sp = y1 - h; if (f.y > sp) r *= 1. - smoothstep(h - w.y, h + w.y, length(vec2(f.x - x, f.y - sp))); } return r; }
      ` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { vec4 A = bK(0), B = bK(1), F = bK(2), G = bK(3), P = bK(4), J = bK(5), Z = bK(6), C2 = bK(7), Sc = bK(8); vec3 N = normalize(bN), T = normalize(vec3(N.z + 1e-5, 0., -N.x)); float side = step(abs(N.y), .6); vec2 q = side > .5 ? vec2(dot(bW.xz, T.xz), bW.y) : bW.xz; vec2 qm = mod(q, 480.); bR = Z.z; bM = Z.w; bS = G.w;
        float g = texture(gndC, vec3(qm * .55, 1.)).g / .49, b = texture(gndC, vec3(qm.yx * .06, 8.)).g / .36; vec2 ce = floor(bT), f = (bT - ce) * A.xy, w = fwidth(bT) * A.xy * .75 + 1e-4, wq = fwidth(q) + 1e-4; float fine = max(wq.x, wq.y), has = step(-1., bT.x) * side; vec3 base = diffuseColor.rgb;
        if (Z.y > Z.x) base = mix(base, C2.rgb, bin(f.y, Z.x, Z.y, w.y) * has);
        if (J.x > 0.) { float r = floor(q.y / J.y); vec2 c = vec2(q.x / J.x + J.z * mod(r, 2.), q.y / J.y), id = floor(c), e2 = (.5 - abs(fract(c) - .5)) * J.xy; float jw = min(.012, J.y * .09), e = min(e2.x, e2.y), k = 1. - smoothstep(jw, jw + fine * 1.3, e), fd = 1. - smoothstep(J.y * .12, J.y * .5, fine); base *= 1. + (bh(id + bI) - .5) * C2.a * 2. * fd; base = J.w > 0. ? base * (1. - J.w * k * fd) : mix(base, vec3(.5, .46, .4), k * fd * -J.w); }
        if (P.w > 0. && has > 0.) { float u = min(f.x, A.x - f.x), l = 1. - smoothstep(P.w * .5 - w.x, P.w * .5 + w.x, u); base *= mix(.93, 1.07, l) * (1. - .4 * bin(u, P.w * .5, P.w * .5 + .1, w.x)); }
        base *= mix(1., g, .36) * mix(1., b, .24); if (side > .5) base *= .9 + .1 * smoothstep(0., 1.4, bW.y);
        vec3 col = base; if (A.z > 0. && has > 0.) {
          float fa = smoothstep(.45, 1.3, max(fwidth(bT.x), fwidth(bT.y)) * 1.7), op = hole(f, A, B, 0., w); if (P.y > 0.) { float su = hole(f, A, B, P.y, w); col = mix(col, Sc.rgb * mix(1., g, .3), su * (1. - fa * .7)); col *= 1. - .3 * (1. - su) * hole(f + vec2(0., .1), A, B, P.y, w) * (1. - fa); }
          vec3 V = normalize(bW - cameraPosition); vec2 sl = vec2(dot(V, T), V.y) / max(-dot(V, N), .16) * P.x * (1. - smoothstep(.05, .22, fine)), p = f + sl; vec4 Bq = B; float in2 = hole(p, A, B, 0., w * .7), x0 = (A.x - A.z) * .5; vec2 id = ce + floor(bW.xz / 23.); float h = bh(id);
          float edge = hole(p, A, B, -.07, w), mu = abs(fract((p.x - x0) / A.z * B.y + .5) - .5) * A.z / B.y, fr = edge * (B.y > 1.5 ? smoothstep(.035, .035 + w.x, mu) : 1.); if (B.z > 0.) fr *= smoothstep(.035, .035 + w.y, abs(p.y - B.x - B.z)); fr = mix(fr, .82, smoothstep(.12, .4, fine));
          vec3 gl = G.rgb * (.7 + .6 * h); gl = mix(gl, vec3(.55, .52, .46), step(.74, bh(id + 3.)) * step(B.x + A.w * (.3 + .5 * h), p.y) * .4); gl *= 1. - .5 * smoothstep(.55, 0., B.x + A.w - p.y); vec3 rv = base * (p.y > B.x + A.w ? .42 : p.y < B.x ? .98 : .66), c = mix(rv, mix(F.rgb * .92, gl, fr), in2);
          col = mix(col, c, op * (1. - fa)); float ar = A.z * A.w / (A.x * A.y); col = mix(col, mix(base, G.rgb * .9, ar), fa); bG = mix(op * in2 * fr, ar * .85, fa); float l = mix(step(1. - F.a, h), F.a, fa); bE = mix(vec3(1., .66, .34), vec3(1., .88, .7), bh(id + 9.)) * l * bG; }
        diffuseColor.rgb = col; }`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(bR, .1, bG);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(bM, bS, bG);').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += bE * night * .62;');
  };
  mat.customProgramCacheKey = () => 'kulturforum-b-front'; mat.userData.outdoor = mat.userData.shared = true; return mat;
}

/** A Shell whose faces also know which front they belong to: s.use('villa').wall(…). */
export class Front extends Shell {
  constructor() { super(); this.K = []; this.id = 0; }
  use(n) { this.id = ID.get(n) ?? 0; this.sk = SK[n] || {}; return this; }
  tri(a, b, c, col, ta, tb, tc) { const k = this.id; this.K.push(k, k, k); return super.tri(a, b, c, col, ta, tb, tc); }
  done(shadow = true) { const K = this.K; this.K = []; const m = this.mesh(front(), shadow); if (m.geometry) m.geometry.setAttribute('skin', new THREE.Float32BufferAttribute(K, 1)); return m; }
  /** Wall of whole storeys: between y0 and y1 as many rows as fit (or exactly st high when o.st is given), so that no window is ever cut. */
  face(A, B, y0, y1, col, { bay, st, y2 = y1, n, max = 99 } = {}) { const c = this.sk.c || [3, 3.5], H = Math.min(y1, y2) - y0, s = st || H / clamp(Math.round(H / c[1]), 1, max); return this.wall(A, B, y0, y1, col, { bay: bay || c[0], st: s, from: y0, y2, n: n ?? (this.sk.w || this.sk.st || this.sk.pil ? undefined : 0) }); }
  loop(P, y0, y1, col, o) { P.forEach((p, i) => this.face(p, P[(i + 1) % P.length], y0, y1, col, o)); return this; }
  /** A ledge all round an outline, d out of the wall, from y0 to y1, closed above and below. */
  rim(P, d, y0, y1, col) { const Q = grow(P, d); P.forEach((p, i) => { const j = (i + 1) % P.length, r = P[j], a = Q[i], b = Q[j]; if (Math.hypot(r[0] - p[0], r[1] - p[1]) < 0.05) return; this.wall(a, b, y0, y1, col, { n: 0 }).quad([a[0], y1, a[1]], [b[0], y1, b[1]], [r[0], y1, r[1]], [p[0], y1, p[1]], col).quad([p[0], y0, p[1]], [r[0], y0, r[1]], [b[0], y0, b[1]], [a[0], y0, a[1]], col); }); return this; }
  /** Flat roof with holes (courtyards). L = [outline, hole, …] */
  lid(L, y, col, down = false) { const v = P => P.map(p => new THREE.Vector2(p[0], p[1])), all = L.flat(); for (const t of THREE.ShapeUtils.triangulateShape(v(L[0]), L.slice(1).map(v))) { const [a, b, c] = t.map(i => [all[i][0], y, all[i][1]]), up = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]) < 0; if (up !== down) this.tri(a, b, c, col); else this.tri(a, c, b, col); } return this; }
}

const ABC = '!#$%&()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_abcdefghijklmnopqrstuvwxyz{|}~', num = (s, i) => (ABC.indexOf(s[i]) * ABC.length + ABC.indexOf(s[i + 1])) / 20;
/** b_data.js → [letter, height or null, loops or roof pieces]. Two signs per number, steps of 5 cm; a piece of a pitched roof has a height for every corner. */
export function unpack(name) { return D[name][2].split('`').map(t => { const [h, ...L] = t.split(' '), y = h.length > 1 ? num(h, 1) - 200 : null, n = y === null ? 6 : 4; return [h[0], y, L.map(s => { const P = []; for (let i = 0; i < s.length; i += n) P.push([num(s, i) - 200, num(s, i + 2) - 200, ...(n === 6 ? [num(s, i + 4) - 200] : [])]); return P; })]; }); }
/** Position of a house as a mark wants it. */
export const spot = name => ({ x: D[name][0], z: D[name][1], yaw: 0 });
const hole = P => [...out(P)].reverse();
/** Builds a house. style: letter → { f front, col, roof colour, rf front of the roof, h other height, base: [height, front, colour], par: blank parapet (m), cor: [out, high, colour] cornice, man: [height of the eaves, how far in] a mansard roof up to the survey height, st: exact storey, gates: [[x, z, wide, high], …] openings in the foot }. */
export function house(name, style, s = new Front()) {
  for (const [k, y, L] of unpack(name)) {
    const q = style[k]; if (!q) continue; const edge = (p, r, h0, h1) => { const b = q.base, par = q.par || 0, lo = Math.min(h0, h1), e = lo - par, y0 = b && e > b[0] + 1 ? b[0] : 0; const G = q.gates?.find(o => Math.abs((o[0] - p[0]) * (r[1] - p[1]) - (o[1] - p[1]) * (r[0] - p[0])) / (Math.hypot(r[0] - p[0], r[1] - p[1]) || 1) < 0.5 && (o[0] - p[0]) * (r[0] - p[0]) + (o[1] - p[1]) * (r[1] - p[1]) > 0 && (o[0] - r[0]) * (p[0] - r[0]) + (o[1] - r[1]) * (p[1] - r[1]) > 0), low = (a, c, u, v) => (y0 ? s.use(b[1]).face(a, c, u, v, b[2] || q.col, { max: b[3] || 1 }) : 0); if (G && y0) { const l = Math.hypot(r[0] - p[0], r[1] - p[1]), d = [(r[0] - p[0]) / l * G[2] / 2, (r[1] - p[1]) / l * G[2] / 2], a = [G[0] - d[0], G[1] - d[1]], c = [G[0] + d[0], G[1] + d[1]]; low(p, a, 0, y0); low(c, r, 0, y0); s.use('plain').wall(a, c, G[3], y0, b[2] || q.col, { n: 0 }); } else low(p, r, 0, y0); s.use(q.f).face(p, r, y0, e, q.col, { st: q.st }); if (par || Math.abs(h0 - h1) > 0.02) s.use(q.pf || 'plain').wall(p, r, e, h0, q.pc || q.col, { n: 0, y2: h1 }); }, walls = (P, top) => P.forEach((p, i) => edge(p, P[(i + 1) % P.length], top, top));
    if (y !== null) { const top = q.h ?? y, Q = [out(L[0]), ...L.slice(1).map(hole)]; for (const P of Q) { if (q.man) { const [ye, d] = q.man; walls(P, ye); const I = grow(P, -d); s.use(q.rf || 'tile'); P.forEach((p, i) => { const j = (i + 1) % P.length, r = P[j], a = I[i], b = I[j]; s.quad([p[0], ye, p[1]], [r[0], ye, r[1]], [b[0], top, b[1]], [a[0], top, a[1]], q.roof); }); } else walls(P, top); if (q.cor) s.use('plain').rim(P, q.cor[0], (q.man?.[0] ?? top) - q.cor[1], (q.man?.[0] ?? top) + 0.06, q.cor[2] || q.col); }
      s.use(q.man ? 'roof' : q.lf || 'roof').lid(q.man ? Q.map(P => grow(P, -q.man[1])) : Q, top - (q.sunk || 0), q.man ? q.flat || '#7d7a74' : q.roof); continue; }
    // pitched: the outer edges are those that only one piece has
    const E = new Map(), key = (a, b) => `${a[0].toFixed(1)},${a[1].toFixed(1)}|${b[0].toFixed(1)},${b[1].toFixed(1)}`, R = L.map(P => (P.reduce((n, p, i) => { const r = P[(i + 1) % P.length]; return n + p[0] * r[1] - r[0] * p[1]; }, 0) > 0 ? [...P].reverse() : P)); for (const P of R) P.forEach((p, i) => E.set(key(p, P[(i + 1) % P.length]), 1));
    for (const P of R) { P.forEach((p, i) => { const r = P[(i + 1) % P.length]; if (E.has(key(r, p)) || Math.hypot(r[0] - p[0], r[1] - p[1]) < 0.1) return; edge(p, r, p[2], r[2]); if (q.cor && Math.abs(p[2] - r[2]) < 0.15 && Math.hypot(r[0] - p[0], r[1] - p[1]) > 1.6) { const y1 = Math.min(p[2], r[2]); s.use('plain'); const Lr = Math.hypot(r[0] - p[0], r[1] - p[1]), nx = -(r[1] - p[1]) / Lr * q.cor[0], nz = (r[0] - p[0]) / Lr * q.cor[0], a = [p[0] + nx, p[1] + nz], b = [r[0] + nx, r[1] + nz], c = q.cor[2] || q.col, y0 = y1 - q.cor[1], u = y1 + 0.05; s.wall(a, b, y0, u, c, { n: 0 }).quad([a[0], u, a[1]], [b[0], u, b[1]], [r[0], u, r[1]], [p[0], u, p[1]], c).quad([p[0], y0, p[1]], [r[0], y0, r[1]], [b[0], y0, b[1]], [a[0], y0, a[1]], c); } });
      s.use(q.rf || 'tile'); const v = P.map(p => new THREE.Vector2(p[0], p[1])); for (const t of THREE.ShapeUtils.triangulateShape(v, [])) { const [a, b, c] = t.map(i => [P[i][0], P[i][2] + 0.02, P[i][1]]), up = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]) < 0; if (up) s.tri(a, b, c, q.roof); else s.tri(a, c, b, q.roof); } }
  }
  return s;
}
/** Work on a wall that runs from A to B (city metres, outside on the right hand as you go … seen from outside A is left): k.at so that x runs along it, z out of it. m = the mark. */
export function on(k, m, A, B, d = 0) { const l = Math.hypot(B[0] - A[0], B[1] - A[1]), y = Math.atan2(-(B[1] - A[1]), B[0] - A[0]); k.at((A[0] + B[0]) / 2 - m.x + Math.sin(y) * d, 0, (A[1] + B[1]) / 2 - m.z + Math.cos(y) * d, y); return { L: l, yaw: y, at: (u, v) => [(A[0] + B[0]) / 2 - m.x + Math.cos(y) * u + Math.sin(y) * v, (A[1] + B[1]) / 2 - m.z - Math.sin(y) * u + Math.cos(y) * v] }; }
/** Glazed entrance: panes w × h in a frame, a flat roof before it, two steps. Works in the axes set by on(). */
export function door(k, gl, { x = 0, w = 3, h = 3, n = 3, col = '#3a3d3e', roof = 1.6, rc = '#b9b5ab', steps = 0, stone = '#a9a498' } = {}) { const y = steps * 0.16; k.box(col, w + 0.24, h + 0.16, 0.1, x, y, 0.02); for (let i = 0; i < n; i++) gl.push([x + (i - (n - 1) / 2) * w / n, y + 0.06, 0.1, w / n - 0.09, h - 0.08]); if (roof) k.box(rc, w + 1.4, 0.2, roof, x, y + h + 0.22, roof / 2); for (let i = 0; i < steps; i++) k.box(stone, w + 1.2 + (steps - i) * 0.6, 0.16, 1.5 + (steps - i) * 0.32, x, i * 0.16, (1.5 + (steps - i) * 0.32) / 2); }
/** Panes collected by door() go into a glass Build that stands in the same axes. */
export function panes(g, gl, col = '#33403f') { for (const [x, y, z, w, h] of gl) g.box(col, w, h, 0.05, x, y, z); gl.length = 0; }

// ── Flags: one small picture for all of them. Stripes and simple shapes only, no coats of arms. ──
const FL = { at: ['h', '#c8102e', '#f4f3ee', '#c8102e'], de: ['h', '#1a1a1a', '#c8202a', '#e8b820'], bw: ['h', '#1a1a1a', '#e8b820'], in: ['h', '#ee9a3a', '#f4f3ee', '#2f7d3a'], eg: ['h', '#c8202a', '#f4f3ee', '#1a1a1a'], ee: ['h', '#2f72b8', '#1a1a1a', '#f4f3ee'], ae: ['ae'], za: ['za'], tr: ['tr'], gr: ['gr'], eu: ['eu'], it: ['v', '#2f7d4a', '#f1efe8', '#c03038'], jp: ['jp'] }; let cloth = null;
function flags() {
  if (cloth) return cloth; const c = document.createElement('canvas'); c.width = 512; c.height = 340; const x = c.getContext('2d'), W = 128, H = 85; const star = (cx, cy, r, a = -PI / 2) => { x.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * 0.4 : r, t = a + i * PI / 5; x.lineTo(cx + Math.cos(t) * q, cy + Math.sin(t) * q); } x.fill(); }, poly = (col, ...p) => { x.fillStyle = col; x.beginPath(); for (let i = 0; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.fill(); };
  Object.values(FL).forEach(([k, ...C], i) => { x.save(); x.translate(i % 4 * W, Math.floor(i / 4) * H); x.beginPath(); x.rect(0, 0, W, H); x.clip(); if (k === 'h') C.forEach((q, j) => { x.fillStyle = q; x.fillRect(0, j * H / C.length, W, H / C.length + 1); });
    if (k === 'v') C.forEach((q, j) => { x.fillStyle = q; x.fillRect(j * W / 3, 0, W / 3 + 1, H); }); if (k === 'jp') { x.fillStyle = '#f7f5f0'; x.fillRect(0, 0, W, H); x.fillStyle = '#b5162b'; x.beginPath(); x.arc(W / 2, H / 2, 25, 0, 7); x.fill(); }
    if (k === 'ae') { ['#2f7d3a', '#f4f3ee', '#1a1a1a'].forEach((q, j) => { x.fillStyle = q; x.fillRect(0, j * H / 3, W, H / 3 + 1); }); x.fillStyle = '#c8202a'; x.fillRect(0, 0, W / 4, H); }
    if (k === 'za') { poly('#d03a2c', 0, 0, W, 0, W, H / 2, 0, H / 2); poly('#1f3f8f', 0, H / 2, W, H / 2, W, H, 0, H); poly('#f4f3ee', 0, 0, 18, 0, 62, 28, W, 28, W, 57, 62, 57, 18, H, 0, H); poly('#2f7d4a', 0, 0, 8, 0, 58, 34, W, 34, W, 51, 58, 51, 8, H, 0, H); poly('#e8b820', 0, 10, 46, 42, 0, 75); poly('#1a1a1a', 0, 17, 36, 42, 0, 68); }
    if (k === 'tr') { x.fillStyle = '#d0202c'; x.fillRect(0, 0, W, H); x.fillStyle = '#f7f5f0'; x.beginPath(); x.arc(46, 42, 21, 0, 7); x.fill(); x.fillStyle = '#d0202c'; x.beginPath(); x.arc(52, 42, 17, 0, 7); x.fill(); x.fillStyle = '#f7f5f0'; star(73, 42, 10, PI); }
    if (k === 'gr') { for (let j = 0; j < 9; j++) { x.fillStyle = j % 2 ? '#f4f3ee' : '#2a62a8'; x.fillRect(0, j * H / 9, W, H / 9 + 1); } const u = H / 9 * 5; x.fillStyle = '#2a62a8'; x.fillRect(0, 0, u, u); x.fillStyle = '#f4f3ee'; x.fillRect(u * 0.4, 0, u * 0.2, u); x.fillRect(0, u * 0.4, u, u * 0.2); }
    if (k === 'eu') { x.fillStyle = '#23408f'; x.fillRect(0, 0, W, H); x.fillStyle = '#efc62a'; for (let j = 0; j < 12; j++) star(W / 2 + Math.cos(j * PI / 6) * 28, H / 2 + Math.sin(j * PI / 6) * 28, 5.5); }
    if (k === 'h' && C[0] === '#ee9a3a') { x.strokeStyle = '#26378f'; x.lineWidth = 1.5; x.beginPath(); x.arc(W / 2, H / 2, 11.5, 0, 7); x.stroke(); for (let j = 0; j < 12; j++) { const t = j * PI / 12; x.beginPath(); x.moveTo(W / 2 - Math.cos(t) * 11, H / 2 - Math.sin(t) * 11); x.lineTo(W / 2 + Math.cos(t) * 11, H / 2 + Math.sin(t) * 11); x.stroke(); } } x.restore(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; cloth = new THREE.MeshStandardMaterial({ name: 'KulturforumB_Flags', map: t, side: THREE.DoubleSide, roughness: 0.9 }); cloth.userData.outdoor = cloth.userData.shared = true; return cloth;
}
/** Poles with flags: L = [[code, x, z, height], …] in the axes of the mark, the cloth to the east. Poles go into k, the cloth is one mesh. */
export function hoist(g, k, L) {
  k.at(); const pos = [], uv = [], idx = [], K = Object.keys(FL); for (const [c, x, z, H] of L) { k.cyl('#cfd2d2', 0.07, 0.045, H, x, 0, z, 8).ball('#cfd2d2', 0.09, x, H, z, 8); const i = K.indexOf(c); if (i < 0) continue; const u0 = i % 4 / 4, v1 = 1 - Math.floor(i / 4) / 4, N = 7, b = pos.length / 3; for (let j = 0; j <= N; j++) { const f = j / N, w = Math.sin(f * 5 + x) * 0.16 * f; for (const e of [0, 1]) { pos.push(x + 0.06 + f * 2.3, H - 0.15 - e * 1.5 - f * f * 0.28, z + w); uv.push(u0 + 0.004 + f * 0.242, v1 - 0.005 - e * 0.24); } if (j < N) { const o = b + j * 2; idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } } }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(idx); q.computeVertexNormals(); const m = new THREE.Mesh(q, flags()); m.castShadow = true; g.add(m); return g;
}
/** Railing or fence from a to b (axes of the mark): posts, bars, a stone foot. */
export function fence(k, a, b, { h = 1.9, col = '#34393a', foot = 0.45, stone = '#a8a296', gap = 0.36, post = 3.6 } = {}) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), y = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), P = u => [mix(a[0], b[0], u), mix(a[1], b[1], u)], [mx, mz] = P(0.5); k.box(stone, l, foot, 0.36, mx, 0, mz, y).box(col, l, 0.05, 0.05, mx, h - 0.12, mz, y).box(col, l, 0.05, 0.05, mx, foot + 0.12, mz, y); const n = Math.round(l / gap), N = Math.max(1, Math.round(l / post)); for (let i = 0; i <= n; i++) { const [x, z] = P(i / n); k.box(col, 0.034, h - foot, 0.034, x, foot, z, y); } for (let i = 0; i <= N; i++) { const [x, z] = P(i / N); k.box(col, 0.09, h + 0.05, 0.09, x, 0, z, y); } }
/** One house: walls and roof from the list, then your own work on it. f gets { m, s, k (stone), gl (glass), t (metal), at(A, B, d) → axes of a wall for all three, over(…) → a piece of another front laid on a wall, h(x, z) → axes of the mark }. */
export function work(g, name, style, f) {
  const m = spot(name), s = house(name, style), k = new Build(), gl = new Build(), t = new Build(), q = { g, m, s, k, gl, t, h: (x, z) => [x - m.x, z - m.z], at: (A, B, d = 0) => { on(gl, m, A, B, d); on(t, m, A, B, d); return on(k, m, A, B, d); }, off: () => { k.at(); gl.at(); t.at(); },
    over: (A, B, u0, u1, y0, y1, skin, col, d = 0.06, o) => { const l = Math.hypot(B[0] - A[0], B[1] - A[1]), e = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], P = u => [A[0] + e[0] * u - e[1] * d - m.x, A[1] + e[1] * u + e[0] * d - m.z], a = P(u0), b = P(u1), c = [a[0] + e[1] * d, a[1] - e[0] * d], r = [b[0] + e[1] * d, b[1] - e[0] * d]; s.use(skin).face(a, b, y0, y1, col, o); s.use('plain').wall(c, a, y0, y1, col, { n: 0 }).wall(b, r, y0, y1, col, { n: 0 }).quad([a[0], y1, a[1]], [b[0], y1, b[1]], [r[0], y1, r[1]], [c[0], y1, c[1]], col).quad([c[0], y0, c[1]], [r[0], y0, r[1]], [b[0], y0, b[1]], [a[0], y0, a[1]], col); } };
  f?.(q); q.off(); return close(g, s, k, gl, t);
}
/** Lettering on a wall: text, w, h at u along it (0 = middle), foot at y. */
export function letters(q, A, B, text, w, h, u, y, d = 0.12, o = {}) { const a = on(new Build(), q.m, A, B), [x, z] = a.at(u, d); const e = sign(text, w, h, { color: '#33322e', font: '600 {s}px "Helvetica Neue", Arial, sans-serif', day: 0, night: 0.4, ...o }); q.g.add(put(e, x, y + h / 2, z, a.yaw)); }
/** Everything of one house into its group. */
export function close(g, s, k, gl, metal) { g.add(s.done()); return detail(g, 200, [[k, M.stone(), true], [gl, M.glass(), false], [metal, M.metal(), true]].filter(q => q[0]?.g.length).map(([b, m, c]) => b.mesh(m, c))); }
/** Small work (fences, frames, balconies) that is only drawn when you are nearer than d metres. */
export function detail(g, d, L) { if (!L.length) return g; const l = new THREE.LOD(), q = new THREE.Group(); for (const m of L) q.add(m); l.addLevel(q, 0).addLevel(new THREE.Group(), d); g.add(l); return g; }
export { Build, M, sign, put, THREE };
