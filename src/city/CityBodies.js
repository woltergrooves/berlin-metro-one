// Berlin Life — CityBodies (23 Dec 2026, roadmap 8c, second half): you and the people in the street are solid for each other.
//   on foot      you do not walk through anybody: they step aside and say something about it
//   car, bike, scooter   whoever stands in your way jumps aside in time, if they see it coming and there is room; if not, they fall over and get up again. Nobody bleeds, nobody dies.
//                Children, animals and police officers are always just in time.
//   cyclists     solid as well, for everybody: a soft touch makes them stop, a hard one throws them off, also when you walk or ride into them yourself
//   each other   passers-by keep a little room between them, traffic and cyclists stop for whoever is on the road, and who stands in their way steps aside
//   afterwards   somebody you knocked down calls the police (CityPolice.js) — unless you stop and ask how they are
// It works on every Walker that can be seen (Walker.live), so also on people of the districts, the markets and the scenes. The movement itself is in Crowd.js (knock, leap).
// With "Easy driving" the car still brakes for people by itself (`stop` in CityDrive.car) and none of this happens.
import * as THREE from 'three';
import { Walker } from '../people/Crowd.js';
import { SIZE } from '../data/cars.js';
import { pick } from '../state/Chance.js';

const HALF = { car_hatch: [2.02, 0.86], car_sedan: [2.36, 0.9], car_wagon: [2.36, 0.88], car_van: [2.56, 0.98], car_old: [2.26, 0.82], car_suv: [2.16, 0.92] };
const JUMP = ['“Ey! Spinnst du?”', '“This is a pavement, not a race track!”', '“Hast du sie noch alle?!”', '“I nearly had a heart attack!”', '“Augen auf im Straßenverkehr!”', '“Who gave you a licence?”'];
const DOWN = ['“Au! Are you blind?”', '“My knee … I am calling the police!”', '“Stay right there! I have got your number plate!”', '“You just drove into me!”'];
const SHOVE = ['“Ey, pass uff!”', '“Easy. The pavement is wide enough.”', '“Hallo? I am standing here.”', '“Sorry. No, wait, that was you.”', '“Nich so stürmisch.”'], RIDER = ['“My bike! Look at my bike!”', '“I had right of way!”', '“Typical car driver!”'];
const RING = ['“Klingeling! Bike lane!”', '“Ey, look where you are walking!”', '“Watch out!”', '“Augen auf!”'];
const HELPED = ['“Nothing broken, I think. … Thank you for stopping.”', '“It is all right. Just the fright. Drive slowly, ja?”', '“Most people would have driven on. Let us forget it.”'];
for (const k in SIZE) HALF['my_' + k] = [SIZE[k][0] / 2, SIZE[k][1] / 2];
export const child = w => (w.size || 1) < 0.85;
export class CityBodies {
  /** o: { city, drive, law, life2 (Encounters), say } */
  constructor(o) { Object.assign(this, o); this.fear = new WeakMap(); this.t = 0; this.said = 0; this.hurt = []; this.stats = { jumped: 0, fell: 0 }; Walker.guard = (a, b, x, z) => { const q = this.city.stream.resolve(a, b, x, z, 0.3); return this.city.stream.nav(q[0], q[1]) === 4 ? [a, b] : q; }; }
  /** Everybody on the ground within r metres: [walker, x, z]. */
  *near(x, z, r) {
    const R = this.city.root.matrixWorld.elements; for (const w of Walker.live) { const m = w.fig?.root.parent?.matrixWorld.elements; if (!m || m[0] < 0.999 || m[10] < 0.999) continue; const px = w.pos.x + m[12] - R[12], pz = w.pos.z + m[14] - R[14], y = w.pos.y + m[13] - R[13]; if (y > 0.9 || y < -0.5 || Math.abs(px - x) > r || Math.abs(pz - z) > r) continue; yield [w, px, pz]; }
  }
  shout(w, list, wait = 2500) { const t = performance.now(), E = this.life2(); if (t - this.said < wait || !E || E.talk) return; this.said = t; w.bubbleName ||= ''; E.shout(w, typeof list === 'string' ? list : pick(list, w.seed)); }
  // ── On foot ──
  /** Where you end up when you want to stand at (x, z). fast = you are in a hurry. */
  walk(x, z, fast) {
    for (const [w, px, pz] of this.near(x, z, 0.62)) {
      let dx = x - px, dz = z - pz, d = Math.hypot(dx, dz); if (d > 0.56 || w.hurt) continue; if (d < 0.02) { dx = 0.02; dz = 0; d = 0.02; } const gap = 0.56 - d, nx = dx / d, nz = dz / d; const [a, b] = this.city.stream.resolve(x, z, x + nx * gap * 0.75, z + nz * gap * 0.75, 0.34); x = a; z = b;
      const T = this.life2()?.talk; if (w.sit || w.pose || T?.who === w || w.spring) continue; w.shift(-nx * gap * 0.5, -nz * gap * 0.5); if (fast && !child(w)) { w.leap(-nx * 1.5, -nz * 1.5, 0.3); this.shout(w, SHOVE, 5000); } else if (gap > 0.14) this.shout(w, SHOVE, 14000);
    }
    for (const c of [...this.city.life.riders.list]) {   // somebody on a bike
      const k = Math.cos(c.a), s = Math.sin(c.a), dx = x - c.x, dz = z - c.z, u = dx * k + dz * s, v = -dx * s + dz * k, pu = 1.12 - Math.abs(u), pv = 0.5 - Math.abs(v); if (pu <= 0 || pv <= 0) continue; const front = pu < pv, su = Math.sign(u || 1), sv = Math.sign(v || 1), nx = front ? k * su : -s * sv, nz = front ? s * su : k * sv, pen = front ? pu : pv; [x, z] = this.city.stream.resolve(x, z, x + nx * pen, z + nz * pen, 0.34).slice(0, 2);
      if (front && su > 0 && c.v > 3.2 || !front && fast && c.v > 1) this.unseat(c, { x, z, c: -nx, s: -nz, vx: -nx * 2.4, vz: -nz * 2.4, l: 0.3, w: 0.3 }, 3, fast); else { if (c.v > 0.8) this.say(c, RING); c.v = Math.min(c.v, 0.2); }
    } return [x, z];
  }
  /** A cyclist says something: there is no Walker, only a figure on a bike. */
  say(c, list) { this.shout({ pos: { x: c.x, y: 0.25, z: c.z }, fig: c.who.fig, seed: c.seed }, list, 5000); }
  // ── With something fast ──
  /** Every frame, before the people move. */
  update(dt, x, z) {
    this.t += dt; this.among(dt, x, z);
    const D = this.drive(); this.hurt = this.hurt.filter(h => h.w.fig && performance.now() - h.t < 40000); this.city.life.fallen = this.hurt.filter(h => h.w.hurt).map(h => ({ x: h.w.pos.x, z: h.w.pos.z, a: 0, v: 0, h: { len: 1.2 }, bus: true }));
    if (globalThis.BerlinSpeedTest?.on) return; if (D.kind === 'car' && D.physical) { const [l, w] = HALF[D.name] || [2.3, 0.9], me = D.phys.me, c = Math.cos(D.a), s = Math.sin(D.a); this.mover(dt, { x: D.x, z: D.z, c, s, vx: c * me.v - s * me.side, vz: s * me.v + c * me.side, l, w, hard: 1.9, car: true }); }
    else if (D.kind && D.kind !== 'car' && D.speed > 0.5) { const yaw = globalThis.__berlinMetroGame.player.yaw, c = -Math.sin(yaw), s = -Math.cos(yaw); this.mover(dt, { x, z, c, s, vx: c * D.v, vz: s * D.v, l: D.kind === 'bike' ? 0.85 : 0.55, w: 0.3, hard: 3.4 }); }
  }
  /** The others among themselves: a few times a second is enough. */
  among(dt, x, z) {
    if ((this.wait = (this.wait || 0) - dt) > 0) return; const step = 0.1; this.wait = step; const { life, stream } = this.city, all = [...this.near(x, z, 60)], road = []; for (const q of all) { const w = q[0]; if (!w.officer && !w.spring && !w.sit && stream.nav(q[1], q[2]) === 1) road.push({ x: q[1], z: q[2], a: 0, v: 0, h: { len: 0.7 }, bus: true, w }); } life.onRoad = road;
    // passers-by: a little room, and past each other on the right
    const P = life.people; for (let i = 0; i < P.length; i++) { const a = P[i].w; if (!a.fig || a.hurt || a.spring || a.sit) continue; for (const [b, bx, bz] of all) { if (b === a || b.hurt) continue; const dx = a.pos.x - bx, dz = a.pos.z - bz, d = Math.hypot(dx, dz) || 0.01; if (d > 0.62) continue; const k = (0.62 - d) * 0.35; a.shift(dx / d * k + (a.target ? -Math.cos(a.yaw) * k * 0.7 : 0), dz / d * k + (a.target ? Math.sin(a.yaw) * k * 0.7 : 0)); } }
    // in the way of a car or a bike that is nearly there: aside
    for (const c of [...life.cars, ...life.riders.list]) { if (c.crash || Math.hypot(c.x - x, c.z - z) > 60) continue; const k = Math.cos(c.a), s = Math.sin(c.a), l = c.h.len / 2, wide = (c.who ? 0.3 : 0.92) + 0.24; for (const [w, px, pz] of all) { if (w.hurt || w.spring || w.officer) continue; const dx = px - c.x, dz = pz - c.z, u = dx * k + dz * s - l, v = -dx * s + dz * k; if (u < -2 * l || u > 0.5 + c.v * 0.55 || Math.abs(v) > wide) continue; if (c.v < 0.4 && !(c.stuck > 2.5)) continue; this.jump(w, px, pz, { c: k, s, w: wide, quiet: true }, v, wide, 0.5, false); if (!w.spring && u < 0.3) c.v = Math.min(c.v, 0.3); } }
  }
  mover(dt, m) {
    const V = Math.hypot(m.vx, m.vz), dir = m.c * m.vx + m.s * m.vz < 0 ? -1 : 1; for (const [w, px, pz] of this.near(m.x, m.z, 6 + m.l + V * 1.6)) {
      const dx = px - m.x, dz = pz - m.z, u = (dx * m.c + dz * m.s) * dir, v = -dx * m.s + dz * m.c, ahead = u - m.l, wide = m.w + 0.24, safe = child(w) || w.officer;
      // seeing it come
      if (V > 1.3 && ahead > -0.4 && ahead < V * (safe ? 2.2 : 1.6) + 0.4 && Math.abs(v) < wide + 0.35 && !w.hurt && !w.spring) {
        const q = this.fear.get(w), f = (q && this.t - q[1] < 0.6 ? q[0] : 0) + dt; this.fear.set(w, [f, this.t]); const tti = Math.max(0.12, ahead / V), late = safe ? 0 : 0.1 + (w.seed % 100) * 0.0055 + (w.phone ? 0.3 : 0); if (f > late) this.jump(w, px, pz, m, v, wide, tti, safe);
      }
      // contact
      if (Math.abs(u) > m.l + 0.24 || Math.abs(v) > wide) continue; const pu = m.l + 0.24 - Math.abs(u), pv = wide - Math.abs(v), su = Math.sign(u || 1) * dir, sv = Math.sign(v || 1), [nx, nz, pen] = pu < pv ? [m.c * su, m.s * su, pu] : [-m.s * sv, m.c * sv, pv], vn = m.vx * nx + m.vz * nz;
      const bx = w.pos.x, bz = w.pos.z, stuck = () => { w.shift(nx * pen, nz * pen); return Math.hypot(w.pos.x - bx, w.pos.z - bz) < pen * 0.5 && vn > 0.2; };
      if (safe || w.hurt || w.spring && w.spring.t > w.spring.T * 0.65) { if (stuck()) this.slow(m, 0.6); continue; }   // with their back to the wall: you stop
      if (vn > m.hard) {
        const k = Math.min(6.5, vn * 0.8), mix = m.car ? 0.75 : 0.5; w.knock(nx * k * mix + m.vx / (V || 1) * k * (1 - mix), nz * k * mix + m.vz / (V || 1) * k * (1 - mix)); this.fear.delete(w); this.thud(vn, m); this.fell(w, m.car ? 'hit' : 'bump'); continue;
      }
      if (stuck()) this.slow(m, 0.6);
      if (vn > 0.3) this.shout(w, SHOVE, 6000);
    }
    for (const c of [...this.city.life.riders.list]) { const dx = c.x - m.x, dz = c.z - m.z, u = dx * m.c + dz * m.s, v = -dx * m.s + dz * m.c; if (Math.abs(u) > m.l + 0.75 || Math.abs(v) > m.w + 0.45) continue; const rel = Math.hypot(m.vx - Math.cos(c.a) * c.v, m.vz - Math.sin(c.a) * c.v); if (rel > (m.car ? 2 : 3)) { this.unseat(c, m, rel); continue; } c.v = Math.min(c.v, 0.2); if (V > 0.6) { this.slow(m, 0.5); this.say(c, RING); } }
  }
  /** Aside: to the side they are on already, or the other one when that is closed. */
  jump(w, px, pz, m, v, wide, tti, safe) {
    const S = this.city.stream, need = wide + 0.35; for (const s of v >= 0 ? [1, -1] : [-1, 1]) { const way = need - v * s; if (way > 1.7 && !safe) continue; const nx = -m.s * s, nz = m.c * s, x = px + nx * way, z = pz + nz * way; if ((!S.free(x, z, 0.28) || S.crosses(px, pz, x, z)) && !safe) continue; const T = Math.max(0.2, Math.min(0.5, tti)), sp = Math.min(safe ? 14 : 4.4, way / T * 1.15); if (!w.leap(nx * sp, nz * sp, way / sp)) return; this.stats.jumped++; w.phone = false; if (!w.officer && !child(w) && !m.quiet) this.shout(w, JUMP); return; }
  }
  slow(m, k) { const D = this.drive(); if (m.car) D.phys.push(-m.vx * k, -m.vz * k); else D.v *= 1 - k; }
  thud(v, m) { this.slow(m, m.car ? 0.07 : 0.7); const D = this.drive(); if (m.car) D.blow(Math.min(4, v * 0.4), 'body', true); else D.bump(); }
  /** Somebody is on the ground because of you. */
  fell(w, kind, light = kind === 'bump') { this.stats.fell++; const h = { w, t: performance.now(), kind }; this.hurt.push(h); for (const p of this.city.life.people) if (p.w === w) p.rest = 9; setTimeout(() => { if (w.fig && !h.done) this.shout(w, h.kind === 'rider' ? RIDER : kind === 'bump' ? SHOVE : DOWN, 0); }, 900); h.case = this.law().report(light ? 'bump' : 'hit', w.pos.x, w.pos.z, { by: w }); }
  /** Off the bike: the rider falls, the bike stays lying there. */
  unseat(c, m, rel, guilty = true) {
    const { life, stream } = this.city, L = life.riders.list; L.splice(L.indexOf(c), 1); c.who.drop(); const w = new Walker(life.group, { x: c.x, y: 0, z: c.z, yaw: Math.PI / 2 - c.a, seed: c.seed, kind: c.who.kind, speed: 1.2 }); w.dist = 5; life.people.unshift({ w, rest: 12, fail: 0 }); const k = Math.min(5, 1.4 + rel * 0.5), V = Math.hypot(m.vx, m.vz) || 1, side = Math.sign(-(c.x - m.x) * m.s + (c.z - m.z) * m.c) || 1; w.knock((m.vx / V * 0.7 - m.s * side * 0.6) * k, (m.vz / V * 0.7 + m.c * side * 0.6) * k);
    const t = stream.tileAt(c.x, c.z), l = t && life.lists.get(t); if (l) { const q = [c.x, 0.06, c.z, -c.a, 1, null]; q.rot = new THREE.Quaternion().setFromEuler(new THREE.Euler(1.45 * side, -c.a, 0, 'YXZ')); q.tip = true; q.lie = 0.06; (l[c.n] ||= []).push(q); life.refill(c.n); } const D = this.drive(); if (D.kind) this.thud(rel, m); if (guilty) this.fell(w, 'rider', !m.car); else { this.stats.fell++; this.hurt.push({ w, t: performance.now(), kind: 'rider', case: null }); setTimeout(() => { if (w.fig) this.shout(w, RIDER, 0); }, 900); }
  }
  // ── Afterwards ──
  /** Somebody you knocked down is next to you: what the yellow button does. */
  at(x, z) { for (const h of this.hurt) if (!h.done && h.w.fig && Math.hypot(h.w.pos.x - x, h.w.pos.z - z) < 2.6) return { text: h.w.hurt ? '🤝 Help them up' : '🤝 Are you all right?', fn: () => this.help(h, x, z) }; return null; }
  help(h, x, z) { h.done = true; const w = h.w; if (w.hurt) w.hurt.lie = Math.min(w.hurt.lie, w.hurt.t); w.target = null; w.face = Math.atan2(x - w.pos.x, z - w.pos.z); for (const p of this.city.life.people) if (p.w === w) p.rest = 7; this.shout(w, HELPED, 0); this.law().forgive(h.case); }
  sleep() { this.hurt = []; this.city.life.fallen = this.city.life.onRoad = []; }
}
