// Berlin Life — Timetable (23 Dec 2026): the real timetable of the VBB (GTFS, CC BY 4.0) on the real tracks (tools/city/build_timetable.py).
// One source for everything that runs: the trains, trams and buses in the city (CityRail.js), the trains at the platforms of the metro (RealService.js),
// the departure boards and the map. Where a train is follows from the time only, so above and below ground it is the same train.
//   Service time = seconds since midnight. In the metro and while you ride it is the game clock itself (then the clock runs as fast as the trains need).
//   In the street a game day takes 144 minutes;
//   there the trains keep running in real seconds from the time at which you came up.
// Trams and buses stop for red: plan() works a whole trip out ahead with the clock of the lights (Lights.js). U-Bahn, S-Bahn and trains keep to the timetable to the second.
// Four kinds of day: w Monday to Thursday, f Friday, a Saturday, o Sunday. In the nights before a working day the U-Bahn and S-Bahn really stop, about one to four o'clock: you can be stranded (RealService.closed).
import { clock } from './Clock.js';
import { liftLine } from '../city/CityLift.js';
import { Lights } from './Lights.js';

const base = new URL('/assets/city/', location.href).href, DAY = 86400, WD = ['w', 'w', 'w', 'w', 'f', 'a', 'o'], V = { u: 20, l: 28, t: 14, b: 14, r: 60 }, DWELL = { u: 24, l: 32, t: 20, b: 14, r: 22 };   // r = regional trains
const buf = async f => (await fetch(base + f)).json();
/** RE1, RE2 and the airport express FEX (public/assets/city/regio.json, tools/city/build_regio.py): real tracks and stops, a timetable of our own. Every ten minutes from half past four until one, and quicker than the real ones: they are the short cut across a big map. */
function regio(L, n) {
  return L.map((l, q) => {
    const p = []; let x = 0, z = 0; for (let k = 0; k < l.x.length; k++) { x += l.x[k]; z += l.z[k]; p.push([x / 10, z / 10, l.h[k] / 10]); } const s = [0]; for (let k = 1; k < p.length; k++) s.push(s[k - 1] + Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]));
    const idx = l.s.map((_, k) => k), A = [0], D = [DWELL.r]; for (let k = 1; k < idx.length; k++) { A.push(D[k - 1] + Math.round((l.s[k][0] - l.s[k - 1][0]) / V.r + 15)); D.push(A[k] + DWELL.r); } const t = []; for (let v = 16200 + q * 150; v < 90000; v += l.gap || 600) t.push(v); const d = [{ pi: 0, t }];
    return { i: n + q, k: 'r', ref: l.r, gap: l.gap, colour: l.c, to: l.to, p, s, L: s.at(-1), stops: l.s, box: p.reduce((b, v) => [Math.min(b[0], v[0]), Math.min(b[1], v[1]), Math.max(b[2], v[0]), Math.max(b[3], v[1])], [1e9, 1e9, -1e9, -1e9]), P: [{ idx, A, D, total: D.at(-1) + DWELL.r }], D: { w: d, f: d, a: d, o: d }, boards: {} };
  });
}
/** Trams and buses meet red lights (Lights.js). How fast they may drive, how they speed up and brake (m/s, m/s²), the shortest stop when they are late, and how late a trip can end (s). */
const ROAD = { t: { v: 13.9, up: 1.1, down: 1.25, stay: 11 }, b: { v: 13.9, up: 1.2, down: 1.4, stay: 9 } }, LATE = 900;
/** From standstill to standstill over d metres with at most v: [time, top speed]. */
const leg = (K, d, v) => { const c = (1 / K.up + 1 / K.down) / 2, w = Math.min(v, Math.sqrt(d / c)); return [d / w + w * c, w]; };
/** Seconds after setting off at which you have come x metres, and the other way round. */
const after = (K, d, w, x) => { const a = w * w / 2 / K.up, b = w * w / 2 / K.down; return x < a ? Math.sqrt(2 * x / K.up) : x <= d - b ? w / K.up + (x - a) / w : w / K.up + (d - a - b) / w + w / K.down - Math.sqrt(2 * Math.max(0, d - x) / K.down); };
const come = (K, d, w, t) => { const a = w / K.up, m = (d - w * w / 2 / K.up - w * w / 2 / K.down) / w; return t < a ? K.up * t * t / 2 : t < a + m ? w * w / 2 / K.up + (t - a) * w : d - K.down * Math.max(0, a + m + w / K.down - t) ** 2 / 2; };
const plans = new WeakMap();
/** One trip from the first stop to the last, with every red light on the way: { M: [[start, metres, length, top speed, end, number of the next stop] …], out: [when it leaves stop k], at: [when it is there], total }.
 *  It depends on the timetable, the minute of departure and the clock of the lights only: the same tram is in the same place for everybody. Who waited drives on faster and stands shorter, until he is on time again. */
function plan(l, P, t0) {
  let of = plans.get(P); if (!of) plans.set(P, of = new Map()); const key = Math.round(t0); let r = of.get(key); if (r) return r; if (of.size > 40) of.delete(of.keys().next().value);
  const K = ROAD[l.k], { idx, A, D } = P, n = idx.length, X = l.lights ||= Lights.along(l.p, l.s), M = [], at = [0], out = [D[0]], dw = DWELL[l.k]; let now = D[0], q = 0;
  for (let i = 1; i < n; i++) {
    let pos = l.stops[idx[i - 1]][0]; const end = Math.max(pos + 0.1, l.stops[idx[i]][0]), goal = Math.max(now + 5, Math.min(A[i], D[i] - dw)); while (q < X.length && X[q].s <= pos - 0.5) q++; let e = q; while (e < X.length && X[e].s < end - 0.5) e++;
    if (e > q && X[q].s - pos < 7) { now += Lights.wait(X[q].c, X[q].g, key + now); pos += 0; }   // the light stands right behind the stop: it leaves when it is green
    out[i - 1] = now; let first = true;
    while (pos < end - 0.05) {
      let d = end - pos, left = 0; for (let k = q; k < e; k++) if (X[k].s > pos + 0.3) left++; const time = goal - now - left * 8; let v = K.v; if (time > d / K.v) { let lo = 6.5, hi = K.v; for (let k = 0; k < 7; k++) { const m = (lo + hi) / 2; if (leg(K, d, m)[0] > time) lo = m; else hi = m; } v = hi; }
      let to = e, stop = -1; for (;;) { const [, w] = leg(K, d, v); let hit = -1; for (let k = q; k < to; k++) { const x = X[k].s - pos; if (x <= 0.3 || first && k === q && x < 7) continue; const T = key + now + after(K, d, w, Math.min(d, x)), s = Lights.phase(X[k].c, T) - (X[k].g ? 28 : 0), g = X[k].g ? 22 : 22; if (!(s >= 0 && s < g + 1.5)) { hit = k; break; } } if (hit < 0) break; stop = to = hit; d = X[hit].s - pos; }   // over the line in the first moment of amber, not later
      const [T, w] = leg(K, d, v); M.push([now, pos, d, w, now + T, i]); now += T; pos += d; first = false; if (stop >= 0) { now += Lights.wait(X[stop].c, X[stop].g, key + now) + 0.8; if (Lights.wait(X[stop].c, X[stop].g, key + now)) now += Lights.wait(X[stop].c, X[stop].g, key + now); }
    }
    at[i] = now; now = i < n - 1 ? Math.max(D[i], now + K.stay) : now;
  }
  out[n - 1] = now + dw; r = { M, at, out, total: now + dw }; of.set(key, r); return r;
}
export const Timetable = {
  lines: null, places: null, ready: null, anchor: null, free: false,
  load() {
    return (this.ready ||= Promise.all([buf('lines.json'), buf('timetable.json'), buf('stations.json'), buf('regio.json').catch(() => []), buf('ams_lines.json').catch(() => []), buf('ams_timetable.json').catch(() => ({ L: [] })), Lights.load(base + 'lights.json')]).then(([L, T, P, R, AL, AT]) => {
      // The NS leaves on the minute but runs as fast as the RE of Berlin: Schiphol to Centraal in about seven minutes instead of seventeen
      this.places = P; const real = (L, T, i0, lift) => L.map((l, i) => {
        let p = [], x = 0, z = 0; for (let k = 0; k < l.x.length; k++) { x += l.x[k]; z += l.z[k]; p.push([x / 10, z / 10, l.h ? l.h[k] / 10 : 0]); } if (lift) p = liftLine(l.r, p); const s = [0]; for (let k = 1; k < p.length; k++) s.push(s[k - 1] + Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]));
        const t = T.L[i], o = { i: i + i0, k: l.k, ref: l.r, colour: l.c, to: l.to, p, s, L: s.at(-1), stops: l.s, box: p.reduce((b, q) => [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[0]), Math.max(b[3], q[1])], [1e9, 1e9, -1e9, -1e9]) };
        o.P = t.p.map(([f, a, w]) => { const n = a.length, idx = Array.isArray(f) ? f : a.map((_, k) => f + k), A = [], D = []; let c = 0; for (let k = 0; k < n; k++) { c += a[k] * T.unit; const d = k ? Math.abs(l.s[idx[k]][0] - l.s[idx[k - 1]][0]) : 0, arr = k ? (l.k === 'r' ? D[k - 1] + Math.round(d / V.r + 15) : Math.max(c, D[k - 1] + d / V[l.k] + 8)) : 0; A.push(arr); D.push(l.k === 'r' ? arr + (k ? DWELL.r : 0) : Math.max(c + (w ? w[k] * T.unit : 0), arr)); } return { idx, A, D, total: D[n - 1] + DWELL[l.k] }; });
        o.D = Object.fromEntries('wfao'.split('').map(k => [k, (t[k] === 0 ? t.w : t[k]).map(([pi, ...d]) => { let c = 0; return { pi, t: d.map(v => (c += v) * T.unit) }; })])); o.boards = {}; return o;
      }); const lines = real(L, T, 0, true); lines.push(...regio(R, lines.length));
      // Amsterdam (tools/city/build_ams_lines.py): t = trams, l = metro, r = trains of the NS, all with `ams`. They come last, so the numbers of the lines of Berlin stay what they were
      for (const l of AT.L.length === AL.length ? real(AL, AT, lines.length, false) : []) lines.push(Object.assign(l, { ams: true })); this.lines = lines; return lines;
    }).catch(e => { this.ready = null; console.error('[Berlin Life] timetable', e); throw e; }));
  },
  /** The lines of the city where x lies: Berlin, or Amsterdam 60 km to the west. */
  of(x) { const a = x < -40000; this._of ||= {}; return this.lines ? (this._of[a] ||= this.lines.filter(l => !!l.ams === a)) : []; },
  // ── Time ──
  /** Seconds since midnight, for everything that runs. */
  get S() { return this.free && this.anchor ? this.anchor.s + (performance.now() - this.anchor.at) / 1000 : clock.minute * 60; },
  get wd() { return this.free && this.anchor ? this.anchor.wd : clock.weekday; },
  /** free = you are in the street: real seconds from now on. */
  run(free) { if (free && !this.free) this.anchor = { s: clock.minute * 60, wd: clock.weekday, at: performance.now() }; this.free = free; },
  again() { if (this.free) { this.free = false; this.run(true); } },
  /** The service days that matter now: [key, shift in seconds]. */
  days() { const wd = this.wd, prev = WD[(wd + 6) % 7]; return [[WD[wd], 0], [prev, -DAY], [WD[(wd + 1) % 7], DAY]]; },
  // ── Where everything is ──
  /** Every trip of a line that is on its way now: fn(id, pattern, seconds since its start). */
  each(l, fn) {
    const S = this.S; for (const [key, sh] of this.days()) { if (sh > 0 && S < DAY - 60) continue; if (sh < 0 && S > 18000) continue; for (const { pi, t } of l.D[key]) { const P = l.P[pi]; let a = 0, b = t.length; const slack = ROAD[l.k] ? LATE : 0, lo = S - sh - P.total - slack, hi = S - sh + DWELL[l.k]; while (a < b) { const m = (a + b) >> 1; if (t[m] <= lo) a = m + 1; else b = m; } for (; a < t.length && t[a] <= hi; a++) if (!slack || S - sh - t[a] < P.total - DWELL[l.k] || plan(l, P, t[a] + sh).total > S - sh - t[a]) fn(`${l.i}.${key}${sh < 0 ? '-' : sh > 0 ? '+' : ''}.${pi}.${t[a]}`, P, S - sh - t[a]); } }
  },
  /** Seconds since the start of a trip with this id, and its pattern. */
  trip(id) { const [li, key, pi, t0] = id.split('.'), l = this.lines[+li], sh = key[1] === '-' ? -DAY : key[1] === '+' ? DAY : 0; return { l, P: l.P[+pi], t0: +t0 + sh, t: this.S - sh - +t0 }; },
  /** → [distance along the line, speed, index in the pattern of the stop where it stands or −1, index of the next stop]. */
  where(l, P, t) {
    const { idx, A, D } = P, n = idx.length, dw = DWELL[l.k], s = k => l.stops[idx[k]][0]; if (ROAD[l.k]) return this.road(l, P, t); if (t <= D[0]) return [s(0), 0, 0, 1]; let i = 1, j = n - 1; while (i < j) { const m = (i + j) >> 1; if (D[m] < t) i = m + 1; else j = m; }
    const run = A[i] - D[i - 1], stand = D[i] - A[i] >= dw ? 0 : Math.min(dw - (D[i] - A[i]), run * 0.35), arr = i === n - 1 ? A[i] : A[i] - stand; if (t >= arr) return [s(i), 0, i, Math.min(n - 1, i + 1)];
    const T = arr - D[i - 1], f = (t - D[i - 1]) / T, d = s(i) - s(i - 1), r = Math.min(0.4, (l.k === 'r' ? 900 : 60) / Math.max(80, d)), e = f < r ? f * f / (2 * r) : f > 1 - r ? 1 - r - (1 - f) * (1 - f) / (2 * r) : f - r / 2; return [s(i - 1) + d * Math.min(1, e / (1 - r)), d / T, -1, i];
  },
  /** The same for a tram or a bus, which stops for red. Standing at a light is not standing at a stop: speed 0, but −1 as the number of the stop. */
  road(l, P, t) {
    const { idx } = P, n = idx.length, { M, at, out } = plan(l, P, this.S - t), s = k => l.stops[idx[k]][0]; if (!M.length || t <= out[0]) return [s(0), 0, 0, Math.min(1, n - 1)]; let i = 0, j = M.length - 1; while (i < j) { const m = (i + j + 1) >> 1; if (M[m][0] <= t) i = m; else j = m - 1; }
    const [a, x, d, w, e, k] = M[i]; if (t < e) { const K = ROAD[l.k], u = t - a, y = come(K, d, w, u); return [x + y, Math.max(0, Math.min(w, u * K.up, (e - t) * K.down)), -1, k]; } if (t >= at[k] && (t <= out[k] || k === n - 1)) return [s(k), 0, k, Math.min(n - 1, k + 1)]; return [x + d, 0, -1, k];
  },
  /** How many seconds behind the timetable a trip is at each stop. */
  late(l, P, t0) { const r = plan(l, P, t0); return P.A.map((a, i) => (i ? Math.round(r.at[i] - a) : 0)); },
  /** How far the doors are open, 0 … 1: a moment after the train stands still until just before it leaves. */
  door(l, P, t) {
    const [, , i] = this.where(l, P, t); if (i < 0) return 0; const { A, D } = P, n = A.length, dw = DWELL[l.k]; let a = -dw, e = D[0]; if (i > 0) { a = A[i]; e = i === n - 1 ? P.total : D[i]; if (i < n - 1 && D[i] - A[i] < dw) a -= Math.min(dw - (D[i] - A[i]), (A[i] - D[i - 1]) * 0.35); } return Math.max(0, Math.min(1, (t - a - 0.8) / 0.7, (e - 1.3 - t) / 0.8));
  },
  /** Jump ahead (you wait for the next train): everything that runs goes along. */
  skip(sec) { if (this.free && this.anchor && sec > 0) this.anchor.s += sec; },
  at(l, s, out = [0, 0, 0]) { const S = l.s; s = Math.max(0, Math.min(l.L - 0.01, s)); let i = 0, j = S.length - 1; while (i < j - 1) { const m = (i + j) >> 1; if (S[m] <= s) i = m; else j = m; } const a = l.p[i], b = l.p[i + 1] || a, f = (s - S[i]) / (S[i + 1] - S[i] || 1); out[0] = a[0] + (b[0] - a[0]) * f; out[1] = a[1] + (b[1] - a[1]) * f; out[2] = a[2] < 0 || b[2] < 0 ? -1 : a[2] + (b[2] - a[2]) * f; return out; },
  dest(l, P) { return l.stops[P.idx.at(-1)][1]; },
  // ── Stations ──
  /** Next departures at a stop: [{ id, in (seconds), dest, P, j }], soonest first. */
  next(l, stop, n = 4, back = 12) {
    const S = this.S, out = []; for (const [key, sh] of this.days()) { if (sh < 0 && S > 18000 || sh > 0 && S < DAY - 5400) continue; const B = (l.boards[key + stop] ||= (() => { const b = []; for (const { pi, t } of l.D[key]) { const P = l.P[pi], j = P.idx.indexOf(stop); if (j < 0 || j === P.idx.length - 1) continue; for (const v of t) b.push([v + P.A[j], pi, j, v]); } return b.sort((p, q) => p[0] - q[0]); })()); let a = 0, b = B.length; const lo = S - sh - back; while (a < b) { const m = (a + b) >> 1; if (B[m][0] < lo) a = m + 1; else b = m; } for (let k = 0; a < B.length && k < n; a++, k++) { const [arr, pi, j, t0] = B[a], P = l.P[pi]; out.push({ id: `${l.i}.${key}${sh < 0 ? '-' : sh > 0 ? '+' : ''}.${pi}.${t0}`, in: arr + sh - S, dest: this.dest(l, P), P, j }); } } return out.sort((p, q) => p.in - q.in).slice(0, n);
  },
  /** Position of a game station: by line and number, else by name. */
  spot(line, i, name) { let b = null; for (const p of this.places || []) for (const l of p.l) if (l[0] === line && l[1] === i) return [l[2], l[3], p]; for (const p of this.places || []) if (p.n === name) b = [p.x, p.z, p]; return b; },
  /** Which entry of the timetable serves a row of stations in this order (metres), and which stop each of them is. */
  route(ref, pts) {
    let best = null; for (const l of this.lines || []) { if (l.ref !== ref) continue; const m = pts.map(q => { if (!q) return -1; let b = -1, bd = 420; l.stops.forEach(([s], k) => { const a = this.at(l, s), d = Math.hypot(a[0] - q[0], a[1] - q[1]); if (d < bd) { bd = d; b = k; } }); return b; }); let up = 0, n = 0; for (let k = 1; k < m.length; k++) if (m[k] >= 0 && m[k - 1] >= 0) { n++; if (m[k] > m[k - 1]) up++; } const v = n ? up / n * Math.min(1, n / 3) : 0; if (v > 0.5 && (!best || v > best.v)) best = { v, l, m }; } return best;
  },
};
// The game was away (another app, the screen off): the trains waited too, so your train is still where you left it.
let away = 0; document.addEventListener('visibilitychange', () => { const t = performance.now(); if (document.hidden) away = t; else if (away) { if (Timetable.anchor) Timetable.anchor.at += t - Math.max(away, Timetable.anchor.at); away = 0; } });
(globalThis.BerlinDev ??= {}).Timetable = Timetable;
