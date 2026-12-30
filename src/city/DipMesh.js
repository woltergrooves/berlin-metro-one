// Berlin Life — DipMesh (30 Dec 2026, roadmap 44): the sunken pieces of the A100 in one tile (runs in CityWorker; depths from Dips.js).
// The ground is painted flat; where the motorway lies lower it is left open and you look down on the road and its walls. Streets that cross stay up as the deck of a bridge.
//   → { tex: 500×500 (255 = no ground), isOpen(x, z), mesh: { p, q, s, i }, lines: [[x0, z0, x1, z1, level, rail] …] }
// level: 0 = stops everybody, 1 = only who is down there (the wall under a deck), 2 = only who is up here (the edge of a deck). rail: 1 = a railing is drawn on it.
// aS of the mesh: 1 concrete, 2 underside of a deck, 3 road, 4 paint, 5 lamps in the tunnel.
import { Dips } from './Dips.js';
const N = 500, S = 2, UNDER = -0.95, CASE = { 1: [[3, 2]], 2: [[2, 1]], 3: [[3, 1]], 4: [[1, 0]], 5: [[3, 0], [1, 2]], 6: [[2, 0]], 7: [[3, 0]], 8: [[0, 3]], 9: [[0, 2]], 10: [[0, 1], [2, 3]], 11: [[0, 1]], 12: [[1, 3]], 13: [[1, 2]], 14: [[2, 3]] };
/** The line where f goes through 0.5, over the whole tile: [[x0, z0, x1, z1, nx, nz] …], n = to the side where f is bigger. */
function contour(f) {
  const G = N / S + 1, V = new Float32Array(G * G), out = []; for (let z = 0; z < G; z++) for (let x = 0; x < G; x++) V[z * G + x] = f(x * S, z * S);
  for (let z = 0; z < G - 1; z++) for (let x = 0; x < G - 1; x++) {
    const k0 = z * G + x, a = V[k0], b = V[k0 + 1], c = V[k0 + G + 1], d = V[k0 + G], k = (a > 0.5 ? 8 : 0) | (b > 0.5 ? 4 : 0) | (c > 0.5 ? 2 : 0) | (d > 0.5 ? 1 : 0), L = CASE[k]; if (!L) continue;
    const t = (u, w) => S * Math.max(0.02, Math.min(0.98, (0.5 - u) / (w - u || 1))), X = x * S, Z = z * S, P = [[X + t(a, b), Z], [X + S, Z + t(b, c)], [X + t(d, c), Z + S], [X, Z + t(a, d)]];
    for (const [i, j] of L) { const p = P[i], q = P[j], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 0.05) continue; let nx = -(q[1] - p[1]) / l, nz = (q[0] - p[0]) / l; const mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2; if (f(mx + nx * 0.4, mz + nz * 0.4) < f(mx - nx * 0.4, mz - nz * 0.4)) { nx = -nx; nz = -nz; } out.push([p[0], p[1], q[0], q[1], nx, nz]); }
  } return out;
}
/** edges = the motorway in this tile: [[lanes, [x, z, x, z …]] …], metres from the middle of the tile */
export function dipTile(ti, tj, edges = []) {
  if (!Dips.has(ti, tj)) return null; const X = ti * N, Z = tj * N, road = (x, z) => Dips.road(X + x, Z + z), over = (x, z) => Dips.over(X + x, Z + z), bed = (x, z) => Dips.bed(X + x, Z + z);
  const tex = new Uint8Array(N * N); let any = 0; for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) { const r = road(x + 0.5, z + 0.5); if (r <= 0) continue; const v = Math.min(r, 1 - over(x + 0.5, z + 0.5)); tex[z * N + x] = v * 255; if (v > 0.5) any++; }
  const m = { p: [], q: [], s: [], i: [] }, v = (x, y, z, nx, ny, nz, s) => { m.p.push(x - 250, y, z - 250); m.q.push(nx * 127, ny * 127, nz * 127, 0); return m.s.push(s) - 1; }, face = (l, y0a, y0b, y1) => { const a = v(l[0], y0a, l[1], l[4], 0, l[5], 1), b = v(l[2], y0b, l[3], l[4], 0, l[5], 1), c = v(l[2], y1, l[3], l[4], 0, l[5], 1), d = v(l[0], y1, l[1], l[4], 0, l[5], 1), turn = (l[2] - l[0]) * l[5] - (l[3] - l[1]) * l[4]; if (turn > 0) m.i.push(a, b, c, a, c, d); else m.i.push(a, c, b, a, d, c); };
  // the road: a net of 4 m that goes on a little behind the walls
  const G = N / 4 + 1, id = new Int32Array(G * G).fill(-1), vert = (x, z) => { const k = z * G + x; if (id[k] < 0) id[k] = v(x * 4, -bed(x * 4, z * 4), z * 4, 0, 1, 0, 3); return id[k]; };
  for (let z = 0; z < G - 1; z++) for (let x = 0; x < G - 1; x++) { let on = false; for (let a = 0; a <= 4 && !on; a += 2) for (let b = 0; b <= 4 && !on; b += 2) on = road(x * 4 + a, z * 4 + b) > 0.02; if (!on) continue; const a = vert(x, z), b = vert(x + 1, z), c = vert(x + 1, z + 1), d = vert(x, z + 1); m.i.push(a, d, c, a, c, b); }
  // walls beside the road, and the edge of every deck
  const lines = []; for (const l of contour(road)) { const mx = (l[0] + l[2]) / 2, mz = (l[1] + l[3]) / 2, d = bed(mx + l[4] * 0.6, mz + l[5] * 0.6), up = over(mx + l[4] * 0.6, mz + l[5] * 0.6) > 0.5; if (d < 0.08) continue; const gate = Dips.gate(X + mx, Z + mz); face(l, -bed(l[0], l[1]) - 0.4, -bed(l[2], l[3]) - 0.4, up ? UNDER : 0.02); if (d > 0.25 && !gate) lines.push([l[0] - 250, l[1] - 250, l[2] - 250, l[3] - 250, up ? 1 : 0, up ? 0 : 1]); }
  for (const l of contour((x, z) => Math.min(over(x, z), road(x, z) > 0.4 ? 1 : 0))) { const mx = (l[0] + l[2]) / 2, mz = (l[1] + l[3]) / 2; if (road(mx - l[4], mz - l[5]) < 0.5 || Dips.gate(X + mx, Z + mz)) continue; const o = [l[0], l[1], l[2], l[3], -l[4], -l[5]]; face(o, UNDER, UNDER, 0.04); lines.push([l[0] - 250, l[1] - 250, l[2] - 250, l[3] - 250, 2, 1]); }
  for (let z = 1; z < N; z += 2) { let run = -1; for (let x = 0; x <= N; x += 2) { const on = x < N && [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]].some(([a, b]) => road(x + 1 + a, z + b) > 0.3 && over(x + 1 + a, z + b) > 0.4); if (on && run < 0) run = x; if (run >= 0 && (!on || x - run >= 20)) { const a = v(run, UNDER, z - 1, 0, -1, 0, 2), b = v(x, UNDER, z - 1, 0, -1, 0, 2), c = v(x, UNDER, z + 1, 0, -1, 0, 2), d = v(run, UNDER, z + 1, 0, -1, 0, 2); m.i.push(a, b, c, a, c, d); run = on ? x : -1; } } }   // 20 m at most: every corner goes up with the hills by itself
  // paint: a line on both sides, 6 m of line and 12 m of nothing between the lanes
  const inside = Dips.tunnel.map(([n, ...P]) => [Math.max(2, n), P.map((q, i) => q - (i % 2 ? Z : X) - 250), true]);
  for (const [n, P, tun] of [...edges.map(e => [...e, false]), ...inside]) {
    const w = n * 3.5, off = [[-w / 2 + 0.25, 0], [w / 2 - 0.25, 0]]; for (let k = 1; k < n; k++) off.push([-w / 2 + k * 3.5, 1]); let s = 0;
    for (let i = 2; i < P.length; i += 2) { const x0 = P[i - 2] + 250, z0 = P[i - 1] + 250, L = Math.hypot(P[i] + 250 - x0, P[i + 1] + 250 - z0); if (L < 0.05) continue; const ux = (P[i] + 250 - x0) / L, uz = (P[i + 1] + 250 - z0) / L, q = Math.max(1, Math.round(L / 3));
      for (let k = 0; k < q; k++) { const a = L * k / q, b = L * (k + 1) / q, xa = x0 + ux * a, za = z0 + uz * a, xb = x0 + ux * b, zb = z0 + uz * b; if (road((xa + xb) / 2, (za + zb) / 2) < 0.7 || tun && !((xa + xb) / 2 >= 0 && (xa + xb) / 2 < N && (za + zb) / 2 >= 0 && (za + zb) / 2 < N)) continue;
        if (tun && k % 6 === 0 && over((xa + xb) / 2, (za + zb) / 2) > 0.6) for (const o of [-1.8, 1.8]) { const t = (x, z, h) => v(x - uz * h, UNDER - 0.04, z + ux * h, 0, -1, 0, 5), A = t(xa, za, o - 0.14), B = t(xb, zb, o - 0.14), C = t(xb, zb, o + 0.14), D = t(xa, za, o + 0.14); m.i.push(A, B, C, A, C, D); }   // lamps on the ceiling
        for (const [o, dash] of off) { if (dash && (s + a) % 18 > 6) continue; const e = 0.08, t = (x, z, h) => v(x - uz * h, -bed(x - uz * h, z + ux * h) + 0.03, z + ux * h, 0, 1, 0, 4), A = t(xa, za, o - e), B = t(xb, zb, o - e), C = t(xb, zb, o + e), D = t(xa, za, o + e); m.i.push(A, C, B, A, D, C); } } s += L; }
  }
  if (!any && !lines.length) return null; const cl = q => Math.max(0, Math.min(N - 1, Math.floor(q + 250)));
  return { tex, lines, isOpen: (x, z) => tex[cl(z) * N + cl(x)] > 127, isIn: (x, z) => road(x + 250, z + 250) > 0.5, isDeck: (x, z) => [0, 2.5, -2.5].some(a => over(x + 250 + a, z + 250) > 0.4 || over(x + 250, z + 250 + a) > 0.4), mesh: { p: new Float32Array(m.p), q: new Int8Array(m.q), s: new Float32Array(m.s), i: m.s.length > 65535 ? new Uint32Array(m.i) : new Uint16Array(m.i) } };
}
