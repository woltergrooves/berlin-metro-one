// Berlin Life — outer/match: who plays when, and the whole match from kick-off to the final whistle, worked out beforehand from the number of the day: the same
// goals in the same minute for everybody on that day. Near the ground one game minute lasts one second (clock.live), so ninety minutes are a minute and a half. Teams, colours, songs: ours.
import { dice } from './lib.js';
import { HOME, LENGTH, matches, score, drawn } from './league.js';

export { HOME, LENGTH, score };
export const GATES = 90, HOMEWARD = 55;
/** A match of the league becomes a match you can watch: the way of the ball is worked out the first time somebody looks. */
function whole(m) { if (Object.hasOwn(m, 'way')) return m; let p = null; const get = () => (p ||= play(m)); Object.defineProperties(m, { way: { get: () => get().way }, cut: { get: () => get().cut } }); return m; }
/** The match that is played in Berlin on a day, or null: { id, home, away, kick, ground, stadium, price, events, way … }. Everything else that is played: league.js. */
export function fixture(day, weekday) { const m = matches(day, weekday)[0]; return m?.ground ? whole(m) : null; }
/** Minutes since kick-off → what is going on and which minute it is on the board. */
export function phase(t) { return t < -GATES ? { k: 'closed' } : t < 0 ? { k: 'before' } : t < 46 ? { k: 'play', half: 0, m: Math.min(45, Math.floor(t) + 1) } : t < 61 ? { k: 'break', m: 45 } : t < LENGTH ? { k: 'play', half: 1, m: Math.min(90, Math.floor(t - 15) + 0) } : t < LENGTH + HOMEWARD ? { k: 'after', m: 90 } : { k: 'closed' }; }
/** Next match from now, for posters and talk: [days from now, fixture]. */
export function next(day, weekday, minute, ground = null) { for (let i = 0; i < 8; i++) { const f = fixture(day + i, (weekday + i) % 7); if (f && (!ground || f.ground === ground) && (i || minute < f.kick + 20) && drawn(f, day, weekday, minute)) return [i, f]; } return null; }

// Where they stand: x from the own goal (−1) to the other (1), z across. Eleven each, the first one is the keeper.
export const FORM = [[-0.96, 0], [-0.66, -0.62], [-0.72, -0.2], [-0.72, 0.2], [-0.66, 0.62], [-0.34, -0.45], [-0.42, 0.02], [-0.32, 0.48], [0.02, -0.55], [0.12, 0.05], [0, 0.58]];
export const L2 = 52.5, B2 = 34;
/** The way of the ball between the events: [[t0, t1, x0, z0, x1, z1, height, side, player], …]. */
function play(m) {
  const d = dice(m.seed % 1e6 * 3 + 7), E = m.events;
  const W = [], dirOf = (side, t) => (side === 0) === (t < 50) ? 1 : -1; let x = 0, z = 0, side = 0, who = 9;
  const go = (t0, t1, X, Z, h, s, p) => { W.push([t0, t1, x, z, X, Z, h, s, p]); x = X; z = Z; side = s; who = p; }, half = (a, b, first) => {
    x = z = 0; side = first; let t = a; const L = E.filter(e => e.t > a && e.t < b); while (t < b - 0.3) {
      const e = L[0], q = d(); if (e && t > e.t - 6.2) {   // the move that ends in front of the goal
        L.shift(); const D = dirOf(e.side, e.t), wing = d() < 0.5 ? -1 : 1; const X = D * (30 + d() * 9), Z = wing * (19 + d() * 8), far = Math.hypot(X - x, Z - z); go(Math.max(t + 0.2, e.t - (far > 34 ? 5.2 : 4)), e.t - 2.3, X, Z, far > 28 ? 7 : 0.12, e.side, wing < 0 ? 8 : 10); go(e.t - 1.9, e.t - 0.8, D * (39 + d() * 5), -wing * d() * 6, 3.4, e.side, e.by);
        const gz = (d() - 0.5) * 5.6, gy = 0.4 + d() * 1.7; if (e.kind === 'goal') { go(e.t - 0.45, e.t, D * 53.4, gz, gy, e.side, e.by); W.at(-1)[9] = 'shot'; go(e.t + 0.15, e.t + 4.6, D * 53.7, gz, 0, e.side, e.by); x = z = 0; side = 1 - e.side; who = 9; t = e.t + 7; } else if (e.kind === 'save') { go(e.t - 0.45, e.t, D * 50.6, gz, gy, e.side, e.by); W.at(-1)[9] = 'shot'; go(e.t + 0.1, e.t + 1.6, D * 50, gz, 0.6, 1 - e.side, 0); go(e.t + 1.9, e.t + 3.4, D * (4 - d() * 12), (d() - 0.5) * 40, 9, 1 - e.side, 7); t = e.t + 3.7; } else if (e.kind === 'bar') { go(e.t - 0.45, e.t, D * 52.4, gz, 2.5, e.side, e.by); W.at(-1)[9] = 'shot'; go(e.t, e.t + 0.9, D * 38, gz * 3 + 6, 2, 1 - e.side, 2); t = e.t + 1.4; } else { go(e.t - 0.45, e.t + 0.35, D * 59, (gz > 0 ? 1 : -1) * (6 + d() * 4), gy + 0.8, e.side, e.by); W.at(-1)[9] = 'shot'; x = D * 47; z = 5; side = 1 - e.side; go(e.t + 1.8, e.t + 3.3, -D * 4, (d() - 0.5) * 38, 10, side, 6); t = e.t + 3.6; } continue; }
      let s = side; if (q < 0.17) s = 1 - side; const D = dirOf(s, t), ahead = x * D > 26 ? -0.25 : 0.5; let best = 6, bv = 1e9; for (let i = 0; i < 5; i++) { const p = 1 + Math.floor(d() * 10); if (p === who && s === side) continue; const u = FORM[p][0] * L2 * 0.62 * D + x * 0.42, v = FORM[p][1] * B2 + z * 0.15, dist = Math.hypot(u - x, v - z), g = Math.abs(dist - 16) - ahead * (u - x) * D * 0.7; if (g < bv) { bv = g; best = p; } }
      const u = Math.max(-46, Math.min(46, FORM[best][0] * L2 * 0.62 * D + x * 0.42 + (d() - 0.5) * 8)), v = Math.max(-31, Math.min(31, FORM[best][1] * B2 + z * 0.15 + (d() - 0.5) * 8)), len = Math.hypot(u - x, v - z), T = 0.35 + len / 19, hold = 0.35 + d() * 0.8, t0 = Math.min(b, t + hold); if (e && t0 + T > e.t - 3.4) { t = e.t - 6; continue; } if (t0 + T > b) { t = b; break; } go(t0, t0 + T, u, v, len > 24 ? 4.5 : 0.12, s, best); t = t0 + T;
    }
  };
  half(0, 46, 0); const cut = W.length; half(61, LENGTH, 1); return { way: W, cut };
}
/** Where the ball is: [x, y, z, side, player, how far on its way 0–1, kind]. */
export function ball(m, t) {
  const W = m.way; let a = 0, b = W.length - 1; while (a < b) { const c = (a + b + 1) >> 1; if (W[c][0] <= t) a = c; else b = c - 1; } const w = W[a]; if (!w || t < w[0]) return [0, 0.11, 0, 0, 9, 1]; if (t > 46 && t < 61 || a === m.cut - 1 && t > 46) return [0, 0.11, 0, 1, 9, 1]; const k = Math.min(1, (t - w[0]) / Math.max(0.05, w[1] - w[0])), n = W[a + 1]; let e = k < 1 && w[9] !== 'shot' ? 1 - (1 - k) ** 1.25 : k, x = w[2] + (w[4] - w[2]) * e, z = w[3] + (w[5] - w[3]) * e, y = 0.11 + (w[9] === 'shot' ? w[6] * k : 4 * w[6] * k * (1 - k));
  if (k >= 1 && n && n[0] > w[1]) { const g = Math.min(1, (t - w[1]) / (n[0] - w[1])); if (Math.hypot(n[2] - w[4], n[3] - w[5]) < 30) { x = w[4] + (n[2] - w[4]) * g; z = w[5] + (n[3] - w[5]) * g; } else if (g > 0.8) { x = n[2]; z = n[3]; } y = 0.11; } return [x, y, z, w[7], w[8], k, w[9] || (w[6] > 3 ? 'high' : 'pass')];
}
/** 1 = those at home are happy at the end, −1 = they are not, 0 = a point each. In the cup somebody always goes on. */
export const outcome = m => (m.cup ? (m.through ? -1 : 1) : (([a, b]) => Math.sign(a - b))(score(m, LENGTH)));
/** What the last few seconds were: { e, ago } or null. */
export const lately = (m, t, s = 6) => { const e = m.events.filter(q => q.t <= t && q.t > t - s).at(-1); return e ? { e, ago: t - e.t } : null; };
