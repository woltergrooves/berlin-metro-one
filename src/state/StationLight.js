// Berlin Life — StationLight (22 Dec 2026): light under ground that comes from the lamps of the station you are in, and real reflections of it.
//   rows      two rows of tubes light every surface by its distance and direction (pools of light, darker edges, a dark tunnel mouth)
//   picture   when you arrive the station is photographed in all six directions (one a frame); that picture is what tiles, steel, glass and the
//             polished floor reflect, corrected for where you stand (box projection), and the soft light that bounces off walls and ceiling
//   corners   floor, wall and ceiling shade each other where they meet; the trough of the track is dark
// Materials that only exist above ground have `defines.NO_STATION` (CityMaterials.js) and do not carry any of this.
// It hangs in three.js' own shader chunks (Standard materials only), with one shared set of numbers; switched off (w = 0) it costs one test per pixel.
// Off: localStorage 'berlin-stationlight' = '0'. Console: BerlinDev.StationLight.status(), .shoot().
import * as THREE from 'three';
import { Tick } from './Tick.js';
import { lampsOf, lookOf } from '../lines/StationLook.js';

// Plain objects on purpose: three.js copies vectors per material, but passes these on by reference, so one change reaches everything.
const v4 = () => ({ x: 0, y: 0, z: 0, w: 0 }), V = { slMin: v4(), slMax: v4(), slPos: v4(), slRow: v4(), slCol: v4() };
for (const n of ['standard', 'physical']) for (const [k, value] of Object.entries(V)) THREE.ShaderLib[n].uniforms[k] = { value };
const C = THREE.ShaderChunk, put = (name, find, by) => { if (!C[name].includes(find)) throw new Error('StationLight: chunk ' + name); C[name] = C[name].replace(find, by); };
C.envmap_physical_pars_fragment = `
#if ! defined( STANDARD ) || defined( NO_STATION )
vec3 slBox( vec3 r ) { return r; }   // the plain (Lambert) materials share this chunk but know nothing about stations: trees, skyline
#else
uniform vec4 slMin, slMax, slPos, slRow, slCol; float slShade = 1.0;
vec3 slWorld() { return cameraPosition + ( vec4( - vViewPosition, 0.0 ) * viewMatrix ).xyz; }
// Where the reflection meets the walls of the station, seen from the point the picture was taken.
vec3 slBox( vec3 r ) { if ( slMax.w < 0.5 ) return r; vec3 p = slWorld(), a = ( slMin.xyz - p ) / r, b = ( slMax.xyz - p ) / r, f = max( a, b ); float t = min( min( f.x, f.y ), f.z ); return t > 0.0 ? normalize( p + r * t - slPos.xyz ) : r; }
#endif
` + C.envmap_physical_pars_fragment;
put('envmap_physical_pars_fragment', 'reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );', 'reflectVec = slBox( transformDirectionByInverseViewMatrix( reflectVec, viewMatrix ) );');
C.lights_fragment_begin += `
#if defined( STANDARD ) && defined( RE_Direct ) && ! defined( NO_STATION )
	if ( slMin.w > 0.0 ) {
		vec3 slP = slWorld(), slN = transformNormalByInverseViewMatrix( normal, viewMatrix ), slMid = ( slMin.xyz + slMax.xyz ) * 0.5; bool slZ = slRow.z > 0.5;
		float slU = slZ ? slP.z : slP.x, slA = slZ ? slMin.z : slMin.x, slB = slZ ? slMax.z : slMax.x, slOut = max( 0.0, max( slA - slU, slU - slB ) ), slLit = 1.0 / ( 1.0 + slOut * slOut * 0.05 );
		if ( slN.y > 0.9 && abs( slP.y - slMin.y ) < 0.12 && slOut < 0.5 ) { material.roughness = clamp( material.roughness * 0.55, 0.16, 1.0 ); material.dfg = texture2D( dfgLUT, vec2( material.roughness, saturate( dot( geometryNormal, geometryViewDir ) ) ) ).rg; }   // worn and polished by a hundred years of shoes
		vec3 slSum = vec3( 0.0 );
		for ( int i = 0; i < 2; i ++ ) {
			float o = i == 0 ? - slRow.y : slRow.y, c = ( slZ ? slP.x - slMid.x : slP.z - slMid.z ) - o, h = slRow.x - slP.y, d = sqrt( c * c + h * h ) + 0.05; vec3 l = slZ ? vec3( - c, h, 0.0 ) : vec3( 0.0, h, - c );
			float k = max( 0.0, ( dot( slN, l / d ) + 0.22 ) / 1.22 ), e = clamp( ( slB - slA ) * 0.5 - abs( slU - ( slA + slB ) * 0.5 ) + 1.5, 0.0, d * 2.0 ) / ( d * 2.0 ); slSum += k / ( d + 0.35 ) * ( 0.45 + 0.55 * e );
		}
		// corners: a surface loses light close to one that stands across it
		vec3 a = abs( slN ), q = max( vec3( 0.0 ), min( slP - slMin.xyz, slMax.xyz - slP ) ), f = 0.55 * ( 1.0 - a ) * ( 1.0 - a ) * exp( - q * vec3( 1.9 ) ); if ( slZ ) f.z = 0.0; else f.x = 0.0; float low = max( 0.0, slMin.y - slP.y );
		slShade = ( 1.0 - f.x ) * ( 1.0 - f.y ) * ( 1.0 - f.z ) * mix( 1.0, 0.42, smoothstep( 0.0, 1.1, low ) ) * mix( 0.16, 1.0, slLit );
		reflectedLight.directDiffuse *= slLit * mix( 1.0, 0.5, smoothstep( 0.0, 1.1, low ) ); reflectedLight.directSpecular *= slLit;
		reflectedLight.directDiffuse += slSum * slCol.rgb * slRow.w * slLit * mix( 1.0, slShade, 0.55 ) * BRDF_Lambert( material.diffuseContribution );
	}
#endif
`;
C.lights_fragment_end += `
#if defined( STANDARD ) && defined( RE_IndirectDiffuse ) && ! defined( NO_STATION )
	if ( slMin.w > 0.0 ) { reflectedLight.indirectDiffuse *= slShade; reflectedLight.indirectSpecular *= mix( 1.0, slShade, 0.75 ); }
#endif
`;

const off = (() => { try { return localStorage.getItem('berlin-stationlight') === '0'; } catch { return false; } })();
let game = null, pm = null, cube = null, cams = null, job = null, at = null; const kept = new Map(), status = { station: null, shots: 0, ms: 0 };
const set = (o, x, y, z, w) => { o.x = x; o.y = y; o.z = z; o.w = w; };

/** The station you are in: box (platform floor to ceiling, wall to wall), the two rows of lamps, and which way it runs. */
function place(p) {
  if (p.__walk3d || p.activeTrain || p.__u8Active || p.__lineTrain) return null;
  if (p.__line) {
    const L = globalThis.BerlinLines?.[p.__line], st = L?.stations?.[p.__lineStation]; if (!st) return null; const z = L.line?.origin?.z ?? p.position.z, w = st.layout === 'island' ? 7.1 : 7.5, open = !!p.__lineOpenAir, t = lookOf(st)?.ceil.t, top = { twin: 5.6, hall: 6.4, vault: 6, stars: 7.2 }[t] || 3.8, lamp = lampsOf(st) || [3.62, 1.9];
    return { key: `${p.__line}:${p.__lineStation}`, open, min: [st.x - 36, 0, z - w], max: [st.x + 36, top, z + w], z: false, row: open ? [3.45, 1.9] : [lamp[0] - 0.02, st.layout === 'island' ? lamp[1] : 5.2], power: top > 5 ? 1.35 : 1 };
  }
  if (Number.isInteger(p.__u8FullStation) || (p.__u8Area && p.position.y < -1)) { const i = Number.isInteger(p.__u8FullStation) ? p.__u8FullStation : 14, a = game.stations.find(s => s.id === 'alexanderplatz'), cx = 61 + (i - 14) * 84, cz = (a?.z || 0) + 49; if (Math.abs(p.position.x - cx) > 34) return null; return { key: 'U8:' + i, min: [cx - 25, -4, cz - 11.9], max: [cx + 25, 0.38, cz + 11.9], z: false, row: [0.05, 4.9], power: 1.25 }; }
  const st = p.currentStation; if (!st || Math.abs(p.position.y - 1.68) > 1.6 || Math.abs(p.position.z - st.z) > 40) return null;
  return { key: 'U2:' + st.id, open: !!p.__openAirStation, min: [-6.35, 0, st.z - 34], max: [11.65, 4.06, st.z + 34], z: true, row: [3.72, 2.2], power: 1.1 };
}
export const StationLight = {
  /** Called by RenderBase before every frame → { env, open } or null (no station: a train, a shop, the street). */
  update(g, daylight) {
    game ||= g; if (off || !g.player) { V.slMin.w = 0; return null; }
    const s = place(g.player); if (!s) { V.slMin.w = V.slMax.w = 0; at = null; job = null; status.station = null; return null; }
    if (!at || at.key !== s.key) { at = s; job = null; at.since = performance.now(); at.wait = 900; } const dark = s.open ? Math.max(0, 1 - daylight * 1.6) : 1, env = s.open ? null : kept.get(s.key);
    set(V.slMin, ...s.min, s.open ? (dark > 0.02 ? 1 : 0) : 1); set(V.slMax, ...s.max, env ? 1 : 0); set(V.slPos, (s.min[0] + s.max[0]) / 2 + (s.z ? 0 : 3.1), s.min[1] + 1.9, (s.min[2] + s.max[2]) / 2 + (s.z ? 3.1 : 0), 1); set(V.slRow, s.min[1] + (s.key.startsWith('U8:') ? 4.05 : s.row[0]), s.row[1], s.z ? 1 : 0, 4.3 * s.power * dark); set(V.slCol, 1, 0.965, 0.9, 1);
    if (env) env.used = performance.now(); status.station = s.key; return { env: env?.rt.texture || null, open: !!s.open, dark };
  },
  /** After the frame: one side of the picture at a time. First as soon as you are there, once more when everything has loaded. */
  after() {
    if (!at || at.open || !game || document.hidden) return; const k = kept.get(at.key), t = performance.now(); if (!job) { if (t - at.since < at.wait || (k?.n || 0) >= 3) return; job = { face: 0, key: at.key }; at.since = t; at.wait = 2600; }
    if (job.key !== at.key) { job = null; return; } const r = game.renderer, t0 = performance.now(); if (!r.extensions.has('EXT_color_buffer_half_float') && !r.extensions.has('EXT_color_buffer_float')) { at.open = true; return; }
    cube ||= new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: false, minFilter: THREE.LinearFilter }); if (!cams) { const c = new THREE.CubeCamera(0.15, 120, cube); c.coordinateSystem = r.coordinateSystem; c.updateCoordinateSystem(); cams = c; } cams.position.set(V.slPos.x, V.slPos.y, V.slPos.z); cams.updateMatrixWorld(true);
    // the tubes are far brighter than a screen can show: only the picture gets to see that
    const lamps = []; game.scene.traverse(o => { const m = o.material; if (m?.isMeshStandardMaterial && /Fluorescent|WarmLED|Warm_LED|LineLamp/.test(m.name) && !lamps.some(q => q[0] === m)) { lamps.push([m, m.emissiveIntensity]); m.emissiveIntensity = 9; } });
    const old = r.getRenderTarget(), tm = r.toneMapping, sh = r.shadowMap.autoUpdate, box = V.slMax.w; r.toneMapping = THREE.NoToneMapping; r.shadowMap.autoUpdate = false; r.setRenderTarget(cube, job.face); try { r.clear(); game.drawDirect(game.scene, cams.children[job.face]); } finally { r.setRenderTarget(old); r.toneMapping = tm; r.shadowMap.autoUpdate = sh; V.slMax.w = box; for (const [m, i] of lamps) m.emissiveIntensity = i; }
    if (++job.face === 6) { pm ||= new THREE.PMREMGenerator(r); const rt = pm.fromCubemap(cube.texture), n = (k?.n || 0) + 1; k?.rt.dispose(); kept.set(job.key, { rt, n, used: t }); r.setRenderTarget(old); if (kept.size > 3) { const [q, o] = [...kept].filter(([q]) => q !== job.key).sort((a, b) => a[1].used - b[1].used)[0]; o.rt.dispose(); kept.delete(q); } job = null; status.shots++; }
    status.ms = Math.max(status.ms, performance.now() - t0);
  },
  shoot() { kept.clear(); if (at) { at.since = 0; at.wait = 0; } }, status: () => ({ ...status, kept: [...kept.keys()], row: { ...V.slRow }, min: { ...V.slMin }, max: { ...V.slMax } }),
};
Tick.frame('StationLight', { after: () => StationLight.after(), under: true });
(globalThis.BerlinDev ??= {}).StationLight = StationLight;
