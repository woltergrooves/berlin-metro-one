// Berlin Life — life/Nights: sleeping away from home (roadmap 13h). How rested you are and which room you have paid for is in state/Sleep.js, where the hotels are in state/Hotels.js, the words in data/nights.js, the rooms in hotelrooms.js.
//   hotels     sixty front doors: a desk, one night at a time, up to a room with the real street in its window. Hostel: somebody snores or talks. Grand: breakfast until eleven
//   car        a button in the bar under the picture while your own car stands still: the seat goes back, the street stays in the windscreen. Sometimes somebody knocks, at most once a night, and that follows from the place and the date
//   where      whatever bed you slept in last is written down: there you begin next time (SpawnPoint.js)
// Not while the police are after you. Console: BerlinStory.nights.status(), .show('g1')
import { HOTELS } from '../state/Hotels.js';
import { DESK, EAT, KNOCK, MATES, MORNING, SAY } from '../data/nights.js';
import { ADDR } from '../data/homes.js';
import { CARS } from '../data/economy.js';
import { cars } from '../state/Cars.js';
import { homes } from '../state/Homes.js';
import { chance } from '../state/Chance.js';
import { clock } from '../state/Clock.js';
import { money } from '../state/Money.js';
import { season } from '../state/Season.js';
import { self } from '../state/Self.js';
import { sleep } from '../state/Sleep.js';
import { years } from '../state/Years.js';
import { Walker } from '../people/Crowd.js';
import { lids } from '../ui/Vitals.js';
import { Fronts } from './Fronts.js';
import { euro, note } from './Talk.js';

const G = () => globalThis.__berlinMetroGame, wait = ms => new Promise(r => setTimeout(r, ms)), pick = (L, key, d = clock.cityDay) => L[Math.floor(chance('night:' + key, 'say', d) * L.length) % L.length], KNOCKS = 0.4, SNORE = 0.35, AWAKE = 0.75, ROOMY = 3, STILL = 1.5;
const LOOK = { hostel: { col: '#e07a3a', sign: '#f0c419', ink: '#17191c' }, pension: { col: '#4a2c1c', sign: '#f1e9d2', ink: '#5a2a1c' }, grand: { col: '#2a2320', sign: '#2a2320', ink: '#e0bd6a' } };
let rooms = null, asked = false, now = null, heard = false;
/** The rooms bring furniture along: fetched when you come near a door. */
const fetchRooms = () => { if (!asked) { asked = true; import('./hotelrooms.js').then(m => { rooms = m; }).catch(e => { console.warn('[Nights] rooms not loaded', e?.message || e); setTimeout(() => { asked = false; }, 6000); }); } return rooms; };

export class Nights {
  constructor(o) {
    sleep.reload(); this.o = o; now = this; this.fronts = new Fronts(o, HOTELS.map(q => ({ ...q, q, door: [q.x, q.z, q.yaw], sub: `${q.street} · ${euro(q.price)}`, ...LOOK[q.kind], map: { icon: 'bed', label: () => this.label(q) } })));
    if (!heard) { heard = true; sleep.on((what, L) => { if (what === 'slept') now.lay(L); }); }
  }
  fresh() { sleep.reload(); this.end(); }
  mine(q) { const s = sleep.stay; return s?.id === q.id ? s : null; }
  label(q) { return this.mine(q) ? 'Your room, until 11:00' : `${q.label} · ${euro(q.price)} a night`; }
  get chased() { return !!this.o.law()?.after; }

  // ── Where you slept ──
  lay(L) {
    if (L.kind === 'jail') return; if (L.kind === 'car' || L.kind === 'estate') { const c = this.c; if (c) sleep.lie({ k: 'car', id: c.id, x: c.x, z: c.z, yaw: 0, name: `Your ${cars.name(c)}` }); return; }
    const d = this.o.door?.(); if (!d || !this.o.inside()) return; const at = { x: d.x, z: d.z, yaw: d.yaw }, s = sleep.stay, h = this.o.room()?.hotel; if (h && s) return sleep.lie({ k: 'hotel', id: h, ...at, name: HOTELS.find(q => q.id === h).name });
    const e = homes.near(d.x, d.z, 3), r = this.o.points()?.homeDoor?.(), rosa = r && Math.hypot(r.x - d.x, r.z - d.z) < 3; sleep.lie({ k: 'home', id: e ? e.id : rosa ? 'rosa' : 'pb', ...at, name: e ? `Home · ${ADDR[e.id].street}` : 'Home' });
  }

  // ── In the street ──
  update(dt, x, z) { this.fronts.update(dt, x, z); if ((this.ft = (this.ft || 0) - dt) <= 0) { this.ft = 1; if (HOTELS.some(q => Math.abs(q.x - x) < 90 && Math.abs(q.z - z) < 90)) fetchRooms(); } this.car(dt); }
  away() { this.button(false); }
  sleep() { this.button(false); this.end(); }
  at(x, z, hold) { if (hold || this.o.drive()?.kind) return null; const p = this.fronts.at(x, z); return p ? { text: `${this.mine(p.q) ? '🔑 ' : ''}${p.name}`, fn: () => this.lobby(p.q) } : null; }
  onMap() { return this.fronts.onMap().map(p => ({ ...p, k: 'homes' })); }
  lobby(q) { const R = fetchRooms(); if (!R) return void note('The door sticks. Try again in a moment'); this.o.enter(() => new R.Lobby({ q, fill: r => this.desk(r, q) }), q.name, { x: q.x, z: q.z, yaw: q.yaw }); }
  /** From one room of the house to another. */
  go(f) { this.o.leave(); f(); }
  up(q) { this.go(() => this.o.enter(() => { const r = rooms.bedroom({ q, fill: a => this.room(a, q), down: () => this.go(() => this.lobby(q)) }); r.hotel = q.id; return r; }, q.name, { x: q.x, z: q.z, yaw: q.yaw })); }

  // ── The desk ──
  desk(r, q) {
    const K = q.kind, D = DESK[K], [kind, seed, name] = pick(D.who, q.id, 0), w = r.person({ x: r.desk[0], z: r.desk[1], yaw: r.desk[2], kind, seed, name });
    r.say(w, () => { const s = this.mine(q); return !s ? `A bed for tonight · ${euro(q.price)}` : s.slept ? `One more night · ${euro(q.price)}` : `Talk to ${name}`; }, async c => {
      if (this.chased) return void await c.ask(SAY.law, ['I will be back']); const s = this.mine(q); if (s && !s.slept) return void await c.ask(SAY.back[K], ['Thank you']);
      const k = await c.ask(s ? '“One more night? You are beginning to look like furniture. The good kind.”' : `${pick(D.hello, q.id)} ${q.label}, ${euro(q.price)} a night.${sleep.stay ? ` ${SAY.other}` : ''}`, [`One night · ${euro(q.price)}`, 'Not tonight']); if (k) return;
      if (!c.pay(q.price, `A night in the ${q.label.toLowerCase()}`)) return void await c.ask(SAY.poor[K], ['I understand']); const no = K === 'hostel' ? 4 : q.fl * 100 + 1 + Math.floor(chance('night:' + q.id, 'room', clock.cityDay) * 24); sleep.book(q.id, no); await c.ask(pick(D.key, q.id), ['Good night']); note(`🔑 ${K === 'hostel' ? 'Bed 4' : `Room ${no}`} · ${K === 'pension' ? 'up the stairs' : K === 'grand' ? 'the lift is on the right' : 'through the orange door'}`);
    });
    r.spot(r.lift[0], 1.3, r.lift[1], () => { const s = this.mine(q); return s ? (K === 'hostel' ? 'Go to your bed' : `Up to room ${s.room}`) : ''; }, () => this.up(q), 2.4);
    if (r.table) r.spot(r.table[0], 0.9, r.table[1], () => { const s = this.mine(q); return s?.slept && !s.ate ? 'Breakfast (30 min)' : ''; }, () => { sleep.used('ate'); clock.pass(30); self.feel('mood', 3); self.feel('health', 2); note(`🥐 ${pick(EAT, q.id)}`); }, 2.6);
  }

  // ── The room ──
  room(r, q) {
    const K = q.kind, key = `dorm:${q.id}`, day = clock.cityDay; r.use('bed', () => (this.mine(q)?.slept ? '' : 'Sleep until 08:00'), () => {
      if (this.chased) return void note('🚨 Not with the police at the door'); const s = this.mine(q); if (!s) return void note('Eleven o’clock has passed. The desk would like a word, and the price of a night'); if (s.slept) return;
      const snore = K === 'hostel' && chance(key, 'snore', day) < SNORE; sleep.used(); G()?.home?.sleep?.(8, true, K, snore ? 0.7 : 1); years.mark('hotel'); const [h, m] = K === 'grand' ? [4, 7] : K === 'pension' ? [3, 3] : [2, snore ? -2 : 1]; self.feel('health', h); self.feel('mood', m); const say = pick(MORNING[snore ? 'snore' : K], q.id); setTimeout(() => note(`🌅 ${say}${K === 'grand' ? '. Breakfast is downstairs, until eleven' : ''}`), 5000);
    }, 2.6);
    r.use('sit', 'Sit down (15 min)', () => { clock.pass(15); self.feel('mood', 1); note('It is quiet. Somewhere below, a tram goes round a corner'); }, 1.8); r.spot(r.P.look[0], 1.4, r.P.zw + 0.2, 'Look out of the window (10 min)', () => { clock.pass(10); self.feel('mood', 1); note(`${q.street}, from above. It looks as if somebody had tidied it up for you`); }, 1.9);
    if (K === 'hostel' && chance(key, 'awake', day) < AWAKE) { const [kind, seed, name, text, A, B] = pick(MATES, q.id), w = r.person({ x: -0.7, z: 0.9, yaw: 0.4, kind, seed, name }); let told = false; r.say(w, () => (told ? '' : `Talk to ${name}`), async c => { const a = await c.ask(text, A); await c.ask(B[a], ['Good night']); told = true; c.time(10); self.feel('mood', 2); self.train('talk', 2); }); }
  }

  // ── In your own car ──
  button(on) { const b = this.b; if (!on) { if (b && !b.hidden) b.hidden = true; return; } if (!b?.isConnected) { const bar = document.querySelector('#walk3dBar'); if (!bar) return; const n = this.b = document.createElement('button'); n.type = 'button'; n.id = 'carSleep'; n.textContent = '🛏️ Sleep here'; n.onclick = e => { e.stopPropagation(); void this.lieDown(); }; bar.append(n); return; } if (b.hidden) b.hidden = false; }
  car(dt) {
    const D = this.o.drive(), c = D?.kind === 'car' && !D.hired && D.mine?.c; this.still = c && D.speed < 0.4 ? (this.still || 0) + dt : 0; const late = clock.minute >= 1200 || clock.minute < 360; this.button(!!c && !this.c && this.still > STILL && (late || sleep.val < 60));
    if (D?.cab && this.goal !== undefined) { const l = D.cab.lie || 0; D.cab.lie = l + Math.max(-dt / 1.8, Math.min(dt / 2.2, this.goal - l)); if (!this.goal && l < 0.01) { D.cab.lie = 0; this.goal = undefined; } } if (this.man) this.man.update(dt, this.o.life.cars.eye(), 40);
  }
  wheel() { return this.c ? { text: '', fn: null } : null; }
  end() { const D = this.o.drive?.(); this.man?.drop(); this.man = null; if (!this.c) return; this.c = null; this.goal = 0; if (lids.held) lids.open(0.4); if (D) { D.still = D.hand = false; if (this.seat !== undefined && D.kind) { D.seat = this.seat; if (!D.seat) D.cab?.hide(); D.aid(); } } this.seat = undefined; }
  async lieDown() {
    const D = this.o.drive(), c = D?.mine?.c, T = this.o.life?.cars; if (!c || this.c || !T) return; if (this.chased) return void note('🚨 Not with the police behind you'); if (D.speed > 0.4) return; this.c = c; this.seat = D.seat; this.button(false);
    const here = () => this.c === c && this.o.drive()?.mine?.c === c, roomy = CARS[c.k].boot >= ROOMY, kind = roomy ? 'estate' : 'car', cold = season.temp < 7, spot = `${Math.round(D.x / 40)}:${Math.round(D.z / 40)}`, day = clock.cityDay; let part = 1;
    try {
      D.still = D.hand = true; D.v = 0; D.seat = true; D.orbit = D.pit = 0; D.aid(); this.goal = 1; note(cold ? 'You pull the coat up to your nose' : 'The seat goes back, one click at a time'); await wait(3400); if (!here()) return; lids.shut(1.2); await wait(1500); if (!here()) return;
      const left = ((480 - clock.minute) % 1440 + 1440) % 1440 || 1440; if (left > 300 && left < 960 && chance(`knock:${spot}`, 'night', day) < KNOCKS) { sleep.doze(kind, () => clock.pass(left - 250)); part = await this.knock(D, T, spot, day); if (!here()) return; lids.shut(1); await wait(1200); if (!here()) return; }
      T.keep(c, D); cars.store(); G()?.home?.sleep?.(8, true, kind, part); years.mark('carnight'); const half = roomy ? 0.5 : 1; self.feel('health', -(cold ? 5 : 2) * half); self.feel('mood', -(cold ? 6 : 3) * half); const fined = cars.rest(c, T.zone(c));
      const say = pick(MORNING[roomy ? 'roomy' : cold ? 'cold' : 'car'], spot); setTimeout(() => note(fined ? '🧾 Somebody has put something under your wiper, very quietly' : `🌅 ${say}`), 5000); await wait(2300);
    } catch (e) { console.error('[Nights] car', e); } finally { this.end(); }
  }
  /** Somebody at your window. → how much of the rest of the night is still good */
  async knock(D, T, spot, day) {
    const [kind, seed, name, text, A, R] = pick(KNOCK, spot, day), out = 1.75, x = D.x + Math.sin(D.a) * out, z = D.z - Math.cos(D.a) * out; this.man = new Walker(this.o.city.root, { x, y: 0.1, z, yaw: Math.atan2(D.x - x, D.z - z), kind, seed }); this.man.pos ||= { x, y: 0.1, z }; D.orbit = 0.95; lids.open(0.7); note('✊ Somebody knocks on the window'); let part = 0.8;
    await new Promise(done => { const ok = T.talker.play(async c => { const w = Object.assign(this.man, { name }), a = await c.ask(text, A, w), [t, h, m, p] = R[a]; await c.ask(t, ['Good night'], w); part = p; if (h) self.feel('health', h); self.feel('mood', m); }, this.man, done); if (!ok) done(); }); D.orbit = 0; this.man?.drop(); this.man = null; return part;
  }
  show(id) { const q = HOTELS.find(h => h.id === id); return this.o.teleport(q.x, q.z); }
  status() { return { ...sleep.status(), hotels: HOTELS.length, near: [...this.fronts.live.keys()], money: money.balance }; }
}
