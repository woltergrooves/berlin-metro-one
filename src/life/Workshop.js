// Berlin Life — life/Workshop: what Biggi does with your own car (roadmap 13d). Her hall is CityGarage.js; words in data/garage.js; prices REPAIR and TUNE (economy.js); what is broken in state/Damage.js.
// No menu: you drive in, get out and walk round the car. The yellow button says what can be done where you stand:
//   in front  the engine          front wheels  rims, springs        rear wheels  tyres, brakes       behind  exhaust, wing
//   far side  windows, stickers, light underneath                    work bench   paint                Biggi  repairs
// Everything is tried on first: you see it on the car before you pay, and it goes back when you walk away.
// With parts from the shelf you repair it yourself: a small light at every place, three steps each (STEPS). What you have paid for stays yours (`kit` in the save), also when you come back another day.
import * as THREE from 'three';
import { cars } from '../state/Cars.js';
import { CARS, TUNE } from '../data/economy.js';
import { HALL } from '../data/underworld.js';
import { SIZE } from '../data/cars.js';
import { COLOURS, FINISH, FITTED, GLOWS, RIMS, SHOP, STEPS, STICKS } from '../data/garage.js';
import { look } from '../state/Damage.js';
import { clock } from '../state/Clock.js';
import { self } from '../state/Self.js';
import { euro, note } from './Talk.js';

const one = (L, n) => L[Math.abs(Math.floor(n)) % L.length], money = () => globalThis.BerlinStreet?.balance() || 0;
export class Workshop {
  constructor(o) { this.o = o; this.c = Math.cos(HALL.a); this.s = Math.sin(HALL.a); this.t = 0; this.step = {}; this.n = 0; this.where = HALL.name; }
  get garage() { return globalThis.BerlinWalk3D?.night?.()?.garage; }
  get biggi() { return this.garage?.o?.cast?.[0] || null; }
  w(u, v) { return [HALL.x + this.c * u - this.s * v, HALL.z + this.s * u + this.c * v]; }
  local(x, z) { const dx = x - HALL.x, dz = z - HALL.z; return [dx * this.c + dz * this.s, -dx * this.s + dz * this.c]; }
  /** Your car, standing in the hall. */
  car() { for (const c of this.o.list) { const q = this.o.spot.get(c.id); if (!q || c.dead) continue; const [u, v] = this.local(q[0], q[2]); if (u > -9.8 && u < -1 && Math.abs(v) < 3.5) return { c, q, b: this.o.body.get(c.id) }; } return null; }
  welcome() { const w = this.biggi, E = this.o.o.life2?.(), t = one(SHOP.welcome, this.n++); if (w && E && !E.talk) E.shout(w, t); setTimeout(() => note(SHOP.come), 1800); }
  noise(n) { const D = this.o.o.drive(); if (!D?.ac) return; D.ac.resume?.(); for (let i = 0; i < n; i++) setTimeout(() => D.tick(0.09, 1500 + (i % 3) * 700, 0.16), i * 210); }

  // ── Every frame ──
  update(dt, x, z) {
    if (Math.hypot(x - HALL.x, z - HALL.z) > 60) { if (this.g) this.clear(); return; } if ((this.t -= dt) <= 0) { this.t = 0.5; const I = this.car(), w = this.biggi; if (this.lit && this.lit !== I?.b) this.lit.lift(0); this.lit = I?.b || null; this.lit?.lift(0.34); if (w && !!I !== !!this.came && !w.target) { this.came = !!I; this.way = (I ? [[0.7, -1.4], [-1.5, -1.5], [-2.4, -3.6]] : [[-1.5, -1.5], [0.7, -1.4], [1.2, -3.2]]).map(q => this.w(...q)); } this.lights(I); }
    const w = this.biggi; if (w && this.way && !w.target) { const p = this.way.shift(); if (p) { w.pace = 1.6; w.to(...p); const k = this.came ? Math.PI / 2 : 0; w.home = Math.atan2(this.c, this.s) + k; } else this.way = null; } if (this.g) { const k = 0.75 + Math.sin(performance.now() / 240) * 0.25; for (const m of this.g.children) m.scale.setScalar(k); }
  }
  clear() { this.g?.removeFromParent(); this.g = null; }
  /** A small light at every place where a part is waiting to go in. */
  lights(I) { const L = I ? cars.todo(I.c) : [], key = L.map(j => j.id).join() + (I?.c.id || ''); if (key === this.key) return; this.key = key; this.clear(); if (!L.length) return; this.g = new THREE.Group(); this.o.city.root.add(this.g); this.gm ||= (() => { const m = new THREE.MeshBasicMaterial({ color: '#ffc21a', toneMapped: false }); m.userData.outdoor = true; return m; })(); this.geo ||= new THREE.OctahedronGeometry(0.06); for (const j of L) { const [x, z] = this.place(I, j), o = new THREE.Mesh(this.geo, this.gm); o.position.set(x, 1.05, z); this.g.add(o); } }
  /** Where a job is, a hand's width off the car. */
  place({ c, q }, j) { const [L, W] = SIZE[c.k], a = -q[3], [u, v] = j.at ? [j.at[0] * L / 2, j.at[1] * W / 2] : [j.u, j.w], side = Math.abs(v) / W > Math.abs(u) / L, U = u + (side ? 0 : Math.sign(u) * 0.2), V = v + (side ? Math.sign(v) * 0.2 : 0); return [q[0] + U * Math.cos(a) - V * Math.sin(a), q[2] + U * Math.sin(a) + V * Math.cos(a)]; }

  // ── The yellow button ──
  at(x, z) {
    if (Math.hypot(x - HALL.x, z - HALL.z) > 16) return null; const I = this.car(); if (!I) return null; let b = null, bd = 1.35; for (const j of cars.todo(I.c)) { const p = this.place(I, j), d = Math.hypot(p[0] - x, p[1] - z); if (d < bd) { bd = d; b = j; } } if (b) return this.hands(I, b);
    const [hu, hv] = this.local(x, z); if (hv > 2.75 && hu > -8.6 && hu < -2.6) { const near = this.beside(I, x, z); if (!near || near.out > 0.8) return { text: 'Paint', fn: () => this.talk(I, c => this.paint(c, I)) }; } const p = this.beside(I, x, z); if (!p || p.out > 1.5) return null; const { u, v, L } = p, wb = L * 0.29;
    if (u > L / 2 - 0.35) return { text: 'Under the bonnet', fn: () => this.talk(I, c => this.engine(c, I)) }; if (u < -L / 2 + 0.35) return { text: 'Exhaust and wing', fn: () => this.talk(I, c => this.rear(c, I)) }; if (Math.abs(u - wb) < 0.6) return { text: 'Rims and springs', fn: () => this.talk(I, c => this.front(c, I)) }; if (Math.abs(u + wb) < 0.6) return { text: 'Tyres and brakes', fn: () => this.talk(I, c => this.back(c, I)) }; return v > 0 ? { text: 'Windows, stickers, light', fn: () => this.talk(I, c => this.side(c, I)) } : null;   // by the driver's door you get in
  }
  beside({ c, q }, x, z) { const a = -q[3], k = Math.cos(a), s = Math.sin(a), dx = x - q[0], dz = z - q[2], u = dx * k + dz * s, v = -dx * s + dz * k, [L, W] = SIZE[c.k]; return { u, v, L, out: Math.hypot(Math.max(0, Math.abs(u) - L / 2), Math.max(0, Math.abs(v) - W / 2)) }; }
  talk(I, fn) { const T = this.o.talker; this.where = T.where = HALL.name; T.reach = 15; T.play(fn, this.biggi, () => { T.reach = 9; I.b?.fit(I.c.tune, I.c.col); }); }
  /** Paint and tuning at any other workshop (CarFix.js): the same work as a list, because there is no hall to walk round in. */
  async elsewhere(c, I, where) {
    this.where = where; try { for (;;) { const k = await c.ask('“Paint, engine, wheels, the unnecessary things: I do all of it. What first?”', ['Paint', 'Engine', 'Wheels', 'More', 'That is all']); if (k === 4) return; if (k < 2) { await (k ? this.engine(c, I) : this.paint(c, I)); continue; } const m = await c.ask(k === 2 ? '“What stands on the road, or what stops it?”' : '“More. I like that word.”', k === 2 ? ['Rims and springs', 'Tyres and brakes', 'Back'] : ['Exhaust and wing', 'Windows, stickers, light', 'Back']); if (m < 2) await [[this.front, this.back], [this.rear, this.side]][k - 2][m].call(this, c, I); } }
    finally { this.where = HALL.name; I.b?.fit(I.c.tune, I.c.col); }
  }
  /** Try it on, ask, pay. → true when it is on the car */
  async buy(c, I, what, v, label, more = '', col = null) {
    const p = cars.tuning(I.c, what, v), t = { ...(I.c.tune || {}), [what]: v }; I.b?.fit(t, col || I.c.col); const k = await c.ask(`${label}. ${more}`.trim(), [`Do it · ${euro(p)}`, SHOP.leave]); if (k) { I.b?.fit(I.c.tune, I.c.col); return false; } if (money() < p) { I.b?.fit(I.c.tune, I.c.col); await c.ask(SHOP.poor, ['I see']); return false; }
    if (!cars.fit(I.c, what, v, this.where, label, col)) return false; if (col && I.q) I.q[5] = col; this.noise(9); I.b?.fit(I.c.tune, I.c.col); note(`🔧 ${label}`); self.feel?.('mood', 1); return true;
  }
  async take(c, I, what) { cars.strip(I.c, what); I.b?.fit(I.c.tune, I.c.col); this.noise(4); await c.ask(SHOP.off, ['All right']); }
  async engine(c, I) { const n = I.c.tune?.engine || 0, e = CARS[I.c.k].burns === 'power', T = e ? SHOP.volt : SHOP.engine; if (n > 1) return void await c.ask(T[2], ['That will do']); await c.ask(T[n], ['How much?']); await this.buy(c, I, 'engine', n + 1, `${e ? 'Software' : 'Engine'}, stage ${n + 1}`, n ? 'Pulls a good deal harder, uses 15% more.' : 'Pulls harder and runs a little faster.'); }
  async rear(c, I) {
    const t = I.c.tune || {}, e = CARS[I.c.k].burns === 'power', A = []; if (!e) A.push(t.exhaust ? 'The old exhaust back on' : 'Another exhaust'); if (I.c.k !== 'sport') A.push(t.wing ? 'Take the wing off' : 'A wing'); if (!A.length) return void await c.ask('“Here everything is already as it should be.”', ['Good']); const k = A[await c.ask(SHOP.rear, [...A, SHOP.leave])]; if (!k) return; if (/old/.test(k)) return this.take(c, I, 'exhaust'); if (/off/.test(k)) return this.take(c, I, 'wing'); if (/exhaust/.test(k)) await this.buy(c, I, 'exhaust', 1, 'Exhaust', 'Two pipes. The neighbours will know when you are home.'); else await this.buy(c, I, 'wing', 1, 'Wing', 'Holds a little better when you are fast. When you are slow it holds pigeons.');
  }
  async front(c, I) {
    const t = I.c.tune || {}, k = await c.ask(SHOP.front, ['Other rims', t.low ? 'The old springs back in' : 'Lower it', ...(t.rims ? ['The old rims back on'] : []), SHOP.leave]); if (k === 0) { const n = await c.ask('“Four kinds. The gold ones are for people with a plan.”', [...RIMS.slice(1), SHOP.leave]); if (n < 4) await this.buy(c, I, 'rims', n + 1, `Rims: ${RIMS[n + 1].toLowerCase()}`); } else if (k === 1) { if (t.low) return this.take(c, I, 'low'); await this.buy(c, I, 'low', 1, 'Five centimetres lower', 'Better in bends, worse on cobbles. Your back will tell you about the cobbles.'); } else if (k === 2 && t.rims) return this.take(c, I, 'rims');
  }
  async back(c, I) {
    const t = I.c.tune || {}, A = [...(t.tyres === 'sport' ? [] : [['Sports tyres', () => this.buy(c, I, 'tyres', 'sport', 'Sports tyres', `More grip on a dry road, for ${TUNE.weeks} weeks. Not for snow.`)]]), ...(t.tyres === 'winter' ? [] : [['Winter tyres', () => this.buy(c, I, 'tyres', 'winter', 'Winter tyres', 'In snow you will be the only one who arrives.')]]), ...(t.brakes ? [] : [['Better brakes', () => this.buy(c, I, 'brakes', 1, 'Brakes', 'You stop sooner. The one behind you does not. Think of him.')]]), ...(t.tyres ? [['Ordinary tyres back on', () => this.take(c, I, 'tyres')]] : [])], k = await c.ask(SHOP.back, [...A.map(q => q[0]), SHOP.leave]); await A[k]?.[1]();
  }
  async side(c, I) {
    const t = I.c.tune || {}, k = await c.ask(SHOP.side, [t.tint ? 'Clear windows again' : 'Dark windows', t.stick ? 'Stickers off or others' : 'Stickers', t.glow ? 'Light underneath, off or another' : 'Light underneath', SHOP.leave]); if (k === 0) { if (t.tint) return this.take(c, I, 'tint'); await this.buy(c, I, 'tint', 1, 'Dark windows', 'Nobody sees you. You see nobody either, but in style.'); }
    if (k === 1) { const A = [...STICKS.slice(1), ...(t.stick ? ['All of them off'] : []), SHOP.leave], n = await c.ask('“They go on straight if you do not laugh.”', A); if (A[n] === 'All of them off') return this.take(c, I, 'stick'); if (n < 3) await this.buy(c, I, 'stick', n + 1, STICKS[n + 1]); }
    if (k === 2) { const A = t.glow ? ['No light any more', ...GLOWS.filter(q => q[1] !== t.glow).slice(0, 3).map(q => q[0]), SHOP.leave] : [...GLOWS.map(q => q[0]), SHOP.leave], n = await c.ask('“Which colour should the road have?”', A); if (/^No/.test(A[n])) return this.take(c, I, 'glow'); const q = GLOWS.find(g => g[0] === A[n]); if (q) await this.buy(c, I, 'glow', q[1], `Light underneath, ${q[0].toLowerCase()}`, 'Every officer will have an opinion about it.'); }
  }
  async paint(c, I) {
    let i = Math.max(0, COLOURS.findIndex(q => q[1] === I.c.col)), f = Math.max(0, FINISH.findIndex(q => q[0] === (I.c.tune?.paint || 'gloss'))), first = true; for (;;) {
      const [n, col] = COLOURS[i], [how, word] = FINISH[f], p = cars.tuning(I.c, 'paint', how); I.b?.fit({ ...(I.c.tune || {}), paint: how }, col); const k = await c.ask(`${first ? SHOP.paint + ' ' : ''}${n}, ${word}. ${i + 1} of ${COLOURS.length}.`, [`Paint it · ${euro(p)}`, 'Another colour', 'Another finish', 'The one before', SHOP.leave]); first = false;
      if (k === 1) i = (i + 1) % COLOURS.length; else if (k === 2) f = (f + 1) % FINISH.length; else if (k === 3) i = (i + COLOURS.length - 1) % COLOURS.length; else if (k === 4) return void I.b?.fit(I.c.tune, I.c.col);
      else { if (money() < p) { await c.ask(SHOP.poor, ['I see']); continue; } const was = I.c.known; if (!cars.fit(I.c, 'paint', how, this.where, `Paint: ${n}`, col)) continue; if (I.q) I.q[5] = col; I.b?.fit(I.c.tune, col); this.noise(6); self.feel?.('mood', 2); return void await c.ask(was ? SHOP.fresh : `${n}. It smells of vanilla and danger. Do not touch it for ten minutes.`, ['Beautiful']); }
    }
  }

  // ── Repairs ──
  /** Biggi, when your car stands in the hall. c = the talk, from the street or from here */
  async counter(c) {
    const I = this.car(); if (!I) return; const R = cars.repair(I.c), L = look(I.c.dmg), n = this.n++; if (!R.jobs.length) return void await c.ask(`${one(SHOP.whole, n)} ${SHOP.come.slice(3)}.`, ['Good to know']); const words = L.length > 6 ? `${L.slice(0, 6).join(', ')} and more` : L.join(', '), todo = cars.todo(I.c).length;
    const A = [[`Repair all of it · ${euro(R.all)}`, async () => { if (await this.pay(c, R.all)) await this.fix(c, I, null, R.all); }]]; if (R.drive && R.drive < R.all) A.push([`Only what one drives with · ${euro(R.drive)}`, async () => { if (await this.pay(c, R.drive)) await this.fix(c, I, R.jobs.filter(j => j.drive).map(j => j.id), R.drive); }]);
    if (todo < R.jobs.length) A.push([`Second-hand parts, I will do it · ${euro(R.own)}`, async () => { if (!await this.pay(c, R.own)) return; if (!cars.kit(I.c, R.own, this.where)) return; this.key = ''; await c.ask(SHOP.own, ['Where do I start?']); note('🔧 A light at every place where a part goes in'); }]); A.push(['Not today', () => c.ask(SHOP.bye, ['We will see'])]); const k = await c.ask(`${one(SHOP.see, n)} “${words[0].toUpperCase()}${words.slice(1)}.” ${one(SHOP.verdict, n)}`, A.map(q => q[0])); await A[k][1]();
  }
  async pay(c, p) { if (money() >= p) return true; await c.ask(SHOP.poor, ['I see']); return false; }
  async fix(c, I, ids, p) { if (!cars.mend(I.c, ids, p, this.where)) return; this.noise(14); await new Promise(ok => setTimeout(ok, 2600)); this.shown(I); note(`🔧 ${ids ? 'It drives as it should again' : 'As if nothing had happened'} · −${euro(p)}`); await c.ask(one(SHOP.paid, this.n), ['Thank you']); }
  shown(I) { if (I.q) I.q.dent = I.c.dent; I.b?.harm(I.c.dmg, true); this.key = ''; this.t = 0; }
  /** With your own hands: three presses for one part. */
  hands(I, j) {
    const n = this.step[j.id] || 0, S = STEPS[j.kind]; return { text: `${S[n]} · ${j.name.split(',')[0].toLowerCase()} ${n + 1} of 3`, fn: () => { const t = performance.now(); if (t - (this.last || 0) < 500) return; this.last = t; this.noise(2 + n); if (n < 2) { this.step[j.id] = n + 1; return; } this.step = {}; if (!cars.mend(I.c, [j.id], 0, this.where)) return; this.shown(I); note(`🔧 ${FITTED[j.kind]}`); if (!cars.todo(I.c).length) { self.feel?.('mood', 4); self.did?.('mechanic'); const E = this.o.o.life2?.(), w = this.biggi; setTimeout(() => { if (w && E && !E.talk) E.shout(w, one(SHOP.ownDone, clock.dayNumber)); }, 2500); } } };
  }
}
