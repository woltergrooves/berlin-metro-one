// Berlin Life — Wear (1 Jan 2027): what years and weather do to everything that is built by hand (districts/kit.js, the landmarks), and the small things by which the eye knows a real object.
//   edges      every box of the kit has rounded edges of 15 mm that catch the light, a little paler where they are worn. No extra triangle: each corner carries where it lies on its face (aE, Build.mesh)
//   weather    dirt that splashes up at the foot, streaks where rain runs down, dust on what lies flat, large faint stains. Only outdoors and only on rough material (stone, plaster, brick)
//   reds       dark red loses its glow (REDS, CityMaterials.js)
// Fixed to the place: all patterns fit an exact number of times into 100 m, because the whole city moves in steps of 100 m around you (Walk3D).
import * as THREE from 'three';
import { REDS, U } from '../city/CityMaterials.js';

const LONG = 2.6;   // only boxes up to this size (metres) get their edges: bigger ones are pieces of a wall
const code = m => Math.max(1, Math.min(127, Math.round(127 * Math.sqrt(Math.min(1, m / LONG)))));
// Corners of the six faces of the kit's box, in the order of its triangles: which axis the face looks along and the two axes on it
const CUBE = (() => { const g = new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), P = g.attributes.position.array, N = g.attributes.normal.array, F = []; for (let f = 0; f < 6; f++) { const i = f * 18, n = [N[i], N[i + 1], N[i + 2]], a = n.findIndex(v => Math.abs(v) > 0.5), s = (a + 1) % 3, t = (a + 2) % 3; F.push({ a, d: Math.sign(n[a]), s, t, c: Array.from({ length: 6 }, (_, k) => [Math.sign(P[i + k * 3 + s]), Math.sign(P[i + k * 3 + t])]) }); } return F; })();
/** b = [x, y, z (middle), yaw, half width, half height, half depth] of every box of one mesh → for every small one 36 × 4 numbers: place on the face (−1 to 1 from edge to edge) and half the size of the face.
 * An edge that runs on into another box is none: there the face goes on, and the place only runs from 0 to the other edge. */
export function edgesOf(B) {
  const cell = 3, grid = new Map(), key = (i, j) => i * 4096 + j; for (const b of B) { const c = Math.abs(Math.cos(b[3])), s = Math.abs(Math.sin(b[3])), ex = b[4] * c + b[6] * s, ez = b[4] * s + b[6] * c; b.c = Math.cos(b[3]); b.s = Math.sin(b[3]); for (let i = Math.floor((b[0] - ex - 0.02) / cell); i <= Math.floor((b[0] + ex + 0.02) / cell); i++) for (let j = Math.floor((b[2] - ez - 0.02) / cell); j <= Math.floor((b[2] + ez + 0.02) / cell); j++) { const k = key(i, j), l = grid.get(k); if (l) l.push(b); else grid.set(k, [b]); } }
  const solid = (x, y, z, me) => { const l = grid.get(key(Math.floor(x / cell), Math.floor(z / cell))); if (l) for (const b of l) { if (b === me || Math.abs(y - b[1]) > b[5]) continue; const dx = x - b[0], dz = z - b[2]; if (Math.abs(b.c * dx - b.s * dz) <= b[4] && Math.abs(b.s * dx + b.c * dz) <= b[6]) return true; } return false; };
  return B.map(b => {
    const h = [b[4], b[5], b[6]]; if (Math.max(...h) * 2 > LONG || Math.min(...h) < 0.012) return null; const A = new Int8Array(144), p = [0, 0, 0]; let o = 0;
    for (const { a, d, s, t, c } of CUBE) {
      const shut = (ax, sg) => { p[0] = p[1] = p[2] = 0; p[a] = d * (h[a] - 0.008); p[ax] = sg * (h[ax] + 0.008); return solid(b[0] + b.c * p[0] + b.s * p[2], b[1] + p[1], b[2] - b.s * p[0] + b.c * p[2], b); }, one = ax => { const lo = shut(ax, -1), hi = shut(ax, 1); return lo && hi ? [0, 0, h[ax]] : lo ? [0, 1, h[ax] * 2] : hi ? [-1, 0, h[ax] * 2] : [-1, 1, h[ax]]; }, S = one(s), T = one(t), hs = code(S[2]), ht = code(T[2]);
      for (const [x, y] of c) { A[o++] = 127 * S[x < 0 ? 0 : 1]; A[o++] = 127 * T[y < 0 ? 0 : 1]; A[o++] = hs; A[o++] = ht; }
    }
    return A;
  });
}

/** Adds all of this to a material of a building. Keeps what its shader already does. rough: with weather as well. */
export function wear(m, rough = m.roughness >= 0.7 && m.metalness < 0.3) {
  if (m.userData.worn || !m.isMeshStandardMaterial || m.transparent || m.alphaTest || m.map) return m; m.userData.worn = true; const prev = m.onBeforeCompile, key = m.customProgramCacheKey?.bind(m), own = prev !== THREE.Material.prototype.onBeforeCompile;
  m.onBeforeCompile = function (s, r) {
    prev?.call(this, s, r); const dirt = rough && !/dirtAt|wrC/.test(s.fragmentShader); s.uniforms.wrC = U.gndC; s.uniforms.wrN = U.night;
    s.vertexShader = 'attribute vec4 aE; varying vec2 wE; flat varying vec2 wH; varying vec3 wrP, wrV;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      { mat4 wM = modelMatrix;
      #ifdef USE_INSTANCING
        wM = modelMatrix * instanceMatrix;
      #endif
      wrP = (wM * vec4(transformed, 1.)).xyz; wrV = mat3(wM) * objectNormal; wE = aE.xy; wH = aE.z > 0. ? aE.zw * aE.zw * ${LONG.toFixed(1)} : vec2(0.); }`);
    s.fragmentShader = 'precision highp sampler2DArray; uniform sampler2DArray wrC; uniform float wrN; varying vec2 wE; flat varying vec2 wH; varying vec3 wrP, wrV; float wK = 0.; vec2 wG = vec2(0.);\n' + s.fragmentShader
      .replace('#include <alphahash_fragment>', `#include <alphahash_fragment>
        { float far = length(vViewPosition); vec3 a = abs(wrV) / max(length(wrV), 1e-4);
          if (wH.x > 0. && far < 16.) { vec2 d = (1. - abs(wE)) * wH; float e = min(d.x, d.y), px = fwidth(e) + 1e-5, near = smoothstep(16., 9., far), R = min(.015, .3 * min(wH.x, wH.y)), w = max(R, px * 1.2); wK = (1. - smoothstep(0., w, e)) * min(1., R / px) * near; wG = d.x < d.y ? vec2(sign(wE.x), 0.) : vec2(0., sign(wE.y));
            float n = texture(wrC, vec3((a.y > .6 ? wrP.xz : a.x > a.z ? wrP.zy : wrP.xy) * 1.3, 1.)).g / .49, worn = (1. - smoothstep(0., .022, e + (n - .95) * .03)) * near * min(1., .022 / px); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.32 + .02, .55 * worn); }
${dirt ? `          if (wrP.y > -2. && far < 220.) { vec2 q = a.y > .6 ? wrP.xz : a.x > a.z ? wrP.zy : wrP.xy; float f = smoothstep(220., 120., far), wall = 1. - smoothstep(.25, .6, a.y), y = max(wrP.y, 0.);
            float big = texture(wrC, vec3(q * .05, 8.)).g / .36, run = texture(wrC, vec3(q.x * .41, q.y * .02, 1.)).g / .49, fine = texture(wrC, vec3(q * .23, 1.)).g / .49;
            float foot = smoothstep(1.25, .0, y + (run - 1.) * 1.1 + (fine - 1.) * .5), rain = smoothstep(.9, .45, run) * (.6 + .4 * smoothstep(1.5, .5, big));
            diffuseColor.rgb *= 1. - f * wall * (wH.x > 0. ? .4 : 1.) * (.34 * foot + .20 * rain) * vec3(.94, 1., 1.06); diffuseColor.rgb *= mix(1., clamp(big, .6, 1.35), .22 * f);
            float slope = smoothstep(.25, .4, a.y) * smoothstep(.97, .9, a.y), clay = smoothstep(.4, .75, (diffuseColor.r - .5 * (diffuseColor.g + diffuseColor.b)) / max(diffuseColor.r, .01)) * slope * f;   // roof tiles: burnt clay instead of red lacquer, in courses of 22 cm, no two alike
            if (clay > .01) { float l = dot(diffuseColor.rgb, vec3(.3, .59, .11)), ry = wrP.y / (.34 * sqrt(max(1. - a.y * a.y, .05))), aa = fwidth(ry), on = smoothstep(.5, .15, aa); diffuseColor.rgb = mix(diffuseColor.rgb, l * vec3(1.72, .74, .47), .62 * clay) * mix(1., mix(.80, 1.10, fine * .5), clay) * (1. - .38 * clay * on * (1. - smoothstep(.0, .16 + aa, fract(ry)))); }
            float flat_ = f * smoothstep(.75, .98, a.y) * step(0., wrV.y); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.3, .59, .11))) * vec3(1.03, 1., .94), .28 * flat_); }` : ''} }`)
      .replace('#include <clearcoat_normal_fragment_begin>', `if (wK > .004) { vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), r1 = cross(py, normal), r2 = cross(normal, px); float det = dot(px, r1), u = wG.x != 0. ? wE.x : wE.y; vec3 g = (r1 * dFdx(u) + r2 * dFdy(u)) * sign(det); float l = length(g); if (l > 1e-7) normal = normalize(normal + g / l * (wG.x + wG.y) * wK * .85); }
#include <clearcoat_normal_fragment_begin>`);
    if (rough) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', REDS);
  };
  m.customProgramCacheKey = () => (own && key ? key() : '') + 'wear' + rough; m.needsUpdate = true; return m;
}
/** Everything a finished landmark is made of (CityLandmarks.js). */
export function wearAll(group) { group.traverse(o => { if (o.isMesh && !o.isSkinnedMesh) for (const m of [o.material].flat()) if (m?.userData?.outdoor && m.roughness >= 0.7 && m.metalness < 0.3 && !m.userData.people && !m.userData.worn && !/^City_|water|pool|glow|sign|lawn|grass|leaf|pave|Person/i.test(m.name || '')) wear(m); }); return group; }
