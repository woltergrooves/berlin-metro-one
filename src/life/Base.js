// Berlin Life — life/Base: your own kiez as the place where life happens (30 Dec 2026, wish of the player). It moves when you move (state/Homes.js, `main`).
//   a friend      on most days somebody who likes you is round the corner of your front door for some hours: a word, or off together to something near (life/Town.js)
//   the staff bus whoever has a job from life/Career.js need not cross the city: a small bus stands round the corner while a shift is open and brings you to the second house. Same boss, same colleagues, same pay
// Whoever still lives at Rosa-Luxemburg-Platz has the friends of the story there already, so only the bus comes. Section `base`: at (home), hi (friend, lived day)
import { CAREERS } from '../data/careers.js';
import { career } from '../state/Career.js';
import { chance } from '../state/Chance.js';
import { clock } from '../state/Clock.js';
import { homes } from '../state/Homes.js';
import { near } from '../state/Near.js';
import { self } from '../state/Self.js';
import { Stand, bond } from './Talk.js';
import { send } from './mail.js';
import { section } from './save.js';

const B = section('base', () => ({ at: '', hi: -1 })), hour = () => clock.minute / 60, SMALL = [
  ['“So this is where you live now. I have looked at every bell. Yours is the only one that is straight.”', ['Do not touch it']], ['“I was in the area. That is not true. I took two trains to be in the area.”', ['Good that you came']], ['“Your bakery knows you already. I said your name and got a roll.”', ['You ate it?']],
  ['“It is quieter here than at yours before. I have walked round the block twice and only one person has shouted.”', ['That was my neighbour']], ['“I am not staying long,” they say, and sit down on the wall.', ['Stay long']], ['“What do people do here in the evening?”', ['We find out']],
], BUS = { hi: '“Second house, round the corner. Same boss, same coffee, shorter way. Who are you with?”', none: '“Nobody is open at this hour. I only stand here because of the heating.”', bye: '“Then I will read on.”' };
export class Base {
  constructor(o) {
    this.o = o; const T = this; this.found = {};
    this.stands = [new Stand(o.life2, { id: 'base-friend', high: 1.5, get title() { return T.f?.name || ''; }, label: () => `Talk to ${T.f?.name || 'them'}`, call: 'There you are! I was just going to ring.', get cast() { const f = T.f; return [{ k: f?.k || 'm_hoodie', seed: f?.seed || 61, name: f?.name || '' }]; }, talk: c => T.friend(c) }, () => this.spot(13, 0.4), () => this.wants(), 120),
      new Stand(o.life2, { id: 'base-bus', title: 'The staff bus', high: 1.5, label: 'The staff bus', cast: [{ k: 'm_staff', seed: 7211, name: 'The driver', still: true, phone: true }], props: [['kisten', 0.9, 0.2]], talk: c => T.bus(c) }, () => this.spot(20, 2.6), () => this.open().length > 0, 120)];
  }
  fresh() { for (const s of this.stands) s.drop(); this.found = {}; this.f = null; }
  /** A free piece of pavement round the corner of your door. */
  spot(r, side) { const h = near.home(); if (!h) return null; const key = `${homes.main?.id || 'rosa'}:${r}`; if (this.found[key]) return this.found[key]; if (!this.o.city.stream.loaded(h[0], h[1], 60)) return [h[0], h[1], 0]; const q = this.o.points()?.find({ x: h[0], z: h[1], dir: side, w: 3 }, r); return q ? (this.found[key] = [q[0], q[1], q[2], q]) : null; }
  moved() { const h = near.home(), p = near.places().find(q => q.n === 'Rosa-Luxemburg-Platz'); return !!homes.main && !!h && !!p && Math.hypot(h[0] - p.x, h[1] - p.z) > 1200; }
  wants() {
    const h = hour(), a = 11 + Math.floor(chance('base', 'from', clock.livedDay) * 6); if (!this.moved() || h < a || h > a + 5 || B.hi === clock.livedDay || chance('base', 'today', clock.livedDay) > 0.75) return false; if (this.day !== clock.livedDay) { this.f = this.o.life?.town?.friend?.('base') || null; this.day = clock.livedDay; } return !!this.f && !this.o.life?.town?.mate;
  }
  async friend(c) {
    const f = this.f, w = c.o?.cast?.[0]; if (!f) return; B.hi = clock.livedDay; B.store(); bond(f.id, 1); self.feel('mood', 3); const [t, a] = SMALL[Math.floor(chance(f.id, 'base', clock.livedDay) * SMALL.length)]; await c.ask(t, a, 0); const T = this.o.life.town, at = near.here(); if (!T || !await T.plan({ ask: (x, y) => c.ask(x, y, 0) }, null, f, at)) return; const p = w ? [w.pos.x, w.pos.z] : [null, null]; setTimeout(() => { this.stands[0].drop(); T.follow(f, T.target, ...p); }, 60);
  }
  // ── Work ──
  open() { return career.hired().filter(id => !career.can(id)); }
  async bus(c) {
    const L = this.open().slice(0, 4); if (!L.length) return void await c.ask(BUS.none, ['I see'], 0); const i = await c.ask(BUS.hi, [...L.map(id => CAREERS[id].n.split(',')[0]), 'Not today'], 0); if (i === L.length) return void await c.ask(BUS.bye, ['Bye'], 0); const d = this.o.life.here(); setTimeout(() => this.o.life.career?.enter(L[i], d), 60);
  }
  update(dt, x, z) {
    for (const s of this.stands) s.update(dt, x, z); if ((this.t = (this.t || 0) - dt) > 0) return; this.t = 5; const id = homes.main?.id || ''; if (B.at === id) return; const was = B.at; B.at = id; B.store(); this.found = {}; for (const s of this.stands) s.drop(); if (!id || !this.moved() || was === undefined) return; const f = this.o.life?.town?.friend?.('moved'); if (f) send(f.id, 'So that is your street now. I have put a pin in my map. Expect me round the corner.', { key: `base:${id}`, name: f.name });
  }
  onMap() { const L = [], put = (s, name, label, icon) => { const p = s.o || (q => q && { x: q[0], z: q[1] })(s.place()); if (p) L.push({ k: 'people', name, x: p.x, z: p.z, icon, label }); }; if (this.wants()) put(this.stands[0], this.f.name, 'Round the corner from your door', 'person'); if (this.open().length) put(this.stands[1], 'The staff bus', `To work: ${this.open().map(id => CAREERS[id].n.split(',')[0]).join(', ')}`, 'person'); return L; }
}
