// Berlin Life — RouteWorker (23 Dec 2026): the fastest way through Berlin over its real streets (OpenStreetMap; tools/city/build_nav.py), away from the drawing so
// that nothing stutters.
//   by car   the whole net at once (nav/car.bin): one-way streets, forbidden turns, speed limits, traffic lights and the time a turn takes. The search goes from piece to
//            piece (not from corner to corner), because only then a forbidden turn can be respected. Always the whole city, so the fastest way is never outside the view.
//            Inside the Ring the big streets jam at rush hour (state/Rush.js): counted for the moment at which you get there, and kept apart (W)
//   on foot, by bike   squares of 2 km (w2) in a wide strip between here and there
// In:  { id, base, what: 'way', ax, az, bx, bz, mode: 'foot' | 'bike' | 'car', a (direction of the car, map angle), now: [minute, weekday, minutes a second] }   or   { id, base, what: 'cell', i, j }: streets, water and parks to draw
// Out: { id, P: [x, z, …], K: [kind of the piece that ends at point n], O: [how far to the right you drive, m], T: [seconds on a free road, 0 at the start], W: [seconds more because of the traffic], M: [turns] }   or null
import { inRing, jam, crawl } from '../state/Rush.js';
const S = 2000, Q = 4, TOP = 90, tiles = new Map(); let list = null, net = null;
const unzip = async u => (u[0] === 0x1f ? new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()) : u);
const get = async url => { const r = await fetch(url); if (!r.ok) throw new Error(`${url} ${r.status}`); return unzip(new Uint8Array(await r.arrayBuffer())); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/** A list that always gives the smallest first. */
class Heap {
  constructor() { this.H = new Int32Array(8192); this.F = new Float64Array(8192); this.n = 0; }
  push(v, f) { let { H, F } = this; if (this.n >= H.length) { H = new Int32Array(this.n * 2); F = new Float64Array(this.n * 2); H.set(this.H); F.set(this.F); this.H = H; this.F = F; } let i = this.n++; while (i) { const p = (i - 1) >> 1; if (F[p] <= f) break; H[i] = H[p]; F[i] = F[p]; i = p; } H[i] = v; F[i] = f; }
  pop() { const { H, F } = this, r = H[0], v = H[--this.n], f = F[this.n], n = this.n; this.f = F[0]; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= n) break; if (c + 1 < n && F[c + 1] < F[c]) c++; if (F[c] >= f) break; H[i] = H[c]; F[i] = F[c]; i = c; } H[i] = v; F[i] = f; return r; }
}
const near = (x, z, x1, z1, x2, z2) => { const u = x2 - x1, w = z2 - z1, l = u * u + w * w, t = l ? Math.max(0, Math.min(1, ((x - x1) * u + (z - z1) * w) / l)) : 0, px = x1 + u * t, pz = z1 + w * t; return [Math.hypot(px - x, pz - z), px, pz, t]; };

// ── By car ──
const CELL = 250, key = (i, j) => (i + 512) * 1024 + j + 512;
/** The net, once: numbers, lengths, directions at both ends, what goes out of every corner, and which pieces lie in which square of 250 m. */
function loadNet(base) {
  return (net ||= get(base + 'nav/car.bin').then(u => {
    const n = new DataView(u.buffer, u.byteOffset).getUint32(0, true), j = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + n))), b = u.subarray(4 + n), A = { names: j.names };
    for (const [k, [t, c, o]] of Object.entries(j.s)) { const w = +t[1], a = t === 'i4' ? new Int32Array(c) : t === 'u2' ? new Uint16Array(c) : t === 'i2' ? new Int16Array(c) : new Uint8Array(c); for (let i = 0; i < c; i++) { let v = 0; for (let q = w - 1; q >= 0; q--) v = v << 8 | b[o + q * c + i]; a[i] = v; } A[k] = a; }
    const E = A.ea.length, N = A.nx.length; A.at = new Uint32Array(E + 1); for (let e = 0; e < E; e++) A.at[e + 1] = A.at[e] + A.en[e]; A.len = new Float32Array(E); A.a0 = new Float32Array(E * 2); A.a1 = new Float32Array(E * 2); A.sec = new Float32Array(E); A.ring = new Uint8Array(E); A.cells = new Map(); const deg = new Uint32Array(N + 1);
    const dir = P => { let l = 0, i = 1; for (; i < P.length - 1; i++) { l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (l > 9) break; } return Math.atan2(P[i][1] - P[0][1], P[i][0] - P[0][0]); };
    for (let e = 0; e < E; e++) {
      const P = shape(A, e); let L = 0, seen = -1; for (let i = 1; i < P.length; i++) { const [x1, z1] = P[i - 1], [x2, z2] = P[i], l = Math.hypot(x2 - x1, z2 - z1); L += l; for (let q = 0, m = Math.ceil(l / 120) || 1; q <= m; q++) { const k = key(Math.floor((x1 + (x2 - x1) * q / m) / CELL), Math.floor((z1 + (z2 - z1) * q / m) / CELL)); if (k === seen) continue; seen = k; let c = A.cells.get(k); if (!c) A.cells.set(k, c = []); if (c.at(-1) !== e) c.push(e); } }
      { const [mx, mz] = P[P.length >> 1]; A.ring[e] = inRing(mx, mz) ? 1 : 0; } const R = [...P].reverse(), f = dir(P), r = dir(R); A.len[e] = L; A.a0[e * 2] = f; A.a1[e * 2] = wrap(r + Math.PI); A.a0[e * 2 + 1] = r; A.a1[e * 2 + 1] = wrap(f + Math.PI); const c = A.ek[e] & 7; A.sec[e] = L / (Math.min(TOP, A.es[e]) / 3.6 * (c > 4 ? 0.82 : 0.92)); if (A.ef[e] & 1) deg[A.ea[e] + 1]++; if (A.ef[e] & 2) deg[A.eb[e] + 1]++;
    }
    for (let i = 0; i < N; i++) deg[i + 1] += deg[i]; const fill = deg.slice(); A.out = new Uint32Array(deg[N]); A.deg = deg; for (let e = 0; e < E; e++) { if (A.ef[e] & 1) A.out[fill[A.ea[e]]++] = e * 2; if (A.ef[e] & 2) A.out[fill[A.eb[e]]++] = e * 2 + 1; }
    A.no = new Set(); for (let i = 0; i < A.rf.length; i++) A.no.add(A.rf[i] * 1048576 + A.rt[i]); A.g = new Float64Array(E * 2); A.from = new Int32Array(E * 2); A.mark = new Uint32Array(E * 2); A.done = new Uint32Array(E * 2); A.run = 0; return A;
  }).catch(e => { net = null; throw e; }));
}
/** The points of a piece, in the direction in which it was drawn. */
function shape(A, e) { let x = A.nx[A.ea[e]], z = A.nz[A.ea[e]]; const P = [[x / Q, z / Q]]; for (let i = A.at[e]; i < A.at[e + 1]; i++) { x += A.px[i]; z += A.pz[i]; P.push([x / Q, z / Q]); } P.push([A.nx[A.eb[e]] / Q, A.nz[A.eb[e]] / Q]); return P; }
const end = (A, d) => (d & 1 ? A.ea[d >> 1] : A.eb[d >> 1]);
/** What it costs to go from piece a into piece b: { t: seconds, p: what we rather avoid } or null when it is not allowed. */
function turn(A, a, b) {
  if (A.no.has(a * 1048576 + b)) return -1; const n = end(A, a), m = A.deg[n + 1] - A.deg[n]; if ((a ^ 1) === b) return m === 1 ? 22 : 45; if (m <= 1) return 0; const d = wrap(A.a0[b] - A.a1[a]), s = Math.abs(d), k = A.ek[a >> 1] & 7; if (s < 0.45) return 0; return (s > 2.5 ? 7 : 0) + (d > 0 ? 2.2 : k > 1 && k < 5 && A.ef[a >> 1] & 2 ? 7 : 4);   // + = to the right (z points south); to the left you wait for what comes towards you
}
const lights = (A, d) => (d & 1 ? A.eg[d >> 1] >> 4 : A.eg[d >> 1] & 15) * 6, avoid = (A, d) => (A.ef[d >> 1] & 8 ? 2.4 : 1);
/** How many times longer than on a free road, on top of it, when you get to piece d after t seconds. now[2] = game minutes a second (Clock.js). */
const slow = (A, d, t, now) => (now && A.ring[d >> 1] ? 1 / crawl(A.ek[d >> 1] & 7, jam(now[0] + t * now[2], now[1])) - 1 : 0);
/** The pieces around a point that you can start from or end at, with what each costs. */
function spots(A, x, z, a, last) {
  const L = []; let min = 1e9; const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL); for (let r = 1; r < 9; r++) { const seen = new Set(); L.length = 0; min = 1e9; for (let i = cx - r; i <= cx + r; i++) for (let j = cz - r; j <= cz + r; j++) for (const e of A.cells.get(key(i, j)) || []) { if (seen.has(e)) continue; seen.add(e); const c = A.ek[e]; if (last && ((c & 7) === 0 || c & 8)) continue; const P = shape(A, e); let b = null, l = 0; for (let k = 1; k < P.length; k++) { const q = near(x, z, ...P[k - 1], ...P[k]), w = Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]); if (!b || q[0] < b.d) b = { d: q[0], x: q[1], z: q[2], s: l + w * q[3], k, e }; l += w; } L.push(b); min = Math.min(min, b.d); } if (min < (r - 0.5) * CELL) break; }
  const out = []; for (const b of L) if (b.d < min + 32) { const P = shape(A, b.e), f = Math.atan2(P[b.k][1] - P[b.k - 1][1], P[b.k][0] - P[b.k - 1][0]), two = (A.ef[b.e] & 3) === 3; for (const r of [0, 1]) { if (!(A.ef[b.e] & (r ? 2 : 1))) continue; const h = f + (r ? Math.PI : 0); let c = Math.max(0, b.d - 5) * (last ? 0.8 : 1.6); if (!last && a !== null) { const q = Math.abs(wrap(h - a)); c += q > 2 ? 26 : q > 1.1 ? 8 : 0; } if (last && two && b.d > 3 && -(b.x - x) * -Math.sin(h) - (b.z - z) * Math.cos(h) < 0) c += 6; out.push({ ...b, d2: b.e * 2 + r, s: r ? A.len[b.e] - b.s : b.s, c }); } } return out;   // arriving: rather with the door on your right-hand side
}
async function byCar({ base, ax, az, bx, bz, a = null, now = null }) {
  const A = await loadNet(base), from = spots(A, ax, az, a, false), to = spots(A, bx, bz, null, true); if (!from.length || !to.length) return null; const run = ++A.run, { g, mark, done } = A, H = new Heap(), goal = new Map(), rate = (d, t) => A.sec[d >> 1] / (A.len[d >> 1] || 1) * (1 + slow(A, d, t, now)); for (const q of to) { const l = goal.get(q.d2); if (!l || l.c > q.c) goal.set(q.d2, q); }
  const h = d => { const n = end(A, d); return Math.max(0, Math.hypot(A.nx[n] / Q - bx, A.nz[n] / Q - bz) - 60) / (TOP / 3.6 * 0.92); }, put = (d, c, f) => { if (mark[d] === run && g[d] <= c) return; mark[d] = run; g[d] = c; A.from[d] = f; H.push(d, c + h(d)); }; let best = 1e12, last = null;
  from.forEach((q, i) => { const l = A.len[q.e], r = rate(q.d2, 0) * avoid(A, q.d2), t = goal.get(q.d2); if (t && t.s >= q.s) { const c = q.c + (t.s - q.s) * r + t.c; if (c < best) { best = c; last = { q: t, prev: -1 - i, start: i }; } } put(q.d2, q.c + Math.max(0, l - q.s) * r + lights(A, q.d2), -1 - i); });
  while (H.n) {
    const d = H.pop(); if (H.f >= best) break; if (done[d] === run) continue; done[d] = run; const n = end(A, d), c0 = g[d]; for (let p = A.deg[n]; p < A.deg[n + 1]; p++) { const b = A.out[p], w = turn(A, d, b); if (w < 0) continue; const c = c0 + w, r = rate(b, c) * avoid(A, b), t = goal.get(b); if (t) { const e = c + t.s * r + t.c; if (e < best) { best = e; last = { q: t, prev: d }; } } if (done[b] !== run) put(b, c + A.len[b >> 1] * r + lights(A, b), d); }
  }
  if (!last) return null; const D = [last.q.d2]; let v = last.prev, st = last.start; while (v >= 0) { D.push(v); v = A.from[v]; } if (st === undefined) st = -1 - v; D.reverse(); return { ...lay(A, D, from[st], last.q, ax, az, bx, bz, now) };
}
/** From pieces to a line: points, how far to the right you drive, the time, and the turns with their names. */
function lay(A, D, s, t, ax, az, bx, bz, now) {
  const P = [ax, az], K = [0], O = [0], T = [0], W = [0], G = [], J = []; let time = 0, late = 0, more = 0, lx = ax, lz = az; const add = (x, z, k, o, sec) => { const l = Math.hypot(x - lx, z - lz); time += sec; late += sec * more; if (l < 0.3) return; P.push(x, z); K.push(k); O.push(o); T.push(time); W.push(late); lx = x; lz = z; };
  D.forEach((d, i) => {
    const e = d >> 1, L = shape(A, e); if (d & 1) L.reverse(); let l = 0; const cum = L.map((p, k) => (l += k ? Math.hypot(p[0] - L[k - 1][0], p[1] - L[k - 1][1]) : 0)), s0 = i ? 0 : s.s, s1 = i === D.length - 1 ? t.s : l, r = A.sec[e] / (l || 1), two = (A.ef[e] & 3) === 3, c = A.ek[e], k = 8 | (two ? 6 : 2) | (c < 4 ? 64 : 0), o = A.eo[e] / 10; if (i) time += Math.max(0, turn(A, D[i - 1], d)); more = slow(A, d, time + late, now); J.push(P.length / 2 - 1); if (!i) add(s.x, s.z, 0, o, s.d / 8); for (let q = 0; q < L.length; q++) { if (cum[q] <= s0 || cum[q] >= s1) continue; add(L[q][0], L[q][1], k, o, (cum[q] - Math.max(s0, q ? cum[q - 1] : 0)) * r); }
    if (i === D.length - 1) add(t.x, t.z, k, o, Math.max(0, s1 - Math.max(s0, ...cum.filter(q => q < s1))) * r); else { const q = cum.length - 2; add(L.at(-1)[0], L.at(-1)[1], k, o, (l - Math.max(s0, cum[q])) * r); time += lights(A, d); T[T.length - 1] = time; } G.push([l, two, A.el[e]]);
  });
  const M = turns(A, D, J), n = P.length / 2 - 1; more = 0; add(bx, bz, 0, 0, 0); const side = (lx, lz) => { const i = n * 2, ux = P[i] - P[i - 2], uz = P[i + 1] - P[i - 1]; return -(lx - P[i]) * uz + (lz - P[i + 1]) * ux; }; M.push({ i: n, k: 'end', n: '', r: Math.hypot(bx - t.x, bz - t.z) < 3 ? 0 : side(bx, bz) > 0 ? 1 : -1 });
  // on a street with more lanes one way: in time to the left when you turn left
  for (const m of M) if (/left|uturn/.test(m.k)) { let l = 0; for (let i = m.i; i > 0 && l < 110; i--) { if (!(K[i] & 4)) O[i] = -Math.abs(O[i]); l += Math.hypot(P[i * 2] - P[i * 2 - 2], P[i * 2 + 1] - P[i * 2 - 1]); } } return { P, K, O, T, W, M };
}
/** Turns: { i: point of the way, k: kind, n: name of the street you come into, x: number of the exit of a roundabout }. Only where there is something to choose. */
function turns(A, D, J) {
  const M = [], name = d => A.names[A.em[d >> 1]], cls = d => A.ek[d >> 1] & 7, link = d => A.ek[d >> 1] & 8, round = d => A.ef[d >> 1] & 4, ahead = i => { let r = ''; for (let q = i, l = 0; q < D.length && l < 90; l += A.len[D[q++] >> 1]) { const n = name(D[q]); if (n && !/^[ABLK] ?\d+/.test(n)) return n; r ||= n; } return r; };   // rather the street than the number of the road
  for (let i = 1; i < D.length; i++) {
    const a = D[i - 1], b = D[i], n = end(A, a); if (round(a)) continue; if (round(b)) { let x = 0, q = i; while (q + 1 < D.length && round(D[q + 1])) { const m = end(A, D[q]); for (let p = A.deg[m]; p < A.deg[m + 1]; p++) if (!round(A.out[p])) { x++; break; } q++; } M.push({ i: J[i], k: 'round', x: x + 1, n: ahead(q + 1), d: 0 }); continue; }
    if ((a ^ 1) === b) { M.push({ i: J[i], k: 'uturn', n: ahead(i), d: -Math.PI }); continue; } const d = wrap(A.a0[b] - A.a1[a]), s = Math.abs(d), alt = []; for (let p = A.deg[n]; p < A.deg[n + 1]; p++) { const q = A.out[p]; if (q !== b && q !== (a ^ 1)) alt.push([wrap(A.a0[q] - A.a1[a]), q]); } if (!alt.length) continue; const same = name(a) && name(a) === name(b), big = alt.filter(([, q]) => cls(q) < 7 || cls(b) === 7), side = d > 0 ? 'right' : 'left'; let k = null;
    if (link(b) && !link(a)) k = `ramp-${s < 0.2 ? (alt.some(([w]) => w > d) ? 'left' : 'right') : side}`; else if (s < 0.45) { const f = big.filter(([w, q]) => Math.abs(w) < 0.7 && Math.abs(w - d) < 0.9 && cls(q) <= cls(b) + 1); if (f.length && !same && (cls(a) < 2 || link(a) || Math.abs(f[0][0] - d) < 0.5)) k = f[0][0] > d ? 'keep-left' : 'keep-right'; } else { const straight = big.some(([w]) => Math.abs(w) < s - 0.15); if (s < 0.8) k = straight ? `slight-${side}` : same || !big.length ? null : `slight-${side}`; else if (big.length || !same && cls(b) < 7) k = s > 2.45 ? `sharp-${side}` : side; }
    if (k) M.push({ i: J[i], k, n: ahead(i), d });
  }
  // two halves of one turn (over the middle of a wide street) are one turn
  const out = []; for (const m of M) { const p = out.at(-1); if (p && m.d && p.d && (m.i - p.i) < 6 && gap(A, D, J, p.i, m.i) < 32 && !/round|ramp/.test(p.k + m.k)) { const s = p.d + m.d, t = Math.abs(s), w = s > 0 ? 'right' : 'left'; if (Math.sign(m.d) === Math.sign(p.d)) { Object.assign(p, { d: s, n: m.n, k: t > 2.6 ? 'uturn' : t > 0.8 ? w : `slight-${w}` }); continue; } if (t < 0.45) { out.pop(); continue; } } out.push({ ...m }); } return out;
}
function gap(A, D, J, i, j) { let l = 0; for (let q = 1; q < D.length; q++) if (J[q - 1] >= i && J[q] <= j && J[q] > J[q - 1]) l += A.len[D[q - 1] >> 1]; return l; }
/** What there is to draw in a square of 500 m: streets [class, name, points, number, speed limit], water and parks. */
async function cell({ base, i, j }) {
  const A = await loadNet(base), seen = new Set(), R = [], C = 500; for (const u of [0, 1]) for (const v of [0, 1]) for (const e of A.cells.get(key(i * 2 + u, j * 2 + v)) || []) { if (seen.has(e)) continue; seen.add(e); R.push([A.ek[e], A.names[A.em[e]], Float32Array.from(shape(A, e).flat()), e, A.es[e]]); }
  if (!A.areas) { A.areas = []; let p = 0; for (let q = 0; q < A.wn.length; q++) { const n = A.wn[q], F = new Float32Array(n * 2); let x = 0, z = 0, B = [1e9, 1e9, -1e9, -1e9]; for (let k = 0; k < n; k++, p++) { x += A.wx[p]; z += A.wz[p]; F[k * 2] = x; F[k * 2 + 1] = z; B = [Math.min(B[0], x), Math.min(B[1], z), Math.max(B[2], x), Math.max(B[3], z)]; } A.areas.push([A.wk[q], F, B, q]); } }
  return { R, W: A.areas.filter(([, , B]) => B[0] < (i + 1) * C && B[2] > i * C && B[1] < (j + 1) * C && B[3] > j * C).map(([k, F, , q]) => [k, F, q]) };
}

// ── On foot and by bike ──
async function tile(base, k) { let t = tiles.get(k); if (!t) { t = get(`${base}w2/${k}.bin`).then(u => new Int16Array(u.buffer, u.byteOffset, u.byteLength >> 1)).catch(() => { tiles.delete(k); return null; }); tiles.set(k, t); if (tiles.size > 120) tiles.delete(tiles.keys().next().value); } return t; }
// What a metre takes compared with a quiet pavement. Every way counts the same: the shortest is the fastest. Only steps and rough paths hold you up a little.
const COST = { foot: k => (!(k & 1) ? 0 : k & 32 ? 1.25 : 1), bike: k => (!(k & 8) ? 0 : k & 128 ? 1.25 : k & 256 ? 1.06 : 1) }, PACE = { foot: 6.2, bike: 6.6 };
async function byFoot({ base, ax, az, bx, bz, mode }) {
  const len = Math.hypot(bx - ax, bz - az), M = 800 + len * 0.15, cost = COST[mode] || COST.foot, bike = mode === 'bike'; list ||= new Set(await (await fetch(base + 'w2/index.json')).json());
  const want = [], I = v => Math.floor(v / S), dx = bx - ax, dz = bz - az, off = (x, z) => { const t = len ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (len * len))) : 0; return Math.hypot(x - ax - dx * t, z - az - dz * t); };
  for (let i = I(Math.min(ax, bx) - M); i <= I(Math.max(ax, bx) + M); i++) for (let j = I(Math.min(az, bz) - M); j <= I(Math.max(az, bz) + M); j++) if (list.has(`${i}_${j}`) && off((i + 0.5) * S, (j + 0.5) * S) < M + S * 0.75) want.push([i, j]);
  const data = await Promise.all(want.map(async ([i, j]) => [i, j, await tile(base, `${i}_${j}`)]));
  // the net: corners get a number, every piece is known from both ends
  const no = new Map(), X = [], Z = [], E = [], node = (x, z) => { const k = x * 4194304 + z; let n = no.get(k); if (n === undefined) { no.set(k, n = X.length); X.push(x / Q); Z.push(z / Q); } return n; }; let s = null, e = null; const snap = (x, z, x1, z1, x2, z2, b, ed, i) => { const [d, px, pz] = near(x, z, x1, z1, x2, z2); return !b || d < b.d ? { d, x: px, z: pz, ed, i } : b; };
  for (const [ti, tj, D] of data) {
    if (!D) continue; const ox = ti * S * Q, oz = tj * S * Q; for (let p = 0; p < D.length;) {
      const k = D[p], n = D[p + 1], at = p; let x = ox + D[p + 2], z = oz + D[p + 3]; p += 2 + n * 2; const c = cost(k); if (!c) continue; const x0 = x, z0 = z; let L = 0; const ed = { k, D, at, ox, oz, n, a: 0, b: 0, L: 0, c, id: E.length }; for (let i = 1; i < n; i++) { const u = x + D[at + 2 + i * 2], v = z + D[at + 3 + i * 2], x1 = x / Q, z1 = z / Q, x2 = u / Q, z2 = v / Q; L += Math.hypot(x2 - x1, z2 - z1); if (Math.min(Math.abs(x1 - ax), Math.abs(x2 - ax)) < 700 && Math.min(Math.abs(z1 - az), Math.abs(z2 - az)) < 700) s = snap(ax, az, x1, z1, x2, z2, s, ed, i); if (Math.min(Math.abs(x1 - bx), Math.abs(x2 - bx)) < 700 && Math.min(Math.abs(z1 - bz), Math.abs(z2 - bz)) < 700) e = snap(bx, bz, x1, z1, x2, z2, e, ed, i); x = u; z = v; }
      ed.L = L; ed.a = node(x0, z0); ed.b = node(x, z); E.push(ed);
    }
  }
  if (!s || !e) return null; const N = X.length, deg = new Uint32Array(N + 1); for (const q of E) { deg[q.a + 1]++; deg[q.b + 1]++; } for (let i = 0; i < N; i++) deg[i + 1] += deg[i]; const adj = new Uint32Array(E.length * 2), fill = deg.slice(); for (const q of E) { adj[fill[q.a]++] = q.id; adj[fill[q.b]++] = q.id; }
  const pts = q => { const { D, at, ox, oz, n } = q, o = []; let x = ox + D[at + 2], z = oz + D[at + 3]; o.push([x / Q, z / Q]); for (let i = 1; i < n; i++) { x += D[at + 2 + i * 2]; z += D[at + 3 + i * 2]; o.push([x / Q, z / Q]); } return o; };
  const run = P => { let l = 0; for (let i = 1; i < P.length; i++) l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return l; }, cut = c => { const P = pts(c.ed), A = [...P.slice(0, c.i), [c.x, c.z]], B = [[c.x, c.z], ...P.slice(c.i)]; return { A, B, la: run(A), lb: run(B) }; }, ok = (q, fwd) => !bike || !(q.k & (fwd ? 1024 : 512)), sc = cut(s), ec = cut(e);
  let best = 1e12, stop = -1, side = 0, one = null; if (s.ed === e.ed) { const f = sc.la <= ec.la; if (ok(s.ed, f)) { const P = pts(s.ed); one = [[s.x, s.z], ...(f ? P.slice(s.i, e.i) : P.slice(e.i, s.i).reverse()), [e.x, e.z]]; best = Math.abs(sc.la - ec.la) * s.ed.c; } }
  const g = new Float64Array(N).fill(1e12), from = new Int32Array(N).fill(-1), done = new Uint8Array(N), h = n => Math.hypot(X[n] - e.x, Z[n] - e.z), H = new Heap(), start = (v, l, way) => { const c = l * s.ed.c; if (c < g[v]) { g[v] = c; from[v] = way; H.push(v, c + h(v)); } }; if (ok(s.ed, false)) start(s.ed.a, sc.la, -2); if (ok(s.ed, true)) start(s.ed.b, sc.lb, -3);
  while (H.n) {
    const v = H.pop(); if (H.f >= best) break; if (done[v]) continue; done[v] = 1; if (v === e.ed.a && ok(e.ed, true)) { const c = g[v] + ec.la * e.ed.c; if (c < best) { best = c; stop = v; side = 0; } } if (v === e.ed.b && ok(e.ed, false)) { const c = g[v] + ec.lb * e.ed.c; if (c < best) { best = c; stop = v; side = 1; } }
    for (let p = deg[v]; p < deg[v + 1]; p++) { const q = E[adj[p]], f = q.a === v; if (!ok(q, f)) continue; const w = f ? q.b : q.a; if (done[w]) continue; const c = g[v] + q.L * q.c; if (c < g[w]) { g[w] = c; from[w] = q.id; H.push(w, c + h(w)); } }
  }
  if (stop < 0) return one ? join([one], [s.ed.k]) : null; const parts = [side ? [...ec.B].reverse() : ec.A], kinds = [e.ed.k]; let v = stop, guard = 0; while (from[v] >= 0 && guard++ < 1e6) { const q = E[from[v]], P = pts(q); if (q.b === v) { parts.push(P); v = q.a; } else { parts.push(P.reverse()); v = q.b; } kinds.push(q.k); } parts.push(from[v] === -3 ? sc.B : [...sc.A].reverse()); kinds.push(s.ed.k); return join(parts.reverse(), kinds.reverse());
  function join(L, ks) { const P = [ax, az], K = [0], O = [0], T = [0]; let lx = ax, lz = az, t = 0; const add = (x, z, k) => { const l = Math.hypot(x - lx, z - lz); if (l < 0.4) return; t += l / (PACE[mode] || 6); P.push(x, z); K.push(k); O.push(0); T.push(t); lx = x; lz = z; }; L.forEach((A, i) => A.forEach(([x, z], j) => add(x, z, i === 0 && j === 0 ? 0 : ks[i]))); add(bx, bz, 0); return { P, K, O, T, M: [] }; }
}
onmessage = async ({ data }) => { let r = null; try { r = data.what === 'cell' ? await cell(data) : data.mode === 'car' ? await byCar(data) : await byFoot(data); } catch (e) { console.error('[City] way', e); } postMessage({ id: data.id, r }); };
