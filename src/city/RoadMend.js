// Berlin Life — RoadMend (23 Dec 2026): makes the carriageway whole again. Runs in the worker of a tile, once.
// The survey of 2014 leaves the crossings for people on foot, the building sites of that year and many tracks out of the carriageway: there lay a pale strip,
// a raised pavement or ballast across the road, most of all on wide streets. The rule: the middle of a street where cars drive is carriageway.
//   mend(E, nav, sk)  E: street network (RoadLook.edges) · nav: 500 × 500 kinds, is put right · sk: [[kind, rings] …]  →  zones: [{ q: 4 corners, kind, soft: only fills a hole, cuts nothing off the kerbs }], with .pits (corners of tree pits), .furt (crossings: two lines each) and .bit(x, z): ballast that is road
//   split(tri, zones) what is left of a triangle outside the zones: [[x, z, …] …]
const N = 1000, ROAD = 1, PARK = 2, STRIP = 3, TRAM = 4, HIGH = 5, SOLID = 6;

function fill(G, rings, v) {
  let z0 = 1e9, z1 = -1e9; for (const R of rings) for (let i = 1; i < R.length; i += 2) { z0 = Math.min(z0, R[i]); z1 = Math.max(z1, R[i]); }
  for (let y = Math.max(0, Math.ceil((z0 + 250) * 2 - 0.5)); y <= Math.min(N - 1, (z1 + 250) * 2 - 0.5); y++) { const z = (y + 0.5) / 2 - 250, X = []; for (const R of rings) for (let i = 0, j = R.length - 2; i < R.length; j = i, i += 2) if (R[i + 1] > z !== R[j + 1] > z) X.push(R[i] + (R[j] - R[i]) * (z - R[i + 1]) / (R[j + 1] - R[i + 1])); X.sort((a, b) => a - b); for (let q = 0; q + 1 < X.length; q += 2) { const a = Math.max(0, Math.ceil((X[q] + 250) * 2 - 0.5)), b = Math.min(N, Math.floor((X[q + 1] + 250) * 2 + 0.5)); if (b > a) G.fill(v, y * N + a, y * N + b); } }
}
const group = k => (k === 19 ? TRAM : k < 4 ? ROAD : k < 10 ? PARK : k === 17 || k === 18 ? STRIP : HIGH);

export function mend(E, nav, sk) {
  const G = new Uint8Array(N * N), K = new Uint8Array(N * N), zones = []; for (const g of [TRAM, ROAD, PARK, HIGH, STRIP]) for (const [k, R] of sk) if (group(k) === g) { fill(G, R, g); if (g === ROAD) fill(K, R, k); }
  const at = (x, z) => { const i = Math.floor((x + 250) * 2), j = Math.floor((z + 250) * 2); if (i < 0 || j < 0 || i >= N || j >= N) return -1; const n = nav[(j >> 1) * 500 + (i >> 1)]; return n === 3 || n === 4 ? SOLID : G[j * N + i]; }, kindAt = (x, z) => { const i = Math.floor((x + 250) * 2), j = Math.floor((z + 250) * 2); return i < 0 || j < 0 || i >= N || j >= N ? 0 : K[j * N + i]; };
  /** How far the carriageway reaches to one side of (x, z); wide = also over medians and tracks, up to the kerb of the pavement. */
  const reach = (x, z, nx, nz, wide) => { let o = 0, last = 0; for (; o < 26; o += 0.5) { const g = at(x + nx * o, z + nz * o); if (g === ROAD || g === -1) last = o; else if (!wide || g === HIGH || g === SOLID || g === PARK) break; } return Math.max(2.4, last + 0.4); };
  const done = [], furt = [];   // furt: the two edges of a crossing for people on foot, and where cars stop before it
  for (const e of E) {
    if (e.cls > 8 || e.p.length < 2) continue; const S = [];
    for (let i = 1; i < e.p.length; i++) { const [ax, az] = e.p[i - 1], [bx, bz] = e.p[i], L = Math.hypot(bx - ax, bz - az); if (L < 0.05) continue; const n = Math.max(1, Math.round(L * 2)); for (let q = 0; q < n; q++) { const x = ax + (bx - ax) * (q + 0.5) / n, z = az + (bz - az) * (q + 0.5) / n; S.push([x, z, (bx - ax) / L, (bz - az) / L, at(x, z)]); } }
    for (let i = 0; i < S.length; i++) {
      if (S[i][4] === ROAD || S[i][4] === -1) continue; let j = i, open = 0, solid = false, high = 0, isle = 0; for (; j < S.length && S[j][4] !== ROAD && S[j][4] !== -1; j++) { if (S[j][4] === 0) open++; if (S[j][4] === HIGH) high++; if (S[j][4] === SOLID) solid = true; if (S[j][4] === STRIP) isle++; } const a = i, b = j - 1; i = j; const len = (b - a + 1) / 2;
      if (solid || !e.one && isle > (b - a + 1) * 0.5 || a < 3 && b > S.length - 4 || a < 1 && S[b + 1]?.[4] !== ROAD || b > S.length - 2 && S[a - 1]?.[4] !== ROAD || len < 0.6 || (open > (b - a + 1) * 0.7 ? len > 90 : high > (b - a + 1) * 0.5 ? len > 11 : len > 18)) continue;
      // a street seen from both its lanes or in two tiles of the network: once is enough
      const A = S[a], B = S[b], M = S[(a + b) >> 1], short = len < 18, soft = open > (b - a + 1) * 0.7;
      if (!soft && !e.one && high) { let w = 0, both = 0; for (const t of [1, -1]) for (let o = 0; o < 6; o += 0.5) { if (at(M[0] + M[3] * o * t, M[1] - M[2] * o * t) === ROAD) { both++; break; } w += 0.5; } if (both === 2 && w < 6) continue; }   // an island where people wait: the lanes go round it if (done.some(d => Math.hypot(d[0] - M[0], d[1] - M[1]) < 1.5 && Math.abs(d[2] - len) < 2)) continue; done.push([M[0], M[1], len]);
      const P = S[Math.max(0, a - 3)], Q = S[Math.min(S.length - 1, b + 3)], side = q => [reach(q[0], q[1], q[3], -q[2], short && open), reach(q[0], q[1], -q[3], q[2], short && open)], pa = side(a > 2 ? P : Q), pb = side(b < S.length - 3 ? Q : P), kind = kindAt(P[0], P[1]) || kindAt(Q[0], Q[1]);
      if (short) strip(M, A, B, pa.map((v, k) => (soft ? Math.max : Math.min)(v, pb[k])), kind, soft); else { const m = 8, n = Math.max(1, Math.ceil(len / m)); let l = null; for (let k = 0; k <= n; k++) { const t = k / n, q = S[Math.round(a + (b - a) * t)], w = [pa[0] + (pb[0] - pa[0]) * t, pa[1] + (pb[1] - pa[1]) * t], s = k === 0 ? -0.6 : k === n ? 0.6 : 0, x = q[0] + q[2] * s, z = q[1] + q[3] * s, c = [x + q[3] * w[0], z - q[2] * w[0], x - q[3] * w[1], z + q[2] * w[1]]; if (l) zones.push({ q: [l[0], l[1], c[0], c[1], c[2], c[3], l[2], l[3]], kind, soft }); l = c; } }
    }
  }
  /** Follows a crossing to both sides. It may run askew: at every step its own two edges are looked for again. */
  function strip(M, A, B, w, kind, soft) {
    const L = [[], []];
    const [, , ux, uz] = M, bad = (x, z) => { const g = at(x, z); return g !== ROAD && g !== -1 && g !== SOLID; }, half = Math.hypot(B[0] - A[0], B[1] - A[1]) / 2 + 0.25;
    for (const s of [0, 1]) { const nx = s ? -uz : uz, nz = s ? ux : -ux; let c = 0, h = half, l = null; for (let o = 0; ; o = Math.min(w[s], o + 2.5)) {
      const x = M[0] + nx * o, z = M[1] + nz * o; let f = null; for (let d = 0; d <= 3 && f === null; d += 0.5) for (const v of [c + d, c - d]) if (bad(x + ux * v, z + uz * v)) { f = v; break; }
      if (f !== null && o > 0) { let a = f, b = f; while (f - a < 2 * half + 6 && bad(x + ux * (a - 0.5), z + uz * (a - 0.5))) a -= 0.5; while (b - f < 2 * half + 6 && bad(x + ux * (b + 0.5), z + uz * (b + 0.5))) b += 0.5; if (b - a < 2 * half + 5) { c = (a + b) / 2; h = (b - a) / 2 + 0.25; } }
      const e0 = c - h - 0.55, e1 = c + h + 0.55, k = [x + ux * e0, z + uz * e0, x + ux * e1, z + uz * e1]; if (l) zones.push({ q: s ? [l[0], l[1], l[2], l[3], k[2], k[3], k[0], k[1]] : [l[0], l[1], k[0], k[1], k[2], k[3], l[2], l[3]], kind, soft }); l = k; if (soft && half > 1.2 && half < 5) L.forEach((q, i) => { const e = (i ? 1 : -1) * (h - 0.12) + c, p = [x + ux * e, z + uz * e]; if (s) q.push(p); else q.unshift(p); }); if (o >= w[s]) break; } }
    if (L[0].length > 1) furt.push({ L, u: [ux, uz], m: [M[0], M[1]] });
  }
  for (const o of zones) {
    const q = o.q; for (let i = 0; i < 8; i++) q[i] = Math.max(-250, Math.min(250, q[i])); let A = 0; for (let i = 0, j = 6; i < 8; j = i, i += 2) A += q[j] * q[i + 1] - q[i] * q[j + 1]; if (A < 0) { [q[2], q[6]] = [q[6], q[2]]; [q[3], q[7]] = [q[7], q[3]]; } o.b = [Math.min(q[0], q[2], q[4], q[6]), Math.min(q[1], q[3], q[5], q[7]), Math.max(q[0], q[2], q[4], q[6]), Math.max(q[1], q[3], q[5], q[7])]; o.area = Math.abs(A / 2);
    for (let j = Math.max(0, Math.floor(o.b[1] + 250)); j < Math.min(500, o.b[3] + 250); j++) for (let i = Math.max(0, Math.floor(o.b[0] + 250)); i < Math.min(500, o.b[2] + 250); i++) { const k = j * 500 + i; if (nav[k] === 3 || nav[k] === 4 || !inZone(o, i + 0.5 - 250, j + 0.5 - 250)) continue; const g = G[(j * 2 + 1) * N + i * 2 + 1]; if (!o.soft || g === 0 || g === TRAM) nav[k] = 1; }
  }
  // Small pieces: a bit of ballast that is left between two crossings belongs to the road, a hole in the pavement is the pit of a tree
  for (const o of zones) for (let j = Math.max(0, Math.floor((o.b[1] + 250) * 2)); j < Math.min(N, (o.b[3] + 250) * 2); j++) for (let i = Math.max(0, Math.floor((o.b[0] + 250) * 2)); i < Math.min(N, (o.b[2] + 250) * 2); i++) if ((!o.soft || G[j * N + i] === 0 || G[j * N + i] === TRAM) && inZone(o, (i + 0.5) / 2 - 250, (j + 0.5) / 2 - 250)) G[j * N + i] = ROAD;
  const seen = new Uint8Array(N * N), pits = [], bits = new Set(), st = new Int32Array(N * N); for (let k0 = 0; k0 < N * N; k0++) {
    const g = G[k0]; if (seen[k0] || g !== 0 && g !== TRAM) continue; const max = g === TRAM ? 640 : 56; let n = 0, top = 0, edge = false, x0 = N, x1 = 0, z0 = N, z1 = 0; st[top++] = k0; seen[k0] = 1; const own = [];
    while (top) { const k = st[--top], x = k % N, z = k / N | 0; if (++n <= max) own.push(k); if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; if (x === 0 || z === 0 || x === N - 1 || z === N - 1) { edge = true; } const v = nav[(z >> 1) * 500 + (x >> 1)]; if (g === 0 && (v === 3 || v === 4)) edge = true; for (const m of [x ? k - 1 : -1, x < N - 1 ? k + 1 : -1, k - N, k + N]) if (m >= 0 && m < N * N && !seen[m] && G[m] === g) { seen[m] = 1; st[top++] = m; } }
    if (edge || n > max || n < 3) continue; if (g === TRAM) { for (const k of own) { bits.add(k); nav[(k / N >> 1) * 500 + (k % N >> 1)] = 1; } } else pits.push([x0 / 2 - 250.4, z0 / 2 - 250.4, x1 / 2 - 249.1, z0 / 2 - 250.4, x1 / 2 - 249.1, z1 / 2 - 249.1, x0 / 2 - 250.4, z1 / 2 - 249.1]);
  }
  const Z = zones.filter(o => o.area > 0.3); Z.pits = pits; Z.furt = furt; Z.bit = (x, z) => bits.has(Math.floor((z + 250) * 2) * N + Math.floor((x + 250) * 2)); return Z;
}
export function inZone(o, x, z) { const q = o.q; if (x < o.b[0] || x > o.b[2] || z < o.b[1] || z > o.b[3]) return false; for (let i = 0; i < 8; i += 2) { const j = (i + 2) % 8; if ((q[j] - q[i]) * (z - q[i + 1]) - (q[j + 1] - q[i + 1]) * (x - q[i]) < 0) return false; } return true; }

/** One side of a line: what lies on the left (keep > 0) or right of a → b. */
function half(P, ax, az, bx, bz, keep) { const out = [], d = i => ((bx - ax) * (P[i + 1] - az) - (bz - az) * (P[i] - ax)) * keep; for (let i = 0; i < P.length; i += 2) { const j = (i + 2) % P.length, u = d(i), v = d(j); if (u >= 0) out.push(P[i], P[i + 1]); if (u >= 0 !== v >= 0) { const t = u / (u - v); out.push(P[i] + (P[j] - P[i]) * t, P[i + 1] + (P[j + 1] - P[i + 1]) * t); } } return out; }
export function split(T, zones) {
  let L = [T]; for (const o of zones) {
    const next = []; for (const P of L) { let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (let i = 0; i < P.length; i += 2) { x0 = Math.min(x0, P[i]); x1 = Math.max(x1, P[i]); z0 = Math.min(z0, P[i + 1]); z1 = Math.max(z1, P[i + 1]); } if (x1 <= o.b[0] || x0 >= o.b[2] || z1 <= o.b[1] || z0 >= o.b[3]) { next.push(P); continue; }
      let rest = P; const q = o.q; for (let i = 0; i < 8 && rest.length >= 6; i += 2) { const j = (i + 2) % 8, away = half(rest, q[i], q[i + 1], q[j], q[j + 1], -1); if (away.length >= 6) next.push(away); rest = half(rest, q[i], q[i + 1], q[j], q[j + 1], 1); } } L = next;
  } return L;
}
/** Hatched area on the road (Sperrfläche): bars of half a metre at 45° to its longest side, with a line round it. The survey only has its outline. */
export function hatch(q, F, kind) {
  const n = q.length / 2; let ux = 1, uz = 0, best = 0; for (let i = 0; i < n; i++) { const j = (i + 1) % n, dx = q[j * 2] - q[i * 2], dz = q[j * 2 + 1] - q[i * 2 + 1], L = Math.hypot(dx, dz); if (L > best) { best = L; ux = dx / L; uz = dz / L; } }
  const vx = (ux - uz) * Math.SQRT1_2, vz = (ux + uz) * Math.SQRT1_2, wx = -vz, wz = vx; let a = 1e9, b = -1e9; for (let i = 0; i < n; i++) { const d = q[i * 2] * wx + q[i * 2 + 1] * wz; a = Math.min(a, d); b = Math.max(b, d); }
  for (let d = a + 0.7; d < b - 0.2; d += 1.7) { const X = []; for (let i = 0; i < n; i++) { const j = (i + 1) % n, e0 = q[i * 2] * wx + q[i * 2 + 1] * wz - d, e1 = q[j * 2] * wx + q[j * 2 + 1] * wz - d; if (e0 > 0 !== e1 > 0) { const t = e0 / (e0 - e1); X.push((q[i * 2] + (q[j * 2] - q[i * 2]) * t) * vx + (q[i * 2 + 1] + (q[j * 2 + 1] - q[i * 2 + 1]) * t) * vz); } } X.sort((s, t) => s - t); for (let i = 0; i + 1 < X.length; i += 2) if (X[i + 1] - X[i] > 0.5) F.strip([vx * X[i] + wx * d, vz * X[i] + wz * d, vx * X[i + 1] + wx * d, vz * X[i + 1] + wz * d], -0.25, 0.25, 0, 0, kind); }
  F.strip([...q, q[0], q[1]], -0.06, 0.06, 0, 0, kind);
}
