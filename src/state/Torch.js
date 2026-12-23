// Berlin Life — Torch (23 Dec 2026): the beam of the torch in your hand. No lamp of three.js (one more lamp means that every material is made again, with a
// hitch); it hangs in the shader chunk all lit materials share and costs one test per pixel when it is off. The beam goes where you look.
import * as THREE from 'three';
/** x: how bright (0 = off). A plain object on purpose: three.js copies vectors per material, but passes this on by reference (see StationLight.js). */
export const TORCH = { x: 0, y: 0, z: 0, w: 0 };
for (const n of ['standard', 'physical', 'lambert']) { const l = THREE.ShaderLib[n]; l.uniforms.bsT = { value: TORCH }; l.fragmentShader = 'uniform vec4 bsT;\n' + l.fragmentShader; }
THREE.ShaderChunk.lights_fragment_end += `
if ( bsT.x > 0.0 ) {
	float tD = length( vViewPosition ); vec3 tV = vViewPosition / max( tD, 0.001 ); float tC = dot( tV, normalize( vec3( - 0.03, 0.05, 1.0 ) ) );
	float tB = smoothstep( 0.90, 0.985, tC ) * 0.75 + smoothstep( 0.972, 0.996, tC ) * 0.9 + smoothstep( 0.72, 0.95, tC ) * 0.07;
	reflectedLight.directDiffuse += diffuseColor.rgb * vec3( 1.0, 0.95, 0.84 ) * bsT.x * tB * ( 0.25 + 0.75 * max( dot( normal, tV ), 0.0 ) ) / ( 1.0 + 0.035 * tD * tD );
}
`;
