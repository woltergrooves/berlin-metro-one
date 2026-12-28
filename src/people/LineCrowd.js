// Berlin Life — LineCrowd (22 Dec 2026): passengers on the lines built with createLine (U1, U3–U7, U9, S-Bahn).
//
// Around the player only: the platform where you are fills up according to the time of day. People wait (standing, on a
// bench, on their phone), walk to an open door when their train comes and ride along; others get off, walk to the stairs
// and are gone. New people keep coming down the stairs. Used by LineRuntime.js.
import * as THREE from 'three';
import { Walker, FLOOR, SEAT } from './Crowd.js';
import { People } from './People.js';
import { HALF, EXIT_X, TRANSFER_X, crossSection } from '../lines/LineWorld.js';
import { DOOR_OFFSETS } from '../lines/LineTrains.js';
import { dice, moment } from '../state/Chance.js';

const BENCH_X = [-27, -9, 9, 27], SEATS = [-10.1, -5.2, 0, 5.2, 10.1];
/** How busy it is, 0…1, by the hour. */
export function rush(h) { const bump = (c, w) => Math.exp(-((h - c) ** 2) / w); return Math.max(h < 5 || h > 23.5 ? 0.16 : 0.4, 1.0 * bump(8.2, 2.2), 0.95 * bump(17.3, 4), 0.6 * bump(13, 9)); }

/** A passenger from their own dice (Chance.js): the number decides the face, and what they do. */
const someone = (R, parent, o) => new Walker(parent, { ...o, seed: 1 + ((R() * 2e9) | 0) });

/** The trip this train drives in the timetable (RealService.js): the same for everybody, while its number on this device is not. */
const tripOf = t => t.timeline?.trip?.id ?? t.id;

export class LineCrowd {
  constructor(world, line, stations) { this.world = world; this.line = line; this.stations = stations; this.st = null; this.people = []; this.riders = []; this.seen = new Map(); this.eye = new THREE.Vector3(); this.arrive = 4; this.max = People.mobile() ? 13 : 20; this.stats = { spawned: 0, boarded: 0, alighted: 0 }; }
  clear() { for (const p of [...this.people, ...this.riders]) p.w.drop(); this.people = []; this.riders = []; this.st = null; this.seen.clear(); }
  /** A free standing spot on the platform for direction `dir` (track index 1 = +, 0 = −). */
  spot(dir, R) {
    const cs = this.cs, band = cs.walk.length === 1 ? cs.walk[0] : cs.walk[dir > 0 ? 1 : 0];
    for (let i = 0; i < 12; i++) {
      const x = R.from(-31, 31), track = cs.tracks[dir > 0 ? 1 : 0], edge = Math.abs(track - band[0]) < Math.abs(track - band[1]) ? band[0] : band[1], inn = edge === band[0] ? 1 : -1;
      const z = edge + inn * R.from(0.75, cs.walk.length === 1 ? 2.0 : 2.3);
      if (Math.abs(x - EXIT_X) < 4.6 || (this.st.transfer && Math.abs(x - TRANSFER_X) < 4.4)) continue;
      if (this.people.some(p => Math.hypot(p.w.pos.x - this.st.x - x, p.w.pos.z - z) < 0.85)) continue;
      if (Math.hypot(this.eye.x - this.st.x - x, this.eye.z - z) < 1.6) continue;
      return { x: this.st.x + x, z, yaw: Math.sign(track - z) > 0 ? 0 : Math.PI };
    }
    return null;
  }
  stairs() { const cs = this.cs, cut = this.st.kind === 'cutting'; return [this.st.x + EXIT_X + (cut ? -3.6 : 3.6), cs.walk.length === 1 ? 0 : (cs.plat[1][0] + cs.plat[1][1]) / 2]; }
  dirs() { const i = this.st.index, r = this.line.ring; return [...(r || i < this.stations.length - 1 ? [1] : []), ...(r || i > 0 ? [-1] : [])]; }
  /** Who comes n-th to this platform in this quarter of an hour: the same person for everybody. */
  addWaiting(fromStairs = false) {
    const R = dice(this.name, `passenger ${this.n++}`, this.when), dir = R.of(this.dirs()), s = this.spot(dir, R); if (!s) return;
    const p = { dir, state: 'wait', t: R.from(3, 12), home: s, R };
    if (!fromStairs && R() < 0.28) {                                      // on a bench
      const cs = this.cs, zc = cs.plat.length === 1 ? 0 : (cs.plat[dir > 0 ? 1 : 0][0] + cs.plat[dir > 0 ? 1 : 0][1]) / 2 + Math.sign(cs.plat[dir > 0 ? 1 : 0][0]) * 0.9;
      const bx = this.st.x + R.of(BENCH_X) + R.of([-0.62, 0, 0.62]);
      if (Math.hypot(this.eye.x - bx, this.eye.z - zc) > 2.4 && !this.people.some(q => q.w.sit && Math.abs(q.w.pos.x - bx) < 0.5 && Math.abs(q.w.pos.z - zc) < 0.6)) {
        const f = cs.tracks[dir > 0 ? 1 : 0] > zc ? 1 : -1;
        p.w = someone(R, this.world.root, { x: bx, z: zc + f * (cs.plat.length === 1 ? 0.56 : 0.06), yaw: f > 0 ? 0 : Math.PI }); p.w.sit = true; p.w.seat = 0.46; p.w.phone = R() < 0.5; p.t = 1e9; this.people.push(p); this.stats.spawned++; return;
      }
    }
    if (fromStairs) { const [x, z] = this.stairs(); p.w = someone(R, this.world.root, { x, z, yaw: 0, speed: R.from(1.05, 1.5) }); p.w.to(s.x, s.z); p.state = 'arrive'; }
    else { p.w = someone(R, this.world.root, { x: s.x, z: s.z, yaw: s.yaw + R.from(-0.8, 0.8), speed: R.from(1.05, 1.5) }); p.w.phone = R() < 0.38; }
    this.people.push(p); this.stats.spawned++;
  }
  ridersFor(t) {
    const have = this.riders.filter(r => r.train === t).length, want = Math.round((People.mobile() ? 5 : 9) * this.busy);
    for (let i = have; i < want; i++) { const R = dice(`train ${tripOf(t)}`, `rider ${i}`), u = R.of(t.units); if (!u) return; this.addRider(t, u, R.from(-9.5, 9.5), null, R); }
  }
  addRider(t, u, x, w, R) {
    const p = { train: t, unit: u, R, stops: 1 + ((R() * 3) | 0) }, z = R.from(-0.42, 0.42), yaw = R.of([0, Math.PI]) + R.from(-0.6, 0.6), floor = t.template?.userData?.cabs ? 0 : FLOOR;
    if (w) { p.w = w; w.move(u.group, x, floor, z, yaw); } else p.w = someone(R, u.group, { x, y: floor, z, yaw });
    if (!w && !t.template?.userData?.cabs && R() < 0.6) {                    // seated along the side wall (U-Bahn models)
      const sx = R.of(SEATS) + R.of([-0.45, 0.45]), side = R.of([-1, 1]);
      if (!this.riders.some(r => r.unit === u && r.w.sit && Math.abs(r.w.pos.x - sx) < 0.3 && r.w.pos.z * side > 0)) { p.w.move(u.group, sx, FLOOR, side * 1.16, side > 0 ? Math.PI : 0); p.w.sit = true; p.w.seat = SEAT; }
    }
    p.w.phone = R() < 0.55; p.w.v = 0; this.riders.push(p); return p;
  }
  /** Train standing with open doors: some get off, those waiting for this direction get on. */
  doors(t) {
    const st = this.st, key = t.id + ':' + st.index; if (this.seen.get(t.id) === key) return; this.seen.set(t.id, key);
    const cs = this.cs, tz = cs.tracks[t.direction > 0 ? 1 : 0], band = cs.walk.reduce((b, w) => (Math.abs((w[0] + w[1]) / 2 - tz) < Math.abs((b[0] + b[1]) / 2 - tz) ? w : b)), side = Math.sign((band[0] + band[1]) / 2 - tz), edge = side > 0 ? band[0] : band[1];
    const doorsX = DOOR_OFFSETS.map(d => t.x + d).filter(x => Math.abs(x - st.x) < HALF - 2); if (!doorsX.length) return;
    const R = dice(`${this.name} ${tripOf(t)}`, 'doors'); let n = Math.round(R.from(1, 4) * this.busy + 0.4);
    for (const r of this.riders.filter(r => r.train === t)) if (n > 0 && r.unit) { n--; const x = r.R.of(doorsX); this.riders.splice(this.riders.indexOf(r), 1); r.w.sit = false; r.w.seat = undefined; r.w.move(this.world.root, x, FLOOR, tz + side * 0.6, side > 0 ? 0 : Math.PI); r.w.phone = false; r.w.to(x, edge + side * 0.5); this.people.push({ w: r.w, R: r.R, dir: 0, state: 'off', t: 20 }); this.stats.alighted++; }
    let k = 0;
    for (const p of this.people) if (p.dir === t.direction && (p.state === 'wait' || p.state === 'arrive') && k < 6 && p.R() < 0.85) {
      const x = doorsX.reduce((a, b) => (Math.abs(b - p.w.pos.x) < Math.abs(a - p.w.pos.x) ? b : a)); if (Math.abs(x - p.w.pos.x) > 9) continue;
      p.state = 'board'; p.train = t; p.door = x; p.edge = edge; p.side = side; p.tz = tz; p.w.phone = false; p.hold = 0.8 + k * 0.45; k++;
    }
  }
  update(p, active, trains, minutes, dt) {
    if (!active) { if (this.st || this.people.length) this.clear(); return; }
    const st = this.stations[p.__lineStation], e = p.position, o = this.world.root.position; this.eye.set(e.x - o.x, e.y - o.y, e.z - o.z);
    this.busy = rush((minutes / 60) % 24);
    if (st !== this.st) { for (const q of this.people) q.w.drop(); this.people = []; this.st = st; this.cs = crossSection(st.layout); this.name = `platform ${this.line.id ?? ''} ${st.id}`; this.when = moment(30); this.n = 0; const n = Math.round(this.max * this.busy); for (let i = 0; i < n; i++) this.addWaiting(); this.arrive = dice(this.name, 'first', this.when).from(3, 7); }
    for (const t of trains) {
      if (!t.units.length) continue;
      const near = t.group.visible && Math.abs((t.drawX ?? t.x) - e.x) < 120;
      if (near) { if (!this.riders.some(r => r.train === t) && !t.__crowded) { t.__crowded = true; this.ridersFor(t); } if (t.boardableAtStation(st)) this.doors(t); else this.seen.delete(t.id); }
      else { t.__crowded = false; if (this.riders.some(r => r.train === t)) this.riders = this.riders.filter(r => { if (r.train !== t) return true; r.w.drop(); return false; }); }
    }
    if ((this.arrive -= dt) < 0) { if (this.when !== moment(30)) { this.when = moment(30); this.n = 0; } this.arrive = dice(this.name, `after ${this.n}`, this.when).from(4, 10) / Math.max(0.3, this.busy); if (this.people.length < this.max * this.busy) this.addWaiting(true); }
    for (let i = this.people.length - 1; i >= 0; i--) {
      const q = this.people[i], w = q.w, R = q.R; let gone = false;
      if (q.state === 'board') {
        if (!q.train.boardableAtStation(st)) { if (!q.inside) { q.state = 'arrive'; w.to(q.home.x, q.home.z); } }
        else if (q.hold > 0) q.hold -= dt; else if (!w.target && !q.go) { q.go = 1; w.sit = false; w.pace = 1.6; w.to(q.door, q.edge + q.side * 0.2); }
      }
      w.pos.y += ((q.go === 2 ? FLOOR : 0) - w.pos.y) * (1 - Math.exp(-dt * 6));
      const done = w.update(dt, this.eye);
      if (q.state === 'wait' && !w.sit && (q.t -= dt) < 0) {
        q.t = R.from(6, 16); if (R() < 0.45) w.phone = !w.phone; else { w.phone = false; const z = Math.max(this.cs.walk.at(0)[0] + 0.7, Math.min(this.cs.walk.at(-1)[1] - 0.7, q.home.z + R.from(-0.3, 0.3))); w.to(q.home.x + R.from(-1.8, 1.8), z); }
      }
      if (done) {
        if (q.state === 'arrive') { q.state = 'wait'; q.t = R.from(2, 8); w.face = q.home.yaw + R.from(-0.6, 0.6); }
        else if (q.state === 'wait') w.face = q.home.yaw + R.from(-0.7, 0.7);
        else if (q.state === 'board' && q.go === 1) { q.go = 2; w.to(q.door, q.tz + q.side * 0.55); }
        else if (q.state === 'board' && q.go === 2) { const t = q.train, u = t.units.reduce((a, b) => (Math.abs(t.x + b.offset - w.pos.x) < Math.abs(t.x + a.offset - w.pos.x) ? b : a)); this.people.splice(i, 1); this.addRider(t, u, Math.max(-9.5, Math.min(9.5, w.pos.x - t.x - u.offset)), w, R); this.stats.boarded++; continue; }
        else if (q.state === 'off') { q.state = 'leave'; const [x, z] = this.stairs(); w.pace = R.from(1.2, 1.6); q.via = [x, z]; w.to(x, w.pos.z); }
        else if (q.state === 'leave') { if (q.via && Math.abs(w.pos.z - q.via[1]) > 0.2) w.to(...q.via); else gone = true; }
      }
      if (gone) { w.drop(); this.people.splice(i, 1); }
    }
    for (const r of this.riders) { const u = r.unit; r.w.update(dt, _eye.set((this.eye.x - u.group.position.x) * Math.cos(u.group.rotation.y) - (this.eye.z - u.group.position.z) * Math.sin(u.group.rotation.y), this.eye.y, (this.eye.x - u.group.position.x) * Math.sin(u.group.rotation.y) + (this.eye.z - u.group.position.z) * Math.cos(u.group.rotation.y)), 34); }
  }
  status() { return { station: this.st?.id ?? null, people: this.people.length, riders: this.riders.length, drawn: [...this.people, ...this.riders].filter(p => p.w.fig).length, busy: +(this.busy || 0).toFixed(2), ...this.stats }; }
}
const _eye = new THREE.Vector3();
