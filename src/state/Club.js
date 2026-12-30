// Berlin Life — Club: your amateur club, the pub where you belong, and the banner (roadmap 42). No picture: life/Football.js talks and plays, words and people are data/football.js.
//   club.on            you have a shirt      club.trained() once a lived day → true when it counted      club.skill how good your five are (.85 … 1.05): it grows by training and never shrinks
//   club.week(day)     number of the week, club.foe(week) against whom on that Sunday      club.result(week, [for, against]) what you played yourself      club.table(week) the Sunday league up to and with that week
//   club.side          '' · 'oly' · 'af': whose pub is yours      club.join(side)      club.visit(side) → how many evenings      club.banner { words, pic, ink } or null      club.score(m) '2:1' from the side of the home team
//   club.home(side)    the next match of that club in Berlin: [days, fixture] · club.away(side) today's trip or last night's: { m, t } t = minutes since kick-off, or null
// Staying away changes nothing: on Sundays they also play without you, sometimes they even win.
// Save section `club`: on, form, last (lived day of the last training), res { week: [for, against] }, n matches, goals, side, been { oly, af }, banner, gave { m, k }, told [ids], cross, seen { }
import { OTHERS } from '../data/football.js';
import { LENGTH, fixture, score } from '../districts/outer/match.js';
import { HOME, drawn, matches } from '../districts/outer/league.js';
import { chance } from './Chance.js';
import { cityClock } from './City.js';
import { clock } from './Clock.js';
import { readSection, writeSection } from './Store.js';

let s = null; const S = () => (s ||= { on: 0, form: 0, last: -9, res: {}, n: 0, goals: 0, side: '', been: {}, banner: null, gave: null, told: [], cross: 0, seen: {}, ...(readSection('club') || {}) }), store = () => writeSection('club', S());
const T = 8, ROUND = Array.from({ length: 7 }, (_, r) => [[7, r], ...[1, 2, 3].map(k => [(r + k) % 7, (r + 7 - k) % 7])]), POWER = [...OTHERS.map(o => o[2]), 0.95], goals = (e, ...k) => Math.floor(chance(...k) ** 1.5 * (2.2 + 2.6 * e));
export const club = {
  get data() { return S(); }, store, reload() { s = null; }, get on() { return !!S().on; }, get side() { return S().side; }, get banner() { return S().banner; },
  enter() { S().on = 1; store(); }, get skill() { return Math.min(1.05, 0.85 + S().form * 0.02); }, trained() { const q = S(); if (q.last === clock.livedDay) return false; q.last = clock.livedDay; q.form = Math.min(10, q.form + 1); store(); return true; },
  week: (day = clock.dayNumber, wd = clock.weekday) => Math.floor((day - wd + 7) / 7), foe: w => OTHERS[ROUND[((w % 7) + 7) % 7][0][1]],
  /** What a match of the Sunday league ended like: yours when you played, else as it goes without you. */
  match(w, a, b) { const own = S().res[w]; if (a === 7 && own) return own; return [goals(POWER[a] / POWER[b], `sunday ${w} ${a}`, 'home', w), goals(POWER[b] / POWER[a], `sunday ${w} ${b}`, 'away', w)]; },
  result(w, r) { const q = S(); q.res[w] = r; for (const k of Object.keys(q.res)) if (+k < w - 8) delete q.res[k]; q.n++; store(); },
  table(w) { const R = Array.from({ length: T }, (_, i) => ({ i, n: i === 7 ? '' : OTHERS[i][0], p: 0, pts: 0, d: 0 })), w0 = Math.floor(w / 7) * 7; for (let k = w0; k <= w; k++) for (const [a, b] of ROUND[((k % 7) + 7) % 7]) { const [x, y] = club.match(k, a, b); for (const [i, f, g] of [[a, x, y], [b, y, x]]) { const q = R[i]; q.p++; q.d += f - g; q.pts += f > g ? 3 : f === g ? 1 : 0; } } return R.sort((a, b) => b.pts - a.pts || b.d - a.d || a.i - b.i); },
  // ── The pub ──
  visit(k) { const q = S(); if (q.seen[k] !== clock.livedDay) { q.seen[k] = clock.livedDay; q.been[k] = (q.been[k] || 0) + 1; store(); } return q.been[k]; }, join(k) { const q = S(); if (q.side !== k) { q.side = k; q.banner = null; q.gave = null; } store(); }, paint(b) { S().banner = b; store(); },
  home(k) { for (let i = 0; i < 9; i++) { const f = fixture(cityClock.day + i, (clock.weekday + i) % 7); if (f && f.home.id === k && (i || clock.minute < f.kick + LENGTH) && drawn(f, cityClock.day, clock.weekday, clock.minute)) return [i, f]; } return null; },
  away(k) { for (const i of [0, -1]) { const m = matches(cityClock.day + i, (clock.weekday + i + 7) % 7).find(q => q.away.id === k && !q.ground); if (m) { const t = clock.minute - m.kick - i * 1440; if (t > -300 && t < 480) return { m, t }; } } return null; },
  /** Minutes since kick-off of the last match at home today, or null. */
  today(k) { const f = fixture(cityClock.day, clock.weekday); return f && f.home.id === k ? { m: f, t: clock.minute - f.kick } : null; },
  score: m => score(m, LENGTH).join(':'), won(m, k) { const [a, b] = score(m, LENGTH), o = Math.sign(a - b); return m.home.id === k ? o : -o; }, word: o => (o > 0 ? 'won' : o < 0 ? 'lost' : 'draw'), name: k => HOME[k].name,
  once(id) { const q = S(); if (q.told.includes(id)) return false; q.told.push(id); q.told = q.told.slice(-24); store(); return true; },
};
(globalThis.BerlinDev ??= {}).Club = club;
