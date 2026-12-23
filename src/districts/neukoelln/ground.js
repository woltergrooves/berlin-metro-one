// Berlin Life — Neukölln/ground: runways, taxiways and apron of the Tempelhofer Feld with their real outlines and markings.
//   sheet(list of outlines) lays a skin on the ground, cut along the grid of the terrain (16 m), so that it follows every slope exactly
//   paint(stream) tells the walking map that there is concrete here: no blades of grass on the runway, and you walk under the apron roof
import { M, THREE } from '../kit.js';
import { GROUND, CANOPY } from './plans.js';
import { pts, inside, area } from './walls.js';

const S = 16;
/** Sutherland–Hodgman against one side of a square. */
const cut = (p, axis, v, keep) => { const o = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], A = keep * (a[axis] - v) >= 0, B = keep * (b[axis] - v) >= 0; if (A) o.push(a); if (A !== B) { const t = (v - a[axis]) / (b[axis] - a[axis]); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return o; };
/** Outlines in city metres, each with a colour → flat geometry around (X, Z) at height y. */
export function sheet(list, X, Z, y) {
  const P = [], C = [], c = new THREE.Color(); for (const [p, col] of list) {
    c.set(col); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); }
    for (let i = Math.floor(x0 / S); i <= Math.floor(x1 / S); i++) { const s = cut(cut(p, 0, i * S, 1), 0, (i + 1) * S, -1); if (s.length < 3) continue; for (let j = Math.floor(z0 / S); j <= Math.floor(z1 / S); j++) { let q = cut(cut(s, 1, j * S, 1), 1, (j + 1) * S, -1); q = q.filter((a, k) => { const b = q[(k + 1) % q.length]; return Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.002; }); if (q.length < 3 || Math.abs(area(q)) < 0.002) continue; const V = q.map(a => new THREE.Vector2(a[0], a[1])); if (THREE.ShapeUtils.isClockWise(V)) V.reverse(); for (const t of THREE.ShapeUtils.triangulateShape(V, [])) for (const k of [t[0], t[2], t[1]]) { P.push(V[k].x - X, y, V[k].y - Z); C.push(c.r, c.g, c.b); } } } }
  const g = new THREE.BufferGeometry(), n = new Float32Array(P.length); for (let i = 1; i < n.length; i += 3) n[i] = 1; g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g;
}
const mats = {}, own = (k, code, o = {}) => (mats[k] ||= (() => { const base = M.stone(), m = new THREE.MeshStandardMaterial({ name: 'Feld_' + k, vertexColors: true, roughness: 0.94, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, ...o }); m.userData.outdoor = m.userData.shared = true; m.onBeforeCompile = s => { base.onBeforeCompile(s); s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', `${code}\n#include <roughnessmap_fragment>`); }; m.customProgramCacheKey = () => 'feld-' + k; return m; })());
const TURN = 'vec2 w = vec2(kW.x * .99876 - kW.z * .0498, kW.x * .0498 + kW.z * .99876); float far = length(vViewPosition);';
/** Asphalt with the seams of the paver every 6 m and mended strips. */
export const asphalt = () => own('asphalt', `{ ${TURN} w = mod(w, 4800.); float a = abs(fract(w.y / 6.) - .5) * 6., n = texture(gndC, vec3(w * .031, 8.)).g, m = texture(gndC, vec3(w * vec2(.011, .17), 8.)).g; diffuseColor.rgb *= mix(1., .62, smoothstep(2.93, 2.98, a) * smoothstep(90., 20., far)); diffuseColor.rgb *= .86 + .5 * n; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * .72, smoothstep(.44, .5, m) * .6); }`);
/** Concrete slabs of 5 m, every one its own grey, weeds and tar in the joints. */
export const slabs = () => own('slabs', `{ ${TURN} w = mod(w, 4800.); vec2 q = floor(w / 5.), f = abs(fract(w / 5.) - .5) * 5.; float r = fract(sin(dot(q, vec2(12.9, 78.2))) * 43758.5), e = max(f.x, f.y), n = texture(gndC, vec3(w * .11, 8.)).g; diffuseColor.rgb *= .84 + .2 * r + .22 * n; vec3 j = mix(vec3(.05, .05, .05), vec3(.09, .12, .035), step(.36, n)); diffuseColor.rgb = mix(diffuseColor.rgb, j, smoothstep(2.40 - .05 * n, 2.46, e) * smoothstep(120., 25., far) * .85); }`);
/** Old paint: worn through where the wheels went. */
export const paintMat = () => own('paint', `{ vec2 w = mod(kW.xz, 480.); float n = texture(gndC, vec3(w * .21, 8.)).g, k = texture(gndC, vec3(w * .9, 1.)).g; if (n * .7 + k * .45 < .165) discard; diffuseColor.rgb *= .8 + .35 * n; }`, { polygonOffsetFactor: -3, polygonOffsetUnits: -3 });

// ── Markings: a runway has its own axes, u along (from a to b), v to the right ──
export const RUNWAYS = { north: { a: [-1190, 4968.3], b: [506, 4883.7], w: 43, names: ['09L', '27R'] }, south: { a: [-1340, 5386.3], b: [592, 5352.8], w: 42, names: ['09R', '27L'] } };
const GLYPH = {   // boxes and slanted bars in a field of 3 × 9: [x0, y0, x1, y1] or four corners
  0: [[0, 0, 0.8, 9], [2.2, 0, 3, 9], [0.8, 0, 2.2, 0.9], [0.8, 8.1, 2.2, 9]], 2: [[0, 8.1, 3, 9], [2.2, 5, 3, 8.1], [0, 0, 3, 0.9], [[0, 0.9], [0.9, 0.9], [3, 5], [2.1, 5]], [0, 6.4, 0.8, 8.1]], 7: [[0, 8.1, 3, 9], [[0.7, 0], [1.6, 0], [3, 8.1], [2.1, 8.1]]], 9: [[0, 4.2, 0.8, 9], [2.2, 0, 3, 9], [0.8, 8.1, 2.2, 9], [0.8, 4.2, 2.2, 5.1], [0, 0, 2.2, 0.9]],
  L: [[0, 0, 0.8, 9], [0.8, 0, 3, 0.9]], R: [[0, 0, 0.8, 9], [0.8, 8.1, 2.2, 9], [2.2, 4.6, 3, 9], [0.8, 4.2, 2.6, 5.1], [[1.2, 4.2], [2.1, 4.2], [3, 0], [2.1, 0]]],
};
function markings() {
  const L = [], WHITE = '#d8d6cc', YELLOW = '#c9a53a'; for (const r of Object.values(RUNWAYS)) {
    const dx = r.b[0] - r.a[0], dz = r.b[1] - r.a[1], D = Math.hypot(dx, dz), ux = dx / D, uz = dz / D, P = (u, v) => [r.a[0] + ux * u - uz * v, r.a[1] + uz * u + ux * v], box = (u0, u1, v0, v1, c = WHITE) => L.push([[P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)], c]);
    for (let e = 0; e < 2; e++) {   // both ends; from the other end everything is turned round
      const U = e ? u => D - u : u => u, V = e ? v => -v : v => v, B = (u0, u1, v0, v1, c) => box(U(u0), U(u1), V(v0), V(v1), c); B(0, 1.8, -r.w / 2 + 1, r.w / 2 - 1); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) B(6, 36, s * (2.7 + i * 3.1), s * (4.5 + i * 3.1));
      const K = 1.6, put = (ch, u, v) => { for (const g of GLYPH[ch]) { const q = Array.isArray(g[0]) ? g : [[g[0], g[1]], [g[2], g[1]], [g[2], g[3]], [g[0], g[3]]]; L.push([q.map(([x, y]) => P(U(u + y * K), V(v + x * K))), WHITE]); } }, [a, b, c] = r.names[e]; put(c, 48, -1.5 * K); put(a, 72, -4.1 * K); put(b, 72, 1.1 * K);
      for (const s of [-1, 1]) { B(300, 345, s * 5, s * 11); for (const [u, n] of [[150, 3], [450, 2], [600, 1]]) for (let i = 0; i < n; i++) B(u, u + 22.5, s * (9 + i * 3.2), s * (10.8 + i * 3.2)); }
      for (let i = 0; i < 9; i++) { const u = -14 - i * 5; for (const s of [-1, 1]) L.push([[P(U(u), V(0)), P(U(u + 1.6), V(0)), P(U(u + 1.6 - 8), V(s * 8)), P(U(u - 8), V(s * 8))], YELLOW]); }   // before the threshold: do not land here
    }
    for (let u = 108; u < D - 110; u += 50) box(u, u + 30, -0.45, 0.45); for (const s of [-1, 1]) for (let u = 0; u < D; u += 60) box(u, Math.min(D, u + 60), s * (r.w / 2 - 1.8), s * (r.w / 2 - 0.9));
  }
  // taxiways: the yellow line in the middle, and the stop line in front of the runway
  for (const T of [[[-1364, 4949], [-1369, 4700], [-1180, 4508], [-1127, 4434], [-1060, 4380], [-980, 4349], [-905, 4337], [-811, 4343], [-590, 4370], [-390, 4394], [-292, 4415], [-195, 4450], [-98, 4511], [-20, 4583], [42, 4646], [142, 4707], [300, 4757], [395, 4776], [470, 4784], [497, 4812], [510, 4884]], [[404, 4890], [414, 5000], [418, 5080], [436, 5160], [458, 5260], [472, 5352]], [[516, 4884], [528, 4960], [542, 5070], [556, 5180], [563, 5235], [552, 5278], [520, 5312], [478, 5345]], [[-1364, 4999], [-1362, 5080], [-1346, 5180], [-1320, 5260], [-1284, 5330], [-1262, 5384]]]) for (let i = 1; i < T.length; i++) { const [a, b] = [T[i - 1], T[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / d * 0.12, nz = (b[0] - a[0]) / d * 0.12; if (i === 2 && T.length > 15) continue; L.push([[[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]], YELLOW]); }
  return L;
}
export const GX = -430, GZ = 4950;
export function field(g) {
  const p = k => pts(GROUND[k]), A = '#6d6e6d', C = '#a3a098', add = (geo, m) => { const q = new THREE.Mesh(geo, m); q.receiveShadow = true; g.add(q); };
  add(sheet([[p('north'), A], [p('south'), '#737371'], [p('east2'), A], [p('east3'), A]], GX, GZ, 0.035), asphalt()); add(sheet([[p('north2'), C], [p('west'), C], [p('ne'), '#9d9a92'], [p('east1'), C], [p('apron'), '#a8a59c'], [pts(CANOPY), '#a19e95']], GX, GZ, 0.03), slabs()); add(sheet(markings(), GX, GZ, 0.05), paintMat());
}
// ── For walking: concrete is concrete ──
const HARD = [...Object.values(GROUND), CANOPY].map(a => { const p = pts(a), x = p.map(q => q[0]), z = p.map(q => q[1]); return { p, x0: Math.min(...x), x1: Math.max(...x), z0: Math.min(...z), z1: Math.max(...z) }; });
export const onHard = (x, z) => HARD.some(h => x > h.x0 && x < h.x1 && z > h.z0 && z < h.z1 && inside(h.p, x, z));
const done = new WeakSet(), RL = { house: 3, green: 5, path: 6, yard: 0 };
/** Once per tile: the map of what is what (half a million squares a minute is nothing: only the rows inside an outline are looked at). */
export function paint(stream, x, z) {
  const t = stream.tileAt(x, z); if (!t?.nav || done.has(t.nav)) return; done.add(t.nav); const X0 = t.cx - 250, Z0 = t.cz - 250;
  for (let q = 0; q < HARD.length; q++) { const h = HARD[q], roof = q === HARD.length - 1; for (let j = Math.max(0, Math.floor(h.z0 - Z0)); j < Math.min(500, h.z1 - Z0); j++) { const w = Z0 + j + 0.5, c = []; for (let i = 0, k = h.p.length - 1; i < h.p.length; k = i++) { const a = h.p[i], b = h.p[k]; if (a[1] > w !== b[1] > w) c.push((b[0] - a[0]) * (w - a[1]) / (b[1] - a[1]) + a[0]); } c.sort((a, b) => a - b); for (let i = 0; i + 1 < c.length; i += 2) for (let u = Math.max(0, Math.round(c[i] - X0)); u < Math.min(500, c[i + 1] - X0); u++) { const v = t.nav[j * 500 + u]; if (v === RL.green || v === RL.yard || roof && v === RL.house) t.nav[j * 500 + u] = RL.path; } } }
}
