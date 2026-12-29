// Berlin Life — life/Kiez: being known in a neighbourhood (roadmap 39). It lays itself over the shops, cafés and bars that are there (street/Interior.js, SpaetiRoom.js); it has no app and no list to finish.
//   behind the counter   somebody with a name (state/Kiez.js, data/kiez.js): first they see your face, then your usual stands ready, then you may put it on the slate, then you have a key
//   talk                 what one shop tells the next about you, a favour now and then, and in the street people say hello
//   coming and going     ten doors on real houses where shops open and shut (LOTS). If you are there often they stay
// The app Discover shows more of a neighbourhood the better you know it (phone/DiscoverPage.js). Not coming costs nothing: nobody forgets you, they only say that it has been a while.
import { Talker, euro, note } from './Talk.js';
import { Fronts } from './Fronts.js';
import { SHOP } from '../city/MapIcons.js';
import { Board } from '../street/Bubble.js';
import { chance } from '../state/Chance.js';
import { clock } from '../state/Clock.js';
import { kiez, hoodAt } from '../state/Kiez.js';
import { self } from '../state/Self.js';
import { town } from '../state/Town.js';
import { years } from '../state/Years.js';
import { CHAR, FAVOUR, FIRST, GOSSIP, LOTS, NEIGHBOUR, NOTICE, STEP } from '../data/kiez.js';

const S = () => globalThis.BerlinStreet, of = (L, ...k) => L[Math.floor(chance(...k) * L.length) % L.length], SLATE = 3000, name = id => S()?.nameOf?.(id)?.[0] || id, KEY = /^(bakery|cafe|restaurant|bar|books|clothes)$/;
/** The words for what you always have: 'filterkaffee' is nothing that one says. */
const SAY = { filterkaffee: 'Coffee, black', cappuccino: 'Cappuccino', kaffee: 'Coffee', kuchen: 'Coffee and cake', wasser: 'A water', bier: 'A beer', sekt: 'A glass of wine', longdrink: 'Something with ice', mate: 'A Mate', suppe: 'The soup', essen: 'What the kitchen recommends', doener: 'Döner, everything on it', ayran: 'An Ayran', franzbroetchen: 'Coffee and a Franzbrötchen' }, say = id => SAY[id] || name(id);
export class Kiez {
  constructor(o) { this.o = o; this.t = 0; this.room = null; this.fronts = new Fronts(o, LOTS.map(l => this.sign(l))); this.stands = []; }
  // ── Shops that come and go ──
  sign(l) { const q = kiez.lot(l.id), t = q.t, on = q.st === 'open', N = NOTICE[q.st], T = this; return { id: `lot-${l.id}-${q.i}-${q.st}`, lot: l, q, door: l.door, name: on ? t.n : N[0], sub: on ? t.sub : N[1].replace('{n}', t.n), col: on ? t.col : '#8a857a', sign: on ? t.sign : '#efe9da', ink: on ? t.ink : '#3a3630', map: { icon: SHOP[t.kind][1], open: () => on && T.open(t.kind), label: () => t.sub } }; }
  turn() { this.fronts.L.forEach((p, i) => { const n = this.sign(p.lot); if (n.id === p.id) { p.q = n.q; return; } const g = this.fronts.live.get(p.id); if (g) { g.removeFromParent(); this.fronts.live.delete(p.id); } n.x = p.x; n.z = p.z; this.fronts.L[i] = n; }); const w = kiez.news; if (w) { kiez.news = null; note(`🗞 ${w[1]}. ${NOTICE.saved}`); years.mark('saved'); } }
  open(kind) { return !!S()?.isOpen?.(kind); }
  // ── Behind the counter ──
  enter(room) {
    this.gone(); this.room = room; const d = this.o.door?.(), p = d?.p; this.p = null; if (!p || !room.keeper || !S()?.kind?.(p.kind)) return; this.p = { kind: p.kind, name: p.name, x: d.x, z: d.z }; const girl = String(room.keeper.kind || 'm_')[0] === 'f'; this.who = kiez.keeper(p.name, girl); this.t0 = 0; this.hi = false; this.dark = !this.open(p.kind);
    if (this.dark && room.people) { if (!room.asleep) { room.asleep = room.people; for (const w of room.asleep) w.drop(); room.people = []; } } else if (room.asleep) { room.people = room.asleep; room.asleep = null; } room.dark = this.dark; if (this.dark) note(STEP.shut);
    this.talker = new Talker({ parent: room.group, reach: 5, where: p.name, src: 'kiez' }); this.board = new Board(room.group);
    if (!room.kiezSpot) { const w = room.keeper; room.kiezSpot = 1; room.spots.push({ x: w.pos.x, z: w.pos.z, reach: 3, label: () => (this.room !== room || !this.p || this.dark ? '' : this.label()), fn: () => this.talk() }); }
  }
  get v() { return this.p ? kiez.find(this.p.name) : null; }
  label() { const v = this.v; return v?.[9] ? `The slate · ${euro(v[9])}` : v?.[10] ? `Talk to ${this.who.n}` : 'Say hello'; }
  gone() { this.talker?.drop(); this.board?.dispose(); this.talker = this.board = null; this.room = null; }
  holding() { return this.talker?.at() || null; }
  get talking() { return !!this.talker?.on; }
  fill(t) { const u = kiez.usual(this.v); return t.replace(/\{n\}/g, this.who.n).replace(/\{u\}/g, u ? say(u) : 'As always').replace(/\{s\}/g, this.p.name).replace(/\{me\}/g, self.name || 'new here'); }
  inside(dt, room, eye) {
    if (room !== this.room) this.enter(room); if (!this.p) return; this.talker.update(dt, eye); this.t0 += dt; const w = this.room.keeper;
    if (!this.hi && this.t0 > 1.1 && !this.dark) { this.hi = true; const v = this.v, st = kiez.step(v); if (st > 0) { const away = clock.dayNumber - v[2], t = away > 6 ? `“${STEP.gone}.”` : this.fill(of(CHAR[this.who.c].hi.slice(0, st > 1 && kiez.usual(v) ? 3 : 1), this.p.name, 'hi')); this.board.draw(t, v[10] ? this.who.n : '', 'say'); this.up = 4.2; } }
    if (this.up > 0) { this.up -= dt; if (this.up <= 0 || this.talker.on || this.o.life?.town?.seat?.talking) { this.up = 0; this.board.hide(); } else { const d = Math.hypot(w.pos.x - eye.x, w.pos.z - eye.z); this.board.put(eye, Math.atan2(w.pos.x - eye.x, w.pos.z - eye.z), Math.atan2(2.05 - eye.y, d), Math.min(0.62, 1.7 / Math.max(1.6, d)), Math.min(d, 3)); } }
  }
  /** What is talked about across the counter: one thing at a time, the most important first. */
  talk() {
    if (!this.p || this.talker.on || this.dark) return; const { p, who } = this, w = this.room.keeper; this.talker.play(async c => {
      const fresh = kiez.visit(p), v = this.v, st = kiez.step(v), ask = (t, a) => c.ask(this.fill(t), a.map(q => this.fill(q)), w, v[10] ? who.n : ''), key = 'k:' + p.name; if (fresh) self.train?.('talk', 1); w.talk = true;
      if (v[9]) { if (await ask(`“${euro(v[9])},” says {n}. “It is in the book. The book is patient.”`, [`Pay it · ${euro(v[9])}`, 'Next time']) === 0 && c.pay(v[9], 'The slate')) { v[9] = 0; kiez.store(); await ask(STEP.paid, ['Now we are even']); } return; }
      if (!v[10]) { if (v[0] < 2) return void await ask(of(FIRST, p.name, 'first'), ['Hello']); const i = await ask(STEP.meet[0], STEP.meet[1]); v[10] = 1; kiez.store(); c.rep(1); return void await ask(i ? '“That is also a name,” says {n}.' : '“Good,” says {n}. “Then I need not say ‘you there’ any more.”', ['See you']); }
      if (st > 2 && !v[11]) { v[11] = 1; kiez.store(); await ask(STEP.slate[0], STEP.slate[1]); return; }
      if (st > 3 && !v[12] && KEY.test(p.kind)) { v[12] = 1; kiez.store(); years.mark('keyed'); self.feel('mood', 5); return void await ask(STEP.key[0], STEP.key[1]); }
      const o = kiez.other(p.name), today = v[13] !== clock.livedDay; if (st > 1 && today && chance(key, 'favour') < 0.3) { v[13] = clock.livedDay; kiez.store(); const F = of(FAVOUR, key, 'which'); if (await ask(F[0], F[1])) return void await ask('“No matter,” says {n}. “I only thought, because you are here anyway.”', ['Another time']); clock.pass(F[3]); self.feel('mood', F[5]); c.rep(2); if (F[4]) c.earn(F[4], 'Minded the shop'); v[0]++; kiez.store(); return void await ask(F[2][0], ['You are welcome']); }
      let t; if (o && kiez.data.g !== clock.livedDay && chance(key, 'gossip') < 0.6) { kiez.data.g = clock.livedDay; const u = kiez.usual(o[1]), k = kiez.keeper(o[0], false); t = of(u ? GOSSIP : GOSSIP.slice(1), key, 'told').replace(/\{n\}/g, k.n).replace(/\{s\}/g, o[0]).replace(/\{u\}/g, u ? say(u) : ''); } else { const L = CHAR[who.c].talk; t = L[v[3] % L.length]; v[3]++; } kiez.store();
      const e = town.pick(p.x, p.z, { name: p.name }), i = await ask(t, ['Go on', ...(e ? ['What is on round here?'] : [])]); if (i === 1) { town.hear(e, who.n); this.o.life?.town?.hint(); await ask(town.fill(e.say, e), ['Good to know']); }
    }, w, () => { if (w) w.talk = false; });
  }
  // ── At a table (life/Seat.js asks through life/Town.js) ──
  usual(seat) { const v = kiez.find(seat.name); return kiez.step(v) > 1 ? kiez.usual(v) : ''; }
  usualText(seat, id) { const k = seat.inside && this.p ? this.who : kiez.keeper(seat.name, false); return STEP.usual.replace(/\{n\}/g, kiez.find(seat.name)?.[10] ? k.n : 'Somebody').replace(/\{u\}/g, say(id)); }
  /** Not enough money on you, and they know you: it goes on the slate. */
  slate(place, cents) { const v = kiez.find(place); if (!v?.[11] || v[9] + cents > SLATE) return false; v[9] += cents; kiez.store(); return true; }
  served(seat, id) { const at = seat.inside && this.p ? this.p : { kind: seat.kind, name: seat.name, x: seat.X, z: seat.Z }, a = kiez.step(kiez.find(at.name)); kiez.visit(at); kiez.took(at.name, id); if (a < 2 && kiez.step(kiez.find(at.name)) >= 2) years.mark('regular'); }
  /** Bought at the counter (Places.js). */
  bought(p, id) { if (!this.p || this.p.name !== p.name) return; kiez.visit(this.p); kiez.took(p.name, id); }
  hasKey(p) { return KEY.test(p.kind) && !!kiez.find(p.name)?.[12]; }
  /** What somebody in the street says who has seen you before (Passing.js). */
  neighbour(x, z, r) { const l = kiez.level(hoodAt(x, z)); return l > 1 && r() < 0.1 + l * 0.05 ? r.of(NEIGHBOUR) : null; }
  // ── The parts of Life ──
  update(dt, x, z) { if (this.room) this.gone(); this.fronts.update(dt, x, z); if (!this.o.drive()?.kind) this.foot = (this.foot || 0) + dt; if ((this.t -= dt) > 0) return; this.t = 1.5; if (this.foot) kiez.walk(this.foot, x, z); this.foot = 0; this.turn(); }
  away() { if (this.room) this.gone(); }
  fresh() { kiez.reload(); this.gone(); }
  at(x, z, hold) {
    if (hold || this.o.busy()) return null; const p = this.fronts.at(x, z); if (!p) return null; const { t, st, left } = p.q, D = `${left} day${left > 1 ? 's' : ''}`; if (st !== 'open') return { text: 'Read the notice', fn: () => note(NOTICE.said[st].replace('{d}', D).replace('{bye}', t.bye)) };
    const P = { kind: t.kind, name: t.n, lat: 0, lon: 0 }; if (this.open(t.kind) || this.hasKey(P)) return { text: `${this.open(t.kind) ? 'Go in' : 'Let yourself in'} · ${t.n}`, fn: () => this.o.goInside(P, this.fronts.door(p.id)) }; const h = S()?.kind(t.kind)?.hours?.[0] ?? 0; return { text: `${t.n} · opens ${String(h % 24).padStart(2, '0')}:00`, fn: () => note(`${t.n} is closed`) };
  }
  onMap() { return this.fronts.L.filter(p => p.q.st === 'open' && kiez.find(p.q.t.n)).map(p => ({ k: 'fun', name: p.q.t.n, x: p.x, z: p.z, icon: p.map.icon, label: p.q.t.sub, shut: !p.map.open() })); }
}
