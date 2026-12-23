// Berlin Life — Friedrichshain: the East Side Gallery along Mühlenstraße, on the exact line that OpenStreetMap has for what is left of the wall (about 930 m
// between Stralauer Platz and the bridge, with its real gaps). 3.6 m high, elements of 1.2 m, a round pipe on top. The pictures: murals.js.
// Pictures close to you have a canvas of their own (POOL of them), all others share one small picture of the whole gallery.
import { M, THREE } from '../kit.js';
import { F, Works } from './mats.js';
import { paint, muralOf } from './murals.js';

const LINES = [
  [[1755.5, 1270.6], [1767.1, 1280.6], [1781.3, 1293.3], [1794.6, 1305.1], [1801.9, 1311.7], [1810.5, 1321.1], [1819.2, 1332.4], [1825.6, 1340.8], [1836.5, 1355.6], [1851, 1374.9], [1865, 1393.4], [1883.2, 1418.6], [1900.2, 1440.9], [1911.3, 1455.6], [1921, 1469.1], [1931.2, 1483.1]],
  [[1935.5, 1488.3], [1950.7, 1508.1], [1963.9, 1524.7], [1974.6, 1537.7]],
  [[1978.6, 1542.3], [1988.4, 1553.1], [1998.4, 1563.4], [2018.5, 1583.9], [2033.3, 1597.7], [2048.6, 1610.4], [2064.1, 1622.8], [2078.3, 1633.6], [2093.8, 1644.9], [2110, 1656], [2133.6, 1671.7], [2154.5, 1685.5], [2174.8, 1698.5], [2203.8, 1717.6], [2218.7, 1727]],
  [[2252.6, 1747.7], [2280.6, 1764.9], [2309.1, 1782.4], [2334.7, 1798.2], [2361, 1814.2], [2402.3, 1839.2]],
  [[2420.5, 1850.5], [2434.3, 1858.7], [2446.5, 1866.1], [2462.6, 1875.2], [2479, 1884.3], [2489.8, 1890.5]],
  [[2502.2, 1896.9], [2510.7, 1901.3], [2520.3, 1905.6], [2527.6, 1909.5]],
];
export const GALLERY = { x: 2141, z: 1590 }; const X0 = GALLERY.x, Z0 = GALLERY.z, HH = 3.36, HALF = 0.27, STEP = 12.8, COLS = 4, POOL = 12;
/** Every line cut into pictures of about 12.8 m: { P: points along the street side, S: distances, L, x, z (middle), nx, nz }. */
export const PANELS = [];
for (const L of LINES) { const D = [0]; for (let i = 1; i < L.length; i++) D.push(D[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); const T = D.at(-1), n = Math.max(1, Math.round(T / STEP)), at = t => { let i = 1; while (i < L.length - 1 && D[i] < t) i++; const f = (t - D[i - 1]) / (D[i] - D[i - 1]); return [L[i - 1][0] + (L[i][0] - L[i - 1][0]) * f, L[i - 1][1] + (L[i][1] - L[i - 1][1]) * f]; }; for (let k = 0; k < n; k++) { const a = k * T / n, b = (k + 1) * T / n, S = [a, ...D.filter(q => q > a + 0.05 && q < b - 0.05), b], P = S.map(at), dx = P.at(-1)[0] - P[0][0], dz = P.at(-1)[1] - P[0][1], q = Math.hypot(dx, dz), m = at((a + b) / 2); PANELS.push({ i: PANELS.length, P, S: S.map(s => (s - a) / (b - a)), L: b - a, x: m[0], z: m[1], nx: dz / q, nz: -dx / q }); } }
const strip = (p, off, uv) => { const V = [], N = [], T = [], I = []; p.P.forEach(([a, b], k) => { const u = 1 - p.S[k]; for (const y of [0, HH]) { V.push(a + p.nx * off - X0, y, b + p.nz * off - Z0); N.push(p.nx, 0, p.nz); T.push(uv[0] + (uv[2] - uv[0]) * u, uv[1] + (uv[3] - uv[1]) * (y / HH)); } if (k) { const o = k * 2; I.push(o - 2, o + 1, o, o - 2, o - 1, o + 1); } }); return [V, N, T, I]; };
const geo = L => { const V = [], N = [], T = [], I = []; for (const [v, n, t, i] of L) { const o = V.length / 3; V.push(...v); N.push(...n); T.push(...t); for (const q of i) I.push(q + o); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); return g; };
function back() {   // the side of the river: white, and whoever came by with a can
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1024; c.height = 256; x.fillStyle = '#d9d7cf'; x.fillRect(0, 0, 1024, 256); let s = 77; const r = () => ((s = (s * 48271) % 2147483647) / 2147483647), W = ['KARLA', 'moin', 'NULL', 'EULE', 'Spree', 'JOTT', 'bleib', 'RABE 7', 'na?', 'OBEN', 'milch', 'LUV'], C = ['#1d1f24', '#c8322a', '#2458a8', '#2f8f57', '#7a3a9a', '#e08a1e', '#c22f77']; for (let i = 0; i < 46; i++) { x.save(); x.translate(r() * 1000, 50 + r() * 190); x.rotate((r() - 0.5) * 0.4); const z = 16 + r() * 54, t = W[Math.floor(r() * W.length)], q = C[Math.floor(r() * C.length)]; x.font = `${r() < 0.5 ? 'italic ' : ''}900 ${z}px "Arial Black",Impact,Arial`; if (z > 42) { x.lineWidth = z * 0.22; x.lineJoin = 'round'; x.strokeStyle = q; x.strokeText(t, 0, 0); x.fillStyle = '#f4f1e6'; } else x.fillStyle = q; x.fillText(t, 0, 0); x.restore(); } for (let a = 0; a < 1024; a += 96) { x.fillStyle = 'rgba(40,40,40,.28)'; x.fillRect(a, 0, 1.6, 256); } const g = x.createLinearGradient(0, 200, 0, 256); g.addColorStop(0, 'rgba(70,66,50,0)'); g.addColorStop(1, 'rgba(70,66,50,.55)'); x.fillStyle = g; x.fillRect(0, 200, 1024, 56); return c;
}
const pic = (c, o = {}) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 6; const m = new THREE.MeshStandardMaterial({ name: 'Fhain_Mural', map: t, roughness: 0.78, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0, ...o }); m.userData.outdoor = true; return m; };
function make(g) {
  const k = new Works(), st = new Works(); for (const p of PANELS) for (let i = 1; i < p.P.length; i++) { const [a, b] = p.P[i - 1], [c, e] = p.P[i], L = Math.hypot(c - a, e - b), ry = -Math.atan2(e - b, c - a), x = (a + c) / 2 - p.nx * 0.25 - X0, z = (b + e) / 2 - p.nz * 0.25 - Z0; k.box('#b9b5aa', L + 0.04, HH + 0.02, HALF * 2 - 0.04, x, 0, z, ry); k.add(new THREE.CylinderGeometry(0.2, 0.2, L + 0.04, 10, 1).rotateZ(Math.PI / 2), '#c4c0b5', x, HH + 0.05, z, ry); }
  // six elements that were moved aside for the park by the arena
  for (let i = 0; i < 28; i++) { const f = i / 27, x = 2157 + 33 * f - X0, z = 1699.3 + 21.3 * f - Z0; k.box('#bdb9ae', 1.16, 3.6, 0.2, x - 2.1, 0, z + 3.3, -0.573).box('#b2aea3', 1.16, 0.18, 1.5, x - 2.1, 0, z + 3.3, -0.573); }
  const L = PANELS.map(p => { const q = { ...p, nx: -p.nx, nz: -p.nz }; const s = strip(p, 0, [0, 0, 1, 1]); q.P = [...p.P].reverse(); q.S = [...p.S].reverse().map(t => 1 - t); void s; return strip(q, 0.5 + 0.03, [p.i % 3 * 0.31, 0, p.i % 3 * 0.31 + 1, 1]); }), b = pic(back()); b.map.wrapS = THREE.RepeatWrapping; const m = new THREE.Mesh(geo(L), b); g.add(k.mesh(F.concrete()), m); void st; void M;
}
export const mark = { n: 'East Side Gallery', ...GALLERY, yaw: 0, far: 1300, near: 2, make };
/** The painted side, alive while you are in the district. */
export class Gallery {
  constructor(root) {
    this.g = new THREE.Group(); this.g.position.set(X0, 0, Z0); this.g.name = 'Fhain_Gallery'; root.add(this.g); this.c = document.createElement('canvas'); this.c.width = 1024; this.c.height = 256; this.x = this.c.getContext('2d', { willReadFrequently: false }); this.rows = Math.ceil(PANELS.length / COLS); this.all = document.createElement('canvas'); this.all.width = 1024; this.all.height = 1024; const a = this.all.getContext('2d'); a.fillStyle = '#c9c5ba'; a.fillRect(0, 0, 1024, 1024); this.ax = a; this.mat = pic(this.all); this.done = 0; this.t = 0; this.night = -1;
    const w = 1 / COLS, h = 1 / this.rows; this.far = new THREE.Mesh(geo(PANELS.map(p => strip(p, 0.035, [p.i % COLS * w + 0.002, 1 - (Math.floor(p.i / COLS) + 1) * h + 0.002, (p.i % COLS + 1) * w - 0.002, 1 - Math.floor(p.i / COLS) * h - 0.002]))), this.mat); this.far.receiveShadow = true; this.g.add(this.far); this.pool = Array.from({ length: POOL }, () => null); this.max = matchMedia?.('(pointer:coarse)')?.matches ? 9 : POOL;
  }
  update(dt, x, z, night) {
    this.t -= dt; if (this.t > 0) return; this.t = 0.09; const near = PANELS.map(p => [Math.hypot(p.x - x, p.z - z), p]).sort((a, b) => a[0] - b[0]); if (near[0][0] > 700) { this.t = 1; return; }
    const lit = 0.02 + night * 0.16; if (Math.abs(lit - this.night) > 0.01) { this.night = lit; this.mat.emissiveIntensity = lit; for (const q of this.pool) if (q) q.m.material.emissiveIntensity = lit; }
    // near ones first, one picture at a time
    const want = near.slice(0, this.max).filter(q => q[0] < 75), have = new Set(this.pool.filter(Boolean).map(q => q.i)), miss = want.find(q => !have.has(q[1].i)); if (miss) { const p = miss[1], keep = new Set(want.map(q => q[1].i)); let k = this.pool.findIndex((q, i) => i < this.max && !q); if (k < 0) k = this.pool.findIndex(q => q && !keep.has(q.i)); if (k >= 0) { let q = this.pool[k]; if (!q) { const c = document.createElement('canvas'); c.width = 1024; c.height = 256; q = this.pool[k] = { c, x: c.getContext('2d'), m: new THREE.Mesh(new THREE.BufferGeometry(), pic(c, { emissiveIntensity: lit })) }; q.m.receiveShadow = true; this.g.add(q.m); } paint(q.x, p.i); q.i = p.i; q.m.geometry.dispose(); q.m.geometry = geo([strip(p, 0.06, [0, 0, 1, 1])]); q.m.material.map.needsUpdate = true; } return; }
    if (this.done < PANELS.length) { const i = near.map(q => q[1].i).find(j => !(this.seen ||= new Set()).has(j)); this.seen.add(i); paint(this.x, i); const w = 1024 / COLS, h = 1024 / this.rows; this.ax.drawImage(this.c, i % COLS * w, Math.floor(i / COLS) * h, w, h); if (++this.done % 9 === 0 || this.done === PANELS.length) this.mat.map.needsUpdate = true; }
  }
  /** The picture you stand in front of (street side). */
  at(x, z) { for (const p of PANELS) { const a = x - p.x, b = z - p.z, u = a * -p.nz + b * p.nx, v = a * p.nx + b * p.nz; if (Math.abs(u) < p.L / 2 && v > 0.3 && v < 4.5) return { i: p.i, m: muralOf(p.i) }; } return null; }
  drop() { this.g.removeFromParent(); this.g.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose?.(); }); }
}
/** Walls you bump into (the tile has the same line; this keeps your nose out of the paint). */
export const blocks = () => PANELS.flatMap(p => p.P.slice(1).map((q, i) => [p.P[i][0] + p.nx * 0.1, p.P[i][1] + p.nz * 0.1, q[0] + p.nx * 0.1, q[1] + p.nz * 0.1]));
