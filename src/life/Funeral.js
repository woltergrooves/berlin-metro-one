// Berlin Life — life/Funeral: the funeral of R. Sommer, whom there never was, in an invented chapel in Neukölln (roadmap 24; story: VERHAAL-6, chapter 5). Two days' notice, one afternoon, from 12:00 to 18:00 on the clock. Nothing waits for you: whoever does not come was noted as absent.
//   Reinhold speaks by himself. If you say nothing he goes on after some seconds; if you walk away he looks up once and reads on, and it counts as having left
// Words: data/reinhold.js, CHAPEL · room: houserooms.js, Chapel · what stays: tales.f.funeral (spoke, silent, left, absent), tales.f.item, house.done.funeral
import { Stand, bond, note } from './Talk.js';
import { send } from './mail.js';
import { T, flag } from './Tales.js';
import { H, PEOPLE, rooms } from './House.js';
import { CHAPEL as C } from '../data/reinhold.js';
import { clock } from '../state/Clock.js';
import { self } from '../state/Self.js';
import { years } from '../state/Years.js';

const NEXT = 11, hour = () => clock.minute / 60, REIN = { key: 'rein:fun', name: 'Reinhold Sommer' };
export class Funeral {
  constructor(o) {
    this.o = o; this.t = 0; this.gate = new Stand(o.life2, { id: 'house:chapel', title: C.n, call: 'To the Sommer funeral?', label: 'Kapelle Vier · the funeral of R. Sommer', cast: [PEOPLE.keeper, { ...PEOPLE.tobi, at: [1.6, 0.4], face: -0.6 }], props: [['flowers', -1.1, 0.1]], talk: async c => { if (await c.ask(C.ask.trim(), C.a)) return c.stay?.(); const d = { x: c.o?.x ?? this.x, z: c.o?.z ?? this.z, yaw: c.o?.yaw ?? 0 }; setTimeout(() => this.enter(d), 80); } }, () => this.o.life?.first?.near?.('Leinestraße', 'U8', 9, 1), () => this.open());
  }
  fresh() { this.gate.drop(); this.room = null; }
  open() { return !!H.fun && H.fun === clock.dayNumber && H.done.funeral === undefined && hour() >= 12 && hour() < 18; }
  invite() { send('reinhold', C.msg, { ...REIN }); }
  over(how) { if (H.done.funeral !== undefined) return; H.done.funeral = clock.livedDay; H.store(); flag('funeral', how); years.mark('funeral'); }
  enter(door) {
    const M = rooms(); if (!M) return void note('The door sticks. In a moment'); const me = this, f = T.f, S = this.o.life.tales, was = [['rolf', 'm_suit', 9601], ['teresa', 'f_office', 9602], ['silke', 'f_staff', 9604], ['hajo', 'm_parka', 9607], ['tarek', 'm_club', 9608], ['frauke', 'f_long', 9609], ['kiste', 'm_old', 9610]].filter(q => T.n[q[0]]).map(([, k, seed]) => ({ k, seed }));
    this.o.enter(() => new M.Chapel({ crowd: 18 + was.length * 2, spots(r) {
      const p = (id, o) => r.person({ kind: PEOPLE[id].k, seed: PEOPLE[id].seed, name: PEOPLE[id].name, ...o }), W = (me.w = { rein: p('reinhold', { x: -1.7, z: -5.2, yaw: 0.25, watch: false }), brandt: p('brandt', r.seat(0)), ilse: p('ilse', r.seat(1)), paule: p('paule', r.seat(2)), nguyen: p('nguyen', r.seat(4)), lea: p('lea', r.seat(5)), deniz: p('deniz', r.seat(6)), cemal: f.cemal ? p('cemal', r.seat(7)) : null, volker: T.n.volker ? p('volker', r.seat(3)) : null, wuttke: p('wuttke', r.seat(12)), marlies: f.marlies ? p('marlies', r.seat(13)) : null, lara: p('lara', { x: 3.9, z: 6.2, yaw: 2.6 }), keeper: p('keeper', { x: 1.9, z: 7.2, yaw: 2.9 }), miro: S?.gone ? null : p('miro', r.seat(11)), annika: f.known ? p('annika', { x: 0.75, z: 7.8, yaw: PI }) : null }); was.slice(0, 4).forEach((q, i) => r.person({ ...r.seat(8 + i === 11 ? 14 : 8 + i), kind: q.k, seed: q.seed, name: '' }));
      r.stage = 'before'; r.spot(0, 1.1, -5.4, () => (r.stage === 'before' ? 'The coffin' : ''), () => r.play(c => me.put(c, r)), 2.6); r.spot(4.2, 1.1, -4, () => (r.stage === 'before' ? 'Egon, by the radiator' : r.stage === 'move' ? `🪴 ${C.move}` : ''), () => (r.stage === 'move' ? me.move(r) : r.play(c => c.think(C.plant, ['Shake a leaf']))), 2.4); r.say(W.nguyen, () => (r.stage === 'before' ? 'Frau Nguyen is sewing' : r.stage === 'coffee' ? 'Talk to Frau Nguyen' : ''), c => c.ask(r.stage === 'coffee' ? '“It was not the seam,” says Frau Nguyen once more. She has thought about it.' : C.seam, ['A good seam'], W.nguyen)); r.spot(-1.9, 0.8, -7.3, () => (r.stage === 'before' ? 'A wreath: R. SOMER' : ''), () => r.play(c => c.think(C.ribbon, ['No mistakes'])), 2.6);
      r.say(W.rein, () => (r.stage === 'before' ? 'Reinhold. He would begin now' : ''), c => me.speech(c, r)); for (const [k, w] of [['marlies', W.marlies], ['ilse', W.ilse], ['cemal', W.cemal], ['keeper', W.keeper], ['lara', W.lara]]) if (w) r.say(w, () => (r.stage === 'coffee' && !(k === 'marlies' && !f.marlies) ? `Listen to ${k === 'marlies' ? 'the two at the window' : k === 'keeper' ? 'the caretaker' : w.name}` : ''), c => me.coffee(c, k, w)); r.spot(-2.4, 1, 6.5, () => (r.stage === 'coffee' ? 'The cake, for twenty. There are thirty-one' : ''), () => r.play(c => me.coffee(c, 'cards', null)), 2.4);
      me.room = r; me.idle = 0; note('⛪ It begins when you sit down, or when Reinhold looks at his watch');
    } }), C.n, door);
  }
  async put(c, r) { const a = await c.think(C.put.ask, C.put.a); if (a === 2) return; await c.think(a ? C.put.look : C.put.in, ['Go on']); if (!a) flag('gavein'); if (r.stage === 'before') r.wait = Math.max(r.wait || 0, 25); }
  async speech(c, r) {
    if (r.stage !== 'before') return; r.stage = 'text'; r.auto = 0; const f = T.f, W = this.w, me = this, say = (t, A = ['…'], w = W.rein) => c.ask(t, A, w); await say(C.keeper, ['…'], W.keeper); r.lidOn();
    for (const [i, t] of C.text.entries()) {
      if (i === 6 && !f.egonnamed) await say('“I have just heard what that plant is called,” says Reinhold. “I need a moment.” It takes forty seconds. Nobody coughs.', ['…']);
      await say(t.replace('{author}', f.author ? C.author : '')); if (i === 6) { r.stage = 'move'; r.moved = 0; for (let k = 0; k < 14 && !r.moved; k++) await c.wait(1); if (!r.moved) r.moved = f.marlies ? 'marlies' : 'gerda'; r.window(); r.stage = 'text'; await c.think(C.moved[r.moved], ['…']); flag('egonmoved', r.moved); }
    }
    r.smoke = true; r.auto = null; const a = await say(C.add.ask, C.add.a); await say(C.add.r[a], ['…'], a === 2 ? W.nguyen : W.rein); this.over(a === 2 ? 'silent' : 'spoke'); if (a !== 2) bond('house:reinhold', 2);
    await tellLift(c, W); r.fallOpen(); await c.wait(1.6); await say(C.lift[1].split('|')[1], ['…'], W.brandt); const b = await c.think(C.pick.ask, C.pick.a); flag('item', ['medal', 'contract', 'coins', 'hand'][b]); await c.think(C.pick.r[b], ['Put it in your coat']); await say(C.out, ['Walk as if it was heavy'], W.keeper); r.box.visible = r.lid.visible = false; r.stage = 'coffee'; self.feel('mood', 8); bond('ilse', 1); bond('brandt', 1); c.time?.(60); if (W.marlies) { W.marlies.sit = false; W.marlies.to(-3.9, -3.2); W.rein.to(-3.2, -3.9); } note('☕ There is coffee until six'); void me;
  }
  move(r) { if (r.stage !== 'move' || r.moved) return; r.moved = 'me'; }
  async coffee(c, k, w) { const t = C.coffee[k]; await c.ask(t[0], t[1], w); if (k === 'lara' && !T.f.strip) await c.ask(...C.coffee.strip, w); flag('heard_' + k); }
  update(dt, x, z) {
    this.x = x; this.z = z; this.gate.update(dt, x, z); if ((this.t -= dt) > 0) return; this.t = 1; if (!H.fun || H.done.funeral !== undefined) return; const n = clock.dayNumber;
    if (this.room && !this.o.inside()) { const s = this.room.stage; this.room = null; if (s === 'text' || s === 'move') { this.over('left'); send('reinhold', C.left, { key: 'rein:left', name: REIN.name }); return; } }
    if (n === H.fun && hour() >= 8 && !H.told) { H.told = 1; H.store(); send('reinhold', C.today, { key: 'rein:today', name: REIN.name }); } if (n > H.fun || n === H.fun && hour() >= 18.5) { this.over('absent'); send('reinhold', C.absent, { key: 'rein:absent', name: REIN.name }); }
  }
  inside(dt) {
    const r = this.room; if (!r || this.o.room?.() !== r) return; const T2 = r.talker; if (r.stage === 'before' && !T2.on) { this.idle += dt; if (this.idle > 70 + (r.wait || 0)) { this.idle = 0; r.play(c => this.speech(c, r), this.w.rein); } }
    if (r.auto !== null && r.auto !== undefined && (r.stage === 'text' || r.stage === 'move')) { if (T2.bubble?.on) { r.auto += dt; if (r.auto > NEXT) { r.auto = 0; T2.choose(0); } } else r.auto = 0; }   // he goes on, whatever you do
  }
  letter() { return false; }
  onMap() { if (!H.fun || H.done.funeral !== undefined || clock.dayNumber > H.fun) return []; const p = this.o.life?.first?.near?.('Leinestraße', 'U8', 9, 1); return p ? [{ k: 'people', name: C.n, x: p[0], z: p[1], icon: 'flag', label: clock.dayNumber === H.fun ? C.map : 'The funeral of R. Sommer, in the next days', shut: !this.open() }] : []; }
}
const PI = Math.PI, tellLift = (c, W) => c.ask(C.lift[0], [C.lift[1].split('|')[0]], W.brandt);
