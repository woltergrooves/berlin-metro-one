// Berlin Life — life/Habits: everything around being drunk, high and hooked (25 Dec 2026). What it does to you: state/High.js. Words: data/drugs.js. Rules: docs/HIGH.md
//   Lotsenstelle     Skalitzer Straße: somebody who listens, help with stopping, and a machine that says what is really in it. Costs nothing
//   Grüner Daumen    Wildenbruchstraße: a growers' club with statutes. The only legal way to weed that you have not grown yourself
//   police           a patrol sees how you drive: the tube, a bill, the car stays there. What you have in your pocket goes along; weed for yourself does not
//   falling over     three hours are gone, and somebody has rung 112. Nobody dies here
import { AFTER, BAG, CHECK, DOORS, DRUGS, DRINK, FELL, FRIENDS, HABIT, STAGES, WORDS, bagId, say } from '../data/drugs.js';
import { HIGH } from '../data/economy.js';
import { HOURS } from '../data/jobs.js';
import { TALK } from '../data/lotse.js';
import { chance } from '../state/Chance.js';
import { clock } from '../state/Clock.js';
import { high } from '../state/High.js';
import { later, opens } from '../state/Hours.js';
import { limit } from '../state/Limit.js';
import { memory } from '../state/Memory.js';
import { week } from '../state/Week.js';
import { years } from '../state/Years.js';
import { regie } from '../systems/Regie.js';
import { Fronts } from './Fronts.js';
import { euro, note } from './Talk.js';
import { send } from './mail.js';
import { registered } from './story.js';

const open = id => opens(HOURS[id]).open, PLACES = Object.values(DOORS).map(d => ({ ...d, map: { icon: d.icon, open: () => open(d.id), label: () => `${d.id === 'lotse' ? 'Help with drink and drugs, drug checking' : 'Growers’ club, members only'} · ${opens(HOURS[d.id]).text}` } }));
const nameOf = k => (k === 'alcohol' ? DRINK.n : DRUGS[k].n), turnOf = (key, n) => Math.floor(chance('habits:' + key, 'mix') * n) % n, B = () => globalThis.BerlinStreet;
let R = null, asked = false, heard = false, live = null; const rooms = () => { if (!asked) { asked = true; import('./highrooms.js').then(m => { R = m; }).catch(e => { console.warn('[Habits] rooms', e?.message || e); setTimeout(() => { asked = false; }, 6000); }); } return R; };

export class Habits {
  constructor(o) { this.o = o; this.t = 0; this.fronts = new Fronts(o, PLACES); live = this; this.fresh(); if (heard) return; heard = true; high.on((what, x) => live?.heard(what, x)); document.addEventListener('berlin-unfit', e => live?.unwell(e.detail)); }
  fresh() { high.reload(); void high.data; high.body(); }
  /** What you read when something changes. */
  heard(what, x) {
    if (what === 'stage') { note(`🍺 ${STAGES[x][2]}`); if (x > 1) years.mark('drunk'); } if (what === 'hang') note(`🥴 ${WORDS.hang}`); if (what === 'near') note(WORDS.over[x]); if (what === 'over') note(`${DRUGS[x].icon} ${DRUGS[x].off}`);
    if (what === 'took') { years.mark('high'); note(x.what ? `${DRUGS[x.k].icon} ${x.lot === 'ok' ? DRUGS[x.what].on : x.lot === 'strong' ? WORDS.strong : WORDS.bad}` : `${DRUGS[x.k].icon} Nothing happens. That was very dear baking powder`); }
    if (what === 'habit') { note(`${x.k === 'alcohol' ? DRINK.icon : DRUGS[x.k].icon} ${nameOf(x.k)}: ${HABIT[x.step][1].charAt(0).toLowerCase()}${HABIT[x.step][1].slice(1)}`); if (x.step === 3) this.friend('stuck', x.k); }
    if (what === 'free') { note(`🌤️ ${nameOf(x)}: the longing has become quiet`); years.mark('free'); memory.small(2); this.friend('clean', x); } if (what === 'lost') note('🧭 You have not been to the Lotsenstelle for days. The door is still open'); if (what === 'fall') this.fall(x);
  }
  friend(k, x = '') { const [id, text] = FRIENDS[k]; send(id, text, { key: `high:${k}:${x}` }); }
  unwell({ off }) { memory.small(-2); setTimeout(() => note(`👀 They noticed (${off}). Less money, and somebody will talk about it`), 2600); }

  // ── Falling over ──
  fall(how) {
    const F = FELL[how], D = this.o.drive() || {}; if (D.kind && 'v' in D) D.v = 0; years.mark('fell'); this.friend('fell'); const T = [F[0], F[1], F[2], AFTER]; let el = document.querySelector('#blFell'), i = 0; if (el) return; el = document.createElement('div'); el.id = 'blFell'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-live', 'polite');
    el.innerHTML = '<style>#blFell{position:fixed;inset:0;z-index:16900;background:#050607;color:#e9e7df;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;padding:max(24px,env(safe-area-inset-top)) max(28px,env(safe-area-inset-right)) max(24px,env(safe-area-inset-bottom)) max(28px,env(safe-area-inset-left));animation:blFell 1.6s ease-in both}#blFell p{margin:0;max-width:34em;font:500 19px/1.5 Georgia,serif;text-align:center}#blFell button{min-height:48px;padding:0 26px;border:0;border-radius:5px;background:#f0c419;color:#17191c;font:700 16px var(--hudfont,"Helvetica Neue",Arial,sans-serif);cursor:pointer}@keyframes blFell{from{opacity:0}}@media (prefers-reduced-motion:reduce){#blFell{animation:none}}</style><p></p><button></button>'; document.body.append(el);
    for (const e of ['pointerdown', 'pointerup', 'touchstart', 'click']) el.addEventListener(e, q => q.stopPropagation()); const [p, b] = [el.querySelector('p'), el.querySelector('button')], show = () => { p.textContent = T[i]; b.textContent = i < 3 ? 'Go on' : 'Get up'; b.focus(); }; b.onclick = () => { if (++i === 2) clock.pass(180); if (i > 3) { el.remove(); note('🚑 Take it slowly until tomorrow'); return; } show(); }; show();
  }

  // ── In the street ──
  update(dt, x, z) {
    this.fronts.update(dt, x, z); if ((this.t -= dt) > 0) return; this.t = 0.6; if (this.fronts.L.some(p => Math.hypot(p.x - x, p.z - z) < 90)) rooms(); this.longing(); const D = this.o.drive() || {}, kind = D.kind === 'car' && !D.hired ? 'car' : D.kind === 'bike' ? 'bike' : '', now = performance.now(); if (!kind || Math.abs(D.speed || 0) < 3 || now < (this.calm || 0)) return;
    const why = high.unfit(kind); if (!why) return; const law = this.o.law(); if (!law || law.case) return; const c = this.o.city.life.cars.find(q => q.cop && !q.crash && !q.block && Math.hypot(q.x - x, q.z - z) < 34); if (!c || !regie.may('danger')) return; this.calm = now + 3e5; law.report('dui', x, z, { by: c, text: '🚓 They have seen how you drive' });
  }
  /** Now and then your body says what it wants. */
  longing() { const w = high.want(), now = performance.now(); if (!w || w.sev < 0.25 || now < (this.said || 0) || this.o.life2?.()?.talk) return; this.said = now + 24e4; const sick = w.body > 0.45; if (w.risk && limit.left('high:risk')) { limit.use('high:risk'); return note(`⚠️ ${WORDS.risk}`); } const L = sick ? WORDS.sick : WORDS.want; note(L[Math.floor(chance('longing', w.k, Math.floor(clock.played / 240)) * L.length)]); }
  why() { return high.unfit('work'); } unfit(kind) { return high.unfit(kind === 'scooter' ? 'bike' : kind); }
  /** The police, with the tube. */
  async tube(c) { const p = high.pm; await c.ask('“Guten Tag, Polizei Berlin. We have been behind you for a while. You drive as if the road were reading you a story.” She holds something out to you. “Blow in here, please. Until I say stop.”', ['Blow']); if (p >= 0.5) await c.ask(`${p.toFixed(1)} per mille. She shows it to you, so that you can see it for yourself. “${p >= 1.1 ? 'That is no longer a fine, that is a file.' : 'You could have killed somebody. That is not a figure of speech.'}”`, ['I know']); else await c.ask('Nothing. She looks at your eyes. “Then we take the other test,” she says, and it shows two lines at once.', ['I know']); }
  /** They look into your pockets. A little weed for yourself is nobody’s business. */
  async strip(c, kinds) {
    const L = Object.keys(DRUGS).filter(k => k !== 'weed' && c.has(bagId(k))), deal = kinds?.has('deal') && this.o.life.deal?.empty(); if (!L.length && !deal) return; if (!deal && !kinds?.has('dui') && !kinds?.has('deal') && chance('pockets', String(Math.floor(clock.played / 30))) < 0.5) return; for (const k of L) while (c.take(bagId(k)));
    if (L.length) { const cents = L.some(k => /coke|heroin|ghb|mmc/.test(k)) ? HIGH.fine.hard : HIGH.fine.soft; await c.ask(`“And this?” ${L.map(nameOf).join(', ')} lies on the bonnet of the car. It looks like very little. “That stays with us. The letter costs ${euro(cents)}.”`, ['All right']); this.o.law().letter(cents); } else await c.ask('“And what is in your other pocket we take along as well.”', ['All right']);
  }

  // ── Two doors ──
  onMap() { return this.fronts.onMap(); }
  at(x, z, hold) { if (hold || this.o.drive()?.kind) return null; const p = this.fronts.at(x, z); if (!p) return null; return open(p.id) ? { text: p.id === 'lotse' ? '🧭 Into the Lotsenstelle' : '🌿 To the growers’ club', fn: () => this.enter(p.id) } : { text: `${p.name} · ${later(HOURS[p.id])}`, fn: () => note(p.id === 'lotse' ? 'On the door: “Closed. If it cannot wait: 112. If you only cannot sleep: ring the bell of the telephone, somebody is always there.”' : 'On the door: “Closed. The plants are asleep. § 4 of the statutes.”') }; }
  enter(id) { const M = rooms(); if (!M) return void note('The door sticks. Try again in a moment'); const T = this, p = DOORS[id]; this.o.enter(() => (id === 'lotse' ? new M.Lotse({ spots: r => T.lotse(r) }) : new M.Daumen({ spots: r => T.daumen(r) })), p.name, this.fronts.door(id)); }

  lotse(r) {
    const T = this, frau = r.person({ x: -2.1, z: -2.3, yaw: 0.5, kind: 'f_sweater', seed: 7501, name: 'Frau Nowak' }), juna = r.person({ x: 2.9, z: -2.6, yaw: 0, kind: 'f_long', seed: 7502, name: 'Juna' }); r.person({ x: -3.9, z: 1.7, yaw: Math.PI / 2, kind: 'm_old', seed: 7503, sit: true, watch: false });
    r.say(frau, 'Talk to Frau Nowak', async c => {
      const L = high.known().filter(k => high.step(k) > 0).slice(0, 3), H = high.data.help; if (!H && !high.data.told.lotse) { high.data.told.lotse = 1; high.store(); await c.ask(TALK.first, ['Tea, please', 'Water']); }
      if (!L.length) return void await c.ask(high.known().length ? TALK.fine : TALK.none, ['Thank you']); const A = [...L.map(k => (H?.k === k ? `Go on with ${say(k)}` : `I want to stop: ${say(k)}`)), 'I only want to sit here'], a = await c.ask(H ? TALK.again[Math.min(TALK.again.length - 1, H.n)] : TALK.what, A); if (a >= L.length) return void await c.ask(TALK.sit, ['Thank you']); await T.stop(c, L[a]);
    });
    r.say(juna, 'Drug checking', async c => {
      const L = Object.keys(DRUGS).filter(k => c.has(bagId(k))); if (!L.length) return void await c.ask(TALK.empty, ['I see']); const P = L.slice(0, 3), a = await c.ask(TALK.check, [...P.map(nameOf), 'Better not']); if (a >= P.length) return; const k = P[a], lot = high.lot(k); high.data.lots[k] = high.week; high.store(); c.time(20); await c.wait(1.2); const bin = await c.ask(CHECK[lot], lot === 'ok' ? ['Thank you'] : ['Into the bin', 'Keep it']); if (lot !== 'ok' && !bin) { while (c.take(bagId(k))); await c.ask(TALK.bin, ['Goodbye']); c.rep(1); }
    });
  }
  /** One talk a day counts. */
  async stop(c, k) {
    const D = k === 'alcohol' ? DRINK : DRUGS[k], hard = D.risk && high.habit(k) >= 70, first = high.data.help?.k !== k, counts = high.seek(k), n = high.data.help.n; if (first) await c.ask(hard ? TALK.risk : k === 'heroin' ? TALK.heroin : TALK.start, ['All right']); if (!counts) return void await c.ask(TALK.today, ['Until tomorrow']); c.time(30); years.mark('lotse');
    await c.ask(TALK.talks[turnOf(`${k}:${n}`, TALK.talks.length)], ['…']); await c.ask(high.habit(k) < 40 ? TALK.better : high.data.hab[k].last >= clock.livedDay - 1 ? TALK.slip : TALK.going, ['Until tomorrow']); note(`🧭 ${nameOf(k)}: it hurts half as much and goes twice as fast, as long as you come back every few days`);
  }

  daumen(r) {
    const pohl = r.person({ x: 0.9, z: -1.7, yaw: 0, kind: 'm_shirt', seed: 7511, name: 'Herr Pohl' }); r.person({ x: -3.0, z: -3.1, yaw: 2.4, kind: 'f_old', seed: 7512, name: 'Frau Ziegler', watch: false });
    r.say(pohl, 'Talk to the treasurer', async c => {
      const q = high.data, member = q.card >= week.n; if (!registered()) return void await c.ask(TALK.club.paper, ['I see']); if (!member) { if (await c.ask(TALK.club.join, [`Join · ${euro(HIGH.card)} for four weeks`, 'What do the statutes say?', 'I am only looking at the plants']) !== 0) return void await c.ask(TALK.club.rules, ['Impressive']); if (!c.pay(HIGH.card, 'Grüner Daumen, four weeks')) return void await c.ask(TALK.club.poor, ['Later']); q.card = week.n + HIGH.weeks; high.store(); await c.ask(TALK.club.welcome, ['Thank you']); }
      if (q.got[0] !== week.n) q.got = [week.n, 0]; const left = HIGH.week - q.got[1]; if (left <= 0) return void await c.ask(TALK.club.enough, ['Until next week']); const a = await c.ask(TALK.club.hand.replace('%', String(left)), [`Take your share · ${euro(HIGH.club)}`, 'How are the plants?', 'Goodbye']); if (a === 1) return void await c.ask(TALK.club.plants[clock.livedDay % TALK.club.plants.length], ['Aha']); if (a) return; if (!c.pay(HIGH.club, 'Grüner Daumen, own harvest')) return; q.got[1]++; high.store(); c.give(bagId('weed')); note('🌿 Weed is in your bag, with a label, a batch number and a warning');
    });
  }
  /** Every talk with random answers (tools/life/check.mjs). */
  async poke(rnd, tell) {
    const keep = JSON.stringify(high.data), talk = async (t, A = ['Go on']) => { tell(t, 'text'); A.forEach(q => tell(q, 'answer')); return rnd(A.length); }, spots = [], r = { person: o => o, say: (w, l, f) => spots.push(f) }, c = { ask: talk, think: talk, wait: async () => {}, note: t => tell(t, 'note'), time() {}, rep: (n, w) => w && tell(w, 'note'), has: id => id in BAG && !rnd(4), take: () => false, give() {}, pay: () => !!rnd(5), earn() {} };
    const q = high.data; q.hab = {}; for (const k of [...Object.keys(DRUGS), 'alcohol']) if (rnd(3) === 0) q.hab[k] = { n: 3, h: rnd(100), last: clock.livedDay - rnd(4), at: high.now() - rnd(3000), run: 1 }; q.pm = rnd(20) / 10; q.at = high.now(); this.lotse(r); this.daumen(r); const law = this.o.law; this.o.law = () => ({ letter() {} }); try { await [spots[0], spots[1], spots[2], () => this.tube(c), () => this.strip(c, new Set(['dui']))][rnd(5)](c); } finally { this.o.law = law; for (const k in q) delete q[k]; Object.assign(q, JSON.parse(keep)); }
  }
}
