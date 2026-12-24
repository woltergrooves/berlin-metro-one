// Berlin Life — life/Bets: everything you can bet on, and where (roadmap 9g). Only money of the game. The league: districts/outer/league.js, the odds: odds.js.
//   app        phone/BetPage.js        three offices in the city (betroom.js)        a hatch at both stadiums and at the race track, for as long as something is on
//   A slip is paid and saved before anybody can know how it ends. Who wins is fixed by the season, so loading again changes nothing. You only see what has already happened.
//   Nobody lends you anything. Shut out at the Kugelhaus (Casino.js) = shut out here.
import { clock } from '../state/Clock.js';
import { chance } from '../state/Chance.js';
import { cityClock } from '../state/City.js';
import { money } from '../state/Money.js';
import { week } from '../state/Week.js';
import { season } from '../state/Season.js';
import { Stand, note, euro, THREE } from './Talk.js';
import { ping } from '../phone/ping.js';
import { Kit } from '../street/RoomKit.js';
import { section } from './save.js';
import { C } from './Casino.js';
import { won, likely, price, horses, winner } from './odds.js';
import { matches, byId, score, table, drawn, HOME, LENGTH, CUPNAME } from '../districts/outer/league.js';
import { starts } from '../districts/mariendorf/race.js';

export const B = section('bets', () => ({ n: 0, open: [], old: [], up: 0 })), MOST = 200000;
const two = n => String(n).padStart(2, '0'), hhmm = m => `${two(Math.floor(m / 60))}:${two(m % 60)}`, WHEN = ['Today', 'Tomorrow', 'In two days', 'In three days', 'In four days', 'In five days', 'In six days'];
/** Offices: the station they are at, and the name that the regulars use. */
export const OFFICES = [['Leopoldplatz', 'Wettbude Leo'], ['Hermannplatz', 'Wettbude Hermann'], ['Alexanderplatz', 'Wettbude Alex']];
const HATCH = [['oly', -11204, 230, 1.4], ['af', 10762, 7006, -1.2], ['trot', -1574, 10098, 1.7]], TIPS = ['“It is as good as won. I have it from the man who washes the shirts.”', '“Do not tell anybody. I have only told the bakery.”', '“My knee says so. My knee was right about the winter of 2010.”', '“The keeper has a new baby. He sees two balls. He will hold the wrong one.”', '“I dreamed it. In colour. The other dreams are in black and white, those are wrong.”'];
export const open = () => clock.minute >= 600 || clock.minute < 60;

export class Bets {
  constructor(o) {
    this.o = o; this.front = new Map(); const hatch = ([id, x, z, yaw], i) => new Stand(o.life2, { id: 'hatch-' + id, name: 'The man at the hatch', k: ['m_old', 'm_parka', 'f_old'][i], seed: 9020 + i, vanish: true, label: '🎟️ Place a bet', call: [['Letzte Wetten!'], ['Wer will noch mal?'], ['Sieg oder Platz?']][i], props: [['wette', 0, 0.75]], talk: c => this.counter(c, 0, { kind: id === 'trot' ? 'h' : 'f', ground: id }) }, () => [x, z, yaw], () => this.busy(id)); this.stands = HATCH.map(hatch);
  }
  /** Is something on at this ground, so that the hatch is open? */
  busy(id) { const m = cityClock.minute; if (id === 'trot') { const L = starts(cityClock.weekday, season.md); return L.length > 0 && m > L[0] - 150 && m < L.at(-1) - 3; } const f = matches(cityClock.day, cityClock.weekday)[0]; return f?.ground === id && m > f.kick - 90 && m < f.kick + LENGTH - 6; }
  // ── What there is ──
  /** Everything that you can bet on now, in the order of the clock: [{ id, title, sub, kind, live, berlin, day, i, kick, end, picks: [[key, name, odds]] }] */
  offers() {
    const L = [], D = cityClock.day, wd = cityClock.weekday, now = cityClock.minute;
    for (let i = 0; i < 7; i++) for (const f of matches(D + i, (wd + i) % 7)) {
      const t = i ? -999 : now - f.kick; if (t > LENGTH - 6 || !drawn(f, D, wd, now)) continue; const live = t >= 0, sc = live ? score(f, t) : [0, 0], p = likely(f, live ? t : -1, sc, live ? 1 : null), H = f.home.name, A = f.away.name;
      L.push({ id: f.id, day: D + i, i, kind: 'f', live, berlin: !!f.ground, kick: f.kick, title: `${H} : ${A}`, sub: `${live ? `Running · ${sc[0]} : ${sc[1]}` : `${WHEN[i]}, ${hhmm(f.kick)}`}${f.cup ? ` · ${CUPNAME[f.cup]}` : ''}`, end: f.kick + LENGTH, picks: [['home', H, p.home], ['draw', f.cup ? 'Level after 90 minutes' : 'Draw', p.draw], ['away', A, p.away], ['over', 'Three goals or more', p.over], ['under', 'Two goals or fewer', p.under], ...(f.cup ? [['thr0', `${H} goes on`, p.thr0], ['thr1', `${A} goes on`, p.thr1]] : []), ...(live ? [] : [['first0', `${H} scores first`, p.first0], ['first1', `${A} scores first`, p.first1]])].map(([k, n, q]) => [k, n, price(q)]).filter(q => q[2] > 1.01) });
    }
    starts(wd, season.md).forEach((s, n) => { if (now < s - 2) L.push({ id: `h${D}-${n}`, day: D, i: 0, n, kind: 'h', kick: s, title: `Mariendorf, race ${n + 1}`, sub: `Today, ${hhmm(s)}`, end: s + 5, picks: horses(D, n).map(q => [String(q.i), `${q.i + 1} · ${q.name}`, q.odds]) }); });
    return L.sort((a, b) => a.i - b.i || (b.live ? 1 : 0) - (a.live ? 1 : 0) || (b.berlin ? 1 : 0) - (a.berlin ? 1 : 0) || a.kick - b.kick);
  }
  /** legs: [{ id, key, title, name, odds, kind, day, n, end }] → '' or why not */
  bet(legs, cents, where = 'Wettbude') {
    if (C.out > week.n) return 'You are shut out. You wrote it yourself'; if (!legs.length || legs.length > 4) return 'One to four on a slip'; if (new Set(legs.map(l => l.id)).size !== legs.length) return 'Only one of each match on a slip'; const now = this.offers();
    for (const l of legs) { const p = now.find(q => q.id === l.id)?.picks.find(q => q[0] === l.key); if (!p) return 'Too late for one of them'; if (Math.abs(p[2] - l.odds) > 0.001) { l.odds = p[2]; return 'The odds have just changed. Look again'; } }
    const odds = legs.reduce((a, l) => a * l.odds, 1); if (cents * odds > MOST) return 'We pay two thousand at most. Bet less'; if (!money.pay(cents, { label: `Slip · ${legs.length > 1 ? `${legs.length} in one` : legs[0].name}`, where, src: 'bets', kind: 'bet' })) return 'You do not have that. We give no credit';
    B.n++; B.up -= cents; B.open.unshift({ n: B.n, cents, odds: Math.round(odds * 100) / 100, legs: legs.map(({ id, key, title, name, kind, day, n, end }) => ({ id, key, title, name, kind, day, n, end })) }); B.store(); return '';
  }
  settle() {
    const D = cityClock.day, m = cityClock.minute, over = l => D > l.day || D === l.day && m > l.end, rest = []; let ch = false;
    for (const s of B.open) {
      const old = s.legs.some(l => l.kind === 'f' && !byId(l.id)); if (!old && !s.legs.every(over)) { rest.push(s); continue; } ch = true;   // old: a slip from before there was a league
      if (old) { s.back = 1; s.win = 0; money.earn(s.cents, { label: `Slip ${s.n}, money back`, where: 'Wettbude', src: 'bets', kind: 'bet' }); B.up += s.cents; ping('bets', `New season: ${euro(s.cents)} back for slip ${s.n}`); }
      else { for (const l of s.legs) l.ok = l.kind === 'f' ? won(l.key, byId(l.id)) : winner(l.day, l.n) === +l.key; s.win = s.legs.every(l => l.ok) ? Math.min(MOST, Math.round(s.cents * s.odds)) : 0; if (s.win) { money.earn(s.win, { label: `Slip ${s.n} has won`, where: 'Wettbude', src: 'bets', kind: 'bet' }); B.up += s.win; } ping('bets', s.win ? `Slip ${s.n} has won · ${euro(s.win)}` : `Slip ${s.n} has lost · ${euro(s.cents)}`); } B.old.unshift(s);
    } if (ch) { B.open = rest; B.old = B.old.slice(0, 20); B.store(); if (B.up + C.up < -20000) globalThis.BerlinStory?.casino?.home(B.up + C.up); }
  }
  /** Your slips on this match, as it stands: '' or a line for the board. */
  slipsOn(f, t) { const s = score(f, t), [a, b] = s, L = B.open.flatMap(q => q.legs.map(l => [q, l])).filter(([, l]) => l.id === f.id); if (!L.length) return ''; const g = f.events.find(e => e.kind === 'goal' && e.t <= t), ok = k => ({ home: a > b, draw: a === b, away: a < b, over: a + b > 2, under: a + b < 3, first0: g ? g.side === 0 : null, first1: g ? g.side === 1 : null, thr0: a === b ? null : a > b, thr1: a === b ? null : a < b }[k]); return L.map(([q, l]) => `Slip ${q.n}, ${l.name}: ${ok(l.key) === null ? 'nothing is decided' : ok(l.key) ? 'right, so far' : l.key === 'under' || /^first/.test(l.key) ? 'gone' : 'not yet'}`).slice(0, 2).join(' · '); }
  /** A goal in a match that you have money on: you hear of it wherever you are. */
  goals() { const D = cityClock.day, m = cityClock.minute, seen = (this.seen ||= new Map()); for (const id of new Set(B.open.flatMap(s => s.legs.filter(l => l.kind === 'f' && l.day === D).map(l => l.id)))) { const f = byId(id); if (!f) continue; const t = m - f.kick, n = t < 0 ? 0 : f.events.filter(e => e.kind === 'goal' && e.t <= t).length, was = seen.get(id); seen.set(id, n); if (was === undefined || n <= was || t > LENGTH) continue; const s = score(f, t); if (id !== this.watched) ping('bets', `⚽ ${f.home.name} ${s[0]} : ${s[1]} ${f.away.name} · ${this.slipsOn(f, t)}`); } if (seen.size > 40) seen.clear(); }
  phone() { money.show?.('bets'); }
  /** You are in the stadium and see this match yourself (matchday.js); null: not any more. */
  watch(id) { this.watched = id; }
  // ── Over the counter ──
  async counter(c, w, { kind = '', ground = '' } = {}) {
    this.settle(); if (C.out > week.n) return void await c.ask('“You wrote us that we should not take anything from you. So we do not. Would you like a coffee?”', ['No, thank you'], w); const slip = []; let page = 0;
    for (let g = 0; g < 30; g++) {
      const all = this.offers().filter(q => (!kind || q.kind === kind) && !slip.some(l => l.id === q.id)).sort((a, b) => (b.live && b.berlin ? 1 : 0) - (a.live && a.berlin ? 1 : 0)), L = all.slice(page, page + 3); if (!all.length) { await c.ask(slip.length ? '“There is nothing else to put on it.”' : '“Nothing is on. Go home, or for a walk. Both are free.”', ['All right'], w); if (!slip.length) return; }
      if (L.length) {
        const more = all.length > page + 3, A = [...L.map(q => `${q.title} · ${q.live ? q.sub.replace('Running', 'now') : q.sub.split(' · ')[0]}`.slice(0, 64)), ...(more ? ['What else is there?'] : page ? ['Back to the beginning'] : []), slip.length ? 'No, that is all' : 'Nothing today'], k = await c.ask(slip.length ? '“And what goes with it? Everything has to be right, I have to say that.”' : kind === 'h' ? '“Which race?”' : ground ? '“Whoever has nothing on it only sees football. What will it be?”' : ['“Which one? The screens are behind you.”', '“Tell me what you know. I only write it down.”', '“Good day. Somebody has to be right today.”'][B.n % 3], A, w);
        if (k === L.length && (more || page)) { page = more ? page + 3 : 0; continue; } if (k >= L.length) { if (!slip.length) return; } else {
          const o = L[k]; let p = null, q = 0; for (let j = 0; j < 9 && !p; j++) { const P = o.picks.slice(q, q + 3), m = o.picks.length > q + 3, i = await c.ask(`“${o.title}. ${o.sub}.”`, [...P.map(x => `${x[1]} · ${x[2].toFixed(2)}`), m ? 'And what else?' : 'From the beginning', 'Another match'], w); if (i < P.length) p = P[i]; else if (i === P.length) q = m ? q + 3 : 0; else break; } if (!p) { page = 0; continue; }
          slip.push({ id: o.id, key: p[0], title: o.title, name: p[1], odds: p[2], kind: o.kind, day: o.day, n: o.n, end: o.end }); page = 0; if (slip.length < 4 && all.length > 1) { const i = await c.ask(`“${p[1]}, ${p[2].toFixed(2)}. ${slip.length > 1 ? `Together ${slip.reduce((a, l) => a * l.odds, 1).toFixed(2)}. ` : ''}On its own, or does something go with it?”`, ['That is all', 'One more on the same slip', 'Tear it up'], w); if (i === 2) return void await c.ask('She tears it up. “That was the cheapest one today.”', ['Good day'], w); if (i === 1) continue; } }
      }
      const odds = slip.reduce((a, l) => a * l.odds, 1), S = [200, 500, 2000, 10000].filter(x => x * odds <= MOST), i = await c.ask(`“Odds ${odds.toFixed(2)}. How much?”`, [...S.map(x => `${euro(x)} · pays ${euro(Math.round(x * odds))}`), 'Rather not'], w); if (i >= S.length) return void await c.ask('“Also an opinion.”', ['Good day'], w);
      const no = this.bet(slip, S[i], ground ? 'At the hatch' : 'Wettbude'); if (no) { await c.ask(`“${no}.”`, ['Hm'], w); if (/changed/.test(no)) { slip.length = 0; continue; } return; } return void await c.ask(['“Here is your slip. Do not lose it. Although we know who you are.”', '“Good luck. I say that to everybody, it has never helped.”', '“Written is written.”'][B.n % 3], ['Thank you'], w);
    }
  }
  /** What the regulars know today. It is pure chance, and so it is right as often as chance is. */
  tip() { const L = this.offers().filter(q => q.kind === 'f' && !q.live); if (!L.length) return null; const o = L[Math.floor(chance('bets', 'tip') * Math.min(7, L.length))], p = o.picks[Math.floor(chance('bets', 'which') * 3)]; return p ? [o.title, p[1], TIPS[Math.floor(chance('bets', 'how') * TIPS.length)]] : null; }
  // ── The offices in the city ──
  /** The shop window against a wall near the station: [x, z, yaw] or null while the street is loading. */
  door(i) { const c = (this.doors ||= []); if (c[i]) return c[i]; const st = this.o.city.stations, p = st.places?.find(q => q.n === OFFICES[i][0]); if (!p) return null; const e = st.arrival(p) || { x: p.x, z: p.z, dir: 0, w: 3 }; if (!this.o.city.stream.loaded(e.x, e.z, 95)) return [e.x, e.z, 0, true]; return (c[i] = this.o.points().frontDoor(e) || [e.x, e.z, 0, true]); }
  window(i, [x, z, yaw]) {
    const g = new THREE.Group(), k = new Kit(g), G = k.c('#0f3324', 0.5, 0.2); g.name = 'BetShop'; for (const [w, h, X, Y] of [[2.9, 0.14, 0, 0.07], [2.9, 0.62, 0, 2.75], [0.14, 3, -1.4, 1.5], [0.14, 3, 1.4, 1.5], [0.1, 2.4, 0.38, 1.25]]) k.box(G, w, h, 0.12, X, Y, 0.08, g); k.box(k.mat({ color: '#ffe2a8' }, true), 1.62, 2.3, 0.02, -0.5, 1.25, 0.05, g); k.box(k.mat({ color: '#d9c391' }, true), 0.86, 2.3, 0.02, 0.88, 1.25, 0.05, g); k.box(k.c('#c9a24b', 0.3, 0.8), 0.04, 0.5, 0.06, 0.52, 1.15, 0.12, g); k.bake(g);
    k.panel(2.5, 0.46, k.tex(1000, 184, (X, w, h) => { X.fillStyle = '#0f3324'; X.fillRect(0, 0, w, h); X.fillStyle = '#ffd45a'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.font = '900 128px Arial'; X.fillText('WETTBUDE', w / 2, h / 2 + 8, w - 40); }), 0, 2.75, 0.15, 0, g, true); k.panel(1.5, 2.1, k.tex(420, 588, (X, w, h) => { X.fillStyle = 'rgba(15,51,36,.92)'; X.fillRect(0, 0, w, 70); X.fillRect(0, h - 150, w, 150); X.fillStyle = '#17231d'; X.fillRect(54, 120, w - 108, 196); X.fillStyle = '#2f7a42'; X.fillRect(64, 130, w - 128, 176); X.strokeStyle = '#e9efe6'; X.lineWidth = 3; X.strokeRect(74, 140, w - 148, 156); X.beginPath(); X.moveTo(w / 2, 140); X.lineTo(w / 2, 296); X.stroke(); X.beginPath(); X.arc(w / 2, 218, 28, 0, 7); X.stroke(); X.fillStyle = '#4a3a2a'; for (const [a, b] of [[90, 1], [150, 0.86], [292, 1.04]]) { X.beginPath(); X.arc(a, 372 - 40 * b, 19, 0, 7); X.fill(); X.fillRect(a - 30, 396 - 40 * b, 60, 90); } X.fillStyle = '#fff'; X.textAlign = 'center'; X.font = '800 40px Arial'; X.fillText('HEUTE LIVE', w / 2, 50); X.font = '700 26px Arial'; ['Liga · Pokal · Trab', 'ab 10 Uhr', 'Nur mit Spielgeld'].forEach((t, j) => X.fillText(t, w / 2, h - 108 + j * 38)); }), -0.5, 1.3, 0.07, 0, g, true);
    g.position.set(x + Math.sin(yaw) * 0.02, 0.1, z + Math.cos(yaw) * 0.02); g.rotation.y = yaw; this.o.city.root.add(g); this.front.set(i, { g, k });
  }
  async go(i) { const d = this.door(i), { BetRoom } = await import('./betroom.js'); this.o.enter(() => new BetRoom({ bets: this, name: OFFICES[i][1] }), OFFICES[i][1], { x: d[0], z: d[1], yaw: d[2] }); }
  at(x, z) { for (let i = 0; i < OFFICES.length; i++) { const d = this.doors?.[i]; if (!d || d[3]) continue; const X = d[0] + Math.sin(d[2]) * 1.1, Z = d[1] + Math.cos(d[2]) * 1.1; if (Math.hypot(X - x, Z - z) < 1.9) return open() ? { text: '🎟️ Into the betting office', fn: () => void this.go(i) } : { text: 'Betting office · opens at 10:00', fn: () => note('The screens are on. They play to nobody') }; } return null; }
  onMap() { return [...OFFICES.map(([, n], i) => [this.door(i), n]).filter(q => q[0]).map(([d, name]) => ({ k: 'fun', name, x: d[0], z: d[1], icon: 'ticket', shut: !open(), label: `Betting office · ${open() ? 'Open until 1:00' : 'Opens at 10:00'}` })), ...this.grounds()]; }
  /** Both stadiums and the race track, with what is next there. Looked up once every ten minutes of the clock. */
  grounds() {
    const D = cityClock.day, wd = cityClock.weekday, m = cityClock.minute, k = `${D}|${Math.floor(m / 10)}`; if (this.gk === k) return this.gl; this.gk = k; const soon = (i, t) => `${WHEN[i]}, ${hhmm(t)}`;
    return (this.gl = HATCH.map(([id, x, z]) => {
      const o = { k: 'fun', name: id === 'trot' ? 'Race track Mariendorf' : HOME[id].stadium, x, z, icon: id === 'trot' ? 'flag' : 'ball', big: 1, shut: true, label: 'Nothing on this week' };
      for (let i = 0; i < 7; i++) {
        if (id === 'trot') { const L = starts((wd + i) % 7, season.md), t = L.find(s => i || m < s); if (t === undefined) continue; return { ...o, shut: i > 0, label: `Trotting races · ${soon(i, t)}` }; }
        const f = matches(D + i, (wd + i) % 7).find(q => q.ground === id && drawn(q, D, wd, m)); if (!f || !i && m > f.kick + LENGTH) continue; return { ...o, shut: i > 0, label: `${f.home.name} : ${f.away.name} · ${!i && m >= f.kick ? 'running now' : soon(i, f.kick)}` };
      } return o;
    }));
  }
  update(dt, x, z) {
    for (const s of this.stands) s.update(dt, x, z); if ((this.t = (this.t || 0) - dt) > 0) return; this.t = 1; this.goals(); if ((this.n = (this.n || 0) + 1) % 4) return; this.settle();
    OFFICES.forEach((_, i) => { const p = this.o.city.stations.places?.find(q => q.n === OFFICES[i][0]), near = p && Math.hypot(p.x - x, p.z - z) < 260, f = this.front.get(i); if (!near) { if (f && Math.hypot((p?.x || 0) - x, (p?.z || 0) - z) > 340) { f.g.removeFromParent(); f.k.dispose(); this.front.delete(i); } return; } if (f) return; const d = this.door(i); if (d && !d[3]) this.window(i, d); });
  }
  table() { return table(cityClock.day, cityClock.weekday, cityClock.minute); }
  sleep() { for (const s of this.stands) s.drop(); for (const f of this.front.values()) { f.g.removeFromParent(); f.k.dispose(); } this.front.clear(); }
  async poke(rnd) { const L = this.offers(); this.tip(); this.goals(); if (L.length) { const legs = []; for (let i = 0; i < 1 + rnd(3); i++) { const o = L[rnd(L.length)], p = o.picks[rnd(o.picks.length)]; if (p && !legs.some(l => l.id === o.id)) legs.push({ ...o, key: p[0], name: p[1], odds: p[2] }); } this.bet(legs, 100 * (1 + rnd(20))); } }
}
