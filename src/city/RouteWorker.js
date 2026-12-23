// Berlin Life — RouteWorker (23 Dec 2026): the way through Berlin over its real streets and paths (OpenStreetMap; tools/city/build_ways.py), away from the
// drawing so that nothing stutters. In: { id, base, ax, az, bx, bz, mode: 'foot' | 'bike' | 'car' }. Out: { id, P: [x, z, …], K: [kind of the piece that ends at point n, …] } or { id, P: null }.
const S = 2000, Q = 4, tiles = new Map(); let list = null;
async function tile(base, k) {
  let t = tiles.get(k); if (!t) { t = fetch(`${base}${k}.bin`).then(async r => { if (!r.ok) return null; const u = new Uint8Array(await r.arrayBuffer()); return new Int16Array(u[0] === 0x1f ? await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : u.buffer); }).catch(() => { tiles.delete(k); return null; }); tiles.set(k, t); if (tiles.size > 90) tiles.delete(tiles.keys().next().value); } return t;
}
// What a metre costs. Feet like quiet ways and pavements, bikes streets and cycle paths, cars big roads.
const COST = {
  foot: k => (!(k & 1) ? 0 : k & 32 ? 1.25 : k & 256 ? 1 : k & 64 ? 1.12 : k & 128 ? 1.15 : 1.04), bike: k => (!(k & 8) ? 0 : k & 256 ? 1.05 : k & 64 ? 1.15 : k & 128 ? 1.4 : 1), car: k => (!(k & 6) ? 0 : k & 64 ? 0.62 : k & 128 ? 3 : 1),
};
async function find({ base, ax, az, bx, bz, mode }) {
  const len = Math.hypot(bx - ax, bz - az), M = 500 + len * (mode === 'car' ? 0.2 : 0.12), cost = COST[mode] || COST.foot; list ||= new Set(await (await fetch(base + 'index.json')).json());
  const want = [], I = v => Math.floor(v / S), dx = bx - ax, dz = bz - az, near = (x, z) => { const t = len ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (len * len))) : 0; return Math.hypot(x - ax - dx * t, z - az - dz * t); };
  for (let i = I(Math.min(ax, bx) - M); i <= I(Math.max(ax, bx) + M); i++) for (let j = I(Math.min(az, bz) - M); j <= I(Math.max(az, bz) + M); j++) if (list.has(`${i}_${j}`) && near((i + 0.5) * S, (j + 0.5) * S) < M + S * 0.75) want.push([i, j]);
  const data = await Promise.all(want.map(async ([i, j]) => [i, j, await tile(base, `${i}_${j}`)]));
  // ── The net: corners get a number, every piece is known from both ends ──
  const no = new Map(), X = [], Z = [], E = []; const node = (x, z) => { const k = x * 4194304 + z; let n = no.get(k); if (n === undefined) { no.set(k, n = X.length); X.push(x / Q); Z.push(z / Q); } return n; }; let s = null, e = null;
  const snap = (x, z, x1, z1, x2, z2, b, ed, i) => { const ux = x2 - x1, uz = z2 - z1, l = ux * ux + uz * uz, t = l ? Math.max(0, Math.min(1, ((x - x1) * ux + (z - z1) * uz) / l)) : 0, px = x1 + ux * t, pz = z1 + uz * t, d = Math.hypot(px - x, pz - z); return !b || d < b.d ? { d, x: px, z: pz, ed, i } : b; };
  for (const [ti, tj, D] of data) {
    if (!D) continue; const ox = ti * S * Q, oz = tj * S * Q; for (let p = 0; p < D.length;) {
      const k = D[p], n = D[p + 1], at = p; let x = ox + D[p + 2], z = oz + D[p + 3]; p += 2 + n * 2; const c = cost(k); if (!c) continue; const id = E.length, x0 = x, z0 = z; let L = 0; const ed = { k, D, at, ox, oz, n, a: 0, b: 0, L: 0, c }; for (let i = 1; i < n; i++) { const u = x + D[at + 2 + i * 2], v = z + D[at + 3 + i * 2], x1 = x / Q, z1 = z / Q, x2 = u / Q, z2 = v / Q; L += Math.hypot(x2 - x1, z2 - z1); if (mode !== 'car' || !(k & 128)) { if (Math.min(Math.abs(x1 - ax), Math.abs(x2 - ax)) < 700 && Math.min(Math.abs(z1 - az), Math.abs(z2 - az)) < 700) s = snap(ax, az, x1, z1, x2, z2, s, ed, i); if (Math.min(Math.abs(x1 - bx), Math.abs(x2 - bx)) < 700 && Math.min(Math.abs(z1 - bz), Math.abs(z2 - bz)) < 700) e = snap(bx, bz, x1, z1, x2, z2, e, ed, i); } x = u; z = v; }
      ed.L = L; ed.a = node(x0, z0); ed.b = node(x, z); ed.id = id; E.push(ed);
    }
  }
  if (!s || !e) return null; const N = X.length, deg = new Uint32Array(N + 1); for (const q of E) { deg[q.a + 1]++; deg[q.b + 1]++; } for (let i = 0; i < N; i++) deg[i + 1] += deg[i]; const adj = new Uint32Array(E.length * 2), fill = deg.slice(); for (const q of E) { adj[fill[q.a]++] = q.id; adj[fill[q.b]++] = q.id; }
  const pts = q => { const { D, at, ox, oz, n } = q, o = []; let x = ox + D[at + 2], z = oz + D[at + 3]; o.push([x / Q, z / Q]); for (let i = 1; i < n; i++) { x += D[at + 2 + i * 2]; z += D[at + 3 + i * 2]; o.push([x / Q, z / Q]); } return o; };
  const run = P => { let l = 0; for (let i = 1; i < P.length; i++) l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return l; }, cut = c => { const P = pts(c.ed), A = [...P.slice(0, c.i), [c.x, c.z]], B = [[c.x, c.z], ...P.slice(c.i)]; return { A, B, la: run(A), lb: run(B) }; }, ok = (q, fwd) => mode !== 'car' || (fwd ? q.k & 2 : q.k & 4), sc = cut(s), ec = cut(e);
  if (s.ed === e.ed) { const f = e.i > s.i || e.i === s.i && Math.hypot(e.x - pts(s.ed)[s.i - 1][0], e.z - pts(s.ed)[s.i - 1][1]) >= Math.hypot(s.x - pts(s.ed)[s.i - 1][0], s.z - pts(s.ed)[s.i - 1][1]); if (ok(s.ed, f)) { const P = pts(s.ed), mid = f ? P.slice(s.i, e.i) : P.slice(e.i, s.i).reverse(); return join([[[s.x, s.z], ...mid, [e.x, e.z]]], [s.ed.k]); } }
  // ── A* ──
  const min = mode === 'car' ? 0.62 : 1, g = new Float64Array(N).fill(1e12), from = new Int32Array(N).fill(-1), done = new Uint8Array(N), h = n => Math.hypot(X[n] - e.x, Z[n] - e.z) * min; let H = new Int32Array(4096), F = new Float64Array(4096), n = 0;
  const push = (v, f) => { if (n >= H.length) { const a = new Int32Array(n * 2), b = new Float64Array(n * 2); a.set(H); b.set(F); H = a; F = b; } let i = n++; while (i) { const p = (i - 1) >> 1; if (F[p] <= f) break; H[i] = H[p]; F[i] = F[p]; i = p; } H[i] = v; F[i] = f; }, pop = () => { const r = H[0], v = H[--n], f = F[n]; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= n) break; if (c + 1 < n && F[c + 1] < F[c]) c++; if (F[c] >= f) break; H[i] = H[c]; F[i] = F[c]; i = c; } H[i] = v; F[i] = f; return r; };
  const start = (v, l) => { const c = l * s.ed.c; if (c < g[v]) { g[v] = c; from[v] = -2; push(v, c + h(v)); } }; if (ok(s.ed, false)) start(s.ed.a, sc.la); if (ok(s.ed, true)) start(s.ed.b, sc.lb); let best = 1e12, end = -1, side = 0;
  while (n) {
    const v = pop(); if (done[v]) continue; if (g[v] >= best) break; done[v] = 1; if (v === e.ed.a && ok(e.ed, true)) { const c = g[v] + ec.la * e.ed.c; if (c < best) { best = c; end = v; side = 0; } } if (v === e.ed.b && ok(e.ed, false)) { const c = g[v] + ec.lb * e.ed.c; if (c < best) { best = c; end = v; side = 1; } }
    for (let p = deg[v]; p < deg[v + 1]; p++) { const q = E[adj[p]], f = q.a === v; if (!ok(q, f)) continue; const w = f ? q.b : q.a; if (done[w]) continue; const c = g[v] + q.L * q.c + (mode === 'car' ? 4 : 0.3); if (c < g[w]) { g[w] = c; from[w] = q.id; push(w, c + h(w)); } }
  }
  if (end < 0) return null; const parts = [side ? [...ec.B].reverse() : ec.A], kinds = [e.ed.k]; let v = end, guard = 0; while (from[v] >= 0 && guard++ < 1e6) { const q = E[from[v]], P = pts(q); if (q.b === v) { parts.push(P); v = q.a; } else { parts.push(P.reverse()); v = q.b; } kinds.push(q.k); } parts.push(v === s.ed.b ? sc.B : [...sc.A].reverse()); kinds.push(s.ed.k); return join(parts.reverse(), kinds.reverse());
  function join(L, ks) { const P = [ax, az], K = [0]; let lx = ax, lz = az; const add = (x, z, k) => { if (Math.hypot(x - lx, z - lz) < 0.4) return; P.push(x, z); K.push(k); lx = x; lz = z; }; L.forEach((A, i) => A.forEach(([x, z], j) => add(x, z, i === 0 && j === 0 ? 0 : ks[i]))); add(bx, bz, 0); return { P, K }; }
}
onmessage = async ({ data }) => { let r = null; try { r = await find(data); } catch (e) { console.error('[City] way', e); } postMessage({ id: data.id, P: r?.P || null, K: r?.K || null }); };
