// Berlin Life — city_west/ged: the Kaiser-Wilhelm-Gedächtniskirche. The ruin of 1895 (Franz Schwechten) with its broken spire, and Egon Eiermann's new church,
// bell tower and chapel of 1961 with their honeycomb of blue glass. Plan and heights from the survey and OpenStreetMap (parts of the building).
// Local axes: x along the old church (−x = the west front, towards the new church), z to the south, origin = middle of the big tower.
import { Build, M, put, picture, THREE } from '../kit.js';

const PI = Math.PI, S = '#a08f78', D = '#85755f', L = '#b5a58c', K = '#4b443b', DARK = '#1d1a18', CU = '#5d6a5c';
const YAW = -0.18, C = Math.cos(YAW), N = Math.sin(YAW), O = [-4994.8, 1513.4];
/** City metres → local axes of this group. */
export const toLocal = (x, z) => { const a = x - O[0], b = z - O[1]; return [a * C - b * N, a * N + b * C]; };

// ── A row of round arches in a wall that looks to +z: n arches b wide, h high, opening ow × (s + ow / 2), little columns between them ──
function arcade(k, dark, col, n, b, h, ow, s, x, y, z, { d = 0.5, sill = 0, shaft = true, deep = 0.45 } = {}) {
  for (let i = 0; i < n; i++) { const u = x + (i - (n - 1) / 2) * b; k.arch(col, b, h - sill, ow, s - sill, d, u, y + sill, z); if (sill) k.box(col, b, sill, d, u, y, z + d / 2); k.box(L, ow + 0.3, 0.14, d + 0.25, u, y + sill - 0.14, z + d / 2);
    dark.box(DARK, ow, s + ow / 2 - sill, 0.1, u, y + sill, z + d - deep); if (shaft) for (const q of [-1, 1]) k.cyl(L, 0.13, 0.12, s - sill, u + q * (ow / 2 - 0.02), y + sill, z + d, 8).box(L, 0.34, 0.24, 0.3, u + q * (ow / 2 - 0.02), y + s - 0.12, z + d);
    const m = ow > 1.2 ? 9 : 0; if (!m) k.add(new THREE.TorusGeometry(ow / 2 + 0.16, 0.16, 4, 8, PI), D, u, y + s, z + d); for (let j = 0; j < m; j++) { const a = (j + 0.5) / m * PI; k.add(new THREE.BoxGeometry(0.42, (ow / 2 + 0.2) * PI / m * 0.94, 0.16).rotateZ(a), j % 2 ? L : D, u + Math.cos(a) * (ow / 2 + 0.2), y + s + Math.sin(a) * (ow / 2 + 0.2), z + d + 0.05); } }
}
/** Small round arches hanging under a cornice (Rundbogenfries), w long. */
function frieze(k, w, x, y, z, step = 1.05) { const n = Math.round(w / step), s = w / n; for (let i = 0; i < n; i++) k.arch(L, s, 0.62, s * 0.62, 0.12, 0.16, x + (i - (n - 1) / 2) * s, y, z); k.box(L, w + 0.5, 0.32, 0.62, x, y + 0.62, z + 0.1).box(D, w + 0.8, 0.16, 0.86, x, y + 0.94, z + 0.1); }
const ring = (k, col, r, t, x, y, z, n = 40) => k.add(new THREE.TorusGeometry(r, t, 8, n), col, x, y, z);

function ruin(g) {
  const k = new Build(), dk = new Build(), gl = new Build(), au = new Build(), at = (...a) => { dk.at(...a); gl.at(...a); au.at(...a); return k.at(...a); };
  // The body under the tower, 20 m high, with the closed scars of the nave to the east
  k.box(S, 17.2, 20, 15.3, -1.3, 0, 0).box(S, 9.6, 14.2, 27.4, -4.6, 0, 0); k.box(D, 18.2, 1.1, 16.3, -1.3, 0, 0).box(D, 10.6, 1.1, 28.4, -4.6, 0, 0);
  for (const s of [-1, 1]) { k.add(new THREE.CylinderGeometry(0.02, 7.0, 3.4, 4, 1).rotateY(PI / 4).scale(0.98, 1, 0.62), CU, -4.6, 15.9, s * 10.6); at(-4.6, 0, s * 13.7, s > 0 ? 0 : PI); arcade(k, dk, S, 3, 2.9, 7.2, 1.7, 5, 0, 1.3, 0, { sill: 0.9 }); arcade(k, dk, S, 5, 1.76, 4, 1, 2.7, 0, 8.9, 0, { d: 0.35, sill: 0.4, deep: 0.3 }); frieze(k, 9.4, 0, 12.9, 0.05); at(); }
  // The round stair and chapel at the north side
  k.cyl(S, 4.6, 4.5, 12, 0, 0, -13.4, 28).cyl(L, 4.8, 4.8, 0.4, 0, 11.4, -13.4, 28).add(new THREE.ConeGeometry(4.9, 2.6, 28), CU, 0, 13.2, -13.4); for (let i = 0; i < 7; i++) { const a = PI + (i - 3) * 0.42, r = 4.45; at(Math.sin(a) * r, 0, -13.4 + Math.cos(a) * r, a); arcade(k, dk, S, 1, 1.7, 4.4, 0.9, 3, 0, 5.2, 0, { d: 0.32, sill: 0.5, deep: 0.27 }); at(); }
  // West front: the portal with its steps back into the wall, the rose, the gable, the two turrets
  at(-9.9, 0, 0, -PI / 2).box(S, 13.6, 16.4, 0.8, 0, 0, -0.2); for (let i = 0; i < 4; i++) { const w = 7.4 - i * 0.95, s = 5.6; k.arch([L, D, L, D][i], w + 1.0, s + w / 2 + 0.55 - 0.04 * i, w, s, 0.42, 0, 0.35, 1.05 - i * 0.36); for (const q of [-1, 1]) k.cyl(L, 0.17, 0.16, s - 0.5, q * (w / 2 - 0.12), 0.75, 1.3 - i * 0.36, 10).box(L, 0.5, 0.42, 0.42, q * (w / 2 - 0.12), s + 0.22, 1.3 - i * 0.36).box(D, 0.5, 0.42, 0.42, q * (w / 2 - 0.12), 0.35, 1.3 - i * 0.36); }
  k.prism(L, [[-4.9, 0], [4.9, 0], [0, 3.3]], 0.6, 0, 9.85, 0.55).prism(D, [[-5.3, 0], [-5.3, 0.4], [0, 3.95], [5.3, 0.4], [5.3, 0], [0, 3.4]], 0.95, 0, 9.85, 0.5); au.add(new THREE.CylinderGeometry(1.0, 1.0, 0.1, 20).rotateX(PI / 2), '#b58a34', 0, 11.0, 1.18);
  gl.box('#2b3138', 3.9, 6.6, 0.1, 0, 0.4, 0.28); for (const x of [-1.3, 0, 1.3]) k.box(K, 0.1, 5.4, 0.16, x, 0.4, 0.36); k.box(K, 4.1, 0.14, 0.16, 0, 3.1, 0.36); k.stairs(D, 9.4, 3, 0, 0, 3.0, 0.12, 0.5);
  at(-10.05, 0, 0, -PI / 2); ring(k, L, 2.55, 0.32, 0, 16.7, 0.55); ring(k, D, 2.05, 0.18, 0, 16.7, 0.6); dk.add(new THREE.CircleGeometry(2.4, 32), DARK, 0, 16.7, 0.42); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; k.bar(L, [Math.cos(a) * 0.5, 16.7 + Math.sin(a) * 0.5, 0.55], [Math.cos(a) * 2.3, 16.7 + Math.sin(a) * 2.3, 0.55], 0.12); ring(k, L, 0.42, 0.06, Math.cos(a + 0.26) * 1.72, 16.7 + Math.sin(a + 0.26) * 1.72, 0.55, 12); } ring(k, L, 0.52, 0.12, 0, 16.7, 0.58, 20); frieze(k, 13.4, 0, 19.7, 0.2); at();
  for (const [z, top] of [[-10.3, 38], [10.3, 46]]) {
    k.box(S, 5.5, 20, 5.5, -7.7, 0, z).box(D, 6.3, 1.2, 6.3, -7.7, 0, z).box(L, 5.9, 0.5, 5.9, -7.7, 13.9, z).box(L, 6, 0.6, 6, -7.7, 19.7, z); k.cyl(S, 2.95, 2.85, 16.4, -7.7, 20.3, z, 8);
    for (const [x, q, y] of [[-10.45, z, -PI / 2], [-7.7, z + Math.sign(z) * 2.75, z > 0 ? 0 : PI]]) { at(x, 0, q, y); arcade(k, dk, S, 1, 3.2, 6.6, 1.5, 4.6, 0, 2.4, -0.1, { sill: 0.7, d: 0.4, deep: 0.33 }); arcade(k, dk, S, 2, 2.2, 5.2, 1.1, 3.7, 0, 14.4, -0.1, { sill: 0.5, d: 0.4, deep: 0.33 }); at(); }
    for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * PI * 2, r = 2.68; at(-7.7 + Math.sin(a) * r, 0, z + Math.cos(a) * r, a); arcade(k, dk, S, 1, 2.15, 5, 0.9, 3.6, 0, 21, 0, { d: 0.22, sill: 0.4, deep: 0.17 }); arcade(k, dk, S, 1, 2.15, 6.2, 1.15, 4.6, 0, 27.6, 0, { d: 0.26, sill: 0.4, deep: 0.2 }); frieze(k, 2.1, 0, 34.4, 0.1, 0.52); k.prism(L, [[-1.12, 0], [1.12, 0], [0, 1.5]], 0.3, 0, 35.6, 0); at(); }
    if (top > 40) k.add(new THREE.ConeGeometry(2.7, 9, 8).rotateY(PI / 8), D, -7.7, 41.2, z).cyl(L, 0.16, 0.05, 1.2, -7.7, 45.5, z, 6); else { k.cyl(D, 2.6, 1.7, 1.5, -7.7, 36.7, z, 8); for (let i = 0; i < 5; i++) k.box(S, 0.9, 0.5 + (i * 7 % 5) * 0.28, 0.5, -7.7 + Math.cos(i * 1.3) * 1.3, 38, z + Math.sin(i * 1.3) * 1.3, i); }
  }
  // The big tower: four sides, 20 … 56 m
  k.box(S, 14.4, 37, 14.4, 0, 19.6, 0); for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) k.box(S, 2.3, 33.4, 2.3, a * 6.55, 19.6, b * 6.55).box(L, 2.6, 0.4, 2.6, a * 6.55, 32, b * 6.55).add(new THREE.ConeGeometry(1.75, 3.6, 4).rotateY(PI / 4), D, a * 6.55, 54.7, b * 6.55);
  for (let s = 0; s < 4; s++) {
    const a = s * PI / 2; at(Math.sin(a) * 7.2, 0, Math.cos(a) * 7.2, a); arcade(k, dk, S, 5, 2.1, 5, 1.15, 3.4, 0, 21.1, 0, { sill: 0.5, d: 0.42, deep: 0.35 }); frieze(k, 10.7, 0, 26.6, 0.1); arcade(k, dk, S, 3, 3.5, 4.2, 1.5, 2.6, 0, 28.0, 0, { sill: 0.4, d: 0.42, deep: 0.35 });
    arcade(k, dk, S, 3, 3.5, 13.6, 2.35, 11.2, 0, 33.2, 0, { sill: 1.0, d: 0.62, deep: 0.55 }); for (let i = -1; i <= 1; i++) { k.cyl(L, 0.15, 0.14, 8.6, i * 3.5, 34.2, 0.4, 10); for (let j = 0; j < 9; j++) k.box(D, 2.3, 0.1, 0.4, i * 3.5, 34.9 + j * 0.95, 0.2); }   // the louvres of the bell chamber
    frieze(k, 10.7, 0, 47, 0.12); k.box(S, 10.8, 5.4, 0.5, 0, 48.1, 0.2).prism(S, [[-5.4, 0], [5.4, 0], [0, 6.2]], 0.6, 0, 53.3, -0.1).prism(L, [[-5.8, 0], [-5.8, 0.55], [0, 7.1], [5.8, 0.55], [5.8, 0], [0, 6.5]], 0.9, 0, 53.2, -0.1);
    dk.add(new THREE.CircleGeometry(2.05, 40), '#20242a', 0, 51, 0.52); ring(au, '#c19a42', 2.12, 0.1, 0, 51, 0.54); for (let i = 0; i < 12; i++) { const q = i / 12 * PI * 2; au.add(new THREE.BoxGeometry(0.12, i % 3 ? 0.36 : 0.56, 0.06).rotateZ(-q), '#c19a42', Math.sin(q) * 1.72, 51 + Math.cos(q) * 1.72, 0.56); } au.bar('#c19a42', [0, 51, 0.6], [0.92, 51.5, 0.6], 0.13, 0.05).bar('#c19a42', [0, 51, 0.62], [-0.35, 52.5, 0.62], 0.1, 0.05);
    arcade(k, dk, S, 2, 1.2, 2.2, 0.7, 1.2, 0, 54.6, 0.4, { d: 0.2, deep: 0.16, shaft: false }); at();
  }
  // The broken spire: an eight-sided shell, open at the top, every side torn at its own height
  const T = [71, 70.2, 66, 61.5, 60, 62.5, 65.4, 69.5], sp = (i, y) => { const a = (i + 0.5) / 8 * PI * 2 + PI, r = 6.6 - (y - 56.6) * 0.2; return [Math.sin(a) * r, y, Math.cos(a) * r]; };
  for (let i = 0; i < 8; i++) { const j = (i + 1) % 8, n = 6, p = []; let y0 = 56.6, h = (i === 0 ? T[0] : T[i]); for (let q = 0; q <= n; q++) { const f = q / n, e = T[i] + (T[j] - T[i]) * f + (q % 2 ? 1.05 : -0.75) * (q && q < n ? 1 : 0), A = sp(i, y0), B = sp(j, y0), E0 = sp(i, e), E1 = sp(j, e); p.push([[A[0] + (B[0] - A[0]) * f, y0, A[2] + (B[2] - A[2]) * f], [E0[0] + (E1[0] - E0[0]) * f, e, E0[2] + (E1[2] - E0[2]) * f]]); }
    const v = [], tri = (...a) => a.forEach(q => v.push(...q)), inn = q => [q[0] * 0.9, q[1], q[2] * 0.9]; for (let q = 0; q < n; q++) { const [a, b] = p[q], [c, d] = p[q + 1]; tri(a, c, b, c, d, b); tri(inn(a), inn(b), inn(c), inn(c), inn(b), inn(d)); tri(b, d, inn(b), d, inn(d), inn(b)); } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); G.computeVertexNormals(); k.add(G, i % 2 ? '#6f6656' : '#7b715f'); k.bar(L, sp(i, 56.6), sp(i, T[i] - 0.4), 0.34); void h; }
  for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) if (59.4 + r * 3 < Math.min(T[i], T[(i + 1) % 8]) - 0.8) k.bar(D, sp(i, 59.4 + r * 3), sp((i + 1) % 8, 59.4 + r * 3), 0.24);
  k.cyl(D, 6.9, 6.7, 0.5, 0, 56.3, 0, 8);
  // East side: the big arch that once opened into the nave, walled up, with torn stones at both edges
  at(7.35, 0, 0, PI / 2).arch(L, 11.4, 17.2, 8.6, 11, 0.7, 0, 0.4, 0.2); dk.box('#6d5f4e', 8.7, 15.4, 0.2, 0, 0.4, 0.3); k.box(D, 8.7, 0.5, 0.5, 0, 6.4, 0.3); for (let i = 0; i < 3; i++) gl.box('#39424c', 1.6, 4.4, 0.08, (i - 1) * 2.5, 1.2, 0.43); for (let i = 0; i < 22; i++) for (const s of [-1, 1]) k.box(i % 3 ? S : D, 0.6 + (i * 37 % 11) * 0.12, 0.82, 0.7 + (i * 53 % 7) * 0.24, s * (7.5 + (i * 29 % 5) * 0.12), 0.5 + i * 0.86, 0.3); at();
  // South side: the glass bay of the memorial hall (1987)
  at(0, 0, 0).cyl('#efe9dc', 4.7, 4.7, 0.42, -0.3, 4.15, 14.0, 28).cyl('#cfc8ba', 4.7, 4.8, 0.3, -0.3, 0, 14.0, 28); at(); for (let i = 0; i < 11; i++) { const a = (i - 5) / 11 * PI; gl.box('#3c4a52', 1.24, 3.8, 0.06, -0.3 + Math.sin(a) * 4.5, 0.3, 14 + Math.cos(a) * 4.5, a); k.box('#5a564e', 0.07, 3.85, 0.12, -0.3 + Math.sin(a + 0.143) * 4.56, 0.3, 14 + Math.cos(a + 0.143) * 4.56, a + 0.143); }
  g.add(k.mesh(M.lit()), dk.mesh(M.plain()), gl.mesh(M.glass()), au.mesh(M.gold()));
}

// ── Eiermann's honeycomb: square concrete cells, each with a small window of thick coloured glass ──
function cells() {
  const n = 8, u = 512 / n, day = document.createElement('canvas'), glow = document.createElement('canvas'); day.width = day.height = glow.width = glow.height = 512; const d = day.getContext('2d'), e = glow.getContext('2d'), P = ['#1d2740', '#162036', '#22304e', '#131b2e', '#1a2742', '#202a44'], G = ['#1f4fff', '#2f6bff', '#1a3fd6', '#4a92ff', '#1231b0', '#2658ee'], Q = ['#d8362f', '#2fb06a', '#f0b23a', '#9fc6ff']; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  d.fillStyle = '#8f9397'; d.fillRect(0, 0, 512, 512); e.fillStyle = '#0a1238'; e.fillRect(0, 0, 512, 512);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = i * u, y = j * u; d.fillStyle = '#a9adb0'; d.fillRect(x + 2, y + u - 9, u - 4, 7); d.fillStyle = '#5f6469'; d.fillRect(x + 6, y + 5, u - 12, 7); d.fillStyle = '#6f757a'; d.fillRect(x + 5, y + 8, 6, u - 18); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const q = r() < 0.05 ? Q[(r() * 4) | 0] : null, o = (r() * 6) | 0, c = q || G[o], w = (u - 22) / 3; d.fillStyle = P[o]; d.fillRect(x + 11 + a * w, y + 12 + b * w, w - 0.8, w - 0.8); e.fillStyle = c; e.fillRect(x + 11 + a * w, y + 12 + b * w, w - 0.8, w - 0.8); } }
  return [day, glow];
}
/** Walls of honeycomb: L = [[w, h, x, y, z, yaw], …] in one mesh; `cell` = size of one cell in metres. */
export function honeycomb(L, cell = 0.5, night = 2.6) {
  const [a, b] = cells(), p = picture(a, 1, 1, { day: 0.02, night, rough: 0.7 }), t = new THREE.CanvasTexture(b), m = p.material; t.colorSpace = THREE.SRGBColorSpace; for (const q of [t, m.map]) { q.wrapS = q.wrapT = THREE.RepeatWrapping; q.anisotropy = 8; } m.emissiveMap = t; m.addEventListener('dispose', () => t.dispose());
  const pos = [], nor = [], uv = [], ix = []; L.forEach(([w, h, x, y, z, ry], i) => { const c = Math.cos(ry), s = Math.sin(ry); for (const [u, v] of [[-0.5, 0], [0.5, 0], [0.5, 1], [-0.5, 1]]) { pos.push(x + u * w * c, y + v * h, z - u * w * s); nor.push(s, 0, c); uv.push((u + 0.5) * w / cell / 8, v * h / cell / 8); } ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
  p.geometry.dispose(); const g = p.geometry = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); p.castShadow = p.receiveShadow = true; return p;
}

function modern(g) {
  const W = [], f = new Build(), c = new Build(), au = new Build(), gl = new Build(), F = '#2e3135', B = '#9a9d9f';
  // The church: eight sides, 35 m across, 20.5 m high; steel frames carry the panels
  { const [cx, cz] = toLocal(-5034.6, 1498.6), R = 17.4, side = 2 * R * Math.tan(PI / 8); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2, sx = cx + Math.sin(a) * R, sz = cz + Math.cos(a) * R; W.push([side - 0.5, 19.0, sx, 1.0, sz, a]); f.at(sx, 0, sz, a).box(F, side, 1.0, 0.5, 0, 0, -0.1).box(F, side + 0.2, 0.7, 0.5, 0, 19.9, -0.05); for (let j = 0; j <= 8; j++) f.box(F, j % 8 ? 0.12 : 0.4, 19, j % 8 ? 0.22 : 0.5, (j / 8 - 0.5) * (side - 0.4), 1, 0.04); for (let j = 1; j < 6; j++) f.box(F, side - 0.4, 0.12, 0.22, 0, 1 + j * 3.16, 0.04);
      if (i === 0 || i === 2) { f.box(F, 5.4, 3.7, 1.6, 0, 0, 0.5).box(B, 6.4, 0.3, 3, 0, 3.7, 1.1); gl.box('#222a33', 4.6, 3, 0.1, 0, 0.12, 1.32); for (let q = 0; q < 5; q++) f.box('#7e8284', 0.09, 3, 0.1, -2.3 + q * 1.15, 0.12, 1.38); } f.at(); }
    f.add(new THREE.CylinderGeometry(R / Math.cos(PI / 8) - 0.3, R / Math.cos(PI / 8) - 0.3, 0.5, 8).rotateY(PI / 8), '#565a5d', cx, 20.2, cz); const [ax, az] = toLocal(-5054, 1492.3); c.box(F, 5.3, 3, 1.7, ax, 0, az); }
  // The bell tower: six sides, 53.5 m
  { const [cx, cz] = toLocal(-4972.6, 1520.7), R = 5.25, side = 2 * R * Math.tan(PI / 6); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + PI / 6, sx = cx + Math.sin(a) * R, sz = cz + Math.cos(a) * R; W.push([side - 0.3, 47.6, sx, 4.4, sz, a]); f.at(sx, 0, sz, a).box(F, side, 0.5, 0.4, 0, 3.9, -0.05).box(F, side + 0.1, 0.6, 0.4, 0, 52, -0.05); gl.at(sx, 0, sz, a).box('#28323a', side - 0.5, 3.4, 0.08, 0, 0.4, -0.3); gl.at(); for (let j = 0; j <= 4; j++) f.box(F, j % 4 ? 0.1 : 0.34, j % 4 ? 47.6 : 52.4, j % 4 ? 0.18 : 0.42, (j / 4 - 0.5) * (side - 0.15), j % 4 ? 4.4 : 0, 0.02); for (let j = 1; j < 15; j++) f.box(F, side - 0.3, 0.1, 0.18, 0, 4.4 + j * 3.17, 0.03); f.at(); } f.add(new THREE.CylinderGeometry(5.7, 5.7, 0.4, 6), '#565a5d', cx, 52.6, cz).box(F, 11, 0.4, 11, cx, 0, cz);
    au.cyl('#c9a24b', 0.12, 0.1, 5.2, cx, 52.8, cz, 8).ball('#c9a24b', 0.62, cx, 54.4, cz, 18).box('#c9a24b', 0.16, 2.6, 0.16, cx, 56.8, cz).box('#c9a24b', 1.5, 0.16, 0.16, cx, 58.1, cz); }
  // The chapel behind its own wall
  { const [cx, cz] = toLocal(-4956.1, 1504.5), w = 11.3, d = 17; f.box(F, w + 0.3, 0.6, d + 0.3, cx, 0, cz).box(F, w + 0.5, 0.5, d + 0.5, cx, 5.2, cz); c.box('#4a4d50', w - 0.4, 5, d - 0.4, cx, 0.2, cz); for (const [q, x, z, a] of [[w, 0, d / 2, 0], [w, 0, -d / 2, PI], [d, w / 2, 0, PI / 2], [d, -w / 2, 0, -PI / 2]]) { W.push([q - 0.2, 4.6, cx + x, 0.6, cz + z, a]); f.at(cx + x, 0, cz + z, a); for (let j = 0, n = Math.round(q / 1.7); j <= n; j++) f.box(F, 0.1, 4.6, 0.2, (j / n - 0.5) * (q - 0.1), 0.6, 0.03); f.at(); } }
  // Two flat roofs on thin legs from house to house
  for (const [x, z, w, d, y, ry] of [[-5013, 1503, 6.6, 9, 4.3, PI / 2], [-4971.3, 1502.1, 3, 14, 2.6, PI / 2]]) { const [a, b] = toLocal(x, z); c.at(a, 0, b, ry).box('#b9bcbd', w, 0.28, d, 0, y, 0).box(F, w + 0.1, 0.12, d + 0.1, 0, y + 0.28, 0); for (const p of [-1, 1]) for (const q of [-1, 1]) c.cyl(F, 0.08, 0.08, y, p * (w / 2 - 0.3), 0, q * (d / 2 - 0.4), 8); c.at(); }
  g.add(honeycomb(W), f.mesh(M.metal()), c.mesh(M.stone()), gl.mesh(M.glass()), au.mesh(M.gold()));
}
export const GED = { n: 'Kaiser-Wilhelm-Gedächtniskirche', x: O[0], z: O[1], yaw: YAW, far: 2200, near: 60, make(g) { ruin(g); modern(g); } };
export const GED_SKIP = [[-4996, 1513.4, 12.6, 0], [-5034.6, 1498.6, 11.8, 0], [-4972.6, 1520.7, 5, 0], [-4956, 1504.5, 6.6, 0], [-4972.7, 1501.9, 4, 0], [-4965.9, 1503.2, 2, 0], [-5013, 1503, 3.8, 0]];
void put;
