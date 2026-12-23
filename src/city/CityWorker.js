// Berlin Life — CityWorker (Dec 2026): turns one city tile (public/assets/city/t2/<i>_<j>.bct, tools/city/build_tiles.py) into
// ready-made vertex buffers, away from the main thread so that walking stays smooth.
//   in  { id, url, detail }      out { id, meta, chunks: [4 × { walls, street, detail }], nav, ao, objects … }
// Coordinates: x east, z south, y up, metres, relative to the middle of the tile. Façade UV: u in bays (3 m), v in storeys.
import earcut from '../vendor/earcut.js';
import { buildArrays } from './CityTextures.js';
import { SKINS, front } from './MitteHouses.js';
import { Cuts, DEEP } from './CityCuts.js';
import { places, SURF } from './PlaceMesh.js';
import { cutTile } from './CutMesh.js';
import { edges, lanes, field, kerbs, raised } from './RoadLook.js';
import { hatch, inZone, mend, split } from './RoadMend.js';
import { buildHouses, GONE, SOLID, LOOK, PLAZA, FOUNTAIN, SITE, NOFENCE, OPEN } from './CityHouses.js';

const BAY = 3, LEVEL = 3.4;
async function gunzip(buf) {
  const u = new Uint8Array(buf); if (u[0] !== 0x1f || u[1] !== 0x8b) return buf;   // some hosts unpack it for us
  return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
class Tile {
  constructor(buf) { const dv = new DataView(buf), n = dv.getUint32(0, true); this.m = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))); this.b = new Uint8Array(buf, 4 + n); if (this.m.v === 2) { const a = this.get('nav'); for (let i = 500; i < a.length; i++) a[i] ^= a[i - 500]; } }   // v2: each ground row is stored as the difference with the row above
  get(k) {
    const s = this.m.s[k]; if (!s) return new Uint8Array(0); const [t, n, o, l] = s, b = this.b.subarray(o, o + l);
    if (t === 'u1') return b; const h = l >> 1;
    if (t === 'u2') { const a = new Uint16Array(h); for (let i = 0; i < h; i++) a[i] = b[i] | b[h + i] << 8; return a; }
    const w = +t[1], a = new Float32Array(n * w); for (let c = 0; c < w; c++) { let v = 0; for (let i = 0, j = c * n; i < n; i++, j++) { v = (v + (b[j] | b[h + j] << 8)) << 16 >> 16; a[i * w + c] = v / 40; } } return a;
  }
}
// ── Growing vertex buffers ──
// building vertex: pos i16×4 (2.5 cm) · normal i8×4 · uv i16×2 (1/256) · kind u8×4 (layer, seed, flags, height shade) · tint u8×4
class Buf {
  constructor(n = 4096) { this.dy = 0; this.n = 0; this.cap = n; this.p = new Int16Array(n * 4); this.q = new Int8Array(n * 4); this.u = new Int16Array(n * 2); this.k = new Uint8Array(n * 4); this.t = new Uint8Array(n * 4); this.i = []; }
  grow() { const g = (A, w) => { const a = new A.constructor(this.cap * 2 * w); a.set(A); return a; }; this.p = g(this.p, 4); this.q = g(this.q, 4); this.u = g(this.u, 2); this.k = g(this.k, 4); this.t = g(this.t, 4); this.cap *= 2; }
  v(x, y, z, nx, ny, nz, u, w, a, b, c, d, r, g, bl) {
    if (this.n >= this.cap) this.grow(); const i = this.n++, j = i * 4; this.p[j] = Math.round(x * 40); this.p[j + 1] = Math.round((y + this.dy) * 40); this.p[j + 2] = Math.round(z * 40); this.q[j] = nx * 127; this.q[j + 1] = ny * 127; this.q[j + 2] = nz * 127;
    this.u[i * 2] = Math.max(-32768, Math.min(32767, u * 256)); this.u[i * 2 + 1] = Math.max(-32768, Math.min(32767, w * 256)); this.k[j] = a; this.k[j + 1] = b; this.k[j + 2] = c; this.k[j + 3] = d; this.t[j] = r; this.t[j + 1] = g; this.t[j + 2] = bl; this.t[j + 3] = 255; return i;
  }
  done(out) { if (!this.n) return null; const n = this.n, r = { n, p: this.p.slice(0, n * 4), q: this.q.slice(0, n * 4), u: this.u.slice(0, n * 2), k: this.k.slice(0, n * 4), t: this.t.slice(0, n * 4), i: n > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i) }; let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { const v = r.p[i * 4 + c]; if (v < lo[c]) lo[c] = v; if (v > hi[c]) hi[c] = v; } r.box = [...lo, ...hi].map(v => v / 40); out.push(r.p.buffer, r.q.buffer, r.u.buffer, r.k.buffer, r.t.buffer, r.i.buffer); return r; }
}
// street vertex: pos f32×3 · kind f32 (layer) · uv f32×2
class Flat {
  constructor() { this.p = []; this.k = []; this.i = []; }
  poly(rings, y, kind, zones = null, sort = null) {
    const v = [], h = []; let n = 0; rings.forEach((r, c) => { if (c) h.push(n); for (let i = 0; i < r.length; i++) v.push(r[i]); n += r.length / 2; }); const t = n === 3 ? [0, 1, 2] : earcut(v, h, 2);
    if (zones?.length) { for (let i = 0; i < t.length; i += 3) for (const P of split([v[t[i] * 2], v[t[i] * 2 + 1], v[t[i + 1] * 2], v[t[i + 1] * 2 + 1], v[t[i + 2] * 2], v[t[i + 2] * 2 + 1]], zones)) { let k = kind; if (sort) { let x = 0, z = 0; for (let q = 0; q < P.length; q += 2) { x += P[q] * 2 / P.length; z += P[q + 1] * 2 / P.length; } k = sort(x, z) ?? kind; } this.fan(P, y, k); } return; }
    const o = this.k.length;
    for (let i = 0; i < n; i++) { this.p.push(v[i * 2], y, v[i * 2 + 1]); this.k.push(kind); }
    for (let i = 0; i < t.length; i += 3) { const a = t[i], b = t[i + 1], c = t[i + 2]; const s = (v[b * 2] - v[a * 2]) * (v[c * 2 + 1] - v[a * 2 + 1]) - (v[b * 2 + 1] - v[a * 2 + 1]) * (v[c * 2] - v[a * 2]); if (s < 0) this.i.push(o + a, o + b, o + c); else this.i.push(o + a, o + c, o + b); }
  }
  /** A convex piece. */
  fan(P, y, kind) { const o = this.k.length, n = P.length / 2; let A = 0; for (let i = 0, j = n - 1; i < n; j = i++) A += P[j * 2] * P[i * 2 + 1] - P[i * 2] * P[j * 2 + 1]; if (Math.abs(A) < 0.002) return; for (let i = 0; i < n; i++) { this.p.push(P[i * 2], y, P[i * 2 + 1]); this.k.push(kind); } for (let i = 2; i < n; i++) if (A < 0) this.i.push(o, o + i - 1, o + i); else this.i.push(o, o + i, o + i - 1); }
  quad(a, b, c, d, kind) { const o = this.k.length; for (const q of [a, b, c, d]) { this.p.push(...q); this.k.push(kind); } this.i.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  /** Strip along a line: from offset o0 to o1 to the right. */
  strip(l, o0, o1, y0, y1, kind) {
    const n = l.length / 2; if (n < 2) return; const o = this.k.length;
    for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1); let dx = l[b * 2] - l[a * 2], dz = l[b * 2 + 1] - l[a * 2 + 1]; const L = Math.hypot(dx, dz) || 1; let nx = -dz / L, nz = dx / L, m = 1;
      if (i > 0 && i < n - 1) { const ex = l[i * 2] - l[a * 2], ez = l[i * 2 + 1] - l[a * 2 + 1], E = Math.hypot(ex, ez) || 1, c = nx * -ez / E + nz * ex / E; m = Math.min(1.6, 1 / Math.max(0.5, c)); }
      this.p.push(l[i * 2] + nx * o0 * m, y0, l[i * 2 + 1] + nz * o0 * m, l[i * 2] + nx * o1 * m, y1, l[i * 2 + 1] + nz * o1 * m); this.k.push(kind, kind); if (i) this.i.push(o + i * 2 - 2, o + i * 2 - 1, o + i * 2, o + i * 2 - 1, o + i * 2 + 1, o + i * 2);
    }
  }
  /** Painted line, with dashes (on, off) in metres. */
  paint(l, w, on, off, kind) {
    if (!off) return this.strip(l, -w / 2, w / 2, 0, 0, kind); let s = 0, cur = [l[0], l[1]], draw = true, left = on;
    for (let i = 1; i < l.length / 2; i++) { let ax = l[i * 2 - 2], az = l[i * 2 - 1]; const bx = l[i * 2], bz = l[i * 2 + 1]; let L = Math.hypot(bx - ax, bz - az); if (L < 1e-3) continue; const ux = (bx - ax) / L, uz = (bz - az) / L;
      while (L > left) { ax += ux * left; az += uz * left; L -= left; if (draw) { cur.push(ax, az); this.strip(cur, -w / 2, w / 2, 0, 0, kind); cur = []; } else cur = [ax, az]; draw = !draw; left = draw ? on : off; if (++s > 4000) return; }
      left -= L; if (draw) cur.push(bx, bz); }
    if (draw && cur.length >= 4) this.strip(cur, -w / 2, w / 2, 0, 0, kind);
  }
  /** The ground follows the hills (CityHeights.js), so no side may be longer than 24 m. Always the longest side first, in the middle: neighbours split alike. */
  cut(max = 24) {
    const P = this.p, K = this.k, out = [], mid = new Map(), M2 = max * max, d = (a, b) => (P[a * 3] - P[b * 3]) ** 2 + (P[a * 3 + 2] - P[b * 3 + 2]) ** 2, half = (a, b) => { const k = a < b ? a * 1e7 + b : b * 1e7 + a; let m = mid.get(k); if (m === undefined) { m = K.length; for (let c = 0; c < 3; c++) P.push((P[a * 3 + c] + P[b * 3 + c]) / 2); K.push(K[a]); mid.set(k, m); } return m; };
    const st = this.i; while (st.length) { const c = st.pop(), b = st.pop(), a = st.pop(), x = d(a, b), y = d(b, c), z = d(c, a); if (x <= M2 && y <= M2 && z <= M2) out.push(a, b, c); else if (x >= y && x >= z) { const m = half(a, b); st.push(a, m, c, m, b, c); } else if (y >= z) { const m = half(b, c); st.push(a, b, m, a, m, c); } else { const m = half(c, a); st.push(a, b, m, m, b, c); } }
    // popping turned the order round, and the order is what lies on top
    const r = new Array(out.length); for (let i = 0; i < out.length; i += 3) { const j = out.length - 3 - i; r[j] = out[i]; r[j + 1] = out[i + 1]; r[j + 2] = out[i + 2]; } this.i = r;
  }
  done(out) { if (!this.k.length) return null; this.cut(); const r = { n: this.k.length, p: new Float32Array(this.p), k: new Uint8Array(this.k), i: this.k.length > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i) }; out.push(r.p.buffer, r.k.buffer, r.i.buffer); return r; }
}
const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
// Plaster colours per façade class (sRGB). Every house takes one by its own number.
const PAL = [
  ['#d9c8a6', '#cdb48e', '#e3dacb', '#c9a384', '#bdb5a8', '#d6bd92', '#b0aaa0', '#d2c8b6', '#c4ae8a', '#c79f86', '#dcd3c0', '#b8a58c', '#a8b0a4', '#d8b79a', '#cfc6a8', '#e6ddc8'],
  ['#d6cbb0', '#c8b48e', '#d9d4c8', '#cda98a', '#c3bfae', '#dccba0', '#b9b7aa'], ['#d4d0c4', '#c9c3b0', '#dedbd0', '#c4c8c4', '#d6c7a4', '#cbb9a2'], ['#c6c4bc', '#d6d2c6', '#b9bbb8', '#d2c4a8', '#c8b8a8'],
  ['#eceae4', '#dcd8cc', '#c9c4ba', '#e4ddcc', '#b7b3ac', '#d8c4a4'], ['#c9cac8', '#b6bbbe', '#d8d6d0', '#a9aca8', '#c8bca8'], ['#c8b8a8', '#b8a898', '#d2c8bc', '#a89c92'], ['#e4dcc8', '#dcccaa', '#ece8dc', '#d8c0a0', '#c8ccc0', '#e0d0b0'],
  ['#e8d8cc', '#d8c8bc', '#f0e4d8'], ['#c8c4ba', '#b4b0a8', '#d4cec0', '#a8a49a'], ['#ecdcd0', '#dcccc0'], ['#e8dec8', '#dccfb4', '#d0c8b4'], [], [], [], [],
].map(l => l.map(h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]));

const inside = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > z !== p[j][1] > z && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const boxed = P => P.map(p => ({ p, b: [Math.min(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1]))] })), GO = boxed(GONE), SO = boxed(SOLID), PL = boxed(PLAZA), NF = boxed(NOFENCE), OP = boxed(OPEN), hits = (L, x, z) => L.some(({ p, b }) => x > b[0] && x < b[2] && z > b[1] && z < b[3] && inside(p, x, z));
/** Houses of CityHouses: which survey blocks go, what gets another look, what the ground is. */
function modelled(X0, Z0, wn, wb, wv, away, nav, st2, tone, segs) {
  const near = q => q.b[0] < X0 + 330 && q.b[2] > X0 - 330 && q.b[1] < Z0 + 330 && q.b[3] > Z0 - 330; if (!GO.some(near) && !LOOK.some(l => Math.hypot(l[0] - X0, l[1] - Z0) < 420)) return false;
  const n = away.length, sx = new Float64Array(n), sz = new Float64Array(n), sn = new Uint32Array(n); for (let c = 0, o = 0; c < wn.length; c++) { for (let i = 0; i <= wn[c]; i++, o++) { sx[wb[c]] += wv[o * 2]; sz[wb[c]] += wv[o * 2 + 1]; sn[wb[c]]++; } }
  for (let b = 0; b < n; b++) { if (!sn[b]) continue; const x = sx[b] / sn[b] + X0, z = sz[b] / sn[b] + Z0; if (hits(GO, x, z)) { away[b] = 1; continue; } const l = LOOK.find(q => q[3] >= 0 && Math.hypot(q[0] - x, q[1] - z) < q[2]); if (l) { st2[b] = l[3]; tone[b] = l[4]; } }
  const each = (L, f) => { for (const q of L) if (near(q)) for (let i = Math.max(0, Math.floor(q.b[1] - Z0 + 250)); i < Math.min(500, q.b[3] - Z0 + 250); i++) for (let j = Math.max(0, Math.floor(q.b[0] - X0 + 250)); j < Math.min(500, q.b[2] - X0 + 250); j++) if (inside(q.p, j + 0.5 + X0 - 250, i + 0.5 + Z0 - 250)) f(i * 500 + j); };
  each(OP, k => { nav[k] = 2; }); each(PL, k => { if (nav[k] !== 1) nav[k] = 2; }); each(SO, k => { nav[k] = 3; });
  for (const q of SO) if (near(q)) q.p.forEach((a, i) => { const b = q.p[(i + 1) % q.p.length]; segs.push(a[0] - X0, a[1] - Z0, b[0] - X0, b[1] - Z0); }); for (const [l, d] of SKINS) if (l.some(p => Math.abs(p[0] - X0) < 262 && Math.abs(p[1] - Z0) < 262)) { const q = front(l, d + 0.15); for (let i = 0; i + 1 < q.length; i++) segs.push(q[i][0] - X0, q[i][1] - Z0, q[i + 1][0] - X0, q[i + 1][1] - Z0); } for (let i = 0; i < SITE.length - 1; i++) segs.push(SITE[i][0] - X0, SITE[i][1] - Z0, SITE[i + 1][0] - X0, SITE[i + 1][1] - Z0); const [fx, fz, fr] = FOUNTAIN; if (Math.abs(fx - X0) < 270 && Math.abs(fz - Z0) < 270) for (let i = 0; i < 20; i++) { const p = k => [fx - X0 + Math.cos(k / 10 * Math.PI) * (fr - 2.4), fz - Z0 + Math.sin(k / 10 * Math.PI) * (fr - 2.4)]; segs.push(...p(i), ...p(i + 1)); }
  return true;
}
/** The parts of a track that lie at street level. */
function above(l, cut) {
  const out = []; let cur = []; const add = (x, z) => { if (cut.depth(x, z) < DEEP) { if (cur.length > 2) out.push(cur); cur = []; } else cur.push(x, z); }; add(l[0], l[1]);
  for (let i = 2; i < l.length; i += 2) { const n = Math.max(1, Math.ceil(Math.hypot(l[i] - l[i - 2], l[i + 1] - l[i - 1]) / 6)); for (let k = 1; k <= n; k++) add(l[i - 2] + (l[i] - l[i - 2]) * k / n, l[i - 1] + (l[i + 1] - l[i - 1]) * k / n); } if (cur.length > 2) out.push(cur); return out;
}
/** Crowns beside a station hall are cut back, as the railway does: none of them reaches the platform or the train. at3 = the space of the halls. */
function pruned(t, at3) { if (!at3) return t; for (let i = 0; i < t.g.length; i++) { const x = t.v[i * 2], z = t.v[i * 2 + 1], r = t.c[i] / 10 * 0.75; for (let m = 0.8; m < r + 0.8; m += 0.4) if (at3(x, z, m) !== null) { t.c[i] = Math.max(16, (m - 0.8) / 0.075); break; } } return t; }
/** The surveyed trees plus the bushes and fruit trees of PlaceMesh. */
function grown(t, G) { const n = t.g.length, m = G.length / 5; if (!m) return t; const v = new Float32Array((n + m) * 2), r = { v, h: new Float32Array(n + m), c: new Float32Array(n + m), g: new Uint8Array(n + m) }; v.set(t.v); r.h.set(t.h); r.c.set(t.c); r.g.set(t.g); for (let i = 0; i < m; i++) { v[(n + i) * 2] = G[i * 5]; v[(n + i) * 2 + 1] = G[i * 5 + 1]; r.h[n + i] = G[i * 5 + 2] * 5; r.c[n + i] = G[i * 5 + 3] * 10; r.g[n + i] = G[i * 5 + 4]; } return r; }
function build(T, detail, skip = [], D = null, halls = null) {
  const out = [], W = [0, 1, 2, 3].map(() => new Buf()), DT = [0, 1, 2, 3].map(() => new Buf(1024)), FE = [0, 1, 2, 3].map(() => new Buf(512)), FD = [0, 1, 2, 3].map(() => new Buf(256)), S = [0, 1, 2, 3].map(() => new Flat()), at = (x, z) => (x > 0 ? 1 : 0) + (z > 0 ? 2 : 0);
  const bs0 = T.get('bs'), st2 = new Uint8Array(bs0.length), bs = bs0, bt = T.get('bt'), br = T.get('br'), bh = Uint16Array.from(T.get('bh')), wn = T.get('wn'), wb = T.get('wb'), wy = Uint16Array.from(T.get('wy')), wv = T.get('wv'), wf = T.get('wf'), nc = wn.length, pn = T.get('pn'), pf = T.get('pf'), pb = T.get('pb'), pv = T.get('pv');
  // Sheds and summer houses under trees: the survey gave them the height of the tree (tools/city/build_low.py: block, real height in dm)
  if (D?.l) { const low = new Map(); for (let i = 0; i < D.l.length; i += 2) { const b = D.l[i]; if (bh[b] > D.l[i + 1] * 2) { low.set(b, D.l[i + 1] * 2 / bh[b]); bh[b] = D.l[i + 1] * 2; } } for (let c = 0; c < nc; c++) { const f = low.get(wb[c]); if (f) { wy[c] *= f; wy[nc + c] *= f; } } for (let k = 0, o = 0; k < pn.length; o += pn[k++]) { const f = low.get(pb[k]); if (f) for (let i = 0; i < pn[k]; i++) pv[(o + i) * 3 + 2] *= f; } }
  for (let b = 0; b < bs.length; b++) if (bs[b] < 3 && bh[b] > 27 * 20) st2[b] = 3; else if (bs[b] === 7 && bh[b] > 12.5 * 20) st2[b] = 2; else if (bs[b] === 5 && bh[b] < 32 * 20) st2[b] = [5, 11, 5, 4, 5][bt[b] % 5]; else st2[b] = bs[b];
  const tone = {}, TH = [0, 1, 2, 3].map(() => new Buf(2048)), TL = [0, 1, 2, 3].map(() => new Buf(256)), PANEL = [[214, 178, 92], [186, 104, 78], [122, 146, 168], [142, 160, 120], [226, 220, 206], [198, 148, 88], [168, 92, 88], [206, 200, 188]]; for (let i = 0, c = D?.c || []; i < c.length; i += 2) tone[c[i]] = [parseInt(c[i + 1].slice(0, 2), 16), parseInt(c[i + 1].slice(2, 4), 16), parseInt(c[i + 1].slice(4, 6), 16)];   // the real colour of the house, where somebody has noted it (OpenStreetMap)
  const col = b => { if (tone[b]) return tone[b]; const P = PAL[st2[b]]; return P.length ? P[bt[b] % P.length] : [215, 210, 200]; }, segs = [], yard = b => { const s = st2[b]; return s <= 2 || s === 11 ? 12 : s; };
  // Buildings that are made by hand (CityLandmarks) stay out
  const X0 = (T.m.i + 0.5) * 500, Z0 = (T.m.j + 0.5) * 500, away = new Uint8Array(bs.length), nav = T.get('nav').slice(); const sk0 = skip.filter(q => Math.abs(q[0] - X0) < 320 && Math.abs(q[1] - Z0) < 320);
  if (sk0.length) { for (let c = 0, o = 0; c < nc; c++) { const x = wv[o * 2] + X0, z = wv[o * 2 + 1] + Z0; for (const q of sk0) { let far = 0; for (let i = 0; i <= wn[c]; i++) far = Math.max(far, Math.hypot(wv[(o + i) * 2] + X0 - q[0], wv[(o + i) * 2 + 1] + Z0 - q[1])); if (q[2] > 0 && Math.hypot(x - q[0], z - q[1]) < q[2] * 1.7 && far < q[2] * 1.8) away[wb[c]] = 1; } o += wn[c] + 1; }
    const stay = sk0.filter(q => q[2] < 0); if (stay.length) { const B = new Map(); for (let c = 0, o = 0; c < nc; c++) { if (away[wb[c]]) { const b = B.get(wb[c]) || [1e9, -1e9, 1e9, -1e9]; B.set(wb[c], b); for (let i = 0; i <= wn[c]; i++) { const x = wv[(o + i) * 2] + X0, z = wv[(o + i) * 2 + 1] + Z0; b[0] = Math.min(b[0], x); b[1] = Math.max(b[1], x); b[2] = Math.min(b[2], z); b[3] = Math.max(b[3], z); } } o += wn[c] + 1; } for (const [k, b] of B) if (stay.some(q => Math.hypot((b[0] + b[1]) / 2 - q[0], (b[2] + b[3]) / 2 - q[1]) < 3)) away[k] = 0; }   // [x, z, -1]: the neighbour with its middle here stays
    for (const [x, z, r, open] of sk0) if (open) for (let i = 0; i < 250000; i++) if (nav[i] === 3 && Math.hypot(i % 500 + X0 - 250 - x, (i / 500 | 0) + Z0 - 250 - z) < r * 1.35) nav[i] = 2; }
  // Room for the railway (tools/city/build_rail_room.mjs): arches that CityRail builds, halls that begin at the deck, openings where a track goes through a wall
  const deck = new Map(D?.v?.h.map(q => [q[0], q[1] / 10])), hole = new Map(); for (const [k, ...q] of D?.v?.o || []) (hole.get(k) || hole.set(k, []).get(k)).push(q.map(v => v / 10)); if (D?.v) { const free = new Set([...D.v.a, ...deck.keys()]), rings = []; for (let c = 0, o = 0; c < nc; c++) { if (free.has(wb[c]) && wy[c] < 50) rings.push(Array.from(wv.subarray(o * 2, (o + wn[c] + 1) * 2))); o += wn[c] + 1; } if (rings.length) { const M = raised([rings]); for (let k = 0; k < 250000; k++) if (nav[k] === 3 && M[(k / 500 | 0) * 2 + 1][k % 500 * 2 + 1]) nav[k] = 2; } for (const b of D.v.a) away[b] = 1; }
  // Stations above the street (CityPlatforms.js): where a wall of the survey stands across a platform or its tracks it gets an opening
  const H3 = (halls || []).map(q => [q[0] - X0, q[1] - Z0, ...q.slice(2)]).filter(q => Math.abs(q[0]) < 330 && Math.abs(q[1]) < 330), at3 = (x, z, r = 0) => { for (const q of H3) { const dx = x - q[0], dz = z - q[1]; if (dx * dx + dz * dz > 700) continue; const v = dx * q[3] + dz * q[4]; if (v > q[5] - r && v < q[6] + r && Math.abs(dx * q[4] - dz * q[3]) < 1.7) return q[2]; } return null; }; if (H3.length) { for (let c = 0, o = 0, e = 0; c < nc; c++) { for (let i = 0; i < wn[c]; i++) { const x0 = wv[(o + i) * 2], z0 = wv[(o + i) * 2 + 1], dx = wv[(o + i) * 2 + 2] - x0, dz = wv[(o + i) * 2 + 3] - z0, L = Math.hypot(dx, dz), n = Math.max(2, Math.ceil(L / 0.5)); if (L < 0.05) continue; let from = null, y = 0; const G = []; for (let k = 0; k <= n; k++) { const h = at3(x0 + dx * k / n, z0 + dz * k / n); if (h !== null && from === null) { from = k; y = h; } if (from !== null && (h === null || k === n)) { G.push([Math.max(0, (from - 0.5) / n * L), Math.min(L, (h === null ? k - 0.5 : k + 0.5) / n * L), y - 0.6, y + 5.6]); from = null; } } if (G.length && wy[nc + c] / 20 > y - 0.6) { const all = [...(hole.get(e + i) || []), ...G].sort((p, q) => p[0] - q[0]), M = []; for (const q of all) { const l = M.at(-1); if (l && q[0] < l[1]) { l[1] = Math.max(l[1], q[1]); l[2] = Math.min(l[2], q[2]); l[3] = Math.max(l[3], q[3]); } else M.push([...q]); } hole.set(e + i, M); } } o += wn[c] + 1; e += wn[c]; } }
  if (H3.length) for (let c = 0, o = 0; c < nc; c++) { if (deck.has(wb[c]) && !away[wb[c]]) { let x = 0, z = 0; for (let i = 0; i < wn[c]; i++) { x += wv[(o + i) * 2] / wn[c]; z += wv[(o + i) * 2 + 1] / wn[c]; if (at3(wv[(o + i) * 2], wv[(o + i) * 2 + 1]) !== null) away[wb[c]] = 1; } if (at3(x, z) !== null) away[wb[c]] = 1; } o += wn[c] + 1; }   // the hall of the survey: CityPlatforms builds its own
  const alex = modelled(X0, Z0, wn, wb, wv, away, nav, st2, tone, segs);
  // Huts on a pavement or between the tracks are the shelters of a stop: the survey made garages of them, and the shelters themselves stand there already
  { const E = new Map(); for (let c = 0, o = 0; c < nc; c++) { const b = wb[c]; if (bs[b] === 9 && !away[b] && bh[b] < 4.2 * 20) { const q = E.get(b) || E.set(b, { s: 0, y: 0, L: 0, x: 0, z: 0 }).get(b); for (let i = 0; i < wn[c]; i++) { const x0 = wv[(o + i) * 2], z0 = wv[(o + i) * 2 + 1], dx = wv[(o + i) * 2 + 2] - x0, dz = wv[(o + i) * 2 + 3] - z0, L = Math.hypot(dx, dz); if (L < 0.3) continue; const mx = x0 + dx / 2, mz = z0 + dz / 2, u = Math.floor(mx + dz / L * 1.6 + 250), v = Math.floor(mz - dx / L * 1.6 + 250), g = u < 0 || v < 0 || u > 499 || v > 499 ? 0 : nav[v * 500 + u]; q.L += L; q.x += mx * L; q.z += mz * L; if (g === 1 || g === 2) q.s += L; else if (g !== 5) q.y += L; } } o += wn[c] + 1; }
    for (const [b, q] of E) { if (q.L > 70 || q.y > q.L * 0.08 || q.s < q.L * 0.45) continue; const x = q.x / q.L, z = q.z / q.L; if ((T.m.p || []).some(p => Math.hypot(p[2] / 40 - x, p[3] / 40 - z) < 9)) continue; away[b] = 1; for (let j = Math.max(0, Math.floor(z + 232)); j < Math.min(500, z + 268); j++) for (let i = Math.max(0, Math.floor(x + 232)); i < Math.min(500, x + 268); i++) if (nav[j * 500 + i] === 3 && Math.hypot(i - 249.5 - x, j - 249.5 - z) < q.L / 2) nav[j * 500 + i] = 2; } }
  // Railway below the street: which houses stand down there
  const mid = []; if (Cuts.has(T.m.i, T.m.j)) for (let c = 0, o = 0; c < nc; c++) { const q = (mid[wb[c]] ||= [0, 0, 0]); for (let i = 0; i < wn[c]; i++) { q[0] += wv[(o + i) * 2]; q[1] += wv[(o + i) * 2 + 1]; q[2]++; } o += wn[c] + 1; } for (const q of mid) if (q) { q[0] /= q[2]; q[1] /= q[2]; }
  const cut = cutTile(T.m.i, T.m.j, nav, T.m.pl, mid), down = b => { if (cut) { const y = cut.sink(b); for (const q of [...W, ...DT, ...FD]) q.dy = y; } };
  // Walls
  for (let c = 0, o = 0, e = 0; c < nc; c++) {
    const n = wn[c], b = wb[c]; if (away[b]) { o += n + 1; e += n; continue; } down(b); const y1 = wy[nc + c] / 20, y0 = Math.max(wy[c] / 20, deck.get(b) ?? -99), st = st2[b], seed = bt[b], H = y1 - y0, C = col(b), g0 = y0 < 0.6; let u = (seed * 7) % 8;
    if (y1 < y0 + 0.4) { o += n + 1; e += n; continue; }
    for (let i = 0; i < n; i++, e++, o++) {
      const x0 = wv[o * 2], z0 = wv[o * 2 + 1], x1 = wv[o * 2 + 2], z1 = wv[o * 2 + 3], L = Math.hypot(x1 - x0, z1 - z0); if (L < 0.05) continue; const nx = (z1 - z0) / L, nz = -(x1 - x0) / L, f = wf[e] === 2 && y0 < y1 * 0.5 && H > 5 ? 1 : wf[e], B = W[at((x0 + x1) / 2, (z0 + z1) / 2)];
      const gap = hole.get(e), inside = deck.has(b); if (y0 < 2.2) { if (!gap || gap[0][2] > 2) segs.push(x0, z0, x1, z1); else { let s = 0; for (const [a, q] of [...gap, [L, L]]) { if (a - s > 0.2) segs.push(x0 + (x1 - x0) * s / L, z0 + (z1 - z0) * s / L, x0 + (x1 - x0) * a / L, z0 + (z1 - z0) * a / L); s = q; } } }
      if (gap || inside) {   // the same wall in pieces round the openings; a hall also has an inner side
        const lay = f === 2 || H < 2.1 || L < 1.15 ? 16 : f === 1 ? yard(b) : st, nb = lay === 16 ? L / BAY * 0.05 : Math.max(1, Math.round(L / BAY)), nr = lay === 16 ? 0.06 : Math.max(1, Math.round(H / LEVEL)), piece = (s0, s1, ya, yb) => { if (s1 - s0 < 0.05 || yb - ya < 0.05) return; for (const s of inside ? [1, -1] : [1]) { const P = (q, y) => B.v(x0 + (x1 - x0) * q / L, y, z0 + (z1 - z0) * q / L, nx * s, 0, nz * s, u + nb * (1 - q / L), (y0 < 0.6 ? 0 : 1) + nr * (y - y0) / H, lay, seed, 0, y < 0.6 ? 0 : 200, ...C), k0 = P(s0, ya); P(s1, ya); P(s1, yb); P(s0, yb); if (s > 0) B.i.push(k0, k0 + 2, k0 + 1, k0, k0 + 3, k0 + 2); else B.i.push(k0, k0 + 1, k0 + 2, k0, k0 + 2, k0 + 3); } };
        let s = 0; for (const [a, q, lo, hi] of gap || []) { piece(s, a, y0, y1); piece(a, q, y0, Math.min(y1, lo)); piece(a, q, Math.min(y1, Math.max(hi, y0)), y1); s = q; } piece(s, L, y0, y1); u = (u + Math.ceil(nb)) % 8; continue;
      }
      let lay = f === 2 ? 13 : f === 1 ? yard(b) : st, bays, rows, v0; if (lay === 5 && H < 4) lay = 2;
      if (f === 2 || H < 2.1 && lay !== 9 || L < 1.15 && lay !== 5) {      // no window fits: plain plaster of the same colour
        bays = L / BAY; rows = H / LEVEL; v0 = y0 / LEVEL; const pl = f === 2 && (st < 3 || st === 12) ? 13 : st === 8 || st === 10 || st === 6 ? st : 16, k0 = B.v(x0, y0, z0, nx, 0, nz, u + (pl === 13 ? bays : 0.06), pl === 13 ? v0 : 0.02, pl, seed, 2, g0 ? 0 : 60, ...C), a1 = B.v(x1, y0, z1, nx, 0, nz, u, pl === 13 ? v0 : 0.02, pl, seed, 2, g0 ? 0 : 60, ...C), a2 = B.v(x1, y1, z1, nx, 0, nz, u, pl === 13 ? v0 + rows : 0.02 + 0.06, pl, seed, 2, 255, ...C), a3 = B.v(x0, y1, z0, nx, 0, nz, u + (pl === 13 ? bays : 0.06), pl === 13 ? v0 + rows : 0.08, pl, seed, 2, 255, ...C); B.i.push(k0, a2, a1, k0, a3, a2); u = (u + 1) % 8; continue;
      }
      bays = Math.max(1, Math.round(L / (lay === 9 ? 3.1 : BAY))); rows = lay === 10 ? H / LEVEL : lay === 9 ? 1 : Math.max(1, Math.round(H / (lay === 6 ? 4.2 : lay === 7 ? 2.9 : LEVEL))); v0 = g0 ? 0 : 1; if (lay === 4 || lay === 1) u = Math.floor(u / 2) * 2;
      const fl = (f === 0 ? 1 : 0) | (g0 ? 4 : 0), k0 = B.v(x0, y0, z0, nx, 0, nz, u + bays, v0, lay, seed, fl, g0 ? 0 : 60, ...C), a1 = B.v(x1, y0, z1, nx, 0, nz, u, v0, lay, seed, fl, g0 ? 0 : 60, ...C), a2 = B.v(x1, y1, z1, nx, 0, nz, u, v0 + rows, lay, seed, fl, 255, ...C), a3 = B.v(x0, y1, z0, nx, 0, nz, u + bays, v0 + rows, lay, seed, fl, 255, ...C); B.i.push(k0, a2, a1, k0, a3, a2);
      // Relief close by: cornice, string course, balconies.
      if (detail && H > 6 && L > 2.5 && (f === 0 || st === 3 || st === 4)) {
        const D = DT[at((x0 + x1) / 2, (z0 + z1) / 2)], tx = (x1 - x0) / L, tz = (z1 - z0) / L, bx = (s0, s1, ya, yb, d, c2, lay2 = 16, d0 = 0) => {   // box on the wall
          const q = (s, d_) => [x0 + tx * s + nx * d_, z0 + tz * s + nz * d_], A = q(s0, d0), Bq = q(s1, d0), Cq = q(s1, d), Dq = q(s0, d), F = (a, ya_, b_, yb_, c_, yc, d_, yd, n3) => { const k = D.v(a[0], ya_, a[1], ...n3, 0, 0, lay2, seed, 2, 200, ...c2); D.v(b_[0], yb_, b_[1], ...n3, 0.06, 0, lay2, seed, 2, 200, ...c2); D.v(c_[0], yc, c_[1], ...n3, 0.06, 0.06, lay2, seed, 2, 200, ...c2); D.v(d_[0], yd, d_[1], ...n3, 0, 0.06, lay2, seed, 2, 200, ...c2); D.i.push(k, k + 2, k + 1, k, k + 3, k + 2); };
          F(Dq, ya, Cq, ya, Cq, yb, Dq, yb, [nx, 0, nz]); F(Dq, yb, Cq, yb, Bq, yb, A, yb, [0, 1, 0]); F(A, ya, Bq, ya, Cq, ya, Dq, ya, [0, -1, 0]); F(A, ya, Dq, ya, Dq, yb, A, yb, [-tx, 0, -tz]); F(Cq, ya, Bq, ya, Bq, yb, Cq, yb, [tx, 0, tz]); };
        const lt = C.map(v => Math.min(255, v * 1.06 + 6)), sh = H / rows, bw = L / bays;
        if (f === 0 && (st === 0 || st === 11 || st === 8)) { bx(-0.3, L + 0.3, y1 - 0.75, y1 - 0.32, 0.28, lt); bx(-0.45, L + 0.45, y1 - 0.32, y1 + 0.05, 0.62, lt); if (g0) bx(-0.05, L + 0.05, sh - 0.12, sh + 0.12, 0.2, lt); } else if (f === 0 && st < 5) bx(-0.1, L + 0.1, y1 - 0.2, y1 + 0.08, 0.3, [150, 150, 146]);
        if (f === 0 && (st === 0 || st === 11) && L > 2.5) {   // sills and hoods that stand out from the wall (openings as in build_facades.py: 104 of 256 wide, 158 high)
          const q = (s, d_) => [x0 + tx * s + nx * d_, z0 + tz * s + nz * d_], quad = (a, ya, b_, yb, c_, yc, d_, yd, n0, n1, n2) => { const k = D.v(a[0], ya, a[1], n0, n1, n2, 0, 0, 16, seed, 2, 200, ...lt); D.v(b_[0], yb, b_[1], n0, n1, n2, 0.06, 0, 16, seed, 2, 200, ...lt); D.v(c_[0], yc, c_[1], n0, n1, n2, 0.06, 0.06, 16, seed, 2, 200, ...lt); D.v(d_[0], yd, d_[1], n0, n1, n2, 0, 0.06, 16, seed, 2, 200, ...lt); D.i.push(k, k + 2, k + 1, k, k + 3, k + 2); };
          const slab = (s0, s1, ya, yb, d, up) => { const A = q(s0, 0), E = q(s1, 0), G = q(s1, d), I = q(s0, d); quad(I, ya, G, ya, G, yb, I, yb, nx, 0, nz); if (up) quad(I, yb, G, yb, E, yb, A, yb, 0, 1, 0); else quad(A, ya, E, ya, G, ya, I, ya, 0, -1, 0); quad(A, ya, I, ya, I, yb, A, yb, -tx, 0, -tz); quad(G, ya, E, ya, E, yb, G, yb, tx, 0, tz); };
          for (let k = 0; k < bays; k++) for (let r = g0 ? 1 : 0; r < Math.min(rows, 7); r++) { const c = (k + 0.5) * bw, hw = 0.27 * bw, y = y0 + r * sh; slab(c - hw, c + hw, y + 0.115 * sh, y + 0.165 * sh, 0.2, true); if ((g0 ? r : r + 1) < 6) slab(c - hw - 0.08, c + hw + 0.08, y + 0.865 * sh, y + 0.925 * sh, 0.26, false); }
        }
        if (g0 && rows > 2 && (st === 0 || st === 1 || st === 2 || st === 4) && f === 0 || (st === 3 || st === 4) && g0 && rows > 2) {
          const dark = [44, 46, 48], pan = st === 0 ? null : st === 4 ? [190, 196, 198] : st === 3 && hash(seed, 21) < 0.62 ? PANEL[(seed * 5) % 8] : C.map(v => v * 0.95), step = st === 0 ? 3 + (seed % 3) : 1, first = st === 0 ? (seed >> 3) % step : 0, bayOf = k => ((Math.round(u) + bays - 1 - k) % 8 + 8) % 8;   // the window that is painted behind it
          for (let k = first; k < bays; k += step) for (let r = st === 0 ? 1 : 1; r < Math.min(rows, st === 0 ? 5 : 12); r++) { if (st === 0 ? hash(seed + k, 3) > 0.62 : st === 1 ? !/[56]/.test(bayOf(k)) : st === 4 ? !/[1256]/.test(bayOf(k)) || hash(seed, 9) > 0.72 : !/[26]/.test(bayOf(k))) continue; const wide = st === 0 ? 0 : 0.0, s0 = (k + 0.06 - wide) * bw, s1 = (k + 0.94 + wide) * bw, y = y0 + r * sh; if (s1 > L + 0.1) continue; bx(s0, s1, y - 0.06, y + 0.1, 1.15, lt); if (pan) bx(s0, s1, y + 0.1, y + 1.0, 1.15, pan, 16, 1.08); else { bx(s0, s1, y + 1.0, y + 1.06, 1.15, dark, 16, 1.1); const G = FD[at((x0 + x1) / 2, (z0 + z1) / 2)], q = (s, d_) => [x0 + tx * s + nx * d_, z0 + tz * s + nz * d_], rl = (a, b_, n3, w) => { const k = G.v(a[0], y + 0.1, a[1], ...n3, 0, 0, 17, seed, 2, 200, ...dark); G.v(b_[0], y + 0.1, b_[1], ...n3, w / BAY, 0, 17, seed, 2, 200, ...dark); G.v(b_[0], y + 1.0, b_[1], ...n3, w / BAY, 1, 17, seed, 2, 200, ...dark); G.v(a[0], y + 1.0, a[1], ...n3, 0, 1, 17, seed, 2, 200, ...dark); G.i.push(k, k + 1, k + 2, k, k + 2, k + 3); }; rl(q(s0, 1.12), q(s1, 1.12), [nx, 0, nz], s1 - s0); rl(q(s0, 0), q(s0, 1.12), [-tx, 0, -tz], 1.12); rl(q(s1, 0), q(s1, 1.12), [tx, 0, tz], 1.12); } }
        }
      }
      u = (u + bays) % 8;
    }
    o++;
  }
  // Roofs (0), gables (1), undersides (2)
  for (let k = 0, o = 0; k < pn.length; k++) {
    const n = pn[k], f = pf[k], b = pb[k], V = pv.subarray(o * 3, (o + n) * 3); o += n; if (away[b]) continue; down(b); let nx = 0, ny = 0, nz = 0;   // pv holds x, z, y. Newell normal.
    for (let i = 0; i < n; i++) { const a = i * 3, c = (i + 1) % n * 3, ax = V[a], az = V[a + 1], ay = V[a + 2], cx = V[c], cz = V[c + 1], cy = V[c + 2]; nx += (ay - cy) * (az + cz); ny += (az - cz) * (ax + cx); nz += (ax - cx) * (ay + cy); }
    let L = Math.hypot(nx, ny, nz); if (L < 0.02) continue; nx /= L; ny /= L; nz /= L; if (f === 0 && ny < 0 || f === 2 && ny > 0) { nx = -nx; ny = -ny; nz = -nz; }
    const st = st2[b], seed = bt[b], ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz), uv = [], D = ay > ax && ay > az ? 0 : ax > az ? 1 : 2; for (let i = 0; i < n; i++) uv.push(D === 0 ? V[i * 3] : D === 1 ? V[i * 3 + 1] : V[i * 3], D === 0 ? V[i * 3 + 1] : V[i * 3 + 2]);
    let y0 = 1e9, y1 = -1e9; for (let i = 0; i < n; i++) { y0 = Math.min(y0, V[i * 3 + 2]); y1 = Math.max(y1, V[i * 3 + 2]); } const tall = f === 1 && y1 - y0 > 2.9;
    if (H3.length) { let mx = 0, mz = 0; for (let i = 0; i < n; i++) { mx += V[i * 3] / n; mz += V[i * 3 + 1] / n; } const h = at3(mx, mz); if (h !== null && y1 > h - 0.3 && y0 < h + 5) continue; }   // roofs that would run through a station hall
    const t = n === 3 ? [0, 1, 2] : earcut(uv, null, 2), B = W[at(V[0], V[1])], pitched = f === 0 && ny < 0.985 && ny > 0.3, lay = f === 0 ? (pitched ? 14 : 15) : f === 2 ? 16 : tall ? yard(b) : st <= 2 || st === 12 ? 13 : st === 8 || st === 10 || st === 6 ? st : 16; let C;
    if (f === 0) { const c = br[b]; C = [(c >> 11) << 3, (c >> 5 & 63) << 2, (c & 31) << 3]; } else if (f === 2) C = [120, 116, 108]; else C = col(b);
    // roof tiles: rows along the eaves (u along the contour, v up the slope)
    const hl = Math.hypot(nx, nz), sx = hl > 0.01 ? -nz / hl : 1, sz = hl > 0.01 ? nx / hl : 0, base = B.n, tm = pitched ? 0.75 : 1.5, u0 = f === 0 ? Math.floor((V[0] * sx + V[1] * sz) / tm / 8) * 8 : 0, v0r = f === 0 ? Math.floor((pitched ? V[2] / Math.max(0.2, hl) : V[1] * sx - V[0] * sz) / tm / 8) * 8 : 0;   // a sheet is 8 units: 6 m of tiles, 12 m of bitumen
    for (let i = 0; i < n; i++) { const x = V[i * 3], z = V[i * 3 + 1], y = V[i * 3 + 2]; let u, v; if (f === 0) { u = (x * sx + z * sz) / tm - u0; v = (pitched ? y / Math.max(0.2, hl) : z * sx - x * sz) / tm - v0r; } else if (tall) { u = (x * nz - z * nx) / BAY + seed % 8; v = 1 + (y - y0) / LEVEL; } else { u = D === 1 ? z / BAY : x / BAY; v = y / LEVEL; if (lay !== 13) { u = (u % 1) * 0.06; v = 0.02 + (v % 1) * 0.06; } } B.v(x, y, z, nx, ny, nz, u, v, lay, seed, 2, 255, ...C); }
    for (let i = 0; i < t.length; i += 3) { const a = t[i], q = t[i + 1], c = t[i + 2], P = j => [V[j * 3], V[j * 3 + 2], V[j * 3 + 1]], A = P(a), Q = P(q), R = P(c), ux = Q[0] - A[0], uy = Q[1] - A[1], uz = Q[2] - A[2], vx = R[0] - A[0], vy = R[1] - A[1], vz = R[2] - A[2], s = (uy * vz - uz * vy) * nx + (uz * vx - ux * vz) * ny + (ux * vy - uy * vx) * nz; if (s > 0) B.i.push(base + a, base + q, base + c); else B.i.push(base + a, base + c, base + q); }
    // chimneys on the old roofs
    if (detail && f === 0 && st < 3 && L > 60 && hash(seed, k) > 0.35) { const DD = DT[at(V[0], V[1])], j = (seed + k) % n, cx = V[j * 3] * 0.35 + V[((j + 2) % n) * 3] * 0.65, cz = V[j * 3 + 1] * 0.35 + V[((j + 2) % n) * 3 + 1] * 0.65, y = V[j * 3 + 2] * 0.35 + V[((j + 2) % n) * 3 + 2] * 0.65, h = 1.7, w = 0.75, d = 0.45, cc = [150, 104, 88]; for (const [qx, qz, r0, r1] of [[1, 0, d, w], [-1, 0, d, w], [0, 1, w, d], [0, -1, w, d]]) { const tx = -qz, tz = qx, k0 = DD.v(cx + qx * w * Math.abs(qx) + qz * 0 + tx * r0, y - 0.8, cz + qz * d + tz * r0, qx, 0, qz, 0, 0, 16, seed, 2, 200, ...cc); DD.v(cx + qx * w - tx * r0, y - 0.8, cz + qz * d - tz * r0, qx, 0, qz, 0.06, 0, 16, seed, 2, 200, ...cc); DD.v(cx + qx * w - tx * r0, y + h, cz + qz * d - tz * r0, qx, 0, qz, 0.06, 0.06, 16, seed, 2, 200, ...cc); DD.v(cx + qx * w + tx * r0, y + h, cz + qz * d + tz * r0, qx, 0, qz, 0, 0.06, 16, seed, 2, 200, ...cc); DD.i.push(k0, k0 + 1, k0 + 2, k0, k0 + 2, k0 + 3); } }
  }
  for (const q of [...W, ...DT, ...FD]) q.dy = 0;
  // ── Street: water, road, paint, kerbs, pavement — painted in this order, everything flat ──
  const wr = T.m.wr || [], wav = T.get('wav'); let o = 0; for (const r of wr) { const R = r.map(n => { const q = Array.from(wav.subarray(o * 2, (o + n) * 2)); o += n; return q; }); S[at(R[0][0], R[0][1])].poly(R, 0, 30); }
  if (alex) for (const q of PL) { const R = []; for (const [x, z] of q.p) R.push(x - X0, z - Z0); S[at(R[0], R[1])].poly([R], 0, 10); }
  const sk = T.get('sk'), sn = T.get('sn'), sr = T.get('sr'), sv = T.get('sv'), later = [], stone = []; o = 0; let ri = 0;
  const mid2 = q => { let mx = 0, mz = 0; for (let i = 0; i < q.length; i += 2) { mx += q[i]; mz += q[i + 1]; } return at(mx, mz); }, NET = edges(T.m, T.get('gv'), D?.x), surf = [], slim = R => { let A = 0, P = 0; for (const q of R) for (let i = 0, j = q.length - 2; i < q.length; j = i, i += 2) { A += (q === R[0] ? 1 : 0) * (q[j] * q[i + 1] - q[i] * q[j + 1]); P += Math.hypot(q[i] - q[j], q[i + 1] - q[j + 1]); } A = Math.abs(A / 2); return [A, 2 * A / P]; };
  for (let k = 0; k < sk.length; k++) { const R = []; for (let r = 0; r < sn[k]; r++) { const n = sr[ri++]; R.push(Array.from(sv.subarray(o * 2, (o + n) * 2))); o += n; } surf.push([sk[k], R]); }
  // Holes and slabs across the street go (RoadMend.js). Order: ballast of the tram, the mended pieces, the carriageway on top of both.
  let zones = []; try { zones = mend(NET, nav, surf); } catch (e) { console.error('[City] mend', T.m.i, T.m.j, e); }
  const hard = zones.filter(z => !z.soft);
  for (const q of zones.pits || []) S[mid2(q)].poly([q], 0, SURF.earth);
  for (const [k, R] of surf) if (k === 19) S[mid2(R[0])].poly(R, 0, 19, zones, (x, z) => (zones.bit(x, z) ? 0 : null));
  for (const z of zones) S[mid2(z.q)].poly([z.q], 0, z.kind);
  for (const [k, R] of surf) { if (k === 19) continue; const c = mid2(R[0]); if (k < 10) S[c].poly(R, 0, k); else { const [A, w] = k === 14 || k === 17 ? slim(R) : [0, 0]; later.push([c, R, k === 14 && A < 9 ? SURF.earth : k === 17 && w > 2.4 ? 18 : k]); } if (k === 2 || k === 6) stone.push(R); }   // a small patch of gravel is the pit of a tree, a wide strip between the lanes is grass
  let cob = null; if (stone.length) { const M = raised(stone); cob = new Uint8Array(7813); for (let k = 0; k < 62500; k++) if (M[(k / 250 | 0) * 4 + 2][k % 250 * 4 + 2]) cob[k >> 3] |= 1 << (k & 7); out.push(cob.buffer); }   // setts: less grip and a rumble for cars (CityPhysics.js)
  const mask = new Uint8Array(250000), spot = (x, z) => { const i = Math.floor(x + 250), j = Math.floor(z + 250); if (i >= 0 && j >= 0 && i < 500 && j < 500) mask[j * 500 + i] = 1; }, along = l => { for (let i = 0; i < l.length; i += 2) { spot(l[i], l[i + 1]); if (i) { const dx = l[i] - l[i - 2], dz = l[i + 1] - l[i - 1], n = Math.ceil(Math.hypot(dx, dz)); for (let q = 1; q < n; q++) spot(l[i] - dx * q / n, l[i + 1] - dz * q / n); } } };
  const lk = T.get('lk'), ln = T.get('ln'), lv = T.get('lv'); o = 0; for (let k = 0; k < lk.length; k++) { const n = ln[k], l = lv.subarray(o * 2, (o + n) * 2); o += n; along(l); const F = S[at(l[0], l[1])], t = lk[k]; if (t === 1) F.paint(l, 0.12, 0.5, 0.25, 31); else if (t === 2) F.paint(l, 0.13, 3, 4.5, 31); else if (t === 3) F.paint(l, 0.5, 1, 0, 31); else if (t === 4) F.paint(l, 0.11, 0.5, 0.35, 31); else F.paint(l, 0.12, 1, 0, 31); }
  const zn = T.get('zn'), zv = T.get('zv'); o = 0; for (let k = 0; k < zn.length; k++) { const q = Array.from(zv.subarray(o * 2, (o + zn[k]) * 2)); o += zn[k]; along(q); const [A, w] = slim([q]), F = S[at(q[0], q[1])]; if (w > 0.9 && A > 3) hatch(q, F, 31); else F.poly([q], 0, 31); }
  try { lanes(NET, nav, mask, (l, w, on, off) => S[at(l[0], l[1])].paint(l, w, on, off, 31)); } catch (e) { console.error('[City] lanes', T.m.i, T.m.j, e); }
  { const touch = R => { let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (let i = 0; i < R.length; i += 2) { x0 = Math.min(x0, R[i]); x1 = Math.max(x1, R[i]); z0 = Math.min(z0, R[i + 1]); z1 = Math.max(z1, R[i + 1]); } return hard.filter(z => z.b[0] < x1 && z.b[2] > x0 && z.b[1] < z1 && z.b[3] > z0); }; for (const [c, R, k] of later) S[c].poly(R, 0.1, k, touch(R[0])); }
  { const high = raised(later.map(q => q[1])), cut2 = (x, z) => hard.some(o => inZone(o, x, z)); for (const o of hard) for (let j = Math.max(0, Math.floor((o.b[1] + 250) * 2)); j < Math.min(1000, (o.b[3] + 250) * 2); j++) for (let i = Math.max(0, Math.floor((o.b[0] + 250) * 2)); i < Math.min(1000, (o.b[2] + 250) * 2); i++) if (inZone(o, (i + 0.5) / 2 - 250, (j + 0.5) / 2 - 250)) high[j][i] = 0; for (const [c, R] of later) kerbs(R, nav, S[c], high, hard.length ? cut2 : null); }
  // tram rails in the road
  const rk = T.get('rk'), rn = T.get('rn'), rv = T.get('rv'), rails = []; o = 0; for (let k = 0; k < rk.length; k++) { const l = Array.from(rv.subarray(o * 2, (o + rn[k]) * 2)); o += rn[k]; const y = rk[k] >> 2, t = rk[k] & 3; if (t === 3) { for (const s of [-0.72, 0.72]) S[at(l[0], l[1])].strip(l, s - 0.04, s + 0.04, 0.01, 0.01, 34); } else if (y === 0) for (const l1 of cut ? above(l, cut) : [l]) { const F = S[at(l1[0], l1[1])]; F.strip(l1, -1.7, 1.7, 0, 0, 35); for (const s of [-0.72, 0.72]) F.strip(l1, s - 0.05, s + 0.05, 0.02, 0.02, 34); } rails.push([t, y, l]); }
  // Low fences you can jump over: [number of the wall, height]. Never next to a railway.
  const hop = [], heavy = rails.filter(q => q[0] < 3).map(q => q[2]), byRail = (x, z) => heavy.some(l => { for (let i = 2; i < l.length; i += 2) { const dx = l[i] - l[i - 2], dz = l[i + 1] - l[i - 1], q = Math.max(0, Math.min(1, ((x - l[i - 2]) * dx + (z - l[i - 1]) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(x - l[i - 2] - dx * q, z - l[i - 1] - dz * q) < 9) return true; } return false; }), low = (x, z, h) => { if (h <= 1.3 && !byRail(x, z)) hop.push(segs.length / 4, h); };
  // What stands on the ground: pitches, playgrounds, garden houses, building sites … (PlaceMesh.js)
  let pl = null; if (D) { const fence = (x0, z0, x1, z1, h, C) => { const L = Math.hypot(x1 - x0, z1 - z0); if (L < 0.3) return; low((x0 + x1) / 2, (z0 + z1) / 2, h); segs.push(x0, z0, x1, z1); const n = Math.ceil(L / 12), nx = -(z1 - z0) / L, nz = (x1 - x0) / L, B = FE[at((x0 + x1) / 2, (z0 + z1) / 2)]; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, p = (q, y, u, v) => B.v(x0 + (x1 - x0) * q, y, z0 + (z1 - z0) * q, nx, 0, nz, u, v, 17, 0, 2, 200, ...C), k = p(a, 0, 0, 0); p(b, 0, L / n / BAY, 0); p(b, h, L / n / BAY, 1); p(a, h, 0, 1); B.i.push(k, k + 1, k + 2, k, k + 2, k + 3); } }; try { pl = places(D, { S: (x, z) => S[at(x, z)], B: (x, z) => TH[at(x, z)], tall: (x, z) => TL[at(x, z)], fence, nav, segs, X0, Z0, detail }); } catch (e) { console.error('[City] places', T.m.i, T.m.j, e); } }
  // Fences and garden walls
  const onRoad = (x, z) => [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]].every(([a, b]) => { const i = Math.floor(x + a + 250), j = Math.floor(z + b + 250); return i >= 0 && j >= 0 && i < 500 && j < 500 && nav[j * 500 + i] === 1; });
  const fk = T.get('fk'), fn = T.get('fn'), fv = T.get('fv'); o = 0;
  for (let k = 0; k < fk.length; k++) {
    const n = fn[k], t = fk[k], h = [1.25, 1.8, 1.4, 1.0][t], w = [0, 0.13, 0.35, 0][t], C = [[58, 62, 60], [196, 186, 170], [64, 88, 44], [120, 124, 126]][t]; for (let i = 0; i < n - 1; i++) { const a = (o + i) * 2, x0 = fv[a], z0 = fv[a + 1], x1 = fv[a + 2], z1 = fv[a + 3], L = Math.hypot(x1 - x0, z1 - z0); if (L < 0.1 || onRoad((x0 + x1) / 2, (z0 + z1) / 2) || cut && cut.depth((x0 + x1) / 2, (z0 + z1) / 2) < -0.3 && cut.isOpen((x0 + x1) / 2, (z0 + z1) / 2) || sk0.some(q => q[3] && Math.hypot((x0 + x1) / 2 + X0 - q[0], (z0 + z1) / 2 + Z0 - q[1]) < q[2] * 1.35) || alex && (hits(NF, (x0 + x1) / 2 + X0, (z0 + z1) / 2 + Z0) || hits(PL, (x0 + x1) / 2 + X0, (z0 + z1) / 2 + Z0))) continue; low((x0 + x1) / 2, (z0 + z1) / 2, h); segs.push(x0, z0, x1, z1); const nx = -(z1 - z0) / L, nz = (x1 - x0) / L, B = (w ? W : FE)[at(x0, z0)];
      for (const s of w ? [1, -1] : [1]) { const lay = t === 0 ? 17 : t === 3 ? 18 : t === 2 ? 19 : 16, k0 = B.v(x0 + nx * w * s, 0, z0 + nz * w * s, nx * s, 0, nz * s, 0, 0, lay, 7, 2, 60, ...C); B.v(x1 + nx * w * s, 0, z1 + nz * w * s, nx * s, 0, nz * s, L / BAY, 0, lay, 7, 2, 60, ...C); B.v(x1 + nx * w * s, h, z1 + nz * w * s, nx * s, 0, nz * s, L / BAY, t === 1 ? 0.35 : 1, lay, 7, 2, 255, ...C); B.v(x0 + nx * w * s, h, z0 + nz * w * s, nx * s, 0, nz * s, 0, t === 1 ? 0.35 : 1, lay, 7, 2, 255, ...C); if (s > 0) B.i.push(k0, k0 + 2, k0 + 1, k0, k0 + 3, k0 + 2); else B.i.push(k0, k0 + 1, k0 + 2, k0, k0 + 2, k0 + 3); }
      if (w) { const k0 = B.v(x0 + nx * w, h, z0 + nz * w, 0, 1, 0, 0, 0, 16, 7, 2, 255, ...C); B.v(x1 + nx * w, h, z1 + nz * w, 0, 1, 0, 0.06, 0, 16, 7, 2, 255, ...C); B.v(x1 - nx * w, h, z1 - nz * w, 0, 1, 0, 0.06, 0.06, 16, 7, 2, 255, ...C); B.v(x0 - nx * w, h, z0 - nz * w, 0, 1, 0, 0, 0.06, 16, 7, 2, 255, ...C); B.i.push(k0, k0 + 1, k0 + 2, k0, k0 + 2, k0 + 3); } }
    o += n;
  }
  // Railing along a cutting
  if (cut) for (let i = 0; i < cut.edges.length; i += 4) { const [x0, z0, x1, z1] = cut.edges.slice(i, i + 4), L = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / L, nz = (x1 - x0) / L, B = FE[at(x0, z0)], C = [74, 80, 78]; segs.push(x0, z0, x1, z1); const k0 = B.v(x0, 0, z0, nx, 0, nz, 0, 0, 17, 7, 2, 60, ...C); B.v(x1, 0, z1, nx, 0, nz, L / BAY, 0, 17, 7, 2, 60, ...C); B.v(x1, 1.25, z1, nx, 0, nz, L / BAY, 1, 17, 7, 2, 255, ...C); B.v(x0, 1.25, z0, nx, 0, nz, 0, 1, 17, 7, 2, 255, ...C); B.i.push(k0, k0 + 1, k0 + 2, k0, k0 + 2, k0 + 3); }
  // ── Shade: how much sky a spot on the street sees (1 m, blurred mass of the houses) + water mask ──
  const N = 500, Hh = new Float32Array(N * N); for (let i = 0; i < N * N; i++) Hh[i] = nav[i] === 3 ? 1 : 0;
  const blur = (src, r) => { const a = new Float32Array(N * N), b = new Float32Array(N * N), w = 1 / (2 * r + 1); for (let y = 0; y < N; y++) { let s = 0; for (let x = -r; x <= r; x++) s += src[y * N + Math.min(N - 1, Math.max(0, x))]; for (let x = 0; x < N; x++) { a[y * N + x] = s * w; s += src[y * N + Math.min(N - 1, x + r + 1)] - src[y * N + Math.max(0, x - r)]; } } for (let x = 0; x < N; x++) { let s = 0; for (let y = -r; y <= r; y++) s += a[Math.min(N - 1, Math.max(0, y)) * N + x]; for (let y = 0; y < N; y++) { b[y * N + x] = s * w; s += a[Math.min(N - 1, y + r + 1) * N + x] - a[Math.max(0, y - r) * N + x]; } } return b; };
  const b1 = blur(Hh, 2), b2 = blur(blur(Hh, 7), 5), ao = new Uint8Array(N * N * 4); let wat = Hh; const anyW = T.m.water; if (anyW) { for (let i = 0; i < N * N; i++) Hh[i] = nav[i] === 4 ? 1 : 0; wat = blur(Hh, 1); }
  for (let i = 0; i < N * N; i++) { ao[i * 4] = 255 * Math.max(0.42, 1 - 0.42 * b1[i] - 0.5 * b2[i]); ao[i * 4 + 1] = anyW ? wat[i] * 255 : 0; }
  field(NET, nav, ao, blur);
  // things and trees that would stand inside a modelled house or the fountain
  const keep = {}, sieve = (v, list) => { const V = T.get(v), n = V.length / 2, ok = []; for (let i = 0; i < n; i++) { const x = V[i * 2] + X0, z = V[i * 2 + 1] + Z0; if (!(alex && (hits(SO, x, z) || Math.hypot(x - FOUNTAIN[0], z - FOUNTAIN[1]) <= FOUNTAIN[2] + 0.5)) && !(cut && cut.isOpen(V[i * 2], V[i * 2 + 1])) && !(v === 'tv' && H3.length && at3(V[i * 2], V[i * 2 + 1], 2.4) !== null)) ok.push(i); } if (ok.length === n) return; for (const k of [v, ...list]) { const a = T.get(k), w = a.length / n; if (w !== Math.round(w)) return; const c = new a.constructor(ok.length * w); ok.forEach((o, i) => { for (let q = 0; q < w; q++) c[i * w + q] = a[o * w + q]; }); keep[k] = c; } };
  if (alex || cut) sieve('ov', ['ok', 'oy']); if (alex || cut || H3.length) sieve('tv', ['th', 'tc', 'tg']);
  if (cut) for (let k = 0; k < N * N; k++) if (cut.open[k]) nav[k] = 3;   // nobody walks there
  out.push(nav.buffer, ao.buffer); const take = k => { const a = keep[k] || T.get(k), c = new a.constructor(a); out.push(c.buffer); return c; }, sg = new Float32Array(segs), hp = new Float32Array(hop); out.push(sg.buffer, hp.buffer);
  const r = { meta: { p: T.m.p, g: T.m.g, gi: T.m.gi, n: T.m.n, pl: T.m.pl, water: T.m.water }, chunks: [0, 1, 2, 3].map(i => ({ walls: W[i].done(out), detail: DT[i].done(out), rail: FD[i].done(out), fence: FE[i].done(out), things: TH[i].done(out), tall: TL[i].done(out), street: S[i].done(out) })), nav, ao, segs: sg, hop: hp, cob, rails, places: pl && { spots: pl.spots, more: pl.more, k: pl.k, s: D?.s || null }, objects: { k: take('ok'), v: take('ov'), y: take('oy') }, doors: take('dv'), trees: pruned(grown({ v: take('tv'), h: take('th'), c: take('tc'), g: take('tg') }, pl?.green || []), H3.length ? at3 : null), cars: { v: take('cv'), a: take('ca') }, graph: take('gv') };
  if (cut) { r.cut = { tex: cut.tex, mesh: cut.mesh }; out.push(cut.tex.buffer); if (cut.mesh) out.push(cut.mesh.p.buffer, cut.mesh.q.buffer, cut.mesh.s.buffer, cut.mesh.i.buffer); }
  return [r, out];
}
// The skyline: extruded outlines (tools/city/build_far.py) → 4 quarters of a km², positions in quarter metres.
function far(T, whole, skip = []) {
  const n = T.get('n'), h = T.get('h'), w = T.get('w'), r = T.get('r'), q = T.get('q'), v = T.get('v'), out = [], res = [0, 1, 2, 3].map(() => ({ p: [], q: [], t: [], i: [] })), m = whole ? 40 : 1; let o = 0; const c565 = c => [(c >> 11) << 3, (c >> 5 & 63) << 2, (c & 31) << 3];
  const ox = whole ? 0 : +String(T.m.i).replace('k', '') * 1000 + 500, oz = whole ? 0 : T.m.j * 1000 + 500, gone = (N, o) => { let x = 0, z = 0; for (let i = 0; i < N; i++) { x += v[(o + i) * 2]; z += v[(o + i) * 2 + 1]; } return hits(GO, x / N * m + ox, z / N * m + oz); };
  for (let k = 0; k < n.length; k++) {
    const R = res[q[k]], sx = v[o * 2] * m + (whole ? 0 : 0), sz = v[o * 2 + 1] * m; if (whole && skip.some(p => Math.hypot(sx - p[0], sz - p[1]) < p[2] * 1.7) || gone(n[k], o)) { o += n[k]; continue; } const H = h[k] / 10 * 4, cw = c565(w[k]), cr = c565(r[k]), N = n[k], P = []; for (let i = 0; i < N; i++, o++) P.push(v[o * 2] * m * 4, v[o * 2 + 1] * m * 4); const V = (x, y, z, a, b, c, t) => { R.p.push(x, y, z, 0); R.q.push(a * 127, b * 127, c * 127, 0); R.t.push(...t, 255); return R.p.length / 4 - 1; };
    for (let i = 0; i < N; i++) { const a = i * 2, b = (i + 1) % N * 2, dx = P[b] - P[a], dz = P[b + 1] - P[a + 1], L = Math.hypot(dx, dz); if (L < 1) continue; const nx = dz / L, nz = -dx / L, k0 = V(P[a], 0, P[a + 1], nx, 0, nz, cw); V(P[b], 0, P[b + 1], nx, 0, nz, cw); V(P[b], H, P[b + 1], nx, 0, nz, cw); V(P[a], H, P[a + 1], nx, 0, nz, cw); R.i.push(k0, k0 + 2, k0 + 1, k0, k0 + 3, k0 + 2); }
    const t = earcut(P, null, 2), k0 = R.p.length / 4; for (let i = 0; i < N; i++) V(P[i * 2], H, P[i * 2 + 1], 0, 1, 0, cr); for (let i = 0; i < t.length; i += 3) { const a = t[i], b = t[i + 1], c = t[i + 2], s = (P[b * 2] - P[a * 2]) * (P[c * 2 + 1] - P[a * 2 + 1]) - (P[b * 2 + 1] - P[a * 2 + 1]) * (P[c * 2] - P[a * 2]); if (s < 0) R.i.push(k0 + a, k0 + b, k0 + c); else R.i.push(k0 + a, k0 + c, k0 + b); }
  }
  return [res.map(R => { if (!R.p.length) return null; const n = R.p.length / 4, p = whole ? new Float32Array(R.p) : new Int16Array(R.p), x = { n, p, q: new Int8Array(R.q), t: new Uint8Array(R.t), i: n > 65535 ? new Uint32Array(R.i) : new Uint16Array(R.i) }; out.push(x.p.buffer, x.q.buffer, x.t.buffer, x.i.buffer); return x; }), out];
}
self.onmessage = async ev => {
  if (ev.data.far) { const { id, url } = ev.data; try { const b = await fetch(url).then(r => { if (!r.ok) throw new Error('far ' + r.status); return r.arrayBuffer(); }).then(gunzip), [r, out] = far(new Tile(b), ev.data.far === 2, ev.data.skip); self.postMessage({ id, far: r }, out); } catch (e) { self.postMessage({ id, error: String(e) }); } return; }
  if (ev.data.houses) { try { const out = [], r = buildHouses(earcut, Buf).map(h => ({ name: h.name, ...h.buf.done(out) })); self.postMessage({ id: ev.data.id, houses: r }, out); } catch (e) { self.postMessage({ id: ev.data.id, error: String(e.stack || e) }); } return; }
  if (ev.data.textures) { try { const r = await buildArrays(ev.data.textures, ev.data.size); self.postMessage({ textures: r }, r.map(a => a.data.buffer)); } catch (e) { self.postMessage({ textures: null, error: String(e) }); } return; }
  const { id, url, detail, bitmap, skip, cuts, halls, places: pu } = ev.data; const t0 = performance.now();
  try {
    const [buf, D, img] = await Promise.all([fetch(url + '.bct').then(r => { if (!r.ok) throw new Error('tile ' + r.status); return r.arrayBuffer(); }).then(gunzip), pu ? fetch(pu).then(r => (r.ok ? r.json() : null)).catch(() => null) : null, bitmap && self.createImageBitmap ? fetch(url + '.webp').then(r => r.blob()).then(b => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })).catch(() => null) : null]);
    if (cuts) await Cuts.load(cuts); const t1 = performance.now(), [r, out] = build(new Tile(buf), detail, skip, D, halls); if (img) { r.cover = img; out.push(img); } r.id = id; r.ms = [Math.round(t1 - t0), Math.round(performance.now() - t1)]; self.postMessage(r, out);
  } catch (e) { self.postMessage({ id, error: String(e.stack || e) }); }
};
