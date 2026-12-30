// Can you walk from the street onto the stairs of every station? node tools/street/entry.mjs [part of a name]   (±2 min for all 778; two are known to be shut: Zoologischer Garten 15, Augsburger Straße 3)
import { S, around, repo } from './tiles.mjs'; import fs from 'node:fs';
const { CityStations } = await import(repo + '/src/city/CityStations.js'), { DATA } = await import(repo + '/src/city/OpenStations.js'); await DATA.ready;
const st = Object.create(CityStations.prototype); Object.assign(st, { stream: S, live: new Map(), places: JSON.parse(fs.readFileSync(repo + '/public/assets/city/stations.json')) }); st.entries = st.places.flatMap(p => p.e.map((e, i) => ({ place: p, i, x: e[0], z: e[1], dir: e[2], up: !!e[3], w: e[5], s: 0 }))); st.raise(); S.stairs = st.entries;
const only = process.argv[2]; let bad = 0, n = 0; const L = st.entries.filter(e => !e.walk && (!only || e.place.n.includes(only))).sort((a, b) => Math.floor(a.x / 500) - Math.floor(b.x / 500) || a.z - b.z);
for (const e of L) {
  if (S.tiles.size > 14) S.tiles.clear(); await around(e.x, e.z, 45); st.settle(e); st.walls(e); n++; const c = Math.cos(e.dir), s = Math.sin(e.dir), goal = (x, z) => { const dx = x - e.x, dz = z - e.z, a = dx * c + dz * s, b = -dx * s + dz * c; return e.up ? Math.hypot(dx, dz) < 1.7 : a > 3.9 && a < 5.6 && Math.abs(b) < e.w / 2 + 0.2; };
  // backwards: from the stairs out, 14 m away on something you can stand on
  const go = over => { const D = 0.4, seen = new Set(), k = (i, j) => i * 1000 + j, sx = e.up ? e.x : e.x + c * 4.2, sz = e.up ? e.z : e.z + s * 4.2, Q = [[0, 0]]; seen.add(0); while (Q.length) { const [i, j] = Q.shift(), x = sx + i * D, z = sz + j * D; if (Math.hypot(x - e.x, z - e.z) > 14) return true; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = k(i + a, j + b); if (seen.has(q)) continue; const u = sx + (i + a) * D, v = sz + (j + b) * D, r = S.resolve(x, z, u, v, 0.3, over); if (Math.hypot(r[0] - u, r[1] - v) > 0.15) continue; seen.add(q); Q.push([i + a, j + b]); } } return false; };
  void goal; if (!go(0)) { bad++; console.log(go(0.95) ? 'jump' : 'SHUT', e.place.n, e.i, e.x.toFixed(0), e.z.toFixed(0), e.up ? 'up' : 'down'); }
}
console.log('entrances', n, 'shut', bad);
process.exit(bad > 2 ? 1 : 0);
