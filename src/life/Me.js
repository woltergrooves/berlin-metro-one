// Berlin Life — life/Me: you (roadmap 13b). Who you are is kept by state/Self.js; here is where you tell it, and what a day does to you.
//   the creator   a new life begins with it (ui/Creator.js): looks, background, youth, and how you begin. A save from before it: telephone, Me, “Make your character”
//   first lead      two short scenes for whoever you were until yesterday (data/leads.js)       left     what you left behind writes to you
//   days            driving, running, rain, police and so on change skills and values a little
import { clock } from '../state/Clock.js';
import { self } from '../state/Self.js';
import { season } from '../state/Season.js';
import { memory } from '../state/Memory.js';
import { held } from '../state/Held.js';
import { KID, PAST, LEFT, THINGS } from '../data/self.js';
import { LEADS } from '../data/leads.js';
import { LookSheet } from '../ui/LookSheet.js';
import { Creator } from '../ui/Creator.js';
import { moves } from '../street/Moves.js';
import { Stand, note } from './Talk.js';
import { S, flag } from './story.js';
import { send } from './mail.js';

const ready = () => !document.querySelector('#boot:not(.hidden)');

export class Me {
  constructor(o) {
    this.o = o; this.t = 0; this.last = {}; const at = l => () => o.life.first?.near(l.at[0], l.at[1], 7, 6) || null;
    this.leads = Object.entries(LEADS).map(([id, l]) => new Stand(o.life2, { id: `lead-${id}`, name: l.name, stranger: l.stranger, k: l.k, seed: l.seed, reg: true, call: l.call, hello: () => (self.f.lead === 2 ? 'There you are! Listen.' : 'Hello again.'), talk: c => this.lead(c, id, l) }, at(l), () => self.past === id && this.due(l)));
    this.stands = this.leads;
  }
  // ── The character creator ──
  /** A new save that has not chosen yet. (`train` is its name from when this was asked in a train; saves that stopped there still have it.) */
  get pending() { return !!self.f.train; }
  begin() { self.flag('train', 1); }
  create() { Creator.open({ mode: 'new', done: q => { this.chosen(q); self.flag('way', q.way); self.flag('train', 0); } }); }
  chosen({ name, age, past, kid }) { self.begin({ kid, past, from: kid.from || '', age, name }); self.flag('d0', clock.livedDay); }
  /** From the telephone: a save from before the creator chooses everything once, after that only name and looks. */
  edit() { if (this.o.busy()) return note('Get off first'); Creator.open(self.made ? { mode: 'looks', done: q => self.set({ name: q.name }) } : { mode: 'late', done: q => { this.chosen(q); const p = this.pack(); note(`${THINGS[p.bag?.[0]]?.[1] || '🧳'} In your bag: ${THINGS[p.bag?.[0]]?.[0] || 'nothing new'}`); } }); }
  /** What you carry when you get off (First.js asks, once). → { cents, had } */
  pack() { const p = PAST[self.past]; if (p && !self.f.packed) { self.flag('packed'); const s = this.o.game.metroEconomy; if (s) { s.surfaceItems ??= {}; for (const id of p.bag) s.surfaceItems[id] = (s.surfaceItems[id] || 0) + 1; globalThis.BerlinStreet?.earn(0); } } return p || { cents: 6000, had: 'sixty euros' }; }
  // ── The first lead ──
  due(l) { const f = self.f, h = clock.minute / 60, on = h >= l.hours[0] && h < l.hours[1] || h + 24 < l.hours[1], wd = !l.days || l.days.includes(clock.weekday); return on && wd && (f.lead === 1 || f.lead === 2 && clock.livedDay >= f.leadDay + l.wait); }
  async lead(c, id, l) {
    const n = self.f.lead; if (n !== 1 && n !== 2 || n === 2 && clock.livedDay < self.f.leadDay + l.wait) return void await c.ask(n === 3 ? '“All settled. Go and be somebody.”' : '“Not today. It takes a few days, things like that.”', ['See you']);
    Object.assign(c, { do: (min, cents, what) => { c.time(min); if (cents) c.earn(cents, what, { kind: 'pay' }); }, feel: self.feel, learn: self.train, did: (r, q) => self.did(r, q), truth: k => S.on && flag('true.' + k), keep: k => self.flag('kept.' + k), kept: k => !!self.f['kept.' + k], lie: self.lie });
    if (n === 1) { await l.one(c); self.flag('lead', 2); self.flag('leadDay', clock.livedDay); } else { await l.two(c); self.flag('lead', 3); }
  }
  // ── Messages ──
  post() {
    const f = self.f; if (!self.made || f.d0 === undefined) return; const d = clock.livedDay - f.d0, l = LEADS[self.past]; if (S.on && !S.key) return;
    if (l && !f.lead && d >= 1) { if (send(`lead-${self.past}`, l.mail, { key: 'lead', name: l.name })) note(`🧭 ${l.name} is on your map`); self.flag('lead', 1); return; }
    if (l && f.lead === 2 && clock.livedDay >= f.leadDay + l.wait && !f.again) { self.flag('again'); send(`lead-${self.past}`, 'Are you around? There is news. The same place, the same time.', { key: 'lead2', name: l.name }); return; }
    const q = LEFT[self.kid.left]; if (q && d >= 3 && !f.left) { self.flag('left'); if (send(q[0], q[2], { key: 'left', name: q[1] })) { const m = this.o.game.metroEconomy?.messages?.[0]; if (m) Object.assign(m, { q: 'x', ask: q[3].map(e => e.slice(0, 2)), act: 'me:left' }); } }
    if (f.cardDay && clock.livedDay > f.cardDay) { self.flag('cardDay', 0); const L = CARDS[(f.cards || 1) % CARDS.length]; self.flag('cards', (f.cards || 1) + 1); send('card', L, { key: `card${f.cards}`, name: 'Somebody with your card' }); memory.small(1); }
  }
  answered(act, i) { if (act !== 'me:left') return; if (self.kid.left === 'debt' && i === 0) globalThis.BerlinStreet?.charge(1200, 'Twelve euros, at last', { where: 'Bakery Thiele', src: 'me' }); self.feel('mood', 4); }
  // ── Every frame outside ──
  update(dt, x, z) {
    if (this.pending) { if (this.o.game.metroEconomy && !this.o.inside() && !Creator.on) this.create(); return; }
    if (LookSheet.on) LookSheet.close(); for (const s of this.stands) s.update(dt, x, z); if ((this.t -= dt) > 0) return; this.t = 1; this.post(); this.live();
    if (!self.made && !self.f.told && clock.played > 4 && ready()) { self.flag('told'); note('👤 You can make your own character now: telephone, Me'); }
  }
  /** Once a second: what you are doing changes you a little. */
  live() {
    const L = this.last, d = this.o.drive(), car = d?.kind === 'car' && !d.hired, m = car ? d.metres : null; if (car && L.m !== null && L.m !== undefined && m > L.m) { L.bumps ??= d.bumps; if (d.bumps > L.bumps) { L.bumps = d.bumps; L.far = 0; } L.far = (L.far || 0) + m - L.m; if (L.far > 600) { L.far -= 600; self.train('drive', 2); } } L.m = m; if (!car) L.bumps = undefined;
    if ((L.wet = season.rain > 0.3 && !held.dry && !d?.kind ? (L.wet || 0) + 1 : 0) > 90) { L.wet = 0; self.feel('looks', -1); self.feel('mood', -1); }
    const p = memory.priors(null, true); if (L.priors !== undefined && p > L.priors) self.feel('mood', -6); L.priors = p;
  }
  at() { return moves.at(); }
  onMap() {
    const L = [], put = (n, line, name, label) => { const p = this.o.city.stations.places?.find(q => q.n === n); if (p) { const e = this.o.city.stations.arrival(p, line) || p; L.push({ k: 'people', name, x: e.x, z: e.z, icon: 'person', label }); } };
    const l = LEADS[self.past], f = self.f; if (l && (f.lead === 1 || f.lead === 2 && clock.livedDay >= f.leadDay + l.wait)) put(l.at[0], l.at[1], l.name, `${l.days ? 'Weekdays' : 'Daily'} ${l.hours[0]}:00 to ${l.hours[1] % 24}:00`); return L;
  }
  sleep() { moves.stop(); for (const s of this.stands) s.drop(); }
  /** For tools/life/check.mjs: every life is somebody else. */
  test() { const P = Object.keys(PAST), n = (Me.n = (Me.n || 0) + 1); if (n % 7 === 0) return; const kid = Object.fromEntries(KID.map((k, i) => [k.id, Object.keys(k.a)[(n + i) % 4]])); self.begin({ kid, past: P[n % P.length], from: kid.from, age: 25, name: n % 3 ? 'Sam' : '' }); self.flag('d0', 0); this.pack(); }
}
/** Somebody has found your card in a coat. */
const CARDS = ['I have your card. It was in my coat. Is it my coat?', 'You gave me your card. I have shown it to my mother. She says you have a good hand.', 'Good evening. I wanted to ask whether the number works. It works.', 'Your card has been through the wash. It is now softer than before. Best regards.', 'I put your card up in the stairwell. Somebody has written a phone number under it. It is not yours.'];
