// Berlin Life — life/odds: every game of chance as plain sums, without a page (roadmap 9g). tools/life/check.mjs plays each of them 100,000 times: in the long run the house wins, always.
//   roulette 2.7 % · slots 8 % · blackjack about 1 to 2 % for somebody who thinks, far more for somebody who does not · poker 5 % of the pot · sport and horses 8 %
// r, r2 … = numbers 0 … 1 from chance(): place, table and round decide them, so loading again changes nothing.
import { season, score, LENGTH, ROUNDS } from '../districts/outer/league.js';
import { HORSES, field, race } from '../districts/mariendorf/race.js';

// ── Roulette, one zero ──
export const WHEEL = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26], RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
export const spin = r => Math.floor(r * 37);
/** What one euro brings back, the stake included. bet: 'red' | 'black' | 'even' | 'odd' | 'd1' 'd2' 'd3' (dozens) | a number */
export function roulette(bet, n) { if (typeof bet === 'number') return n === bet ? 36 : 0; if (!n) return 0; if (bet === 'red' || bet === 'black') return RED.has(n) === (bet === 'red') ? 2 : 0; if (bet === 'even' || bet === 'odd') return (n % 2 === 0) === (bet === 'even') ? 2 : 0; return Math.ceil(n / 12) === +bet[1] ? 3 : 0; }
// ── Slot machine ── how often, what it brings, the picture three times
export const REELS = ['🐻', '🍒', '🥨', '🔔', '🚇', '7'], PAYS = [[0.0006, 200, 5], [0.003, 40, 4], [0.01, 15, 3], [0.025, 6, 2], [0.07, 3, 1], [0.113, 1.5, 0]];
export function slot(r, r2 = r) { let q = r; for (const [p, x, s] of PAYS) { if (q < p) return { x, reels: [s, s, s] }; q -= p; } const a = Math.floor(r2 * 6), b = Math.floor(r2 * 36) % 6, c = Math.floor(r2 * 216) % 6; return { x: 0, reels: a === b && b === c ? [a, b, (c + 1) % 6] : [a, b, c] }; }
// ── Blackjack ── the dealer draws to 16 and stands on 17; an ace and a picture pays 3 : 2
export const card = r => Math.floor(r * 13), CARD = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
export function hand(L) { let s = 0, a = 0; for (const c of L) { s += c === 0 ? 11 : Math.min(10, c + 1); a += c === 0; } while (s > 21 && a) { s -= 10; a--; } return { s, soft: a > 0 }; }
/** you, dealer: cards as numbers. → what one euro brings back */
export function blackjack(you, dealer) { const y = hand(you).s, d = hand(dealer).s, by = y === 21 && you.length === 2, bd = d === 21 && dealer.length === 2; if (y > 21) return 0; if (by) return bd ? 1 : 2.5; if (bd) return 0; return d > 21 || y > d ? 2 : y === d ? 1 : 0; }
/** Friday: five people, one decision. Your hand 0 … 1 against four others; the pot is five stakes and the house takes a twentieth. */
export function poker(you, others, stay) { if (!stay) return 0.5; const best = Math.max(...others.filter(o => o > 0.45), 0); return you > best ? 1 + others.filter(o => o > 0.45).length * 0.95 + others.filter(o => o <= 0.45).length * 0.45 : 0; }
// ── Football ── goals fall as in outer/league.js: m.rate = how many each side may expect, most of them after the break
const fall = t => (t < 4 ? 0 : t < 44 ? 0.47 * (t - 4) / 40 : t < 65 ? 0.47 : t < 106 ? 0.47 + 0.53 * (t - 65) / 41 : 1), pois = (l, k) => { let p = Math.exp(-l); for (let i = 1; i <= k; i++) p *= l / i; return p; };
export const KEEP = 0.92, MOST = 40;
/** How likely everything still is in match m, t minutes after kick-off (below 0: before it), with this score. */
export function likely(m, t, [a, b], first = null) {
  const left = 1 - fall(t), A = m.rate[0] * left, B = m.rate[1] * left, p = { home: 0, draw: 0, away: 0, over: 0, under: 0 }; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const q = pois(A, i) * pois(B, j), h = a + i, g = b + j; p[h > g ? 'home' : h < g ? 'away' : 'draw'] += q; p[h + g > 2.5 ? 'over' : 'under'] += q; }
  if (m.cup) { p.thr0 = p.home + p.draw / 2; p.thr1 = p.away + p.draw / 2; }
  if (first === null) { const none = Math.exp(-A - B); p.first0 = (1 - none) * A / (A + B); p.first1 = (1 - none) * B / (A + B); } return p;
}
export const price = p => (p < 0.012 || p > 0.955 ? 0 : Math.min(MOST, Math.floor(KEEP / p * 100) / 100));
export const won = (kind, f) => { const [a, b] = score(f, LENGTH), g = f.events.find(e => e.kind === 'goal'); return { home: a > b, draw: a === b, away: a < b, over: a + b > 2.5, under: a + b < 2.5, first0: g?.side === 0, first1: g?.side === 1, thr0: f.through === 0, thr1: f.through === 1 }[kind]; };
// ── Trotting ── how good a horse is and how good its place is, counted from 27,000 races of mariendorf/race.js
const POWER = [2.765, 1.434, 0.251, 1.717, 0.65, 1.491, 0.296, 0.317, 1.436, 0.797, 0.588, 1.856, 0.253, 1.003, 0.396, 1.377, 0.732, 0.64], PLACE = [3.316, 1.364, 0.683, 0.359, 0.185, 0.093], REAL = [[0, 0], [0.032, 0.03], [0.12, 0.125], [0.207, 0.222], [0.289, 0.309], [0.374, 0.398], [0.457, 0.482], [0.541, 0.555], [0.624, 0.61], [0.707, 0.655], [0.785, 0.7], [1, 0.8]];
export function horses(day, n) { const F = field(day, n), w = F.map((h, i) => POWER[h] * PLACE[i]), t = w.reduce((a, b) => a + b); return F.map((h, i) => { const p = w[i] / t, k = REAL.findIndex(q => q[0] >= p), [x0, y0] = REAL[Math.max(0, k - 1)], [x1, y1] = REAL[k], q = y0 + (y1 - y0) * (p - x0) / (x1 - x0 || 1); return { h, i, name: HORSES[h][0], p: q, odds: Math.min(60, Math.floor(0.9 / Math.max(0.004, q) * 100) / 100) }; }); }
export const winner = (day, n) => race(day, n).win;

/** For the check: [name, part of the stake that the house keeps, at least, at most] */
export function prove(N) {
  let s = 12345; const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }, mean = f => { let t = 0; for (let i = 0; i < N; i++) t += f(i); return 1 - t / N; }, out = [], many = (name, f, lo, hi, k = 6) => { let t = 0; for (let i = 0; i < k; i++) t += mean(f); out.push([name, t / k, lo, hi]); };
  many('Roulette, red', () => roulette('red', spin(r())), 0.015, 0.04); many('Roulette, a dozen', () => roulette('d2', spin(r())), 0.01, 0.045); many('Roulette, one number', () => roulette(17, spin(r())), 0.001, 0.055, 24); many('Slot machine', () => slot(r()).x, 0.03, 0.13, 24);
  const play = (limit, wise) => () => { const you = [card(r()), card(r())], d = [card(r()), card(r())]; while (hand(you).s < (wise && Math.min(10, d[0] + 1) < 7 && d[0] ? 13 : limit)) you.push(card(r())); while (hand(d).s < 17) d.push(card(r())); return blackjack(you, d); }; many('Blackjack, with a plan', play(17, true), 0.005, 0.06); many('Blackjack, always to 19', play(19, false), 0.05, 0.4);
  const table4 = () => [r(), r(), r(), r()]; many('Poker, good cards only', () => { const y = r(); return poker(y, table4(), y > 0.78); }, 0.004, 0.2); many('Poker, always stay', () => poker(r(), table4(), true), 0.004, 0.4);
  const bets = {}, live = { x: [0, 0] }, four = [0, 0]; let slip = []; for (let n = 0; n < Math.min(160, N / 600); n++) { const S = season(n, 4711), L = [16, 8, 4, 2].flatMap(k => S.tie(k)); for (let i = 0; i < ROUNDS; i++) L.push(...S.round(i)); for (const f of L) {
    const p = likely(f, -1, [0, 0]), K = Object.keys(p); for (const k of K) { const o = price(p[k]); if (!o) continue; (bets[k] ||= [0, 0])[0]++; bets[k][1] += won(k, f) ? o : 0; } const k4 = K[Math.floor(r() * 3)], o4 = price(p[k4]); if (o4) slip.push(won(k4, f) ? o4 : 0); if (slip.length === 4) { four[0]++; four[1] += Math.min(400, slip.reduce((a, b) => a * b)); slip = []; }
    for (let i = 0; i < 3; i++) { const t = 5 + r() * 95, q = likely(f, t, score(f, t), 1), Q = Object.keys(q).map(k => [k, price(q[k])]).filter(x => x[1]), b = Q[Math.floor(r() * Q.length)]; if (b) { live.x[0]++; live.x[1] += won(b[0], f) ? b[1] : 0; } } } }
  for (const [k, [n, w]] of Object.entries(bets)) out.push([`Football, ${k}`, 1 - w / n, 0.02, 0.16]); out.push(['Football, while it runs', 1 - live.x[1] / live.x[0], 0.02, 0.18]); out.push(['Football, four in one', 1 - four[1] / four[0], 0.12, 0.6]);
  const H = [[0, 0], [0, 0], [0, 0]], M = Math.min(5000, N); for (let d = 1; d <= M; d++) for (let n = 0; n < 3; n++) { const L = horses(d, n), w = winner(d, n), S = [...L].sort((a, b) => b.p - a.p); [S[0], S[2], S[5]].forEach((q, i) => { H[i][0]++; H[i][1] += q.i === w ? q.odds : 0; }); } ['the favourite', 'the third', 'the last'].forEach((t, i) => out.push([`Trotting, ${t}`, 1 - H[i][1] / H[i][0], 0.015, 0.85])); return out;
}
