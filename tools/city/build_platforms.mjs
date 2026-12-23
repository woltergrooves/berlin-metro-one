// Berlin Life — platforms of the open-air stations at their real place (23 Dec 2026) → public/assets/city/platforms.json
//   node scripts/fetch-city.mjs && node tools/city/build_platforms.mjs [--report]
// Outlines come from the city tiles (meta.pl, OpenStreetMap), tracks from lines.json, entrances from stations.json. For every platform a flight of
// stairs is looked for that really ends on a pavement or in a yard; where there is none (canal, house, carriageway below) `stairs` stays empty and
// the entrances in the street bring you up. A new round = more lines in ROUND.
import { liftLine } from '../../src/city/CityLift.js'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
const root = path.resolve(import.meta.dirname, '../..'), A = path.join(root, 'public/assets/city'), report = process.argv.includes('--report'), json = f => JSON.parse(fs.readFileSync(path.join(A, f)));
/** game line → [numbers of the stations, lines whose trains stop there too]. */
const ROUND = { U1: [[5, 6, 7, 8, 9, 10, 11, 12], ['U1', 'U3']], U2: [[2, 3, 15, 16, 17, 28], ['U2']] };
const RISE = 0.95, EDGE = 1.42, SW = 1.7, RUN = 1.72, STEP = 3, WALK = new Set([0, 2, 5, 6]), HOUSE = 3;   // floor above the rail · edge of the platform from the middle of the track · width of the stairs · metres forward per metre down · ground you can walk on (CityStream NAV)
const lines = json('lines.json').map((l, i) => { let x = 0, z = 0; const p = liftLine(l.r, l.x.map((v, k) => { x += v; z += l.z[k]; return [x / 10, z / 10, l.h ? l.h[k] / 10 : 0]; })), s = [0]; for (let k = 1; k < p.length; k++) s.push(s[k - 1] + Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1])); return { i, k: l.k, ref: l.r, to: l.to, p, s, L: s.at(-1), stops: l.s }; }), stations = json('stations.json');
// beyond the last stop the track goes straight on, at the same height
const at = (l, s) => { let i = 0; while (i < l.s.length - 2 && l.s[i + 1] <= s) i++; const a = l.p[i], b = l.p[i + 1], f = (s - l.s[i]) / (l.s[i + 1] - l.s[i] || 1), g = Math.max(0, Math.min(1, f)); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * g]; };
const dir = (l, s) => { const a = at(l, s - 1.5), b = at(l, s + 1.5), n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / n, (b[1] - a[1]) / n]; };
const tiles = new Map(); function tile(i, j) { const k = `${i}_${j}`; if (tiles.has(k)) return tiles.get(k); let t = null; const f = path.join(A, 't2', k + '.bct'); if (fs.existsSync(f)) { let b = fs.readFileSync(f); if (b[0] === 0x1f && b[1] === 0x8b) b = zlib.gunzipSync(b); const n = b.readUInt32LE(0), m = JSON.parse(b.subarray(4, 4 + n)), B = b.subarray(4 + n), [, , o, l] = m.s.nav, nav = Uint8Array.from(B.subarray(o, o + l)); if (m.v === 2) for (let q = 500; q < nav.length; q++) nav[q] ^= nav[q - 500]; t = { m, nav, cx: (i + 0.5) * 500, cz: (j + 0.5) * 500 }; } tiles.set(k, t); return t; }
const navAt = (x, z) => { const i = Math.floor(x / 500), j = Math.floor(z / 500), t = tile(i, j); return t ? t.nav[Math.floor(z - j * 500) * 500 + Math.floor(x - i * 500)] : -1; };
const inside = (q, x, z) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if (q[i][1] > z !== q[j][1] > z && x < (q[j][0] - q[i][0]) * (z - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) c = !c; return c; };
const edge = (q, x, z) => { let b = 1e9; q.forEach((a, i) => { const c = q[(i + 1) % q.length], dx = c[0] - a[0], dz = c[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); b = Math.min(b, Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z)); }); return b; };
const out = [];
for (const [ln, [ids, refs]] of Object.entries(ROUND)) for (const id of ids) {
  const st = stations.find(s => s.l.some(l => l[0] === ln && l[1] === id)), [, , X, Z] = st.l.find(l => l[0] === ln && l[1] === id), cand = [];
  for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) { const t = tile(Math.floor(X / 500) + a, Math.floor(Z / 500) + b); for (const p of t?.m.pl || []) { if (p[1]) continue; const q = []; for (let i = 3; i + 1 < p.length; i += 2) q.push([p[i] / 40 + t.cx, p[i + 1] / 40 + t.cz]); const c = q.reduce((s, v) => [s[0] + v[0] / q.length, s[1] + v[1] / q.length], [0, 0]); if (Math.hypot(c[0] - X, c[1] - Z) < 130) cand.push(q); } }
  // the tracks along each platform: the line has to run along the edge for most of its length, not cross it; every line belongs to the platform it is closest to
  const plats = cand.map(q => ({ q, T: [] }));
  for (const l of lines) {
    if (!refs.includes(l.ref)) continue; let best = null;
    for (const P of plats) l.stops.forEach(([s], k) => { const m = at(l, s); if (Math.hypot(m[0] - X, m[1] - Z) > 130) return; let ok = 0, sum = 0, side = 0; for (let o = -45; o <= 45; o += 5) { const p = at(l, s + o), d = edge(P.q, p[0], p[1]), [ux, uz] = dir(l, s + o); if (inside(P.q, p[0], p[1]) ? d < 0.8 : d < 4.2) { ok++; sum += d; } for (const g of [1, -1]) if (inside(P.q, p[0] - uz * 3.4 * g, p[1] + ux * 3.4 * g)) side += g; } if (ok >= 11 && Math.abs(side) > 5 && (!best || sum / ok < best.d)) best = { P, d: sum / ok, l, stop: k, s, side: Math.sign(side) }; });
    if (best) best.P.T.push(best);
  }
  const rec = { line: ln, i: id, n: st.n, x: X, z: Z, others: st.l.filter(l => l[0] !== ln || l[1] !== id).map(l => [l[0], l[1]]), p: [] };
  for (const P of plats) {
    if (!P.T.length) continue; const t0 = P.T[0], second = P.T.find(t => { const a = dir(t0.l, t0.s), b = dir(t.l, t.s), same = a[0] * b[0] + a[1] * b[1] > 0; return same ? t.side !== t0.side : t.side === t0.side; });
    const S = []; for (let u = -84; u <= 84; u += STEP) {
      const c = at(t0.l, t0.s + u), [ux, uz] = dir(t0.l, t0.s + u), nx = -uz * t0.side, nz = ux * t0.side; let a = null, b = null; for (let v = 0; v < 21; v += 0.1) { const on = inside(P.q, c[0] + nx * v, c[1] + nz * v); if (on && a === null) a = v; if (on) b = v; if (!on && a !== null && v - b > 1) break; } if (a === null || b - a < 1.2) { if (S.length > 5) break; S.length = 0; continue; }
      let y = c[2]; if (second) { let m = null; for (let s = second.s - 110; s <= second.s + 110; s += 0.5) { const q = at(second.l, s), al = (q[0] - c[0]) * ux + (q[1] - c[1]) * uz; if (!m || Math.abs(al) < m[0]) m = [Math.abs(al), (q[0] - c[0]) * nx + (q[1] - c[1]) * nz, q[2]]; } if (m[1] > a + 2) { b = Math.min(b, m[1] - EDGE); y = (y + m[2]) / 2; } const far = v => { let d = 1e9; for (let s = second.s - 110; s <= second.s + 110; s += 1) { const q = at(second.l, s); d = Math.min(d, Math.hypot(q[0] - c[0] - nx * v, q[1] - c[1] - nz * v)); } return d; }; if (a < 3.4) a = EDGE; while (b > a + 1.2 && far(b) < EDGE - 0.02) b -= 0.05; if (far(a) < EDGE - 0.1) b = a; }
      a = a < 3.4 ? EDGE : a; for (const t of P.T) if (t !== second && t !== t0) { const far = v => { let d = 1e9; for (let s = t.s - 90; s <= t.s + 90; s += 1) { const q = at(t.l, s); d = Math.min(d, Math.hypot(q[0] - c[0] - nx * v, q[1] - c[1] - nz * v)); } return d; }; while (a < 2.6 && far(a) < EDGE - 0.02) a += 0.05; }   // a second line on (almost) the same track
      if (b - a < 1.2) { if (S.length > 5) break; S.length = 0; continue; } S.push([c[0], c[1], y + RISE, nx, nz, a, b]);
    }
    if (S.length < 12) { console.log('too short', ln, st.n, S.length); continue; }
    const U = (S.length - 1) * STEP, on = (u, v) => { const k = Math.max(0, Math.min(S.length - 1.001, u / STEP)), i = Math.floor(k), f = k - i, A = S[i], B = S[i + 1], w = j => A[j] + (B[j] - A[j]) * f; return { x: w(0) + w(3) * v, z: w(1) + w(4) * v, y: w(2), a: w(5), b: w(6) }; };
    // stairs
    const near = (x, z) => Math.min(...st.e.map(e => Math.hypot(e[0] - x, e[1] - z))); let best = null, hall = null;
    for (let u0 = 3; u0 <= U - 3; u0 += 1) for (const d of [1, -1]) {
      const T = on(u0, 0), island = !!second, w = T.b - T.a, v0 = island ? (T.a + T.b) / 2 - SW / 2 : T.b - SW - 0.12, tight = L => { for (let k = 0; k <= L; k += 1) { const q = on(u0 + d * k, 0); if (v0 - q.a < 1.1 || (island ? q.b - v0 - SW < 1.1 : q.b - v0 - SW < 0)) return true; } return false; }; void w;
      const h = T.y - 0.1, L = h * RUN; if (u0 + d * L > 1.5 && u0 + d * L < U - 1.5 && !tight(L)) { let ok = true; for (let k = 0; k <= L + 2.6 && ok; k += 0.7) for (const v of [v0 - 0.1, v0 + SW / 2, v0 + SW + 0.1]) { const q = on(u0 + d * k, v), n = navAt(q.x, q.z), under = h - k / RUN; if (n === HOUSE || under < 4 && !WALK.has(n)) { ok = false; break; } } if (ok) { const f = on(u0 + d * (L + 1), v0 + SW / 2), D = near(f.x, f.z), pit = st.l.length > 1 && st.e.some(e => { if (e[3]) return false; for (let k = 0; k <= 6; k++) for (let j = L - 5; j <= L + 1.5; j++) { const q = on(u0 + d * j, v0 + SW / 2); if (Math.hypot(e[0] + Math.cos(e[2]) * k - q.x, e[1] + Math.sin(e[2]) * k - q.z) < 2.6) return true; } return false; }); if (!pit && (!best || D < best.D)) best = { D, u: u0, d, v: v0, len: L, open: 1 }; } }
      const H = 5.6; if (u0 + d * H > 2 && u0 + d * H < U - 2 && !tight(H)) { const f = on(u0 + d * H, v0 + SW / 2), D = near(f.x, f.z) + Math.abs(Math.abs(u0 - U / 2) - U / 4) * 0.3; if (!hall || D < hall.D) hall = { D, u: u0, d, v: v0, len: H, open: 0 }; }
    }
    const r = (v, n = 2) => +v.toFixed(n), sts = [best || hall].filter(Boolean).map(q => ({ u: r(q.u), d: q.d, v: r(q.v), w: SW, len: r(q.len), open: q.open }));
    rec.p.push({ s: S.map(q => [r(q[0]), r(q[1]), r(q[2]), r(q[3], 4), r(q[4], 4), r(q[5]), r(q[6])]), t: P.T.map(t => [t.l.i, t.stop, t.side]), st: sts, ...(second ? { two: 1 } : {}) });
    if (report) console.log(`  ${ln} ${id} ${st.n}: ${U} m · edge ${Math.min(...S.map(q => q[5])).toFixed(1)} · wide ${Math.min(...S.map(q => q[6] - q[5])).toFixed(1)}–${Math.max(...S.map(q => q[6] - q[5])).toFixed(1)} · y ${S[0][2].toFixed(1)}–${S.at(-1)[2].toFixed(1)} · ${P.T.map(t => t.l.ref + '→' + t.l.to + ' ' + t.side + ' ' + t.d.toFixed(1)).join(', ')} · stairs ${sts.map(q => (q.open ? 'to the street' : 'into the hall') + ` u ${q.u} d ${q.d} len ${q.len}`).join() || 'NONE'}${best ? ' ' + best.D.toFixed(0) + ' m from entrance' : ''}`);
  }
  out.push(rec);
}
// ── Checks ──
let bad = 0; const fail = t => { bad++; console.log('✗', t); };
for (const s of out) { if (!s.p.length) fail(`${s.n}: no platform`); for (const p of s.p) { if (!p.st.length) fail(`${s.n}: no stairs`); for (const [li, , side] of p.t) { const l = lines[li]; for (const q of p.s) for (const v of [q[5], q[6]]) { const x = q[0] + q[3] * v, z = q[1] + q[4] * v; let m = 1e9; const k = l.stops[p.t.find(t => t[0] === li)[1]][0]; for (let u = k - 110; u <= k + 110; u += 1) { const c = at(l, u); m = Math.min(m, Math.hypot(c[0] - x, c[1] - z)); } if (m < EDGE - 0.12) { fail(`${s.n}: ${l.ref}→${l.to} ${m.toFixed(2)} m from the edge`); break; } } void side; } } }
const dirs = new Map(); for (const s of out) for (const p of s.p) for (const t of p.t) { const k = s.line + s.i; dirs.set(k, (dirs.get(k) || new Set()).add(lines[t[0]].ref + lines[t[0]].to)); } for (const s of out) { const n = dirs.get(s.line + s.i)?.size || 0, want = s.line === 'U1' ? 4 : 2; if (n < want) fail(`${s.n}: ${n} of ${want} directions`); }
fs.writeFileSync(path.join(A, 'platforms.json'), JSON.stringify(out)); console.log(`${out.length} stations, ${out.reduce((n, s) => n + s.p.length, 0)} platforms, ${out.reduce((n, s) => n + s.p.reduce((m, p) => m + p.st.filter(q => q.open).length, 0), 0)} staircases to the street, ${bad} faults, ${(fs.statSync(path.join(A, 'platforms.json')).size / 1024).toFixed(0)} KB`); process.exit(bad ? 1 : 0);
