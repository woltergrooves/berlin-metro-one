// Berlin Life — LeanLight (24 Dec 2026): the same light with less work per pixel. Nothing here may change the picture: compare old and new pixel by pixel before you touch it (docs/OPEN-WORLD.md, Speed).
//   sun        a face turned away from a lamp gets nothing from it: do not look up its shadow there (five samples)
//   shadow     the five samples lie on one fixed pattern that is turned per pixel: one sine and cosine instead of five, no roots
//   no metal   a material with `defines.NO_METAL` skips the second half of the reflection sums, which would be multiplied by nothing
// It hangs in three.js' own shader chunks, so it counts for everything that is lit. Import it before the first material is drawn.
import * as THREE from 'three';

const C = THREE.ShaderChunk, put = (name, find, by) => { if (!C[name].includes(find)) throw new Error('LeanLight: chunk ' + name + ' has changed'); C[name] = C[name].replaceAll(find, () => by); };
// A clear coat has a normal of its own and toon light has no dark side: those keep the question as it was.
put('lights_fragment_begin', '( directLight.visible && receiveShadow )', '( directLight.visible && receiveShadow && LEAN_LIT )');
C.lights_fragment_begin = `
#if defined( USE_CLEARCOAT ) || defined( TOON ) || defined( USE_SHEEN )
	#define LEAN_LIT true
#else
	#define LEAN_LIT ( dot( geometryNormal, directLight.direction ) > 0.0 )
#endif
` + C.lights_fragment_begin;
const five = Array.from({ length: 5 }, (_, i) => { const r = Math.sqrt((i + 0.5) / 5), a = i * 2.399963229728653; return [r * Math.cos(a), r * Math.sin(a)]; }), f = v => { const s = v.toPrecision(9); return /[.e]/.test(s) ? s : s + '.0'; };
const turn = 'float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;'; put('shadowmap_pars_fragment', turn, turn + ' vec2 leanT = vec2( cos( phi ), sin( phi ) );');
five.forEach(([x, y], i) => put('shadowmap_pars_fragment', `vogelDiskSample( ${i}, 5, phi )`, `vec2( leanT.x * ${f(x)} - leanT.y * ${f(y)}, leanT.y * ${f(x)} + leanT.x * ${f(y)} )`));
C.metalnessmap_fragment = `#ifdef NO_METAL\nfloat metalnessFactor = 0.0;\n#else\n${C.metalnessmap_fragment}\n#endif`;
