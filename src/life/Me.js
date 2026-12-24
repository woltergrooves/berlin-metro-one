// Berlin Life — life/Me: you (roadmap 13b). Who you are is kept by state/Self.js; here is where you tell it, and what a day does to you.
//   the train       a new life begins in it (Train.js): the conductor asks your name, Hannelore has six words left in her crossword, there is a mirror. You may get off at any time
//   older saves     Hannelore sits on a bench at Rosa-Luxemburg-Platz with the same crossword; the mirror hangs in your flat, next to the door
//   first lead      two short scenes for whoever you were until yesterday (data/leads.js)       left     what you left behind writes to you
//   days            driving, running, rain, police and so on change skills and values a little
import { clock } from '../state/Clock.js';
import { self } from '../state/Self.js';
import { season } from '../state/Season.js';
import { memory } from '../state/Memory.js';
import { held } from '../state/Held.js';
import { KID, PAST, MORE, AGES, OLDER, LEFT, THINGS } from '../data/self.js';
import { LEADS } from '../data/leads.js';
import { LookSheet } from '../ui/LookSheet.js';
import { moves } from '../street/Moves.js';
import { Stand, note } from './Talk.js';
import { S, flag } from './story.js';
import { send } from './mail.js';
import { Train } from './Train.js';
import { wrong } from './wrong.js';

const HOUSE = 'Rosa-Luxemburg-Platz', ready = () => !document.querySelector('#boot:not(.hidden)'), later = (f, ms = 430) => setTimeout(f, ms);

export class Me {
  constructor(o) {
    this.o = o; this.t = 0; this.last = {}; const at = l => () => o.life.first?.near(l.at[0], l.at[1], 7, 6) || null;
    this.leads = Object.entries(LEADS).map(([id, l]) => new Stand(o.life2, { id: `lead-${id}`, name: l.name, stranger: l.stranger, k: l.k, seed: l.seed, reg: true, call: l.call, hello: () => (self.f.lead === 2 ? 'There you are! Listen.' : 'Hello again.'), talk: c => this.lead(c, id, l) }, at(l), () => self.past === id && this.due(l)));
    this.hanne = new Stand(o.life2, { id: 'hannelore', name: 'Hannelore', stranger: 'The lady with the crossword', k: 'f_old', seed: 1945, reg: true, call: 'You! From the train! We never finished.', hello: () => 'I have kept the six words for you.', talk: c => this.bench(c) }, () => o.life.first?.near(HOUSE, 'U2', 9, 7) || null, () => !self.made && !this.pending);
    this.stands = [...this.leads, this.hanne];
  }
  // ── The train ──
  get pending() { return !!self.f.train; }
  begin() { self.flag('train', 1); }
  board() { this.o.enter(() => new Train({ spots: r => this.inTrain(r), off: () => this.off() }), 'The train to Berlin'); }
  off() { self.flag('train', 0); if (!self.made) self.begin({}); LookSheet.close(); this.o.leave(); }
  inTrain(r) {
    const talk = c => this.compartment(c, r); r.say(r.hanne, () => (self.made ? 'Say goodbye to Hannelore' : 'Sit down with the lady and her crossword'), c => (self.made ? c.ask('“Go on. I am staying on until Hamburg. I am not going there, I just like the bit after Spandau.”', ['Goodbye, Hannelore'], r.hanne) : talk(c)));
    r.spot(0.93, 1.35, -6.4, () => (LookSheet.on ? '' : 'Look into the mirror'), () => { r.glass.aim(this.o.game.player); LookSheet.open(); }, 2.7); r.spot(0, 1.3, 6.4, () => (!r.go ? '' : self.made ? 'Get off · Berlin Hauptbahnhof' : 'Get off · without telling anybody anything'), () => { note('Berlin Hauptbahnhof'); r.arrive(); }, 2.2);
    const start = () => { if (!r.group.parent || !r.group.visible) return; if (!ready() || r.talker.on) return later(start, 700); r.play(talk, r.guard); }; later(start, 1500);
  }
  async compartment(c, r) {
    const g = r.guard, h = r.hanne; if (!this.ticket) {
      this.ticket = true; const a = await c.ask('“The tickets, please. And under which name was that booked?”', ['Tell him your name', 'Just show the ticket'], g); let n = '';
      if (!a) n = await LookSheet.ask({ title: 'Your name', text: 'What does it say on your ticket?', value: self.name }); if (n) { self.set({ name: n }); await c.ask(`“${n}.” He looks at the ticket, at you, and at the ticket again. “Here it says ${wrong(n)}. It does not matter. It has never mattered.”`, ['Thank you'], g); } else await c.ask('“No name,” says the conductor. “That is the cheapest fare.” He stamps it.', ['Thank you'], g); g.to(0.1, 5.4);
    }
    const a = await c.ask('The lady at the window has a thermos and a crossword from 1998. “Are you going all the way to Berlin? Then you have time. I have six words left, and I am eighty-one. Would you mind?”', ['Go on', 'I would rather look out of the window'], h); await this.crossword(c, h, a);
    await c.ask('“You have newspaper on your face, dear. There is a mirror at the end, next to the toilet. The toilet does not work. The mirror does.”', ['Thank you, Hannelore'], h); note('🪞 The mirror is at the end of the carriage. The way out is behind you');
  }
  /** Six words, what you were, and how old. skip: nothing about childhood. */
  async crossword(c, w, skip) {
    const say = (t, A) => c.ask(t, A, w), kid = {}; let past = '';
    if (skip) await say('“Of course. It is a nice window.” She lets you look for a while. Then: “Only the big one, right across the middle. Without that one the whole thing falls apart.”', ['All right, one']); else for (const k of KID) { const K = Object.keys(k.a), a = K[await say(k.clue, K.map(q => k.a[q][0]))]; kid[k.id] = a; await say(k.a[a][1], ['Next']); }
    const P = Object.keys(PAST); for (let p = 0; !past; p = (p + 1) % Math.ceil(P.length / 3)) { const L = P.slice(p * 3, p * 3 + 3), i = await say(p || this.round ? MORE[(p + 2) % 3] : '“Right across the middle: ‘what one was until yesterday’.”', [...L.map(q => PAST[q].say), 'Something else']); if (i < L.length) past = L[i]; this.round = true; } this.round = false; await say(PAST[past].re, ['Does it fit?']);
    let age = 0; for (let old = false; !age; old = !old) { const L = old ? OLDER : AGES; age = L[await say(old ? '“Older! Then you still know how to read a map.”' : '“And how old, if one may ask? I am eighty-one, I am allowed to.”', L.map(q => q[1]))][0]; }
    self.begin({ kid, past, from: kid.from || '', age }); self.flag('d0', clock.livedDay); await say('“Fine. That leaves one hole in the middle, and there it says BERLIN. I had not even seen it.”', ['Give her the pen back']);
  }
  /** What you carry when you get off (First.js asks, once). → { cents, had } */
  pack() { const p = PAST[self.past]; if (p && !self.f.packed) { self.flag('packed'); const s = this.o.game.metroEconomy; if (s) { s.surfaceItems ??= {}; for (const id of p.bag) s.surfaceItems[id] = (s.surfaceItems[id] || 0) + 1; globalThis.BerlinStreet?.earn(0); } } return p || { cents: 6000, had: 'sixty euros' }; }
  // ── Older saves ──
  async bench(c) {
    const w = c.o.cast[0], C = { ...c, ask: (t, A) => c.ask(t, A) }, a = await c.ask('“You! From the train, your first day. We got as far as the ticket.” She still has the crossword. “Let us pretend we are still sitting in there. Six words. Do you mind?”', ['Go on', 'Only the big one in the middle', 'Not now']); if (a === 2) return; await this.crossword(C, w, a); const p = PAST[self.past]; if (p) { this.pack(); note(`${THINGS[p.bag[0]]?.[1] || '🧳'} You still have something from then`); }
    if (!self.name) { const n = await LookSheet.ask({ title: 'Your name', text: 'She wants to write it above the crossword.', ok: 'Write it down' }); if (n) self.set({ name: n }); }
    await c.ask('“There. Finished, after all this time.” She folds it up very small. “In your flat there is a mirror now, next to the door. You should look into it once in a while.”', ['I will, Hannelore']);
  }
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
    if (this.pending) { const g = this.o.game; if (g.metroEconomy && !this.o.inside() && !this.o.busy() && !this.going) { this.going = true; later(() => { this.going = false; }, 4000); this.board(); } return; }
    if (LookSheet.on) LookSheet.close(); for (const s of this.stands) s.update(dt, x, z); if ((this.t -= dt) > 0) return; this.t = 1; this.post(); this.live();
    if (!self.made && !self.f.told && clock.played > 4 && ready()) { self.flag('told'); note('📰 A lady with a crossword sits at Rosa-Luxemburg-Platz. She says she knows you'); }
  }
  /** Once a second: what you are doing changes you a little. */
  live() {
    const L = this.last, d = this.o.drive(), car = d?.kind === 'car' && !d.hired, m = car ? d.metres : null; if (car && L.m !== null && L.m !== undefined && m > L.m) { L.bumps ??= d.bumps; if (d.bumps > L.bumps) { L.bumps = d.bumps; L.far = 0; } L.far = (L.far || 0) + m - L.m; if (L.far > 600) { L.far -= 600; self.train('drive', 2); } } L.m = m; if (!car) L.bumps = undefined;
    if ((L.wet = season.rain > 0.3 && !held.dry && !d?.kind ? (L.wet || 0) + 1 : 0) > 90) { L.wet = 0; self.feel('looks', -1); self.feel('mood', -1); }
    const p = memory.priors(null, true); if (L.priors !== undefined && p > L.priors) self.feel('mood', -6); L.priors = p;
  }
  at() { return moves.at(); }
  onMap() {
    const L = [], put = (n, line, name, label) => { const p = this.o.city.stations.places?.find(q => q.n === n); if (p) { const e = this.o.city.stations.arrival(p, line) || p; L.push({ k: 'people', name, x: e.x, z: e.z, icon: 'person', label }); } }; if (!self.made && !this.pending) put(HOUSE, 'U2', 'Hannelore', 'With a crossword');
    const l = LEADS[self.past], f = self.f; if (l && (f.lead === 1 || f.lead === 2 && clock.livedDay >= f.leadDay + l.wait)) put(l.at[0], l.at[1], l.name, `${l.days ? 'Weekdays' : 'Daily'} ${l.hours[0]}:00 to ${l.hours[1] % 24}:00`); return L;
  }
  sleep() { moves.stop(); for (const s of this.stands) s.drop(); }
  /** For tools/life/check.mjs: every life is somebody else. */
  test() { const P = Object.keys(PAST), n = (Me.n = (Me.n || 0) + 1); if (n % 7 === 0) return; const kid = Object.fromEntries(KID.map((k, i) => [k.id, Object.keys(k.a)[(n + i) % 4]])); self.begin({ kid, past: P[n % P.length], from: kid.from, age: 25, name: n % 3 ? 'Sam' : '' }); self.flag('d0', 0); this.pack(); }
}
/** Somebody has found your card in a coat. */
const CARDS = ['I have your card. It was in my coat. Is it my coat?', 'You gave me your card. I have shown it to my mother. She says you have a good hand.', 'Good evening. I wanted to ask whether the number works. It works.', 'Your card has been through the wash. It is now softer than before. Best regards.', 'I put your card up in the stairwell. Somebody has written a phone number under it. It is not yours.'];
