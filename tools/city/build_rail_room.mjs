// Berlin Life — room for the railway: where trains in the open city would drive through a wall of the official building model.
//   node tools/city/build_rail_room.mjs     adds key "v" to public/assets/city/p/<i>_<j>.json, used by src/city/CityWorker.js:
//   a  blocks that are the viaduct itself (the survey counts the arches as houses): left out, CityRail.js builds the arches under the track
//   h  [block, height in dm]: halls of stations on a steel viaduct: they begin at the height of the deck, the street under them is free
//   o  [number of the wall piece, from, to (dm along the wall), bottom, top (dm)]: openings where a track goes through a wall
// Run it after build_places.py, build_rails*.py or new tiles.
import fs from 'node:fs'; import zlib from 'node:zlib'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const base = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../public/assets/city/'), Tile = new Function('return ' + fs.readFileSync(base + '../../../tools/district/blocks.mjs', 'utf8').match(/class Tile \{.*\n/)[0])(), un = b => (b[0] === 0x1f ? zlib.gunzipSync(b) : b);
// ── Tracks: { kind 0 U-Bahn, 1 and 2 S-Bahn and railway, 4 tram; p: [x, z, height] } ──
const T0 = []; {
  const b = new Uint8Array(un(fs.readFileSync(base + 'rails_0.bct'))), n = new DataView(b.buffer, b.byteOffset).getUint32(0, true), m = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))).s, B = b.subarray(4 + n), u1 = k => B.subarray(m[k][2], m[k][2] + m[k][3]), d2 = k => { const [, c, o, l] = m[k], h = l >> 1, a = new Int32Array(c * 2); for (let w = 0; w < 2; w++) { let v = 0; for (let i = 0; i < c; i++) { const j = w * c + i; v = (v + (B[o + j] | B[o + h + j] << 8)) << 16 >> 16; a[i * 2 + w] = v; } } return a; }, K = u1('k'), N = u1('n'), O = d2('o'), V = d2('v'), H = u1('h');
  for (let k = 0, o = 0; k < K.length; k++) { const p = []; for (let i = 0; i < N[k]; i++, o++) p.push([V[o * 2] / 40 + O[k * 2], V[o * 2 + 1] / 40 + O[k * 2 + 1], H[o] / 20]); T0.push({ kind: K[k] & 3, p }); }
  for (const [kind, , q] of JSON.parse(fs.readFileSync(base + 'rails_1.json'))) { const p = []; for (let i = 0; i < q.length; i += 3) p.push([q[i] / 10, q[i + 1] / 10, q[i + 2] / 10]); T0.push({ kind: kind === 3 ? 0 : kind, p }); }
  for (const l of JSON.parse(fs.readFileSync(base + 'lines.json'))) { if (l.k === 'b') continue; const p = []; let x = 0, z = 0; for (let i = 0; i < l.x.length; i++) { x += l.x[i]; z += l.z[i]; p.push([x / 10, z / 10, l.h ? l.h[i] / 10 : 0]); } T0.push({ kind: l.k === 'u' ? 0 : l.k === 'l' ? 1 : 4, train: 1, p }); }
}
const EL = new Map(), near = (x, z) => EL.get(Math.floor(x) * 65536 + Math.floor(z)), G = new Map();   // EL: within 5.5 m of an elevated track; G: pieces of track per 50 m
for (const w of T0) for (let a = 1; a < w.p.length; a++) {
  const p = w.p[a - 1], q = w.p[a]; if (p[2] < -0.05 || q[2] < -0.05) continue; const L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.ceil(L)), cells = new Set();
  for (let c = 0; c <= n; c++) { const f = c / n, x = p[0] + (q[0] - p[0]) * f, z = p[1] + (q[1] - p[1]) * f, y = p[2] + (q[2] - p[2]) * f; cells.add(Math.floor(x / 50) * 4096 + Math.floor(z / 50)); if (y >= 3 && !w.train) for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) if (i * i + j * j <= 30) EL.set(Math.floor(x + i) * 65536 + Math.floor(z + j), Math.round(y * 10) * 10 + w.kind); }
  for (const c of cells) (G.get(c) || G.set(c, []).get(c)).push([p, q, w.kind]);
}
let nt = 0; const sum = { a: 0, h: 0, o: 0 };
for (const f of fs.readdirSync(base + 't2')) {
  if (!f.endsWith('.bct')) continue; const [i, j] = f.slice(0, -4).split('_').map(Number), X = (i + 0.5) * 500, Z = (j + 0.5) * 500, file = `${base}p/${i}_${j}.json`; if (!fs.existsSync(file)) continue; let any = false; for (let a = -1; a <= 10 && !any; a++) for (let b = -1; b <= 10; b++) if (G.has((i * 10 + a) * 4096 + j * 10 + b)) { any = true; break; }
  const D = JSON.parse(fs.readFileSync(file, 'utf8')); delete D.v; if (any) {
    const T = new Tile(un(fs.readFileSync(base + 't2/' + f))), wn = T.get('wn'), wb = T.get('wb'), wv = T.get('wv'), wy = T.get('wy'), bh = T.get('bh'), R = new Map(), nc = wn.length, v = { a: [], h: [], o: [] }, deck = new Map(), away = new Set();
    for (let c = 0, o = 0; c < nc; c++) { const q = []; for (let a = 0; a <= wn[c]; a++, o++) q.push([wv[o * 2] + X, wv[o * 2 + 1] + Z]); if (wy[c] / 20 < 2.5) (R.get(wb[c]) || R.set(wb[c], []).get(wb[c])).push(q); }
    for (const [b, rings] of R) {   // how much of the block lies under tracks
      let z0 = 1e9, z1 = -1e9, some = false; for (const q of rings) for (const p of q) { z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); if (near(p[0], p[1])) some = true; } if (!some) { let hit = false; for (const q of rings) if (near((q[0][0] + q[q.length >> 1][0]) / 2, (q[0][1] + q[q.length >> 1][1]) / 2)) hit = true; if (!hit) continue; }
      let A = 0, N = 0, sy = 0; const kd = {}; for (let z = Math.floor(z0) + 0.5; z < z1; z++) { const S = []; for (const q of rings) for (let a = 1; a < q.length; a++) { const s = q[a - 1], e = q[a]; if (s[1] > z !== e[1] > z) S.push(s[0] + (e[0] - s[0]) * (z - s[1]) / (e[1] - s[1])); } S.sort((s, e) => s - e); for (let q = 0; q + 1 < S.length; q += 2) for (let x = Math.ceil(S[q] - 0.5) + 0.5; x < S[q + 1]; x++) { A++; const h = near(x, z); if (h !== undefined) { N++; sy += Math.floor(h / 10) / 10; const k = h % 10; kd[k] = (kd[k] || 0) + 1; } } }
      if (!N) continue; const y = sy / N, H = bh[b] / 20, r = N / A, u = (kd[0] || 0) > N * 0.6; if (H < y - 1.2) continue; if (r >= 0.6 && H <= y + (u ? 2.6 : 4.6)) { v.a.push(b); away.add(b); } else if (u && r >= 0.62 && H < 32) { const d = Math.round((y - 1.1) * 10); v.h.push([b, d]); deck.set(b, d / 10); }
    }
    for (let c = 0, o = 0, e = 0; c < nc; c++, o++) for (let a = 0; a < wn[c]; a++, e++, o++) {
      const b = wb[c]; if (away.has(b)) continue; const y0 = Math.max(wy[c] / 20, deck.get(b) ?? -9), y1 = wy[nc + c] / 20, x0 = wv[o * 2] + X, z0 = wv[o * 2 + 1] + Z, x1 = wv[o * 2 + 2] + X, z1 = wv[o * 2 + 3] + Z, L = Math.hypot(x1 - x0, z1 - z0); if (L < 0.4 || y1 < y0 + 0.5) continue; const seen = new Set(), S = [];
      for (let q = 0, n = Math.ceil(L / 40) + 1; q <= n; q++) for (const w of G.get(Math.floor((x0 + (x1 - x0) * q / n) / 50) * 4096 + Math.floor((z0 + (z1 - z0) * q / n) / 50)) || []) {
        if (seen.has(w)) continue; seen.add(w); const [p, t, kind] = w, dx = t[0] - p[0], dz = t[1] - p[1], ex = x1 - x0, ez = z1 - z0, den = dx * ez - dz * ex; if (Math.abs(den) < 1e-6) continue; const s = ((x0 - p[0]) * ez - (z0 - p[1]) * ex) / den, m = ((x0 - p[0]) * dz - (z0 - p[1]) * dx) / den; if (s < 0 || s > 1 || m < -0.06 || m > 1.06) continue; const y = p[2] + (t[2] - p[2]) * s; if (y1 < y + 0.1 || y0 > y + 4.4) continue;
        const sin = Math.max(0.35, Math.abs(den) / (Math.hypot(dx, dz) * L)), half = 2.35 / sin; S.push([Math.max(0, m * L - half), Math.min(L, m * L + half), Math.max(0, y - 0.3), y + (kind === 0 ? 4.4 : 5.2)]);
      }
      if (!S.length) continue; S.sort((p, q) => p[0] - q[0]); const M = [S[0]]; for (const s of S.slice(1)) { const l = M.at(-1); if (s[0] < l[1] + 0.8) { l[1] = Math.max(l[1], s[1]); l[2] = Math.min(l[2], s[2]); l[3] = Math.max(l[3], s[3]); } else M.push(s); } for (const s of M) v.o.push([e, ...s.map(q => Math.round(q * 10))]);
    }
    if (v.a.length || v.h.length || v.o.length) { D.v = v; nt++; for (const k in sum) sum[k] += v[k].length; }
  }
  fs.writeFileSync(file, JSON.stringify(D));
}
console.log(nt, 'tiles', sum);
