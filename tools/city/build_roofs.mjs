// Berlin Life — the platforms above the street and the houses that stand on them (1 Jan 2027). Writes src/data/stationRoofs.js.
//   node tools/city/build_roofs.mjs
// The survey measures a platform roof as if it were a house; the city then puts windows in it. Where such an outline lies on a platform that we draw ourselves (CityStations.platforms) it goes, and the platform gets the height of the track beside it.
import fs from 'node:fs'; const { around, tile, S, repo } = await import('../street/tiles.mjs'), { near } = await import('../life/addresses.mjs');
const lines = JSON.parse(fs.readFileSync(repo + '/public/assets/city/lines.json')), seg = new Map(), C = 250, key = (x, z) => Math.floor(x / C) + ',' + Math.floor(z / C), tiles = new Set(), r1 = v => Math.round(v * 10) / 10;
for (const l of lines) { if (l.k === 't') continue; let x = 0, z = 0, a = null; l.x.forEach((d, i) => { x += d; z += l.z[i]; const b = [x / 10, z / 10, l.h[i] / 10]; if (a && Math.max(a[2], b[2]) > 1.2) { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 100) || 1; for (let k = 0; k <= n; k++) { const px = a[0] + (b[0] - a[0]) * k / n, pz = a[1] + (b[1] - a[1]) * k / n, q = key(px, pz); (seg.get(q) || seg.set(q, new Set()).get(q)).add([a, b]); for (const u of [-60, 60]) for (const v of [-60, 60]) tiles.add(Math.floor((px + u) / 500) + ',' + Math.floor((pz + v) / 500)); } } a = b; }); }
const rail = (x, z) => { let bd = 12, h = null; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const [a, b] of seg.get(key(x + i * C, z + j * C)) || []) { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z); if (d < bd) { bd = d; h = a[2] + (b[2] - a[2]) * t; } } return h; };
const inside = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
/** How much of the outline of a house lies on a platform. */
const share = (b, P) => { let all = 0, on = 0; for (let i = 0; i < 400; i++) { const x = b.box[0] + (b.box[2] - b.box[0]) * ((i * 0.618034) % 1), z = b.box[1] + (b.box[3] - b.box[1]) * (i + 0.5) / 400; if (!b.P.some(c => c.length > 3 && inside(c, x, z))) continue; all++; if (inside(P, x, z)) on++; } return all ? on / all : 0; };
// real halls and entrance houses that stay as the survey has them: Bellevue, Hackescher Markt, Friedrichstraße (Hauptbahnhof is too high to count)
const KEEP = [[-4025, -150, 30], [-430, -360, 90], [-1510, -160, 60]], MORE = [[745.6, 590.2], [-3949.3, 4372.8], [-8485.5, 1879.8]];   // over more than one platform: Jannowitzbrücke (gets its own hall), Schöneberg, Westkreuz
const OWN = JSON.parse(fs.readFileSync(repo + '/public/assets/city/platforms.json')), own = (x, z) => OWN.some(s => Math.hypot(s.x - x, s.z - z) < 200 && s.p.some(p => p.s.some(a => { const m = (a[5] + a[6]) / 2; return Math.hypot(a[0] + a[3] * m - x, a[1] + a[4] * m - z) < 8; })));
const H = {}, gone = new Map(MORE.map(m => [m.join(), m])), names = []; let n = 0;
for (const q of [...tiles].sort()) {
  const [i, j] = q.split(',').map(Number), t = await tile(i, j); if (++n % 40 === 0) S.tiles.clear(); if (!t) continue;
  for (const p of t.meta?.pl || []) {
    if (p[1]) continue; const P = []; for (let k = 3; k + 1 < p.length; k += 2) P.push([p[k] / 40 + t.cx, p[k + 1] / 40 + t.cz]); if (P.length < 3) continue; let A = 0; P.forEach((a, k) => { const b = P[(k + 1) % P.length]; A += a[0] * b[1] - b[0] * a[1]; }); if (Math.abs(A) / 2 < 60) continue;
    const cx = P.reduce((s, a) => s + a[0], 0) / P.length, cz = P.reduce((s, a) => s + a[1], 0) / P.length; if (own(cx, cz)) continue; const e = P.map(a => rail(...a)).filter(v => v !== null).sort((a, b) => a - b), h = e.length ? e[e.length >> 1] : p[0] ? 5.6 : 0; if (h < 1.5) { if (p[0]) H[`${Math.round(cx)},${Math.round(cz)}`] = 5.6; continue; }
    H[`${Math.round(cx)},${Math.round(cz)}`] = r1(h); names.push(p[2]); await around(cx, cz, 130);
    for (const b of near(cx, cz, 130)) { const V = b.P.flat(), c = V.reduce((s, a) => [s[0] + a[0] / V.length, s[1] + a[1] / V.length], [0, 0]), f = V.filter(a => inside(P.map(w => { const l = Math.hypot(w[0] - cx, w[1] - cz) || 1; return [w[0] + (w[0] - cx) / l * 1.2, w[1] + (w[1] - cz) / l * 1.2]; }), ...a)).length / V.length; if (b.h > 12.5 || f < 0.5 && share(b, P) < 0.6 || !inside(P, ...c) || KEEP.some(k => Math.hypot(k[0] - c[0], k[1] - c[1]) < k[2])) continue; gone.set(c.map(Math.round).join(), c.map(r1)); }
  }
}
fs.writeFileSync(repo + '/src/data/stationRoofs.js', `// Berlin Life — made by tools/city/build_roofs.mjs, do not edit by hand. PLATFORM: middle of a platform above the street → height of the rails beside it. ROOFED: middles of survey outlines that are really the roof of such a platform.
export const PLATFORM = ${JSON.stringify(H)};
export const ROOFED = ${JSON.stringify([...gone.values()])};
`); console.log(tiles.size, 'tiles ·', Object.keys(H).length, 'platforms ·', gone.size, 'outlines go ·', [...new Set(names)].join(', ')); process.exit(0);
