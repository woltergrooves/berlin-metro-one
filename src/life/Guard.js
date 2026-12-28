// Berlin Life — life/Guard: defending yourself (roadmap 24b). Words, places and what is forbidden where: data/guard.js. Prices: GUARD in economy.js.
//   in your hand   fists, spray, bat, baton, blank gun come from the wheel (HandHeld.js, held.what); the yellow button does what the thing is for, as soon as somebody stands in front of you
//   people         push somebody and most of them only shout. Hit somebody and they run, or hit back: that follows from who they are (dice), not from luck. They fall, they get up, nobody bleeds
//   you            three blows in a row and you sit on the kerb. Stepping back at the right moment helps more than anything you can buy
//   law            whoever begins gets the police (CityPolice.report: fight, armed, shot). Whoever was attacked does not, as long as they stop when it is over
//   mug            now and then, late at night, two people want your money. Paying, talking, shouting, running and fighting all work, sometimes
//   check          two officers in the three ban zones and at some stations: they look into every bag. Walk another way, or have nothing with you
// Children, animals, police and everybody with a name are never a target. Save section `guard`.
import { ARMS, BANNED, CHECK, DOWN, MUG, OFFICE, SHOP, YELL, ZONES } from '../data/guard.js';
import { GUARD } from '../data/economy.js';
import { clock } from '../state/Clock.js';
import { later, opens } from '../state/Hours.js';
import { chance, dice, pick, moment } from '../state/Chance.js';
import { held } from '../state/Held.js';
import { memory } from '../state/Memory.js';
import { self } from '../state/Self.js';
import { years } from '../state/Years.js';
import { regie } from '../systems/Regie.js';
import { noise } from '../street/noise.js';
import { Fronts } from './Fronts.js';
import { Stand, euro, note } from './Talk.js';
import { registered, day as storyDay } from './story.js';
import { section } from './save.js';
import { send } from './mail.js';

export const G = section('guard', () => ({ spray: 0, rounds: 0, mug: 0, asked: 0, paid: 0, kws: 0, told: 0, met: 0, n: 0 }));
const hour = () => clock.minute / 60, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), child = w => (w.size || 1) < 0.85;
const WHEN = { arms: [[1, 12, 63, 20, 36]], licence: [[1, 12, 11, 18, 28]] };
const PLACES = [
  { id: 'arms', door: [-3562.31, -3392.61, -0.77], name: 'WAFFEN WUTTKE', sub: 'Jagd · Angeln · Selbstschutz · Schirme', col: '#3a3027', sign: '#2f3a2c', ink: '#e8dcb8', map: { icon: 'bag', open: () => opens(WHEN.arms).open, label: () => `Self-defence, fishing rods, umbrellas · ${opens(WHEN.arms).text}` } },
  { id: 'licence', door: [-1440.97, 3836.89, -1.147], name: 'Polizei Berlin', sub: 'Waffenbehörde', col: '#5a6470', sign: '#1f4f8f', ink: '#ffffff', map: { icon: 'columns', open: () => opens(WHEN.licence).open, label: () => `Licences for weapons · ${opens(WHEN.licence).text}` } },
];
let R = null, asked = false; const rooms = () => { if (!asked) { asked = true; import('./guardrooms.js').then(m => { R = m; }).catch(e => { console.warn('[Guard] rooms', e?.message || e); setTimeout(() => { asked = false; }, 6000); }); } return R; };

export class Guard {
  constructor(o) {
    this.o = o; this.fronts = new Fronts(o, PLACES); this.foes = new Map(); this.sore = 0; this.next = 0; this.t = 0; this.where = null;
    this.stands = [new Stand(o.life2, { id: 'check', name: 'Polizei', cast: [{ k: 'polizei_f', seed: 31, name: 'POM Sander', still: true }, { k: 'polizei_m', seed: 32, name: 'PM Wolter', at: [1.1, 0.2], still: true }], label: 'Let them look into your bag', call: CHECK.call, talk: c => this.search(c), left: () => this.dodge() }, () => this.post(), () => !!this.where, 90)];
  }
  get licensed() { return !!G.kws; }
  get E() { return this.o.life2(); }
  // ── Who stands in front of you ──
  *near(x, z, r) { const B = this.o.law()?.bodies; if (B?.near) yield* B.near(x, z, r); }
  /** Somebody you may lay a hand on: not a child, not the police, nobody with a name, nobody you are talking to. */
  fair(w) { if (child(w) || w.officer || w.aboard) return false; if (this.foes.has(w)) return true; for (const o of this.E?.live?.values?.() || []) if (o.cast.includes(w)) return o.key === 'x:mug'; return !w.sit && !w.pose; }
  front(x, z, reach) { const yaw = this.o.game.player.yaw; let b = null, bd = 9; for (const [w, px, pz] of this.near(x, z, reach)) { const dx = px - x, dz = pz - z, d = Math.hypot(dx, dz) || 0.01; if (d < bd && (-Math.sin(yaw) * dx - Math.cos(yaw) * dz) / d > 0.6 && !w.hurt && this.fair(w)) { bd = d; b = [w, dx / d, dz / d]; } } return b; }
  at(x, z, hold) {
    const id = held.id === 'guard' ? held.what : null, A = ARMS[id]; if (hold) {
      if (!A || this.o.drive()?.kind || this.E?.talk) return null; if (id === 'knall') return { text: A.does[0], hold: true, fn: () => this.fire(x, z) };
      const q = this.front(x, z, A.reach); if (!q) return null; const f = this.foes.get(q[0]), push = id === 'fists' && !(f?.first || f?.n); return { text: push ? A.does[0] : A.does.at(-1), hold: true, fn: () => this.strike(id, q, x, z) };
    }
    if (this.o.drive()?.kind) return null; const p = this.fronts.at(x, z); if (!p) return null; if (!opens(WHEN[p.id]).open) return { text: `${p.name} · ${later(WHEN[p.id])}`, fn: () => note(p.id === 'arms' ? 'The deer above the door looks at you. It has got time' : OFFICE.shut) };
    return { text: p.id === 'arms' ? '🦌 Go in · Waffen Wuttke' : '📄 Go in · licences', fn: () => this.enter(p.id) };
  }
  // ── What you do ──
  strike(id, [w, dx, dz], x, z) {
    const now = performance.now(), A = ARMS[id]; if (now < this.next) return; this.next = now + A.wait * 1000; held.strike = now; let f = this.foes.get(w); if (!f) this.foes.set(w, (f = { w, hp: 3, n: 0, mood: '', t: 0, wind: 0, rest: 0 })); const mine = !f.first || f.over;
    if (id === 'tierspray') { noise(0.5, 6200, 0.12, 0.5); if (++G.spray >= A.uses) { G.spray = 0; globalThis.BerlinStreet?.take(id); note('💨 The can is empty'); } G.store(); f.mood = 'cough'; f.t = 6; f.wind = 0; w.act = 'shrug'; w.target = null; this.shout(w, YELL.cough); if (mine) this.crime('fight', f, x, z); return; }
    if (id === 'fists' && !f.first && !f.n) { f.n = 1; noise(0.07, 320, 0.1, 1.5); if (!w.leap(dx * 2.8, dz * 2.8, 0.3)) return; const q = dice(`guard ${w.seed}`, 'mood')(); this.o.life2()?.rep?.(-1); f.mood = q < 0.2 ? 'angry' : q < 0.6 ? 'flee' : ''; f.t = 5; this.shout(w, q < 0.2 ? YELL.fight : YELL.run); if (q < 0.2) f.rest = 0.8; return; }
    f.n++; f.hp -= A.hits; noise(0.09, id === 'schlaeger' ? 240 : 380, 0.2, 1.2); self.feel('mood', -1); if (mine) this.crime(A.law, f, x, z); else if (f.hp <= 0) f.over = 1;   // whoever is on the ground has had enough: from here on it is you who is hitting
    if (f.hp <= 0) { w.knock(dx * 3.2, dz * 3.2); f.mood = 'flee'; f.t = 9; f.wind = 0; if (f.first) this.won(); return; } w.leap(dx * 2.2, dz * 2.2, 0.24); f.wind = 0; f.rest = 0.7; const q = dice(`guard ${w.seed}`, 'heart')(); f.mood = f.first ? (f.hp < 2 && q < 0.5 ? 'flee' : 'angry') : q < 0.35 ? 'angry' : 'flee'; f.t = 9; this.shout(w, f.mood === 'flee' ? (f.first ? YELL.enough : YELL.run) : YELL.fight); if (f.first && f.mood === 'flee') { f.over = 1; this.won(); }
  }
  /** A bang and some smoke. Nobody can know that it is only that. */
  fire(x, z) {
    const now = performance.now(); if (now < this.next) return; this.next = now + ARMS.knall.wait * 1000; if (!G.rounds) { noise(0.03, 2600, 0.12, 3); return void note('💥 Click. No rounds left. Herr Wuttke has some'); } G.rounds--; G.store(); held.strike = now; noise(0.3, 900, 0.9, 0.3); noise(0.05, 3200, 0.6, 0.5); let n = 0;
    for (const [w, px, pz] of this.near(x, z, 42)) { if (w.officer || w.aboard || n++ > 24) continue; const d = Math.hypot(px - x, pz - z) || 1; w.leap((px - x) / d * 3, (pz - z) / d * 3, 0.35); if (!this.foes.has(w)) this.foes.set(w, { w, hp: 3, n: 1, mood: 'flee', t: 7, wind: 0, rest: 0, quiet: 1 }); else Object.assign(this.foes.get(w), { mood: 'flee', t: 7, wind: 0 }); if (n === 2) this.shout(w, YELL.bang); }
    self.feel('mood', -4); years.mark('bang'); this.o.law()?.report?.('shot', x, z, { by: { cop: true } });
  }
  crime(kind, f, x, z) { if (f.told) return; f.told = 1; years.mark('fight'); self.train('legs', 1); this.o.law()?.report?.(kind, x, z, { by: f.w }); }
  won() { if ([...this.foes.values()].some(f => f.first && f.mood === 'angry')) return; note(`👟 ${MUG.won}`); years.mark('brave'); self.feel('mood', 4); regie.over('danger'); }
  shout(w, L) { const E = this.E; if (!E || E.talk) return; w.bubbleName ||= ''; E.shout?.(w, pick(L, String(w.seed))); }
  // ── Every frame ──
  update(dt, x, z) {
    this.fronts.update(dt, x, z); this.drawn(x, z); for (const f of [...this.foes.values()]) this.foe(f, dt, x, z); this.sore = Math.max(0, this.sore - dt / 8); for (const s of this.stands) s.update(dt, x, z); this.mug(dt, x, z);
    if ((this.t -= dt) > 0) return; this.t = 0.8; this.look(x, z); if (Math.min(...PLACES.map(p => Math.hypot(p.x - x, p.z - z))) < 90) rooms(); if (G.asked && !G.kws && !G.told && clock.livedDay >= G.asked + GUARD.days) { G.told = 1; G.store(); send('waffen', 'Your application has been looked at. Please come to Platz der Luftbrücke 6 during opening hours. Bring yourself.', { name: 'Waffenbehörde' }); }
  }
  /** Only holding it is already enough, when somebody sees it. */
  drawn(x, z) { const on = held.id === 'guard' && held.what === 'knall'; if (!on) { this.gun = 0; return; } if (this.gun === 2) return; if (!this.gun) { this.gun = 1; this.gunT = performance.now(); } if (performance.now() - this.gunT < 1400 || this.o.drive()?.kind) return; const w = this.o.law()?.witness?.(x, z); if (!w) return; this.gun = 2; this.shout(w, YELL.bang); this.o.law().report('shot', x, z, { by: w }); }
  foe(f, dt, x, z) {
    const w = f.w; if (!w.fig || f.t < -4) { this.foes.delete(w); return; } for (const p of this.o.city.life?.people || []) if (p.w === w) p.rest = 3; const dx = x - w.pos.x, dz = z - w.pos.z, d = Math.hypot(dx, dz) || 0.01; if (w.hurt || w.spring) return;
    if (f.mood === 'cough') { w.face = Math.atan2(-dx, -dz); if ((f.t -= dt) < 0) { w.act = null; f.mood = 'flee'; f.t = 6; } return; }
    if (f.mood === 'flee') { w.act = null; w.sit = false; w.pace = 4.3; if ((f.go = (f.go || 0) - dt) < 0) { f.go = 1.2; const q = this.o.city.stream.freeNear(w.pos.x - dx / d * 13, w.pos.z - dz / d * 13); w.to(q[0], q[1]); } if ((f.t -= dt) < 0 || d > 45) { w.pace = 1.3; this.foes.delete(w); } return; }
    if (f.mood !== 'angry') { if ((f.t -= dt) < 0) this.foes.delete(w); return; }
    if (d > 26) { this.foes.delete(w); w.pace = 1.3; if (f.first) { note(MUG.ran); this.won2(); } return; } if ((f.rest -= dt) > 0) { w.face = Math.atan2(dx, dz); return; }
    if (d > 1.35) { f.wind = 0; f.run = (f.run || 0) + dt; w.pace = f.run > 9 ? 2.6 : 3.7; w.to(x - dx / d * 0.95, z - dz / d * 0.95); if (f.run > 22) { f.mood = 'flee'; f.t = 3; } return; }
    w.target = null; w.face = Math.atan2(dx, dz); if (!f.wind) { f.wind = 0.62 + dice(`guard ${w.seed}`, 'fist')() * 0.4; this.shout(w, YELL.wind); w.act = 'wave'; return; } if ((f.wind -= dt) > 0) return; f.wind = 0; f.rest = 0.9; w.act = null; if (d < 1.7) this.blow(f); else noise(0.12, 900, 0.05, 0.6);
  }
  won2() { if (![...this.foes.values()].some(f => f.first)) regie.over('danger'); }
  /** That one landed. */
  blow(f) { held.jolt = performance.now(); noise(0.1, 210, 0.3, 1); self.feel('health', -3); this.sore++; if (this.sore > 2 + (self.skill('legs') > 2 ? 1 : 0)) this.down(f); else if (this.sore < 1.6) note('💫 That one landed. Step back when he lifts his arm'); }
  down(f) {
    const robbed = !!f.first, L = [...this.foes.values()]; this.sore = 0; held.id = held.what = null; for (const q of L) { q.mood = 'flee'; q.t = 6; } const [x, z] = this.o.at(); this.o.fade?.(true, ''); years.mark('down');
    setTimeout(() => { clock.pass(20); this.o.setPos(...this.o.city.stream.freeNear(x, z)); if (robbed) { const n = Math.min(2000, globalThis.BerlinStreet?.balance() || 0); if (n) globalThis.BerlinStreet.charge(n, 'What was in your pocket', { where: 'In the street', src: 'guard' }); } note(pick(DOWN)); regie.over('danger'); this.o.fade?.(false); }, 900);
  }
  // ── Two people who want something ──
  mug(dt, x, z) {
    const E = this.E, m = this.m; if (!E?.add) return; if (m) { const o = m.o, a = o.cast[0]; if (E.live.get('x:mug') !== o) { this.m = null; return; } if (o.talking || m.begun) { if (m.begun && !o.talking && !m.fight && (m.end = (m.end || 0) + dt) > 14) { E.drop('x:mug'); this.m = null; } return; } m.t += dt; const d = Math.hypot(a.pos.x - x, a.pos.z - z); if (d < 2.3 && !E.talk && !this.o.drive()?.kind) { m.begun = 1; E.begin(o); return; } if (d > 34 || m.t > 24 || this.o.drive()?.kind) { if (d < 60) E.shout(a, MUG.ran.replace(/ somebody calls after you\./, '')); m.begun = 1; for (const w of o.cast) { w.p.still = true; w.pace = 1.3; E.stroll?.(w); } regie.over('small'); return; } if ((m.go = (m.go || 0) - dt) < 0) { m.go = 0.4; o.cast.forEach((w, i) => { w.p.still = true; w.pace = d > 8 ? 2.3 : 1.7; w.to(x + (i ? 1.4 : 0.4), z + (i ? 0.8 : -0.3)); }); } return; }
    if ((this.mt = (this.mt || 6) - dt) > 0) return; this.mt = 5; const h = hour(); if (h > 5 && h < 22 || clock.livedDay < G.mug + 4 || storyDay() < 6 || this.o.busy() || this.o.law()?.case || (this.o.city.life.stationNear ?? 99) < 45 || chance(`mug:${memory.place}`, 'tonight', moment(360)) > 0.3 || [...this.near(x, z, 24)].length > 3 || !regie.may('scene')) return;
    const q = E.spot(['walk', 'wall'], x, z, 14, 30); if (!q) return; G.mug = clock.livedDay; G.n++; G.store(); regie.took('danger'); const s = 7000 + G.n * 7; this.m = { t: 0, o: E.add('x:mug', { title: 'In the street', label: 'Talk to them', call: MUG.call, cast: [{ k: 'm_club', seed: s, name: 'The one who talks' }, { k: 'm_hoodie', seed: s + 1, at: [0.9, 0.3], name: 'The calculator' }], talk: c => this.rob(c), left: () => this.fight(false) }, q, { fixed: true, own: true }) };
  }
  /** They no longer want to talk. */
  fight(both = true) { const o = this.m?.o; if (!o || this.m.fight) return; this.m.fight = 1; o.cast.forEach((w, i) => { w.p.still = true; this.foes.set(w, { w, hp: 3, n: 0, first: 1, mood: 'angry', t: 9, wind: 0, rest: 0.6 + i * (both ? 1.4 : 0.8) }); }); setTimeout(() => { this.E?.drop('x:mug'); this.m = null; }, 60000); note('✊ Hands up, or run. Step back when he lifts his arm'); }
  leave() { const o = this.m?.o; if (!o) return; for (const w of o.cast) { w.p.still = true; w.pace = 1.6; this.E.stroll?.(w); } regie.over('danger'); }
  async rob(c) {
    const cash = c.money(), n = Math.min(2000, cash), id = Object.keys(ARMS).find(k => k !== 'fists' && (k === held.what || c.has(k))), a = await c.ask(MUG.open[G.n % 3], [n ? `Take it (${euro(n)})` : 'My pockets are empty. Look', 'My brother is parking the car', 'Shout for help', id ? `Show them the ${ARMS[id].n.toLowerCase()}` : 'Raise your fists']);
    if (a === 0) { if (!n) { await c.ask(MUG.empty[0], [MUG.empty[1]]); c.earn(200, 'From two robbers'); return this.leave(); } c.pay(n, 'What they asked for'); await c.ask(MUG.paid, ['…']); self.feel('mood', -5); return this.leave(); }
    if (a === 1) { if (self.lie('mug', String(G.n), 0.4)) { await c.think(MUG.bluff, ['Stay calm']); years.mark('brave'); return this.leave(); } await c.ask('“Then he can pay as well,” says the one who talks.', ['Oh']); return this.fight(); }
    if (a === 2) { if (chance('mug:shout', String(G.n)) < 0.6) { await c.think(MUG.shout, ['Thank you!']); return this.leave(); } await c.ask(MUG.silent, ['Yes']); return this.fight(); }
    if (id && chance('mug:show', String(G.n)) < 0.75) { await c.think(MUG.show[id], ['Breathe out']); if (id === 'knall') { const [x, z] = this.o.at(), w = this.o.law()?.witness?.(x, z); if (w) this.o.law().report('shot', x, z, { by: w }); } years.mark('brave'); return this.leave(); } await c.ask(MUG.steady, ['Then not']); this.fight();
  }
  // ── The two with the time ──
  /** The nearest place where they stand now: a ban zone, or the stairs of a station. */
  look(x, z) {
    let b = null; for (const [n, a, q, r] of ZONES) { const d = Math.hypot(a - x, q - z); if (d < r && this.zone !== n) { this.zone = n; if (this.carried(true).length) note(`🚫 ${n} · no weapons here. You have ${this.carried(true).map(k => ARMS[k].n.toLowerCase()).join(' and ')} with you`); } else if (d > r + 40 && this.zone === n) this.zone = null; if (d < r + 60 && chance(`zone:${n}`, 'check', moment(480)) < 0.5) b = { key: n, n, x: a, z: q, zone: 1 }; }
    if (!b && hour() >= 14) { const e = this.o.city.stations?.nearest?.(x, z); if (e?.d < 80 && chance(`stop:${e.e.place?.n}`, 'check') < 0.09) b = { key: e.e.place.n, n: e.e.place.n, x: e.e.x, z: e.e.z }; } if (this.done?.key === b?.key && this.done?.t === moment(480)) b = null; if (b?.key !== this.where?.key) { if (this.where) this.E?.drop?.('x:check'); this.where = b; this.spot = null; }
  }
  post() { const q = this.where; if (!q) return null; if (this.spot) return this.spot; if (!this.o.city.stream.loaded(q.x, q.z, 30)) return [q.x, q.z, 0]; const a = chance(q.key, 'post') * 6.28, r = q.zone ? 14 : 5, [x, z] = this.o.city.stream.freeNear(q.x + Math.sin(a) * r, q.z + Math.cos(a) * r); return (this.spot = [x, z, a]); }
  /** What of your things may not be here. */
  carried(zone) { const has = k => (globalThis.BerlinStreet?.has(k) || 0) > 0; return Object.keys(BANNED).filter(k => has(k) && (zone && BANNED[k].zone || BANNED[k].always && !(BANNED[k].paper && G.kws))); }
  async search(c) {
    const q = this.where; if (q) { this.done = { key: q.key, t: moment(480) }; } const a = await c.ask(CHECK.ask[q?.zone ? 0 : 1], ['Go ahead', 'Do I have to?']); if (a) await c.ask('“Here: yes. Everywhere else in the city we would have to have a reason. I find that practical.”', ['Go ahead then']); this.looked = 1; const L = this.carried(true); let fine = 0;
    for (const k of L) { while (c.take(k)); if (held.what === k) held.id = held.what = null; await c.ask(k === 'schlaeger' ? CHECK.bat : k === 'knall' && G.kws ? CHECK.licence : CHECK.take[k], ['…']); if (k !== 'schlaeger') fine = GUARD.fine; }
    if (c.has('tierspray')) await c.ask(CHECK.spray, ['All right']); if (!L.length) { await c.ask(CHECK.clean[clock.livedDay % 2], ['Good evening']); this.looked = 0; return; }
    if (fine) { memory.book(['carry']); const now = Math.min(fine, Math.floor(c.money() / 1000) * 500); await c.ask(`“That makes ${euro(fine)}, and the thing stays with us.”`, [now ? `Pay ${euro(now)}` : 'I have not got that on me']); if (now) c.pay(now, 'the fine'); if (now < fine) this.o.law()?.letter?.(fine - now); regie.over('fine'); } this.looked = 0; c.rep(-1);
  }
  /** You walk off while they are looking. */
  dodge() { if (this.looked !== 1 || !this.carried(true).length) { this.looked = 0; return; } this.looked = 0; const [x, z] = this.o.at(); this.o.law()?.report?.('carry', x, z, { by: { cop: true } }); }
  /** The police have stopped you for something else: what you may not have stays with them. */
  async strip(c, kinds) { const L = this.carried(!!this.zone), all = kinds?.has('armed') || kinds?.has('shot') ? Object.keys(BANNED).filter(k => c.has(k)) : L; if (!all.length) return; for (const k of all) while (c.take(k)); held.id = held.what = null; if (kinds?.has('shot') && G.kws) { G.kws = 0; G.asked = 0; G.told = 0; G.store(); await c.ask('“And the little licence, please. You did not need it for long.”', ['Here']); } await c.ask(`“The ${all.map(k => ARMS[k].n.toLowerCase()).join(' and the ')} we take along. You will not get ${all.length > 1 ? 'them' : 'it'} back.”`, ['I thought so']); }
  // ── Behind the doors ──
  enter(id) { const M = rooms(); if (!M) return void note('The door sticks. Try again in a moment'); const p = PLACES.find(q => q.id === id); this.o.enter(() => (id === 'arms' ? new M.ArmsShop({ goods: SHOP.goods.map(q => [q[0], q[1], GUARD[q[0]]]), spots: r => this.shop(r) }) : new M.Licences({ spots: r => this.office(r) })), p.name, this.fronts.door(id)); }
  shop(r) { for (const [id, , says] of SHOP.goods) r.good(id, `${SHOP.goods.find(q => q[0] === id)[1]} · ${euro(GUARD[id])}`, () => r.play(c => this.sell(c, r.keeper, id, says), r.keeper)); r.say(r.keeper, 'Talk to Herr Wuttke', c => this.chat(c, r.keeper)); }
  async chat(c, w) { await c.ask(SHOP.hello[G.met ? 1 : 0], ['Good afternoon'], w); G.met = 1; G.store(); await c.ask(SHOP.none, ['I have two of those'], w); }
  async sell(c, w, id, says) {
    if (id === 'runden' && !c.has('knall')) return void await c.ask('“For what? You have nothing to put them in. Buy an umbrella.”', ['Later'], w); const a = await c.ask(says, [`Take it (${euro(GUARD[id])})`, 'Better not'], w); if (a) return void await c.ask('“Very sensible,” says Herr Wuttke, and he really means it.', ['Goodbye'], w);
    if (id === 'knall') { const b = await c.ask('“Your papers, please.” He holds them a long way from his eyes. “And where are you going to keep it?”', ['In a drawer at home', 'In my jacket'], w); if (b && !G.kws) return void await c.ask('“Then I would like to see the small licence. … No? Then the drawer, or nothing.” He puts it back into the glass case.', ['All right'], w); }
    if (id !== 'runden' && id !== 'tierspray' && c.has(id)) return void await c.ask('“You have one. How many hands have you got?”', ['Two'], w); if (!c.pay(GUARD[id], id === 'runden' ? 'Six blank rounds' : ARMS[id].n)) return; if (id === 'runden') { G.rounds += ARMS.knall.uses; G.store(); return void note(`💥 ${G.rounds} rounds`); } c.give(id); if (id === 'knall') { G.rounds += ARMS.knall.uses; G.store(); }
    await c.ask(id === 'schlaeger' ? '“And a ball?” He waits. “I thought so.” He makes a line on a list. The list is long.' : id === 'stock' ? '“Straight home,” he says. “In the paper, not in the hand.”' : '“I hope that you never need it,” says Herr Wuttke. “I say that to everybody. With most of them it works.”', ['Thank you'], w);
  }
  office(r) { r.say(r.clerk, 'Talk to Frau Dressler', c => this.apply(c, r.clerk)); r.spot(r.sign[0], 1.6, r.sign[1], 'Read the notice', () => r.play(async c => { await c.think('“Weapons are banned: at the Görlitzer Park, the Kottbusser Tor and the Leopoldplatz, and in all trains, buses, trams and their stations.” Somebody has added in pencil: “And at my mother-in-law’s.”', ['I see']); }), 2.4); }
  async apply(c, w) {
    const say = (t, A) => c.ask(t, A, w); await say(OFFICE.hello, ['Good morning']); if (G.kws) return void await say('“You have one already. It does not get any bigger if you have two.”', ['Right']); if (G.asked) { if (clock.livedDay < G.asked + GUARD.days) return void await say(OFFICE.wait, ['I will come back']); G.asked = 0; G.told = 0; const bad = memory.priors() > 0; if (bad) { c.earn(GUARD.back, 'Half the fee back'); G.store(); return void await say(OFFICE.no[0], [OFFICE.no[1]]); } G.kws = clock.livedDay; G.store(); years.mark('kws'); await say(OFFICE.yes[0], [OFFICE.yes[1]]); return void note('📄 You have the small licence. It is in your papers'); }
    if (await say(OFFICE.why, ['Yes', 'When you put it like that'])) return void await say('“That was the right answer,” says Frau Dressler and gives you a sweet.', ['Thank you']); if (!registered()) return void await say('“You do not live anywhere, it says here. First the registration, then the noise.”', ['Room 14. I know']); if (await say(OFFICE.need, [`Pay ${euro(GUARD.licence)}`, 'Not today'])) return; if (!c.pay(GUARD.licence, 'Small licence, fee')) return; G.asked = clock.livedDay; G.told = 0; G.store(); c.time(30); await say(OFFICE.wait, ['I will come back']);
  }
  onMap() { const L = this.fronts.onMap(); return G.met || G.asked ? L : L.filter(p => p.name !== 'Polizei Berlin'); }
  sleep() { for (const s of this.stands) s.drop(); this.E?.drop?.('x:mug'); this.m = null; this.foes.clear(); this.where = null; }
  async poke(rnd, tell) {
    const say = async (t, A = ['Go on']) => { tell(t, 'text'); A.forEach(q => tell(q, 'answer')); return rnd(A.length); }, bag = { stock: rnd(2), knall: rnd(2), schlaeger: rnd(2), tierspray: rnd(2) }, c = { ask: say, think: say, note: t => tell(t, 'note'), time() {}, rep() {}, has: id => bag[id] > 0, take: id => (bag[id] > 0 ? (bag[id]--, true) : false), give: id => { bag[id] = (bag[id] || 0) + 1; }, pay: () => rnd(4) > 0, earn() {}, money: () => rnd(4) * 3000 }, keep = JSON.stringify(G);
    G.n = rnd(40); G.kws = rnd(2); G.met = rnd(2); this.where = rnd(2) ? { key: 'Kottbusser Tor', n: 'Kottbusser Tor', zone: 1, x: 0, z: 0 } : null; await [() => this.rob(c), () => this.search(c), () => this.strip(c, new Set(['armed'])), () => this.apply(c, {}), () => this.sell(c, {}, SHOP.goods[rnd(5)][0], SHOP.goods[rnd(5)][2])][rnd(5)](); this.where = null; for (const k in G) delete G[k]; Object.assign(G, JSON.parse(keep));
  }
}
