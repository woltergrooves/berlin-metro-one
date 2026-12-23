// Berlin Life — streets that begin in one tile and run on into the next: the tile files only know them in the tile of their first point.
//   node tools/city/build_roads_more.mjs     adds key "x" to public/assets/city/p/<i>_<j>.json: [class, lanes, one-way, name, width × 2, x z x z … (local, × 4)]
// Used by src/city/RoadLook.js for lane lines and the asphalt of every street. Run it after build_places.py or after new tiles.
import fs from 'node:fs'; import zlib from 'node:zlib'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../public/assets/city/'), blocks = fs.readFileSync(path.join(root, '../../../tools/district/blocks.mjs'), 'utf8'), Tile = new Function('return ' + blocks.match(/class Tile \{.*\n/)[0])(), out = {};
for (const f of fs.readdirSync(root + 't2')) {
  if (!f.endsWith('.bct')) continue; const [i, j] = f.slice(0, -4).split('_').map(Number); let b = fs.readFileSync(root + 't2/' + f); if (b[0] === 0x1f) b = zlib.gunzipSync(b); const T = new Tile(b), gv = T.get('gv'); let k = 0;
  (T.m.g || []).forEach((g, q) => {
    const n = T.m.gi[q].length, P = [], hit = new Set(); for (let a = 0; a < n; a++, k++) P.push([gv[k * 2] + (i + 0.5) * 500, gv[k * 2 + 1] + (j + 0.5) * 500]); if (g[0] > 8) return;
    for (let a = 1; a < n; a++) { const [ax, az] = P[a - 1], [bx, bz] = P[a], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 20)); for (let c = 0; c <= m; c++) hit.add(Math.floor((ax + (bx - ax) * c / m) / 500) + '_' + Math.floor((az + (bz - az) * c / m) / 500)); }
    hit.delete(`${i}_${j}`); for (const h of hit) { const [hi, hj] = h.split('_').map(Number), cx = (hi + 0.5) * 500, cz = (hj + 0.5) * 500, near = a => Math.abs(P[a][0] - cx) < 300 && Math.abs(P[a][1] - cz) < 300; let a0 = 0, a1 = n - 1; while (a0 < n - 2 && !near(a0) && !near(a0 + 1)) a0++; while (a1 > 1 && !near(a1) && !near(a1 - 1)) a1--; (out[h] ||= []).push([g[0], g[1], g[2], T.m.n[g[3]], g[4], ...P.slice(a0, a1 + 1).flatMap(p => [Math.round((p[0] - cx) * 4), Math.round((p[1] - cz) * 4)])]); }
  });
}
let n = 0; for (const [h, x] of Object.entries(out)) { const f = `${root}p/${h}.json`; if (!fs.existsSync(f)) continue; const o = JSON.parse(fs.readFileSync(f, 'utf8')); o.x = x; fs.writeFileSync(f, JSON.stringify(o)); n++; } console.log(n, 'tiles');
