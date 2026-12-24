// Berlin Life — life/Deal: the quiet trade (roadmap 9f). A free choice, never needed for the story, and never the best way to get rich.
//   asked     somebody at the Warschauer Straße, at night, or in Wing C. No is no: he asks once more at most
//   order     a message in Taube: a name, a place in a riddle. You fetch from Ringo, who stands somewhere else every day, and bring it yourself
//   hand over look who is standing there. One in nine is from the police (they type too well), and whoever sees it may ring 110. You can always walk on
//   steps     runner → own customers after 10 rounds → own channel with runners after 30. The money has no papers (kind 'black')
//   stop      always. The telephone goes on buzzing for a week
import { clock } from '../state/Clock.js';
import { limit } from '../state/Limit.js';
import { chance } from '../state/Chance.js';
import { memory } from '../state/Memory.js';
import { regie } from '../systems/Regie.js';
import { Stand, note, bond, euro } from './Talk.js';
import { section } from './save.js';
import { send } from './mail.js';
import { J } from './Jail.js';
import { PLACES, REGULARS, STRANGERS, COPS, SUPPLY } from '../data/deal.js';

export const D = section('dealer', () => ({ on: 0, no: 0, n: 0, stock: 0, job: null, part: {}, gone: {}, last: 0, quit: 0, rival: 0, calm: 0, runner: null, corner: {}, k: 0, wiped: 0 }));
/** after so many rounds · what it costs · what it brings · level of the police (ECONOMIE-getallen, dealer_*) */
export const STEPS = [[0, 3800, 9000, 2], [10, 6200, 15000, 3], [30, 12000, 26000, 4]]; const hour = () => clock.minute / 60, day = () => clock.dayNumber;
export class Deal {
  constructor(o) {
    this.o = o; const L = o.life2, st = (d, p, w) => new Stand(L, d, p, w); this.stands = [
      st({ id: 'ringo0', name: 'The man with the headphones', k: SUPPLY.k, seed: SUPPLY.seed, label: 'Listen to him', call: 'You. Do you have five minutes and two legs?', talk: c => this.ask(c) }, () => this.near('Warschauer Straße', 11), () => !D.on && D.no < 2 && !J.on && (D.no ? day() > D.last + 6 : clock.livedDay > 4) && (hour() >= 21 || hour() < 4)),
      st({ id: 'ringo', name: SUPPLY.name, k: SUPPLY.k, seed: SUPPLY.seed, label: () => (D.stock ? 'Talk to Ringo' : `Get something from Ringo · ${euro(STEPS[this.step][1])}`), call: 'Keep walking. Slowly. Now stop.', talk: c => this.ringo(c) }, () => this.near(this.where, 12), () => !!D.on && !D.quit && hour() >= 14 || !!D.on && !D.quit && hour() < 3),
      st({ id: 'customer', name: 'Somebody waiting', cast: [], label: () => (D.job ? 'Go over to them' : ''), k: 'm_parka', seed: 1, talk: c => this.meet(c) }, () => this.place(), () => false),
      st({ id: 'falk', name: 'Falk', k: 'm_parka', seed: 7401, label: 'Talk to the man on your corner', call: 'Nice corner. Mine.', talk: c => this.falk(c) }, () => this.near('Kottbusser Tor', 13), () => !!D.on && !D.quit && D.n >= 10 && !D.rival && day() > (D.calm || 0) && hour() >= 16),
    ];
  }
  get step() { return D.n >= STEPS[2][0] && D.rival !== 'angry' ? 2 : D.n >= STEPS[1][0] ? 1 : 0; }
  get count() { return D.n; }
  get where() { return SUPPLY.at[Math.floor(chance('ringo', 'where') * SUPPLY.at.length)]; }
  near(n, r) { const c = (this.found ||= {}); if (c[n]) return c[n]; const st = this.o.city.stations, p = st.places?.find(q => q.n === n); if (!p) return null; const e = st.arrival(p) || { x: p.x, z: p.z, dir: 0, w: 3 }; if (!this.o.city.stream.loaded(e.x, e.z, 40)) return [e.x, e.z, 0]; const q = this.o.points().find({ ...e, dir: e.dir - 1.1 }, r); return q ? (c[n] = [q[0], q[1], q[2], q]) : null; }
  place() { const j = D.job; return j ? [PLACES[j.p][0], PLACES[j.p][1], j.p % 6] : null; }
  /** Is there something on your telephone that the police would like? */
  traces() { return !!(this.o.game.metroEconomy?.messages || []).some(m => m.app === 'taube' && m.deal); }
  rival() { return D.rival === 0 && D.n >= 10; }
  snitch() { D.rival = 'gone'; D.calm = day() + 14; D.store(); }
  update(dt, x, z) {
    for (const s of this.stands) if (s.def.id !== 'customer') s.update(dt, x, z); if ((this.t = (this.t || 0) - dt) > 0) return; this.t = 1; const E = this.o.life2(); this.customer(E, x, z); if (!D.on) return;
    if (D.runner && clock.played > D.runner.till) { const ok = chance('runner', String(D.runner.k)) > 0.12; const w = D.runner; D.runner = null; D.store(); if (ok) { globalThis.BerlinStreet?.earn(Math.round(w.pay * 0.55 / 100) * 100, 'From the runner', { where: 'Taube', src: 'deal', kind: 'black' }); send('runner', 'All good. Money is where money is. Kept my half.', { app: 'taube', name: 'Runner' }); } else { send('runner', 'They have got me. I say nothing. Can you feed my cat', { app: 'taube', name: 'Runner' }); memory.small(-3); } }
    if (D.job && day() > D.job.day) { D.job = null; D.store(); } if (D.quit) { if (day() > D.quit + 7 && D.on) { D.on = 0; D.no = 2; D.store(); note('📱 Your telephone has been quiet for a day. You notice it by the silence'); } else if (D.last !== day() && hour() > 17) { D.last = day(); D.store(); send('strange' + (day() % 5), ['u still there?', 'hello??', 'who do i write to now', 'ok then not'][clock.livedDay % 4], { app: 'taube', name: STRANGERS[clock.livedDay % STRANGERS.length][0] }); } return; }
    if (!D.job && !D.runner && hour() >= 15 && hour() < 23 && limit.left('deal', 2) && clock.played > (D.next || 0) && regie.may('small', { mail: false })) { regie.took('small', { group: 'deal' }); this.order(); }
  }
  // ── The message ──
  order() {
    const k = ++D.k, c = n => chance('deal:' + n, String(k)), p = Math.floor(c('place') * PLACES.length), R = Object.keys(REGULARS).filter(id => !D.gone[id]), cop = c('cop') < 0.11, reg = !cop && this.step >= 0 && D.n > 1 && c('reg') < 0.5 && R.length ? R[Math.floor(c('who') * R.length)] : null, S = STEPS[this.step]; let from, name, text, kind, seed;
    if (cop) { const q = COPS[Math.floor(c('which') * COPS.length)]; [name, kind, text] = q; from = 'cop' + k; seed = 7600 + k; } else if (reg) { const q = REGULARS[reg]; name = q.name; from = 'reg_' + reg; kind = q.k; seed = q.seed; text = q.texts[Math.floor(c('text') * q.texts.length)]; } else { const q = STRANGERS[Math.floor(c('which') * STRANGERS.length)]; name = q[0]; from = 'str_' + q[0]; kind = q[1]; seed = 7500 + k; text = q[2][Math.floor(c('text') * q[2].length)]; }
    D.next = Math.round(clock.played + 240 + c('gap') * 300); D.offer = { k, p, cop: cop ? 1 : 0, reg, name, kind, seed, pay: S[2] }; D.store(); if (!send(from, `${text}\n${cop ? `Meeting point: “${PLACES[p][2]}”.` : PLACES[p][2]}\n${euro(S[2])}`, { app: 'taube', name })) return; const m = this.o.game.metroEconomy.messages[0]; m.q = 'x'; m.act = 'deal'; m.k = k; m.deal = 1; m.ask = [['On my way', cop ? 'Thank you for the confirmation.' : 'nice', 0], ...(this.step === 2 ? [['I am sending somebody', 'who? ok', 0]] : []), ['Not today', cop ? 'That is regrettable.' : 'ok :(', 0], ['I am out. For good', cop ? 'Understood. Noted.' : 'wait what', 0]];
  }
  answered(act, i, m) {
    if (act !== 'deal') return; const o = D.offer, t = m.ask[i][0]; if (/for good/.test(t)) { D.quit = day(); D.job = null; D.offer = null; D.store(); note('📱 You have stopped. The telephone does not know that yet'); return; } if (!o || o.k !== m.k || t === 'Not today') { if (t !== 'Not today') note('📱 That was too long ago'); return; }
    if (/sending/.test(t)) { if (!D.stock) return void note('Without something in the pocket the runner has nothing to run with'); D.stock--; D.runner = { k: o.k, pay: o.pay, till: clock.played + 60 }; limit.use('deal'); D.n++; D.offer = null; D.store(); return; } D.job = { ...o, day: day() }; D.offer = null; D.store(); note(D.stock ? '📱 You know the place. Or you think so' : `📱 First to Ringo · today he is at ${this.where}`);
  }
  wiped() { D.wiped = day(); if (D.job) D.job = null; D.offer = null; for (const id in D.part) if (chance('wipe', id) < 0.5) D.gone[id] = 1; D.store(); }
  onMap() { const L = []; if (D.on && !D.quit) { const p = this.near(this.where, 12); if (p) L.push({ k: 'people', name: 'Ringo', x: p[0], z: p[1], icon: 'person', label: `Today: ${this.where}` }); } return L; }   // the place of an order is a riddle and does not stand on the map
  // ── People ──
  async ask(c) {
    const a = await c.ask(D.no ? '“It is me again. Last time I ask. I do not like asking.”' : '“You carry things, I have heard. I have small things. Very light. From here to there. Nobody asks what it is, that is the good thing about it.”', ['What is it?', 'No', 'I am in']); if (a === 1) { D.no++; D.last = day(); D.store(); return void await c.ask('“Respect. Most people say no and mean yes.”', ['I mean no']); } if (a === 0) { const b = await c.ask('“Weed, and Glimmer. Glimmer is for people who want to dance until the birds sing. Grown-ups only. Never near a school. Whoever breaks that is out, and I mean that.”', ['And if they catch me?', 'No']); if (b) { D.no++; D.last = day(); D.store(); return void await c.ask('“Then we have never talked. Nice evening, though.”', ['Nice evening']); } const d = await c.ask('“Then they catch YOU,” says Ringo. “I only told you a story about a bird.”', ['I am in', 'No']); if (d) { D.no++; D.last = day(); D.store(); return; } }
    D.on = 1; D.next = Math.round(clock.played + 60); D.store(); memory.deed('trade', -4, { seen: false }); await c.ask('“Ringo. You will get a message in Taube, from me nothing more. You come to me, you pay, you carry, you get. And if somebody writes too nicely: think about it.”', ['Too nicely?']); await c.ask('“Normal people have no commas,” says Ringo.', ['I see']);
  }
  async ringo(c) {
    const S = STEPS[this.step]; if (D.stock) { const b = await c.ask(SUPPLY.says[clock.livedDay % 4], ['See you', 'I want out']); if (b) await this.leave(c); return; } const a = await c.ask(SUPPLY.says[clock.livedDay % 4], [`For one round (${euro(S[1])})`, 'What about more?', 'I want out', 'Later']); if (a === 1) return void await c.ask(this.step < 2 ? `“More comes with time. You have done ${D.n}. At ${STEPS[this.step + 1][0]} we talk again.”` : '“More than this? Then you need an accountant. I know one. He is inside.”', ['Okay']); if (a === 2) return this.leave(c); if (a) return; if (!c.pay(S[1], 'Something from Ringo')) return void await c.ask('“That is not enough. I am not a bank. I am not even here.”', ['Later']); D.stock = 1; D.store(); await c.ask(D.job ? '“Do you know where to?” He does not want to know. “Then go.”' : '“Now it only needs somebody who writes.”', ['On my way']);
  }
  async leave(c) { const a = await c.ask('He takes one ear out of the headphones. For the first time. “For good?”', ['For good', 'No. Forget it']); if (a) return; D.quit = day(); D.job = null; D.store(); await c.ask('“Then I never knew you. That is the nicest thing that I can say to anybody.” He puts the ear back in. “Look after yourself.”', ['You too']); c.rep(1); }
  /** Somebody waits at the place of the order: they stand there from the moment you come close. */
  customer(E, x, z) {
    const j = D.job, o = E?.live.get('x:customer'); if (!j || !D.stock) { if (o && !o.talking) E.drop('x:customer'); return; } if (o) return; const [px, pz] = this.place(), S = this.o.city.stream; if (Math.hypot(px - x, pz - z) > 110 || !S.loaded(px, pz, 12)) return; const q = S.freeNear(px + 6, pz + 6); E.add('x:customer', { label: 'Somebody is waiting here', own: true, reach: 3, cast: [{ k: j.kind, seed: j.seed, name: j.name, phone: true }], talk: c => this.meet(c) }, { x: q[0], z: q[1], yaw: Math.atan2(x - q[0], z - q[1]) }, { fixed: true, own: true });
  }
  async meet(c) {
    const j = D.job; if (!j) return; const law = this.o.law(), [x, z] = this.o.at(), seen = law.witness(x, z); for (;;) {
      const a = await c.ask(j.cop ? 'He stands very straight. “Good evening. Are you the person from the application? I mean, from the app?”' : `${j.reg ? `${j.name}. You know each other.` : '“Hey. Are you …?”'}`, ['Hand it over', 'Look round first', 'Walk on']); if (a === 2) { await c.ask(j.cop ? 'You ask for the way to the station. He explains it to you very exactly, with compass points.' : '“Oh,” says the person, and writes a message to somebody who is not coming.', ['Walk on']); D.job = null; D.store(); return; }
      if (a === 1) { await c.think(j.cop ? 'Clean shoes. A cable behind the ear. Across the road two people are reading the same newspaper.' : seen ? 'Somebody over there is looking this way. A little too long.' : 'Nobody. A pigeon, but it has seen worse.', ['I see']); continue; } break;
    }
    D.job = null; D.stock = 0; D.n++; limit.use('deal'); const key = `${j.p}:${Math.floor(clock.minute / 240)}`; D.corner[key] = (D.corner[key] || 0) + 1; D.store(); if (j.cop) { await c.ask('“That was all I needed,” he says, almost sorry, and shows you a card. It has a very good photo on it.', ['Oh']); law.report('deal', x, z, { by: { cop: true } }); if (law.case) law.raise(law.case, Math.min(4, STEPS[this.step][3])); return; }
    let r = null; if (j.reg) { const n = D.part[j.reg] || 0, f = REGULARS[j.reg].parts[n]; if (f) { r = await f(c, D); D.part[j.reg] = n + 1; if (r === 'end' || r === 'free') D.gone[j.reg] = 1; } else await c.ask('“As always,” says one of you. You no longer know which.', ['As always']); } else await c.ask(STRANGERS.find(q => q[0] === j.name)?.[3] || '“Thanks.”', ['Bye']);
    if (r !== 'free') c.earn(j.pay, `From ${j.name}`, { kind: 'black' }); D.store(); if (seen && chance('seen', String(j.k)) < 0.3 + Math.min(0.3, D.corner[key] * 0.1)) { law.report('deal', x, z, { by: seen }); if (law.case && this.step) law.raise(law.case, STEPS[this.step][3] - 1); } if (D.n === STEPS[1][0]) note('📱 They ask for you by name now. More customers, more money, more eyes'); if (D.n === STEPS[2][0]) note('📱 A channel of your own. From now on somebody else can run for you');
  }
  async falk(c) {
    if ((J.st || 0) >= 45 && J.count) { D.rival = 'respect'; D.store(); return void await c.ask('Falk looks at you, opens his mouth and shuts it again. “You are the one from Wing C,” he says. “I was just going. I have always liked the other corner better.”', ['Good evening']); }
    const a = await c.ask('“Falk. I have been standing here since before you could spell Kotti. And now I hear a name, and it is not mine.”', ['There is room for both of us', 'Then I will move', 'It is my corner', 'Say nothing']); if (a === 0) { const ok = bond('deniz') >= 3 || chance('falk', 'mood') < 0.5; D.rival = ok ? 'share' : 'angry'; await c.ask(ok ? '“You on even days, me on odd ones.” He thinks. “What is today?”' : '“Room,” says Falk. “In this city.” He laughs so long that people turn round.', ['…']); } else if (a === 1) { D.rival = 'moved'; await c.ask('“Just like that? I had prepared a whole speech,” says Falk. He looks almost disappointed.', ['Keep it for the next one']); } else if (a === 2) { D.rival = chance('falk', 'stare') < 0.45 ? 'respect' : 'angry'; await c.ask(D.rival === 'respect' ? 'You look at each other for a very long time. A bus comes, waits, and drives on. “Fine,” says Falk. “You do not blink. That is unhealthy.”' : 'You look at each other for a very long time. Then he takes a photo of you. “For my album,” says Falk.', ['…']); } else { D.calm = day() + 3; D.store(); return void await c.ask('“I am coming back,” says Falk, “and then I would like an answer.”', ['…']); } D.store(); if (D.rival === 'angry') { memory.report('deal', -4); note('📱 Somebody is describing your coat to people. No channel of your own as long as Falk is angry'); }
  }
  sleep() { for (const s of this.stands) s.drop(); this.o.life2()?.drop('x:customer'); }
  async poke(rnd, tell) { if (!D.on) { D.on = rnd(4) === 0 ? 1 : 0; return; } if (rnd(3) === 0) D.n += 6; if (!D.offer) this.order(); const m = this.o.game.metroEconomy.messages.find(q => q.act === 'deal' && !q.done); if (m) { tell(m.text, 'text'); m.ask.forEach(q => tell(q[0], 'answer')); m.done = 1; this.answered('deal', rnd(20) ? 0 : rnd(m.ask.length), m); } if (D.job) { D.stock = 1; const c = { ask: async (t, A) => { tell(t, 'text'); A.forEach(q => tell(q, 'answer')); return rnd(A.length); }, think: async (t, A) => { tell(t, 'text'); return rnd((A || [1]).length); }, rep() {}, note() {}, earn() {}, pay: () => true }; await this.meet(c); } if (rnd(40) === 0) this.wiped(); }
}
