// Berlin Life — life/Town: the city takes you somewhere (roadmap 38). It connects what is there already: scenes, regulars, chats, terraces, bars, clubs, football. No list to finish, no arrow, nothing that you have to do.
//   the evening     28 places where people simply are when the hour and the weather are right (data/evenings.js, GATHER). Whoever you talk to there knows where it goes on, until the first U-Bahn
//   sitting down    life/Seat.js      hearing of it   friends, regulars, the waiter, the next table; it then stands in the app Today (state/Town.js remembers), and nobody reminds you
//   company         somebody you know runs into you, asks you along by message, and walks with you (Mate). Whoever does not come loses nothing
//   at home         cook with what is in your bag, and ring somebody when there is enough for two (kitchen)
import { THREE, Stand, bond, note } from './Talk.js';
import { Seat, seatAt } from './Seat.js';
import { send } from './mail.js';
import { you } from '../walk/Player.js';
import { regie } from '../systems/Regie.js';
import { Walker } from '../people/Crowd.js';
import { career } from '../state/Career.js';
import { chance } from '../state/Chance.js';
import { clock } from '../state/Clock.js';
import { high } from '../state/High.js';
import { self } from '../state/Self.js';
import { sleep } from '../state/Sleep.js';
import { years } from '../state/Years.js';
import { town } from '../state/Town.js';
import { GATHER, CIRCLE, FIRST, FRIEND, INVITE, REPLY } from '../data/evenings.js';

const SEAT = { floor: 0.2, crate: 0.32 }, CORE = { miro: { k: 'm_hoodie', seed: 61, name: 'Miro' }, lea: { k: 'f_sweater', seed: 412, name: 'Lea' }, deniz: { k: 'm_parka', seed: 733, name: 'Deniz' } }, S = () => globalThis.BerlinStreet, of = (L, ...k) => L[Math.floor(chance(...k) * L.length) % L.length], low = t => t[0].toLowerCase() + t.slice(1);
const cid = k => 'night:' + k, evening = () => { const h = town.hour; return h > 15 && h < 28; };
/** Which of the eight is there tonight. */
export const whoOf = (id, night = town.night) => { const g = GATHER.find(q => q.id === id); return g ? of(g.who, id, 'who', night) : null; };
/** Whoever walks with you: along the way you went, never through a wall. */
class Mate {
  constructor(T, who, target, x, z, more = []) { this.more = more.map((q, i) => { const w = new Walker(T.o.city.root, { x: x + 0.8 + i * 0.7, y: 0.1, z: z + 0.6, kind: q.k, seed: q.seed, speed: 1.5 }); w.bubbleName = q.name; return w; }); this.lines = who.way || FRIEND.way; Object.assign(this, { T, who, target, t: 0, next: 9, path: [], step: 0, i: Math.floor(chance(who.id, 'way') * FRIEND.way.length) }); this.w = new Walker(T.o.city.root, { x, y: 0.1, z, kind: who.k, seed: who.seed, speed: 1.5 }); this.w.bubbleName = who.name; }
  update(dt, x, z, eye) {
    this.t += dt; const w = this.w, d = Math.hypot(w.pos.x - x, w.pos.z - z), P = this.path, l = P.at(-1); if (d > 22) { const [a, b] = this.T.o.city.stream.freeNear(x + Math.sin(this.T.o.game.player.yaw) * 1.8, z + Math.cos(this.T.o.game.player.yaw) * 1.8); w.pos.set(a, 0.1, b); w.target = null; P.length = 0; }
    if (!this.there) { if (!l || Math.hypot(l[0] - x, l[1] - z) > 0.7) { P.push([x, z]); if (P.length > 60) P.shift(); } while (P.length && Math.hypot(P[0][0] - w.pos.x, P[0][1] - w.pos.z) < 0.5) P.shift(); if (d > 1.7 && P.length) { w.pace = Math.min(4.2, 1.2 + d * 0.45); w.to(...P[0]); } else { w.target = null; w.face = Math.atan2(x - w.pos.x, z - w.pos.z); } }
    w.update(dt, eye, 60); const E = this.T.o.life2(); if (E?.talk || E?.shoutT > 0) return;
    if (this.there) { if (this.t > this.there + 16 && !this.said) { this.said = 1; E?.shout(w, FRIEND.bye[0]); } if (this.said && d > 30 || this.t > this.there + 150) this.T.leave(); return; }
    if (this.target && Math.hypot(this.target.x - x, this.target.z - z) < 13) { this.there = this.t; w.target = null; bond(this.who.id, 1); town.step(`${this.who.name} beside you`); E?.shout(w, of(FRIEND.there, this.who.id, town.night)); return; }
    if (this.t > (this.target ? 900 : 300)) { E?.shout(w, FRIEND.bye[1]); bond(this.who.id, 1); this.T.leave(); return; }
    if (this.t > this.next && d < 7) { this.next = this.t + 34 + (this.i % 5) * 6; E?.shout(this.more.length ? [w, ...this.more][this.i % (this.more.length + 1)] : w, this.lines[this.i++ % this.lines.length]); }
  }
  /** The others of a group walk behind the first one. */
  rest(dt, x, z, eye) { const l = this.w; this.more.forEach((w, i) => { const a = l.yaw + Math.PI + (i ? -0.5 : 0.5), X = l.pos.x + Math.sin(a) * (1.3 + i * 0.3), Z = l.pos.z + Math.cos(a) * (1.3 + i * 0.3), d = Math.hypot(w.pos.x - X, w.pos.z - Z); if (d > 24) { w.pos.set(X, 0.1, Z); w.target = null; } else if (d > 0.9) { w.pace = Math.min(4.4, 1.2 + d * 0.5); w.to(X, Z); } w.update(dt, eye, 60); }); }
  /** You were in a train, a car or a house: there they are again. */
  back(x, z) { const y = this.T.o.game.player.yaw, [a, b] = this.T.o.city.stream.freeNear(x + Math.cos(y) * 1.2, z - Math.sin(y) * 1.2); this.w.pos.set(a, 0.1, b); this.w.target = null; this.path.length = 0; for (const w of this.more) { w.pos.set(a, 0.1, b); w.target = null; } }
  hide() { this.w.drop(); for (const w of this.more) w.drop(); }
}
export class Town {
  constructor(o) {
    this.o = o; this.t = 0; this.walked = 0; this.need = 260; this.mate = null; this.seat = null; this.stands = [...GATHER.map(g => this.stand(g)), new Stand(o.life2, { id: 'town-first', title: 'The first U-Bahn', high: 1.5, k: 'm_staff', seed: 6410, vanish: true, label: 'Wait with them', cast: [{ k: 'm_staff', seed: 6410, at: [0.6, 0.3], face: -0.6 }, { k: 'f_club', seed: 6411, at: [-0.6, 0.5], face: 0.5, phone: true }, { k: 'm_club', seed: 6412, at: [-1.3, 0], face: 1 }, { k: 'f_office', seed: 6413, at: [1.4, 0.7], face: -1, phone: true }], talk: c => this.first(c) }, () => this.gate, () => !!this.gate && this.early())];
  }
  get S() { return town.data; }
  // ── Gatherings ──
  stand(g) {
    const T = this, at = () => town.by(g.id), def = { id: 'town-' + g.id, title: g.n, high: 1.5, stayNear: 7, reach: 3.2, music: g.music, props: g.props, label: () => ((town.data.been[g.id] || 0) ? 'Back to the others' : 'Join them'), talk: c => T.join(c, g), tick: (o, dt) => T.flicker(o, dt),
      get cast() { const L = g.cast.map(([k, x, z, face, how], i) => ({ k, seed: 6500 + GATHER.indexOf(g) * 10 + i, at: [x, z], face, still: true, sit: how in SEAT, seat: SEAT[how], chat: how === 'talk', phone: how === 'phone', act: how === 'dance' ? 'dance' : undefined, pose: how === 'play' || how === 'violin' ? how : undefined, hold: how === 'play' ? 'guitar' : how === 'violin' ? 'violin' : undefined })), p = CIRCLE[whoOf(g.id)], f = T.face(town.told(g.id)?.[3]); L.unshift({ k: p.k, seed: p.seed, name: p.n, at: [-0.7, -0.2], face: 0.5 }); if (f && !T.mate) L.push({ k: f.k, seed: f.seed, name: f.name, at: [-1.6, 0.4], face: 0.9 }); return L; } };
    return new Stand(this.o.life2, def, () => { const e = at(); return e ? [e.x, e.z, chance(g.id, 'turn') * 6.28] : null; }, () => { const e = at(); return !!e && town.open(e); }, 90);
  }
  /** The fire burns, the picture on the sheet flickers. */
  flicker(o, dt) { const q = o.props, F = q?.fire?.userData.flames; this.fl = (this.fl || 0) + dt; if (F) F.forEach((m, i) => { const k = 0.8 + 0.28 * Math.sin(this.fl * (7 + i) + i * 2) + 0.12 * Math.sin(this.fl * 17 + i); m.scale.set(0.9 + 0.1 * k, k, 0.9 + 0.1 * k); m.rotation.y += dt * 2; }); const s = q?.leinwand?.userData.sheet; if (s) { s.material.color.setScalar(0.86 + 0.14 * Math.abs(Math.sin(this.fl * 9) * Math.sin(this.fl * 2.3))); s.rotation.x = 0.03 * Math.sin(this.fl * 1.3); } }
  async join(c, g) {
    const q = this.S, n = q.been[g.id] || 0, e = town.by(g.id), k = whoOf(g.id), p = CIRCLE[k], id = cid(k), me = c.E?.person?.(id) || { met: 0, k: {} }, inv = town.told(g.id), L = g.does.slice(); q.been[g.id] = n + 1; town.store(); if (n === 0) years.mark('outing'); town.step(g.s || low(g.n)); if (inv) inv[4] = 1; let t = n ? g.again : g.hi, met = false, on = true;
    for (;;) {
      const next = town.pick(...this.here, { soon: 4, not: [g.id], name: g.id }), A = L.map(d => [d.a, d]); if (!met) A.push([me.met ? `Talk to ${p.n}` : 'Say hello to the one beside you', 'who']); if (on) A.push(['Where to from here?', 'on']); A.push(['Walk on', 'end']);
      const x = A[await c.ask(t, A.map(a => a[0]), null)]?.[1]; if (!x || x === 'end') return;
      if (x === 'who') { met = true; t = await this.circle(c, k, p, me, id); continue; }
      if (x === 'on') { on = false; t = await this.onward(c, next, p, me.met ? { ...p, id, name: p.n } : null); if (!t) return; continue; }
      if (x.cost && !c.pay(x.cost, x.a.split(' · ')[0])) { t = 'You look for your purse. Everybody looks somewhere else, very kindly.'; L.splice(L.indexOf(x), 1); continue; }
      L.splice(L.indexOf(x), 1); c.time(x.m); for (const v of ['mood', 'health', 'smarts']) if (x[v]) self.feel(v, x[v]); if (x.rep) c.rep(x.rep); if (x.give) c.give(x.give); if (x.drink) high.drink(x.drink); if (x.give === 'obst') sleep.coffee(); t = x.t; if (this.mate) bond(this.mate.who.id, 1);
    }
  }
  /** One of the eight. You see them again somewhere else, and then they know you. */
  async circle(c, k, p, me, id) {
    if (!me.met) { me.met = 1; me.who = p.n; me.last = clock.dayNumber; me.k = {}; await c.ask(p.hi[0], p.hi[1], 0); bond(id, 1); }
    const i = me.k.t || 0, again = me.k.d === clock.livedDay; if (again) return `${p.n} has said it all for tonight and is quite happy with it.`; me.k.t = i + 1; me.k.d = clock.livedDay; me.last = clock.dayNumber; bond(id, 1); self.feel('mood', 2); await c.ask(p.talk[i % p.talk.length], ['Go on'], 0); if (i === 1) { years.mark('friend'); return `${p.n} puts a number into your telephone. “If something is on. Or if nothing is on.”`; } return of(['You stay beside each other for a bit and say nothing. It is a good nothing.', 'Somebody laughs at the back. You both look round and have missed it.', 'It has got later without anybody having done it.'], id, clock.livedDay);
  }
  /** Where it goes on. → what is left to say, or '' when you set off */
  async onward(c, e, p, f) {
    const q = !e || chance(`word ${p.n}`, 'party', town.night) < 0.5 ? town.clue(p.n) : null; if (q) { this.hint(); await c.ask(q, [e ? 'And somewhere with an address?' : 'I have heard nothing'], 0, p.n); if (!e) return '“And you have it from nobody,” they say.'; }
    if (!e) { if (town.hour > 25) return '“Now? Now only the first train goes on,” they say. “Stand at the stairs. That is also a party.”'; return '“Tonight? This is it,” they say. “This is the evening. Sit down.”'; }
    town.hear(e, p.n); this.hint(); const go = f && bond(f.id) >= 2 && !this.mate, i = await c.ask(town.fill(e.say, e), go ? ['Come along!', 'I will have a look', 'Maybe'] : ['I will have a look', 'Maybe'], 0, p.n); if (go && i === 0) { await c.ask(of(FRIEND.yes, f.id, clock.livedDay), ['Go'], 0); this.follow(f, e); return ''; } return of(['“Say hello from me,” says somebody whose name you do not know.', '“But finish your drink first,” they say. “It is not going to run away. It has been there for years.”'], e.id, clock.livedDay);
  }
  // ── The end of the night ──
  early() { const h = town.hour, wd = (clock.weekday + 6) % 7; return h > 27.4 && h < 29.2 && wd !== 4 && wd !== 5 && town.trail().n === town.night && town.trail().L.length > 1; }
  async first(c) { const m = Math.floor(clock.minute); await c.ask(of(FIRST.hi, 'first', town.night).replace('{time}', `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`), FIRST.a, 0); await c.ask(of(FIRST.done, 'done', town.night), ['Down we go'], 1); self.feel('mood', 5); town.step('the first U-Bahn'); years.mark('allnight'); }
  // ── People you know ──
  /** Figure and name of somebody who knows you: a regular, somebody from the start, or one of the eight. */
  face(id) { if (!id) return null; const k = String(id).startsWith('night:') && CIRCLE[id.slice(6)], q = k ? { k: k.k, seed: k.seed, name: k.n } : CORE[id] || (String(id).startsWith('job:') ? career.face(id) : String(id).startsWith('crew:') ? this.o.life?.night?.face(id) : String(id).startsWith('foot:') ? this.o.life?.football?.face(id) : String(id).startsWith('fan:') ? this.o.life?.trade?.face(id) : null) || this.o.life2()?.face?.(id); return q ? { id, ...q } : null; }
  /** Somebody who likes you and is not standing somewhere else near you now. */
  friend(key = 'who') { const E = this.o.life2(); if (!E?.friends) return null; const L = E.friends().filter(f => f.bond >= 2 && !(f.id === 'miro' && this.o.life?.tales?.gone) && !E.live.has('x:tale:' + f.id) && !E.live.has('p:' + f.id) && !E.live.has('x:' + f.id)).map(f => this.face(f.id)).filter(Boolean); return L.length ? of(L, key, town.night) : null; }
  /** They ask you along. w speaks. */
  async plan(c, w, f, at, table = false) {
    const e = evening() ? town.pick(...at, { soon: 4, name: f.id }) : null, P = town.fill(of(e ? FRIEND.ask : FRIEND.none, f.id, clock.livedDay), e || { what: '', where: '', from: 0, to: 0 }), i = await c.ask(P, e ? ['I am coming', 'Another time'] : ['Let us walk', 'Another time'], w, f.name); if (i) { await c.ask(of(FRIEND.no, f.id, clock.livedDay), ['See you soon'], w, f.name); return false; }
    if (e) { town.hear(e, f.name, f.id); this.hint(); } this.target = e; await c.ask(of(FRIEND.yes, f.id, clock.livedDay), [table ? 'Finish your drink first' : 'Go'], w, f.name); return true;
  }
  follow(f, e = null, x = null, z = null, more = []) { this.leave(false); const [a, b] = x === null ? this.here : [x, z], q = x === null ? this.o.city.stream.freeNear(a + 1.4, b) : [a, b]; const E = this.o.life2(); (E.out ||= new Set()).add(f.id); this.mate = new Mate(this, f, e, ...q, more); if (e) this.o.goTo?.(e.x, e.z, e.what); }
  leave(walk = true) { const m = this.mate; if (!m) return; this.mate = null; const E = this.o.life2(); if (walk && E?.stroll) { m.w.pace = 1.4; for (const w of [m.w, ...m.more]) { w.pace = 1.4; E.stroll(w); } this.goneMore = m.more; this.gone = [m.w, 14, m.who.id]; } else { m.hide(); E?.out?.delete(m.who.id); } }
  /** Out on foot somebody knows your walk. Once an evening, and only when nothing else is going on. */
  run(x, z) {
    const E = this.o.life2(), q = this.S; if (this.mate || this.seat || !E?.spot || q.fr === town.night || this.walked < this.need || !evening() && clock.minute < 690 || E.talk || this.o.busy() || E.live.has('x:town-friend')) return; this.walked = this.need - 60; if (!regie.may('scene', { filler: true })) return; const f = this.friend(); if (!f) return; const at = E.spot(['walk', 'wall'], x, z, 14, 42); if (!at) return;
    q.fr = town.night; town.store(); E.add('x:town-friend', { title: f.name, cast: [{ k: f.k, seed: f.seed, name: f.name }], call: FRIEND.meet, label: `Talk to ${f.name}`, talk: c => this.meet(c, f) }, at, { fixed: true, own: true });
  }
  async meet(c, f) { bond(f.id, 1); const w = c.o?.cast?.[0], yes = await this.plan({ ask: (t, a) => c.ask(t, a, 0) }, null, f, this.here); if (!yes) return void c.leave?.(); const p = w ? [w.pos.x, w.pos.z] : [null, null]; setTimeout(() => { this.o.life2()?.drop('x:town-friend'); this.follow(f, this.target, ...p); }, 60); }
  /** Somebody with a name of their own tells you what is on, before you talk about anything else (Encounters.begin). */
  async extra(id, c, me) { if (!me?.met || !evening() || this.S.tip === town.night || chance('tip:' + id, 'today') > 0.5) return false; const e = town.pick(...this.here, { name: id }); if (!e) return false; this.S.tip = town.night; town.hear(e, me.who || ''); this.hint(); await c.ask(town.fill(e.say, e), ['Good to know']); return false; }
  /** Once a day at most: a message for tonight. */
  invite() { const q = this.S; if (q.inv === clock.livedDay || clock.minute < 840 || clock.minute > 1290) return; q.inv = clock.livedDay; town.store(); if (chance('invite', 'today') > 0.62) return; const f = this.friend('mail'); if (!f) return; const e = town.pick(...this.here, { soon: 9, far: 9000, name: f.id + 'mail' }); if (e) regie.ask({ id: `town:${clock.livedDay}`, channel: 'mail', group: 'town', who: f.id, days: 0, data: { e: e.id, n: town.night } }); }
  /** Contacts.js: it is time for this message. */
  letter(r) {
    if (!String(r.id).startsWith('town:')) return false; const f = this.face(r.who); if (!f) return true; if (r.data.miss !== undefined) { send(f.id, REPLY.miss[r.data.miss % REPLY.miss.length], { name: f.name }); return true; }
    const e = town.by(r.data.e); if (!e || r.data.n !== town.night || town.wait(e) < 0 || !send(f.id, town.fill(of(INVITE, r.id), e), { name: f.name })) return true; const m = this.o.game.metroEconomy.messages[0]; m.q = 'x'; m.act = 'tonight'; m.ev = e.id; m.ask = REPLY.a.map((a, i) => [a, REPLY.r[i], 0]); return true;
  }
  answered(act, i, m) { if (act !== 'tonight' || i === 1) return; const e = town.by(m.ev), f = this.face(m.from); if (!e || !f) return; town.hear(e, f.name, i === 0 ? f.id : ''); if (i === 0) { this.S.date = [f.id, e.id, town.night]; town.store(); } }
  /** You said yes and did not come: they tell you about it, and that is all. */
  missed() { const d = this.S.date; if (!d || d[2] >= town.night) return; const been = this.S.heard.find(q => q[0] === d[1] && q[1] === d[2])?.[4]; this.S.date = null; town.store(); if (!been) regie.ask({ id: `town:miss${clock.livedDay}`, channel: 'mail', group: 'town', who: d[0], days: 1, data: { miss: clock.livedDay } }); }
  hint() { if (this.S.hint) return; this.S.hint = 1; town.store(); note('🗞 What you hear about tonight stands in the app Today'); }
  // ── Sitting down (life/Seat.js) ──
  sit(q) { if (this.seat || you.sit) return false; this.seat = new Seat(this, q); return true; }
  /** The free chair in a room (street/Interior.js): x, z of the chair, the middle of the table and whoever sits opposite. */
  sitInside(room, q) { return this.sit({ y: 0, face: Math.PI, kind: room.kind === 'mall' ? 'cafe' : room.kind, name: room.name, inside: true, room, ...q }); }
  sat() { this.S.sat = (this.S.sat || 0) + 1; town.store(); }
  /** The house that knows you: life/Kiez.js. */
  get kiez() { return this.o.life?.kiez; }
  served(seat, id) { this.kiez?.served(seat, id); }
  usual(seat) { return this.kiez?.usual(seat) || ''; }
  usualText(seat, id) { return this.kiez.usualText(seat, id); }
  async pays(seat, c, q) { if (c.money() < q[2] && this.kiez?.slate(seat.name, q[2])) { await c.ask('“Leave it,” you hear. “It goes on the slate. You will not run away.”', ['I will not'], null); return true; } return c.pay(q[2], q[1]); }
  stood(seat, f, w, gone) { this.seat = null; if (f) { const p = w && !gone && !seat.inside ? [w.pos.x, w.pos.z] : [null, null]; this.follow(f, this.target, ...p); if (you.inside) this.mate.w.drop(); } }
  // ── The parts of Life ──
  get talking() { return !!this.seat?.talking; }
  update(dt, x, z) {
    this.here = [x, z]; if (this.px !== undefined) { const m = Math.hypot(x - this.px, z - this.pz); if (m < 15) this.walked += m; } this.px = x; this.pz = z; const g = this.o.game, e = g.camera.getWorldPosition(this.eye ||= new THREE.Vector3()); e.sub(this.o.city.root.position); for (const s of this.stands) s.update(dt, x, z);
    if (this.seat) this.seat.update(dt, e); if (this.off && this.mate) this.mate.back(x, z); this.off = 0; if (this.mate) { this.target = this.mate.target; if (this.o.drive()?.kind) this.mate.hide(), this.off = 1; else { this.mate.update(dt, x, z, e); this.mate?.rest(dt, x, z, e); } } if (this.gone) { const q = this.gone; q[0].update(dt, e, 50); if ((q[1] -= dt) < 0) { q[0].drop(); for (const w of this.goneMore || []) w.drop(); this.o.life2()?.out?.delete(q[2]); this.gone = null; } else for (const w of this.goneMore || []) w.update(dt, e, 50); }
    if ((this.t -= dt) > 0) return; this.t = 1; const n = this.early() && this.o.city.stations.nearest?.(x, z); this.gate = n && n.d < 60 ? this.gate || [n.e.x + 2.6, n.e.z + 1.2, 0] : null; if (this.S.dayN !== clock.livedDay) { this.S.dayN = clock.livedDay; this.missed(); this.need = 200 + 260 * chance('friend', 'walk'); this.walked = 0; } for (const e of town.heard()) if (!e.g && town.open(e) && Math.hypot(e.x - x, e.z - z) < 38) town.step(e.what.replace(/^(A|The) /, t => t.toLowerCase())); this.invite(); this.run(x, z);
  }
  inside(dt, room, eye) { this.here ||= this.o.at(); if (this.mate && !this.off) { this.mate.hide(); this.off = 1; } if (this.seat) this.seat.update(dt, eye); }
  away() { if (this.seat) this.seat.up(true); if (this.mate && !this.off) { this.mate.hide(); this.off = 1; } }
  fresh() { this.seat?.up(true); this.leave(false); town.reload(); }
  at(x, z, hold) { if (this.seat) return this.seat.at(); if (hold || you.inside || this.o.busy()) return null; const q = seatAt(this.o, x, z); return q ? { text: 'Sit down', fn: () => this.sit(q) } : null; }
}
