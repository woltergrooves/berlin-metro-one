// Berlin Life — CityTrees (31 Dec 2026): the trees of the city, close by and as pictures in the distance.
//
//   KINDS          what each sort looks like: 0 lime · 1 maple · 2 oak · 3 plane · 4 chestnut · 5 birch · 6 pine · 7 poplar · 8 cherry · 9 robinia · 10 young tree with stakes · 11 bush
//   treeShape(k)   one tree of sort k: a trunk that tapers and leans, limbs, branches and sprays of leaves at their ends, in one mesh
//   treeMat()      bark and leaves in one program (one call per sort) · treeDepth(): the same for the shadow, bare in winter
//   treesMat()     far trees: one quad each, turned towards you (trees.webp and trees_bare.webp, photographed from these same shapes by tools/city/build_trees.mjs)
//   settle()       in the worker: which sort stands where, how wide it may be, which one is left out in front of houses. From place alone, so the same for everybody.
//
// A point of a tree = where it sits in the crown (position: x and z in crown widths, y in heights, stretched with the tree) + how far it sticks out from there in METRES (aO, never stretched).
// So a leaf has the same size on every tree and a trunk stays round, however wide or tall the survey says the tree is.
import * as THREE from 'three';
import { U } from './CityMaterials.js';
import { SKYW } from '../state/Season.js';
import { photo } from '../state/Outdoor.js';
import { KINDS } from './TreeKinds.js';

export { KINDS };
const N = KINDS.length, F = v => Number(v).toFixed(3), rgb = c => `vec3(${c.map(F).join(',')})`;
/** One tree. Deterministic: its own row of numbers per sort. */
export function treeShape(kind) {
  const K = KINDS[kind], P = [], O = [], Nn = [], T = [], S = [], I = []; let s = 7 + kind * 131; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647), W0 = K.w0, H0 = K.h0, up = new THREE.Vector3(0, 1, 0), v3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const put = (p, o, n, u, v, code, shade) => { P.push(p.x, p.y, p.z); O.push(o.x, o.y, o.z, code); Nn.push(n.x, n.y, n.z); T.push(u, v); S.push(shade); return P.length / 3 - 1; };
  // Wood: rings along a line. L = [[point, radius in metres] …]; code 2 = bark, 3 = a sawn stake
  const tube = (L, sides, code = 2, shade = 1) => { const d = v3(), a = v3(), b = v3(), o = v3(); let from = 0, len = 0; L.forEach(([p, rad], i) => { const q = L[Math.min(L.length - 1, i + 1)][0], w = L[Math.max(0, i - 1)][0]; d.set((q.x - w.x) * W0, (q.y - w.y) * H0, (q.z - w.z) * W0).normalize(); a.crossVectors(d, Math.abs(d.y) > 0.9 ? v3(0, 0, 1) : up).normalize(); b.crossVectors(d, a); if (i) len += Math.hypot((p.x - w.x) * W0, (p.y - w.y) * H0, (p.z - w.z) * W0); for (let j = 0; j <= sides; j++) { const t = j / sides * Math.PI * 2; o.copy(a).multiplyScalar(Math.cos(t)).addScaledVector(b, Math.sin(t)); const k = put(p, o.clone().multiplyScalar(rad), o, j / sides * Math.max(1, Math.round(rad * 7)), len / 1.1, code, shade); if (!j) from = k; if (i && j < sides) { const e = from - sides - 1 + j, f = from + j; I.push(e, e + 1, f, f, e + 1, f + 1); } } }); };
  const wide = t => { const w = K.r, x = t * (w.length - 1), i = Math.min(w.length - 2, Math.floor(x)); return w[i] + (w[i + 1] - w[i]) * (x - i); }, C = [], thin = [];
  // Where the sprays hang: clusters spread over the crown, most of them near its outside, with room between them
  const far0 = 0.5 - K.leaf * 0.72 / W0, y0 = K.base + K.leaf * 0.55 / H0, y1 = K.top - K.leaf * 0.95 / H0;   // the sprays stick out: the crown as a whole must not get wider or higher than the survey says
  for (let i = 0; i < (K.bed ? 0 : K.n); i++) { const t = (i + 0.5) / K.n, a = i * 2.39996 + r() * 0.7, R = wide(t) * (i % 4 === 3 ? 0.45 : 0.82 + 0.18 * r()) * far0; C.push({ p: v3(Math.cos(a) * R, y0 + (y1 - y0) * t + (r() - 0.5) * 0.03, Math.sin(a) * R), a, t }); }
  if (K.trunk) {
    const lean = K.lean * (r() < 0.5 ? -1 : 1), X = y => lean * y * (1.6 - y) + K.wave * Math.sin(y * 7 + kind), Z = y => K.wave * Math.sin(y * 9 + 2) - lean * 0.4 * y, at = y => v3(X(y) - X(0), y, Z(y) - Z(0)), R = K.trunk, f = K.fork;
    tube([[at(0), R * 1.42], [at(0.022), R * 1.06], [at(f * 0.5), R * 0.92], [at(f), R * 0.80], [at(f + (K.lead - f) * 0.5), R * 0.42], [at(K.lead), R * 0.12]], 6);
    // Limbs: each takes the clusters on its side; branches go from the limb to the cluster
    const limbs = []; for (let i = 0; i < K.limbs; i++) limbs.push({ a: i * 6.2832 / K.limbs + r() * 0.5, L: [], y: f - 0.02 + i / K.limbs * (K.lead - f) * K.spread }); for (const c of C) { let best = null, bd = 9; for (const l of limbs) { const d = Math.abs(Math.atan2(Math.sin(c.a - l.a), Math.cos(c.a - l.a))) + Math.max(0, l.y + 0.02 - c.p.y) * 12; if (d < bd) { bd = d; best = l; } } best.L.push(c); }
    for (const l of limbs) { if (!l.L.length) continue; const e = v3(); for (const c of l.L) e.add(c.p); e.divideScalar(l.L.length); const b = at(l.y), far = l.L.reduce((m, c) => (c.p.y > m.p.y ? c : m)); e.lerp(far.p, 0.35); e.y = Math.max(e.y, l.y + 0.05); const m = b.clone().lerp(e, 0.5); m.x += (e.x - b.x) * 0.10; m.z += (e.z - b.z) * 0.10; m.y -= (e.y - b.y) * (0.10 - K.up * 0.1); const R1 = R * K.limb; tube([[b, R1], [m, R1 * 0.62], [e, R1 * 0.26]], 4); for (const c of l.L) { const k = c.p.y < m.y || c.t < 0.35 ? 0.45 : 0.8, q = k < 0.5 ? b.clone().lerp(m, 0.9) : m.clone().lerp(e, 0.6); if (c.p.distanceTo(e) > 0.03) thin.push([[q, R1 * 0.30], [c.p, Math.max(0.007, R1 * 0.07)]]); } }
  }
  if (K.bed) {   // plants in a pit or a box: [half length, half width], a low fence of slats, soil
    const B = K.bed, d2 = v3(), sd = v3(), o2 = v3(), nn = v3(); for (let i = 0; i < B.n; i++) { const a = i * 2.39996, q = Math.sqrt((i + 0.5) / B.n), c = v3(Math.cos(a) * q * B.x, B.y, Math.sin(a) * q * B.z); d2.set(c.x * 0.7 + r() - 0.5, 1.5, c.z * 0.7 + r() - 0.5).normalize(); sd.set(Math.cos(i * 1.9), 0, Math.sin(i * 1.9)); const L = K.leaf * (0.7 + 0.6 * r()), id = r() * 0.6 + (B.flowers && i % 3 === 0 ? 0.4 : 0) * 0.99; let first = 0; for (const [u, v] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { o2.copy(sd).multiplyScalar(u * L * 0.5).addScaledVector(d2, v * L); nn.set(c.x + d2.x, 1.2, c.z + d2.z).normalize(); const j = put(c, o2, nn, u / 2 + 0.5, v, id, 0.45 + 0.5 * v); if (u === -1 && v === 0) first = j; } I.push(first, first + 1, first + 2, first, first + 2, first + 3); }
    if (B.fence) { const f = B.fence; for (const [ax, az, bx, bz] of [[-f, -f, f, -f], [f, -f, f, f], [f, f, -f, f], [-f, f, -f, -f]]) { tube([[v3(ax, 0.26, az), 0.018], [v3(bx, 0.26, bz), 0.018]], 4, 3); for (let q = 0; q < 4; q++) tube([[v3(ax + (bx - ax) * q / 4, 0, az + (bz - az) * q / 4), 0.02], [v3(ax + (bx - ax) * q / 4, 0.34, az + (bz - az) * q / 4), 0.014]], 3, 3); } }
    if (B.soil) { const n1 = v3(0, 1, 0), z0 = v3(), k = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => put(v3(u * (B.x + 0.08), B.soil, v * (B.z + 0.05)), z0, n1, u, v, 4, 1)); I.push(k[0], k[2], k[1], k[0], k[3], k[2]); }
  }
  if (K.stakes) for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.4, x = Math.cos(a) * 0.55 / W0, z = Math.sin(a) * 0.55 / W0, b = (i + 1) * 2.094 + 0.4; tube([[v3(x, 0, z), 0.04], [v3(x, 0.36, z), 0.04]], 5, 3); tube([[v3(x, 0.33, z), 0.028], [v3(Math.cos(b) * 0.55 / W0, 0.33, Math.sin(b) * 0.55 / W0), 0.028]], 4, 3); }
  const mid = (K.base + K.top) / 2, d = v3(), side = v3(), n = v3(), o = v3(), p = v3(), hang = K.top - K.base;
  C.forEach((c, ci) => { for (let i = 0; i < K.m; i++) {
    const y = 1 - 2 * (i + 0.5) / K.m, a = i * 2.39996 + ci, k = Math.sqrt(1 - y * y), q = v3(Math.cos(a) * k, y, Math.sin(a) * k); p.set(c.p.x + q.x * K.clump * 0.55, c.p.y + q.y * K.clump * 0.55 * W0 / H0, c.p.z + q.z * K.clump * 0.55);
    const out = v3(c.p.x * W0, (c.p.y - mid) * H0 * 0.7, c.p.z * W0).normalize(); d.copy(q).multiplyScalar(0.9).addScaledVector(out, 0.75).add(v3((r() - 0.5) * 0.5, K.up + (r() - 0.5) * 0.4, (r() - 0.5) * 0.5)).normalize(); 
    // The spray lies on the crown like a shingle: its flat side looks out (and down below), not its edge
    n.copy(out).multiplyScalar(0.75).addScaledVector(q, 0.35).add(v3((r() - 0.5) * 1.1, (r() - 0.5) * 1.1, (r() - 0.5) * 1.1)).normalize(); d.addScaledVector(n, -d.dot(n)).normalize(); side.crossVectors(n, d).normalize();
    const L = K.leaf * (0.80 + 0.40 * r()), w = L * 0.5, id = r() * 0.999, e = Math.hypot(p.x, p.z) * 2 / Math.max(0.2, wide(c.t)), sh = Math.min(1, 0.22 + 0.48 * Math.min(1, e) + 0.42 * (p.y - K.base) / hang + 0.16 * q.y + (r() - 0.5) * 0.16); let first = 0;
    for (const [u, v] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { o.copy(side).multiplyScalar(u * w).addScaledVector(d, (v - 0.1) * L); const m2 = out.clone().multiplyScalar(0.7).addScaledVector(q, 0.7).addScaledVector(o, 0.35 / L).add(v3(0, 0.22, 0)).normalize(), j = put(p, o, m2, u / 2 + 0.5, v, id, sh * (0.72 + 0.4 * v)); if (u === -1 && v === 0) first = j; } I.push(first, first + 1, first + 2, first, first + 2, first + 3);
  } });
  const full = I.length; for (const l of thin) tube(l, 3);   // last: in full leaf nobody sees the thin branches (userData.leafy, CityLife.syncTrees)
  const g = new THREE.BufferGeometry(); g.userData.leafy = full; g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aO', new THREE.Float32BufferAttribute(O, 4)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('aS', new THREE.Float32BufferAttribute(S, 1)); g.setIndex(I); return g;
}
const table = (n, f) => `const vec3 ${n}[${N}] = vec3[${N}](${KINDS.map(k => rgb(f(k))).join(',')});\n`;
/** How a tree differs from its neighbour and what autumn does to it: the same near and far. g = sort, r = number of this tree (0 to 1), l = number of this leaf, dead = 0 green, 1 autumn. */
const TONE = table('TINT', k => k.tint) + table('AUT1', k => k.autumn[0]) + table('AUT2', k => k.autumn[1]) + `vec3 leafBase(vec3 c, int g) { float l = dot(c, vec3(.3, .6, .1)); return mix(vec3(l) * vec3(1., 1., .8), c, .60) * TINT[g] * .76; }
vec3 leafTone(vec3 c, int g, float r, float l, float dead) {
  c *= mix(vec3(.84, .88, .96), vec3(1.16, 1.12, .98), r); float lm = dot(c, vec3(.3, .6, .1)) * 1.3; vec3 a = lm * mix(AUT1[g], AUT2[g], smoothstep(.15, .85, fract(r * 7.3) * .65 + l * .35)) * (.7 + .5 * fract(l * 5.3)); return mix(c, a, smoothstep(-.05, .45, dead * 1.35 - l * .5 - fract(r * 3.7) * .35) * min(1., dead * 1.5)); }\n`;
const SWELL = `float tk = aT.w < 0. ? 1. : vK > 1.5 ? max(.5, aT.w / 13.) : aT.z; vec3 iS = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vec3 transformed = position + aO.xyz * tk / iS;`;
// A leaf falls by its own number; in a bare crown only part of the sprays carries twigs, so that it stays light.
const FALL = `vBare = vK < 1. && KEEP[int(aT.x + .5)] < .5 && fract(aO.w * 7.13 + aT.y) > bsW.z ? 1. : 0.; if (vBare > .5 && (aO.w > .8 || aT.w < 0.)) transformed = vec3(0., -9., 0.);`, KEEP = `const float KEEP[${N}] = float[${N}](${KINDS.map(k => (k.ever ? '1.' : '0.')).join(',')});\n`, CELL = `const vec2 CELL[${N}] = vec2[${N}](${KINDS.map(k => `vec2(${k.cell % 4}., ${1 - (k.cell >> 2)}.)`).join(',')});\n`;
const HEAD = 'attribute vec4 aO, aT; attribute float aS; uniform vec4 bsW; flat varying float vK, vBare; varying vec2 vU;\n' + KEEP + CELL, PLACE = 'vK = aO.w; ' + SWELL + FALL + ' vU = vK > 1.5 ? uv : ((vBare > .5 ? vec2(3., 0.) : CELL[int(aT.x + .5)]) + vec2(fract(aO.w * 13.7) > .5 ? uv.x : 1. - uv.x, uv.y * .985 + .007)) * vec2(.25, .5);';
const ALPHA = 'float leafy(sampler2D t, vec2 u, out vec4 c) { c = texture2D(t, u); vec2 dx = dFdx(u) * vec2(1024., 512.), dy = dFdy(u) * vec2(1024., 512.); float lod = max(0., .5 * log2(max(dot(dx, dx), dot(dy, dy)))); return c.a * (1. + .22 * lod); }\n';   // a leaf that gets smaller than a pixel must not make the crown thinner
let sheet = null; const sprays = () => { if (!sheet) { sheet = new THREE.TextureLoader().load(new URL('/assets/city/tex/sprays.webp', location.href).href); sheet.colorSpace = THREE.SRGBColorSpace; sheet.anisotropy = 4; } return sheet; };
/** aT per tree: sort, its number (0 to 1), size of its leaves, height in metres. */
export function treeMat() {
  const m = new THREE.MeshLambertMaterial({ name: 'City_Trees', side: THREE.DoubleSide }); m.userData.outdoor = true; const barkT = { value: photo('bark_c', false) };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, { sprayT: { value: sprays() }, barkT, eye: U.eye, treeNear: U.treeNear, treeBand: U.treeBand, blossom: U.blossom });
    s.vertexShader = HEAD + 'uniform vec3 eye; uniform float treeNear, treeBand; varying float vTf, vSh, vH; flat varying vec4 vT; varying vec3 vM;\n' + s.vertexShader.replace('#include <begin_vertex>', PLACE + 'vTf = smoothstep(treeNear - treeBand, treeNear, distance(eye.xz, (modelMatrix * vec4(instanceMatrix[3].xyz, 1.)).xz)); if (vK > 1.5 ? vTf > .92 : fract(vK * 47.3) < (vTf - .4) / .58) transformed = vec3(0., -9., 0.); vSh = aS; vT = aT; vH = position.y; vM = vec3(position.x * iS.x, position.y * iS.y, position.z * iS.z) + aO.xyz * tk;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nif (vTf > .999) gl_Position = vec4(0., 0., -2., 1.);');
    s.fragmentShader = ALPHA + TONE + KEEP + 'uniform sampler2D sprayT, barkT; uniform float blossom; flat varying float vK, vBare; flat varying vec4 vT; varying vec2 vU; varying float vTf, vSh, vH; varying vec3 vM;\nfloat tn(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); vec4 h = fract(sin(vec4(dot(i, vec2(12.99, 78.23)), dot(i + vec2(1., 0.), vec2(12.99, 78.23)), dot(i + vec2(0., 1.), vec2(12.99, 78.23)), dot(i + 1., vec2(12.99, 78.23)))) * 43758.5); return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y); }\n' + s.fragmentShader
      .replace('#include <map_fragment>', `int g = int(vT.x + .5);
        if (vK > 1.5) { float b = texture2D(barkT, vU).g / .42; vec3 c = vK > 3.5 ? vec3(.085, .062, .045) : vK > 2.5 ? vec3(.30, .21, .12) : g == 5 ? vec3(.62, .61, .57) : g == 3 ? vec3(.27, .26, .19) : g == 8 ? vec3(.15, .10, .075) : g == 6 ? mix(vec3(.13, .10, .08), vec3(.30, .15, .07), smoothstep(.35, .7, vH)) : g == 4 ? vec3(.15, .125, .10) : vec3(.165, .148, .125);
          float w = atan(vM.z, vM.x) * 1.1, y = vM.y; if (g == 3) { float p = tn(vec2(w * 3.4, y * 2.6)) * .65 + tn(vec2(w * 8., y * 6.) + 9.) * .35; c = mix(c, vec3(.47, .46, .35), smoothstep(.50, .54, p)); c = mix(c, vec3(.16, .15, .11), smoothstep(.40, .36, p)); b = mix(b, 1., .72); }   // plane: the bark falls off in plates
          if (g == 5) { float p = tn(vec2(w * 2., y * 9.)); c = mix(c, vec3(.05), smoothstep(.70, .76, p)); c = mix(c, vec3(.07, .065, .06), smoothstep(1.1, .1, y) * .8); b = mix(b, 1., .6); }
          float rd = tn(vec2(w * 13., y * 1.9)) * .6 + tn(vec2(w * 26., y * 4.) + 5.) * .4; if (g != 3 && g != 5 && vK < 2.5) c *= mix(1., mix(.45, 1.28, smoothstep(.28, .62, rd)), .62); c *= mix(.35, 1.5, clamp(b - .35, 0., 1.)); c = mix(c, vec3(.10, .125, .05), .35 * smoothstep(1.6, .1, y) * tn(vec2(w * 2., y * 3.))); if (vT.w > 0.) c *= mix(.62, 1., smoothstep(0., .5, y)) * mix(1., .72, smoothstep(.30, .55, vH)); diffuseColor = vec4(mix(c, c * .6, bsW.y * .8), 1.); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.55, .58, .64), bsW.x * .5 * smoothstep(.25, .8, normalize(vNormal).y) * step(.25, vH)); }
        else { vec4 c; float a = leafy(sprayT, vU, c); if (vBare < .5) { vec3 fn = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))); a *= smoothstep(.10, .36, abs(dot(fn, normalize(vViewPosition)))); if (a < .42) discard; } else if (a * (a / max(c.a, .001)) < .3) discard;   // a spray seen on its edge would be a smear
          float l = fract(vK * 91.7);
          if (vBare > .5) { c.rgb = c.rgb * (.85 + .5 * l); c.rgb = mix(c.rgb, vec3(.55, .58, .63), bsW.x * .6 * step(.35, l)); }
          else { c.rgb = leafTone(leafBase(c.rgb, g), g, vT.y, l, KEEP[g] > .5 ? 0. : bsW.w) * mix(.62, 1.28, vSh); if (g == 8 && blossom > .15 && l < .85) c.rgb = vec3(.72, .46, .52) * (.6 + dot(c.rgb, vec3(1.6))); if (g > 12 && vK > .6) { float w = fract(vK * 31.7 + vT.y * 5.); c.rgb = mix(c.rgb, (w < .3 ? vec3(.62, .10, .20) : w < .5 ? vec3(.75, .52, .06) : w < .75 ? vec3(.62, .60, .55) : vec3(.34, .16, .50)) * (.5 + dot(c.rgb, vec3(2.2))), smoothstep(.45, .7, vU.y * 2. - floor(vU.y * 2.)) * (1. - bsW.w)); } c.rgb = mix(c.rgb, vec3(.55, .58, .64), bsW.x * .7 * smoothstep(.35, .85, vSh)); }
          diffuseColor = vec4(c.rgb, 1.); }`).replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal; float faceDirection = 1.;');
  };
  m.customProgramCacheKey = () => 'city-tree-near'; return m;
}
/** Its shadow: leaves in summer, twigs in winter. */
export function treeDepth() {
  const m = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }); m.userData.outdoor = true;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, { sprayT: { value: sprays() }, bsW: { value: SKYW } }); s.vertexShader = HEAD + s.vertexShader.replace('#include <begin_vertex>', PLACE); s.fragmentShader = ALPHA + 'uniform sampler2D sprayT; flat varying float vK, vBare; varying vec2 vU;\n' + s.fragmentShader.replace('#include <map_fragment>', 'if (vK < 1.) { vec4 c; float a = leafy(sprayT, vU, c); if (vBare > .5 ? a * (a / max(c.a, .001)) < .3 : a < .42) discard; }'); };
  m.customProgramCacheKey = () => 'city-tree-depth'; return m;
}
let farM = null;
// Between treeNear − treeBand and treeNear the picture comes in leaf by leaf, then the sprays of the real tree go one by one: no dots. Both are measured from where the camera is NOW,
// so a tree is never missing between two refills of the near ones. PIC = how much of a cell the crown fills (build_trees.mjs).
export const PIC = { wide: 1.2, high: 1.04, cols: 4, rows: 3 };
export function treesMat() {
  if (farM) return farM; const m = new THREE.MeshLambertMaterial({ name: 'City_TreesFar', alphaTest: 0.42, side: THREE.DoubleSide }); m.userData.outdoor = true;
  const get = n => { const t = new THREE.TextureLoader().load(new URL(`/assets/city/tex/${n}.webp`, location.href).href); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 2; return t; }; U.bareT.value ||= get('trees_bare'); U.treeT.value ||= get('trees');
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { treeT: U.treeT, bareT: U.bareT, eye: U.eye, treeNear: U.treeNear, treeBand: U.treeBand });
    s.vertexShader = 'attribute vec4 iA; attribute float iS; uniform vec3 eye; uniform float treeNear, treeBand; varying vec2 vU; varying float vTn, vTy, vTf; flat varying float vTs;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', `vec3 wb = (modelMatrix * vec4(iA.x, 0., iA.y, 1.)).xyz; vec2 to = eye.xz - wb.xz; float dd = length(to); to /= max(dd, .01); vec3 objectNormal = normalize(vec3(to.x + to.y * position.x * 1.2, .25 + position.y * .9, to.y - to.x * position.x * 1.2));`)
      .replace('#include <begin_vertex>', `vTf = smoothstep(treeNear - treeBand, treeNear, dd); float keep = step(.001, vTf); float ry = fract(iA.x * 7.31 + iA.y * 3.17); vec3 transformed = vec3(iA.x, -.05, iA.y) + (vec3(to.y, 0., -to.x) * position.x * (ry > .5 ? 1. : -1.) * iA.w * ${F(PIC.wide)} + vec3(0., position.y * iA.z * ${F(PIC.high)}, 0.)) * keep;
        vU = vec2((mod(iS, 4.) + position.x + .5) / 4., 1. - (floor(iS / 4. + .01) + 1. - position.y) / 3.); vTn = ry; vTs = iS; vTy = position.y;`);
    s.fragmentShader = TONE + KEEP + 'uniform sampler2D treeT, bareT; varying vec2 vU; varying float vTn, vTy, vTf; flat varying float vTs;\n' + s.fragmentShader.replace('#include <map_fragment>', `if (vTf < .6 && fract(sin(dot(floor(vU * vec2(224., 168.)), vec2(41.7, 23.1))) * 43758.5) >= vTf / .6) discard; int g = int(vTs + .5); vec4 tc = texture2D(treeT, vU); vec2 tq = floor(vU * vec2(420., 315.)); float th = fract(sin(dot(tq, vec2(12.99, 78.23))) * 43758.5), leaf = smoothstep(.0, .012, tc.g - tc.r * .97); bool bare = KEEP[g] < .5 && th > bsW.z * 1.02;
        if (bare) { vec4 bt = texture2D(bareT, vU); diffuseColor = vec4(mix(bt.rgb, vec3(.5, .53, .57), bsW.x * .5 * smoothstep(.2, .7, vTy)), bt.a * 1.2); }
        else diffuseColor = vec4(mix(tc.rgb * .42, mix(leafTone(tc.rgb, g, vTn, .5, KEEP[g] > .5 ? 0. : bsW.w) * vec3(.56, .62, .62), vec3(.45, .48, .53), bsW.x * .65 * smoothstep(.2, .8, vTy)), leaf), tc.a);`).replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal; float faceDirection = 1.;');
  };
  m.customProgramCacheKey = () => 'city-trees3'; return (farM = m);
}
