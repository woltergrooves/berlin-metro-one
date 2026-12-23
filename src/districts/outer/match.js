// Berlin Life — outer/match: who plays when, and the whole match from kick-off to the final whistle, worked out beforehand from the number of the day: the same
// goals in the same minute for everybody on that day. One game minute lasts one second, so ninety minutes are a minute and a half. Teams, colours, songs: ours.
import { dice } from './lib.js';

export const HOME = {
  oly: { id: 'oly', name: 'Kranich Berlin', short: 'KRANICH', bird: 'cranes', col: '#0c5f68', col2: '#f0e6cf', scarf: 'schal-kranich', stadium: 'Olympiastadion', price: 1500, songs: [['Flieg, Kranich, flieg!', 'Higher than the Funkturm, faster than the wind', [64, 64, 67, 69, 67, 64]], ['Ein Bein! Ein Bein! Wir stehen auf einem Bein!', 'Everybody stands on one leg. Everybody.', [60, 64, 67, 67, 69, 67]], ['Oh, Westend, mach das Fenster auf!', 'The cranes are coming home', [67, 65, 64, 62, 64, 60]]] },
  af: { id: 'af', name: 'Biber Köpenick', short: 'BIBER', bird: 'beavers', col: '#c46f1c', col2: '#3a2a1c', scarf: 'schal-biber', stadium: 'An der Alten Försterei', price: 1300, songs: [['Nag, Biber, nag!', 'Gnaw, beaver, gnaw, until the crossbar cracks', [62, 62, 65, 67, 65, 62]], ['Zwei Flüsse und ein Wald!', 'Two rivers and a forest: we are never cold here', [60, 60, 64, 65, 64, 60]], ['Wir haben Holz! Wir haben Holz!', 'We have wood in front of our goal. A lot of wood', [65, 65, 67, 69, 67, 65]]] },
};
const AWAY = [['Hafenlicht 09', '#27466e', '#e8e3d0'], ['Zeche Abendrot', '#8f2330', '#1d1d1f'], ['Föhn Süd', '#7fb0cf', '#f2f2ee'], ['Deichkind Nord', '#e3c22f', '#24323c'], ['Weinberg 99', '#6a2a56', '#e9dfc8'], ['Dom und Kohle', '#b5332c', '#f0ede4'], ['Moorhof', '#4b5a3a', '#d9d2ba'], ['Spargel 04', '#e9ead9', '#5c7a45'], ['Kurhaus Bad Nass', '#3b8f9b', '#ffffff'], ['Harzer Rolle', '#c9c3b2', '#6a2f24'], ['Leuchtturm Ost', '#cf3b2f', '#ffffff']];
// Monday = 0 → [ground, kick-off in minutes]
const PLAN = { 2: ['oly', 20 * 60], 4: ['af', 19 * 60 + 30], 5: ['oly', 15 * 60 + 30], 6: ['af', 13 * 60 + 30] };
export const LENGTH = 108, GATES = 90, HOMEWARD = 55;
const cache = new Map();
/** The match of a day, or null: { id, home, away, kick, seed, goals … }. */
export function fixture(day, weekday) { const p = PLAN[weekday]; if (!p) return null; const k = day + '|' + weekday; if (!cache.has(k)) { if (cache.size > 6) cache.clear(); const s = day * 7 + weekday + 11, d = dice(s * 97), a = AWAY[Math.floor(d() * AWAY.length)]; cache.set(k, { id: k, ground: p[0], kick: p[1], home: HOME[p[0]], away: { name: a[0], short: a[0].toUpperCase(), col: a[1], col2: a[2] }, seed: s, ...play(s) }); } return cache.get(k); }
/** Minutes since kick-off → what is going on and which minute it is on the board. */
export function phase(t) { return t < -GATES ? { k: 'closed' } : t < 0 ? { k: 'before' } : t < 46 ? { k: 'play', half: 0, m: Math.min(45, Math.floor(t) + 1) } : t < 61 ? { k: 'break', m: 45 } : t < LENGTH ? { k: 'play', half: 1, m: Math.min(90, Math.floor(t - 15) + 0) } : t < LENGTH + HOMEWARD ? { k: 'after', m: 90 } : { k: 'closed' }; }
/** Next match from now, for posters and talk: [days from now, fixture]. */
export function next(day, weekday, minute, ground = null) { for (let i = 0; i < 8; i++) { const f = fixture(day + i, (weekday + i) % 7); if (f && (!ground || f.ground === ground) && (i || minute < f.kick + 20)) return [i, f]; } return null; }

// Where they stand: x from the own goal (−1) to the other (1), z across. Eleven each, the first one is the keeper.
export const FORM = [[-0.96, 0], [-0.66, -0.62], [-0.72, -0.2], [-0.72, 0.2], [-0.66, 0.62], [-0.34, -0.45], [-0.42, 0.02], [-0.32, 0.48], [0.02, -0.55], [0.12, 0.05], [0, 0.58]];
export const L2 = 52.5, B2 = 34;
/** Everything that happens: events [{ t, side, kind, by }] and the way of the ball [[t0, t1, x0, z0, x1, z1, height, side, player], …]. */
function play(seed) {
  const d = dice(seed * 131 + 7), E = [], poisson = l => { let n = -1, p = 1; const q = Math.exp(-l); do { n++; p *= d(); } while (p > q && n < 6); return n; }, free = t => !E.some(e => Math.abs(e.t - t) < 6.5), when = () => { for (let i = 0; i < 60; i++) { const t = d() < 0.47 ? 4 + d() * 40 : 65 + d() * 41; if (free(t)) return t; } return null; };
  for (const [side, n] of [[0, poisson(1.75)], [1, poisson(1.15)]]) for (let i = 0; i < n; i++) { const t = when(); if (t) E.push({ t, side, kind: 'goal', by: [8, 9, 10, 9, 6, 2][Math.floor(d() * 6)] }); } for (let i = 0; i < 8; i++) { const t = when(); if (t) E.push({ t, side: d() < 0.56 ? 0 : 1, kind: ['save', 'wide', 'bar', 'save', 'wide'][Math.floor(d() * 5)], by: [8, 9, 10, 7][Math.floor(d() * 4)] }); } E.sort((a, b) => a.t - b.t);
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
  half(0, 46, 0); const cut = W.length; half(61, LENGTH, 1); return { events: E, way: W, cut };
}
/** Where the ball is: [x, y, z, side, player, how far on its way 0–1, kind]. */
export function ball(m, t) {
  const W = m.way; let a = 0, b = W.length - 1; while (a < b) { const c = (a + b + 1) >> 1; if (W[c][0] <= t) a = c; else b = c - 1; } const w = W[a]; if (!w || t < w[0]) return [0, 0.11, 0, 0, 9, 1]; if (t > 46 && t < 61 || a === m.cut - 1 && t > 46) return [0, 0.11, 0, 1, 9, 1]; const k = Math.min(1, (t - w[0]) / Math.max(0.05, w[1] - w[0])), n = W[a + 1]; let e = k < 1 && w[9] !== 'shot' ? 1 - (1 - k) ** 1.25 : k, x = w[2] + (w[4] - w[2]) * e, z = w[3] + (w[5] - w[3]) * e, y = 0.11 + (w[9] === 'shot' ? w[6] * k : 4 * w[6] * k * (1 - k));
  if (k >= 1 && n && n[0] > w[1]) { const g = Math.min(1, (t - w[1]) / (n[0] - w[1])); if (Math.hypot(n[2] - w[4], n[3] - w[5]) < 30) { x = w[4] + (n[2] - w[4]) * g; z = w[5] + (n[3] - w[5]) * g; } else if (g > 0.8) { x = n[2]; z = n[3]; } y = 0.11; } return [x, y, z, w[7], w[8], k, w[9] || (w[6] > 3 ? 'high' : 'pass')];
}
export const score = (m, t) => m.events.reduce((s, e) => { if (e.kind === 'goal' && e.t <= t) s[e.side]++; return s; }, [0, 0]);
/** What the last few seconds were: { e, ago } or null. */
export const lately = (m, t, s = 6) => { const e = m.events.filter(q => q.t <= t && q.t > t - s).at(-1); return e ? { e, ago: t - e.t } : null; };
