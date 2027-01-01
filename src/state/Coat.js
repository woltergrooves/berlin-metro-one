// Berlin Life — Coat (1 Jan 2027): car paint. Two layers, as on a real car: the colour, and over it a clear coat that mirrors the sky at a low angle whatever the colour is.
// On top of that what a winter in Berlin leaves behind: grey road dirt from the sills up, more behind the wheels, dull where it sits, and a film of dust on everything that lies flat.
//   coat(material, { dirt })  for a MeshStandardMaterial without a clear coat of its own. Keeps what its shader already does. dirt 0 = just washed
// Cost: one look-up in the picture of the sky per pixel of paint. The pattern is fixed to the car (metres in its own axes), so it drives along.
import * as THREE from 'three';

export function coat(m, { dirt = 1 } = {}) {
  if (m.userData.coat) return m; m.userData.coat = true; const prev = m.onBeforeCompile, key = m.customProgramCacheKey?.bind(m), own = prev !== THREE.Material.prototype.onBeforeCompile;
  m.onBeforeCompile = function (s, r) {
    prev?.call(this, s, r);
    s.vertexShader = 'varying vec3 cP; varying float cH, cU;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      { mat4 cM = modelMatrix;
      #ifdef USE_INSTANCING
        cM = modelMatrix * instanceMatrix;
      #endif
      cP = transformed * vec3(length(cM[0].xyz), length(cM[1].xyz), length(cM[2].xyz)); cH = mod((cM * vec4(transformed, 1.)).y + .02, 3.); cU = normalize(mat3(cM) * objectNormal).y; }   // storeys of a car park are 3 m`);
    s.fragmentShader = `varying vec3 cP; varying float cH, cU; float cDirt;
      float cN(vec3 p) { return .5 + .5 * sin(p.x * 2.3 + 1.7 * sin(p.y * 3.1 + p.z * 1.3)) * sin(p.z * 2.9 + 1.3 * sin(p.x * 3.7 + p.y * 2.1)); }\n` + s.fragmentShader
      .replace('#include <alphahash_fragment>', `#include <alphahash_fragment>
        { float n = cN(cP * 2.1) * .6 + cN(cP.zxy * 6.3) * .4, side = 1. - smoothstep(.35, .8, abs(cU)); cDirt = ${dirt.toFixed(2)} * (side * .62 * smoothstep(.78, .18, cH + (n - .5) * .34) + .13 * smoothstep(.55, .95, cU) * (.5 + n));
          cDirt *= 1. - .5 * bsW.y; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.125, .115, .10), clamp(cDirt, 0., .8)); }`)
      .replace('#include <lights_physical_fragment>', 'roughnessFactor = mix(roughnessFactor, .85, clamp(cDirt * 1.2, 0., 1.)); metalnessFactor *= 1. - clamp(cDirt, 0., 1.);\n#include <lights_physical_fragment>')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        #if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
        { float cF = (.04 + .96 * pow(1. - clamp(dot(geometryNormal, geometryViewDir), 0., 1.), 5.)) * (1. - clamp(cDirt * 1.25, 0., 1.)); reflectedLight.directDiffuse *= 1. - cF; reflectedLight.indirectDiffuse *= 1. - cF; reflectedLight.indirectSpecular = mix(reflectedLight.indirectSpecular, getIBLRadiance(geometryViewDir, geometryNormal, .07), cF); }
        #endif`);
  };
  m.customProgramCacheKey = () => (own && key ? key() : '') + 'coat' + dirt; m.needsUpdate = true; return m;
}
