// Berlin Life — what the houses of the skyline look like: for every block of f2/ (build_far.py merges houses and mixes their colours to grey) the kind of house, how much of its roof is steep, how much of that
// is red, and the real colour of the roof, taken from the houses of the tiles in it. → public/assets/city/farlook.bin (gzip): u32 length, JSON { 'i_j': [first, how many] }, then 4 bytes a block:
//   kind | steep share << 4 · red share | height of the wall below a steep roof << 4 (0 … 15 = 40 … 100 %) · roof colour rgb565.   
// And fartrees.bin: every tree of the tiles, put together per square of 25 m. The same head, then for a km² 200 bytes (which of its 40 × 40 squares have trees) and 2 bytes a square: x | z << 4 (16 steps) · sort | height << 4 (TALL) | wide << 7.
//   node tools/city/build_farlook.mjs [public/assets/city]   (after build_far.py, about 2 minutes)
import fs from 'node:fs'; import zlib from 'node:zlib';
const D = (process.argv[2] || 'public/assets/city') + '/';
export function tile(f) {
  let b = fs.readFileSync(f); if (b[0] === 0x1f) b = zlib.gunzipSync(b); const n = b.readUInt32LE(0), m = JSON.parse(b.subarray(4, 4 + n)), B = b.subarray(4 + n);
  return { m, get(k) { const s = m.s[k]; if (!s) return new Uint8Array(0); const [t, c, o, l] = s, q = B.subarray(o, o + l), h = l >> 1; if (t === 'u1') return q; if (t === 'u2') { const a = new Uint16Array(h); for (let i = 0; i < h; i++) a[i] = q[i] | q[h + i] << 8; return a; } const w = +t[1], a = new Float32Array(c * w); for (let e = 0; e < w; e++) { let v = 0; for (let i = 0, j = e * c; i < c; i++, j++) { v = (v + (q[j] | q[h + j] << 8)) << 16 >> 16; a[i * w + e] = v / 40; } } return a; } };
}
const rgb = c => [(c >> 11) << 3, (c >> 5 & 63) << 2, (c & 31) << 3], lin = v => (v / 255) ** 1.9, step = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** The houses of one tile: [x, z, area, kind, steep area, red area, r, g, b of the flat part, r, g, b of the steep part, eaves / ridge]. */
function houses(i, j) {
  const f = `${D}t2/${i}_${j}.bct`; if (!fs.existsSync(f)) return []; const T = tile(f), bs = T.get('bs'), br = T.get('br'), bh = T.get('bh'), pn = T.get('pn'), pf = T.get('pf'), pb = T.get('pb'), pv = T.get('pv'), wn = T.get('wn'), wb = T.get('wb'), wy = T.get('wy'), X = (i + 0.5) * 500, Z = (j + 0.5) * 500, H = [], nc = wn.length, ey = new Float64Array(bs.length), el = new Float64Array(bs.length), wv = T.get('wv');
  for (let c = 0, o = 0; c < nc; o += wn[c++] + 1) for (let k = 0; k < wn[c]; k++) { const L = Math.hypot(wv[(o + k) * 2 + 2] - wv[(o + k) * 2], wv[(o + k) * 2 + 3] - wv[(o + k) * 2 + 1]); ey[wb[c]] += wy[nc + c] / 20 * L; el[wb[c]] += L; }
  for (let k = 0, o = 0; k < pn.length; o += pn[k++]) {
    if (pf[k] !== 0) continue; const b = pb[k], n = pn[k]; let nx = 0, ny = 0, nz = 0, cx = 0, cz = 0; for (let q = 0; q < n; q++) { const a = (o + q) * 3, c = (o + (q + 1) % n) * 3, ax = pv[a], az = pv[a + 1], ay = pv[a + 2], dx = pv[c], dz = pv[c + 1], dy = pv[c + 2]; nx += (ay - dy) * (az + dz); ny += (az - dz) * (ax + dx); nz += (ax - dx) * (ay + dy); cx += ax / n; cz += az / n; }
    const L = Math.hypot(nx, ny, nz); if (L < 0.02) continue; const A = Math.abs(ny) / 2, up = Math.abs(ny) / L, h = H[b] ||= { x: 0, z: 0, A: 0, S: 0 }; h.x += cx * A; h.z += cz * A; h.A += A; if (up < 0.975) h.S += A;
  }
  return H.map((h, b) => { if (!h?.A) return null; const c = rgb(br[b]), l = c.map(lin), Y = 0.3 * l[0] + 0.59 * l[1] + 0.11 * l[2], red = step(0.07, 0.36, (l[0] - 0.5 * (l[1] + l[2])) / Math.max(Y, 0.02)), H20 = bh[b] / 20; let st = bs[b]; if (st < 3 && H20 > 27) st = 3; else if (st === 7 && H20 > 12.5) st = 2; else if (st === 5 && H20 < 32) st = 4 + (b & 1); return { x: h.x / h.A + X, z: h.z / h.A + Z, A: h.A, h: H20, st, S: h.S, red, c, e: el[b] ? Math.min(1, ey[b] / el[b] / Math.max(H20, 1)) : 1 }; }).filter(Boolean);
}
const idx = {}, out = []; let n = 0, hit = 0;
for (const f of fs.readdirSync(D + 'f2').filter(f => f[0] === 'k').sort()) {
  const [i, j] = f.slice(1, -4).split('_').map(Number); if (i < -30) continue; const F = tile(D + 'f2/' + f), fnn = F.get('n'), fh = F.get('h'), fr = F.get('r'), fq = F.get('q'), v = F.get('v'), X = i * 1000 + 500, Z = j * 1000 + 500, Hs = [0, 1, 2, 3].map(q => houses(i * 2 + (q & 1), j * 2 + (q >> 1))); idx[`${i}_${j}`] = [n, fnn.length];
  for (let k = 0, o = 0; k < fnn.length; o += fnn[k++]) {
    const N = fnn[k], P = []; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let q = 0; q < N; q++) { const x = v[(o + q) * 2] + X, z = v[(o + q) * 2 + 1] + Z; P.push([x, z]); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const inside = (x, z) => { let c = false; for (let a = 0, b = N - 1; a < N; b = a++) if (P[a][1] > z !== P[b][1] > z && x < (P[b][0] - P[a][0]) * (z - P[a][1]) / (P[b][1] - P[a][1]) + P[a][0]) c = !c; return c; };
    let L = Hs[fq[k]].filter(h => h.x > x0 && h.x < x1 && h.z > z0 && h.z < z1 && Math.abs(h.h - fh[k] / 10) < 5 && inside(h.x, h.z)); if (L.length) hit++; else { let b = null, bd = 900; for (const h of Hs[fq[k]]) { const d = (h.x - (x0 + x1) / 2) ** 2 + (h.z - (z0 + z1) / 2) ** 2 + (h.h - fh[k] / 10) ** 2 * 4; if (d < bd) { bd = d; b = h; } } if (b) L = [b]; }
    let A = 0, S = 0, R = 0, E = 0; const K = new Float64Array(16), cf = [0, 0, 0, 0], cs = [0, 0, 0, 0]; for (const h of L) { A += h.A; S += h.S; R += h.S * h.red; E += h.S * h.e; K[h.st] += h.A; for (let q = 0; q < 3; q++) { cf[q] += h.c[q] * (h.A - h.S); cs[q] += h.c[q] * h.S; } cf[3] += h.A - h.S; cs[3] += h.S; }
    let st = 2, col = rgb(fr[k]); if (A) { st = K.indexOf(Math.max(...K)); const c = S > A * 0.5 ? cs : cf; col = c.slice(0, 3).map(q => q / c[3]); } const e = S > 0 ? Math.max(0.4, Math.min(1, E / S)) : 1, c5 = (Math.round(col[0]) >> 3) << 11 | (Math.round(col[1]) >> 2) << 5 | Math.round(col[2]) >> 3;
    out.push(st | Math.round((A ? S / A : 0) * 15) << 4, Math.round((S ? R / S : 0) * 15) | Math.round((e - 0.4) / 0.6 * 15) << 4, c5 & 255, c5 >> 8); n++;
  }
}
const J = Buffer.from(JSON.stringify(idx)), head = Buffer.alloc(4); head.writeUInt32LE(J.length); const z = zlib.gzipSync(Buffer.concat([head, J, Buffer.from(out)]), { level: 9 }); fs.writeFileSync(D + 'farlook.bin', z); console.log(n, 'blocks', hit, 'with houses', z.length >> 10, 'KB');
// ── Trees ──
const TALL = [4, 7, 10, 13, 16, 19, 23, 28], tx = {}, tb = []; let at = 0, all = 0, sq = 0;
for (const f of new Set(fs.readdirSync(D + 't2').filter(f => f.endsWith('.bct')).map(f => f.slice(0, -4).split('_').map(v => Math.floor(v / 2)).join('_')).sort())) {
  const [i, j] = f.split('_').map(Number); if (i < -30) continue; const C = new Map();
  for (let q = 0; q < 4; q++) { const p = `${D}t2/${i * 2 + (q & 1)}_${j * 2 + (q >> 1)}.bct`; if (!fs.existsSync(p)) continue; const T = tile(p), v = T.get('tv'), h = T.get('th'), c = T.get('tc'), g = T.get('tg'), ox = 250 + (q & 1) * 500, oz = 250 + (q >> 1) * 500; for (let k = 0; k < g.length; k++) { const x = v[k * 2] + ox, z = v[k * 2 + 1] + oz, H = h[k] / 5; if (x < 0 || z < 0 || x >= 1000 || z >= 1000 || H < 5) continue; all++; const m = Math.floor(z / 25) * 40 + Math.floor(x / 25), o = C.get(m) || C.set(m, { x: 0, z: 0, h: 0, a: 0, n: 0, g: g[k], b: 0 }).get(m), w = Math.max(16, c[k]) ** 2; o.x += x * w; o.z += z * w; o.h += H * w; o.a += w; o.n++; if (w > o.b) { o.b = w; o.g = g[k]; } } }
  if (!C.size) continue; const mask = Buffer.alloc(200), B = []; for (const m of [...C.keys()].sort((a, b) => a - b)) { const o = C.get(m), x = o.x / o.a - m % 40 * 25, z = o.z / o.a - Math.floor(m / 40) * 25, H = o.h / o.a; let t = 0; for (let k = 1; k < 8; k++) if (Math.abs(TALL[k] - H) < Math.abs(TALL[t] - H)) t = k; mask[m >> 3] |= 1 << (m & 7); B.push(Math.min(15, Math.floor(x / 25 * 16)) | Math.min(15, Math.floor(z / 25 * 16)) << 4, Math.min(15, o.g) | t << 4 | (Math.sqrt(o.a) > 105 ? 128 : 0)); sq++; }
  tx[`${i}_${j}`] = at; tb.push(mask, Buffer.from(B)); at += 200 + B.length;
}
{ const J = Buffer.from(JSON.stringify(tx)), head = Buffer.alloc(4); head.writeUInt32LE(J.length); const z = zlib.gzipSync(Buffer.concat([head, J, ...tb]), { level: 9 }); fs.writeFileSync(D + 'fartrees.bin', z); console.log(all, 'trees', sq, 'squares', z.length >> 10, 'KB'); }
