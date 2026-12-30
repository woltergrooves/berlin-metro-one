// Berlin Life — ber/live: what you can do at the airport (roadmap 30). Nobody sends you: the hall, the terrace with everything that moves, trolleys that stand where they should not, a sign to hold at the arrivals.
// save: { said, on, work (calm.js), book: { type: 1 }, held: how many signs }. The gates are closed until roadmap 31, the flight: `gate()` is the place where it begins.
import { calm, chore, lore, Folk, PI, Snd } from '../quarter.js';
import { Hall } from './hall.js';
import { Station, came } from './station.js';
import { Parked, Traffic } from './field.js';
import { departures, time } from './board.js';
import { TYPES, AIRLINES } from '../bohnsdorf/fly.js';
import { to, T, TROLLEYS, PILLAR, walls } from './terminal.js';

const OUT = T.yaw, at = (X, Z) => { const [x, z] = to(X, Z); return { x, z, yaw: OUT }; };
/** Doors: the middle one of the hall, and the glass house over the trains (the same place as DOOR in walk/Airport.js). */
export const DOOR = at(0, 42.6), BELOW = { x: 6637.2, z: 17345.3, yaw: -1.22 };
export const ITEMS = [['ber-kaffee', 'Airport coffee', 490, '☕'], ['ber-flieger', 'Paper plane from Terminal 1', 0, '✈️']];
const VIEW = to(26, -112.6), TOP = 25.4;   // the terrace: on the roof of the pier, in front of the set-back floor

/** Everything inside, with the way from room to room. */
class Inside {
  constructor(o) { this.o = o; this.ctx = o.ctx; this.view = null; Inside.last = this; this.act = { from: 'door', info: () => this.info(), coffee: () => this.coffee(), sign: () => this.sign(), gate: () => this.gate(), board: () => this.board(), terrace: () => this.up(), trains: () => this.station('hall') }; }
  hall(from = 'door') { this.act.from = from; const make = () => new Hall(this.ctx, this.act); if (from === 'station') this.ctx.nextRoom(make, 'Terminal 1', DOOR); else this.ctx.enterRoom(make, 'Terminal 1', DOOR); }
  station(from) { came.from = from; const make = () => new Station(this.ctx, { hall: () => this.hall('station') }); if (from === 'hall') this.ctx.nextRoom(make, 'Flughafen BER', BELOW); else this.ctx.enterRoom(make, 'Flughafen BER', BELOW); }
  turn(key, L) { const s = (this.ctx.save.said ||= {}), n = (s[key] = ((s[key] ?? this.o.cityDay % L.length) + 1) % L.length); this.ctx.store(); return L[n]; }
  info() { this.o.time(3); this.o.title('Information', this.turn('info', ['“The toilets are behind the walnut.” She waits a moment. “Everything here is behind the walnut.”', '“We opened on the thirty-first of October 2020,” says the woman behind the counter. “Planned was June 2012. I have been here since the first of the openings.”', '“No, there is no shop that sells hours. People ask that every week.”', '“The terrace is up the escalator on the left. It is the only place in this house where nobody is late.”', '“Yes, it is named after Willy Brandt. No, he never flew from here. Yes, I would have liked to see him look for gate C8.”', '“Schönefeld is not gone. It is over there, behind the northern runway, and has a long rest.”'])); }
  coffee() { if (!this.ctx.pay(490, 'Airport coffee')) return; this.ctx.give('ber-kaffee'); this.o.time(5); this.o.title('Kaffee am Umsteigen', this.turn('cafe', ['Four euros ninety. “That includes the feeling of leaving,” says the man at the machine.', 'He writes a name on the cup. Not yours. “Somebody of that name is always just boarding.”', '“To go?” he asks everybody. He has been asking it for six years and has never once been wrong.']), 7500); }
  gate() { this.o.title('Security', this.turn('gate', ['“Boarding pass, please.” You have none. “Then it is a very short trip,” says the officer, and is not unfriendly about it. “Upstairs is a terrace. From there you can watch all of them leave.”', '“Without a boarding pass only as far as this line.” Everybody who works here calls it the border. On the other side they sell the same water for twice as much.', '“Not today,” says the officer. “But the way you are looking at that board, I would say: some time soon.”']), 9000); }
  board() { const C = this.o.C, L = departures(C.cityDay, C.minute, 3); this.o.title('Departures', L.length ? L.map(f => `${time(f.m)} ${f.town}, gate ${f.gate}${f.late ? ', late' : ''}`).join(' · ') : 'The last one has gone. From midnight to five the airport sleeps, that is the law.', 8000); }
  /** A driver has three signs and two hands. */
  sign() {
    const o = this.o; if (!o.daily('sign')) return void o.title('The driver with the signs', '“Thank you once more. Today I have only two names, that I can manage with two hands.”', 6500); const n = (this.ctx.save.held = (this.ctx.save.held || 0) + 1), q = [['HERR LINDQVIST', 'A man in a grey coat walks past it, reads it, walks on, comes back. “I have flown for thirty years,” he says, “and nobody has ever stood there with my name.” He asks whether he may keep the sign.'], ['OMA', 'Eleven old ladies come through the door one after the other, and every one of them looks. The twelfth lets go of her suitcase. From behind you two children come running that you had not even noticed.'], ['FAMILIE ÖZTÜRK (8)', 'There are fourteen of them. “The others wanted to come along,” says the grandfather. Somebody presses a box of baklava into your hand, because you are standing there anyway.'], ['WHOEVER NEEDS A LIFT', 'The driver has written that one himself, his guest has cancelled. After four minutes a girl with a cello stops in front of you. “Really?” she says. Really.']][(n - 1) % 4];
    o.time(18); o.rep(2, 'Held a sign at the arrivals'); this.ctx.earn(600, 'Holding a sign'); o.title(`“${q[0]}”`, `${q[1]} The driver gives you six euros. “You have the right face for it.”`, 12000);
  }
  // ── The terrace ──
  async wide(on) { const c = this.ctx.game.camera, me = this.o.me; this.isWide = on; if (on) { me.__flyH = 60; c.far = 16000; c.updateProjectionMatrix(); try { const { CityFly } = await import('../../city/CityFly.js'); if (!this.isWide) return; this.fly ||= new CityFly(this.ctx.city); this.fly.start(0); this.fly.h = 40; this.fly.lift = 0; } catch (e) { console.error('[District] ber view', e); } } else { me.__flyH = 0; c.near = 0.14; c.far = 4200; c.updateProjectionMatrix(); this.fly?.stop(); } }
  up() {
    const o = this.o; this.ctx.leaveRoom(); o.later(() => { o.time(4); const v = (this.view = { over: false }); void this.wide(true); const self = this; o.ride({ n: 'berview', spin: OUT + PI, f(t) { const q = this.free || 0; if (Math.abs(q) > 0.9) { this.spin += q * 0.5; this.free = q * 0.5; } if (v.over && !v.done) { v.done = true; void self.wide(false); self.view = null; } void t; return { x: VIEW[0], z: VIEW[1], y: TOP + 1.66, turn: this.spin, end: v.over }; } }, () => this.look()); if (o.first('terrace')) o.title('Visitor terrace', 'Wind, kerosene and somebody with a flask. In front of you half of Brandenburg made of concrete, behind it the runway.', 9000); }, 420);
  }
  seen() { const g = this.ctx.game, cam = g.camera.position, r = this.ctx.city.root.position, x = cam.x - r.x, z = cam.z - r.z; let b = null, bd = 0.16; const look = (X, Z, f, how) => { const e0 = Math.atan2(-(X - x), -(Z - z)) - g.player.yaw, e = Math.abs(Math.atan2(Math.sin(e0), Math.cos(e0))); if (f && e < bd) { bd = e; b = { f, how }; } }; for (const q of this.parked.L) look(...q.s.p, q.f, 'at the gate'); for (const q of this.traffic.R) if (q.at && q.d < 5200) { bd = Math.max(bd, 0.12); look(q.at[0], q.at[2], q.f, q.up ? 'taking off' : 'landing'); } return b; }
  look() {
    const v = this.view; if (!v) return { text: '…', fn: () => {} }; if (this.o.me.pitch < -0.6) return { text: '⬇ Down again', fn: () => { v.over = true; } }; const s = this.seen(); if (!s) return { text: 'Look round · look down to leave', fn: () => {} };
    return { text: `✈️ What is that, ${s.how}?`, fn: () => { const ty = TYPES[s.f.t], B = (this.ctx.save.book ||= {}), fresh = !B[ty[0]]; B[ty[0]] = 1; this.ctx.store(); const n = Object.keys(B).length; this.o.title(`${ty[0]} · ${AIRLINES[s.f.l][0]} ${s.f.no}`, `${s.how === 'landing' ? 'From' : 'To'} ${s.f.town}. ${ty[4]}${fresh ? ` That makes ${n} of ${TYPES.length}.` : ''}`, 8000); if (fresh && n === TYPES.length && this.o.first('all')) { this.o.rep(4, 'Knows every machine at the airport'); this.ctx.give('ber-flieger'); } } };
  }
  /** The land from above moves along with you. */
  update() { if (this.view && this.isWide && this.fly?.on) this.fly.update(...VIEW); }
  drop() { if (this.isWide) void this.wide(false); }
}

const base = calm('ber', o => {
  const I = new Inside(o); I.parked = new Parked(o); I.traffic = new Traffic(o); const day = q => q.open(4, 24);
  return {
    walls: walls(),
    parts: [I, I.parked, I.traffic, new Folk(o, [{ ...pos(-29, 100), yaw: OUT, kind: 'm_staff', seed: 9821, when: day }, { ...pos(5, 46.5), yaw: OUT + 0.6, kind: 'f_long', seed: 9822, when: day }, { ...pos(-7, 47), yaw: OUT - 0.4, kind: 'm_suit', seed: 9823, when: q => q.open(5, 22) }, { ...pos(46, 58), yaw: OUT + 1.2, kind: 'm_parka', seed: 9824, when: day }])],
    spots: [
      { p: [DOOR.x, DOOR.z], r: 5, text: 'Terminal 1', fn: () => I.hall() }, ...[-60, -20, 20, 60].map(X => ({ p: to(X, 43), r: 3.4, text: 'Terminal 1', fn: () => I.hall() })),
      { p: to(-19.25, 193.4), r: 3.4, text: '🚆 Down to the trains', fn: () => I.station('street') },
      chore({ p: TROLLEYS, r: 4.5, key: 'trolley', n: 4, cents: 900, when: day, what: 'Bringing back trolleys', text: ['🛒 Push the trolleys together', '🛒 The row is complete'], each: (q, i) => { Snd.clank?.(0.5); q.title(`Trolley ${i}`, ['', 'One of them has a wheel that wants to go to Lisbon. The other three want to go straight on.', 'In the basket lies a neck pillow. It still has the shape of somebody.', 'This one was standing at the bus stop with a coat on it. The coat has already been collected.'][i], 6500); }, end: q => { q.rep(1); q.title('Done · €9.00', '“People leave them exactly where the holiday begins,” says the man in the vest. “You can read it like a map.”', 7500); } }),
      lore(PILLAR, '📖 Read the sign', 'Willy-Brandt-Platz', ['The airport carries the name of Willy Brandt: Governing Mayor of Berlin when the Wall was built, later Federal Chancellor, Nobel Peace Prize 1971.', 'Opened on 31 October 2020. The first date had been in 2011, the best known one was 3 June 2012: cancelled less than four weeks before, because of the fire protection.', 'The station below was finished years before there was anywhere to go from it. For a long time empty trains ran through at night so that the air would not go stale.'], { r: 4 }),
    ],
  };
});
function pos(X, Z) { const [x, z] = to(X, Z); return { x, z }; }
export function create(ctx) { const L = base(ctx), I = Inside.last, sleep = L.sleep; L.station = from => I.station(from); L.hall = () => I.hall(); L.terrace = () => I.up(); L.sleep = () => { I.drop(); sleep(); }; return L; }
