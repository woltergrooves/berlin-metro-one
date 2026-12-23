// Berlin Life — invaliden/lib: fronts whose windows really lie back in the wall, one draw call for a whole museum. The shader looks into the reveal (idea and code of linden/lib.js, without its
// shops and tiles), the walls come from the survey (data.js). What stands out from the wall (cornices, pilasters) is real stone: Relief.
import { M, THREE } from '../kit.js';
import { U } from '../../city/CityMaterials.js';

export const PI = Math.PI, SERIF = '600 {s}px Georgia, "Times New Roman", serif', SANS = '600 {s}px "Helvetica Neue", Arial, sans-serif';
export const rnd = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7 + 17.3) * 43758.5453; return v - Math.floor(v); }, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** The two sights: middle of the front and its yaw. to(site, u, w): from the axes of the house (u along the front, w out of it) to the city. */
export const NAT = { x: -1930.3, z: -1225, yaw: 24.2 * PI / 180 }, HAM = { x: -2426.3, z: -1046.5, yaw: 30 * PI / 180 };
export const to = (s, u, w) => { const c = Math.cos(s.yaw), n = Math.sin(s.yaw); return [s.x + u * c + w * n, s.z - u * n + w * c]; };

// w: window [width, height, sill, panes side by side], bay and st: width of an axis and height of a storey, d: how deep the pane lies, lit: how many windows burn at night, arch: round head, trim: frame, bar: cross bar
const LOOK = { plaster: 0, ashlar: 1, rust: 2, brick: 3, seam: 7, lattice: 8 }, BLIND = { rust: 'rustwall', brick: 'brickwall', ashlar: 'blind', plaster: 'wall' };
const D = { bay: 4, st: 8, w: [1.8, 4.2, 1.4, 2], d: 0.45, look: 'ashlar', lit: 0.3, arch: 1, trim: 1, bar: 0.6, shop: 0, shine: 0.3, frame: '#4a443b', glass: '#252d32' }, NO = [0, 0, 0, 1];
const STYLES = {
  blind: { w: NO }, wall: { w: NO, look: 'plaster' }, rustwall: { w: NO, look: 'rust' }, brickwall: { w: NO, look: 'brick' }, seam: { w: NO, look: 'seam' }, lattice: { w: NO, look: 'lattice' },
  ground: { look: 'rust', w: [1.7, 4, 2, 2] }, first: { w: [1.75, 4.7, 1.5, 2] }, second: { w: [1.75, 4.2, 1.5, 2] }, bground: { look: 'rust', w: [1.6, 3.9, 2, 2], lit: 0.2 }, bfirst: { look: 'brick', w: [1.6, 4.4, 1.6, 2], lit: 0.2 }, great: { bay: 5.6, w: [2.7, 6.3, 0.9, 4], lit: 0.8 },
  cast: { look: 'plaster', w: [1.6, 4.4, 1.6, 2], d: 0.14, lit: 0, trim: 0, shine: 0, frame: '#a09e97', glass: '#a5a39c' }, attic: { bay: 2.3, st: 3.4, w: [1.15, 1.35, 1.1, 2], look: 'plaster', d: 0.2, arch: 0, trim: 0, bar: 0 },
  arcade: { look: 'plaster', bay: 3.87, w: [1.75, 4.1, 1.5, 2], d: 0.4, lit: 0.35, frame: '#6a6257' }, upper: { look: 'plaster', bay: 3.87, w: [1.55, 3.3, 1.35, 2], d: 0.35, lit: 0.25, frame: '#6a6257' }, small: { look: 'plaster', bay: 3.87, w: [1.35, 2, 1.3, 2], d: 0.3, lit: 0.25, frame: '#6a6257' },
  wing: { look: 'plaster', bay: 3.9, st: 5.4, w: [1.5, 2.9, 1.3, 2], d: 0.32, arch: 0, lit: 0.3, bar: 0.66, frame: '#6a6257' }, aisle: { look: 'plaster', bay: 4.45, w: [2.5, 4.2, 1.2, 3], d: 0.35, lit: 0.5, frame: '#5b5f60' }, box: { look: 'plaster', bay: 6.6, w: [4.6, 2.2, 0.7, 4], d: 0.4, arch: 0, trim: 0, bar: 0, lit: 0.6, frame: '#5b5f60' },
};
const NAMES = Object.keys(STYLES), S = Object.fromEntries(NAMES.map((n, i) => [n, { ...D, ...STYLES[n], i }]));
export const style = n => S[n];
let mat = null;
function table() { const T = new Float32Array(NAMES.length * 20), c = n => new THREE.Color(n); NAMES.forEach((n, i) => { const s = S[n], f = c(s.frame), g = c(s.glass); T.set([...s.w, s.d, LOOK[s.look], s.lit, s.arch, s.trim, s.bar, s.shop, s.shine, f.r, f.g, f.b, 0, g.r, g.g, g.b, 0], i * 20); }); const t = new THREE.DataTexture(T, 5, NAMES.length, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; }
export function fronts() {
  if (mat) return mat; mat = new THREE.MeshStandardMaterial({ name: 'Invaliden_Fronts', vertexColors: true, roughness: 0.88, metalness: 0 });
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, { gndC: U.gndC, night: U.night, kTab: { value: table() } });
    s.vertexShader = 'attribute vec4 cell; varying vec3 kW, kN; varying vec2 kT; varying vec4 kS;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nkN = mat3(modelMatrix) * normal; kW = (modelMatrix * vec4(position, 1.)).xyz; kT = uv; kS = cell;');
    s.fragmentShader = `precision highp sampler2DArray; precision highp sampler2D; uniform sampler2DArray gndC; uniform sampler2D kTab; uniform float night; varying vec3 kW, kN; varying vec2 kT; varying vec4 kS; float kG = 0., kLit = 0., kSh = .3; vec3 kWarm = vec3(1., .74, .44);
      float kh(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float kin(float v, float a, float b, float w) { return smoothstep(a - w, a + w, v) * (1. - smoothstep(b - w, b + w, v)); }
      float line(float v, float w) { return 1. - smoothstep(w, w * 2. + 1e-4, abs(v)); }
      ` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { int id = int(kS.x + .5); vec4 a = texelFetch(kTab, ivec2(0, id), 0), b = texelFetch(kTab, ivec2(1, id), 0), c = texelFetch(kTab, ivec2(2, id), 0); vec3 fr = texelFetch(kTab, ivec2(3, id), 0).rgb, gc = texelFetch(kTab, ivec2(4, id), 0).rgb;
        vec3 N = normalize(kN), an = abs(N), wall = diffuseColor.rgb; vec2 q = an.y > .6 ? kW.xz : an.x > an.z ? kW.zy : kW.xy; q = mod(q, 480.); float g1 = texture(gndC, vec3(q * .55, 1.)).g / .49, g2 = texture(gndC, vec3(q.yx * .06, 8.)).g / .36, fine = max(fwidth(q.x), fwidth(q.y)) + 1e-4, up = step(.5, an.y);
        wall *= mix(1., g1, .32) * mix(1., g2, .3);
        // the wall itself: along = metres along the front, y = height
        float along = kT.x * kS.y, y = kW.y; vec2 e = fwidth(vec2(along, y)) + 1e-4; float ef = max(e.x, e.y), lk = b.y;
        if (lk > .5 && lk < 1.5) { float r = y / .62, o = .5 * step(.5, fract(r * .5)), jy = min(fract(r), 1. - fract(r)) * .62, jx = abs(fract(along / 1.25 + o + .5) - .5) * 1.25, j = max(line(jy, max(.007, e.y * .5)), line(jx, max(.007, e.x * .5))); wall *= 1. + (kh(vec2(floor(along / 1.25 + o), floor(r))) - .5) * .1 * (1. - smoothstep(.1, .5, ef)); wall *= 1. - .3 * j * (1. - smoothstep(.015, .07, ef)); }
        else if (lk > 1.5 && lk < 2.5) { float r = y / .58, jy = min(fract(r), 1. - fract(r)) * .58, o = .5 * step(.5, fract(r * .5)), jx = abs(fract(along / 1.45 + o + .5) - .5) * 1.45; float dk = max(line(jy, .022 + e.y * .5), line(jx, .018 + e.x * .5)); wall *= 1. - .36 * dk * (1. - smoothstep(.05, .22, ef)) - .08 * smoothstep(.05, .22, ef); wall *= 1. + (1. - smoothstep(.02, .1, ef)) * (fract(r) - .5) * .12; }
        else if (lk > 2.5 && lk < 3.5) { float r = q.y / .077, o = .5 * step(.5, fract(r * .5)), k = 1. - smoothstep(.006, .022, ef), j = max(1. - smoothstep(0., .16, fract(r)), 1. - smoothstep(0., .05, fract(q.x / .25 + o))); wall *= 1. + (kh(vec2(floor(q.x / .25 + o), floor(r))) - .5) * .28 * k; wall = mix(wall, vec3(.5, .46, .4), j * .5 * k); }
        else if (lk > 6.5 && lk < 7.5) { float hl = length(N.xz), u = hl > .05 ? (kW.x * -N.z + kW.z * N.x) / hl : kW.x; wall *= 1. - .3 * line(fract(u / .62) - .5, .05 + fine * .4) * (1. - smoothstep(.1, .4, fine)); wall *= mix(.92, 1.08, g2 * .5 + .25); }
        else if (lk > 7.5) { float hl = length(N.xz), u = hl > .05 ? (kW.x * -N.z + kW.z * N.x) / hl : kW.x, v = hl > .3 ? kW.y / hl : kW.z; float l = max(line(fract(u / 1.5) - .5, .03 + fine * .3), line(fract(v / 1.5) - .5, .03 + fine * .3)); kG = 1. - l * .8; kSh = .5; wall = mix(wall, vec3(.62, .65, .64), l * (1. - smoothstep(.3, 1.2, fine))); kLit = .35 * kG; }
        wall *= 1. - .22 * (1. - smoothstep(0., .7, y)) * (1. - up);
        if (a.x > 0. && up < .5) {
          vec2 ce = floor(kT), f = (kT - ce) * kS.yz, w = e * .7; float x0 = (kS.y - a.x) * .5, x1 = x0 + a.x, y0 = a.z, y1 = a.z + a.y, sp = y1 - a.x * .5; vec2 no = ce + floor(kW.xz / 19.); float h = kh(no), h2 = kh(no + 7.);
          vec3 V = inverseTransformDirection(-normalize(vViewPosition), viewMatrix), T = vec3(N.z, 0., -N.x); float vn = max(.1, -dot(V, N)); vec2 dir = vec2(dot(V, T), V.y) / vn, off = clamp(dir * b.x, vec2(-6.), vec2(6.)), p = f + off;
          float hole = kin(f.x, x0, x1, w.x) * kin(f.y, y0, y1, w.y); if (b.w > .5) hole *= mix(1., 1. - smoothstep(a.x * .5 - w.x, a.x * .5 + w.x, length(vec2(f.x - kS.y * .5, max(0., f.y - sp)))), step(sp, f.y));
          // frame of stone round the window with a small roof on it
          if (c.x > .5 && b.w < .5) { float t = kin(f.x, x0 - .2, x1 + .2, w.x) * kin(f.y, y0 - .16, y1 + .2, w.y), hd = kin(f.x, x0 - .32, x1 + .32, w.x) * kin(f.y, y1 + .2, y1 + .4, w.y), sh = kin(f.x, x0 - .26, x1 + .3, w.x) * kin(f.y, y0 - .34, y0 - .16, w.y); wall *= 1. + .13 * t + .2 * hd - .22 * sh; } else if (c.x > .5) { float r = length(vec2(f.x - kS.y * .5, max(0., f.y - sp))); wall *= 1. + .16 * kin(r, a.x * .5, a.x * .5 + .22, w.x) * step(y0, f.y); } else wall *= 1. - .16 * kin(f.x, x0 - .03, x1 + .03, w.x) * kin(f.y, y0 - .2, y0, w.y);
          // where the look goes: a pane, or the side of the reveal
          float in1 = kin(p.x, x0, x1, w.x) * kin(p.y, y0, y1, w.y); if (b.w > .5) in1 *= mix(1., 1. - smoothstep(a.x * .5 - w.x, a.x * .5 + w.x, length(vec2(p.x - kS.y * .5, max(0., p.y - sp)))), step(sp, p.y));
          float hy = (p.y < y0 ? y0 - f.y : y1 - f.y) / (abs(off.y) < 1e-3 ? 1e-3 : off.y), hx = (p.x < x0 ? x0 - f.x : x1 - f.x) / (abs(off.x) < 1e-3 ? 1e-3 : off.x); bool vert = (p.y < y0 || p.y > y1) && (hy < hx || (p.x > x0 && p.x < x1)); float into = clamp(vert ? hy : hx, 0., 1.);
          vec3 side = wall * (vert ? (off.y > 0. ? .42 : .95) : .66) * mix(1., .62, into * smoothstep(.3, 1.4, b.x)); if (y0 < .1 && vert && off.y < 0.) side = vec3(.3, .29, .27) * mix(1., .7, into);
          // pane with frame, middle bars and a cross bar
          float mu = abs(fract((p.x - x0) / a.x * a.w + .5) - .5) * a.x / a.w, bar = min(p.x - x0, x1 - p.x); bar = min(bar, min(p.y - y0, y1 - p.y)); if (a.w > 1.5) bar = min(bar, mu); if (c.y > 0.) bar = min(bar, abs(p.y - (y0 + a.y * c.y))); float pane = smoothstep(.04, .04 + w.x, bar + .01);
          vec3 gl = gc * (.65 + .7 * h); float lamp = step(1. - b.z, h);
          { float cu = step(.66, h2) * step(p.y, y0 + a.y * (.35 + .65 * h)) * .4, blind = step(.86, h2) * step(y1 - a.y * h * .7, p.y); gl = mix(gl, vec3(.6, .57, .5), cu); gl = mix(gl, vec3(.7, .67, .6), blind * .6); gl *= 1. - .35 * smoothstep(y1 - .6, y1, p.y); kLit = lamp; kWarm = mix(vec3(1., .66, .34), vec3(1., .88, .7), h2); }
          vec3 inner = mix(side, mix(fr, gl, pane), in1); float ga = in1 * pane;
          // far away: the average
          float far = smoothstep(.45, 1.3, ef), ar = a.x * a.y / (kS.y * kS.z) * (b.w > .5 ? .9 : 1.); vec3 av = mix(gc * .95, wall * .5, .25); inner = mix(inner, av, far); hole = mix(hole, ar, far); ga = mix(ga, .7, far); kLit = mix(kLit, b.z * .8, far);
          wall = mix(wall, inner, hole); kG = hole * ga; kLit *= kG; kSh = c.w; }
        diffuseColor.rgb = wall; }`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .09, kG);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, kSh, kG);').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += kWarm * kLit * night * .6 + diffuseColor.rgb * vec3(1., .8, .55) * kS.w * (1. - kG) * night * (1. - abs(kN.y)) * mix(.75, .3, smoothstep(0., 24., kW.y));');
  };
  mat.customProgramCacheKey = () => 'invaliden-fronts'; mat.userData.outdoor = mat.userData.shared = true; return mat;
}

// ── Collecting faces ──
const COL = new Map(), rgb = c => { let q = COL.get(c); if (!q) { const k = new THREE.Color(c), h = k.getHSL({}, THREE.SRGBColorSpace); if (h.s > 0.3) k.setHSL(h.h, 0.3 + (h.s - 0.3) * 0.5, h.l, THREE.SRGBColorSpace); COL.set(c, q = [k.r, k.g, k.b]); } return q; };
/** faces.lit = 1: what comes after it is floodlit at night, like M.lit() of the kit. */
export class Faces {
  constructor() { this.P = []; this.N = []; this.C = []; this.T = []; this.S = []; }
  tri(a, b, c, n, col, st, ta = [0, 0], tb = ta, tc = ta, cell = [3, 3]) { this.P.push(...a, ...b, ...c); const k = rgb(col); for (let i = 0; i < 3; i++) { this.N.push(...n); this.C.push(...k); this.S.push(st, cell[0], cell[1], this.lit || 0); } this.T.push(...ta, ...tb, ...tc); }
  quad(a, b, c, d, n, col, st, ta, tb, tc, td, cell) { this.tri(a, b, c, n, col, st, ta, tb, tc, cell); this.tri(a, c, d, n, col, st, ta, tc, td, cell); }
  /** Wall from A to B (the outside on the right hand), y0 to y1, drawn in a style; from = where the storeys begin, st = their height. */
  wall(A, B, y0, y1, col, name, { from = y0, st, bay } = {}) { const L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < 0.03 || y1 - y0 < 0.03) return; const s = S[name], b0 = bay || s.bay, h = st || s.st, n = L < s.w[0] + 0.35 ? 0 : Math.max(1, Math.round(L / b0)), b = n ? L / n : b0, id = n ? s.i : S[BLIND[s.look] || 'blind'].i, e = n ? 0 : 0.001, N = [-(B[1] - A[1]) / L, 0, (B[0] - A[0]) / L], u0 = n ? 0 : e, u1 = n || L / b0 * 0.04 + e, v0 = (y0 - from) / h, v1 = (y1 - from) / h; this.quad([A[0], y0, A[1]], [B[0], y0, B[1]], [B[0], y1, B[1]], [A[0], y1, A[1]], N, col, id, [u0, v0], [u1, v0], [u1, v1], [u0, v1], [b, h]); }
  /** Any flat face with corners [x, y, z]; its front looks up (or to the outside, for a gable). */
  face(V, col, name = 'seam', flip, win) { let nx = 0, ny = 0, nz = 0; V.forEach((a, i) => { const b = V[(i + 1) % V.length]; nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]); }); const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; if (flip ? flip(nx, ny, nz) : ny < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz), f = ay >= ax && ay >= az ? p => [p[0], p[2]] : ax > az ? p => [p[1], p[2]] : p => [p[0], p[1]]; for (const t of THREE.ShapeUtils.triangulateShape(V.map(p => new THREE.Vector2(...f(p))), [])) { let [a, b, c] = t.map(i => V[i]); const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; if ((uy * vz - uz * vy) * nx + (uz * vx - ux * vz) * ny + (ux * vy - uy * vx) * nz < 0) [b, c] = [c, b]; if (win) { const w = S[win.style], l2 = Math.hypot(nx, nz) || 1, u = p => (p[0] * nz - p[2] * nx) / l2 / w.bay, v = p => (p[1] - win.from) / win.st, t = p => [u(p), v(p)]; this.tri(a, b, c, [nx, ny, nz], col, w.i, t(a), t(b), t(c), [w.bay, win.st]); } else this.tri(a, b, c, [nx, ny, nz], col, S[name].i); } }
  flat(rings, y, col, name = 'blind') { const R = rings.map(r => r.map(p => new THREE.Vector2(p[0], p[1]))), all = R.flat(); for (const t of THREE.ShapeUtils.triangulateShape(R[0], R.slice(1))) { let [a, b, c] = t.map(i => [all[i].x, y, all[i].y]); if ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) < 0) [b, c] = [c, b]; this.tri(a, b, c, [0, 1, 0], col, S[name].i); } }
  mesh() { const g = new THREE.BufferGeometry(); for (const [k, v, n] of [['position', this.P, 3], ['normal', this.N, 3], ['color', this.C, 3], ['uv', this.T, 2], ['cell', this.S, 4]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, n)); const m = new THREE.Mesh(g, fronts()); m.castShadow = m.receiveShadow = true; return m; }
}
/** Stone that stands out from a wall: bands, piers, boxes. One mesh of the kit's stone. */
export class Relief {
  constructor() { this.P = []; this.N = []; this.C = []; }
  quad(a, b, c, d, n, col) { const k = rgb(col); this.P.push(...a, ...b, ...c, ...a, ...c, ...d); for (let i = 0; i < 6; i++) { this.N.push(...n); this.C.push(...k); } }
  /** Box on the wall e: from u0 to u1 along it, y0 to y1, standing out from d0 to d. */
  on(e, u0, u1, y0, y1, d, col, d0 = 0, lite = false) { const q = (u, y, w) => [e.a[0] + e.t[0] * u + e.n[0] * w, y, e.a[1] + e.t[1] * u + e.n[1] * w], n = [e.n[0], 0, e.n[1]], t = [e.t[0], 0, e.t[1]]; this.quad(q(u0, y0, d), q(u1, y0, d), q(u1, y1, d), q(u0, y1, d), n, col); this.quad(q(u0, y1, d), q(u1, y1, d), q(u1, y1, d0), q(u0, y1, d0), [0, 1, 0], col); if (lite) return; this.quad(q(u0, y0, d0), q(u1, y0, d0), q(u1, y0, d), q(u0, y0, d), [0, -1, 0], col); this.quad(q(u0, y0, d0), q(u0, y0, d), q(u0, y1, d), q(u0, y1, d0), t.map(v => -v), col); this.quad(q(u1, y0, d), q(u1, y0, d0), q(u1, y1, d0), q(u1, y1, d), t, col); }
  mesh(mat = M.stone()) { const g = new THREE.BufferGeometry(); for (const [k, v] of [['position', this.P], ['normal', this.N], ['color', this.C]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, 3)); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; }
}
export const edge = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { a, b, l, t, n: [-t[1], t[0]], yaw: Math.atan2(-t[1], t[0]) }; };

/** A roof over the rectangle u0…u1, w0…w1: eaves at y, a flat strip of 3 m along the ridge h higher; hip: how far the ends lean in. */
export function roof(f, u0, u1, w0, w1, y, h, col, name = 'seam', { hip = 0, flat = 1.5 } = {}) {
  const long = w1 - w0 > u1 - u0, a0 = long ? w0 : u0, a1 = long ? w1 : u1, b0 = long ? u0 : w0, b1 = long ? u1 : w1, m = (b0 + b1) / 2, q = Math.min(flat, (b1 - b0) / 2 - 0.05), P = (a, b, v) => (long ? [b, v, a] : [a, v, b]), h0 = Array.isArray(hip) ? hip[0] : hip, h1 = Array.isArray(hip) ? hip[1] : hip;
  f.face([P(a0, b0, y), P(a1, b0, y), P(a1 - h1, m - q, y + h), P(a0 + h0, m - q, y + h)], col, name); f.face([P(a0, b1, y), P(a1, b1, y), P(a1 - h1, m + q, y + h), P(a0 + h0, m + q, y + h)], col, name); if (q > 0.02) f.face([P(a0 + h0, m - q, y + h), P(a1 - h1, m - q, y + h), P(a1 - h1, m + q, y + h), P(a0 + h0, m + q, y + h)], col, name);
  for (const [a, k, s] of [[a0, h0, -1], [a1, -h1, 1]]) f.face([P(a, b0, y), P(a, b1, y), P(a + k, m + q, y + h), P(a + k, m - q, y + h)], col, name, (x, up, z) => (Math.abs(up) > 0.02 ? up < 0 : (long ? z : x) * s < 0));
}
/** Four walls round a rectangle, seen from outside (or from inside, for a court). */
export function around(f, u0, u1, w0, w1, y0, y1, col, name, o, inside) { let R = [[u0, w1], [u1, w1], [u1, w0], [u0, w0], [u0, w1]]; if (inside) R = R.reverse(); const E = []; for (let i = 0; i < 4; i++) { f.wall(R[i], R[i + 1], y0, y1, col, name, o); E.push(edge(R[i], R[i + 1])); } return E; }
/** Cornice: three steps and a row of blocks under it. */
export function cornice(r, e, y, col, { d = 0.9, blocks = 0.85, ends = 1 } = {}) { const x = ends * d; r.on(e, -x * 0.35, e.l + x * 0.35, y - 1.5, y - 1.15, d * 0.3, col); r.on(e, -x * 0.75, e.l + x * 0.75, y - 0.55, y - 0.2, d * 0.75, col); r.on(e, -x, e.l + x, y - 0.2, y + 0.12, d, col); if (blocks && e.l > 3) { const n = Math.round(e.l / blocks); for (let i = 0; i < n; i++) { const u = (i + 0.5) * e.l / n; r.on(e, u - 0.16, u + 0.16, y - 1.05, y - 0.55, d * 0.6, col); } } }
