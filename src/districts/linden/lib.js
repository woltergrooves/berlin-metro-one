// Berlin Life — linden/lib: whole streets of houses in one draw call per group. The walls come from the survey (data.js), the fronts are drawn by one shader from a table of styles: windows
// that really lie back in the wall (the shader looks into the reveal, no triangles), shops you can look into, arcades, ashlar, rusticated stone, brick, tiles. What stands out from the wall
// (cornices, string courses, pilasters, awnings, dormers) is real and only drawn close by.
import { M, THREE } from '../kit.js';
import { U } from '../../city/CityMaterials.js';
import { AT, ORIGIN, PACK } from './data.js';

export const PI = Math.PI, SANS = '700 {s}px "Helvetica Neue", Arial, sans-serif', SERIF = '600 {s}px Georgia, "Times New Roman", serif';
/** The streets lie 4.6 degrees askew: u along Unter den Linden to the east, v along Friedrichstraße to the south. */
const A = -4.6 * PI / 180, CA = Math.cos(A), SA = Math.sin(A);
export const uv = (x, z) => [x * CA + z * SA, -x * SA + z * CA], xz = (u, v) => [u * CA - v * SA, u * SA + v * CA], YAW = -A;

// ── Styles. w: window [width, height, sill, panes side by side], bay and st: width of an axis and height of a storey (metres), d: how deep the pane lies, look: the wall (LOOK), lit: how many windows burn at night,
// arch: round head, trim: frame round the window, bar: height of the cross bar (0 to 1), shop: you see into a room, shine ──
const LOOK = { plaster: 0, ashlar: 1, rust: 2, brick: 3, panel: 4, gravel: 5, tile: 6, seam: 7, lattice: 8 };
const D = { bay: 3, st: 3.6, w: [1.4, 2.1, 0.8, 2], d: 0.28, look: 'ashlar', lit: 0.36, arch: 0, trim: 0, bar: 0, shop: 0, shine: 0.3, frame: '#4a4842', glass: '#27323a' };
const STYLES = {
  blind: { w: [0, 0, 0, 1] }, wall: { w: [0, 0, 0, 1], look: 'plaster' }, gravel: { w: [0, 0, 0, 1], look: 'gravel' }, tile: { w: [0, 0, 0, 1], look: 'tile' }, seam: { w: [0, 0, 0, 1], look: 'seam' }, lattice: { w: [0, 0, 0, 1], look: 'lattice' },
  yard: { bay: 3.1, w: [1.35, 1.9, 0.9, 2], d: 0.16, look: 'plaster', frame: '#d6d3ca' },
  stone: { w: [1.55, 2.25, 0.7, 2], d: 0.36 }, dense: { bay: 2, st: 3.5, w: [1.05, 2, 0.75, 1], d: 0.4 }, punch: { bay: 2.5, st: 3.4, w: [1.35, 1.75, 0.85, 1], d: 0.3 }, square: { bay: 2.55, st: 3.1, w: [1.75, 2, 0.6, 2], d: 0.55, frame: '#2b2a28' },
  grid: { bay: 3.3, st: 3.6, w: [2.7, 2.95, 0.3, 2], d: 0.55, frame: '#34393b', glass: '#2c3c44', lit: 0.5 }, wide: { bay: 5.3, st: 4.4, w: [4, 3.75, 0.3, 3], d: 1.5, frame: '#2e2f2e', glass: '#28363c', lit: 0.5 },
  slot: { bay: 1.75, st: 3.7, w: [0.98, 3, 0.35, 1], d: 0.55, frame: '#3a3833' }, tall: { bay: 4.2, st: 6.2, w: [1.9, 4.4, 0.8, 2], d: 0.7, look: 'panel', bar: 0.7, frame: '#5a5d5c' },
  old: { bay: 2.9, st: 3.9, w: [1.3, 2.35, 0.8, 2], d: 0.32, trim: 1, bar: 0.68, frame: '#efe9da' }, round: { bay: 3, st: 4.4, w: [1.5, 3, 0.75, 2], d: 0.36, arch: 1, trim: 1, bar: 0.62, frame: '#e6dfce' }, great: { bay: 4.2, st: 6.4, w: [1.8, 3.7, 1.2, 2], d: 0.5, trim: 1, bar: 0.66, frame: '#5b5348' },
  stage: { bay: 6, st: 7.4, w: [1.7, 3.2, 2, 2], d: 0.25, look: 'plaster' }, office: { bay: 2.4, st: 3.35, w: [1.75, 1.75, 0.85, 2], d: 0.18, look: 'panel', frame: '#dcdcd6' }, ribbon: { bay: 3.2, st: 3.5, w: [3.12, 1.85, 0.85, 3], d: 0.2, look: 'panel', frame: '#8b9290', glass: '#34464b', lit: 0.45 },
  balcony: { bay: 3.4, st: 3.35, w: [2.9, 2.55, 0.25, 3], d: 0.85, look: 'plaster', frame: '#e8e6e0', lit: 0.4 }, stripes: { bay: 2.2, st: 3.4, w: [1.25, 3.1, 0.15, 1], d: 0.35, look: 'plaster', frame: '#3b302b' },
  glass: { bay: 1.5, st: 3.6, w: [1.43, 3.2, 0.36, 1], d: 0.06, look: 'plaster', frame: '#94a09f', glass: '#38545a', lit: 0.5, shine: 0.6 }, night: { bay: 1.62, st: 3.75, w: [1.56, 3.35, 0.36, 1], d: 0.05, look: 'plaster', frame: '#5d6b6a', glass: '#1f3436', lit: 0.45, shine: 0.65 },
  shop: { bay: 4.1, st: 4.9, w: [3.45, 3.95, 0.3, 2], d: 0.5, shop: 1, lit: 0.95, bar: 0.8, frame: '#2d2b28' }, arcade: { bay: 4.9, st: 5.2, w: [4.05, 4.4, 0.02, 3], d: 2.6, shop: 1, lit: 0.95, frame: '#2d2b28' }, vault: { bay: 4.1, st: 5.4, w: [2.75, 4.3, 0.35, 2], d: 0.7, arch: 1, look: 'rust', shop: 1, lit: 0.9, bar: 0.6, frame: '#33302b' },
  foot: { bay: 2.9, st: 4.6, w: [1.45, 2.5, 1.1, 2], d: 0.45, look: 'rust', bar: 0.66, frame: '#5a5348' }, plinth: { bay: 4.2, st: 6, w: [1.5, 2.6, 1.6, 2], d: 0.5, look: 'rust', frame: '#4c463c' }, lobby: { bay: 3, st: 5, w: [2.8, 4.4, 0.1, 2], d: 0.25, shop: 1, lit: 0.95, shine: 0.5, look: 'plaster', frame: '#59605f' },
};
const NAMES = Object.keys(STYLES), S = Object.fromEntries(NAMES.map((n, i) => [n, { ...D, ...STYLES[n], i }]));
export const style = n => S[n];
let mat = null;
function table() { const T = new Float32Array(NAMES.length * 20), c = n => new THREE.Color(n); NAMES.forEach((n, i) => { const s = S[n], f = c(s.frame), g = c(s.glass); T.set([...s.w, s.d, LOOK[s.look], s.lit, s.arch, s.trim, s.bar, s.shop, s.shine, f.r, f.g, f.b, 0, g.r, g.g, g.b, 0], i * 20); }); const t = new THREE.DataTexture(T, 5, NAMES.length, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; }
export function fronts() {
  if (mat) return mat; mat = new THREE.MeshStandardMaterial({ name: 'Linden_Fronts', vertexColors: true, roughness: 0.88, metalness: 0 });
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
        else if (lk > 3.5 && lk < 4.5) { vec2 p = abs(fract(kT + .5) - .5) * kS.yz; wall *= 1. - .34 * max(line(p.x, .012 + e.x * .4), line(p.y, .012 + e.y * .4)) * (1. - smoothstep(.04, .2, ef)); }
        else if (lk > 4.5 && lk < 5.5) wall *= .86 + .28 * texture(gndC, vec3(q * .11, 8.)).g / .36;
        else if (lk > 5.5 && lk < 6.5) { float hl = length(N.xz) + 1e-3, v = kW.y / hl / .36, k = 1. - smoothstep(.04, .2, fine), u = (kW.x * -N.z + kW.z * N.x) / hl / .25; wall *= .8; wall *= 1. + k * ((fract(v) - .5) * .34 + (kh(vec2(floor(u), floor(v))) - .5) * .16 - .2 * line(fract(u) - .5, .08)); }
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
          if (c.z > .5) { vec3 r = vec3(dir.x, dir.y, 1.); float tb = 5., tf = r.y < -1e-3 ? (p.y - .1) / -r.y : 99., tc = r.y > 1e-3 ? (y1 + .1 - p.y) / r.y : 99., t = min(tb, min(tf, tc)); vec2 hp = p.xy + r.xy * t + vec2(ce.x * kS.y, 0.); vec3 room;
            if (t == tb) { vec2 s = vec2(hp.x / .55, hp.y / .62), si = floor(s), sf = fract(s); float k = kh(si + no); room = mix(vec3(.46, .4, .33), vec3(.24, .2, .16), step(sf.y, .12)); vec3 th = mix(vec3(.5, .2, .16), mix(vec3(.2, .3, .42), vec3(.62, .55, .4), step(.6, k)), step(.3, k)); room = mix(room, th, step(.28, k) * step(.14, sf.y) * step(sf.y, .3 + .6 * k) * step(.12, sf.x) * step(sf.x, .88) * step(hp.y, 2.6)); } else if (t == tf) room = vec3(.3, .25, .2) * (.8 + .4 * kh(floor(vec2(hp.x, t) / .6))); else { vec2 s = fract(vec2(hp.x / 1.6, t / 1.3)) - .5; room = mix(vec3(.55, .53, .48), vec3(1.4, 1.25, .95), 1. - smoothstep(.1, .14, length(s))); }
            gl = mix(gc * .6, room * mix(.55, .95, lamp), .62 * mix(1., .35, t / 5.)); kLit = lamp * .75; kWarm = room * vec3(1.35, 1.15, .88); }
          else { float cu = step(.66, h2) * step(p.y, y0 + a.y * (.35 + .65 * h)) * .4, blind = step(.86, h2) * step(y1 - a.y * h * .7, p.y); gl = mix(gl, vec3(.6, .57, .5), cu); gl = mix(gl, vec3(.7, .67, .6), blind * .6); gl *= 1. - .35 * smoothstep(y1 - .6, y1, p.y); kLit = lamp; kWarm = mix(vec3(1., .66, .34), vec3(1., .88, .7), h2); }
          vec3 inner = mix(side, mix(fr, gl, pane), in1); float ga = in1 * pane;
          // far away: the average
          float far = smoothstep(.45, 1.3, ef), ar = a.x * a.y / (kS.y * kS.z) * (b.w > .5 ? .9 : 1.); vec3 av = mix(gc * .95, wall * .5, .25); inner = mix(inner, av, far); hole = mix(hole, ar, far); ga = mix(ga, .7, far); kLit = mix(kLit, b.z * .8, far);
          wall = mix(wall, inner, hole); kG = hole * ga; kLit *= kG; kSh = c.w; }
        diffuseColor.rgb = wall; }`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .09, kG);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, kSh, kG);').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += kWarm * kLit * night * .6;');
  };
  mat.customProgramCacheKey = () => 'linden-fronts'; mat.userData.outdoor = mat.userData.shared = true; return mat;
}

// ── Collecting faces ──
const COL = new Map(), rgb = c => { let q = COL.get(c); if (!q) { const k = new THREE.Color(c), h = k.getHSL({}, THREE.SRGBColorSpace); if (h.s > 0.3) k.setHSL(h.h, 0.3 + (h.s - 0.3) * 0.5, h.l, THREE.SRGBColorSpace); COL.set(c, q = [k.r, k.g, k.b]); } return q; };
export class Faces {
  constructor() { this.P = []; this.N = []; this.C = []; this.T = []; this.S = []; }
  tri(a, b, c, n, col, st, ta = [0, 0], tb = ta, tc = ta, cell = [3, 3]) { this.P.push(...a, ...b, ...c); const k = rgb(col); for (let i = 0; i < 3; i++) { this.N.push(...n); this.C.push(...k); this.S.push(st, cell[0], cell[1], 0); } this.T.push(...ta, ...tb, ...tc); }
  quad(a, b, c, d, n, col, st, ta, tb, tc, td, cell) { this.tri(a, b, c, n, col, st, ta, tb, tc, cell); this.tri(a, c, d, n, col, st, ta, tc, td, cell); }
  /** Wall from A to B (the outside on the right hand), y0 to y1, drawn in a style; from = where the storeys begin, st = their height. */
  wall(A, B, y0, y1, col, name, { from = y0, st, bay } = {}) { const L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < 0.03 || y1 - y0 < 0.03) return; const s = S[name], b0 = bay || s.bay, h = st || s.st, n = L < s.w[0] + 0.35 ? 0 : Math.max(1, Math.round(L / b0)), b = n ? L / n : b0, id = n ? s.i : s.look === 'rust' ? S.foot.i : S.blind.i, e = n ? 0 : 0.001, N = [-(B[1] - A[1]) / L, 0, (B[0] - A[0]) / L], u0 = n ? 0 : e, u1 = n || L / b0 * 0.04 + e, v0 = (y0 - from) / h, v1 = (y1 - from) / h; this.quad([A[0], y0, A[1]], [B[0], y0, B[1]], [B[0], y1, B[1]], [A[0], y1, A[1]], N, col, id, [u0, v0], [u1, v0], [u1, v1], [u0, v1], [b, h]); }
  /** Any flat face with corners [x, y, z]; its front looks up (or to the outside, for a gable). */
  face(V, col, name, flip, win) { let nx = 0, ny = 0, nz = 0; V.forEach((a, i) => { const b = V[(i + 1) % V.length]; nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]); }); const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; if (flip ? flip(nx, ny, nz) : ny < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz), f = ay >= ax && ay >= az ? p => [p[0], p[2]] : ax > az ? p => [p[1], p[2]] : p => [p[0], p[1]]; for (const t of THREE.ShapeUtils.triangulateShape(V.map(p => new THREE.Vector2(...f(p))), [])) { let [a, b, c] = t.map(i => V[i]); const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; if ((uy * vz - uz * vy) * nx + (uz * vx - ux * vz) * ny + (ux * vy - uy * vx) * nz < 0) [b, c] = [c, b]; if (win) { const w = S[win.style], l2 = Math.hypot(nx, nz) || 1, u = p => (p[0] * nz - p[2] * nx) / l2 / w.bay, v = p => (p[1] - win.from) / win.st, t = p => [u(p), v(p)]; this.tri(a, b, c, [nx, ny, nz], col, w.i, t(a), t(b), t(c), [w.bay, win.st]); } else this.tri(a, b, c, [nx, ny, nz], col, S[name].i); } }
  flat(rings, y, col, name = 'gravel') { const R = rings.map(r => r.map(p => new THREE.Vector2(p[0], p[1]))), all = R.flat(); for (const t of THREE.ShapeUtils.triangulateShape(R[0], R.slice(1))) { let [a, b, c] = t.map(i => [all[i].x, y, all[i].y]); if ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) < 0) [b, c] = [c, b]; this.tri(a, b, c, [0, 1, 0], col, S[name].i); } }
  mesh() { const g = new THREE.BufferGeometry(); for (const [k, v, n] of [['position', this.P, 3], ['normal', this.N, 3], ['color', this.C, 3], ['uv', this.T, 2], ['cell', this.S, 4]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, n)); const m = new THREE.Mesh(g, fronts()); m.castShadow = m.receiveShadow = true; return m; }
}
/** Stone that stands out from a wall: bands, piers, boxes. One mesh of the kit's stone. */
export class Relief {
  constructor() { this.P = []; this.N = []; this.C = []; }
  quad(a, b, c, d, n, col) { const k = rgb(col); this.P.push(...a, ...b, ...c, ...a, ...c, ...d); for (let i = 0; i < 6; i++) { this.N.push(...n); this.C.push(...k); } }
  /** Box on the wall e: from u0 to u1 along it, y0 to y1, standing out from d0 to d. */
  on(e, u0, u1, y0, y1, d, col, d0 = 0, lite = false) { const q = (u, y, w) => [e.a[0] + e.t[0] * u + e.n[0] * w, y, e.a[1] + e.t[1] * u + e.n[1] * w], n = [e.n[0], 0, e.n[1]], t = [e.t[0], 0, e.t[1]]; this.quad(q(u0, y0, d), q(u1, y0, d), q(u1, y1, d), q(u0, y1, d), n, col); this.quad(q(u0, y1, d), q(u1, y1, d), q(u1, y1, d0), q(u0, y1, d0), [0, 1, 0], col); if (lite) return; this.quad(q(u0, y0, d0), q(u1, y0, d0), q(u1, y0, d), q(u0, y0, d), [0, -1, 0], col); this.quad(q(u0, y0, d0), q(u0, y0, d), q(u0, y1, d), q(u0, y1, d0), t.map(v => -v), col); this.quad(q(u1, y0, d), q(u1, y0, d0), q(u1, y1, d0), q(u1, y1, d), t, col); }
  /** An awning: hangs from y1 at the wall to y0, d in front of it. */
  awning(e, u0, u1, y0, y1, d, col) { const q = (u, y, w) => [e.a[0] + e.t[0] * u + e.n[0] * w, y, e.a[1] + e.t[1] * u + e.n[1] * w], h = y1 - y0, l = Math.hypot(h, d), n = [e.n[0] * h / l, d / l, e.n[1] * h / l]; this.quad(q(u0, y0, d), q(u1, y0, d), q(u1, y1, 0), q(u0, y1, 0), n, col); this.quad(q(u0, y1, 0.02), q(u1, y1, 0.02), q(u1, y0, d), q(u0, y0, d), n.map(v => -v), col); this.quad(q(u0, y0 - 0.25, d), q(u1, y0 - 0.25, d), q(u1, y0, d), q(u0, y0, d), [e.n[0], 0, e.n[1]], col); }
  mesh() { const g = new THREE.BufferGeometry(); for (const [k, v] of [['position', this.P], ['normal', this.N], ['color', this.C]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, 3)); const m = new THREE.Mesh(g, M.stone()); m.castShadow = m.receiveShadow = true; return m; }
}

// ── The packed shapes ──
let bytes = null; const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function read(at) { if (!bytes) { const s = PACK.replace(/=+$/, ''), n = s.length; bytes = new Uint8Array(n * 3 >> 2); const inv = new Uint8Array(128); for (let i = 0; i < 64; i++) inv[B64.charCodeAt(i)] = i; for (let i = 0, o = 0, b = 0, k = 0; i < n; i++) { b = b << 6 | inv[s.charCodeAt(i)]; k += 6; if (k >= 8) { k -= 8; bytes[o++] = b >> k & 255; b &= (1 << k) - 1; } } } let p = at; return () => { let v = 0, m = 1, c; do { c = bytes[p++]; v += (c & 127) * m; m *= 128; } while (c > 127); return v % 2 ? -(v + 1) / 2 : v / 2; }; }
/** One house in metres from the middle of its group: { W: [[y0, y1, yard, [[x, z] …]] …], F: [[y, rings] …], S and G: [[[x, y, z] …] …] } */
export function unpack(id) { const r = read(AT[id][1]); let x = 0, z = 0, y = 0; const pt = () => [(x += r()) / 10, (z += r()) / 10], p3 = () => { const [a, b] = pt(); return [a, (y += r()) / 10, b]; }, rep = (n, f) => Array.from({ length: n }, f), poly = () => rep(r(), () => rep(r(), p3)); return { W: rep(r(), () => { const y0 = r() / 10, y1 = r() / 10, f = r(); return [y0, y1, f, rep(r(), pt)]; }), F: rep(r(), () => { const h = r() / 10; return [h, rep(r(), () => rep(r(), pt))]; }), S: poly(), G: poly() }; }
export const middle = id => ORIGIN[AT[id][0]], group = id => AT[id][0], IDS = Object.keys(AT);
export const edge = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { a, b, l, t, n: [-t[1], t[0]], yaw: Math.atan2(-t[1], t[0]) }; };

/** Size of a gable. */
const big = V => { let x = 0, y = 0, z = 0; V.forEach((a, i) => { const b = V[(i + 1) % V.length]; x += a[1] * b[2] - a[2] * b[1]; y += a[2] * b[0] - a[0] * b[2]; z += a[0] * b[1] - a[1] * b[0]; }); return Math.hypot(x, y, z) / 2; };
/** Draws one house into f (seen from far) and r (close by). o: see houses.js. */
export function raise(id, o, f, r) {
  const H = unpack(id), [ox, oz] = middle(id), pick = (e, y0) => { const m = [(e.a[0] + e.b[0]) / 2 + ox, (e.a[1] + e.b[1]) / 2 + oz], [u, v] = uv(...m), c = e.n[0] * CA + e.n[1] * SA, s = -e.n[0] * SA + e.n[1] * CA, dir = Math.abs(c) > Math.abs(s) ? (c > 0 ? 'E' : 'W') : s > 0 ? 'S' : 'N'; return o.at ? { ...o, ...o.at({ u, v, dir, l: e.l, y0 }) } : o; };
  for (const [y0, y1, yard, L] of H.W) for (let i = 0; i + 1 < L.length; i++) {
    const e = edge(L[i], L[i + 1]); if (!(e.l > 0.05)) continue; const q = pick(e, y0), col = q.col, body = style(q.body);
    if (yard) { f.wall(e.a, e.b, y0, y1, q.yard || col, e.l > 2.4 && y1 - y0 > 2.6 ? 'yard' : 'wall', { st: Math.max(2.6, (y1 - y0) / Math.max(1, Math.round((y1 - y0) / 3.5))) }); continue; }
    if (y0 > 2) { const s = q.top || q.body, h = style(s).st; f.wall(e.a, e.b, y0, y1, q.topCol || col, y1 - y0 < 2.2 ? 'wall' : s, { st: (y1 - y0) / Math.max(1, Math.round((y1 - y0) / h)) }); if (e.l > 1.5) r.on(e, -0.2, e.l + 0.2, y1 - 0.25, y1 + 0.12, 0.2, q.line || col); continue; }
    const base = style(q.base || q.body), h0 = Math.min(y1, q.h0 || base.st); if (q.base) f.wall(e.a, e.b, 0, h0, q.baseCol || col, e.l < base.w[0] + 0.35 && (q.body === 'night' || q.body === 'glass') ? q.body : q.base, { st: h0 }); const b0 = q.base ? h0 : 0; if (y1 - b0 > 0.4) { const lv = q.levels || [[1, q.body, col]]; let y = b0; lv.forEach(([part, s, c], k) => { const t = k === lv.length - 1 ? y1 : b0 + (y1 - b0) * part, sh = q.st || style(s).st; f.wall(e.a, e.b, y, t, c || col, t - y < 1.8 ? 'blind' : s, { bay: q.bay, st: (t - y) / Math.max(1, Math.round((t - y) / sh)) }); if (k) r.on(e, -0.15, e.l + 0.15, y - 0.12, y + 0.16, 0.18, q.line || col); y = t; }); }
    if (e.l < 0.8) continue; const line = q.line || col, c = q.cornice ?? 0.55; void body;
    // cornice in two steps, string course over the shops, plinth
    if (c) { r.on(e, -c * 0.5, e.l + c * 0.5, y1 - 0.62, y1 - 0.3, c * 0.5, line); r.on(e, -c, e.l + c, y1 - 0.3, y1 + 0.06, c, line); } if (q.base && h0 < y1 - 2) r.on(e, -0.16, e.l + 0.16, h0 - 0.16, h0 + 0.18, q.belt ?? 0.2, line);
    if (e.l < 3) continue; const n = Math.max(1, Math.round(e.l / (q.bay || style(q.levels ? q.levels[0][1] : q.body).bay))), bw = e.l / n, nb = Math.max(1, Math.round(e.l / base.bay)), bb = e.l / nb;
    if (q.pil) { const [every, w, d, y2] = q.pil; for (let k = 0; k <= n; k += every) { const u = Math.min(e.l - w / 2, Math.max(w / 2, k * bw)), t = y2 || y1 - 0.62; r.on(e, u - w / 2, u + w / 2, h0 + 0.18, t, d, line); r.on(e, u - w / 2 - 0.08, u + w / 2 + 0.08, t - 0.5, t, d + 0.1, line); } }
    if (q.pier) for (let k = 0; k <= nb; k++) { const u = Math.min(e.l - 0.3, Math.max(0.3, k * bb)); r.on(e, u - 0.3, u + 0.3, 0, h0 - 0.16, 0.14, q.baseCol || line); }
    if (q.sill) { const s = style(q.body), sh = (y1 - b0) / Math.max(1, Math.round((y1 - b0) / (q.st || s.st))); for (let y = b0; y < y1 - 1.5; y += sh) for (let k = 0; k < n; k++) { const u = (k + 0.5) * bw, hw = s.w[0] / 2; r.on(e, u - hw - 0.12, u + hw + 0.12, y + s.w[2] - 0.13, y + s.w[2], 0.16, line, 0, true); if (q.sill > 1 && s.w[2] + s.w[1] + 0.4 < sh) r.on(e, u - hw - 0.24, u + hw + 0.24, y + s.w[2] + s.w[1] + 0.18, y + s.w[2] + s.w[1] + 0.34, 0.26, line, 0, true); } }
    if (q.rail) { const s = q.st || style(q.body).st, sh = (y1 - b0) / Math.max(1, Math.round((y1 - b0) / s)); for (let y = b0; y < y1 - 1.5; y += sh) for (let k = 0; k < n; k++) if ((k + q.rail[1]) % q.rail[0] === 0) { const u = (k + 0.5) * bw; r.on(e, u - bw * 0.44, u + bw * 0.44, y - 0.1, y + 0.06, 1.05, line); r.on(e, u - bw * 0.44, u + bw * 0.44, y + 0.06, y + 1, 1.05, q.railCol || '#e9e7e0', 0.98); } }
    if (q.awn && nb > 1) for (let k = 0; k < nb; k++) if (!q.awnIf || q.awnIf(k, nb)) r.awning(e, (k + 0.1) * bb, (k + 0.9) * bb, h0 - 1.75, h0 - 0.7, 1.5, q.awn);
  }
  for (const [y, R] of H.F) f.flat(R, y, o.roof || '#8d8a82');
  const steep = o.slope || o.roof || '#8d8a82', sk = o.slopeSkin || 'tile';
  for (const V of H.S) { f.face(V, steep, sk); if (o.dorm) { let b = null; V.forEach((p, i) => { const q = V[(i + 1) % V.length], l = Math.hypot(q[0] - p[0], q[2] - p[2]); if (Math.abs(p[1] - q[1]) < 0.3 && l > 5 && (!b || p[1] < b.y - 0.2 || p[1] < b.y + 0.2 && l > b.l)) b = { p, q, l, y: p[1] }; }); const hi = Math.max(...V.map(p => p[1])); if (b && hi - b.y > 2 && hi - b.y < 9) { const top = V.filter(p => p[1] > hi - 0.3), mx = top.reduce((s, p) => s + p[0], 0) / top.length, mz = top.reduce((s, p) => s + p[2], 0) / top.length; let e = edge([b.p[0], b.p[2]], [b.q[0], b.q[2]]); if ((mx - e.a[0]) * e.n[0] + (mz - e.a[1]) * e.n[1] > 0) e = edge(e.b, e.a); const run = Math.abs((mx - e.a[0]) * e.n[0] + (mz - e.a[1]) * e.n[1]); if (run < (hi - b.y) * 1.5) { const n = Math.max(1, Math.round((e.l - 1) / o.dorm)); for (let k = 0; k < n; k++) { const u = (k + 0.5) * e.l / n; r.on(e, u - 0.75, u + 0.75, b.y + 0.5, b.y + 2.35, -0.25, o.dormCol || steep, -run); r.on(e, u - 0.52, u + 0.52, b.y + 0.72, b.y + 2.1, -0.2, '#2a3338', -0.26); r.on(e, u - 0.9, u + 0.9, b.y + 2.35, b.y + 2.5, -0.1, o.dormCol || steep, -run); } } } } }
  for (const V of H.G) f.face(V, o.yard || o.col, 'wall', (nx, ny, nz) => { void ny; const [cx, cz] = [V.reduce((s, p) => s + p[0], 0) / V.length, V.reduce((s, p) => s + p[2], 0) / V.length]; let m = 1e9, out = 1; for (const [, , , L] of H.W) for (let i = 0; i + 1 < L.length; i++) { const e = edge(L[i], L[i + 1]), d = Math.hypot((e.a[0] + e.b[0]) / 2 - cx, (e.a[1] + e.b[1]) / 2 - cz); if (d < m && Math.abs(e.n[0] * nx + e.n[1] * nz) > 0.8) { m = d; out = e.n[0] * nx + e.n[1] * nz; } } return out < 0; }, big(V) > 14 ? { style: o.body === 'stage' ? 'yard' : o.top && o.top !== 'glass' ? o.top : o.body, from: o.h0 || 5, st: style(o.body).st } : null);
  return H;
}
