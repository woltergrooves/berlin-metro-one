// Car workshops for the city: node tools/city/build_garages.mjs raw.json      raw.json: tools/city/build_garages.py. Needs the tiles (node scripts/fetch-city.mjs). Writes src/data/repair.js
// For each real workshop: a place for the board beside the road (free, on the side of the house), the edge of the road where your car can stand, the street and the hours.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const log = console.log; console.log = console.info = console.warn = () => {}; const { S, around } = await import('../street/tiles.mjs'); const repo = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const raw = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), N = JSON.parse(fs.readFileSync(repo + '/public/assets/city/map_names.json', 'utf8')), out = [], why = {}, no = k => { why[k] = (why[k] || 0) + 1; };
/** 'Mo-Fr 08:00-17:00; Sa 09:00-13:00' → [[1, 12, 31, 16, 34], [1, 12, 32, 18, 26]] in half hours, or null */
const half = (t, up) => { const [h, m] = t.split(':').map(Number); return up ? Math.ceil((h * 60 + m) / 30) : Math.floor((h * 60 + m) / 30); };
const hours = o => { const m = /Mo-(Fr|Sa) (\d\d?:\d\d)-(\d\d?:\d\d)/.exec(o), s = /(?:^|[;,] ?)Sa (\d\d?:\d\d)-(\d\d?:\d\d)/.exec(o); if (!m) return null; const a = half(m[2]), b = half(m[3], true); if (b - a < 8 || a < 12 || b > 44) return null; const L = [[1, 12, m[1] === 'Sa' ? 63 : 31, a, b]]; if (s && m[1] === 'Fr') L.push([1, 12, 32, half(s[1]), half(s[2], true)]); return L; };
const USUAL = [[1, 12, 31, 16, 36], [1, 12, 32, 18, 26]], sets = [JSON.stringify(USUAL)];
const street = (x, z) => { let b = null, bd = 160; for (const [, sx, sz, , n] of N.s) { const d = Math.hypot(sx - x, sz - z); if (d < bd) { bd = d; b = N.names[n]; } } return b; };
raw.sort((a, b) => (b.s ? 1 : 0) - (a.s ? 1 : 0) || a.x - b.x);
for (const g of raw) {
  if (out.some(q => Math.hypot(q.at[0] - g.x, q.at[1] - g.z) < 170)) { no('next to another'); continue; } for (const k of [...S.tiles.keys()]) if (S.tiles.size > 40) S.tiles.delete(k); await around(g.x, g.z, 100); if (S.nav(g.x, g.z) < 0) { no('outside the city'); continue; }
  // the nearest edge of a road, seen from the house: ground one metre back, road at the point itself
  let e = null; for (let r = 3; r < 80 && !e; r += 1) for (let i = 0; i < 48; i++) { const a = i / 48 * 6.2832, x = g.x + Math.cos(a) * r, z = g.z + Math.sin(a) * r; if (S.nav(x, z) !== 1) continue; e = { x, z }; break; } if (!e) { no('no road'); continue; }
  // the direction of the road there: the way in which the most road lies
  let dir = 0, best = -1; for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI; let n = 0; for (let d = -14; d <= 14; d += 1) if (S.nav(e.x + Math.cos(a) * d, e.z + Math.sin(a) * d) === 1) n++; if (n > best) { best = n; dir = a; } }
  let nx = -Math.sin(dir), nz = Math.cos(dir); if ((g.x - e.x) * nx + (g.z - e.z) * nz < 0) { nx = -nx; nz = -nz; }   // n: from the road to the house
  let spot = null; for (const along of [0, 3, -3, 6, -6, 9, -9, 13, -13, 18, -18, 24, -24]) { const ex = e.x + Math.cos(dir) * along, ez = e.z + Math.sin(dir) * along; for (let d = -4; d < 12 && !spot; d += 0.5) { if (S.nav(ex + nx * d, ez + nz * d) !== 1 || S.nav(ex + nx * (d + 0.5), ez + nz * (d + 0.5)) === 1) continue; for (const back of [1.5, 2, 2.6, 3.2]) { const x = ex + nx * (d + back), z = ez + nz * (d + back), n = S.nav(x, z); if ((n === 2 || n === 0 || n === 5) && S.free(x, z, 0.9)) { spot = { x, z, bx: ex + nx * (d - 1.1), bz: ez + nz * (d - 1.1) }; break; } } } if (spot) break; } if (!spot) { no('no free spot'); continue; }
  if (Math.hypot(spot.x - g.x, spot.z - g.z) > 85) { no('too far from the house'); continue; } const name = g.s ? `${g.s} ${/^\d+[a-zA-Z]?$/.test(g.h) ? g.h : ''}`.trim() : street(spot.x, spot.z); if (!name) { no('no street'); continue; }
  const h = JSON.stringify(hours(g.o) || USUAL); let i = sets.indexOf(h); if (i < 0) i = sets.push(h) - 1; const r1 = v => Math.round(v * 10) / 10; out.push({ at: [g.x, g.z], real: !!hours(g.o), row: [r1(spot.x), r1(spot.z), Math.round(Math.atan2(-nx, -nz) * 100) / 100, r1(spot.bx), r1(spot.bz), Math.round(dir * 100) / 100, name, i] });
}
out.sort((a, b) => a.row[0] - b.row[0]);
fs.writeFileSync(repo + '/src/data/repair.js', `// Berlin Life — data/repair: ${out.length} real car workshops of Berlin (OpenStreetMap, ODbL; December 2026). Made by tools/city/build_garages.mjs, do not edit. City metres.\n// [x, z, towards the road, where a car stands: x, z, direction, street, hours (a number in OPEN)]\nexport const OPEN = [${sets.join(', ')}];\nexport const REPAIRS = [\n${out.map(q => '  ' + JSON.stringify(q.row)).join(',\n')},\n];\n`);
log(out.length, 'workshops,', out.filter(q => q.real).length, 'with their real hours,', sets.length, 'kinds of hours; left out:', why); process.exit(0);
