// Berlin Life — mariendorf/race: the trotting course as numbers. Where the track lies (city metres), who runs when, and every race from the car to the line, worked out beforehand from the day: the same
// horses, the same winner and the same gallop for everybody. Near the track one game minute lasts a second (clock.live), so a lap of 1,200 metres takes 80 to 90 of them. All horses, drivers and stables are invented.
//   Friday evening, Sunday afternoon, and in the first days of August (the derby meeting) every evening. The rest of the week they train, on Wednesday and Thursday also under the lamps.
import { rnd, clamp, PI, mix } from './lib.js';

// ── The track: two straights of 310 m and two bends. S = metres past the finishing post, w = metres away from the inner rail ──
export const C0 = [-1457.5, 9903], C1 = [-1410.5, 10209.5], R0 = 91.3, LONG = 310, FIN = 134, LAP = 2 * LONG + 2 * PI * (R0 + 1), WIDE = 23, D = [47 / 310.1, 306.5 / 310.1], N = [-D[1], D[0]];
/** [x, z] on the track. */
export function at(S, w = 1) {
  const r = R0 + w, A = PI * (R0 + 1); let s = ((S + FIN) % LAP + LAP) % LAP; if (s < LONG) return [C0[0] + N[0] * r + D[0] * s, C0[1] + N[1] * r + D[1] * s]; s -= LONG; if (s < A) { const q = s / (R0 + 1), c = Math.cos(q) * r, d = Math.sin(q) * r; return [C1[0] + N[0] * c + D[0] * d, C1[1] + N[1] * c + D[1] * d]; } s -= A;
  if (s < LONG) return [C1[0] - N[0] * r - D[0] * s, C1[1] - N[1] * r - D[1] * s]; s -= LONG; const q = s / (R0 + 1), c = Math.cos(q) * r, d = Math.sin(q) * r; return [C0[0] - N[0] * c - D[0] * d, C0[1] - N[1] * c - D[1] * d];
}
/** Direction of travel there, as the yaw of a figure that looks to +z. */
export const head = (S, w = 1) => { const a = at(S - 0.5, w), b = at(S + 0.5, w); return Math.atan2(b[0] - a[0], b[1] - a[1]); };
/** The gate in the hedge, by the paddock. */
export const GATE = 149;

// ── Horses ── name, coat, white on the face, speed, how easily it breaks into a gallop, how it likes to run (−1 from the front, 1 from behind), silk, driver, what is known about it
export const HORSES = [
  ['Kartoffelpuffer', 'chestnut', 1, 0.6, 0.05, -0.6, '#e0b52c', 'M. Quast', 'Likes rain. Eats the number off the horse in front.'],
  ['Herr Direktor', 'black', 1, 0.9, 0.09, 0.2, '#26425f', 'T. Abendroth', 'Will not be led by anybody in trainers.'],
  ['Später Bus', 'bay', 0, 0.2, 0.02, 0.9, '#d8d3c4', 'K. Lüdecke', 'Arrives. Nobody can say when.'],
  ['Mondscheinpolka', 'grey', 0, 0.7, 0.12, -0.3, '#7b4a8a', 'J. Rehbein', 'Only runs well under lamps.'],
  ['Zweite Reihe', 'bay', 1, 0.5, 0.03, 0.6, '#2f7f74', 'P. Noack', 'Eleven times second. The owner has made his peace with it.'],
  ['Frau Doktor', 'liver', 1, 0.8, 0.04, 0.1, '#b8322e', 'S. Mielke', 'Looks at you until you say what is wrong with you.'],
  ['Kurz vor Zwölf', 'dark', 0, 0.4, 0.06, 1, '#1d1c1c', 'R. Kuhnert', 'Wakes up in the last bend.'],
  ['Onkel Erwin', 'chestnut', 0, -0.2, 0.01, 0.3, '#8a5a2c', 'M. Quast', 'Fourteen years old. Officially his last season, for the third time.'],
  ['Regenschirm', 'dark', 1, 0.3, 0.1, -0.8, '#5a7fb0', 'H. Tietze', 'Goes to the front at once and then thinks about it.'],
  ['Stille Post', 'bay', 0, 0.6, 0.03, 0.4, '#e6e2d6', 'A. Wuttke', 'Ears back, everything back, and then she is there.'],
  ['Karamell', 'chestnut', 1, 0.1, 0.05, 0, '#c9803a', 'J. Rehbein', 'The children’s favourite. He knows.'],
  ['Nebelhorn', 'grey', 0, 0.5, 0.08, -0.5, '#3a5a4a', 'T. Abendroth', 'You hear his breath before you see him.'],
  ['Sonntagsruhe', 'bay', 1, 0, 0.02, 0.7, '#cfa9b8', 'P. Noack', 'Yawns at the start. It helps.'],
  ['Butterblume', 'liver', 0, 0.4, 0.07, -0.2, '#f0d24a', 'S. Mielke', 'Bites only on Fridays.'],
  ['Letzte Runde', 'black', 0, 0.3, 0.06, 0.8, '#6a2a2f', 'K. Lüdecke', 'Bought in a pub in Marienfelde, by three friends, none of whom remembers the price.'],
  ['Kleingedrucktes', 'dark', 1, 0.7, 0.05, 0.2, '#9aa3a8', 'R. Kuhnert', 'Read about her before you believe anything.'],
  ['Schwager Horst', 'bay', 0, 0.2, 0.11, -0.4, '#3f8f3a', 'H. Tietze', 'Always has an excuse. Usually the ground.'],
  ['Mitternachtssuppe', 'chestnut', 1, 0.5, 0.04, 0.5, '#e07b39', 'A. Wuttke', 'Warm, quick and gone.'],
];
export const DIST = 1200;
const shuffle = (day, n) => { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd(day, i, 5) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** Starts of a day in minutes, or []. */
export const starts = (wd, md) => (wd === 6 ? [800, 960, 1120] : wd === 4 || (md >= 801 && md <= 809) ? [1000, 1160, 1320] : []);
export const derby = md => md >= 801 && md <= 809;
/** Horses of race n (0 … 2) of a day: indices in HORSES, starting number = place + 1. */
export const field = (day, n) => shuffle(day, HORSES.length).slice(n * 6, n * 6 + 6);

// ── A whole race ── a small run of 0.25 s steps: everybody has a pace, wants to the rail, goes round the one in front when he can, and now and then one breaks into a gallop and is out of it.
const STEP = 0.25, LEN = 470, cache = new Map();
export function race(day, n) {
  const id = day * 10 + n; if (cache.has(id)) return cache.get(id); if (cache.size > 40) cache.clear(); const F = field(day, n), H = F.map((h, i) => { const [, , , sp, br, tac] = HORSES[h], form = (rnd(day, h, 1) - 0.5) * 2, breaks = rnd(day, h, 2) < br * 1.6; return { i, h, V: 14.05 + sp * 0.2 + form * 0.24, tac, S: 0, w: 1 + i * 2.5, v: 12.6, end: null, brk: breaks ? 14 + rnd(day, h, 3) * 48 : 1e9, out: false, a: [], b: [], g: [] }; });
  for (let k = 0; k < LEN; k++) {
    const t = k * STEP; for (const q of H) { q.o = q.S; q.a.push(q.S); q.b.push(q.w); q.g.push(t > q.brk && t < q.brk + 6 ? 1 : 0); } const L = [...H].sort((a, b) => b.S - a.S); for (const q of L) {
      const left = DIST - q.S, u = clamp(q.S / DIST), kick = left < 260 && left > 0 ? 0.35 + q.tac * 0.32 : 0; let want = q.V - q.tac * 0.42 * (1 - u * 1.6) + kick + Math.sin(t * 0.21 + q.h * 1.7) * 0.12, lane = q.out ? 6.5 : 1; if (t > q.brk && t < q.brk + 6) { want *= 0.74; q.out = true; lane = q.w + 1.5; } else if (q.out) want = Math.min(want, 12.9); if (left <= 0) { const e = t - q.end; want = Math.max(5.6, 13.6 - e * 0.55); lane = 3 + q.i * 1.8; }
      let block = null; for (const p of H) if (p !== q) { const ds = p.o - q.o, dw = Math.abs(p.w - q.w); if (ds > 0 && ds < 7.2 && dw < 1.7) block = !block || ds < block[0] ? [ds, p] : block; if (Math.abs(ds) < 4.6 && p.w < q.w && q.w - p.w < 2.5) lane = Math.max(lane, p.w + 2.1); } if (block && left > 0) { const p = block[1]; if (want > p.v + 0.05 && !H.some(o => o !== q && o !== p && o.w > q.w && o.w - p.w < 3.6 && Math.abs(o.o - q.o) < 4.6)) lane = Math.max(lane, p.w + 2.1); if (block[0] < 5.4) want = Math.min(want, p.v - (5.4 - block[0]) * 0.9); }
      q.v += clamp(want - q.v, -3.4 * STEP, 0.8 * STEP); const w = q.w + clamp(lane - q.w, -1.1 * STEP, 1.5 * STEP); if (!H.some(p => p !== q && Math.abs(p.o - q.o) < 4.9 && Math.abs(p.w - w) < 1.9 && Math.abs(p.w - w) < Math.abs(p.w - q.w))) q.w = w; const s = (q.S + FIN) % LAP, bend = (s > LONG && s < LONG + PI * (R0 + 1)) || s > 2 * LONG + PI * (R0 + 1), from = q.S; q.S += q.v * STEP * (bend ? (R0 + 1) / (R0 + q.w) : 1); if (q.end === null && q.S >= DIST) q.end = t + STEP * (DIST - from) / (q.S - from);
    }
  }
  const order = [...H].sort((a, b) => a.out - b.out || a.end - b.end), r = { id, day, n, F, H, order: order.map(q => q.i), place: H.map(q => (q.out ? 0 : order.indexOf(q) + 1)), T: H.map(q => q.end), win: order[0].i, last: Math.max(...H.map(q => q.end)) }; cache.set(id, r); return r;
}
const look = (a, t) => { const k = clamp(t / STEP, 0, LEN - 1.001), i = Math.floor(k); return a[i] + (a[i + 1] - a[i]) * (k - i); };
/** Horse i at t seconds from the start: { S, w, gallop }, t ≥ 0. */
export const ran = (r, i, t) => ({ S: look(r.H[i].a, t), w: look(r.H[i].b, t), gallop: r.H[i].g[Math.min(LEN - 1, Math.floor(t / STEP))] > 0 });
/** Who lies where at t: numbers (0 …) from first to last. */
export const order = (r, t) => (t >= r.last ? r.order : r.H.map(q => [q.i, q.end !== null && t >= q.end ? 5000 - q.end : look(q.a, t)]).sort((a, b) => b[1] - a[1]).map(q => q[0]));

// ── Before and after ── t from −PARADE: out of the gate, against the direction past the stand, round behind the car, forward again; after the line they slow down and leave by the gate.
export const PARADE = 76, HOME = 26;
const roll = t => { const u = clamp((t + 25) / 25); return -231 + 25 * (5 * u + 7.6 * u * u / 2) * (231 / 220); };
/** Where the start car is: S. It leaves them at the line and pulls away. */
export const car = t => (t < -25 ? -223 : t < 0 ? roll(t) + 8 : 8 + 13 * t + Math.min(t, 7) ** 2 * 0.55 + Math.max(0, t - 7) * 7.7);
/** → { x, z, yaw, go, v, gallop } or null (not on the track). */
export function pose(r, i, t) {
  const p = q => { if (q < -PARADE || q > r.last + HOME + 16) return null; if (q < -31) { const a = q + PARADE - i * 1.3; if (a < 0) return [GATE + 2, WIDE + 6 + i * 3.4, 0, 0]; const S = GATE - 8.9 * a + 3, w = 15.5 + 14 * clamp(1 - a / 2.6) ** 2 * (a < 2.6 ? 1 : 0); return [Math.max(S, -240 - i * 1.5), w, a * 8.9, 1]; }
    if (q < -25) { const u = (q + 31) / 6, k = u * u * (3 - 2 * u), S0 = Math.max(GATE - 8.9 * (45 - i * 1.3) + 3, -240 - i * 1.5); return [mix(S0, -231, k) - Math.sin(k * PI) * 9, mix(15.5, 1 + i * 2.5, k), 400 + u * 22, 1]; } if (q < 0) return [roll(q), 1 + i * 2.5, 420 + roll(q) + 231, 1];
    const e = ran(r, i, q); let w = e.w, S = e.S; if (S > LAP + GATE - 26) { const u = S - (LAP + GATE - 26); w += clamp(u / 26) ** 2 * 26 + Math.max(0, u - 26); S = LAP + GATE - 26 + Math.min(26, u) * 0.92; } return w > WIDE + 32 ? null : [S, w, 660 + e.S, e.gallop ? 2 : 1]; };
  const a = p(t); if (!a) return null; const b = p(t + 0.12) || a, A = at(a[0], a[1]), B = at(b[0], b[1]), l = Math.hypot(B[0] - A[0], B[1] - A[1]); return { x: A[0], z: A[1], yaw: l > 0.02 ? Math.atan2(B[0] - A[0], B[1] - A[1]) : a[2] === 0 ? head(GATE) + PI / 2 : head(a[0]), go: a[2], v: a[3] ? Math.max(0, l / 0.12) : 0, gallop: a[3] === 2 };
}
/** What is going on now → { k: 'none' | 'before' | 'parade' | 'race' | 'home' | 'between' | 'over', n race it is about, t seconds from its start, r } */
export function now(day, wd, md, min) {
  const L = starts(wd, md); if (!L.length) return { k: 'none' }; for (let n = 0; n < L.length; n++) { const t = min - L[n], r = race(day, n); if (t < -PARADE) return { k: n ? 'between' : t > -240 ? 'before' : 'none', n, t, r }; if (t < 0) return { k: 'parade', n, t, r }; if (t < r.last) return { k: 'race', n, t, r }; if (t < r.last + HOME + 14) return { k: 'home', n, t, r }; } return { k: min - L[2] < 170 ? 'over' : 'none', n: 2, t: min - L[2], r: race(day, 2) };
}
/** The last five results of a horse: '2 1 d 4 3' (d = disqualified for galloping), the newest first. Counts Fridays and Sundays. */
const forms = new Map();
export function form(h, day, wd) { const id = h + '|' + day; if (forms.has(id)) return forms.get(id); if (forms.size > 200) forms.clear(); const o = []; for (let k = 1; o.length < 5 && k < 30; k++) { const w = (wd - k % 7 + 7) % 7; if (w !== 4 && w !== 6) continue; for (let n = 0; n < 3; n++) { const i = field(day - k, n).indexOf(h); if (i >= 0) { o.push(race(day - k, n).place[i] || 'd'); break; } } } const s = o.join(' '); forms.set(id, s); return s; }
export const clockTime = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
/** Time over a kilometre, the way trotting people say it. */
export const perKm = (s, m = DIST) => { const k = s * 1000 / m; return `${Math.floor(k / 60)}:${(k % 60).toFixed(1).padStart(4, '0')}`; };
/** Is there training with guests in the double sulky? */
export const rides = (wd, md, h) => (starts(wd, md).length ? (wd === 6 ? h >= 9 && h < 11.5 : h >= 9 && h < 14.5) : (h >= 8 && h < 12.5) || ((wd === 2 || wd === 3) && h >= 16.5 && h < 21.5));
/** Lamps on: race evenings and the two training evenings. */
export const lamps = (wd, md, min) => { const L = starts(wd, md); return L.length ? min > L[0] - 100 && min < L[2] + 190 : (wd === 2 || wd === 3) && min > 960 && min < 1310; };
