// Berlin Life — life/Seat: sitting down at a table with something to drink, and letting the city come to you (roadmap 38). At a free chair of a café, a bakery, a bar or a restaurant that is open: in front of the door and inside.
//   seatAt(o, x, z)     a free chair on the pavement next to you → { … } or null        new Seat(town, q)   you sit down; walking gets you up again, always
// What may happen while you sit: you hear the next table, somebody asks if the chair is free, somebody you know comes past, and whoever brings the glass knows what is on tonight. One thing after the other, with a pause in between; Regie.js decides whether a person may speak to you.
// Texts: data/evenings.js. Where an evening goes on: state/Town.js. The camera sits lower while `you.sit` is set (walk/Picture.js), the one button belongs to the table (walk/Button.js, walk/Frame.js).
import { THREE, Talker, euro, note } from './Talk.js';
import { Kit, goods } from '../street/RoomKit.js';
import { Board } from '../street/Bubble.js';
import { Walker } from '../people/Crowd.js';
import { you } from '../walk/Player.js';
import { regie } from '../systems/Regie.js';
import { chance, dice } from '../state/Chance.js';
import { clock } from '../state/Clock.js';
import { high } from '../state/High.js';
import { season } from '../state/Season.js';
import { self } from '../state/Self.js';
import { sleep } from '../state/Sleep.js';
import { years } from '../state/Years.js';
import { town } from '../state/Town.js';
import { MENU, WAITER, COMES, HEARD, TABLE, JOIN, FRIEND } from '../data/evenings.js';

const LOW = 0.5, SIPS = 4, S = () => globalThis.BerlinStreet, wet = () => season.rain > 0.15 || season.snowing > 0.4, FOOD = /^(kuchen|franzbroetchen|doener|suppe|essen)$/, CUP = /^(cappuccino|filterkaffee|kaffee|kuchen|franzbroetchen|mate)$/;
const MODEL = { filterkaffee: 'cappuccino', suppe: 'soup', essen: 'meal' }, KIND = { cafe: 'cafe', bakery: 'bakery', bar: 'bar', imbiss: 'imbiss', restaurant: 'restaurant' };
/** The free chair beside you, if the house behind it is open. Two chairs at every table of the pavement (CityStreetLife.js puts guests on some). */
export function seatAt(o, x, z) {
  const L = o.city.life, st = L.street2, D = S(); if (!D || wet()) return null; let b = null, bd = 1.05;
  for (const [t, l] of L.lists) { if (t.d > 12) continue; for (const q of l.cafe || []) { if (Math.hypot(q[0] - x, q[2] - z) > 1.9) continue; const p = (t.pois || []).find(k => Math.hypot(k.x - q[0], k.z - q[2]) < 3.4), kind = p && KIND[D.fromSign(p)]; if (!kind || !D.isOpen(D.fromSign(p))) continue; for (const s of [1, -1]) { const X = q[0] + Math.sin(q[3]) * 0.56 * s, Z = q[2] + Math.cos(q[3]) * 0.56 * s, d = Math.hypot(X - x, Z - z), key = `${q[0].toFixed(1)},${q[2].toFixed(1)},`; if (d > bd || st?.guests?.has(key + s)) continue; bd = d; b = { x: X, z: Z, y: 0.1, face: s > 0 ? q[3] + Math.PI : q[3], cx: q[0], cz: q[2], key: key + -s, p, kind, name: p.name, inside: false }; } } }
  return b;
}
export class Seat {
  /** q: { x, z, y (floor), face (where the table is), cx, cz (middle of the table), top?, key? or guest? (who sits opposite), kind, name, inside, room? } */
  constructor(T, q) {
    Object.assign(this, q); this.T = T; this.o = T.o; this.parent = q.inside ? q.room.group : this.o.city.root; this.g = new THREE.Group(); this.parent.add(this.g); this.kit = new Kit(this.g); this.talker = new Talker({ parent: this.parent, reach: q.inside ? 9 : 5, where: q.name, src: 'seat' }); this.board = new Board(this.parent); this.said = 0; this.t = 0; this.n = 0; this.left = 0; this.extra = []; this.next = 5; this.done = new Set(); this.R = dice(`${q.name} ${Math.round(q.x)}`, 'seat', Math.floor(clock.totalMinutes / 10));
    if (q.key) { const m = this.o.city.life.street2.guests; this.opp = m.get(q.key) || null; if (this.opp) m.delete(q.key); } else if (q.guest) { this.opp = q.guest; const L = q.room.people, i = L.indexOf(q.guest); if (i >= 0) L.splice(i, 1); }
    this.from = this.o.at(); const b = q.inside ? q.room.group.position : { x: 0, z: 0 }; this.X = b.x + q.x; this.Z = b.z + q.z; you.sit = { low: LOW, at: () => this.at(), up: f => this.up(f) }; this.o.setPos(this.X, this.Z); const p = this.o.game.player; p.yaw = q.face + Math.PI; p.pitch = -0.08; p.__speed = 0;
    this.T.sat(this); const m = T.mate; if (m) { this.bring({ ...m.who, friend: true, mate: true }); T.leave(false); }
  }
  get talking() { return this.talker.on; }
  // ── The one button ──
  at() { const a = this.talker.at(); if (a) return a; if (!this.what) return { text: this.asked ? 'Order something' : 'Get up', fn: () => (this.asked ? this.waiter() : this.up()), hold: true }; const f = FOOD.test(this.what); return this.left ? { text: `${f ? 'Another bite' : 'Take a sip'} · ${this.left} left`, fn: () => this.sip(), hold: true } : { text: 'Something else?', fn: () => this.waiter(), hold: true }; }
  sip() { if (this.t - (this.last ?? -9) < 0.8) return; this.last = this.t; this.left--; clock.pass(3); if (this.left === SIPS - 1 && !this.high) { this.high = 1; high.drink(this.what); } this.glass && (this.glass.rotation.z = 0.02 * this.left); this.next = Math.min(this.next, 9); if (this.left) return; if (CUP.test(this.what)) sleep.coffee(); self.feel('mood', 2); if (FOOD.test(this.what)) self.feel('health', 1); if (this.glass) this.glass.visible = false; }
  /** Somebody comes out to you, or it is said across the counter. */
  waiter() {
    if (this.talking) return; const L = MENU[this.kind], W = this.inside ? (this.room.dark ? null : this.room.keeper) : this.wait ||= this.come(), first = !this.asked, u = first && W && this.T.usual(this), U = u && L.find(q => q[0] === u); this.asked = true;
    this.talker.play(async c => {
      if (!this.inside) for (let i = 0; i < 20 && W.target; i++) await c.wait(0.25); const e = town.pick(...this.here, { name: this.name }), hot = !this.inside && season.temp < 9 && first, hi = !W ? '“You know where everything is,” says the note on the machine.' : (first ? this.R.of(WAITER[this.kind]) : '“The same again, or are we growing up?”');
      if (U && !(await c.ask(this.T.usualText(this, u), ['Thank you', 'Today something else'], W, 'Service')) && await this.T.pays(this, c, U)) { clock.pass(1); this.serve(u); return; }
      for (;;) {
        const i = await c.ask(hot ? `${hi} ${WAITER.cold}` : hi, [...L.map(q => `${q[1]} · ${euro(q[2])}`), ...(e && !this.told ? ['What is going on tonight?'] : [])], W, 'Service'); if (i >= L.length) { this.told = 1; town.hear(e, this.name); this.T.hint(); await c.ask(town.fill(e.say, e), ['Good to know'], W, 'Service'); continue; }
        const q = L[i]; if (!(await this.T.pays(this, c, q))) return void await c.ask('“Then a glass of tap water. It is from Berlin, it has minerals.”', ['Thank you'], W, 'Service'); clock.pass(4); await c.wait(1.2); this.serve(q[0]); await c.ask(COMES[q[0]] || 'Here it is.', ['Thank you'], W, 'Service'); return;
      }
    }, W, () => { if (!this.inside && this.wait) { const w = this.wait; this.wait = null; w.to(this.p.x + Math.sin(this.p.yaw) * 0.7, this.p.z + Math.cos(this.p.yaw) * 0.7); this.extra.push([w, 6]); } this.next = this.t + 7; });
  }
  come() { const p = this.p, w = new Walker(this.parent, { x: p.x + Math.sin(p.yaw) * 0.7, y: this.y, z: p.z + Math.cos(p.yaw) * 0.7, yaw: p.yaw, kind: ['f_sweater', 'm_shirt', 'f_club', 'm_club'][Math.floor(chance(this.name, 'waiter') * 4)], seed: 500 + Math.floor(chance(this.name, 'service') * 9000), speed: 1.5 }), a = this.face + Math.PI / 2, s = Math.hypot(this.cx + Math.sin(a) - p.x, this.cz + Math.cos(a) - p.z) < Math.hypot(this.cx - Math.sin(a) - p.x, this.cz - Math.cos(a) - p.z) ? 1 : -1; w.to(this.cx + Math.sin(a) * 0.8 * s, this.cz + Math.cos(a) * 0.8 * s); return w; }
  serve(id) { this.what = id; this.left = SIPS; this.high = 0; this.glass?.removeFromParent(); const g = this.glass = MODEL[id] === 'soup' || MODEL[id] === 'meal' ? this.plate(id) : goods(this.kit, MODEL[id] || id); g.position.set(this.cx - Math.sin(this.face) * 0.17, this.y + (this.top || 0.75), this.cz - Math.cos(this.face) * 0.17); this.g.add(g); if (this.n++ === 0) { years.mark('sat'); town.step(`${/^[aeiou]/.test(COFFEE[id]) ? 'an' : 'a'} ${COFFEE[id]} ${this.inside ? 'at' : 'in front of'} ${this.name}`); } this.T.served(this, id); }
  plate(id) { const k = this.kit, g = new THREE.Group(), w = k.c('#f4f1ea', 0.25); k.mesh(new THREE.CylinderGeometry(0.13, 0.08, 0.025, 24), w, 0, 0.012, 0, g); if (id === 'suppe') k.mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.006, 24), k.c('#d98a2e', 0.4), 0, 0.027, 0, g); else for (const [c, x, z, r] of [['#6b3a1e', -0.04, 0.02, 0.05], ['#e8d9a0', 0.05, 0.03, 0.042], ['#5da33a', 0.01, -0.05, 0.036]]) k.mesh(new THREE.SphereGeometry(r, 12, 8), k.c(c, 0.7), x, 0.032, z, g).scale.y = 0.6; return g; }
  get here() { const b = this.inside ? this.o.at() : [this.x, this.z]; return b; }
  // ── The other chair ──
  /** Whoever sat opposite gets up and goes, then somebody takes the chair: who { name, k, seed }. */
  bring(who) { this.free(); const f = this.face, a = f + Math.PI / 2, w = new Walker(this.parent, { x: this.cx + Math.sin(f) * 1.4 + Math.sin(a) * 1.6, y: this.y, z: this.cz + Math.cos(f) * 1.4 + Math.cos(a) * 1.6, yaw: f + Math.PI, kind: who.k, seed: who.seed, speed: 1.2 }); w.who = who; w.to(this.cx + Math.sin(f) * 0.56, this.cz + Math.cos(f) * 0.56); this.coming = w; return w; }
  free() { const w = this.opp; if (!w) return; this.opp = null; w.sit = w.talk = w.phone = false; const a = this.face + Math.PI / 2; w.to(this.cx + Math.sin(this.face) * 1.2 - Math.sin(a) * 4, this.cz + Math.cos(this.face) * 1.2 - Math.cos(a) * 4); this.extra.push([w, 5]); }
  seated() { const w = this.coming; this.coming = null; this.opp = w; w.sit = true; w.seat = this.inside ? 0.47 : 0.45; w.face = this.face + Math.PI; if (w.who.mate) { this.with = w.who; return; } w.who.friend ? this.friend(w) : this.stranger(w); }
  stranger(w) {
    const q = w.who.q; this.talker.play(async c => {
      if (await c.ask(this.R.of(JOIN.near), ['Sit down', 'I would rather be alone'], w)) { this.free(); return; }
      await c.wait(1.5); const i = await c.ask(q[1], q[2], w); if (i === 0 && q[4] && !c.pay(q[4], 'A beer for a stranger')) { await c.ask('You turn out your pockets. He looks into them, and orders two.', ['Next time it is me'], w); } else await c.ask(q[3][i], ['Go on'], w); clock.pass(12); self.feel('mood', 2);
      const e = !this.told && town.pick(...this.here, { name: this.name + 'table' }); if (e) { this.told = 1; town.hear(e, this.name); this.T.hint(); await c.ask(town.fill(e.say, e), ['Maybe I will see you there'], w); }
    }, w, () => { regie.over('scene'); this.next = this.t + 26; });
  }
  friend(w) {
    const f = w.who; this.talker.play(async c => {
      await c.ask(this.R.of(JOIN.friend), ['Sit down!'], w, f.name); await c.ask('“And? How are you? Not the answer that one gives.”', JOIN.how, w, f.name); await c.ask(this.R.of(JOIN.after), ['Go on'], w, f.name); clock.pass(15); c.bond(f.id, 1); self.feel('mood', 3); await this.T.plan(c, w, f, this.here, true); this.with = f;
    }, w, () => { regie.over('scene'); this.next = this.t + 30; });
  }
  // ── What happens while you sit ──
  beat() {
    const may = regie.may('scene', { filler: true }), seen = this.T.S; this.next = this.t + 22 + this.R() * 16;
    if (may && !this.done.has('friend') && !this.with && seen.fr !== town.night && this.n) { const f = this.T.friend(); if (f && this.R() < 0.6) { this.done.add('friend'); seen.fr = town.night; town.store(); regie.took('scene', { group: 'street' }); this.bring({ ...f, friend: true }); this.next = 1e9; return; } }
    if (may && !this.done.has('table') && !this.with && this.n && this.done.size) { this.done.add('table'); seen.tb = ((seen.tb ?? -1) + 1) % TABLE.length; const q = TABLE[(seen.tb * 5 + 3) % TABLE.length]; town.store(); regie.took('scene', { group: 'street' }); this.bring({ k: q[0], seed: 6200 + seen.tb, q }); this.next = 1e9; return; }
    seen.hd = ((seen.hd ?? -1) + 1) % HEARD.length; town.store(); this.done.add('heard'); if (this.with && this.opp) return this.shout(this.R.of(FRIEND.way), this.with.name, 0); this.shout(`“${HEARD[(seen.hd * 7) % HEARD.length]}”`, 'From the next table', this.R() < 0.5 ? -0.75 : 0.75);
  }
  shout(t, name, turn) { this.board.draw(t, name, 'say'); this.said = 5.5; this.turn = turn; }
  // ── Every frame ── eye in the coordinates of the parent
  update(dt, eye) {
    this.t += dt; const e = { x: eye.x, y: eye.y - LOW, z: eye.z }, [x, z] = this.o.at(), police = this.o.life2()?.talk?.o?.key === 'x:police'; if (Math.hypot(x - this.X, z - this.Z) > 1.5 || police || regie.busy('chase')) return this.up(true); if (!this.inside && wet() && !this.talking && this.t > 20) { note('It has started to rain. Everybody gets up at the same time'); return this.up(); }
    for (const w of [this.wait, this.opp, this.coming]) if (w) { w.talk = this.talking && this.talker.T?.who === w; w.update(dt, eye, 40); } for (const q of this.extra) { q[1] -= dt; q[0].update(dt, eye, 40); if (q[1] < 0) q[0].drop(); } this.extra = this.extra.filter(q => q[1] >= 0);
    if (this.coming && !this.coming.target) this.seated(); this.talker.update(dt, e);
    if (this.said > 0) { this.said -= dt; if (this.said <= 0 || this.talking) { this.said = 0; this.board.hide(); } else this.board.put(e, this.face + this.turn, 0.12, 0.5, 2); } else if (!this.talking && !this.coming && this.t > this.next) { if (!this.asked) this.waiter(); else this.beat(); }
  }
  up(gone = false) {
    if (this.over) return; if (!gone && this.t < 0.6) return; this.over = true; you.sit = null; const f = this.with, w = this.opp; this.talker.drop(); this.board.dispose(); for (const q of [this.wait, this.coming, this.opp, ...this.extra.map(v => v[0])]) q?.drop(); this.g.removeFromParent(); this.kit.dispose(); if (!gone) this.o.setPos(this.from[0], this.from[1]); this.T.stood(this, f, w, gone);
  }
}
const COFFEE = { cappuccino: 'cappuccino', filterkaffee: 'black coffee', kuchen: 'piece of cake', wasser: 'glass of water', kaffee: 'coffee', franzbroetchen: 'Franzbrötchen', bier: 'beer', sekt: 'glass of wine', longdrink: 'long drink', mate: 'Mate', ayran: 'glass of Ayran', doener: 'Döner', suppe: 'bowl of soup', essen: 'proper meal' };
