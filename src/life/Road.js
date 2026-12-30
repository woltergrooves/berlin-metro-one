// Berlin Life — life/Road: things that happen on the way (30 Dec 2026, wish of the player). Only while you drive or cycle, only when nothing else is going on, never a duty: whoever drives on has missed nothing.
//   a call        somebody you know rings: “Answer”, then they talk while you drive on. Sometimes they ask you along, to something near you (state/Town.js)
//   a thumb       somebody stands at the kerb ahead. Stop beside them and they get in; their way is your way for a kilometre or two
//   a challenge   you stand, a car stands beside you: a short race over real streets for ten euros
// After every 1.2 to 2.4 kilometres one of them may come. Words: data/road.js. What is said while you drive stands in a line under the map (ui/Caption.js), not in a balloon. Section `road`: seen { id: lived day }, n
import { track } from '../city/CityNightRace.js';
import { route } from '../city/CityRoute.js';
import { TOP } from '../data/cars.js';
import { CALLS, DARE, RIDERS } from '../data/road.js';
import { Walker } from '../people/Crowd.js';
import { chance, look } from '../state/Chance.js';
import { clock } from '../state/Clock.js';
import { limit } from '../state/Limit.js';
import { near } from '../state/Near.js';
import { self } from '../state/Self.js';
import { town } from '../state/Town.js';
import { years } from '../state/Years.js';
import { regie } from '../systems/Regie.js';
import { Caption } from '../ui/Caption.js';
import { bond, euro, hands, note } from './Talk.js';
import { section } from './save.js';

const R = section('road', () => ({ seen: {}, n: 0 })), STAKE = 1000, LINE = 4.6, hour = () => clock.minute / 60, of = L => L[Math.floor(look() * L.length)], inHours = d => !d || (hour() >= d[0] && hour() < d[1]) || (hour() + 24 >= d[0] && hour() + 24 < d[1]);
export class Road {
  constructor(o) { this.o = o; this.m = 0; this.need = 900; this.call = null; this.dare = null; this.still = 0; this.quiet = 0; }
  get play() { return this.o.play?.(); }
  fresh() { this.hang(); this.dare = null; this.m = 0; }
  free() { const o = this.o; return !this.call && !this.dare && !this.busy && !this.play?.job && !o.law()?.case && !o.life2()?.talk && !regie.busy('chase') && regie.may('small', { own: true }) === true; }
  /** The one you have not met for longest. */
  pick(L) { return L.filter(q => inHours(q.day)).sort((a, b) => (R.seen[a.id] ?? -1) - (R.seen[b.id] ?? -1) || chance(a.id, 'road') - chance(b.id, 'road'))[0]; }
  done(id) { R.seen[id] = clock.livedDay; R.n++; R.store(); regie.took('small', { group: 'road' }); this.m = 0; this.need = 1200 + look() * 1200; }
  // ── Every frame outside ──
  update(dt, x, z) {
    const D = this.o.drive?.(), k = D?.kind, on = k && !D.hired; if (this.px !== undefined && on) { const d = Math.hypot(x - this.px, z - this.pz); if (d < 12) this.m += d; } this.px = x; this.pz = z; this.quiet -= dt; if (this.call) this.talk(dt, !!on); if (!on) { this.still = 0; this.dare = null; return; }
    const v = D.speed; if (k === 'car') this.beside(dt, D, v); if ((this.t = (this.t || 0) - dt) > 0) return; this.t = 1; if (this.m > this.need * 0.6 && this.play && !this.play.job) this.play.hail = Math.max(this.play.hail || 0, performance.now() + 9000);   // nobody else waves just then
    if (this.m < this.need || v < 3 || !this.free()) return;
    const car = k === 'car' && !(D.mine?.c?.k === 'van'), first = chance('road', 'which', R.n) < 0.55; if (car && first) return void this.thumb(D); this.ring();
  }
  away() { this.hang(); this.dare = null; this.px = undefined; }
  sleep() { this.away(); }
  // ── Somebody rings ──
  ring() {
    const T = this.o.life?.town, f = T?.friend?.('road' + R.n), at = near.here(), e = hour() > 14 && at ? town.pick(...at, { soon: 4, far: 3000, name: 'road' }) : null, ok = e && Math.hypot(e.x - at[0], e.z - at[1]) < 4200; if (!f) { this.need = this.m + 900; return; }
    const q = this.pick(CALLS.filter(c => !c.go || ok)); if (!q) return; this.call = { q, f, e: q.go ? e : null, st: 'ring', t: 0, i: -1 }; navigator.vibrate?.(120); Caption.show(`📞 ${f.name} is ringing`, '');
  }
  hang() { if (this.call) { this.call = null; Caption.hide(); } }
  say(t) { const c = this.call; Caption.show(c.e ? town.fill(t.replace('{what}', c.e.what).replace('{where}', c.e.where), c.e) : t, c.f.name); }
  answer() { const c = this.call; if (!c) return; if (c.st === 'ring') { c.st = 'talk'; c.t = LINE; bond(c.f.id, 1); this.done(c.q.id); } else if (c.st === 'ask') this.end(true); }
  end(yes) { const c = this.call; c.st = 'bye'; c.t = 0; this.say(yes ? c.q.yes : c.q.no); if (!yes) return; bond(c.f.id, c.q.bond || 1); self.feel('mood', 3); if (c.e) { town.hear(c.e, c.f.name, c.f.id); this.o.goTo?.(c.e.x, c.e.z, c.e.what); } }
  talk(dt, on) {
    const c = this.call; c.t += dt; if (this.o.life2()?.talk || this.o.law()?.case) return this.hang(); if (c.st === 'ring') { if (c.t > 11 || !on) { this.hang(); this.m = 0; this.need = 900; } return; }
    if (c.st === 'talk' && c.t >= LINE) { c.t = 0; c.i++; if (c.i < c.q.L.length) this.say(c.q.L[c.i]); else { if (c.q.bond) bond(c.f.id, c.q.bond); self.feel('mood', 2); this.hang(); return; } if (c.q.ask && c.i === c.q.L.length - 1) c.st = 'ask'; } else if (c.st === 'ask' && c.t > 8) this.end(false); else if (c.st === 'bye' && c.t > LINE) this.hang();
  }
  // ── A thumb at the kerb ──
  /** A kerb ahead of you, 90 to 230 m away, on a street where one may stop. */
  kerb(D) {
    const S = this.o.city.stream, c = Math.cos(D.a), s = Math.sin(D.a); let b = null; for (const [t] of this.o.city.life.lists) for (const e of t.edges || []) if (e.cls < 8) for (let i = 1; i < e.p.length; i++) {
      const [x, z] = e.p[i], [ax, az] = e.p[i - 1], dx = x - D.x, dz = z - D.z, d = Math.hypot(dx, dz); if (d < 90 || d > 230 || (dx * c + dz * s) / d < 0.86) continue; const l = Math.hypot(x - ax, z - az) || 1, sg = Math.sign((x - ax) * c + (z - az) * s) || 1, ux = (x - ax) / l * sg, uz = (z - az) / l * sg; if (ux * c + uz * s < 0.6) continue; const nx = -uz, nz = ux; let r = 0; while (r < 14 && S.nav(x + nx * r, z + nz * r) === 1) r += 0.5; const px = x + nx * (r + 0.7), pz = z + nz * (r + 0.7), n = S.nav(px, pz); if (r > 13 || n !== 2 && n !== 6 || !S.free(px, pz, 0.5)) continue; const v = Math.abs(d - 140); if (!b || v < b[0]) b = [v, px, pz, Math.atan2(-nx, -nz)];
    } return b;
  }
  thumb(D) {
    const P = this.play, q = this.pick(RIDERS), b = P && this.kerb(D); if (!b || !q) { this.need = this.m + 250; return; } const L = near.round([D.x, D.z], 1000, 2600).map(([d, p]) => [((p.x - D.x) * Math.cos(D.a) + (p.z - D.z) * Math.sin(D.a)) / d, p]).sort((x, y) => y[0] - x[0]), to = L[0]?.[1]; if (!to) return; this.done(q.id);
    const [, x, z, yaw] = b, w = new Walker(this.o.city.root, { x, y: 0.1, z, yaw, speed: 1.3, kind: q.k, seed: q.seed }), J = P.job = { kind: 'lift', walker: w, step: 0, x, z, i: 0, n: 0, text: () => [J.step ? `👍 ${to.n}` : '👍 Somebody wants a lift', J.step ? 'Stop there and let them out' : 'Stop beside them, or drive on'], tick: (t, me, dt) => this.lift(J, q, to, me, dt), end: () => { if (J.on) Caption.hide(); } }; P.light(x, z, 1.4, '#f0b400', 8); note(`👍 ${q.n} at the kerb ahead`);
  }
  lift(J, q, to, me, dt) {
    const P = this.play, D = this.o.drive(), d = (x, z) => Math.hypot(x - me.x, z - me.z); J.n += dt; if (J.walker) { const e = this.o.game.camera.position; J.walker.update(dt, { x: me.x, y: e.y, z: me.z }, 90); J.walker.face = Math.atan2(me.x - J.x, me.z - J.z); } if (D.kind !== 'car') return P.quit(J.step ? 'They get out as well and find that quite normal' : '');
    if (!J.step) { if (d(J.x, J.z) > 330 || J.n > 90) return P.quit(''); if (d(J.x, J.z) < 9.5 && D.speed < 1.3) { J.step = 1; J.n = 0; J.on = true; J.walker.drop(); J.walker = null; Caption.show(q.hi, q.n); P.aim(to.x, to.z, to.n, 5); } return; }
    if (J.n > 9 && J.i < q.L.length) { J.n = 0; Caption.show(q.L[J.i++], q.n); } else if (J.n > 6.5) Caption.hide(); if (d(to.x, to.z) > 34 || D.speed > 1.3) return;
    J.on = false; P.quit(''); Caption.show(q.end, q.n, 6); const c = hands(q.n, 'road'); if (q.cents) c.earn(q.cents, 'For the petrol'); if (q.gift) c.give(q.gift); if (q.mood) self.feel('mood', q.mood); c.rep(1, 'You took somebody along'); years.mark('lift'); if (q.tip) { const e = town.pick(me.x, me.z, { soon: 6, far: 3000, name: q.id }); if (e) { town.hear(e, q.n); this.o.life?.town?.hint?.(); } }
  }
  // ── Somebody beside you ──
  beside(dt, D, v) {
    if (this.dare) { this.dare.t -= dt; if (this.dare.t < 0 || v > 1.4 || this.play?.job) { this.dare = null; Caption.hide(); } return; } this.still = v < 0.8 ? this.still + dt : 0; if (this.still < 1.1 || this.quiet > 0 || this.still > 25) return; this.quiet = 7; if (this.m < 500 || !limit.left('dare', 3) || !this.free() || (globalThis.BerlinStreet?.balance() || 0) < STAKE) return;
    const c = this.o.city.life.cars.filter(q => !q.bike && !q.cop && !q.siren && !q.racer && !q.mine && !q.crash && !q.own && q.path).map(q => [Math.hypot(q.x - D.x, q.z - D.z), q]).filter(q => q[0] < 15 && Math.cos(q[1].a - D.a) > 0.7).sort((a, b) => a[0] - b[0])[0]?.[1]; if (!c) return; this.dare = { c, t: 9 }; this.quiet = 150; Caption.show(of(DARE.hi), 'The car beside you');
  }
  async race() {
    const { c } = this.dare || {}, D = this.o.drive(), P = this.play; if (!c || this.busy) return; this.dare = null; this.busy = true; Caption.hide(); try {
      let W = null; for (const [turn, far] of [[0, 850], [0.35, 800], [-0.35, 800], [0.8, 750], [-0.8, 750]]) { const a = D.a + turn, Q = await route(D.x, D.z, D.x + Math.cos(a) * far, D.z + Math.sin(a) * far, 'car', D.a).catch(() => null), m = Q?.l.at(-1); if (m > 500 && m < 1700) { W = Q; break; } }
      if (!W || !this.o.city.life.cars.includes(c) || D.kind !== 'car' || P.job) { note('The lights change, and they are gone'); return; } if (!globalThis.BerlinStreet?.charge(STAKE, 'A bet at the lights', { where: 'The car beside you', src: 'road' })) return; limit.use('dare'); this.done('dare');
      const L = track(W, 0.6), end = L[L.length - 1], i = Math.max(1, L.at.findIndex(s => s > 14)), fast = D.mine && D.gear?.top ? Math.max(0.9, Math.min(1.35, D.gear.top / TOP)) : 1; Object.assign(c, { racer: true, halt: true, edge: null, path: [[c.x, c.z], ...L.slice(i)], k: 1, done: false, vmax: (18.5 + look() * 3) * fast });
      const J = P.job = { kind: 'dare', t: 3.2, n: 0, text: () => ['🏁 To the light', J.t > 0 ? 'Wait for the nod' : `${Math.round(Math.hypot(end[0] - J.x, end[1] - J.z))} m to go`], tick: (t, me, s) => this.run(J, c, end, me, s), end: () => this.off(c) }; J.x = D.x; J.z = D.z; P.aim(end[0], end[1], 'The end of it', 8, '#36c275'); Caption.show(DARE.go, 'The car beside you', 3);
    } finally { this.busy = false; }
  }
  off(c) { if (!c.racer) return; c.racer = c.halt = false; if (this.o.city.life.cars.includes(c)) this.o.law()?.home?.(c); }
  run(J, c, end, me, dt) {
    const P = this.play, D = this.o.drive(); J.x = me.x; J.z = me.z; if (D.kind !== 'car') return P.quit('🏁 You got out. That also counts as an answer'); if (J.t > 0) { J.t -= dt; if (J.t <= 0) { c.halt = false; note('GO!'); } return; } J.n += dt;
    const you = Math.hypot(end[0] - me.x, end[1] - me.z) < 14, they = c.done || Math.hypot(end[0] - c.x, end[1] - c.z) < 12; if (!J.saw && J.n > 4) { const w = this.o.law()?.witness?.(me.x, me.z); if (w?.cop) { J.saw = 1; this.o.law().report('race', me.x, me.z, { by: w }); } } if (!you && !they && J.n < 150) return; const lost = !you; P.quit(''); if (lost) { Caption.show(of(DARE.lose), 'The car that was beside you', 5); return; }
    hands('The car beside you', 'road').earn(STAKE * 2, 'Won at the lights', { kind: 'black' }); Caption.show(of(DARE.win), 'The car that was beside you', 5); years.mark('lights');
  }
  // ── The yellow button ──
  at(x, z, hold) { const c = this.call; if (!hold || !c || c.st === 'talk' || c.st === 'bye') return null; const D = this.o.drive(); if (D?.kind && D.speed < 1.1) return null; return { text: c.st === 'ring' ? `📞 ${c.f.name} · Answer` : c.q.ask, fn: () => this.answer(), hold: true }; }
  wheel() { const c = this.call; if (c && (c.st === 'ring' || c.st === 'ask')) return { text: c.st === 'ring' ? `📞 ${c.f.name} · Answer` : c.q.ask, fn: () => this.answer() }; return this.dare ? { text: `🏁 Show them · ${euro(STAKE)}`, fn: () => void this.race() } : null; }
}
