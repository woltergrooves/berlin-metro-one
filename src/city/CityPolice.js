// Berlin Life — CityPolice (23 Dec 2026, roadmap 8c): what happens when somebody sees you take a car, or when you knock somebody down.
//
//   report()   somebody saw it: a case is opened, your name in the Kiez suffers, a patrol van sets out after a while (or at once when one is near)
//   chase      the van is a car of the traffic (CityLife.drive) with a way of its own (CityRoute.js, by car), blue light and siren; the traffic makes room (`life.siren`)
//   stop       you stand still, on foot or in the car, and two officers get out and come to you
//   talk       a scene in the street like all the others (Encounters.js): what you say changes the fine. A stolen car stays behind
//   lost       out of sight for a while, or down into the U-Bahn: they give up. Knocked somebody down? Then a letter follows (scene `police-letter`)
// One case at a time; more offences go on the same bill. Everything follows from what people can see, nothing from chance. Time never jumps.
// Looks: PoliceVan.js and people/PoliceOutfit.js. Now and then a patrol van drives along in the ordinary traffic (CityLife.spawnCar); it sees everything itself.
// Console: BerlinWalk3D.law().status(), .report('steal', x, z).
import { Walker } from '../people/Crowd.js';
import { route } from './CityRoute.js';
import { NAV } from './CityStream.js';
import { PoliceVan } from './PoliceVan.js';
import { child } from './CityBodies.js';

const euro = c => `€${(c / 100).toFixed(2).replace('.00', '')}`, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), LEN = 5.15, MOST = 30000;
// cents the first time and every next time · name on the bill · your name in the Kiez · what you read
const LAW = {
  steal: [12000, 12000, 'taking a car', -4, 'Somebody saw you take that car'],
  hit: [9000, 4000, 'knocking somebody down', -5, 'You knocked somebody down'],
  bump: [3500, 2000, 'riding into somebody', -2, 'You rode into somebody'],
  ram: [8000, 3000, 'driving into a police van', -3, 'That was a police van'],
  flee: [6000, 3000, 'driving off from the police', -3, 'You drove away from the police'],
};
class Siren {   // the Martinshorn: a' and d'' in turn
  constructor(ac) { this.c = ac; const g = (this.g = ac.createGain()), f = ac.createBiquadFilter(); g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 2300; this.o = [1, 2.004].map((k, i) => { const o = ac.createOscillator(), v = ac.createGain(); o.type = i ? 'square' : 'sawtooth'; v.gain.value = i ? 0.25 : 0.7; o.connect(v).connect(f); o.start(); return [o, k]; }); f.connect(g).connect(ac.destination); this.t = 0; }
  set(d, dt) { this.t += dt; const hi = this.t % 1.46 > 0.73, now = this.c.currentTime; for (const [o, k] of this.o) o.frequency.setTargetAtTime((hi ? 585 : 440) * k, now, 0.008); this.g.gain.setTargetAtTime(d === null ? 0 : 0.085 / (1 + (d / 22) ** 1.7), now, 0.12); }
}
export class CityPolice {
  /** o: { city, game, drive, life2, say, out() = get out of the car and give the thing you left, driving() } */
  constructor(o) { Object.assign(this, o); this.case = null; this.vans = []; this.seen = { t: 0, w: null }; this.stats = { cases: 0, caught: 0, lost: 0 }; }
  get E() { return this.life2(); }
  // ── Who sees it ──
  clear(ax, az, bx, bz) { const S = this.city.stream, n = Math.ceil(Math.hypot(bx - ax, bz - az) / 2.5); for (let i = 1; i < n; i++) if (S.nav(ax + (bx - ax) * i / n, az + (bz - az) * i / n) === NAV.house) return false; return true; }
  /** Somebody who is looking your way now, or a patrol van in the street. */
  witness(x, z) {
    const now = performance.now(); if (now - this.seen.t < 260 && Math.hypot(x - this.seen.x, z - this.seen.z) < 2) return this.seen.w; let b = null, bd = 27; for (const c of this.city.life.cars) if (c.cop && Math.hypot(c.x - x, c.z - z) < 55 && this.clear(c.x, c.z, x, z)) b = c;
    if (!b) for (const [w, px, pz] of this.bodies.near(x, z, 27)) { const d = Math.hypot(px - x, pz - z); if (d > bd || child(w) || w.hurt || d > 6 && Math.cos(wrap(w.yaw - Math.atan2(x - px, z - pz))) < -0.2 || !this.clear(px, pz, x, z)) continue; bd = d; b = w; } this.seen = { t: now, x, z, w: b }; return b;
  }
  // ── The case ──
  /** → the entry on the bill, or null. by = the witness or the victim. */
  report(kind, x, z, { by = null } = {}) {
    if (globalThis.BerlinSpeedTest?.on) return null; if (this.case?.phase === 'back') this.close(); const L = LAW[kind], K = (this.case ||= { bill: [], t: 0, wait: 11, lost: 0, phase: 'call', at: [x, z], seen: false }); if (!K.bill.length) this.stats.cases++; const again = K.bill.some(b => b.kind === kind), e = { kind, cents: L[again ? 1 : 0] }; if (kind === 'flee' && K.bill.filter(b => b.kind === 'flee').length > 1) return null; K.bill.push(e); K.at = [x, z]; K.lost = 0; this.E?.rep(L[3], L[4]);
    if (by && 'cop' in by) K.wait = Math.min(K.wait, K.t + 1); else if (by && kind === 'steal') { by.phone = true; by.target = null; by.face = Math.atan2(x - by.pos.x, z - by.pos.z); setTimeout(() => { if (by.fig && this.case === K && !this.E?.talk) { by.bubbleName ||= ''; this.E.shout(by, ['“Hallo, Polizei? Somebody is stealing a car here!”', '“Eins-eins-null … ja, right now, in front of me!”', '“That is not your car! I am calling the police!”'][by.seed % 3]); } }, 900); for (const p of this.city.life.people) if (p.w === by) p.rest = 9; } return e;
  }
  get cents() { return Math.min(MOST, (this.case?.bill || []).reduce((s, b) => s + b.cents, 0)); }
  /** The person on the ground says it is all right. */
  forgive(e) { const K = this.case; this.E?.rep(3, 'You stopped and helped'); if (!K || !e) return; K.bill = K.bill.filter(b => b !== e); if (!K.bill.length && !/stop|talk/.test(K.phase)) this.close('They called it off'); }
  close(text = '') { const K = this.case; if (!K) return; this.case = null; if (K.o) this.E?.drop(K.o.key); if (K.c) this.home(K.c); this.city.life.siren = null; if (text) this.say(text); this.chip(); }
  /** They cannot find you any more. */
  escape(text) { const K = this.case; if (!K) return; this.stats.lost++; if (K.bill.some(b => /hit|ram/.test(b.kind))) { this.letter(Math.round(this.cents * 1.1 / 100) * 100); this.close(`${text} · but somebody wrote down what you look like`); } else this.close(text); }
  letter(cents) { const E = this.E, day = (globalThis.BerlinClock?.dayNumber ?? 1) + 2; if (!E) return; E.save.queue.push({ id: `police-letter-${day}-${Math.round(performance.now())}`, s: 'police-letter', day, until: day + 40, data: { cents } }); E.store(); }

  // ── The van ──
  /** Where a van can come from: a street out of your sight. */
  origin(x, z) { const L = []; for (const [t] of this.city.life.lists) if (t.d < 230) for (const e of t.edges || []) if (e.cls < 7) for (let i = 1; i < e.p.length; i++) { const [a, b] = e.p[i], d = Math.hypot(a - x, b - z); if (d < 95 || d > 210 || this.city.stream.nav(a, b) !== NAV.road) continue; L.push([Math.abs(d - 140) + (d < 130 && this.clear(a, b, x, z) ? 200 : 0), a, b]); } return L.sort((p, q) => p[0] - q[0]); }
  /** Points to drive along, in the middle of the road rather than in the lane, and never off the street. */
  line(P) { const S = this.city.stream, L = P.q.map(([x, z, , mx, mz]) => [mx + (x - mx) * 0.4, mz + (z - mz) * 0.4]); while (L.length > 2) { const [a, b] = L.at(-1), n = S.nav(a, b); if (n === NAV.road || n < 0) break; L.pop(); } return L; }
  async send(x, z) {
    const K = this.case, life = this.city.life; if (K.busy) return; K.busy = true; try {
      const near = life.cars.find(c => c.cop && !c.crash && Math.hypot(c.x - x, c.z - z) < 260); if (near) { K.c = near; near.vmax = 18; near.edge = null; near.siren = true; near.path = [[near.x, near.z]]; near.k = 1; K.way = 0; return; }
      for (const [, a, b] of this.origin(x, z).slice(0, 60).filter((_, i) => i % 12 === 0)) { const P = await route(a, b, ...K.at, 'car'); if (this.case !== K) return; if (!P || P.l.at(-1) > 620) continue; const L = this.line(P); if (L.length < 2) continue; const c = { n: 'car_van', col: '#eeeeea', cop: true, siren: true, seed: 77, edge: null, path: L, k: 1, v: 11, vmax: 18, stuck: 0, h: { len: LEN }, x: L[0][0], z: L[0][1], a: Math.atan2(L[1][1] - L[0][1], L[1][0] - L[0][0]) }; if (life.cars.some(o => Math.hypot(o.x - c.x, o.z - c.z) < 9)) continue; life.cars.push(c); K.c = c; K.goal = [...K.at]; K.way = performance.now(); return; }
      K.wait = K.t + 4;
    } finally { K.busy = false; }
  }
  /** A new way to where they last saw you. */
  async steer(K) {
    const c = K.c; if (K.busy || c.crash) return; K.busy = true; K.way = performance.now(); try { const goal = [...K.at], P = await route(c.x, c.z, ...goal, 'car', c.a); if (this.case !== K || K.c !== c || !P) return; const L = this.line(P), f = (p, q) => (p[0] - c.x) * Math.cos(c.a) + (p[1] - c.z) * Math.sin(c.a); while (L.length > 1 && Math.hypot(L[0][0] - c.x, L[0][1] - c.z) < 7 && f(L[0]) < 2) L.shift(); c.path = [[c.x, c.z], ...L]; c.k = 1; c.edge = null; K.goal = goal; } finally { K.busy = false; }
  }
  /** Back into the ordinary traffic. */
  home(c) {
    c.siren = false; c.halt = false; c.vmax = 11; c.stuck = 0; let b = null, bd = 60; for (const [t] of this.city.life.lists) if (t.d < 300) for (const e of t.edges || []) if (e.cls < 9) for (let i = 0; i < e.p.length; i++) { const dx = e.p[i][0] - c.x, dz = e.p[i][1] - c.z, d = Math.hypot(dx, dz) + ((dx * Math.cos(c.a) + dz * Math.sin(c.a)) < 0 ? 25 : 0); if (d < bd && (i < e.p.length - 1 || !e.one)) { bd = d; b = [e, i, i < e.p.length - 1 ? 1 : -1]; } } if (!b) { c.dead = true; return; }
    if (!b[0].one && b[1] > 0 && b[1] < b[0].p.length - 1) { const [e, i] = b, q = e.p[i + 1]; if ((q[0] - e.p[i][0]) * Math.cos(c.a) + (q[1] - e.p[i][1]) * Math.sin(c.a) < 0) b[2] = -1; } c.edge = b; c.path = [[c.x, c.z]]; c.k = 0; this.city.life.route(c);
  }
  // ── Every frame, before the traffic moves ──
  /** o: { riding, up (roof, platform, flying) } */
  update(dt, x, z, o) {
    const K = this.case, life = this.city.life; if (!K) { this.noise(null, dt); return; } K.t += dt; const D = this.drive(), car = D.kind === 'car', v = D.kind ? D.speed : 0; if (K.c && !life.cars.includes(K.c)) { K.c = null; K.wait = K.t + 3; if (K.phase === 'back') return this.close(); if (K.o) this.E.drop(K.o.key); K.o = null; K.phase = 'call'; }
    if (K.t > 240 && K.phase !== 'talk') return this.escape('The police have given up');
    if (!K.c) { life.siren = null; this.noise(null, dt); if (K.t > K.wait) { if (Math.hypot(K.at[0] - x, K.at[1] - z) > 260) return this.escape('The police came too late'); void this.send(x, z); } return this.chip(K.bill.length && K.t > 2 ? 'Somebody is calling the police' : ''); }
    const c = K.c, d = Math.hypot(c.x - x, c.z - z); if (d > 340 && K.phase !== 'back') return this.escape('You have lost them'); life.siren = c.siren ? c : null; if (K.phase === 'call') K.phase = 'chase'; if ((K.look = (K.look || 0) - dt) <= 0) { K.look = 0.35; K.sees = !o.riding && !o.up && d < 85 && (d < 10 || this.clear(c.x, c.z, x, z)); if (!K.sees && K.o) for (const w of K.o.cast) if (Math.hypot(w.pos.x - x, w.pos.z - z) < 40 && this.clear(w.pos.x, w.pos.z, x, z)) K.sees = true; }
    if (K.sees) { K.at = [x, z]; K.lost = 0; K.seen = true; } else if (!K.busy) K.lost += dt * (c.done ? 1 : Math.hypot(K.at[0] - x, K.at[1] - z) > 45 ? 0.8 : 0.12);   // they only really lose you when you are not where they last saw you, or when they have been there
    this.noise(c.siren && K.phase === 'chase' ? d : null, dt);
    if (K.phase === 'chase') {
      if (K.lost > (car ? 20 : 14)) return this.escape(K.seen ? 'You have lost them' : 'The police found nobody'); const now = performance.now(), moved = K.goal ? Math.hypot(K.goal[0] - K.at[0], K.goal[1] - K.at[1]) : 99; if (now - K.way > (moved > 12 ? 1900 : 9000) && (moved > 12 || c.done && !K.sees)) { c.done = false; void this.steer(K); }
      // standing still, or on foot: they stop and get out
      c.vmax = K.sees && v < 1.3 ? Math.min(18, Math.max(2.5, (d - 10) * 0.75)) : 18;
      const wait = K.sees && v < 1.3; K.best = wait ? Math.min(K.best ?? 1e9, d) : 1e9; const reach = K.best < 60 && d > K.best + 2 ? 62 : D.kind ? 17 : 27; if (wait && d < reach) {   // the road leads away from you again: this is as close as they get, the rest they walk
        K.still = (K.still || 0) + dt; if (K.still > (D.kind ? 0.8 : 0.2)) c.halt = true; if (c.halt && c.v < 0.4 && !c.crash && !this.E.talk) this.outOfVan(K, x, z); } else { K.still = 0; c.halt = false; if (K.sees && D.kind && d < 24) { K.tail = (K.tail || 0) + dt; if (!K.told) { K.told = true; this.say('🚓 „Fahren Sie bitte rechts ran!“ · Stop to talk to them, or drive on'); } if (K.tail > 13) { K.tail = -30; this.report('flee', x, z); } } }
      if (c.stuck > 3 && c.v < 0.4 && K.sees && d < 55 && v < 1.3 && !this.E.talk) this.outOfVan(K, x, z); else if (c.stuck > 14) { c.stuck = 0; void this.steer(K); }
      const s = Math.ceil((car ? 20 : 14) - K.lost); return this.chip(K.lost > 4 ? `Polizei · looking for you · ${s} s` : !K.sees ? 'Polizei · on the way' : D.kind ? 'Polizei · pull over' : 'Polizei · they have seen you');
    }
    if (K.phase === 'stop') this.approach(K, dt, x, z, D, v); else if (K.phase === 'mount') { K.m -= dt; if (K.m < 0 || (K.o?.cast || []).every(w => !w.target)) { if (K.o) this.E.drop(K.o.key); K.o = null; K.phase = 'chase'; c.halt = false; K.way = 0; K.goal = null; } } else if (K.phase === 'back') { K.back -= dt; const W = K.o?.cast || [], all = W.every(w => !w.target); if (K.back < 0 || all && K.back < 6.5) this.close(); }
    if (this.case) this.chip(K.phase === 'back' ? '' : K.phase === 'mount' ? 'Polizei · back in the van' : 'Polizeikontrolle');
  }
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
    const K = this.case; if (!K) return; if (!K.bill.length) { await c.ask('“All settled among yourselves already? Then we will not keep you. Schönen Tag noch.”', ['Goodbye']); return this.done(K); } const kinds = new Set(K.bill.map(b => b.kind)), known = c.is('police') || 0; let f = 1; c.flag('police', known + 1);
    if (kinds.has('flee')) await c.ask('“So. Engine off, hands where I can see them. That was a very short holiday.”', ['Sorry. I panicked']);
    if (kinds.has('steal')) {
      const a = await c.ask(`“Guten Tag, Polizei Berlin.${known > 1 ? ' You again.' : ''} Is this your car?”`, ['No. I took it', 'I only borrowed it', 'Of course it is mine']); if (a === 0) { f = 0.75; await c.ask('“Well. That saves all of us an hour.”'); } else if (a === 1) await c.ask('“Borrowed. The owner used another word for it on the phone.”'); else { f = 1.2; await c.ask('“Then you know the number plate by heart. … No? I thought so.”'); c.rep(-1); }
    } else if (kinds.has('hit') || kinds.has('bump')) {
      const a = await c.ask(`“Guten Tag, Polizei Berlin.${known > 1 ? ' You again.' : ''} Back there somebody was lying on the ground because of you.”`, ['Are they all right?', 'They jumped in front of me', 'Say nothing']); if (a === 0) { f = 0.75; await c.ask('“Bruises and a fright. You are both lucky.”'); } else if (a === 1) { f = 1.1; await c.ask('“Four people saw it. None of them saw anybody jump.”'); } else await c.ask('“That is your right. It does not make it cheaper.”');
    } else await c.ask('“Guten Tag, Polizei Berlin. That was our van.”', ['I am sorry']);
    const cents = Math.min(MOST, Math.round(this.cents * f / 500) * 500), names = [...kinds].map(k => LAW[k][2]), list = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names.at(-1) : names[0] || 'the trouble', b = await c.ask(`“For ${list}: ${euro(cents)}.”`, [`Pay ${euro(cents)}`, 'I have not got that on me']);
    if (b === 0 && c.pay(cents, 'the fine')) c.note(`🚓 Fine paid · ${euro(cents)}`); else { await c.ask('“Then you will get a letter. It will not get any smaller on the way.”'); this.letter(Math.round(cents * 1.15 / 100) * 100); }
    const hot = this.drive().kind === 'car' ? this.drive().hot : this.drive().left?.hot; if (hot && kinds.has('steal')) { await c.ask('“The car stays here. You go on by U-Bahn.”', ['All right']); this.out(); } else await c.ask('“Schönen Tag noch. And keep your eyes on the road.”', ['Goodbye']); this.done(K);
  }
  done(K) { if (this.case !== K) return; K.phase = 'back'; K.back = 8; K.bill = []; K.o.cast.forEach((w, i) => { w.pace = 1.5; w.to(...this.door(K.c, i)); }); K.c.siren = false; this.city.life.siren = null; }

  // ── What you see and hear ──
  /** After the traffic has moved. */
  draw(dt, x, z) { const L = this.city.life.cars.filter(c => c.cop && Math.hypot(c.x - x, c.z - z) < 260).slice(0, 3), K = this.case; L.forEach((c, i) => (this.vans[i] ||= new PoliceVan(this.city.root)).put(c, dt, { blue: !!c.siren || K?.c === c && K.phase !== 'back', stop: K?.c === c && K.sees })); for (let i = L.length; i < this.vans.length; i++) this.vans[i].hide(); }
  noise(d, dt) { if (d === null && !this.horn) return; try { if (!this.horn) { if (localStorage.getItem('berlin-engine') === '0') return; const AC = globalThis.AudioContext || globalThis.webkitAudioContext; this.ac = this.drive().ac || new AC(); this.ac.resume?.(); addEventListener('pointerdown', () => { if (this.ac.state !== 'running') this.ac.resume?.(); }); this.horn = new Siren(this.ac); } this.horn.set(d, dt); } catch { /* no sound */ } }
  chip(text = '') {
    if (text === this.chipText) return; this.chipText = text; if (!this.el) { const hud = document.querySelector('#cleanHudV1'); if (!hud) { this.chipText = null; return; } const st = document.createElement('style'); st.textContent = '#blLaw{display:flex;align-items:center;gap:9px;min-height:30px;box-sizing:border-box;padding:4px 12px 4px 9px;border-radius:5px;background:#14171bee;color:#f6f4ec;box-shadow:0 2px 9px #0006;font:700 13px/1.25 var(--hudfont,"Helvetica Neue",Arial,sans-serif);max-width:min(320px,calc(100vw - 24px));font-variant-numeric:tabular-nums}#blLaw i{flex:none;width:11px;height:11px;border-radius:3px;background:#2f6bff;animation:blLaw .9s steps(1) infinite}@keyframes blLaw{0%,20%{background:#9fc0ff;box-shadow:0 0 9px 2px #2f6bff}10%,30%{background:#173a9c;box-shadow:none}}@media (prefers-reduced-motion:reduce){#blLaw i{animation:none}}'; document.head.append(st); this.el = document.createElement('div'); this.el.id = 'blLaw'; this.el.setAttribute('role', 'status'); this.el.innerHTML = '<i></i><span></span>'; hud.append(this.el); }
    this.el.style.display = text ? 'flex' : 'none'; this.el.lastChild.textContent = text;
  }
  onMap() { const c = this.case?.c; return c ? [{ k: 'people', name: 'Polizei', x: c.x, z: c.z, emoji: '🚓', colour: '#2f6bff', label: 'Patrol van' }] : []; }
  /** You leave the city: into the U-Bahn, or somewhere else altogether. */
  sleep() { if (this.case) { if (this.case.phase === 'back' || !this.case.bill.length) this.close(); else this.escape('You have lost them underground'); } this.noise(null, 1); for (const v of this.vans) v.hide(); this.chip(); }
  status() { const K = this.case; return { ...this.stats, phase: K?.phase || null, cents: this.cents, bill: K?.bill.map(b => b.kind), van: K?.c ? [Math.round(K.c.x), Math.round(K.c.z), +K.c.v.toFixed(1)] : null, sees: !!K?.sees, lost: K ? +K.lost.toFixed(1) : 0, live: Walker.live.size }; }
}
