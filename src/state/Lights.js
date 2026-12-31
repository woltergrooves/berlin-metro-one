// Berlin Life — Lights (31 Dec 2026, B4): every crossing with traffic lights, and what its lights say at any moment.
// One clock for all: seconds of service time (Timetable.S). So the colour follows from place and time only: the same for everybody, and a tram or bus can work out now which light it will meet later.
//   Data: public/assets/city/lights.json (tools/city/build_lights.mjs). CitySignals.js draws the lights and holds the cars and people, Timetable.js the trams and buses.
export const CYCLE = 56, G0 = 22, G1 = 50, RED = 0, AMBER = 1, GREEN = 2, READY = 3;   // 0 … G0 green along the main road, 28 … G1 for the side road. READY = red and amber, just before green
const CELL = 100, grid = new Map(), key = (x, z) => Math.floor(x / CELL) * 65536 + Math.floor(z / CELL); let ready = null;
export const Lights = {
  list: [],
  load(url) { return (ready ||= fetch(url).then(r => { if (!r.ok) throw new Error('lights ' + r.status); return r.json(); }).then(L => { this.use(L); return true; }).catch(e => { console.warn('[City] lights', e); return false; })); },
  use(L) { grid.clear(); this.list = L.map(([x, z, ux, uz, r, n, hx, hz]) => this.make({ x, z, u: [ux / 1000, uz / 1000], r: r / 10, n, hx, hz })); for (const c of this.list) { const k = key(c.x, c.z); let l = grid.get(k); if (!l) grid.set(k, l = []); l.push(c); } },
  /** Each crossing has its own shift in the round of 56 s. */
  make(c) { c.off = Math.abs(Math.round(c.x * 3.7 + c.z * 1.9)) % CYCLE; c.one = c.n < 2; return c; },
  /** The crossing a mast at (x, z) belongs to, or null. */
  of(x, z) { let b = null, bd = 1e9; for (const c of this.near(x, z, 50)) if (Math.abs(x - c.x) <= c.hx + 1.5 && Math.abs(z - c.z) <= c.hz + 1.5) { const d = Math.hypot(x - c.x, z - c.z); if (d < bd) { bd = d; b = c; } } return b; },
  near(x, z, r) { const out = []; for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) for (const c of grid.get(i * 65536 + j) || []) if (Math.hypot(c.x - x, c.z - z) <= r) out.push(c); return out; },
  /** 0 = you drive along the main road, 1 = you come from the side. */
  group(c, dx, dz) { return Math.abs(dx * c.u[0] + dz * c.u[1]) > 0.707 ? 0 : 1; },
  phase(c, T) { return (((T + c.off) % CYCLE) + CYCLE) % CYCLE; },
  /** The light for traffic of group g at service time T. */
  state(c, g, T) { const t = this.phase(c, T); if (g === 0) return t < G0 ? GREEN : t < G0 + 3 ? AMBER : t > CYCLE - 1.6 ? READY : RED; return t >= 28 && t < G1 ? GREEN : t >= G1 && t < G1 + 3 ? AMBER : t > 26.4 && t < 28 ? READY : RED; },
  /** Seconds from T until it is green for group g (0 = it is). */
  wait(c, g, T) { const t = this.phase(c, T), a = g ? 28 : 0, e = g ? G1 : G0; return t >= a && t < e ? 0 : (a - t + CYCLE) % CYCLE; },
  /** The lights along a line of trams or buses, in the order you meet them: [{ s: where the front stops (m along the line), c, g }]. p = points [x, z, height], S = metres. */
  along(p, S) {
    const best = new Map(); for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], L = S[i] - S[i - 1]; if (L < 0.01) continue; if (Math.max(a[2], b[2]) > 2.5 || a[2] < 0 || b[2] < 0) continue; const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, n = Math.ceil(L / 60);
      for (let k = 0; k < n; k++) for (const c of this.near(a[0] + ux * L * (k + 0.5) / n, a[1] + uz * L * (k + 0.5) / n, 62)) { const t = Math.max(0, Math.min(L, (c.x - a[0]) * ux + (c.z - a[1]) * uz)), d = Math.hypot(a[0] + ux * t - c.x, a[1] + uz * t - c.z); if (d > Math.min(c.r, 14)) continue; const s = S[i - 1] + t; let l = best.get(c); if (!l) best.set(c, l = []); const o = l.find(q => Math.abs(q.s - s) < 80); if (!o) l.push({ s, d }); else if (d < o.d) { o.s = s; o.d = d; } }
    }
    const at = s => { let i = 1, j = S.length - 1; while (i < j) { const m = (i + j) >> 1; if (S[m] < s) i = m + 1; else j = m; } const f = Math.max(0, Math.min(1, (s - S[i - 1]) / (S[i] - S[i - 1] || 1))), a = p[i - 1], b = p[i]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }, out = [];
    for (const [c, l] of best) for (const { s } of l) { let q = s; while (q > 0 && s - q < 45 && Math.hypot(at(q)[0] - c.x, at(q)[1] - c.z) < c.r + 0.8) q -= 0.5; if (q <= 1) continue; const a = at(Math.max(0, q - 5)), b = at(q); out.push({ s: q, c, g: this.group(c, b[0] - a[0] ? (b[0] - a[0]) / Math.hypot(b[0] - a[0], b[1] - a[1]) : 0, b[1] - a[1] ? (b[1] - a[1]) / Math.hypot(b[0] - a[0], b[1] - a[1]) : 0) }); }
    return out.sort((a, b) => a.s - b.s);
  },
};
