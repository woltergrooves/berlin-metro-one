// Berlin Life — checkpoint/lib: small tools for both sights: fronts with real windows, ground that follows the hills, a sheet with boards on it, stone textures of our own.
import { M, THREE, picture } from '../kit.js';

export const PI = Math.PI, TAU = PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
export const rnd = (a, b = 0, c = 0) => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s); };
export const near = (x, z, p, r) => Math.hypot(x - p[0], z - p[1]) < r;
export const inside = (P, x, z) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > z !== P[j][1] > z && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) k = !k; return k; };
const area = P => P.reduce((s, a, i) => { const b = P[(i + 1) % P.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
/** The outline moved inwards by d metres. */
export function inset(P, d) { const n = P.length, s = area(P) > 0 ? 1 : -1, E = P.map((a, i) => { const b = P[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { p: [a[0] - t[1] * d * s, a[1] + t[0] * d * s], t }; }); return P.map((a, i) => { const e = E[(i + n - 1) % n], f = E[i], c = e.t[0] * f.t[1] - e.t[1] * f.t[0]; if (Math.abs(c) < 0.08) return f.p; const q = ((f.p[0] - e.p[0]) * f.t[1] - (f.p[1] - e.p[1]) * f.t[0]) / c; return [e.p[0] + e.t[0] * q, e.p[1] + e.t[1] * q]; }); }

/** A front from A to B (going east it looks south), its face on the line. floors: { h, n windows, w, wh, sill, bars [across, up], belt, col }; panes into G. */
export function front(S, G, A, B, y0, floors, { col, trim = '#eceae2', pane = '#2b373d', deep = 0.24 } = {}) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), yaw = Math.atan2(-(B[1] - A[1]) / L, (B[0] - A[0]) / L); S.at((A[0] + B[0]) / 2, 0, (A[1] + B[1]) / 2, yaw); G.at((A[0] + B[0]) / 2, 0, (A[1] + B[1]) / 2, yaw); let y = y0;
  for (const f of floors) {
    const c = f.col || col, z = -deep / 2; if (!f.n) S.box(c, L, f.h, deep, 0, y, z); else {
      const b = L / f.n, gap = b - f.w, s = f.sill || 0, top = f.h - s - f.wh; if (s > 0.01) S.box(c, L, s, deep, 0, y, z); if (top > 0.01) S.box(c, L, top, deep, 0, y + s + f.wh, z);
      for (let i = 0; i <= f.n; i++) { const e = i === 0 || i === f.n, w = e ? gap / 2 : gap; S.box(c, w, f.wh, deep, i === 0 ? -L / 2 + w / 2 : i === f.n ? L / 2 - w / 2 : -L / 2 + i * b, y + s, z); }
      G.box(f.pane || pane, L - 0.04, f.wh, 0.04, 0, y + s, -deep + 0.03); const [nx, ny] = f.bars || [1, 1], q = -deep + 0.08;
      for (let i = 0; i < f.n; i++) { const u = -L / 2 + (i + 0.5) * b; for (let k = 1; k < nx; k++) S.box(trim, 0.07, f.wh, 0.07, u - f.w / 2 + f.w * k / nx, y + s, q); for (let k = 1; k < ny; k++) S.box(trim, f.w, 0.07, 0.07, u, y + s + f.wh * k / ny, q); if (f.edge) { S.box(trim, f.w + 0.36, 0.13, 0.12, u, y + s - 0.13, 0.05); S.box(trim, f.w + 0.44, 0.2, 0.2, u, y + s + f.wh + 0.08, 0.07); } }
    }
    y += f.h; if (f.belt) S.box(f.beltCol || trim, L + 0.1, f.belt, 0.24, 0, y - f.belt, 0.08);
  }
  S.at(); G.at(); return y;
}
/** Flat pieces with their corners [x, y, z], seen from above or outside. */
export function sheet3(k, col, V) { const P = []; for (let i = 1; i + 1 < V.length; i++) P.push(...V[0], ...V[i], ...V[i + 1]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); return k.add(g, col); }

const clip = (P, ax, v, keep) => { const o = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], ia = (a[ax] - v) * keep >= 0, ib = (b[ax] - v) * keep >= 0; if (ia) o.push(a); if (ia !== ib) { const t = (v - a[ax]) / (b[ax] - a[ax]); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }); return o; };
/** Ground: the outline cut into squares, so that it follows the hills like the street does. (ox, oz) = where the mark stands, col gives a colour per square, uv in metres / scale. */
export function ground(P, y, ox, oz, col, { size = 7, scale = 3 } = {}) {
  const V = [], C = [], T = [], X = P.map(p => p[0]), Z = P.map(p => p[1]), c = new THREE.Color(); for (let x = Math.floor(Math.min(...X) / size) * size; x < Math.max(...X); x += size) { const S = clip(clip(P, 0, x, 1), 0, x + size, -1); if (S.length < 3) continue; for (let z = Math.floor(Math.min(...Z) / size) * size; z < Math.max(...Z); z += size) { const Q = clip(clip(S, 1, z, 1), 1, z + size, -1); if (Q.length < 3) continue; const up = area(Q) > 0; for (let i = 1; i + 1 < Q.length; i++) for (const p of up ? [Q[0], Q[i + 1], Q[i]] : [Q[0], Q[i], Q[i + 1]]) { V.push(p[0] - ox, y, p[1] - oz); T.push(p[0] / scale, p[1] / scale); c.set(typeof col === 'function' ? col(p[0], p[1]) : col); C.push(c.r, c.g, c.b); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(V.map((v, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); return g;
}
export const lay = (geo, mat, order = 2) => { const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; m.renderOrder = order; return m; };

// ── Stone of our own drawing, made once ──
const made = {}, own = (k, draw, o = {}) => (made[k] ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 512; draw(c.getContext('2d'), 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; const m = new THREE.MeshStandardMaterial({ name: 'District_cp_' + k, map: t, roughness: 0.95, vertexColors: true, ...o }); m.userData.outdoor = m.userData.shared = true; return m; })());
/** Broken grey stone, three metres to a side. */
export const rubble = () => own('rubble', (x, s) => { x.fillStyle = '#8f8a84'; x.fillRect(0, 0, s, s); for (let i = 0; i < 2600; i++) { const a = rnd(i, 1) * s, b = rnd(i, 2) * s, r = 4 + rnd(i, 3) * 7, v = 122 + rnd(i, 4) * 88 | 0; x.fillStyle = `rgb(${v},${v - 1 - rnd(i, 5) * 5 | 0},${v - 3 - rnd(i, 6) * 8 | 0})`; for (const [dx, dy] of [[0, 0], [s, 0], [-s, 0], [0, s], [0, -s]]) { if (dx && Math.abs(a - s / 2) < s / 2 - 14 || dy && Math.abs(b - s / 2) < s / 2 - 14) continue; x.beginPath(); for (let k = 0; k < 5; k++) { const q = k * TAU / 5 + rnd(i, 7), l = r * (0.7 + 0.5 * rnd(i, k, 8)); x.lineTo(a + dx + Math.cos(q) * l, b + dy + Math.sin(q) * l); } x.fill(); } } });
/** Old brick, 1.04 m to a side: four long, thirteen courses. */
export const brick = () => own('brick', (x, s) => { x.fillStyle = '#a49a8a'; x.fillRect(0, 0, s, s); const w = s / 4, h = s / 14; for (let j = 0; j < 14; j++) for (let i = -1; i < 5; i++) { const q = rnd((i + 4) % 4, j, 3), v = rnd((i + 4) % 4, j, 5); x.fillStyle = q < 0.12 ? '#8f7f70' : `rgb(${112 + v * 40 | 0},${76 + v * 26 | 0},${62 + v * 22 | 0})`; x.fillRect((i + (j % 2) / 2) * w + 3, j * h + 3, w - 5, h - 5); } });
/** The double row of setts in the asphalt: 1 m long, two stones wide. */
export const setts = () => own('setts', (x, s) => { x.fillStyle = '#3c3a37'; x.fillRect(0, 0, s, s); for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) { const v = 128 + rnd(i, j) * 66 | 0; x.fillStyle = `rgb(${v},${v - 3},${v - 9})`; x.beginPath(); x.roundRect(i * s / 9 + 5, j * s / 2 + 14, s / 9 - 10, s / 2 - 28, 12); x.fill(); } }, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
export { M };

/** Up to six boards on one sheet: add({ t, l }, w, h, x, y, z, yaw) → one mesh. Title and text in plain type, dark on light. */
export class Boards {
  constructor(o = {}) { this.L = []; this.o = { bg: '#e9e8e3', ink: '#1f2224', band: '#5d6265', ...o }; }
  add(b, w, h, x, y, z, yaw = 0) { this.L.push({ b, w, h, x, y, z, yaw }); return this; }
  mesh() {
    const { bg, ink, band } = this.o, c = document.createElement('canvas'), x = c.getContext('2d'), rows = Math.ceil(this.L.length / 2), P = [], N = [], T = []; c.width = 1024; c.height = rows > 2 ? 1024 : rows > 1 ? 682 : 341;
    this.L.forEach(({ b, w, h, x: X, y: Y, z: Z, yaw }, i) => {
      const cx = i % 2 * 512, cy = (i >> 1) * 341; x.save(); x.beginPath(); x.rect(cx, cy, 512, 341); x.clip(); x.fillStyle = bg; x.fillRect(cx, cy, 512, 341); x.fillStyle = band; x.fillRect(cx, cy, 512, 12); x.fillStyle = ink; if (!b.l) { x.font = '700 250px "Helvetica Neue", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(b.t, cx + 256, cy + 186); x.restore(); } x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.font = '700 32px "Helvetica Neue", Arial, sans-serif'; if (b.l) x.fillText(b.t, cx + 26, cy + 56, 460);
      let f = 23, L = []; if (b.l) do { x.font = `400 ${f}px "Helvetica Neue", Arial, sans-serif`; L = []; let s = ''; for (const q of b.l.split(' ')) { if (x.measureText(s + ' ' + q).width > 460) { L.push(s); s = q; } else s = s ? s + ' ' + q : q; } L.push(s); f -= 0.5; } while (L.length * (f + 0.5) * 1.3 > 256); if (b.l) { L.forEach((s, k) => x.fillText(s, cx + 26, cy + 92 + k * (f + 0.5) * 1.3)); x.restore(); }
      const co = Math.cos(yaw), si = Math.sin(yaw), u0 = (cx + 1) / 1024, u1 = (cx + 511) / 1024, v1 = 1 - (cy + 1) / c.height, v0 = 1 - (cy + 340) / c.height; for (const [a, d] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { P.push(X + a * w / 2 * co, Y + d * h / 2, Z - a * w / 2 * si); N.push(si, 0, co); T.push(a < 0 ? u0 : u1, d < 0 ? v0 : v1); }
    });
    const m = picture(c, 1, 1, { day: 0.06, night: 0.4 }), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); m.geometry.dispose(); m.geometry = g; m.receiveShadow = true; return m;
  }
}

/** Pictures of our own cut out of one sheet: L = [{ r: [x, y, w, h] in pixels, w, h, x, y, z, yaw, flat }] → one mesh. */
export function cut(c, L, o) {
  const P = [], N = [], T = []; for (const { r, w, h, x, y, z, yaw = 0, flat } of L) { const co = Math.cos(yaw), si = Math.sin(yaw), u0 = (r[0] + 1) / c.width, u1 = (r[0] + r[2] - 1) / c.width, v1 = 1 - (r[1] + 1) / c.height, v0 = 1 - (r[1] + r[3] - 1) / c.height; for (const [a, d] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { if (flat) { P.push(x + a * w / 2 * co - d * h / 2 * si, y, z - a * w / 2 * si - d * h / 2 * co); N.push(0, 1, 0); } else { P.push(x + a * w / 2 * co, y + d * h / 2, z - a * w / 2 * si); N.push(si, 0, co); } T.push(a < 0 ? u0 : u1, d < 0 ? v0 : v1); } }
  const m = picture(c, 1, 1, o), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); m.geometry.dispose(); m.geometry = g; m.receiveShadow = true; return m;
}
