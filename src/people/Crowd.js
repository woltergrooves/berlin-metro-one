// Berlin Life — Crowd (22 Dec 2026): puts People figures on every passenger in the game.
//
// 1. Hosted passengers: the U2 and U8 passenger systems (NpcSystem.js, U8PassengerFlowV2.js) decide where people wait,
//    walk, board and sit. They no longer draw anything themselves: stubPerson() gives them invisible limbs to pose, and
//    host(n) lets a Figure follow. Whether somebody walks, sits or holds a phone is read from the position and those stubs.
// 2. Walker: a person that walks by itself towards a target (new lines: LineCrowd.js, streets: Walk3D.js).
//
// Only people near the player have a figure (they are pooled), so far-away stations cost nothing.
import * as THREE from 'three';
import { Tick } from '../state/Tick.js';
import { People } from './People.js';

const RANGE = 46, MAX = People.mobile() ? 26 : 44;
/** Height of the carriage floor above the platform and of the seats above that floor (bvg-h / bvg-hk models). */
export const FLOOR = 0.27, SEAT = 0.37;
const baseY = g => (g.position.y < -2 ? -3.93 : 0.0);                                 // U8 platform / U2 platform
const hosted = new Set();
let last = performance.now(), live = 0, tick = 0, seedNext = 101;
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
const angle = a => Math.atan2(Math.sin(a), Math.cos(a));
export const nextSeed = () => (seedNext = (seedNext * 48271) % 2147483647);

/** Invisible limbs with the interface of the old box people. */
export function stubPerson() {
  const g = new THREE.Group(), o = () => new THREE.Object3D(), n = { g, torso: o(), head: o(), ll: o(), rl: o(), la: o(), ra: o(), phone: o() };
  n.phone.visible = false; g.name = 'Passenger'; return n;
}
export function host(n, { seed = nextSeed(), kind = null } = {}) {
  const h = { n, g: n.g, seed, kind, fig: null, parent: null, px: 0, pz: 0, speed: 0, yaw: null, seen: false };
  n.__person = h; hosted.add(h); return h;
}
export function unhost(n) { const h = n?.__person; if (!h) return; h.fig?.release(); h.fig = null; hosted.delete(h); n.__person = null; }

function shown(o) { for (; o; o = o.parent) if (!o.visible) return false; return true; }
const headYaw = (x, z, yaw, p) => { const d = Math.hypot(p.x - x, p.z - z); return d < 2.6 ? angle(Math.atan2(p.x - x, p.z - z) - yaw) : null; };

function update() {
  const now = performance.now(), dt = Math.min(0.1, Math.max(0.001, (now - last) / 1000)); last = now; tick++;
  const game = globalThis.__berlinMetroGame, eye = game?.camera?.getWorldPosition?.(_b) || game?.player?.position; if (!eye) return;
  live = 0;
  for (const h of hosted) {
    const g = h.g;
    if (!g.parent) { if (h.seen) { h.fig?.release(); h.fig = null; hosted.delete(h); } continue; }
    h.seen = true;
    if (!h.fig && (tick + h.seed) % 6) continue;                                  // far people: checked now and then
    g.getWorldPosition(_a); const d = _a.distanceTo(eye);
    if (d > RANGE + (h.fig ? 6 : 0) || !shown(g) || h.n.state === 'gone') { if (h.fig) { h.fig.release(); h.fig = null; } continue; }
    if (!h.fig) {
      if (live >= MAX) continue;
      h.fig = People.spawn({ seed: h.seed, kind: h.kind }); if (!h.fig) continue;
      g.scale.setScalar(1); g.add(h.fig.root); h.parent = null; h.yaw = null;
      if (h.n.state === 'wait' && g.rotation.y === 0) g.rotation.y = (h.seed % 628) / 100;
    }
    live++;
    const x = g.position.x, z = g.position.z;
    if (h.parent !== g.parent) { h.parent = g.parent; h.px = x; h.pz = z; h.speed = 0; h.yaw = g.rotation.y; }
    const v = Math.hypot(x - h.px, z - h.pz) / dt; h.px = x; h.pz = z;
    if (v < 6) h.speed += (v - h.speed) * (1 - Math.exp(-dt * 10));
    const sit = h.n.ll.rotation.x < -1, phone = !!h.n.phone.visible, walking = h.speed > 0.12;
    // Turn smoothly.
    const want = g.rotation.y; h.yaw += angle(want - h.yaw) * (1 - Math.exp(-dt * 7));
    h.fig.root.rotation.y = h.yaw - g.rotation.y; h.fig.root.rotation.z = -g.rotation.z;
    const inTrain = h.n.state === 'ride' || h.n.state === 'enter';                 // carriage floor and seats of the train models
    h.y = (h.y ?? 0) + ((inTrain ? FLOOR - g.position.y : h.n.state === 'board' || h.n.state === 'exit' || h.n.state === 'wait' || h.n.state === 'leave' ? baseY(g) - g.position.y : 0) - (h.y ?? 0)) * (1 - Math.exp(-dt * 7)); h.fig.root.position.y = h.y;
    if (d < 24 || tick % 2) h.fig.update(d < 24 ? dt : dt * 2, { speed: walking ? h.speed : 0, sit, seat: inTrain ? SEAT : undefined, phone: phone && !walking, lod: d, look: walking ? null : headYaw(_a.x, _a.z, h.yaw, eye) });
  }
}

/** A person that walks to a target by itself (local coordinates of `parent`). */
export class Walker {
  constructor(parent, { x = 0, y = 0, z = 0, yaw = 0, speed = 1.25, seed = nextSeed(), kind = null } = {}) {
    this.parent = parent; this.pos = new THREE.Vector3(x, y, z); this.yaw = this.face = yaw; this.pace = speed; this.v = 0; this.seed = seed; this.kind = kind; this.fig = null; this.sit = false; this.phone = false; this.talk = false; this.target = null; this.seat = undefined;
  }
  to(x, z) { this.target = [x, z]; this.sit = false; }
  /** Pushed over by something that comes with the speed (vx, vz): down, a moment on the ground, up again. Whoever moves this person otherwise goes on afterwards. */
  knock(vx, vz) { if (this.hurt) return false; const v = Math.hypot(vx, vz) || 1, d = Math.atan2(vx, vz), back = Math.cos(angle(this.yaw - d)) < 0; this.hurt = { t: 0, vx, vz, yaw: back ? d + Math.PI : d, side: back ? -1 : 1, lie: 1.7 + (this.seed % 7) * 0.22 + Math.min(1.2, v * 0.12), sat: this.sit && [this.pos.x, this.pos.z, this.yaw] }; this.spring = null; this.sit = false; this.v = 0; return true; }
  /** Out of the way with a jump: v metres per second for T seconds. */
  leap(vx, vz, T) { if (this.hurt || this.spring) return false; this.spring = { t: 0, vx, vz, T, sat: this.sit && [this.pos.x, this.pos.z, this.yaw] }; this.sit = false; return true; }
  /** A step that stops at walls and fences (Walker.guard is set by the open city). */
  shift(dx, dz) { const x = this.pos.x + dx, z = this.pos.z + dz, q = Walker.guard?.(this.pos.x, this.pos.z, x, z); if (q) { this.pos.x = q[0]; this.pos.z = q[1]; } else { this.pos.x = x; this.pos.z = z; } }
  /** While falling, lying, getting up or jumping. */
  tumble(dt, eye) {
    const h = this.hurt, s = this.spring, r = this.fig?.root; let down = 0, rise = 0, speed = 0;
    if (h) {
      h.t += dt; const v = Math.hypot(h.vx, h.vz), k = Math.max(0, v - 7.5 * dt) / (v || 1); this.shift(h.vx * dt, h.vz * dt); h.vx *= k; h.vz *= k; this.yaw += angle(h.yaw - this.yaw) * (1 - Math.exp(-dt * 14)); const F = 0.42, U = 1.7, u = (h.t - F - h.lie) / U;
      if (h.t < F) down = (h.t / F) ** 1.7; else if (u <= 0) down = 1; else if (u < 1) { const e = u * u * (3 - 2 * u); down = 1 - e; rise = Math.sin(Math.min(1, u * 1.1) * Math.PI) ** 1.3; } else { this.hurt = null; this.shaken = performance.now(); this.resit(h.sat); }
    } else { s.t += dt; this.shift(s.vx * dt, s.vz * dt); this.yaw += angle(Math.atan2(s.vx, s.vz) - this.yaw) * (1 - Math.exp(-dt * 12)); speed = Math.min(4.2, Math.hypot(s.vx, s.vz)); if (s.t > s.T) { this.spring = null; this.shaken = performance.now(); this.resit(s.sat); } }
    this.face = this.yaw; const d = Math.hypot(this.pos.x - eye.x, this.pos.y + 1.5 - eye.y, this.pos.z - eye.z); this.dist = d; if (!r) return; const a = down * Math.PI / 2 * 0.97 * (h ? h.side : 1);
    r.position.set(this.pos.x, this.pos.y + down * 0.13 + (s ? Math.sin(Math.min(1, s.t / s.T) * Math.PI) * 0.14 : 0), this.pos.z); r.rotation.set(a, this.yaw, 0, 'YXZ'); this.fig.shadow.visible = down < 0.25; this.fig.update(dt, { speed, down, rise, lod: d });
    if (!this.hurt && !this.spring) { r.rotation.set(0, this.yaw, 0, 'XYZ'); this.fig.shadow.visible = true; }
  }
  /** Somebody who sat goes back and sits down again. */
  resit(q) { if (q && Math.hypot(q[0] - this.pos.x, q[1] - this.pos.z) < 6) this.seatAt = { t: 2.5, q }; }
  /** eye = camera in the coordinates of `parent`; returns true when the target is reached. */
  update(dt, eye, range = RANGE) {
    let done = false; if ((this.hurt || this.spring) && (this.fig || (this.dist ?? 99) < range)) { this.tumble(dt, eye); if (this.fig || this.hurt?.t > 5) return false; }
    if (this.seatAt && (this.seatAt.t -= dt) < 0) { const { q } = this.seatAt, d = Math.hypot(q[0] - this.pos.x, q[1] - this.pos.z); if (d > 0.1 && this.seatAt.t > -9) { this.target = [q[0], q[1]]; } else { this.target = null; this.pos.x = q[0]; this.pos.z = q[1]; this.face = q[2]; this.sit = true; this.seatAt = null; } }
    if (this.target) {
      const dx = this.target[0] - this.pos.x, dz = this.target[1] - this.pos.z, d = Math.hypot(dx, dz);
      if (d < 0.06) { this.target = null; done = true; }
      else {
        const want = Math.atan2(dx, dz), turn = angle(want - this.yaw); this.face = want;
        const goal = Math.min(this.pace * (this.pace < 1.6 && this.fig?.way?.n === 'Old' ? 0.6 : 1), 0.35 + d * 1.6) * Math.max(0.25, Math.cos(Math.min(1.4, Math.abs(turn))));
        this.v += (goal - this.v) * (1 - Math.exp(-dt * 5)); const q = Math.min(d, this.v * dt); this.pos.x += dx / d * q; this.pos.z += dz / d * q;
      }
    }
    if (!this.target) this.v += (0 - this.v) * (1 - Math.exp(-dt * 8));
    this.yaw += angle(this.face - this.yaw) * (1 - Math.exp(-dt * 6));
    const d = Math.hypot(this.pos.x - eye.x, this.pos.y + 1.5 - eye.y, this.pos.z - eye.z); this.dist = d;
    if (d > range) { this.drop(); return done; }
    if (!this.fig) { this.fig = People.spawn({ seed: this.seed, kind: this.kind }); if (!this.fig) return done; this.parent.add(this.fig.root); Walker.live.add(this); }
    const r = this.fig.root; r.position.copy(this.pos); r.rotation.y = this.yaw;
    if (d < 24 || (tick + this.seed) % 2) this.fig.update(d < 24 ? dt : dt * 2, { speed: this.v > 0.08 ? this.v : 0, sit: this.sit, seat: this.seat, phone: this.phone && !this.target, talk: this.talk, pose: this.pose, act: this.target ? null : this.act, lod: d, look: this.target ? null : headYaw(this.pos.x, this.pos.z, this.yaw, eye) });
    return done;
  }
  /** Move to another parent (train ⇄ platform), keeping the figure. */
  move(parent, x, y, z, yaw = this.yaw) { this.parent = parent; this.pos.set(x, y, z); this.yaw = this.face = yaw; this.target = null; if (this.fig) { parent.add(this.fig.root); this.fig.root.position.copy(this.pos); } }
  drop() { Walker.live.delete(this); if (this.fig && (this.hurt || this.spring)) { this.fig.root.rotation.set(0, 0, 0, 'XYZ'); this.fig.shadow.visible = true; } this.fig?.release(); this.fig = null; }
  /** Everybody who can be seen now, wherever they belong. */
  static live = new Set();
  static guard = null;
}

void People.preload().catch(e => console.warn('[Berlin Life] people not loaded', e));
Tick.frame('People', { before: update });
export const Crowd = { status: () => ({ hosted: hosted.size, live, max: MAX, ...People.status() }) };
globalThis.BerlinCrowd = Crowd;
