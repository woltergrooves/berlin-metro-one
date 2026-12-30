// Berlin Life — CityPolice (23 Dec 2026, roadmap 8c): what happens when somebody sees you take a car, or when you knock somebody down.
//
//   report()   somebody saw it: a case is opened, your name in the Kiez suffers, a patrol van sets out after a while (or at once when one is near)
//   chase      the van is a car of the traffic (CityLife.drive) with a way of its own (CityRoute.js, by car), blue light and siren; the traffic makes room (`life.siren`)
//   stop       you stand still, on foot or in the car, and two officers get out and come to you
//   talk       a scene in the street like all the others (Encounters.js): what you say changes the fine. A stolen car stays behind
//   lost       out of sight for a while, or down into the U-Bahn: they give up. They have a description then, never a name: a report on your coat and hat (src/state/Memory.js), for 48 played minutes
//   known      a patrol that sees that coat on the street stops you for the old thing. Another coat or a cap, put on while nobody looks, helps: against strangers and the police, not against people who know you
//              Once: after that chase, lost or caught, the old thing is over (settle)
//   your car   when you got away in your own car they have written that down too (state/Cars.js, known): a patrol close by knows it, until you have it painted (roadmap 13d)
//   caught     only then it stands on your record with your name, and only then letters come (scene `police-letter`)
//   a talk     that was going on when the case began they let you finish, 90 seconds at most, and nothing runs on meanwhile. You cannot begin a chat to get rid of them (Encounters.at)
// Four levels (24 Dec 2026, roadmap 8e, LEVEL): one van · two · three and a road block · four and two road blocks. It goes up through what you do: driving off is level two, ramming vans, hurting more people
//   or worse is three and four. Never because time goes by. Out of sight they search a circle around the place where they saw you last (`radar`, drawn by CityMap): outside it you lose them soonest. Nobody ever shoots.
// A stolen car is reported by its owner after a while (NOTICED), seen or not: from then on every patrol that sees it knows it (`heat`). Once you have lost them it is over for that car (`cold`): the same theft never begins twice.
// One case at a time; more offences go on the same bill. Everything follows from what people can see, nothing from chance. Time never jumps.
// Looks: PoliceVan.js and people/PoliceOutfit.js. Now and then a patrol van drives along in the ordinary traffic (CityLife.spawnCar); it sees everything itself.
// Console: BerlinWalk3D.law().status(), .report('steal', x, z).
import { Walker } from '../people/Crowd.js';
import { route } from './CityRoute.js';
import { NAV } from './CityStream.js';
import { PoliceVan } from './PoliceVan.js';
import { child } from './CityBodies.js';
import { memory } from '../state/Memory.js';
import { regie } from '../systems/Regie.js';
import { FINES } from '../data/economy.js';
import { self } from '../state/Self.js';
import { cars } from '../state/Cars.js';
import { clock } from '../state/Clock.js';
const again = () => (self.name ? ` You again, ${self.name}.` : ' You again.');

const euro = c => `€${(c / 100).toFixed(2).replace('.00', '')}`, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), LEN = 5.15, MOST = FINES.level[1][2], HOLD = 90, FAR = 34;   // seconds they wait for you to finish a talk · metres from which a patrol knows a coat
// cents the first time and every next time · name on the bill · how heavy it weighs (a fact from 4 on: Memory.js) · what you read
const LAW = {
  steal: [12000, 12000, 'taking a car', -5, 'Somebody saw you take that car'],
  hit: [9000, 4000, 'knocking somebody down', -5, 'You knocked somebody down'],
  bump: [3500, 2000, 'riding into somebody', -2, 'You rode into somebody'],
  ram: [8000, 3000, 'driving into a police van', -4, 'That was a police van'],
  flee: [6000, 3000, 'driving off from the police', -4, 'You drove away from the police'],
  deal: [16000, 16000, 'selling what one may not sell', -5, 'Somebody saw what you sold'],
  dui: [25000, 40000, 'driving in that state', -5, 'Somebody has seen how you drive'],
  fled: [0, 0, 'not being where you should be', -5, 'Somebody knows where you should be'],
  fight: [12000, 5000, 'hitting somebody', -6, 'You hit somebody'],
  armed: [24000, 9000, 'hitting somebody with a thing', -8, 'You hit somebody, and not with your hand'],
  shot: [45000, 15000, 'a gun in the street, even if it only makes a noise', -9, 'Somebody has seen a gun in your hand'],
  carry: [9000, 9000, 'what you had with you', -2, 'They wanted to look into your bag'],
  art: [90000, 40000, 'a painting that does not belong to you', -10, 'The alarm of the museum is ringing in every police station'],
  coup: [55000, 25000, 'other people’s change', -8, 'Somebody has emptied a counting house. You smell of copper'],
  race: [15000, 5000, 'racing on a public road', -4, 'Somebody has reported the race'],
};
// vans · seconds out of sight before they give up, by car and on foot · metres around the last place where they search · road blocks · m/s from far away · part of your own speed when they are this close, metres · the bill (FINES in src/data/economy.js): cents at least, part of what you own above €500, cents at most
const bill = n => ({ fine: FINES.level[n][0], part: FINES.level[n][1], most: FINES.level[n][2] }), LEVEL = [null, { vans: 1, lose: [20, 14], area: 60, blocks: 0, top: 24, push: 0.84, close: 78, ...bill(1) }, { vans: 2, lose: [26, 20], area: 95, blocks: 0, top: 25.5, push: 0.86, close: 72, ...bill(2) }, { vans: 3, lose: [34, 26], area: 130, blocks: 1, top: 27, push: 0.89, close: 62, ...bill(3) }, { vans: 4, lose: [44, 32], area: 165, blocks: 2, top: 29, push: 0.92, close: 52, ...bill(4) }];
const UP = ['', '', '🚓 A second van is on its way', '🚧 They are closing the roads', '🚨 Every patrol in the district is looking for you'], NOTICED = 100, KNOWN = 480;   // seconds after the theft: the owner notices · and for how long everybody looks out for it
class Siren {   // the Martinshorn: a' and d'' in turn
  constructor(ac) { this.c = ac; const g = (this.g = ac.createGain()), f = ac.createBiquadFilter(); g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 2300; this.o = [1, 2.004].map((k, i) => { const o = ac.createOscillator(), v = ac.createGain(); o.type = i ? 'square' : 'sawtooth'; v.gain.value = i ? 0.25 : 0.7; o.connect(v).connect(f); o.start(); return [o, k]; }); f.connect(g).connect(ac.destination); this.t = 0; }
  set(d, dt) { this.t += dt; const hi = this.t % 1.46 > 0.73, now = this.c.currentTime; for (const [o, k] of this.o) o.frequency.setTargetAtTime((hi ? 585 : 440) * k, now, 0.008); this.g.gain.setTargetAtTime(d === null ? 0 : 0.085 / (1 + (d / 22) ** 1.7), now, 0.12); }
}
/** A look in words: that is all a stranger remembers. */
const COAT = { own: 'an ordinary jacket', white: 'a white shirt', navy: 'a navy jumper', jacket: 'a dark jacket', shirt: 'a red shirt', suit: 'a very good suit', coat: 'a long coat', leather: 'a leather jacket', parrot: 'a shirt with parrots', track: 'a tracksuit', loden: 'a green loden coat', rain: 'a yellow raincoat' }, HAT = { cap: ' and a cap', cw_hat: ' and a felt hat', schal: ' and a scarf' };
export const coat = l => { const [a, b] = String(l || 'own').split('|'); return (COAT[a] || 'a coat nobody forgets') + (HAT[b] || ''); };
export class CityPolice {
  /** o: { city, game, drive, life2, say, out() = get out of the car and give the thing you left, driving() } */
  constructor(o) { Object.assign(this, o); this.case = null; this.vans = []; this.seen = { t: 0, w: null }; this.stats = { cases: 0, caught: 0, lost: 0 }; }
  get E() { return this.life2(); }
  /** Somebody is after you, or on the way (Regie.js: chase). */
  get after() { const K = this.case; return !!K?.bill.length && K.phase !== 'back'; }
  // ── Who sees it ──
  clear(ax, az, bx, bz) { const S = this.city.stream, n = Math.ceil(Math.hypot(bx - ax, bz - az) / 2.5); for (let i = 1; i < n; i++) if (S.nav(ax + (bx - ax) * i / n, az + (bz - az) * i / n) === NAV.house) return false; return true; }
  /** Somebody who is looking your way now, or a patrol van in the street. */
  witness(x, z) {
    const now = performance.now(); if (now - this.seen.t < 260 && Math.hypot(x - this.seen.x, z - this.seen.z) < 2) return this.seen.w; let b = null, bd = 27; for (const c of this.city.life.cars) if (c.cop && Math.hypot(c.x - x, c.z - z) < 55 && this.clear(c.x, c.z, x, z)) b = c;
    if (!b) for (const [w, px, pz] of this.bodies.near(x, z, 27)) { const d = Math.hypot(px - x, pz - z); if (d > bd || child(w) || w.hurt || d > 6 && Math.cos(wrap(w.yaw - Math.atan2(x - px, z - pz))) < -0.2 || !this.clear(px, pz, x, z)) continue; bd = d; b = w; } this.seen = { t: now, x, z, w: b }; return b;
  }
  // ── The case ──
  /** → the entry on the bill, or null. by = the witness or the victim · text = what you read instead of the line in LAW. */
  report(kind, x, z, { by = null, old = null, text = '' } = {}) {
    if (globalThis.BerlinSpeedTest?.on) return null; if (this.case?.phase === 'back') this.close(); const L = LAW[kind], K = (this.case ||= { bill: [], t: 0, wait: 11, lost: 0, gone: 0, level: 1, more: [], blocks: [], next: 0, nextBlock: 0, phase: 'call', at: [x, z], seen: false, coat: memory.look(), talk0: this.E?.talk || null, held: 0 }); if (!K.bill.length) { this.stats.cases++; regie.took('danger'); } const again = K.bill.some(b => b.kind === kind), e = { kind, cents: L[again ? 1 : 0] }; if (kind === 'flee' && K.bill.filter(b => b.kind === 'flee').length > 1) return null; K.bill.push(e); K.at = [x, z]; K.lost = K.gone = 0; { const n = k => K.bill.filter(b => b.kind === k).length; this.raise(K, n('ram') > 2 || n('shot') || n('art') ? 4 : n('fled') || n('armed') || n('coup') ? 3 : n('ram') > 1 || n('hit') > 3 ? 3 : n('flee') || n('ram') || n('race') || n('hit') > 1 || n('fight') > 1 ? 2 : 1); }
    if (old) { e.fact = old; e.old = K.old = true; } else if (Math.abs(L[3]) > 3 && !again) { e.fact = memory.report(kind, L[3], { look: K.coat }); this.say(text || `👎 ${L[4]}`); } else this.E?.rep(again ? -1 : L[3], again ? '' : L[4]);
    if (by && 'cop' in by) K.wait = Math.min(K.wait, K.t + 1); else if (by && kind === 'steal') { by.phone = true; by.target = null; by.face = Math.atan2(x - by.pos.x, z - by.pos.z); setTimeout(() => { if (by.fig && this.case === K && !this.E?.talk) { by.bubbleName ||= ''; this.E.shout(by, ['“Hallo, Polizei? Somebody is stealing a car here!”', '“Eins-eins-null … ja, right now, in front of me!”', '“That is not your car! I am calling the police!”'][by.seed % 3]); } }, 900); for (const p of this.city.life.people) if (p.w === by) p.rest = 9; } return e;
  }
  /** More of them. Never down again: a case ends, it does not shrink. */
  raise(K, n) { if (n <= K.level) return; K.level = n; K.next = Math.min(K.next, K.t + 1.5); this.stats.most = Math.max(this.stats.most || 1, n); if (!/back|talk/.test(K.phase)) this.say(UP[n]); }
  get cents() { const K = this.case, L = LEVEL[K?.level || 1]; const sum = Math.min(MOST, (K?.bill || []).reduce((s, b) => s + b.cents, 0)), own = globalThis.BerlinStreet?.balance?.() || 0; return sum && Math.min(L.most, Math.round((Math.max(L.fine, sum) + Math.max(0, own - FINES.free) * L.part) / 500) * 500); }
  /** The person on the ground says it is all right. */
  forgive(e) { const K = this.case; if (e?.fact) memory.mend(e.fact); this.E?.rep(3, 'You stopped and helped'); if (!K || !e) return; K.bill = K.bill.filter(b => b !== e); if (!K.bill.length && !/stop|talk/.test(K.phase)) this.close('They called it off'); }
  close(text = '') { const K = this.case; if (!K) return; this.case = null; if (K.o) this.E?.drop(K.o.key); if (K.c) this.home(K.c); this.stand(K); this.city.life.siren = this.city.life.sirens = null; if (text) this.say(text); this.chip(); }
  /** They cannot find you any more. */
  escape(text) { const K = this.case; if (!K) return; this.stats.lost++; this.settle(K); { const D = this.drive(), q = D.kind === 'car' ? D : D.left; if (q?.hot) q.cold = true; } { const D = this.drive(), f = D.mine && memory.wanted(K.coat); if (f && K.seen) { cars.known(D.mine.c, f.i); setTimeout(() => this.say('📋 They have written down what your car looks like · another colour would help'), 5000); } } this.onLost?.(); regie.over('danger'); this.close(memory.wanted(K.coat) ? `${text} · but they have a description: ${coat(K.coat)}` : text); }
  /** One deed is one chase and at most one more: of everything on the bill only the heaviest new thing stays as a description, and an old one they came back for is closed. */
  settle(K) { const F = K.bill.map(b => b.fact).filter(Boolean), keep = K.bill.filter(b => b.fact?.r && !b.old && b.kind !== 'flee').map(b => b.fact).sort((a, b) => a.w - b.w)[0] || null; if (keep || K.old) memory.settle(K.coat, F, keep); }
  letter(cents) { this.E?.later({ s: 'police-letter', in: 2, days: 40, data: { cents } }); }

  // ── The van ──
  /** Where a van can come from: a street out of your sight. */
  origin(x, z, ex = x, ez = z) { const L = []; for (const [t] of this.city.life.lists) if (t.d < 260) for (const e of t.edges || []) if (e.cls < 9) for (let i = 1; i < e.p.length; i++) { const [a, b] = e.p[i], d = Math.hypot(a - x, b - z); if (d < 95 || d > 250 || this.city.stream.nav(a, b) !== NAV.road) continue; const q = Math.hypot(a - ex, b - ez); if (q < 80) continue; L.push([Math.abs(d - 140) + (e.cls > 6 ? 60 : 0) + (q < 130 && this.clear(a, b, ex, ez) ? 200 : 0), a, b]); } return L.sort((p, q) => p[0] - q[0]); }
  /** Points to drive along, in the middle of the road rather than in the lane, and never off the street. */
  line(P) { const S = this.city.stream, L = P.q.map(([x, z, , mx, mz]) => [mx + (x - mx) * 0.4, mz + (z - mz) * 0.4]); while (L.length > 2) { const [a, b] = L.at(-1), n = S.nav(a, b); if (n === NAV.road || n < 0) break; L.pop(); } return L; }
  async send(x, z) { const K = this.case; if (K.busy) return; K.busy = true; try { const c = await this.call(K, x, z); if (c && this.case === K) K.c = c; else if (this.case === K) K.wait = K.t + 4; } finally { K.busy = false; } }
  /** A patrol that is close already, or a van from out of your sight, on its way to where they last saw you. n = the how manieth: they come from different sides. → the car or null */
  async call(K, x, z, n = 0) {
    const life = this.city.life, [ax, az] = K.sees === false ? K.at : [x, z], own = [K.c, ...K.more, ...K.blocks.flatMap(b => b.vans)], near = life.cars.find(c => c.cop && !c.crash && !own.includes(c) && Math.hypot(c.x - x, c.z - z) < 260); if (near) { Object.assign(near, { vmax: 18, edge: null, siren: true, path: [[near.x, near.z]], k: 1, asked: 0, goal: null }); return near; }
    for (const [, a, b] of this.origin(ax, az, x, z).slice(0, 60).filter((_, i) => i % 12 === n * 5 % 12)) { const P = await route(a, b, ...K.at, 'car'); if (this.case !== K) return null; if (!P || P.l.at(-1) > 620) continue; const L = this.line(P); if (L.length < 2) continue; const c = { n: 'car_van', col: '#eeeeea', cop: true, siren: true, seed: 77 + n * 13, edge: null, path: L, k: 1, v: 11, vmax: 18, stuck: 0, h: { len: LEN }, x: L[0][0], z: L[0][1], a: Math.atan2(L[1][1] - L[0][1], L[1][0] - L[0][0]), goal: [...K.at], asked: performance.now() }; if (life.cars.some(o => Math.hypot(o.x - c.x, o.z - c.z) < 9)) continue; life.cars.push(c); return c; } return null;
  }
  /** A new way for one of them. */
  async steer(K, c, goal = [...K.at]) {
    if (c.busy || c.crash) return; c.busy = true; c.asked = performance.now(); try { const P = await route(c.x, c.z, ...goal, 'car', c.a); if (this.case !== K || !c.siren || !P) return; const L = this.line(P), f = p => (p[0] - c.x) * Math.cos(c.a) + (p[1] - c.z) * Math.sin(c.a); while (L.length > 1 && Math.hypot(L[0][0] - c.x, L[0][1] - c.z) < 7 && f(L[0]) < 2) L.shift(); c.path = [[c.x, c.z], ...L]; c.k = 1; c.edge = null; c.done = false; c.goal = goal; } finally { c.busy = false; }
  }
  /** How fast they come: quicker than you from far away, but close behind you they keep a distance, a little more of it with every bend. That is your chance. */
  pace(K, d, v) { const L = LEVEL[K.level]; return K.sees && v > 4 && d < L.close ? Math.min(L.top, Math.max(6, v * L.push)) : L.top; }
  /** The nearest point in the middle of a street: a van does not aim for a front garden. */
  road(x, z) { let b = [x, z], bd = 45; for (const [t] of this.city.life.lists) if (this.city.stream.dist(t.i, t.j, x, z) < 45) for (const e of t.edges || []) if (e.cls < 8) for (let i = 1; i < e.p.length; i++) { const [ax, az] = e.p[i - 1], dx = e.p[i][0] - ax, dz = e.p[i][1] - az, q = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(x - ax - dx * q, z - az - dz * q); if (d < bd) { bd = d; b = [ax + dx * q, az + dz * q]; } } return b; }
  /** Where you will be in t seconds, if you go on like this. */
  soon(x, z, D, v, t) { return D.kind && v > 3 ? this.road(x + Math.cos(D.a ?? 0) * D.v * t, z + Math.sin(D.a ?? 0) * D.v * t) : [x, z]; }
  // ── The others ──
  /** Where they look for you when nobody sees you: here and there in the circle. */
  hunch(K, i) { const n = Math.floor(K.gone / 8) + i * 3, a = n * 2.4 + i, r = LEVEL[K.level].area * (0.35 + (n * 0.37) % 0.6); return [K.at[0] + Math.cos(a) * r, K.at[1] + Math.sin(a) * r]; }
  others(K, x, z, D, v) {
    const L = LEVEL[K.level], { life } = this.city, now = performance.now(), chase = K.phase === 'chase', car = D.kind === 'car'; K.more = K.more.filter(c => life.cars.includes(c));
    for (const [i, c] of [...K.more].entries()) {
      const d = Math.hypot(c.x - x, c.z - z); if (d > 330) { c.dead = true; K.more.splice(K.more.indexOf(c), 1); continue; } if (c.crash) continue; if (!chase) { c.halt = d < 45; c.vmax = 9; continue; }
      const still = K.sees && v < 1.3; c.halt = still && d < 17; c.vmax = still ? Math.min(L.top, Math.max(2.5, (d - 12) * 0.75)) : this.pace(K, d, v); const t = d > 45 && K.level > 2 ? 3 + i * 3 : 1, end = c.path.length - c.k < 3, late = now - (c.asked || 0); if (c.stuck < 9 && late < (end ? 900 : 2400 + i * 450)) continue; const goal = K.sees ? this.soon(x, z, car ? D : {}, v, t) : this.road(...this.hunch(K, i + 1)), off = c.goal ? Math.hypot(c.goal[0] - goal[0], c.goal[1] - goal[1]) : 99;   // they do not all drive behind you: these go where you will be
      if (c.stuck > 9 || off > 25 || c.done) { c.stuck = 0; void this.steer(K, c, goal); }
    }
    if (!chase) return; if (K.more.length < L.vans - 1 && K.t > K.next && !K.calling) { K.next = K.t + 5; K.calling = true; this.call(K, x, z, K.more.length + 1).then(c => { if (c && this.case === K) K.more.push(c); else if (c) this.home(c); }).catch(e => console.error('[City] patrol', e)).finally(() => { K.calling = false; }); }
    // whoever is closest does the talking
    const c = K.c, d = Math.hypot(c.x - x, c.z - z); if (!c.halt && !K.still || c.crash) for (const q of K.more) if (!q.crash && Math.hypot(q.x - x, q.z - z) + (c.crash ? 0 : 14) < d) { K.more[K.more.indexOf(q)] = c; K.c = q; K.best = 1e9; q.halt = false; break; }
  }
  // ── Road blocks ──
  /** Along the street you are on, straight ahead: a place between a and b metres away. → [x, z, direction] or null */
  ahead(x, z, a, from = 170, to = 290) {
    const life = this.city.life, ux = Math.cos(a), uz = Math.sin(a); let b = null, bd = 16; for (const [t] of life.lists) if (t.d < 25) for (const e of t.edges || []) if (e.cls < 7) for (let i = 1; i < e.p.length; i++) { const [ax, az] = e.p[i - 1], [bx, bz] = e.p[i], dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1, k = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (l * l))), d = Math.hypot(x - ax - dx * k, z - az - dz * k), c = (dx * ux + dz * uz) / l; if (d < bd && Math.abs(c) > 0.75) { bd = d; b = { e, i: c > 0 ? i : i - 1, dir: c > 0 ? 1 : -1 }; } } if (!b) return null;
    const N = life.network(); let { e, i, dir } = b, px = x, pz = z, s = 0; for (let n = 0; n < 90; n++) {
      const [qx, qz] = e.p[i], l = Math.hypot(qx - px, qz - pz) || 0.01, vx = (qx - px) / l, vz = (qz - pz) / l; for (let f = Math.max(0, from - s); f < l && s + f < to; f += 8) { const mx = px + vx * f, mz = pz + vz * f; if (this.city.stream.nav(mx, mz) === NAV.road && f > 3 && l - f > 3 && (s + f > 205 || !this.clear(mx, mz, x, z))) return [mx, mz, Math.atan2(vz, vx)]; } s += l; if (s > to) return null; px = qx; pz = qz;
      const nx = i + dir; if (nx >= 0 && nx < e.p.length) { i = nx; continue; } let o = null, od = 0.6; for (const [f, k] of N.get(e.ids[i]) || []) for (const d of [1, -1]) { const q = f.p[k + d]; if (!q || f === e || f.cls > 6) continue; const m = Math.hypot(q[0] - px, q[1] - pz) || 1, c = ((q[0] - px) * vx + (q[1] - pz) * vz) / m - f.cls * 0.01; if (c > od) { od = c; o = { e: f, i: k + d, dir: d }; } } if (!o) return null; ({ e, i, dir } = o);
    } return null;
  }
  block(K, x, z, a) {
    const q = this.ahead(x, z, a); if (!q) return false; const [mx, mz, dir] = q, S = this.city.stream, life = this.city.life, nx = -Math.sin(dir), nz = Math.cos(dir), side = s => { let r = 0; while (r < 13 && S.nav(mx + nx * s * (r + 0.5), mz + nz * s * (r + 0.5)) === NAV.road) r += 0.5; return r; }, l = side(-1), r = side(1), W = l + r; if (W < 4.5 || life.cars.some(c => Math.hypot(c.x - mx, c.z - mz) < 10) || K.blocks.some(b => Math.hypot(b.x - mx, b.z - mz) < 120)) return false;
    const mid = (r - l) / 2, at = W < 8.5 ? [mid] : [mid - Math.min(W / 4, 3.4), mid + Math.min(W / 4, 3.4)], vans = at.map((v, i) => ({ n: 'car_van', col: '#eeeeea', cop: true, siren: true, block: true, done: true, seed: 90 + i, edge: null, path: [[mx, mz]], k: 1, v: 0, vmax: 0, stuck: 0, h: { len: LEN }, x: mx + nx * v + Math.cos(dir) * i * 1.4, z: mz + nz * v + Math.sin(dir) * i * 1.4, a: dir + (i ? -1 : 1) * Math.PI / 2 }));   // across the road, with a gap at the kerb for whoever dares
    life.cars.push(...vans); K.blocks.push({ x: mx, z: mz, dir, vans, key: `x:block${Math.round(K.t * 10)}`, near: false }); this.stats.blocks = (this.stats.blocks || 0) + 1; return true;
  }
  /** Road blocks come and go; two officers stand behind each of them. */
  roads(K, x, z, D, v) {
    const L = LEVEL[K.level]; for (const b of [...K.blocks]) { const d = Math.hypot(b.x - x, b.z - z), past = (b.x - x) * Math.cos(D.a || 0) + (b.z - z) * Math.sin(D.a || 0) < 0; if (d > 320 || past && d > 110) { this.unblock(b); K.blocks.splice(K.blocks.indexOf(b), 1); K.nextBlock = K.t + 8; } else if (!b.near && d < 150 && this.E) { b.near = true; const c = Math.cos(b.dir), s = Math.sin(b.dir), o = this.E.add(b.key, { label: '', cast: [-1, 1].map(i => ({ k: i < 0 ? 'polizei_k' : 'polizei_f', seed: 20 + i, at: [i * 1.7, 0], still: true, name: 'Polizei' })) }, { x: b.x + c * 5.5, z: b.z + s * 5.5, yaw: Math.atan2(-c, -s) }, { fixed: true }); o.called = true; for (const w of o.cast) w.officer = true; } }
    if (K.phase === 'chase' && K.sees && D.kind === 'car' && v > 5 && K.blocks.length < L.blocks && K.t > K.nextBlock) K.nextBlock = K.t + (this.block(K, x, z, D.a) ? 14 : 2.5);
  }
  unblock(b) { this.E?.drop(b.key); for (const c of b.vans) if (this.city.life.cars.includes(c)) { c.block = false; this.home(c); } }
  /** Everybody but the first van goes back to work. */
  stand(K) { for (const c of K.more) if (this.city.life.cars.includes(c)) this.home(c); for (const b of K.blocks) this.unblock(b); K.more = []; K.blocks = []; }
  // ── A stolen car, afterwards ──
  /** Nobody is after you yet. When the owner has noticed, every patrol that sees the car knows it. */
  heat(x, z) {
    const D = this.drive(), life = this.city.life, now = performance.now(), age = D.kind === 'car' && D.hot && !D.cold ? (now - (D.since ??= now)) / 1000 : 0, on = age > NOTICED && age < NOTICED + KNOWN; life.alert = on; if (!on) return; if (this.warned !== D.since) { this.warned = D.since; this.say('📻 This car has been reported stolen · stay away from patrols'); } if (now - (this.looked || 0) < 400) return; this.looked = now; for (const c of life.cars) if (c.cop && !c.crash && Math.hypot(c.x - x, c.z - z) < 48 && this.clear(c.x, c.z, x, z)) { this.report('steal', x, z, { by: c, text: '🚓 They have recognised the car' }); return; }
  }
  /** Your own car, and somebody wrote it down. */
  plates(x, z) {
    const D = this.drive(), c = D.mine?.c, now = performance.now(); if (!c || now - (this.peek2 || 0) < 600) return; this.peek2 = now; const near = r => this.city.life.cars.find(q => q.cop && !q.crash && !q.block && Math.hypot(q.x - x, q.z - z) < r && this.clear(q.x, q.z, x, z)); if (c.tune?.glow && this.glowed !== c.id && near(22)) { this.glowed = c.id; this.say('🚓 „Schön bunt.“ They look at the light under your car, then at each other'); }
    if (!c.known || now < (this.calm || 0)) return; const f = memory.open(c.known); if (!f) return cars.unknown(c); if (this.E?.talk || !regie.may('danger')) return; const q = near(30); if (!q) return; this.calm = now + 3e5; this.report(LAW[f.k] ? f.k : 'steal', x, z, { by: q, old: f }); this.say('🚓 They know this car');
  }
  /** Nobody is after you, but a patrol looks out of the window: is that the coat from the report? */
  known(x, z) {
    const now = performance.now(); if (now - (this.peek || 0) < 500 || now < (this.calm || 0)) return; this.peek = now; const f = memory.wanted(), E = this.E; if (!f || E?.talk || this.drive().kind === 'car' || !regie.may('danger')) return; const c = this.city.life.cars.find(q => q.cop && !q.crash && !q.block && Math.hypot(q.x - x, q.z - z) < FAR && this.clear(q.x, q.z, x, z)); if (!c) return;
    this.calm = now + 3e5; this.report(LAW[f.k] ? f.k : 'steal', x, z, { by: c, old: f }); this.say(`🚓 They slow down. Somebody has described ${coat(f.l)}`);
  }
  /** You put on something else. While they see you it changes nothing. */
  changed(K) { const l = memory.look(); if (l === K.coat) return; K.coat = l; if (K.sees) return this.say('🧥 They have just watched you change'); K.lost += LEVEL[K.level].lose[1] * 0.6; this.say('🧥 They are looking for somebody in another coat'); }
  /** You were in the middle of a talk when it began: they wait at the kerb, 90 seconds at most, and nothing runs on. → true while they wait */
  hold(K, dt) {
    const T = this.E?.talk; if (!T || T.o.key === 'x:police') { if (K.talk0) { K.talk0 = null; for (const c of [K.c, ...K.more]) if (c) c.halt = false; } return false; } if ((K.held += dt) > HOLD) { this.say('🚓 „Entschuldigung. Das kann warten, wir nicht.“'); this.E.interrupt(); return false; }
    for (const c of [K.c, ...K.more]) if (c) c.halt = Math.hypot(c.x - this.at()[0], c.z - this.at()[1]) < 40; this.noise(null, dt); this.chip(K.c ? 'They let you finish your sentence' : '', K.level); return true;
  }
  /** Back into the ordinary traffic. */
  home(c) {
    c.siren = false; c.dodge = 0; c.goal = null; c.done = false; c.halt = false; c.vmax = 11; c.stuck = 0; let b = null, bd = 60; for (const [t] of this.city.life.lists) if (t.d < 300) for (const e of t.edges || []) if (e.cls < 9) for (let i = 0; i < e.p.length; i++) { const dx = e.p[i][0] - c.x, dz = e.p[i][1] - c.z, d = Math.hypot(dx, dz) + ((dx * Math.cos(c.a) + dz * Math.sin(c.a)) < 0 ? 25 : 0); if (d < bd && (i < e.p.length - 1 || !e.one)) { bd = d; b = [e, i, i < e.p.length - 1 ? 1 : -1]; } } if (!b) { c.dead = true; return; }
    if (!b[0].one && b[1] > 0 && b[1] < b[0].p.length - 1) { const [e, i] = b, q = e.p[i + 1]; if ((q[0] - e.p[i][0]) * Math.cos(c.a) + (q[1] - e.p[i][1]) * Math.sin(c.a) < 0) b[2] = -1; } c.edge = b; c.path = [[c.x, c.z]]; c.k = 0; this.city.life.route(c);
  }
  // ── Every frame, before the traffic moves ──
  /** o: { riding, up (roof, platform, flying) } */
  update(dt, x, z, o) {
    const K = this.case, life = this.city.life; if (!K) { this.noise(null, dt); if (o.riding || o.up) life.alert = false; else { this.heat(x, z); if (!this.case) this.known(x, z); if (!this.case) this.plates(x, z); } return; } life.alert = false; if (K.phase !== 'talk' && K.phase !== 'back') { if (this.hold(K, dt)) return; this.changed(K); } K.t += dt; const D = this.drive(), car = D.kind === 'car', v = D.kind ? D.speed : 0; if (K.c && !life.cars.includes(K.c)) { K.c = K.phase === 'chase' && K.more.shift() || null; if (!K.c) K.wait = K.t + 3; if (K.phase === 'back') return this.close(); if (K.o) this.E.drop(K.o.key); K.o = null; if (!K.c) K.phase = 'call'; }
    if (K.t > 240 && K.phase !== 'talk' && (K.level < 2 || !K.sees && K.t > 420)) return this.escape('The police have given up');
    if (!K.c && K.t < K.wait + 1 && !o.riding && !o.up) K.at = [x, z];   // whoever called tells them on the phone which way you go
    if (!K.c) { life.siren = null; this.noise(null, dt); if (K.t > K.wait) { if (Math.hypot(K.at[0] - x, K.at[1] - z) > 260) return this.escape('The police came too late'); void this.send(x, z); } return this.chip(K.bill.length && K.t > 2 ? 'Somebody is calling the police' : ''); }
    const L = LEVEL[K.level]; if (K.phase === 'call') K.phase = 'chase'; this.others(K, x, z, D, v); this.roads(K, x, z, D, v); const c = K.c, d = Math.hypot(c.x - x, c.z - z); if (d > 340 && K.phase !== 'back') { if (K.level < 2) return this.escape('You have lost them'); if (!c.block) { c.dead = true; return; } }
    // they look out of the windscreen, not through the back doors; at night less far. Once they have lost you, you are a car like any other until they are close
    life.siren = c.siren ? c : null; life.sirens = [c, ...K.more].filter(q => q.siren && !q.halt); if ((K.look = (K.look || 0) - dt) <= 0) { K.look = 0.35; const night = (globalThis.BerlinRender?.daylight < 0.3 ? 0.85 : 1) * (K.seen && K.gone > 1 ? 34 + K.level * 5 : 80), eye = q => { const dx = x - q.x, dz = z - q.z, r = Math.hypot(dx, dz); return r < night && (r < 22 || q.block || (dx * Math.cos(q.a) + dz * Math.sin(q.a)) / r > 0.2) && (r < 10 || this.clear(q.x, q.z, x, z)); }; K.sees = !o.riding && !o.up && (eye(c) || K.more.some(eye) || K.blocks.some(b => b.vans.some(eye))); if (!K.sees && K.o) for (const w of K.o.cast) if (Math.hypot(w.pos.x - x, w.pos.z - z) < 40 && this.clear(w.pos.x, w.pos.z, x, z)) K.sees = true; }
    if (K.sees) { K.at = [x, z]; K.lost = K.gone = 0; K.seen = true; } else if (!K.busy) { K.gone += dt; if (K.seen && K.gone < 1 && !o.riding && !o.up) K.at = [x, z]; const far = Math.hypot(K.at[0] - x, K.at[1] - z), big = K.level > 1; K.lost += dt * (far > this.reach(K) ? 1 : c.done ? (big ? 0.55 : 1) : far > 45 ? (big ? 0.45 : 0.8) : 0.12); }   // they only really lose you when you are not where they last saw you, or when they have been there
    this.noise(c.siren && K.phase === 'chase' ? Math.min(d, ...K.more.map(q => Math.hypot(q.x - x, q.z - z))) : null, dt);
    if (K.phase === 'chase') {
      const T = L.lose[car ? 0 : 1]; if (K.lost > T) return this.escape(K.seen ? 'You have lost them' : 'The police found nobody');
      const now = performance.now(), end = K.sees && v > 3 && c.path.length - c.k < 4, late = now - (c.asked || 0); if (late > (end ? 700 : 1700)) { const goal = !K.sees && K.level > 1 && c.done ? this.road(...this.hunch(K, 0)) : K.sees && car && d < 140 ? this.soon(x, z, D, v, 1.2) : K.at, moved = c.goal ? Math.hypot(c.goal[0] - goal[0], c.goal[1] - goal[1]) : 99; if (moved > 12 || late > 9000 && c.done && !K.sees) void this.steer(K, c, [...goal]); }
      // standing still, or on foot: they stop and get out
      c.vmax = K.sees && v < 1.3 ? Math.min(L.top, Math.max(2.5, (d - 10) * 0.75)) : this.pace(K, d, v);
      const wait = K.sees && v < 1.3; K.best = wait ? Math.min(K.best ?? 1e9, d) : 1e9; const reach = K.best < 60 && d > K.best + 2 ? 62 : D.kind ? 17 : 27; if (wait && d < reach) {   // the road leads away from you again: this is as close as they get, the rest they walk
        K.still = (K.still || 0) + dt; if (K.still > (D.kind ? 0.8 : 0.2)) c.halt = true; if (c.halt && c.v < 0.4 && !c.crash && !this.E.talk) this.outOfVan(K, x, z); } else { K.still = 0; c.halt = false; if (K.sees && D.kind && (d < 24 || K.told && v > 4)) { K.tail = (K.tail || 0) + dt; if (!K.told) { K.told = true; this.say('🚓 „Fahren Sie bitte rechts ran!“ · Stop to talk to them, or drive on'); } if (K.tail > 13) { K.tail = -30; this.report('flee', x, z); } } }
      if (c.stuck > 3 && c.v < 0.4 && K.sees && d < 55 && v < 1.3 && !this.E.talk) this.outOfVan(K, x, z); else if (c.stuck > 14) { c.stuck = 0; void this.steer(K, c); }
      return this.chip(K.lost > 4 ? `Looking for you · ${Math.ceil(T - K.lost)} s` : !K.sees ? (K.seen ? 'Out of sight · keep going' : 'On the way') : D.kind ? 'Pull over' : 'They have seen you', K.level);
    }
    if (K.phase === 'stop') this.approach(K, dt, x, z, D, v); else if (K.phase === 'mount') { K.m -= dt; if (K.m < 0 || (K.o?.cast || []).every(w => !w.target)) { if (K.o) this.E.drop(K.o.key); K.o = null; K.phase = 'chase'; c.halt = false; c.asked = 0; c.goal = null; } } else if (K.phase === 'back') { K.back -= dt; const W = K.o?.cast || [], all = W.every(w => !w.target); if (K.back < 0 || all && K.back < 6.5) this.close(); }
    if (this.case) this.chip(K.phase === 'back' ? '' : K.phase === 'mount' ? 'Back in the van' : 'Polizeikontrolle', K.phase === 'back' ? 0 : K.level);
  }
  /** The circle in which they look for you grows a little while they find nothing. */
  reach(K) { return LEVEL[K.level].area * (1 + Math.min(0.5, K.gone / 50)); }
  /** For the map: where they are, whether they see you, and the circle when they do not. */
  radar() { const K = this.case; if (!K || !K.bill.length || K.phase === 'back') return null; const V = [K.c, ...K.more, ...K.blocks.flatMap(b => b.vans)].filter(Boolean); return { level: K.level, sees: !!K.sees, vans: V, area: K.c && !K.sees && K.phase === 'chase' ? { x: K.at[0], z: K.at[1], r: this.reach(K) } : null }; }
  door(c, i) { const k = Math.cos(c.a), s = Math.sin(c.a), u = 0.75, v = (i ? -1 : 1) * 1.55; return [c.x + k * u - s * v, c.z + s * u + k * v]; }
  outOfVan(K, x, z) {
    const c = K.c, E = this.E, [ax, az] = this.door(c, 0), yaw = Math.atan2(x - c.x, z - c.z), pair = [['polizei_m', 'polizei_f'], ['polizei_k', 'polizei_f'], ['polizei_f', 'polizei_m']][this.stats.cases % 3], law = this; c.halt = true; K.phase = 'stop'; K.t0 = K.t; K.d0 = Math.hypot(x - ax, z - az); K.near = false;
    K.o = E.add('x:police', { talk: ctx => law.talk(ctx), left: () => law.ran(), label: 'Polizei', reach: 3.4, cast: [0, 1].map(i => ({ k: pair[i], seed: 5 + i, at: [0, 0], still: true, name: i ? 'Polizei' : { polizei_m: 'PM Krüger', polizei_f: 'POM Yıldız', polizei_k: 'PM Mensah' }[pair[0]] })) }, { x: ax, z: az, yaw }, { fixed: true }); K.o.called = true; K.o.cast.forEach((w, i) => { const q = this.door(c, i); w.pos.x = q[0]; w.pos.z = q[1]; w.officer = true; w.yaw = w.face = yaw; });
  }
  /** The two officers come to you: to the window of the car, or to where you stand. */
  approach(K, dt, x, z, D, v) {
    const [a, b] = K.o.cast; let spot; if (D.kind === 'car') { const k = Math.cos(D.a), s = Math.sin(D.a), side = Math.sign(-(a.pos.x - D.x) * s + (a.pos.z - D.z) * k) || 1; spot = [D.x + k * 0.35 - s * side * 1.6, D.z + s * 0.35 + k * side * 1.6]; } else { const d = Math.hypot(a.pos.x - x, a.pos.z - z) || 1; spot = [x + (a.pos.x - x) / d * 1.7, z + (a.pos.z - z) / d * 1.7]; }
    const d = Math.hypot(a.pos.x - spot[0], a.pos.z - spot[1]), look = w => { w.home = w.face = Math.atan2(x - w.pos.x, z - w.pos.z); }; a.pace = d > 5 ? 5 : 1.7; if (d > 0.45) a.to(...spot); else { a.target = null; look(a); } const e = Math.hypot(a.pos.x - x, a.pos.z - z) || 1, back = [a.pos.x + (a.pos.x - x) / e * 0.7 - (a.pos.z - z) / e * 1.1, a.pos.z + (a.pos.z - z) / e * 0.7 + (a.pos.x - x) / e * 1.1]; b.pace = a.pace; if (Math.hypot(b.pos.x - back[0], b.pos.z - back[1]) > 0.7) b.to(...back); else { b.target = null; look(b); } K.o.x = a.pos.x; K.o.z = a.pos.z; if (d < 9) K.near = true;
    if (d < 0.9 && v < 1.2 && !this.E.talk) { K.phase = 'talk'; this.stats.caught++; this.E.begin(K.o); return; }
    if (d > Math.max(32, K.d0 + 8) || D.kind && v > 4 && d > 7 || K.t - K.t0 > 26) this.ran(d > 12 || v > 2);
  }
  /** You did not wait for them. */
  ran(away = true) { const K = this.case; if (!K || /back|mount/.test(K.phase)) return; const [x, z] = this.at(); if (K.near && away) this.report('flee', x, z); K.o?.cast.forEach((w, i) => { w.pace = 5; w.to(...this.door(K.c, i)); }); K.phase = 'mount'; K.best = null; K.m = 3.5; K.near = false; K.still = 0; K.tail = 0; K.told = true; }
  // ── What they say ──
  async talk(c) {
    const K = this.case; if (!K) return; const drove = this.drive().kind || (performance.now() - (this.drive().left?.t || -1e9) < 6e4 ? 'car' : ''), high = globalThis.BerlinStory?.habits; if (K.bill.length && drove && high?.unfit(drove) && !K.bill.some(b => b.kind === 'dui')) this.report('dui', ...this.at(), { by: { cop: true } }); if (!K.bill.length) { await c.ask('“All settled among yourselves already? Then we will not keep you. Schönen Tag noch.”', ['Goodbye']); return this.done(K); } const kinds = new Set(K.bill.map(b => b.kind)), known = memory.priors(), old = K.bill.some(b => b.fact && b.fact.day < clock.livedDay), sorry = known > 2 ? 0.9 : 0.75; let f = 1;
    if (K.level > 2) await c.ask(['“Three vans and a road block. My colleague had to put down his Currywurst. He is still talking about it.”', '“Half the district was out for you. I hope it was worth it, because now comes the paperwork.”'][K.level - 3], ['I am sorry']); else if (kinds.has('flee')) await c.ask('“So. Engine off, hands where I can see them. That was a very short holiday.”', ['Sorry. I panicked']);
    if (old) await c.ask(`“You match a description. ${coat(K.coat).replace(/^./, q => q.toUpperCase())}. We have read it out every morning this week.”`, ['Lots of people wear that', 'All right']);
    if (kinds.has('dui')) await high?.tube(c); if (kinds.has('steal')) {
      const a = await c.ask(`“Guten Tag, Polizei Berlin.${known > 1 ? again() : ''} Is this your car?”`, ['No. I took it', 'I only borrowed it', 'Of course it is mine']); if (a === 0) { f = sorry; await c.ask('“Well. That saves all of us an hour.”'); } else if (a === 1) await c.ask('“Borrowed. The owner used another word for it on the phone.”'); else if (self.lie('police', 'car', 0.12)) { f = 0.8; await c.ask('“Then you know the number plate by heart.” You do. You have been looking at it for half an hour. “Hm. And what does the owner say to that?”'); } else { f = 1.2; await c.ask('“Then you know the number plate by heart. … No? I thought so.”'); c.rep(-1); }
    } else if (kinds.has('race')) {
      const a = await c.ask(`“Guten Tag, Polizei Berlin.${known > 1 ? again() : ''} Who was winning?”`, ['I do not know what you mean', 'Me', 'Nobody. It was stupid']); if (a === 2) { f = sorry; await c.ask('“That is the first clever thing I have heard tonight.”'); } else if (a === 1) { f = 1.1; await c.ask('“Congratulations. The prize is a form with four pages.”'); } else await c.ask('“Four cars, one direction, two in the morning. Must be the U-Bahn replacement service.”');
    } else if (kinds.has('hit') || kinds.has('bump')) {
      const a = await c.ask(`“Guten Tag, Polizei Berlin.${known > 1 ? again() : ''} Back there somebody was lying on the ground because of you.”`, ['Are they all right?', 'They jumped in front of me', 'Say nothing']); if (a === 0) { f = sorry; await c.ask('“Bruises and a fright. You are both lucky.”'); } else if (a === 1 && self.lie('police', 'jump', 0.12)) { f = 0.85; await c.ask('“Jumped.” The two of them look at each other. “It is that sort of a street,” says the other one, and writes it down.'); } else if (a === 1) { f = 1.1; await c.ask('“Four people saw it. None of them saw anybody jump.”'); } else await c.ask('“That is your right. It does not make it cheaper.”');
    } else if (kinds.has('art')) { const a = await c.ask('“Guten Tag, Polizei Berlin. You have something under your arm that is four hundred years old.”', ['I was only going to clean it', 'You have caught me', 'Say nothing']); f = a === 1 ? sorry : 1; await c.ask(a === 1 ? '“That sentence I would like to have framed,” says the officer. “In a museum.”' : '“It goes back tonight. The night shift there is crying. Really crying, I mean.”');
    } else if (kinds.has('coup')) { const a = await c.ask('“Guten Tag, Polizei Berlin. Turn out your pockets, please.” Eleven euros forty roll across the pavement, all in five-cent pieces.', ['I was at the launderette', 'You have caught me', 'Say nothing']); f = a === 1 ? sorry : 1; await c.ask(a === 1 ? '“Good. Then nobody has to count tonight,” says the officer. She looks really relieved.' : '“We know a man who counts that,” says the officer. “He is standing in the Hussitenstraße and is crying into a bread roll.”');
    } else if (kinds.has('shot')) { const a = await c.ask('“HANDS! … Good. Slowly. Put it down. Kick it over here.” It slides across the pavement. She looks at it. “A blank gun,” she says, and breathes out for a long time.', ['I am sorry', 'It only makes a noise']); f = a ? 1.1 : sorry; await c.ask(a ? '“We do not know that until afterwards. Neither does anybody else in this street.”' : '“So am I. My colleague was at home already, in his slippers.”');
    } else if (kinds.has('fight') || kinds.has('armed')) { const a = await c.ask(`“Guten Tag, Polizei Berlin.${known > 1 ? again() : ''} You have been hitting people.”`, ['It got out of hand', 'He started it', 'Say nothing']); if (a === 0) { f = sorry; await c.ask('“It usually does. Next time put the hand in the pocket.”'); } else if (a === 1 && self.lie('police', 'fight', 0.15)) { f = 0.8; await c.ask('“That is what the other one says as well. One of you is right. We write down: both.”'); } else await c.ask(a === 1 ? '“Three people saw it. They all tell it the same way, which never happens.”' : '“As you like. The paper is patient.”');
    } else if (kinds.has('carry')) { f = 1; await c.ask('“You were in a hurry just now, when we wanted to look into the bag. Now we have even more time.”', ['All right']);
    } else if (kinds.has('deal')) { const a = await c.ask('“Guten Tag, Polizei Berlin. What have we got in the pocket?”', ['Tea', 'You have seen it', 'Say nothing']); f = a === 1 ? sorry : 1; await c.ask(a ? '“That is clear, at least.”' : '“Tea. In fourteen little bags. Are you expecting guests?”'); } else if (kinds.has('ram') || kinds.has('flee')) await c.ask('“Guten Tag, Polizei Berlin. That was our van.”', ['I am sorry']);
    const jail = globalThis.BerlinStory?.jail; if (kinds.has('fled') && jail) { await c.ask('“There is a bed in Moabit that misses you.”', ['All right']); jail.back(); memory.caught([...kinds], K.coat); regie.over('fine'); return this.done(K); } if (jail?.takes(K.level, [...kinds])) { await globalThis.BerlinStory?.guard?.strip(c, kinds); await high?.strip(c, kinds); if (kinds.has('coup')) globalThis.BerlinStory?.coup?.strip(); if (kinds.has('art')) globalThis.BerlinStory?.heist?.strip(); memory.caught([...kinds], K.coat); regie.over('fine'); await jail.arrest(c, K.level, [...kinds]); if (this.drive().kind) this.out(); return this.done(K); }
    const cents = Math.min(LEVEL[K.level].most, Math.round(this.cents * f / 500) * 500), names = [...kinds].map(k => LAW[k][2]), list = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names.at(-1) : names[0] || 'the trouble', now = Math.min(cents, Math.floor(c.money() / 1000) * 500), b = await c.ask(`“For ${list}: ${euro(cents)}.”`, [...(now >= 500 ? [now < cents ? `Pay ${euro(now)} now` : `Pay ${euro(cents)}`] : []), 'I have not got that on me']), paid = now >= 500 && b === 0 && c.pay(now, 'the fine') ? now : 0;   // never more than half of what you have at once
    if (paid) c.note(`🚓 Fine paid · ${euro(paid)}`); if (paid < cents) { await c.ask(paid ? '“The rest comes by letter. We are not monsters.”' : '“Then you will get a letter. It will not get any smaller on the way.”'); this.letter(paid ? cents - paid : Math.round(cents * 1.15 / 100) * 100); }
    await globalThis.BerlinStory?.guard?.strip(c, kinds); await high?.strip(c, kinds); if (kinds.has('coup')) globalThis.BerlinStory?.coup?.strip(); if (kinds.has('art')) globalThis.BerlinStory?.heist?.strip(); memory.caught([...kinds], K.coat); regie.over('fine'); if (known > 3) await c.ask('“That is number ' + (known + 1) + ' in four weeks. We have given you a folder of your own. It is green.”', ['Thank you, I think']);
    const hot = this.drive().kind === 'car' ? this.drive().hot : this.drive().left?.hot; if (hot && kinds.has('steal') || this.drive().kind === 'car' && (kinds.has('race') || kinds.has('dui'))) { await c.ask('“The car stays here. You go on by U-Bahn.”', ['All right']); this.out(); } else await c.ask('“Schönen Tag noch. And keep your eyes on the road.”', ['Goodbye']); this.done(K);
  }
  done(K) { if (this.case !== K) return; if (K.bill.length) memory.settle(K.coat, K.bill.map(b => b.fact).filter(Boolean)); K.phase = 'back'; K.back = 8; K.bill = []; K.o.cast.forEach((w, i) => { w.pace = 1.5; w.to(...this.door(K.c, i)); }); K.c.siren = false; this.city.life.siren = null; this.stand(K); }

  // ── What you see and hear ──
  /** After the traffic has moved. */
  draw(dt, x, z) { const L = this.city.life.cars.filter(c => c.cop && Math.hypot(c.x - x, c.z - z) < 260).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z)).slice(0, 5), K = this.case, own = K && K.phase !== 'back' ? [K.c, ...K.more, ...K.blocks.flatMap(b => b.vans)] : []; L.forEach((c, i) => (this.vans[i] ||= new PoliceVan(this.city.root)).put(c, dt, { blue: !!c.siren || own.includes(c), stop: own.includes(c) && K.sees })); for (let i = L.length; i < this.vans.length; i++) this.vans[i].hide(); }
  noise(d, dt) { if (d === null && !this.horn) return; try { if (!this.horn) { if (localStorage.getItem('berlin-engine') === '0') return; const AC = globalThis.AudioContext || globalThis.webkitAudioContext; this.ac = this.drive().ac || new AC(); this.ac.resume?.(); addEventListener('pointerdown', () => { if (this.ac.state !== 'running') this.ac.resume?.(); }); this.horn = new Siren(this.ac); } this.horn.set(d, dt); } catch { /* no sound */ } }
  /** The line on the left: what they are doing, and four lamps for how many of them there are. */
  chip(text = '', level = 1) {
    const key = text && `${level}${text}`; if (key === this.chipText) return; this.chipText = key; if (!this.el) { const hud = document.querySelector('#cleanHudV1'); if (!hud) { this.chipText = null; return; } const st = document.createElement('style'); st.textContent = '#blLaw{display:flex;align-items:center;gap:9px;min-height:30px;box-sizing:border-box;padding:4px 12px 4px 9px;border-radius:5px;background:#14171bee;color:#f6f4ec;box-shadow:0 2px 9px #0006;font:700 13px/1.25 var(--hudfont,"Helvetica Neue",Arial,sans-serif);max-width:min(320px,calc(100vw - 24px));font-variant-numeric:tabular-nums}#blLaw b{flex:none;display:flex;gap:3px}#blLaw i{flex:none;width:9px;height:14px;border-radius:2px;background:#323a48}#blLaw i.on{background:#2f6bff;animation:blLaw .9s steps(1) infinite}#blLaw i.on:nth-child(even){animation-delay:-.45s}@keyframes blLaw{0%,20%{background:#9fc0ff;box-shadow:0 0 9px 2px #2f6bff}10%,30%{background:#173a9c;box-shadow:none}}@media (prefers-reduced-motion:reduce){#blLaw i.on{animation:none}}'; document.head.append(st); this.el = document.createElement('div'); this.el.id = 'blLaw'; this.el.setAttribute('role', 'status'); this.el.innerHTML = '<b aria-hidden="true"><i></i><i></i><i></i><i></i></b><span></span>'; hud.append(this.el); }
    this.el.style.display = text ? 'flex' : 'none'; this.el.lastChild.textContent = text; [...this.el.firstChild.children].forEach((q, i) => { q.className = i < level ? 'on' : ''; });
  }
  /** You leave the city: into the U-Bahn, or somewhere else altogether. */
  sleep() { if (this.case) { if (this.case.phase === 'back' || !this.case.bill.length) this.close(); else this.escape('You have lost them underground'); } this.noise(null, 1); for (const v of this.vans) v.hide(); this.chip(); }
  status() { const K = this.case; return { ...this.stats, phase: K?.phase || null, level: K?.level || 0, more: K?.more.length || 0, blocks: K?.blocks.length || 0, cents: this.cents, bill: K?.bill.map(b => b.kind), van: K?.c ? [Math.round(K.c.x), Math.round(K.c.z), +K.c.v.toFixed(1)] : null, sees: !!K?.sees, lost: K ? +K.lost.toFixed(1) : 0, live: Walker.live.size }; }
}
