// Berlin Life — life/Living: what kind of life you lead, as far as one can see it from outside (roadmap 24; story: VERHAAL-5). It counts days, never how often: one wild evening makes nobody a person of the night.
//   lived('night')   on three of the last five lived days (two are enough for `steal` and `match`). House.js asks it as '~night' for its scenes (data/living.js)
//   a nickname       after five such days in a row somebody asks you on the stairs whether it is all right; it stands on a strip of tape under your bell, and goes after five days of living otherwise. A trace of glue stays
//   messages         from home, and from Edda, who has the wrong number. Whoever does not answer her third one is left in peace
//   the hour         the last Sunday in October, 3:00 to 4:00, or once on any Saturday night from day 20: one real minute under Alexanderplatz. Nothing that is said there is written down
// Nobody who lives alone is asked whether they are all right, nobody is told what they should do. Section `living`
import { Stand, note } from './Talk.js';
import { section } from './save.js';
import { send } from './mail.js';
import { S as story } from './story.js';
import { H, PEOPLE, rooms } from './House.js';
import { T, flag } from './Tales.js';
import { regie } from '../systems/Regie.js';
import { EDDA, HOME, HOUR, NICK } from '../data/living.js';
import { chance } from '../state/Chance.js';
import { clock } from '../state/Clock.js';
import { money } from '../state/Money.js';
import { season } from '../state/Season.js';
import { sleep } from '../state/Sleep.js';
import { readSection } from '../state/Store.js';
import { years } from '../state/Years.js';

export const L = section('living', () => ({ days: [], run: {}, off: 0, nick: '', tag: '', ask: '', glue: '', no: {}, edda: { n: 0, day: 0 }, home: { n: 0, day: 0 }, hour: 0, with: [], now: {} }));
export const TAGS = Object.keys(NICK).concat('steal'); const LONG = 5, hour = () => clock.minute / 60, REAL = 60;
/** What yesterday was like. y = what Years.js counted on that day, now = what was seen here */
export function tags(y, now, cash, o = {}) {
  const work = !!(y.work || y.shift || y.bar || y.promo || y.bvg), out = { work, night: (y.night || 0) > 240, bike: (y.bikekm || 0) > 3, drive: (y.carkm || 0) > 3, steal: !!now.steal, spend: (o.buys || 0) >= 4, idle: !work && (y.walkkm || 0) < 0.3 && !(y.carkm > 0.5) && !(y.bikekm > 0.5), walk: (y.walkkm || 0) > 3, help: (o.good || 0) >= 4, alone: !now.talk, match: !!(y.train || y.away || y.derby || y.banner || now.match), away: !!o.away, broke: cash < 1000 }; return Object.keys(out).filter(k => out[k]);
}
let heard = false;
export class Living {
  constructor(o) {
    this.o = o; this.t = 0; this.stand = new Stand(o.life2, { id: 'house:hour', title: '', call: 'Did you see the clock?', label: () => HOUR.door, cast: [], high: 1.6, props: [['laterne', 0, 0]], talk: async c => { if (await c.think(HOUR.miro, ['Go down', 'Go home'])) return; setTimeout(() => this.down(), 80); } }, () => this.o.life?.first?.near?.('Alexanderplatz', 'U8', 6, 3), () => this.twice());
    if (!heard) { heard = true; years.on(what => { if (what === 'day') globalThis.BerlinStory?.living?.day(); }); }
  }
  get data() { return L; }
  fresh() { this.stand.drop(); this.room = null; }
  lived(k) { return L.days.filter(d => d.includes(k)).length >= (k === 'steal' || k === 'match' ? 2 : 3); }
  /** A lived day is over. */
  day() {
    const bed = sleep.bed, lines = readSection('money')?.lines || [], buys = lines.filter(l => l[1] >= clock.dayNumber - 1 && l[3] < 0 && l[7] === 'small').length, gain = Object.values(readSection('memory')?.gain || {}).filter(g => g?.[0] >= clock.livedDay - 1).reduce((a, g) => Math.max(a, g[1]), 0), t = tags(years.data.yday || {}, L.now, money.balance, { buys, good: gain, away: !!bed && bed.k !== 'home' });
    L.now = {}; L.days.push(t); L.days = L.days.slice(-5); for (const k of Object.keys(NICK)) L.run[k] = t.includes(k) ? (L.run[k] || 0) + 1 : 0; if (L.tag) { L.off = t.includes(L.tag) ? 0 : L.off + 1; if (L.off >= LONG) { note(`🏷 Nobody calls you ${L.nick} any more. Only Herr Brandt does`); L.glue = L.nick; L.nick = L.tag = ''; L.off = 0; } } if (!L.nick && !L.ask) L.ask = Object.keys(NICK).find(k => L.run[k] >= LONG && !L.no[k]) || ''; L.store();
    if (!this.o.life?.house?.on) return; const D = clock.livedDay, E = L.edda, q = EDDA[E.n], quits = E.n >= 3 && E.open && D - E.day > 5; if (quits) { E.n = 99; E.open = 0; L.store(); regie.ask({ id: 'living:quits', channel: 'mail', group: 'town', who: 'edda', days: 4 }); } else if (q && !(E.open && E.n >= 3) && D - (E.day || D - 9) >= Math.max(1, q.d) && this.o.life.house.day() >= 9) regie.ask({ id: `living:edda:${E.n}`, channel: 'mail', group: 'town', who: 'edda', days: 3 });
    const h = L.home; if (!T.f.nohome && HOME[h.n] && D - (h.day || 0) >= 4) regie.ask({ id: `living:home:${h.n}`, channel: 'mail', group: 'town', who: 'home', days: 2 });
  }
  letter(r) {
    const [a, k, n] = String(r.id).split(':'); if (a !== 'living') return false; if (k === 'quits') { send('edda', 'Good. Then we’re quits.', { key: r.id, name: 'Unknown number' }); return true; } const Q = k === 'edda' ? EDDA[+n] : { t: HOME[+n]?.[0], a: HOME[+n]?.[1] }, B = L[k === 'edda' ? 'edda' : 'home']; if (!Q?.t || +n !== B.n) return true;
    if (send(k === 'edda' ? 'edda' : 'home', Q.t, { key: r.id, name: k === 'edda' ? (+n > 3 ? 'Edda' : 'Unknown number') : story.on ? 'Home' : 'From home' })) { const m = this.o.game.metroEconomy?.messages?.[0]; if (m) { m.q = `${k}${n}`; m.act = `living:${k}`; m.ask = Q.a.map(([t, back]) => [t, back, 0]); globalThis.BerlinStreet?.earn(0); } } B.n++; B.day = clock.livedDay; B.open = 1; L.store(); return true;
  }
  answered(act) { if (act === 'living:edda') { L.edda.open = 0; if (L.edda.n >= EDDA.length && !T.f.bowl) { flag('bowl'); note('🥣 Later there is a salad bowl in front of your door. It has a crack'); } L.store(); } }
  // ── The hour that comes twice ──
  last() { const d = season.today; return d.getUTCMonth() === 9 && d.getUTCDate() > 24 && d.getUTCDay() === 0; }
  twice() { if (L.hour || !this.o.life?.house?.on) return false; const h = hour(); return this.last() ? h >= 3 && h < 4 : this.o.life.house.day() >= 20 && clock.weekday === 6 && h >= 1.5 && h < 4 && chance('hour', 'twice', Math.floor(clock.livedDay / 7)) < 0.8; }
  down() {
    const M = rooms(); if (!M) return void note('The escalator is thinking about it. In a moment'); const me = this, d = this.o.life.here(), who = HOUR.who.filter(q => q.id !== 'miro' || !this.o.life.tales?.gone); this.left = REAL; this.shut = false;
    this.o.enter(() => new M.Platform({ minute: () => 120 + (REAL - Math.max(0, me.left)), spots(r) {
      const W = M.stand(r, who.map(q => PEOPLE[q.id])); r.play(async c => { await c.think(HOUR.in, ['Look around']); me.go = true; }); who.forEach((q, i) => { let used = false; r.say(W[i], () => (used || me.shut ? '' : `Talk to ${PEOPLE[q.id].name}`), async c => { used = true; const w = W[i], a = await c.ask(q.t, q.a.map(z => z[0]), w); await c.ask(q.a[a][1], ['…'], w); L.with.push(q.id); if (q.id === 'paule' && a) flag('greenpaint'); const b = await c.ask(HOUR.you.ask, HOUR.you.a, w); await c.ask(HOUR.you.r[b], ['…'], w); }); }); me.room = r;
    } }), 'Alexanderplatz, two o’clock', d); L.hour = 1; L.store();
  }
  inside(dt) { const r = this.room; if (!r || this.shut || !this.go || this.o.room?.() !== r) return; this.left -= dt; if (this.left > 0 || r.talker.on) return; this.shut = true; this.go = false; r.play(async c => { await c.think(HOUR.out, ['Get up the stairs']); flag('hour'); years.mark('hour'); this.room = null; this.o.leave(); }); }
  /** Whoever was there does not begin about it. If you do, everybody says something else. */
  async extra(id, c) { if (c.first || !L.with.length || L.asked === id || L['a_' + id] || !HOUR.after[id]) return false; L['a_' + id] = 1; L.store(); if (await c.ask('You could ask about it.', ['On Saturday, at two, down there', 'Leave it'])) return false; await c.ask(HOUR.after[id], ['I see']); return true; }
  update(dt, x, z) {
    this.stand.update(dt, x, z); if ((this.t -= dt) > 0) return; this.t = 1; const D = this.o.drive?.() || {}; let ch = false; if (!L.now.talk && regie.busy('talk')) { L.now.talk = 1; ch = true; } if (!L.now.steal && D.kind === 'car' && D.hot && !D.mine) { L.now.steal = 1; ch = true; } if (ch) L.store();
  }
}
void H;
