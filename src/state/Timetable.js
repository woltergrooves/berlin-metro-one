// Berlin Life — Timetable (23 Dec 2026): the real timetable of the VBB (GTFS, CC BY 4.0) on the real tracks (tools/city/build_timetable.py).
// One source for everything that runs: the trains, trams and buses in the city (CityRail.js), the trains at the platforms of the metro (RealService.js),
// the departure boards and the map. Where a train is follows from the time only, so above and below ground it is the same train.
//   Service time = seconds since midnight. In the metro and while you ride it is the game clock itself (then the clock runs as fast as the trains need).
//   In the street a game day takes 144 minutes;
//   there the trains keep running in real seconds from the time at which you came up.
// Four kinds of day: w Monday to Thursday, f Friday, a Saturday, o Sunday. In the nights before a working day the U-Bahn and S-Bahn really stop, about one to four o'clock: you can be stranded (RealService.closed).
import { clock } from './Clock.js';
import { liftLine } from '../city/CityLift.js';

const base = new URL('/assets/city/', location.href).href, DAY = 86400, WD = ['w', 'w', 'w', 'w', 'f', 'a', 'o'], V = { u: 20, l: 28, t: 14, b: 14, r: 60 }, DWELL = { u: 24, l: 32, t: 20, b: 14, r: 22 };   // r = regional trains
const buf = async f => (await fetch(base + f)).json();
/** RE1, RE2 and the airport express FEX (public/assets/city/regio.json, tools/city/build_regio.py): real tracks and stops, a timetable of our own. Every ten minutes from half past four until one, and quicker than the real ones: they are the short cut across a big map. */
function regio(L, n) {
  return L.map((l, q) => {
    const p = []; let x = 0, z = 0; for (let k = 0; k < l.x.length; k++) { x += l.x[k]; z += l.z[k]; p.push([x / 10, z / 10, l.h[k] / 10]); } const s = [0]; for (let k = 1; k < p.length; k++) s.push(s[k - 1] + Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]));
    const idx = l.s.map((_, k) => k), A = [0], D = [DWELL.r]; for (let k = 1; k < idx.length; k++) { A.push(D[k - 1] + Math.round((l.s[k][0] - l.s[k - 1][0]) / V.r + 15)); D.push(A[k] + DWELL.r); } const t = []; for (let v = 16200 + q * 150; v < 90000; v += l.gap || 600) t.push(v); const d = [{ pi: 0, t }];
    return { i: n + q, k: 'r', ref: l.r, colour: l.c, to: l.to, p, s, L: s.at(-1), stops: l.s, box: p.reduce((b, v) => [Math.min(b[0], v[0]), Math.min(b[1], v[1]), Math.max(b[2], v[0]), Math.max(b[3], v[1])], [1e9, 1e9, -1e9, -1e9]), P: [{ idx, A, D, total: D.at(-1) + DWELL.r }], D: { w: d, f: d, a: d, o: d }, boards: {} };
  });
}
export const Timetable = {
  lines: null, places: null, ready: null, anchor: null, free: false,
  load() {
    return (this.ready ||= Promise.all([buf('lines.json'), buf('timetable.json'), buf('stations.json'), buf('regio.json').catch(() => []), buf('ams_lines.json').catch(() => []), buf('ams_timetable.json').catch(() => ({ L: [] }))]).then(([L, T, P, R, AL, AT]) => {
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
    const S = this.S; for (const [key, sh] of this.days()) { if (sh > 0 && S < DAY - 60) continue; if (sh < 0 && S > 18000) continue; for (const { pi, t } of l.D[key]) { const P = l.P[pi]; let a = 0, b = t.length; const lo = S - sh - P.total, hi = S - sh + DWELL[l.k]; while (a < b) { const m = (a + b) >> 1; if (t[m] <= lo) a = m + 1; else b = m; } for (; a < t.length && t[a] <= hi; a++) if (!(sh === 0 && t[a] >= DAY && 0)) fn(`${l.i}.${key}${sh < 0 ? '-' : sh > 0 ? '+' : ''}.${pi}.${t[a]}`, P, S - sh - t[a]); } }
  },
  /** Seconds since the start of a trip with this id, and its pattern. */
  trip(id) { const [li, key, pi, t0] = id.split('.'), l = this.lines[+li], sh = key[1] === '-' ? -DAY : key[1] === '+' ? DAY : 0; return { l, P: l.P[+pi], t0: +t0 + sh, t: this.S - sh - +t0 }; },
  /** → [distance along the line, speed, index in the pattern of the stop where it stands or −1, index of the next stop]. */
  where(l, P, t) {
    const { idx, A, D } = P, n = idx.length, dw = DWELL[l.k], s = k => l.stops[idx[k]][0]; if (t <= D[0]) return [s(0), 0, 0, 1]; let i = 1, j = n - 1; while (i < j) { const m = (i + j) >> 1; if (D[m] < t) i = m + 1; else j = m; }
    const run = A[i] - D[i - 1], stand = D[i] - A[i] >= dw ? 0 : Math.min(dw - (D[i] - A[i]), run * 0.35), arr = i === n - 1 ? A[i] : A[i] - stand; if (t >= arr) return [s(i), 0, i, Math.min(n - 1, i + 1)];
    const T = arr - D[i - 1], f = (t - D[i - 1]) / T, d = s(i) - s(i - 1), r = Math.min(0.4, (l.k === 'r' ? 900 : 60) / Math.max(80, d)), e = f < r ? f * f / (2 * r) : f > 1 - r ? 1 - r - (1 - f) * (1 - f) / (2 * r) : f - r / 2; return [s(i - 1) + d * Math.min(1, e / (1 - r)), d / T, -1, i];
  },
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
