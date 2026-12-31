// Berlin Life — RoadLook (23 Dec 2026): what makes a carriageway more than a grey plane. Runs in the worker of a tile, once.
//   lanes()   paints the lines the survey of 2014 does not have (streets that were a building site then, later works): between the lanes, from the street network
//   field()   per square metre: how far to the kerb, which street it is (every street has its own asphalt), how busy it is. CityMaterials makes gutters, wheel tracks and seams of it.
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return ((h >>> 0) % 997) / 997; };
const LANE = 3.3, BUSY = [1, 1, 1, 0.85, 0.65, 0.22, 0.35, 0.1, 0.8, 0];

/** The street network of the tile: { cls, lanes, one, name, w, p: [[x, z] …] } in local metres. */
export function edges(meta, gv, more = []) { let k = 0; const E = (meta.g || []).map(([cls, lanes, one, name, w], i) => { const p = []; for (let j = 0; j < meta.gi[i].length; j++, k++) p.push([gv[k * 2], gv[k * 2 + 1]]); return { cls, lanes, one: !!one, name: meta.n[name] || '', w: w / 2, p }; }); for (const [cls, lanes, one, name, w, ...v] of more) { const p = []; for (let i = 0; i < v.length; i += 2) p.push([v[i] / 4, v[i + 1] / 4]); E.push({ cls, lanes, one: !!one, name: name || '', w: w / 2, p }); } return E; }

/** E: edges · nav: 500 × 500 kinds · mask: 1 = there is paint already · draw(points, width, on, off) */
export function lanes(E, nav, mask, draw) {
  const at = (x, z) => { const i = Math.floor(x + 250), j = Math.floor(z + 250); return i < 0 || j < 0 || i > 499 || j > 499 ? -1 : j * 500 + i; }, road = (x, z) => { const k = at(x, z); return k >= 0 && nav[k] === 1; };
  for (const e of E) {
    if (e.cls > 4 && e.cls !== 8 || e.p.length < 2) continue; const S = []; let painted = 0;
    for (let i = 1; i < e.p.length; i++) { const [ax, az] = e.p[i - 1], [bx, bz] = e.p[i], L = Math.hypot(bx - ax, bz - az); if (L < 0.5) continue; const ux = (bx - ax) / L, uz = (bz - az) / L, n = Math.max(1, Math.round(L / 2.5));
      for (let q = i === 1 ? 0 : 1; q <= n; q++) { const x = ax + ux * L * q / n, z = az + uz * L * q / n, s = { x, z, nx: -uz, nz: ux, a: 0, b: 0, ok: road(x, z) }; if (s.ok) { let hit = false; for (; s.b < 12 && road(x - uz * (s.b + 0.5), z + ux * (s.b + 0.5)); s.b += 0.5); for (; s.a < 12 && road(x + uz * (s.a + 0.5), z - ux * (s.a + 0.5)); s.a += 0.5); for (let o = -s.a + 1.2; o < s.b - 1; o += 0.8) { const c = at(x - uz * o, z + ux * o); if (c >= 0 && mask[c]) hit = true; } if (hit) { painted++; s.ok = false; } } S.push(s); } }
    if (S.length < 5 || painted > S.length * 0.8) continue; const W = S.map(s => s.a + s.b).sort((a, b) => a - b), w = W[W.length * 0.4 | 0], mid = S.map(s => (s.b - s.a) / 2).sort((a, b) => a - b)[S.length >> 1]; if (w < 5.5) continue;
    let n = e.lanes || Math.max(e.one ? 1 : 2, Math.round((w - (w > 9 ? 2 : 0)) / LANE)); n = Math.min(n, Math.floor(w / 2.7)); if (n < 2) continue; const lw = Math.min(3.6, w / n), O = []; for (let k = 1; k < n; k++) O.push(mid + (k - n / 2) * lw);
    for (let i = 0, from = -1; i <= S.length; i++) { const s = S[i], ok = s && s.ok && s.a + s.b < Math.min(w * 1.6, e.lanes ? e.lanes * 4.4 + 6 : 17) && s.a + s.b > w * 0.72; if (ok && from < 0) from = i; if (!ok && from >= 0) { const R = S.slice(from + (from ? 1 : 0), i - (i < S.length ? 1 : 0)); from = -1; if (R.length > 3) for (const o of O) { const l = []; for (const q of R) l.push(q.x + q.nx * o, q.z + q.nz * o); draw(l, 0.15, 3, !e.one && n > 3 && Math.abs(o - mid) < 0.5 ? 0 : e.one || Math.abs(o - mid) > 0.5 ? 5 : 3); } } }
  }
}

/** Crossings for people on foot that the survey left out (RoadMend.js): two dashed lines, and a stop line on the side where the cars come from. */
export function crossings(furt, E, nav, mask, draw) {
  const at = (x, z) => { const i = Math.floor(x + 250), j = Math.floor(z + 250); return i < 0 || j < 0 || i > 499 || j > 499 ? -1 : j * 500 + i; }, road = (x, z) => { const k = at(x, z); return k >= 0 && nav[k] === 1; };
  const near = (x, z) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const k = at(x + a, z + b); if (k >= 0 && mask[k]) return true; } return false; };
  for (const { L, u, m } of furt) {
    // the edges come from half square metres: where they are nearly straight they become straight
    for (const l of L) { const [ax, az] = l[0], [bx, bz] = l.at(-1), D = Math.hypot(bx - ax, bz - az) || 1; if (l.every(([x, z]) => Math.abs((bx - ax) * (z - az) - (bz - az) * (x - ax)) / D < 1.1)) { const a = l[0], b = l.at(-1); l.length = 0; l.push(a, b); } }
    const got = []; for (const l of L) { let run = []; const end = () => { if (run.length > 6) got.push(run); run = []; }; for (let i = 1; i < l.length; i++) { const [ax, az] = l[i - 1], [bx, bz] = l[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az))); for (let q = 0; q <= n; q++) { const x = ax + (bx - ax) * q / n, z = az + (bz - az) * q / n; if (road(x, z) && !near(x, z)) run.push(x, z); else end(); } } end(); } for (const r of got) draw(r, 0.14, 0.5, 0.3);
    let e = null, bd = 1; for (const q of E) if (q.cls < 7 || q.cls === 8) for (let i = 1; i < q.p.length; i++) { const [ax, az] = q.p[i - 1], [bx, bz] = q.p[i], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((m[0] - ax) * dx + (m[1] - az) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(m[0] - ax - dx * t, m[1] - az - dz * t); if (d < bd) { bd = d; e = q; } } if (!e) continue;
    // the stop line: before the crossing as the cars come (never on the side of the junction, where the road is wide), on their half of the road
    for (const f of e.one ? [-1] : [-1, 1]) {
      const l = L[f < 0 ? 0 : 1], c = (l[0][0] + l.at(-1)[0] - 2 * m[0]) / 2 * u[0] + (l[0][1] + l.at(-1)[1] - 2 * m[1]) / 2 * u[1], X = m[0] + u[0] * (c + f * 5.5), Z = m[1] + u[1] * (c + f * 5.5), rx = u[1] * f, rz = -u[0] * f, ext = (s, back = 0) => { let o = 0; while (o < 20 && road(X + u[0] * f * back + rx * s * (o + 0.5), Z + u[1] * f * back + rz * s * (o + 0.5))) o += 0.5; return o; }; if (!road(X, Z)) continue; const r = ext(1), q = ext(-1); if (r + q > 19 || r + q < 3.5 || ext(1, 9) + ext(-1, 9) > r + q + 3) continue;
      const d0 = e.one ? -q + 0.3 : 0.15, d1 = r - 0.3, P = d => { const x = X + rx * d, z = Z + rz * d, a = l[0], b = l.at(-1), dx = b[0] - a[0], dz = b[1] - a[1], D = u[0] * dz - u[1] * dx, t = Math.abs(D) < 1e-3 ? 0 : ((a[0] - x) * dz - (a[1] - z) * dx) / D; return [x + u[0] * (t + f * 1.2), z + u[1] * (t + f * 1.2)]; }; if (d1 - d0 < 1.8) continue; const A = P(d0), B = P(d1), n = Math.ceil(d1 - d0); if (Math.hypot(A[0] - m[0], A[1] - m[1]) > 22 || Math.hypot(B[0] - m[0], B[1] - m[1]) > 22) continue; let ok = true; for (let i = 0; i <= n && ok; i++) { const x = A[0] + (B[0] - A[0]) * i / n, z = A[1] + (B[1] - A[1]) * i / n; if (!road(x, z) || i % 2 && at(x + u[0] * f * 2, z + u[1] * f * 2) >= 0 && mask[at(x + u[0] * f * 2, z + u[1] * f * 2)] && mask[at(x, z)]) ok = false; } if (ok) draw([...A, ...B], 0.4, 1, 0);
    }
  }
}

/** Distance in metres to the nearest square that is not carriageway (road = true), or to the nearest carriageway. */
function far(nav, road, what = 1) {
  const N = 500, D = new Float32Array(N * N), a = 1.414; for (let i = 0; i < N * N; i++) D[i] = (nav[i] === what) === road ? 99 : 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; if (!D[i]) continue; let d = D[i]; if (x) d = Math.min(d, D[i - 1] + 1); if (y) { d = Math.min(d, D[i - N] + 1); if (x) d = Math.min(d, D[i - N - 1] + a); if (x < N - 1) d = Math.min(d, D[i - N + 1] + a); } D[i] = d; }
  for (let y = N - 1; y >= 0; y--) for (let x = N - 1; x >= 0; x--) { const i = y * N + x; if (!D[i]) continue; let d = D[i]; if (x < N - 1) d = Math.min(d, D[i + 1] + 1); if (y < N - 1) { d = Math.min(d, D[i + N] + 1); if (x < N - 1) d = Math.min(d, D[i + N + 1] + a); if (x) d = Math.min(d, D[i + N - 1] + a); } D[i] = d; }
  return D;
}

/** Writes into the picture of the tile (4 numbers per square metre): green = street (0 to 0.13 quiet, 0.16 to 0.3 busy, below the water mark), blue = metres to the kerb × 20 (on both sides of it), alpha = metres from the middle of the street × 16, plus half a lane where the middle is a lane (255 = no street). Off the road alpha = metres to the nearest house × 20 (255 = none near). */
export function field(E, nav, out, blur) {
  const N = 500, D = far(nav, true), B = far(nav, false), W = blur(far(nav, false, 3), 1), st = new Float32Array(N * N).fill(0.5), bu = new Float32Array(N * N);
  const ax = new Float32Array(N * N).fill(99), od = new Float32Array(N * N); for (const e of E) {
    if (e.cls > 8) continue; const h = hash(e.name || String(e.p[0])), r = Math.min(12, Math.max(4, e.w / 2 + 2)), b = BUSY[e.cls], odd = (e.lanes || (e.one ? 1 : 2)) % 2 ? 1.65 : 0;
    for (let i = 1; i < e.p.length; i++) { const [x0, z0] = e.p[i - 1], [x1, z1] = e.p[i], K = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 16)); for (let q = 0; q < K; q++) {
      const px = x0 + (x1 - x0) * q / K + 250, pz = z0 + (z1 - z0) * q / K + 250, dx = (x1 - x0) / K, dz = (z1 - z0) / K, L2 = dx * dx + dz * dz || 1;
      for (let z = Math.max(0, Math.min(pz, pz + dz) - r | 0); z <= Math.min(N - 1, Math.max(pz, pz + dz) + r); z++) for (let x = Math.max(0, Math.min(px, px + dx) - r | 0); x <= Math.min(N - 1, Math.max(px, px + dx) + r); x++) { const u = Math.max(0, Math.min(1, ((x + 0.5 - px) * dx + (z + 0.5 - pz) * dz) / L2)), d = Math.hypot(x + 0.5 - px - dx * u, z + 0.5 - pz - dz * u), k = z * N + x; if (d < r && d < ax[k]) { ax[k] = d; od[k] = odd; bu[k] = b; st[k] = h; } } } }
  }
  const s0 = blur(B, 1), s1 = blur(D, 1), s2 = blur(st, 2); for (let i = 0; i < N * N; i++) { if (nav[i] !== 4 && out[i * 4 + 1] < 77) out[i * 4 + 1] = Math.max(out[i * 4 + 1], bu[i] > 0.5 ? 42 + s2[i] * 34 : s2[i] * 34); out[i * 4 + 2] = Math.min(255, Math.max(0, (nav[i] === 1 ? s1[i] : s0[i]) - 0.5) * 20); out[i * 4 + 3] = nav[i] !== 1 ? (W[i] > 12.5 ? 255 : Math.max(0, W[i] - 0.5) * 20) : ax[i] > 20 ? 255 : Math.min(250, (ax[i] + od[i]) * 16); }
}

/** Which half square metres lie on a raised surface: 1000 rows of 1000. L: list of rings lists. */
export function raised(L) {
  const M = Array.from({ length: 1000 }, () => new Uint8Array(1000)); for (const rings of L) {
    let z0 = 1e9, z1 = -1e9; for (const R of rings) for (let i = 1; i < R.length; i += 2) { z0 = Math.min(z0, R[i]); z1 = Math.max(z1, R[i]); }
    for (let y = Math.max(0, Math.ceil((z0 + 250) * 2 - 0.5)); y <= Math.min(999, (z1 + 250) * 2 - 0.5); y++) { const z = (y + 0.5) / 2 - 250, X = []; for (const R of rings) for (let i = 0, j = R.length - 2; i < R.length; j = i, i += 2) if (R[i + 1] > z !== R[j + 1] > z) X.push(R[i] + (R[j] - R[i]) * (z - R[i + 1]) / (R[j + 1] - R[i + 1])); X.sort((a, b) => a - b); for (let q = 0; q + 1 < X.length; q += 2) M[y].fill(1, Math.max(0, Math.ceil((X[q] + 250) * 2 - 0.5)), Math.min(1000, Math.floor((X[q + 1] + 250) * 2 + 0.5))); }
  } return M;
}

/** Kerbs: wherever a raised surface (rings = [outer, hole …], flat numbers) borders on the carriageway: a face, the stone on top, and a gutter of small setts. */
export function kerbs(rings, nav, F, high, gone = null) {
  const at = (x, z) => { const i = Math.floor(x + 250), j = Math.floor(z + 250); return i < 0 || j < 0 || i > 499 || j > 499 || high[(z + 250) * 2 | 0][(x + 250) * 2 | 0] ? 0 : nav[j * 500 + i]; };
  rings.forEach((R, r) => {
    const n = R.length / 2; let A = 0; for (let i = 0, j = n - 1; i < n; j = i++) A += R[j * 2] * R[i * 2 + 1] - R[i * 2] * R[j * 2 + 1]; const s = (A > 0 ? -1 : 1) * (r ? -1 : 1); let run = [];   // s: is the road on the right of the line (-dz, dx)?
    const done = () => { if (run.length >= 4) { if (s > 0) { F.strip(run, 0, 0.32, 0, 0, 8); F.strip(run, 0, 0, 0.1, 0, 32); F.strip(run, -0.15, 0, 0.1, 0.1, 33); } else { F.strip(run, -0.32, 0, 0, 0, 8); F.strip(run, 0, 0, 0, 0.1, 32); F.strip(run, 0, 0.15, 0.1, 0.1, 33); } } run = []; };
    for (let q = 0; q < n; q++) { const i = q * 2, j = (q + 1) % n * 2, ax = R[i], az = R[i + 1], dx = R[j] - ax, dz = R[j + 1] - az, L = Math.hypot(dx, dz); if (L < 0.02) continue; const nx = -dz / L * s, nz = dx / L * s, k = Math.ceil(L / 8);
      for (let c = 0; c < k; c++) { const mx = ax + dx * (c + 0.5) / k, mz = az + dz * (c + 0.5) / k, ok = L < 0.8 && run.length ? true : (at(mx + nx * 0.9, mz + nz * 0.9) === 1 || at(mx + nx * 0.5, mz + nz * 0.5) === 1) && at(mx + nx * 1.6, mz + nz * 1.6) === 1; if (!ok || gone?.(mx, mz)) { done(); continue; } if (!run.length) run.push(ax + dx * c / k, az + dz * c / k); run.push(ax + dx * (c + 1) / k, az + dz * (c + 1) / k); } }
    done();
  });
}
