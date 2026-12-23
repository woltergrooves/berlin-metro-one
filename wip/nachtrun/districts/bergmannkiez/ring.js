// Berlin Life — bergmannkiez/ring: Chamissoplatz, laid out in the 1880s: the stucco houses on all four sides, each on its own surveyed outline and with its own roof (survey.js).
// Fronts: own drawing in the manner of these houses (ground floor with joints, ledges, gables over the windows of the best floor, iron balconies), every house its own colour and rhythm.
// The house with number 6 (blocks 179, 178, 218, 220, 484) is hollow: what is inside it and behind it stands in haus.js.
import { ORIGIN, RING } from './survey.js';
import { Kits, stuck, yardside, roofs, plane, sheet, bump, rnd } from './lib.js';

/** Where a shop or a pub really is (OpenStreetMap): the front gets a shop window there. */
const SHOPS = [[-1274.9, 3404.6], [-1277.8, 3424], [-1280.4, 3439], [-1196.9, 3452.6], [-1198.6, 3458.4], [-1199.4, 3462.4], [-1192.3, 3396.4], [-1161.3, 3430], [-1258.5, 3507.8], [-1241.5, 3512.3], [-1226.1, 3514.5], [-1212.1, 3514.2], [-1180.3, 3496.1], [-1168.8, 3491.8], [-1161.2, 3401.5]];
/** Block: colour of the wall, of the ground floor, of the stucco, style of the windows, which bays have balconies, roof, wood of the gate. */
const LOOK = {
  '649n': ['#dccba2', '#c7b48b', '#efe6d0', 1, [1], '#7a4b3b', '#4c3220'], '564n': ['#cfc8b8', '#b5ad9b', '#ebe6da', 0, [1, 4], '#5d5a58', '#3d4a40'], '479n': ['#e6d3b1', '#cdb78f', '#f2ead8', 2, [1], '#6f4437', '#5a3a24'], '515n': ['#c9b48e', '#a9946c', '#e6dabd', 1, [2], '#5c5450', '#33261c'], '507n': ['#e9e2d0', '#cfc6b1', '#f6f2e6', 0, [1, 4], '#74483a', '#5a3a24'], '471n': ['#d9b98f', '#bd9c70', '#efdfc2', 2, [2], '#5d5a58', '#46301f'], '723n': ['#c3c6b4', '#a7aa97', '#e5e6d8', 1, [1, 3], '#7a4b3b', '#2f3f38'],
  '70n': ['#e2d2a8', '#c8b688', '#f3ebd3', 0, [1, 3, 5], '#6a4338', '#4c3220'], '199n': ['#d3c3ad', '#b6a58d', '#ece2d1', 1, [1, 3], '#5a5653', '#3a2a1c'], '179n': ['#dfc48c', '#bfa36c', '#f1e5c6', 0, [1, 3], '#5a5653', '#5a3a24'], '880n': ['#cdc6b6', '#b0a896', '#ebe6d9', 2, [2, 5], '#74483a', '#44301e'],
  '127n': ['#e8dcc0', '#cbbd9c', '#f5eedd', 1, [2, 5], '#6d463a', '#4a3a2a'], '305n': ['#d6b7a0', '#b9977e', '#eeddcf', 0, [1, 3], '#5d5a58', '#3c2a1e'], '68n': ['#dcd0a6', '#bfb185', '#f0e8cd', 2, [2], '#7a4b3b', '#2d3b34'], '940n': ['#c8bfae', '#aaa08d', '#e7e0d2', 0, [1, 4], '#5b5450', '#5a3a24'],
  '320s': ['#e3cfa2', '#c6b080', '#f2e8cc', 0, [1, 3], '#6f4437', '#4c3220'], '52s': ['#cbcabf', '#aeada1', '#e9e8df', 1, [1, 4], '#5d5a58', '#3a2a1c'], '93s': ['#dcbb95', '#bf9d75', '#f0e1c9', 2, [2], '#74483a', '#2f3f38'], '229s': ['#ebe3cc', '#d0c6ab', '#f7f2e3', 1, [1, 2], '#5a5653', '#5a3a24'], '333s': ['#c7b592', '#a99671', '#e5dabf', 0, [2], '#6d463a', '#46301f'], '412s': ['#d9d2c2', '#bcb4a2', '#efeadf', 1, [1, 4, 7], '#5d5a58', '#3d2c1d'],
};
/** Blocks whose walls (not the roof) are made in haus.js. */
const OWN = new Set(['178n', '218n', '219n', '220n', '483n', '484n']);

/** Streets fronts with their bays: [A left, B right, kinds, number of bays], also used for the walls you bump into. */
export function build(side, X, Z, g) {
  const K = new Kits(X, Z), at = (x, z) => [x / 10 + ORIGIN[0] - X, z / 10 + ORIGIN[1] - Z], doors = [];
  for (const [id, walls, roof] of RING[side]) { const o = LOOK[id] || ['#cbbf9f', '#ae9f7a', '#e6dcc0', 2, [], '#5d5450', '#4c3220'], [col, low, trim, style, bays, tile, wood] = o; let gate = 0, k = 0;
    if (!OWN.has(id)) for (const [lo, hi, flags, ...p] of walls) { if (id === '179n' && flags[0] === '1') continue; const n = flags.length, y0 = lo / 10, h = hi / 10; let i = 0;
      while (i < n) { let e = i + 1; const f = flags[i], dir = j => Math.atan2(p[j * 2 + 3] - p[j * 2 + 1], p[j * 2 + 2] - p[j * 2]); while (e < n && flags[e] === f && Math.abs(Math.atan2(Math.sin(dir(e) - dir(i)), Math.cos(dir(e) - dir(i)))) < 0.04) e++; const B = at(p[i * 2], p[i * 2 + 1]), A = at(p[e * 2], p[e * 2 + 1]), L = Math.hypot(B[0] - A[0], B[1] - A[1]); i = e; if (L < 0.12) continue;
        if (f === '0' && y0 < 0.5 && L > 1.1) { const N = L < 3.4 ? 1 : Math.round((L - 0.4) / 3.05), b = L / N, W = plane(A, B), kinds = []; if (L > 9) for (let q = 0; q < N; q++) { const m = W.P((q + 0.5) * b, 0), s = SHOPS.some(([x, z]) => Math.hypot(x - X - m[0], z - Z - m[2]) < b * 0.62 + 0.4); kinds[q] = s ? 'shop' : 'win'; }
          if (L > 9 && !gate) { let q = id === '179n' ? 3 : Math.floor(N / 2); if (kinds[q] === 'shop') q = kinds.findIndex(w => w === 'win'); if (q >= 0) kinds[q] = id === '179n' ? 'open' : 'gate'; gate = 1; } const cut = L < 3.4;
          stuck(K, A, B, { h, col, low, trim, style: cut ? 2 : style, kinds, n: N, wood, shop: ['#3b4a3c', '#5a2f2a', '#2f3f52', '#4a3a2a'][(k + id.charCodeAt(0)) % 4], seed: k++ + id.charCodeAt(1), balc: cut ? undefined : (q, j) => bays.includes(q) && j < 4 && (j < 3 || style === 1) }); }
        else if (f === '0') { const W = plane(A, B); sheet(K.s, trim, W, 0, L, y0, h, 0.02); bump(K.s, trim, W, 0, L, h - 0.12, h, 0.12); } else yardside(K, A, B, { h, y0, col: ['#cbc0a5', '#c3b79b', '#d0c6ae'][k++ % 3], dark: null }); } }
    if (id !== '218n' && id !== '219n') roofs(K.s, roof, X, Z, { roof: tile }); void doors; }
  // chimneys along the ridges, as on every one of these roofs
  for (const [id, , roof] of RING[side]) { const top = roof.filter(r => r[0] === 0).flatMap(r => { const q = []; for (let i = 1; i < r.length; i += 3) q.push([r[i], r[i + 1], r[i + 2]]); return q; }).sort((a, b) => b[2] - a[2]).slice(0, 4); if (!LOOK[id] || top.length < 2 || id === '179n') continue; const [a, b] = [top[0], top[top.length - 1]]; for (const t of [0.22, 0.72]) { const [x, z] = at(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); K.s.box('#8f5a48', 1.5, 1.7, 0.55, x, top[0][2] / 10 - 0.5, z, -0.19).box('#a89c8a', 1.6, 0.12, 0.65, x, top[0][2] / 10 + 1.2, z, -0.19); if (rnd(x, z) > 0.4) for (const u of [-0.45, 0, 0.45]) K.s.cyl('#7a4b3b', 0.11, 0.1, 0.4, x + u, top[0][2] / 10 + 1.3, z - u * 0.19, 7); } }
  if (g) K.into(g); return K;
}
/** The walls you bump into where the survey houses are gone: [x0, z0, x1, z1] in city metres. gate: the opening of number 6 stays free. */
export const SOLID = () => Object.values(RING).flat().flatMap(([id, walls]) => walls.filter(w => w[0] < 5).flatMap(([, , flags, ...p]) => [...flags].map((_, i) => [p[i * 2] / 10 + ORIGIN[0], p[i * 2 + 1] / 10 + ORIGIN[1], p[i * 2 + 2] / 10 + ORIGIN[0], p[i * 2 + 3] / 10 + ORIGIN[1]]).filter(q => id && Math.hypot(q[2] - q[0], q[3] - q[1]) > 0.1)));

const mark = (n, side, x, z) => ({ n, x, z, yaw: 0, far: 900, near: 1, make: g => { build(side, x, z, g); } });
export const RINGMARKS = [mark('Chamissoplatz, Nordseite', 'N', -1230, 3384), mark('Chamissoplatz, Westseite', 'W', -1283, 3438), mark('Chamissoplatz, Südseite', 'S', -1222, 3518)];
export const EAST = [-1190, 3460];
