// Berlin Life — CityHeights (22 Dec 2026): the real hills of Berlin under the whole open city.
//
// Everything in the city (houses, streets, people, cars, stairs, what you can reach) is still worked out on a flat map: that keeps walking, driving
// and collisions simple and exactly the same everywhere. Only when it is drawn, every corner of every model moves up or down by the height of
// the ground at its own spot. One formula in three.js' own shader chunks does this for all materials and for the sun shadow, so nothing can
// float or sink: a door, the pavement in front of it and the bus that passes all use the same number. The camera goes along with the ground.
//   data     public/assets/city/h/<i>_<j>.bin, one height every 16 m, from the terrain model DGM1 (tools/city/build_heights.py). Narrow cuttings and
//            dams of railways and canals are taken out: the streets run over them on bridges
//   window   512 × 512 heights (8 km) around you as a picture in the graphics card, renewed when you have gone 1 km
//   hills    the ground is painted without depth, so a coarse invisible ground (HILL) first notes where a hill hides what lies behind it
// Off: localStorage 'berlin-heights' = '0'. Console: BerlinHeights.status(), .at(x, z).
import * as THREE from 'three';

const base = new URL('/assets/city/h/', location.href).href, S = 16, N = 512, SIZE = 4000, M = 251;
// Plain objects on purpose: three.js copies vectors per material, but passes these on by reference (see StationLight.js).
const O = { x: 0, y: 0, z: 0, w: 0 }, data = new Float32Array(N * N * 4), tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat, THREE.FloatType); tex.name = 'City_Heights'; tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.clone = () => tex;
/** Clear air: x 1 = what rises above the roofs stands out of the haze (television tower, high houses, chimneys), 0 = fog, rain or snow swallow it as well. Set by RenderBase.js. */
export const CLEAR = { x: 1, y: 0 };
export const heightUniforms = { chT: { value: tex }, chO: { value: O }, chH: { value: CLEAR } };
const FN = `
uniform highp sampler2D chT; uniform highp vec4 chO; uniform vec2 chH;   // chO: city metres of the corner of the window (in world metres) · on · height of the zero level
float cityHeight( vec2 w ) { vec2 g = clamp( ( w - chO.xy ) / ${S.toFixed(1)}, vec2( 0.0 ), vec2( ${(N - 1.001).toFixed(3)} ) ); ivec2 i = ivec2( g ); vec2 f = g - vec2( i ); vec4 t = texelFetch( chT, i, 0 ); return mix( mix( t.x, t.y, f.x ), mix( t.z, t.w, f.x ), f.y ) - chO.w; }
`;
const off = (() => { try { return localStorage.getItem('berlin-heights') === '0'; } catch { return false; } })(), C = THREE.ShaderChunk;
if (!off) {
  for (const [n, l] of Object.entries(THREE.ShaderLib)) { if (!l.vertexShader?.includes('#include <project_vertex>') && n !== 'sprite') continue; Object.assign(l.uniforms, { chT: { value: tex }, chO: { value: O }, chH: { value: CLEAR } }); }
  const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('CityHeights: ' + a); return s.replace(a, b); };
  C.common += `\n#ifdef attribute\n${FN}#endif\n`;   // 'attribute' only exists as a word in vertex shaders
  C.project_vertex = swap(C.project_vertex, 'mvPosition = modelViewMatrix * mvPosition;', 'float cityY = chO.z > 0.5 ? cityHeight( ( modelMatrix * mvPosition ).xz ) : 0.0;\nmvPosition = modelViewMatrix * mvPosition; mvPosition.xyz += viewMatrix[ 1 ].xyz * cityY;');
  // Haze lies low: from 30 to 120 m above the street it gets thinner. And what lies beyond the far plane is still drawn, right at the back of the picture: the towers of the city from an open field.
  C.fog_vertex = swap(C.fog_vertex, 'vFogDepth = - mvPosition.z;', '#ifdef attribute\nvFogDepth = - mvPosition.z * ( 1.0 - 0.7 * chH.x * smoothstep( 30.0, 120.0, cameraPosition.y + dot( viewMatrix[ 1 ].xyz, mvPosition.xyz ) ) ); gl_Position.z = min( gl_Position.z, gl_Position.w * 0.99999 );\n#else\nvFogDepth = - mvPosition.z;\n#endif');
  C.worldpos_vertex = swap(C.worldpos_vertex, 'worldPosition = modelMatrix * worldPosition;', 'worldPosition = modelMatrix * worldPosition; worldPosition.y += cityY;');
  THREE.ShaderLib.sprite.vertexShader = swap(THREE.ShaderLib.sprite.vertexShader, 'vec4 mvPosition = modelViewMatrix[ 3 ];', 'vec4 mvPosition = modelViewMatrix[ 3 ]; if ( chO.z > 0.5 ) mvPosition.xyz += viewMatrix[ 1 ].xyz * cityHeight( modelMatrix[ 3 ].xz );');
  // What lies outside the picture is not drawn: that test has to know the height as well.
  const hit = THREE.Frustum.prototype.intersectsSphere, s1 = new THREE.Sphere();
  THREE.Frustum.prototype.intersectsSphere = function (s) { if (O.z < 0.5) return hit.call(this, s); s1.center.copy(s.center); s1.center.y += H.world(s.center.x, s.center.z); s1.radius = s.radius * 1.04 + 1; return hit.call(this, s1); };
}

const files = new Map(); let index = null, X0 = 0, Z0 = 0, have = false, stale = false, asked = 0;
async function unpack(name) {
  const r = await fetch(base + name + '.bin'); if (!r.ok) throw new Error(name); const b = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()), q = new Int16Array(b.buffer, 0, M * M), h = new Float32Array(M * M); const row = new Int32Array(M);
  for (let y = 0; y < M; y++) { let v = 0; for (let x = 0; x < M; x++) { row[x] = (row[x] + q[y * M + x]) << 16 >> 16; v += row[x]; h[y * M + x] = v / 100; } } return h;
}
const cell = (gx, gz) => {   // height on the grid of 16 m; outside the data the nearest known file edge
  let i = Math.floor(gx / (M - 1)), j = Math.floor(gz / (M - 1)); const h = files.get(i + '_' + j); if (!h || h.then) return NaN; return h[(gz - j * (M - 1)) * M + gx - i * (M - 1)];
};
function need(x, z, r = N * S / 2) {   // files under a window; → true when all are there
  if (!index) { if (!asked++) fetch(base + 'index.json').then(q => q.json()).then(q => { index = new Set(q.files); }).catch(e => { console.error('[City] heights', e); status.error = String(e); }); return false; }
  let ok = true; for (let i = Math.floor((x - r) / SIZE); i <= Math.floor((x + r) / SIZE); i++) for (let j = Math.floor((z - r) / SIZE); j <= Math.floor((z + r) / SIZE); j++) { const k = i + '_' + j, f = files.get(k); if (!index.has(k)) continue; if (!f) { ok = false; const p = unpack(k).then(h => { files.set(k, h); stale = true; }, e => { files.set(k, new Float32Array(M * M).fill(NaN)); status.error = String(e); }); files.set(k, p); } else if (f.then) ok = false; }
  return ok;
}
function fill(cx, cz) {
  const t0 = performance.now(), g0 = Math.round(cx / S) - N / 2, h0 = Math.round(cz / S) - N / 2, G = new Float32Array((N + 1) * (N + 1)); let last = 36;
  for (let y = 0; y <= N; y++) { last = Number.isFinite(G[(y - 1) * (N + 1)]) ? G[(y - 1) * (N + 1)] : last; for (let x = 0; x <= N; x++) { const v = cell(g0 + x, h0 + y); if (Number.isFinite(v)) last = v; G[y * (N + 1) + x] = last; } }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const o = (y * N + x) * 4, a = y * (N + 1) + x; data[o] = G[a]; data[o + 1] = G[a + 1]; data[o + 2] = G[a + N + 1]; data[o + 3] = G[a + N + 2]; }
  X0 = g0 * S; Z0 = h0 * S; have = true; stale = false; tex.needsUpdate = true; status.fills++; status.ms = Math.round(performance.now() - t0);
}
const status = { on: false, fills: 0, ms: 0, zero: 0, error: null };
let root = null, hill = null, zero = null;
export const H = {
  off, floor: 0,   // floor: what you ride over lies lower than the street (S-Bahn in a cutting)
  /** Height of the ground (m above sea level) in city metres. */
  at(x, z) { if (!have) return 0; const gx = Math.max(0, Math.min(N - 1.001, (x - X0) / S)), gz = Math.max(0, Math.min(N - 1.001, (z - Z0) / S)), i = Math.floor(gx), j = Math.floor(gz), f = gx - i, g = gz - j, o = (j * N + i) * 4; return (data[o] * (1 - f) + data[o + 1] * f) * (1 - g) + (data[o + 2] * (1 - f) + data[o + 3] * f) * g; },
  /** How far something at this spot of the game world moves up when it is drawn. */
  world(x, z) { return O.z > 0.5 ? H.at(x - root.position.x, z - root.position.z) - O.w : 0; },
  ready(x, z) { return off || !!status.error || need(x, z, 1200); },
  /** Once a frame outside: keep the window around you. */
  update(x, z) { if (off) return; const far = !have || Math.max(Math.abs(x - X0 - N * S / 2), Math.abs(z - Z0 - N * S / 2)) > 1000; if (need(x, z) ? far || stale : !have ? need(x, z, 1200) : false) fill(x, z); },
  /** Switch on for one picture; → how much the camera goes up. The zero level follows you in steps, so that the still sun shadow stays right. */
  begin(r, x, z, renew) { root = r; if (off || !have) return 0; const h = H.at(x, z); if (zero === null || Math.abs(h - zero) > 0.8) { zero = Math.round(h * 2) / 2; renew(); } O.x = r.position.x + X0; O.y = r.position.z + Z0; O.w = status.zero = zero; O.z = 1; status.on = true; return h - zero; },
  end() { O.z = 0; status.on = false; },
  /** Slope of the ground where you stand: [dy/dx, dy/dz]. */
  slope(x, z) { return [(H.at(x + 12, z) - H.at(x - 12, z)) / 24, (H.at(x, z + 12) - H.at(x, z - 12)) / 24]; },
  /** The same in the game world, for the picture that is being drawn. */
  tilt(x, z) { return O.z > 0.5 ? H.slope(x - root.position.x, z - root.position.z) : [0, 0]; },
  /** The invisible ground that lets a hill hide what is behind it. */
  hills(group, low) {
    if (off || hill) return; const n = low ? 64 : 110, g = new THREE.PlaneGeometry(n * 32, n * 32, n, n).rotateX(-Math.PI / 2), m = new THREE.MeshBasicMaterial({ name: 'City_Hill', colorWrite: false }); m.userData.outdoor = true;
    m.onBeforeCompile = s => { s.vertexShader = 'varying float vD;\n' + s.vertexShader.replace('#include <project_vertex>', 'vD = length((modelMatrix * vec4(transformed, 1.)).xz - cameraPosition.xz); transformed.y -= .3 + vD * .006;\n#include <project_vertex>'); s.fragmentShader = 'varying float vD;\n' + s.fragmentShader.replace('void main() {', 'void main() { if (vD < 60.) discard;'); };
    hill = new THREE.Mesh(g, m); hill.name = 'City_Hill'; hill.renderOrder = 470; hill.frustumCulled = false; hill.castShadow = hill.receiveShadow = false; group.add(hill);
  },
  follow(x, z) { if (hill) hill.position.set(Math.round(x / 32) * 32, 0, Math.round(z / 32) * 32); },
  dispose() { hill?.geometry.dispose(); hill?.removeFromParent(); hill = null; },
};
globalThis.BerlinHeights = { cut: (x, z) => H.cut?.(x, z) ?? 0, status: () => ({ ...status, have, x0: X0, z0: Z0, files: files.size }), at: H.at, slope: H.slope };
