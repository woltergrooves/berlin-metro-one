// Berlin Life — Air (24 Dec 2026): what the air and the street do with the light in the open city. For every material at once, in the shared pieces of the shaders:
//   haze        everything far away fades a little into the colour of the sky, and glows where you look towards the sun (low winter sun above a wide street)
//   sun         its colour follows its height through the air: white at noon in June, golden all day in December, deep orange when it goes down
//   lamplight   in the dark the street lamps light the lower part of the houses, people and cars warm; the roofs stay dark
// It costs a few sums per pixel and no extra pass, so it works on every setting. RenderBase.js calls airOn(); under the ground and indoors everything is zero.
// Light that falls through leaves is in CityMaterials.js (`LEAF`), rays between the houses in PostFX.js (Ultra).
import * as THREE from 'three';

const shared = v => Object.assign(v, { clone() { return this; } });
/** x haze per metre · y lamplight 0 … 1 · z how strongly the sun shows in the haze · w light through leaves. */
export const AIR = shared(new THREE.Vector4());
/** Direction of the sun in the world; w = height of the street where you are. */
export const AIRS = shared(new THREE.Vector4(0, 1, 0, 0));
export const AIRC = shared(new THREE.Color(1, 1, 1));
const PARS = 'uniform vec4 airA, airS; uniform vec3 airC;\n', C = THREE.ShaderChunk, put = (n, a, b) => { if (!C[n].includes(a)) throw new Error('Air: chunk ' + n); C[n] = C[n].replace(a, b); };
for (const l of Object.values(THREE.ShaderLib)) if (l.uniforms?.fogColor) { Object.assign(l.uniforms, { airA: { value: AIR }, airS: { value: AIRS }, airC: { value: AIRC } }); l.fragmentShader = PARS + l.fragmentShader; }

// The haze. A material of our own with fog but without these uniforms (ShaderMaterial) keeps the plain fog: AIR_ON is only set by the pieces above.
put('fog_pars_vertex', 'varying float vFogDepth;', 'varying float vFogDepth;\n\tvarying vec3 vFogV;');
put('fog_vertex', 'vFogDepth = - mvPosition.z;', 'vFogDepth = - mvPosition.z;\n\tvFogV = mvPosition.xyz;');
put('fog_pars_fragment', 'varying float vFogDepth;', 'varying float vFogDepth;\n\tvarying vec3 vFogV;');
put('fog_fragment', 'gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );', `#ifdef AIR_ON
	vec3 airF = fogColor; if ( airA.x > 0. ) { float aD = length( vFogV ), aS = max( dot( vFogV / aD, ( viewMatrix * vec4( airS.xyz, 0. ) ).xyz ), 0. ); fogFactor = 1. - ( 1. - fogFactor ) * exp( - max( aD - 12., 0. ) * airA.x * ( 1. + .8 * aS * aS * airA.z ) ); airF += airC * ( aS * aS * aS * .07 + pow( aS, 14. ) * .34 ) * airA.z; }
	gl_FragColor.rgb = mix( gl_FragColor.rgb, airF, fogFactor );
#else
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`);
for (const l of Object.values(THREE.ShaderLib)) if (l.uniforms?.airA) l.fragmentShader = '#define AIR_ON\n' + l.fragmentShader;

// The lamps of the street: brightest up to where they hang, gone by the fourth floor. vViewPosition turned back into the world gives the height.
for (const n of ['standard', 'physical', 'lambert']) { const l = THREE.ShaderLib[n], a = '#include <lights_fragment_end>'; if (!l.fragmentShader.includes(a)) throw new Error('Air: ' + n); l.fragmentShader = l.fragmentShader.replace(a, `${a}
	if ( airA.y > 0. ) { vec3 aW = - vViewPosition * mat3( viewMatrix ); float aH = cameraPosition.y + aW.y - airS.w; vec3 aN = normal * mat3( viewMatrix ); reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3( 1., .75, .50 ) * airA.y * exp( - max( aH - 3.5, 0. ) / 4.2 ) * ( .62 + .38 * abs( aN.y ) ) * ( .72 + .28 * sin( ( cameraPosition.x + aW.x ) * .21 ) * sin( ( cameraPosition.z + aW.z ) * .21 ) ); }`); }

/** Colour of the sun at a height (sine of the angle): the lower, the more air its light goes through and the less blue is left. */
export function sunColour(out, up) { const deg = Math.asin(Math.max(0, Math.min(1, up))) * 180 / Math.PI, m = 1 / (Math.max(0.02, up) + 0.15 * (deg + 3.885) ** -1.253), t = [0.035, 0.066, 0.13].map(k => Math.exp(-m * k)); return out.setRGB(1, t[1] / t[0], t[2] / t[0], THREE.LinearSRGBColorSpace); }
/** Every frame outside. sun = direction, colour = of the sun, day 0 … 1, night 0 … 1, ground = height of the street, linear = the picture is finished later (PostFX). */
export function airOn(sun, colour, { day, night, grey, fog, wet, ground, linear, leaves }) { const clear = 1 - grey; AIRS.set(sun.x, sun.y, sun.z, ground); AIRC.copy(colour); AIR.set((0.00016 + 0.00042 * grey + 0.0012 * fog + 0.0009 * wet) * (0.35 + 0.65 * day), night, clear * Math.min(1, day * 2.2) * (1.25 - sun.y) * (linear ? 0.5 : 1), clear * day * leaves); }
export const airOff = () => AIR.set(0, 0, 0, 0);
