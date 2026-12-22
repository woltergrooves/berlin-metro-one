// Berlin Life — Surface (22 Dec 2026): real material on everything that was one flat colour.
// surface(material, kind) projects a photo texture from world position (no UVs needed) and multiplies it with the colour the object
// already has, plus relief, uneven gloss and dirt that gathers low on walls. Used by MaterialBase (stations), LineWorld and Walk3D.
import * as THREE from 'three';
import { photo } from './Outdoor.js';

// tile = metres per repeat · c = contrast of the photo · n = relief · r = how much the gloss varies · dirt = darkening near the floor
const KIND = {
  ballast:  { t: 'ballast', tile: 1.5, c: 1.5, n: 1.5, r: 0, dirt: 0 },
  concrete: { t: 'concrete', tile: 3.2, c: 1.9, n: 1, r: 0.12, dirt: 0.3 },
  paint:    { t: 'paint', tile: 2.1, c: 0.85, n: 0.9, r: 0.25, dirt: 0.22 },
  granite:  { t: 'granite', tile: 2.5, c: 0.9, n: 1.3, r: 0.3, dirt: 0 },
  brick:    { t: 'brick', tile: 2.0, c: 1.1, n: 1.2, r: 0, dirt: 0.25 },
  planks:   { t: 'planks', tile: 1.1, c: 1, n: 1, r: 0.1, dirt: 0 },
  bark:     { t: 'bark', tile: 0.9, c: 1.2, n: 1.6, r: 0, dirt: 0 },
  metal:    { t: 'metal', tile: 2.4, c: 0.7, n: 0.8, r: 0.2, dirt: 0.1 },
};
const HEAD = 'varying vec3 vSw;\n';
export function surface(m, kind, over = {}) {
  const K = { ...KIND[kind], ...over }; if (!K.t || m.userData.surface || !m.isMeshStandardMaterial) return m; m.userData.surface = kind;
  const U = { sC: { value: photo(K.t + '_c', false) }, sN: { value: photo(K.t + '_n', false) } }, prev = m.onBeforeCompile;
  m.onBeforeCompile = function (s, r) {
    prev?.call(this, s, r); Object.assign(s.uniforms, U);
    s.vertexShader = HEAD + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 w_ = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        w_ = instanceMatrix * w_;
      #endif
      vSw = (modelMatrix * w_).xyz; }`);
    s.fragmentShader = HEAD + 'uniform sampler2D sC, sN; vec3 sNt; vec3 sAx; float sL;\n' + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 fn = normalize(cross(dFdx(vSw), dFdy(vSw))); sAx = abs(fn); vec2 q; if (sAx.y > sAx.x && sAx.y > sAx.z) q = vSw.xz; else if (sAx.x > sAx.z) q = vSw.zy; else q = vSw.xy;
          q /= ${K.tile.toFixed(2)}; vec3 c = texture2D(sC, q).rgb * 2.0; float big = texture2D(sC, q * 0.13 + 0.37).g * 2.0; sL = c.g; sNt = texture2D(sN, q).xyz * 2.0 - 1.0;
          c = mix(vec3(1.0), c, ${K.c.toFixed(2)}) * mix(1.0, big, 0.5); diffuseColor.rgb *= clamp(c, 0.25, 1.9);
          ${K.dirt ? `if (sAx.y < 0.6) diffuseColor.rgb *= 1.0 - ${K.dirt.toFixed(2)} * exp(-max(0.0, vSw.y - floor(vSw.y / 40.0) * 40.0) * 2.4);` : ''} }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor + (0.5 - sL * 0.5) * ${(K.r * 2).toFixed(2)}, 0.05, 1.0);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { float fd = ${K.n.toFixed(2)} * clamp(1.0 - length(vViewPosition) / 26.0, 0.0, 1.0); vec3 o = sAx.y > sAx.x && sAx.y > sAx.z ? vec3(sNt.x, 0.0, sNt.y) : sAx.x > sAx.z ? vec3(0.0, sNt.y, sNt.x) : vec3(sNt.x, sNt.y, 0.0);
          normal = normalize(normal + (viewMatrix * vec4(o * fd, 0.0)).xyz); }`);
  };
  const key = m.customProgramCacheKey?.bind(m); m.customProgramCacheKey = () => (key && prev !== THREE.Material.prototype.onBeforeCompile ? key() : '') + 'surf' + kind + JSON.stringify(over); m.needsUpdate = true; return m;
}
/** Which surface belongs to a station material, by name. */
const NAMES = [
  [/^(TrackBed|LineTrackBed|LineBallast|LineDark)$/, 'ballast'], [/^(StationSteel|G3b_Paint|LineSteel|Line_Col_|BlenderSteel)/, 'paint'], [/^(LineConcrete|LineStone|LineCutWall|LineEdgeWhite|TactileStone|LineTactile|LineSleeper|IvoryGlaze)/, 'concrete'],
  [/^(Terrazzo|LinePlatform|LinePavement|G3b_Stone)$/, 'granite'], [/^LineBrick$/, 'brick'], [/^(BenchTimber|LineBench)$/, 'planks'], [/^(BrushedMetal|Line_Roof_)/, 'metal'],
];
export function surfaceFor(m) { if (m.userData.surface !== undefined) return; for (const [r, k] of NAMES) if (r.test(m.name)) { surface(m, k); return; } }
