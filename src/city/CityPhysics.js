// Berlin Life — CityPhysics (23 Dec 2026, roadmap 8c): weight, springs, grip and collisions for the car you drive.
//
// The bodies are worked out by Rapier (Apache 2.0, a WebAssembly file of its own that is fetched when you first stand next to a car). The tyres and the
// springs are ours (`tyres`): four wheels, each on the ground under it, so asphalt, setts, grass, rain and snow all feel different.
// Only what is close to the car exists in here (REACH), and only while you drive and until everything has come to rest. On foot it costs nothing.
//
//   walls      the same lines and squares that stop you on foot (CityStream), plus tree trunks                                   never move
//   loose      parked cars, bikes, bins, crates …                                                                                asleep until something hits them
//   anchored   lamps, signs, bollards, letter boxes, low fences: stand firm up to a certain speed (THING[1]), then break off
//   traffic    follows its own route like a train on rails (CityLife.drive) until it is hit; then it is a loose car, and drives on after a while if it can
//
// The whole city is flat here (CityHeights.js); a slope only pulls at the car. A thing that moves is changed in its own list (q[0..3], q.rot), so the
// ordinary drawing of CityLife shows it and it stays where it fell for as long as the tile is loaded.
import * as THREE from 'three';
import { season } from '../state/Season.js';
import { H } from './CityHeights.js';
import { CELL, NAV } from './CityStream.js';
import { U } from './CityMaterials.js';
import { self } from '../state/Self.js';
import { SIZE } from '../data/cars.js';
import { Dips } from './Dips.js';

let R = null, loading = null;
/** Fetches the engine. → true when it is there; without it the easy driving of before goes on. */
export function loadPhysics() {
  return (loading ||= import('@dimforge/rapier3d-compat').then(async m => { await m.init(); const w = new m.World({ x: 0, y: -G, z: 0 }); for (let i = 0; i < 6; i++) w.createCollider(m.ColliderDesc.cuboid(1, 1, 1), w.createRigidBody((i ? m.RigidBodyDesc.dynamic() : m.RigidBodyDesc.fixed()).setTranslation(0, i * 1.9, 0).setCcdEnabled(true))); for (let i = 0; i < 30; i++) w.step(); w.free(); R = m; return true; })   // the first steps are slow: take them here
    .catch(e => { console.error('[City] physics', e); setTimeout(() => { loading = null; }, 30000); return false; }));
}
export const physicsReady = () => !!R;

// Half length, half width, height, weight, height of the centre of gravity
const CAR = { car_hatch: [2.02, 0.86, 1.5, 1150, 0.5], car_sedan: [2.36, 0.9, 1.5, 1400, 0.5], car_wagon: [2.36, 0.88, 1.47, 1500, 0.52], car_van: [2.56, 0.98, 1.88, 1950, 0.66], car_old: [2.26, 0.82, 1.3, 1050, 0.48], car_suv: [2.16, 0.92, 1.53, 1550, 0.6] };
// Weight, speed at which it breaks off (0 = loose), half sizes, sound
const THING = {
  bin: [30, 1.6, 0.24, 0.5, 0.2, 'tin'], bike: [15, 0, 0.85, 0.5, 0.14, 'tin'], bike_old: [16, 0, 0.85, 0.5, 0.14, 'tin'], scooter: [20, 0, 0.14, 0.42, 0.52, 'tin'], wheelie: [22, 0, 0.32, 0.53, 0.36, 'box'], dumpster: [190, 0, 0.74, 0.66, 0.96, 'box'], trashbag: [7, 0, 0.21, 0.24, 0.2, ''], carton: [4, 0, 0.19, 0.16, 0.25, ''],
  planter: [90, 0, 0.61, 0.22, 0.22, 'box'], post: [85, 4, 0.23, 0.7, 0.19, 'tin'], cabinet: [120, 5, 1.6, 0.67, 0.18, 'box'], phone: [180, 5.5, 0.62, 1.08, 0.62, 'box'], xbollard: [22, 5.5, 0.06, 0.46, 0.06, 'pole'], xmast: [35, 4, 0.08, 1.55, 0.08, 'pole'], xbus: [28, 4, 0.08, 1.47, 0.08, 'pole'],
  xlsa: [95, 5.5, 0.1, 1.65, 0.1, 'pole'], lamp_old: [110, 6.5, 0.1, 2.3, 0.1, 'pole'], xtop: [85, 6.5, 0.1, 2.45, 0.1, 'pole'], xarm: [130, 8, 0.1, 3.8, 0.1, 'pole'], xarm2: [170, 9, 0.12, 4.5, 0.12, 'pole'],
};
const FIRM = { stand: [0.42, 0.42, 0.07], bench_city: [0.85, 0.36, 0.28], shelter: [1.95, 1.2, 0.7], xlitfass: [0.6, 1.6, 0.6], xclock: [0.12, 1.8, 0.12], xpump: [0.26, 1, 0.26], cafe: [0.38, 0.42, 0.85], parasol: [0.06, 1.2, 0.06] };
for (const [k, [L, W, H, m, cg]] of Object.entries(SIZE)) CAR['my_' + k] = [L / 2, W / 2, H, m, cg];   // the ones you can own (data/cars.js)
const REACH = 19, G = 9.81, FENCE = 1.3, FENCE_V = 3, GAPS = U.gaps.value.length;
const M_CAR = 1, M_THING = 2, M_WALL = 4, M_RACK = 8, groups = (is, meets) => (is << 16) | meets, ALL = M_CAR | M_THING | M_WALL;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, yawQ = a => ({ x: 0, y: Math.sin(a / 2), z: 0, w: Math.cos(a / 2) });
/** Vector (x, y, z) turned by q. */
const turn = (q, x, y, z) => { const tx = 2 * (q.y * z - q.z * y), ty = 2 * (q.z * x - q.x * z), tz = 2 * (q.x * y - q.y * x); return [x + q.w * tx + q.y * tz - q.z * ty, y + q.w * ty + q.z * tx - q.x * tz, z + q.w * tz + q.x * ty - q.y * tx]; };
const upOf = q => 1 - 2 * (q.x * q.x + q.z * q.z), headOf = q => Math.atan2(2 * (q.x * q.z - q.w * q.y), 1 - 2 * (q.y * q.y + q.z * q.z));   // headOf: the direction the nose points, as `a` in CityDrive
/** Do two boxes on the ground touch? Each: middle, direction, half length, half width. */
function touch(ax, az, aa, al, aw, bx, bz, ba, bl, bw) {
  const dx = bx - ax, dz = bz - az, ca = Math.cos(aa), sa = Math.sin(aa), cb = Math.cos(ba), sb = Math.sin(ba), c = Math.abs(ca * cb + sa * sb), s = Math.abs(ca * sb - sa * cb);
  return Math.abs(dx * ca + dz * sa) < al + bl * c + bw * s && Math.abs(-dx * sa + dz * ca) < aw + bl * s + bw * c && Math.abs(dx * cb + dz * sb) < bl + al * c + aw * s && Math.abs(-dx * sb + dz * cb) < bw + al * s + aw * c;
}

export class CityPhysics {
  /** hit(strength in m/s, sound, is it your car, where on it { u, w }, whom you hit { ref, n, col, u, w }) is called for every blow that you should hear or feel. tune = how your own car differs (state/Cars.js, gear). */
  constructor(city, hit) { Object.assign(this, { city, hit }); this.gaps = []; this.panels = null; this.stats = { bodies: 0, walls: 0, ms: 0, most: 0, steps: 0 }; city.stream.on((e, t) => { if (e === 'drop') this.forget(t); }); }
  get on() { return !!this.world; }

  // ── Beginning and end ──
  open(x, z, low = false) {
    this.close(); this.low = low; this.bed = null; this.ox = Math.round(x); this.oz = Math.round(z); const w = this.world = new R.World({ x: 0, y: -G, z: 0 }); this.base = w.createRigidBody(R.RigidBodyDesc.fixed()); this.floor = w.createCollider(R.ColliderDesc.cuboid(3000, 1, 3000).setTranslation(0, -1, 0).setFriction(0.7).setCollisionGroups(groups(M_WALL, ALL)), this.base);
    this.objs = new Map(); this.cells = new Map(); this.segs = new Map(); this.trunks = new Map(); this.me = null; this.wait = 0; this.idle = 0; this.heaps = null; this.heapOf = undefined; this.landing = 0; if (low) this.level(true, true);
  }
  /** Down on the A100, or up in the street: another ground, other walls, other things (Dips.js). */
  level(low, now = false) {
    if (!this.world || low === this.low && !now) return; for (const [k, o] of [...this.objs]) this.remove(k, o); for (const c of this.cells.values()) for (const k of c.own) this.world.removeCollider(k, false); for (const s of this.segs.values()) this.world.removeCollider(s.col, false); for (const k of this.trunks.values()) this.world.removeCollider(k, false); this.cells.clear(); this.segs.clear(); this.trunks.clear(); this.low = low; this.wait = 0;
    this.floor.setTranslationWrtParent({ x: 0, y: low ? -9 : -1, z: 0 }); if (this.bed) { this.world.removeCollider(this.bed.col, false); this.bed = null; }
  }
  /** The road down there as a net of 4 m, 8 cm under the wheels: what lies on its side or was run into rests on it. */
  road(x, z) {
    if (!this.low || this.bed && Math.hypot(this.bed.x - x, this.bed.z - z) < 24) return; if (this.bed) this.world.removeCollider(this.bed.col, false); const n = 37, x0 = Math.round(x / 4) * 4 - 72, z0 = Math.round(z / 4) * 4 - 72, V = new Float32Array(n * n * 3), I = new Uint32Array((n - 1) * (n - 1) * 6); let k = 0;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) V.set([x0 + i * 4 - this.ox, -Dips.bed(x0 + i * 4, z0 + j * 4) - 0.08, z0 + j * 4 - this.oz], (j * n + i) * 3); for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; I.set([a, a + n, a + 1, a + 1, a + n, a + n + 1], k); k += 6; }
    this.bed = { x, z, col: this.world.createCollider(R.ColliderDesc.trimesh(V, I).setFriction(0.7).setCollisionGroups(groups(M_WALL, ALL)), this.base) };
  }
  close() {
    if (!this.world) return; for (const o of this.objs.values()) this.rest(o); this.world.free(); this.world = this.me = null; this.objs = this.cells = this.segs = this.trunks = null; this.city.life.strays = []; this.stats.bodies = this.stats.walls = 0;
  }
  /** Numbers stay small: far from the zero point everything moves over at once. */
  shift(x, z) {
    const dx = Math.round(x) - this.ox, dz = Math.round(z) - this.oz; this.ox += dx; this.oz += dz; for (const o of [...this.objs.values(), ...(this.me ? [this.me] : [])]) { const p = o.body.translation(); o.body.setTranslation({ x: p.x - dx, y: p.y, z: p.z - dz }, false); }
    for (const c of this.cells.values()) for (const k of c.own) this.world.removeCollider(k, false); for (const s of this.segs.values()) this.world.removeCollider(s.col, false); for (const k of this.trunks.values()) this.world.removeCollider(k, false); for (const c of this.heaps || []) this.world.removeCollider(c, false); this.heaps = null; this.heapOf = undefined; this.cells.clear(); this.segs.clear(); this.trunks.clear(); this.wait = 0; if (this.bed) { this.world.removeCollider(this.bed.col, false); this.bed = null; }
  }

  // ── Bodies ──
  /** The shape of a car: the body and a narrower cabin. low = how far its underside is off the ground. */
  shape(n, body, low) {
    let [hl, hw, h, m] = CAR[n]; if (low < 0.1) { hl -= 0.1; hw -= 0.05; }   // parked bumper to bumper: they must not push each other away
    const belt = Math.min(0.92, h * 0.6), mk = (d, mass) => this.world.createCollider(d.setMass(mass).setFriction(0.45).setRestitution(0.12).setCollisionGroups(groups(M_CAR, ALL | M_RACK)), body), cab = n.startsWith('my_') ? SIZE[n.slice(3)][5] : n === 'car_van' ? [0.92, -0.05] : n === 'car_wagon' || n === 'car_suv' || n === 'car_hatch' ? [0.68, -0.16] : [0.52, -0.08];
    const a = mk(R.ColliderDesc.cuboid(hl, (belt - low) / 2, hw).setTranslation(0, (belt + low) / 2, 0), m * 0.85), b = mk(R.ColliderDesc.cuboid(hl * cab[0], (h - belt) / 2, hw * 0.82).setTranslation(hl * cab[1], (h + belt) / 2, 0), m * 0.15); return [a, b];
  }
  /** Your own car. */
  take(n, x, z, a, v = 0) {
    const [hl, hw, h, m, cg] = CAR[n], w = this.world, d = R.RigidBodyDesc.dynamic().setTranslation(x - this.ox, this.ground(x, z), z - this.oz).setRotation(yawQ(-a)).setLinvel(Math.cos(a) * v, 0, Math.sin(a) * v).setAngularDamping(0.7).setCcdEnabled(true).setCanSleep(false), body = w.createRigidBody(d);
    for (const c of this.shape(n, body, 0.27)) { c.setMass(0); c.setFriction(0.3); } const L = hl * 2, W = hw * 2; body.setAdditionalMassProperties(m, { x: 0.05, y: cg, z: 0 }, { x: m * (W * W + h * h) / 12, y: m * (L * L + W * W) / 12 * 1.1, z: m * (L * L + h * h) / 12 }, { x: 0, y: 0, z: 0, w: 1 }, true);
    this.me = { body, n, hl, hw, m, cg, wb: L * 0.58, steer: 0, slip: 0, rough: 0, tipped: 0, v, side: 0, air: 0 }; this.idle = 0; this.wait = 0; this.gather(); this.read(); return this.me;
  }
  /** A push in m/s: somebody or something soft that is not a body in here (CityBodies.js). */
  push(vx, vz) { const o = this.me; if (o) o.body.applyImpulse({ x: vx * o.m, y: 0, z: vz * o.m }, true); }
  /** You get out: the car becomes a parked one again (CityDrive.stop puts it in the list). */
  leave() { if (!this.me) return; this.world.removeRigidBody(this.me.body); this.me = null; this.wait = 0; }
  add(key, o, x, y, z, a, desc) {
    const w = this.world, B = R.RigidBodyDesc; o.body = w.createRigidBody((o.path ? B.kinematicVelocityBased() : o.hold ? B.fixed() : B.dynamic()).setTranslation(x - this.ox, this.low ? y : 0, z - this.oz).setRotation(o.q?.rot || yawQ(-a)).setCcdEnabled(!!o.hold && o.hold < 1e8).setAngularDamping(o.n ? 0.6 : 0.35).setLinearDamping(o.n ? 0.05 : 0.45)); o.hold0 = o.hold; o.dy = this.low ? 0 : y; o.still = true;
    if (desc) w.createCollider(desc, o.body); else this.shape(o.n, o.body, 0.02); if (o.q?.rot) o.body.setTranslation({ x: x - this.ox, y: o.q.lie || 0, z: z - this.oz }, false); if (!o.path && !o.hold) o.body.sleep(); this.objs.set(key, o); return o;
  }
  /** Everything close to the car that is not in here yet, and out with what is far away. */
  gather() {
    const { life, stream } = this.city, { x, z } = this.at, r = REACH + (this.me?.v || 0) * 0.5, r2 = r * r;
    for (const [t, L] of life.lists) {
      if (t.d > r) continue; if (!this.low) {
      for (const n in THING) for (const q of L[n] || []) { if ((q[0] - x) ** 2 + (q[2] - z) ** 2 > r2 || this.objs.has(q)) continue; const [m, hold, hx, hy, hz, snd] = THING[n], s = q[4] || 1; this.add(q, { q, kind: n, list: true, hold: q.rot ? 0 : hold, hl: hx * s, hw: hz * s, m, snd }, q[0], q[1], q[2], -q[3], R.ColliderDesc.cuboid(hx * s, hy * s, hz * s).setTranslation(0, hy * s, 0).setMass(m).setFriction(0.6).setRestitution(0.2).setCollisionGroups(groups(M_THING, ALL))); }
      for (const n in FIRM) for (const q of L[n] || []) { if ((q[0] - x) ** 2 + (q[2] - z) ** 2 > r2 || this.objs.has(q)) continue; const [hx, hy, hz] = FIRM[n]; this.add(q, { q, kind: n, hold: 1e9, hl: hx, hw: hz, m: 1e4 }, q[0], q[1], q[2], -q[3], R.ColliderDesc.cuboid(hx, hy, hz).setTranslation(0, hy, 0).setFriction(0.4).setCollisionGroups(groups(M_RACK, M_CAR))); }
      } for (const q of t.parked || []) if ((q[0] - x) ** 2 + (q[2] - z) ** 2 < r2 && !this.objs.has(q) && !!q.low === this.low && !q.deck) { const [hl, hw, , m] = CAR[q[6]]; this.add(q, { q, kind: 'parked', n: q[6], hold: 0, hl, hw, m, snd: 'car' }, q[0], q[1], q[2], -q[3]); }
      const A = !this.low && t.treeA; if (A) for (let i = 0; i < A.length; i += 4) { const px = A[i] + t.cx, pz = A[i + 1] + t.cz; if (A[i + 2] < 3.5 || (px - x) ** 2 + (pz - z) ** 2 > r2) continue; const k = `${t.i},${t.j},${i}`; if (this.trunks.has(k)) continue; const rad = 0.21 * Math.max(0.5, A[i + 2] / 13); if (stream.nav(px, pz) === NAV.road && [[1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3]].every(([a, b]) => stream.nav(px + a, pz + b) === NAV.road)) continue; this.trunks.set(k, Object.assign(this.world.createCollider(R.ColliderDesc.cylinder(2, rad).setTranslation(px - this.ox, 2, pz - this.oz).setFriction(0.5).setCollisionGroups(groups(M_WALL, ALL)), this.base), { tx: px, tz: pz })); }
    }
    const far = (r + 12) ** 2; for (const [k, o] of this.objs) { if (o.path) continue; const [px, pz] = this.pos(o); if ((px - x) ** 2 + (pz - z) ** 2 > far && o.body.isSleeping() || (px - x) ** 2 + (pz - z) ** 2 > 3600) this.remove(k, o); }
    for (const [k, c] of this.trunks) if ((c.tx - x) ** 2 + (c.tz - z) ** 2 > far) { this.world.removeCollider(c, false); this.trunks.delete(k); }
    this.road(x, z); this.walls(x, z, r); if (!this.low) this.heap();
  }
  /** The sides and the back of the heap of earth you are close to (CityStunts.js). */
  heap() { const R0 = this.city.ramps, n = R0?.near || null; if (n === this.heapOf && (!n || this.heaps?.length)) return; for (const c of this.heaps || []) this.world.removeCollider(c, false); this.heapOf = n; this.heaps = n ? R0.walls().map(([x, z, a, hl, hw, hh]) => this.world.createCollider(R.ColliderDesc.cuboid(hl, hh, hw).setTranslation(x - this.ox, hh + 0.05, z - this.oz).setRotation(yawQ(-a)).setFriction(0.3).setCollisionGroups(groups(M_WALL, ALL)), this.base)) : []; }
  remove(k, o) { this.rest(o); this.world.removeRigidBody(o.body); this.objs.delete(k); }
  pos(o) { const p = o.body.translation(); return [p.x + this.ox, p.z + this.oz]; }

  // ── Walls: the obstacles of CityStream in squares of 8 m ──
  walls(x, z, r) {
    const S = this.city.stream, c0 = Math.floor((x - r) / CELL), c1 = Math.floor((x + r) / CELL), d0 = Math.floor((z - r) / CELL), d1 = Math.floor((z + r) / CELL), T = [...S.tiles.values()].filter(t => t.segs && S.dist(t.i, t.j, x, z) < 60);
    for (let i = c0; i <= c1; i++) for (let j = d0; j <= d1; j++) {
      const k = (i + 8192) * 16384 + j + 8192, L = T.map(t => S.gridOf(t).get(k)).filter(Boolean), n = L.reduce((s, l) => s + l.length, 0) + T.length * 1e6; let c = this.cells.get(k); if (c?.n === n) continue; if (c) this.dropCell(c); this.cells.set(k, c = { i, j, n, own: this.solid(i, j), segs: [] });
      for (const l of L) for (const s of l) { if (s.own || s[0] > 1e8 || s[5] !== undefined && (s[5] === 1) !== this.low) continue; let q = this.segs.get(s); if (!q) this.segs.set(s, q = { n: 0, col: this.wall(s), was: s[0] + s[1] * 3 + s[2] * 7 + s[3] * 11 }); q.n++; c.segs.push(s); }
    }
    for (const [k, c] of this.cells) if (c.i < c0 - 1 || c.i > c1 + 1 || c.j < d0 - 1 || c.j > d1 + 1) { this.dropCell(c); this.cells.delete(k); }
    for (const [s, q] of this.segs) if (s.own || s[0] + s[1] * 3 + s[2] * 7 + s[3] * 11 !== q.was) { this.world.removeCollider(q.col, false); q.was = s[0] + s[1] * 3 + s[2] * 7 + s[3] * 11; q.col = this.wall(s.own || s[0] > 1e8 ? [0, 9e4, 1, 9e4] : s); }   // it has moved, or it now belongs to a thing
    this.stats.walls = this.segs.size;
  }
  dropCell(c) { for (const k of c.own) this.world.removeCollider(k, false); for (const s of c.segs) { const q = this.segs.get(s); if (q && --q.n <= 0) { this.world.removeCollider(q.col, false); this.segs.delete(s); } } }
  wall(s) { const dx = s[2] - s[0], dz = s[3] - s[1], L = Math.hypot(dx, dz) || 0.01, h = (s[4] || 3) / 2, y = this.low && s[0] < 1e8 && s[1] < 8e4 ? -Dips.bed((s[0] + s[2]) / 2, (s[1] + s[3]) / 2) - 0.5 : 0; return this.world.createCollider(R.ColliderDesc.cuboid(L / 2, h, 0.12).setTranslation((s[0] + s[2]) / 2 - this.ox, y + h, (s[1] + s[3]) / 2 - this.oz).setRotation(yawQ(-Math.atan2(dz, dx))).setFriction(0.35).setRestitution(0.1).setCollisionGroups(groups(M_WALL, ALL)), this.base); }
  /** Water, and houses that were made by hand and have no lines of their own. */
  solid(i, j) {
    if (this.low) return [];
    const S = this.city.stream, out = [], box = (a, b, c, d) => out.push(this.world.createCollider(R.ColliderDesc.cuboid((c - a) / 2, 1.5, (d - b) / 2).setTranslation((a + c) / 2 - this.ox, 1.5, (b + d) / 2 - this.oz).setCollisionGroups(groups(M_WALL, ALL)), this.base)), x0 = i * CELL, z0 = j * CELL, rows = [];
    for (let v = 0; v < CELL; v++) { let from = -1; for (let u = 0; u <= CELL; u++) { const n = u < CELL ? S.nav(x0 + u + 0.5, z0 + v + 0.5) : -1, on = n === NAV.water || n === NAV.house && S.inHouse(x0 + u + 0.5, z0 + v + 0.5); if (on && from < 0) from = u; if (!on && from >= 0) { const l = rows.find(q => q[1] === v && q[0] === from && q[2] === u); if (l) l[1] = v + 1; else rows.push([from, v + 1, u, v]); from = -1; } } }
    for (const [a, b, c, d] of rows) box(x0 + a, z0 + d, x0 + c, z0 + b); return out;
  }

  // ── The ground under a wheel ──
  ground(x, z) { return this.low ? -Dips.bed(x, z) : this.city.stream.nav(x, z) === NAV.road ? 0 : 0.1; }
  /** Grip (1 = dry asphalt) and how rough it is. Every ground is as fast as the next one, it only holds you less. */
  grip(x, z) {
    const S = this.city.stream, n = this.low ? NAV.road : S.nav(x, z), t = S.tileAt(x, z), sett = !this.low && n === NAV.road && S.setts(t, x, z), road = n === NAV.road || n === NAV.walk; let m = sett ? 0.84 : n === NAV.road ? 1 : n === NAV.walk ? 0.94 : n === NAV.green ? 0.6 : n === NAV.path ? 0.7 : 0.8;
    m *= 1 - (sett ? 0.42 : road ? 0.27 : 0.36) * season.wet; m = mix(m, road ? 0.4 : 0.3, Math.min(1, season.snow * 1.1)); if (season.temp < -0.5 && season.wet > 0.3) m *= 0.75; m *= 1 + self.skill('drive') * 0.022; const T = this.tune; if (T) m *= T.grip + (sett ? T.sett : 0) + ((this.me?.v || 0) > 14 ? T.wing : 0) + T.snow * Math.min(1, season.snow * 1.6); return [m, sett ? 1 : n === NAV.path ? 0.6 : n === NAV.green ? 0.7 : 0];
  }

  // ── Your tyres and springs, once per step ──
  /** c: { want, rate } the speed you ask for and how hard, steer −1 … 1, hand (hand brake), stop = brake for people, whatever the grip */
  tyres(c, h) {
    const o = this.me, b = o.body, p = b.translation(), q = b.rotation(), lv = b.linvel(), av = b.angvel(), F = turn(q, 1, 0, 0), Y = turn(q, 0, 1, 0), X = turn(q, 0, 0, 1), com = turn(q, 0.05, o.cg, 0), k = 27 * o.m, damp = 2.1 * o.m, sag = o.m * G / 4 / k, top = 0.62, N0 = o.m * G / 4; let slip = 0, rough = 0, down = 0;
    const fl = Math.hypot(F[0], F[2]) || 1, fx = F[0] / fl, fz = F[2] / fl, v = lv.x * fx + lv.z * fz, side = -lv.x * fz + lv.z * fx, fast = Math.hypot(lv.x, lv.z); o.v = v; o.side = side;
    // how far you can turn the wheel depends on speed and, half of it, on the grip: in the snow you can ask for more than the road gives
    const mu0 = this.mu ?? 1, most = Math.min(0.62, Math.atan(o.wb * 1.2 * G * mix(mu0, 1, 0.45) / Math.max(1, v * v)) + 0.02), want = c.steer * most + (c.drag || 0) * Math.min(1, Math.abs(v) / 7) + (v > 3 ? clamp(Math.atan2(side, v) * 0.55, -0.4, 0.4) : 0); o.steer += clamp(want - o.steer, -2.6 * h, 2.6 * h);
    const acc = clamp((c.want - v) / h, -c.rate, c.rate), brake = c.want === 0 && acc * v < 0, W = []; let muSum = 0;
    for (const [i, sx, sz] of [[0, 0.5, -1], [1, 0.5, 1], [2, -0.5, -1], [3, -0.5, 1]]) {
      const a = turn(q, sx * o.wb, top, sz * (o.hw - 0.12)), wx = p.x + a[0], wy = p.y + a[1], wz = p.z + a[2], X0 = wx + this.ox, Z0 = wz + this.oz, [mu, ro] = this.grip(X0, Z0), heap = this.low ? [0, (this.ground(X0 + 1.5, Z0) - this.ground(X0 - 1.5, Z0)) / 3, (this.ground(X0, Z0 + 1.5) - this.ground(X0, Z0 - 1.5)) / 3] : this.city.ramps?.at(X0, Z0); let g = this.ground(X0, Z0) + (heap ? heap[0] : 0); if (ro) g += (Math.sin(X0 * 23.1 + Z0 * 7.7) + Math.sin(Z0 * 19.3 - X0 * 5.1)) * 0.006 * ro;
      muSum += mu; const reach = (wy - g) / Math.max(0.35, Y[1]), comp = Y[1] > 0.3 ? top + sag - reach : 0; W.push({ i, sx, sz, a, comp, mu, ro, wx, wz, g, heap });
    }
    this.mu = muSum / 4;
    for (const w of W) {
      if (w.comp <= 0) continue; const roll = (w.comp - Math.max(0, W[w.i ^ 1].comp)) * k * 0.3, rx = w.a[0] - com[0], ry = w.a[1] - Y[1] * top - com[1], rz = w.a[2] - com[2], vx = lv.x + av.y * rz - av.z * ry, vy = lv.y + av.z * rx - av.x * rz, vz = lv.z + av.x * ry - av.y * rx;
      const N = clamp(k * w.comp - damp * (w.heap ? vy - w.heap[1] * vx - w.heap[2] * vz : vy) + roll, 0, N0 * (w.heap && !this.low || this.landing > 0 ? 5 : 3.2));   // on a heap (CityStunts.js) the ground itself goes up under the wheel
       if (!N) continue; down++; const st = w.sx > 0 ? o.steer : 0, cs = Math.cos(st), sn = Math.sin(st), dx = fx * cs - fz * sn, dz = fz * cs + fx * sn, vf = vx * dx + vz * dz, vs = -vx * dz + vz * dx, lock = c.hand && w.sx < 0, max = w.mu * N * (w.sx < 0 ? 1.06 : 1) * (brake && this.tune ? this.tune.brake : 1);
      let along = lock ? -Math.sign(vf) * Math.min(max * 0.85, Math.abs(vf) * N / G / h) : acc * o.m / 4; if (brake) along *= w.sx > 0 ? 1.15 : 0.85;
      const s = Math.abs(Math.atan2(vs, Math.abs(vf) + 0.7)) / 0.15, bend = s < 1 ? s * (2 - s) : Math.max(0.78, 1 - (s - 1) * 0.12); let across = -Math.sign(vs) * Math.min(max * bend * (lock ? 0.62 : 1), Math.abs(vs) * N / G / h * 0.9); const f = Math.hypot(along, across); if (f > max) { along *= max / f; across *= max / f; }
      if (fast > 2.5) { const sl = Math.max(0, s - 0.9) * 0.6 + (lock && Math.abs(vf) > 2 ? 0.9 : 0) + Math.max(0, f / max - 1.15) * 0.5; slip = Math.max(slip, Math.min(1, sl) * w.mu); } rough = Math.max(rough, w.ro);
      const ix = (dx * along - dz * across) * h, iz = (dz * along + dx * across) * h; b.applyImpulseAtPoint({ x: ix, y: N * h, z: iz }, { x: w.wx, y: p.y + mix(w.g - p.y, com[1], 0.3), z: w.wz }, true);
    }
    const hill = H.slope(p.x + this.ox, p.z + this.oz), hx = clamp(-hill[0], -0.2, 0.2) * G * o.m * h, hz = clamp(-hill[1], -0.2, 0.2) * G * o.m * h; if (down && (fast > 0.5 || c.want)) b.applyImpulse({ x: hx, y: 0, z: hz }, true);
    if (c.stop && v > 0) { const j = -Math.min(v, 11 * h) * o.m; b.applyImpulse({ x: fx * j, y: 0, z: fz * j }, true); }
    o.slip = slip; o.rough = rough * Math.min(1, fast / 8); if (down) { if (o.air > 0.3) this.landing = 0.4; else if (this.landing > 0) this.landing -= h; } o.air = down ? 0 : o.air + h;
    if (!down && this.city.ramps?.jump) { const w = b.angvel(), q2 = 1 - 1.6 * h; b.setAngvel({ x: w.x * q2 - Y[2] * 5 * h, y: w.y * (1 - 0.3 * h), z: w.z * q2 + Y[0] * 5 * h }, true); }   // in the air after a jump: a little help to come down on the wheels
  }

  // ── What breaks off or is thrown off its route in the coming step ──
  strike(h) {
    const M = []; if (this.me) { const o = this.me, p = o.body.translation(), v = o.body.linvel(), q = o.body.rotation(); M.push({ o, x: p.x, z: p.z, a: headOf(q), vx: v.x, vz: v.z }); } for (const o of this.objs.values()) if (o.n && !o.path && !o.still) { const p = o.body.translation(), v = o.body.linvel(); if (Math.hypot(v.x, v.z) > 2) M.push({ o, x: p.x, z: p.z, a: headOf(o.body.rotation()), vx: v.x, vz: v.z }); }
    if (!M.length) return;
    for (const o of this.objs.values()) {
      if (!o.path && !(o.hold && o.hold < 1e8)) continue; const p = o.body.translation(), a = headOf(o.body.rotation()), v = o.path ? o.body.linvel() : { x: 0, z: 0 };
      for (const m of M) {
        if (m.o === o || Math.abs(m.x - p.x) > 12 || Math.abs(m.z - p.z) > 12) continue; const rx = m.vx - v.x, rz = m.vz - v.z; if (!touch(m.x + rx * h * 1.5, m.z + rz * h * 1.5, m.a, m.o.hl + 0.04, m.o.hw + 0.04, p.x, p.z, a, o.hl, o.hw)) continue;
        const rel = Math.hypot(rx, rz), dx = p.x - m.x, dz = p.z - m.z; if (rx * dx + rz * dz <= 0) continue;
        if (o.path) { if (o.heavy || rel < 1.6) { if (!o.heavy) o.c.v = Math.min(o.c.v, 0.2); continue; } this.knock(o); break; }
        if (rel < o.hold) continue; o.hold = 0; o.body.setBodyType(R.RigidBodyType.Dynamic, true); const j = Math.min(1.2, o.hold0 * 0.12) * m.o.m; m.o.body.applyImpulse({ x: -rx / rel * j, y: 0, z: -rz / rel * j }, true); this.hit(Math.min(6, 1.4 + rel * 0.25), o.snd, m.o === this.me, this.spot(m, dx, dz)); break;
      }
    }
    for (const [s, q] of this.segs) {
      if (!(s[4] <= FENCE) || s[0] > 1e8) continue; const L = Math.hypot(s[2] - s[0], s[3] - s[1]), ux = (s[2] - s[0]) / L, uz = (s[3] - s[1]) / L, mx = (s[0] + s[2]) / 2 - this.ox, mz = (s[1] + s[3]) / 2 - this.oz;
      for (const m of M) { const n = -m.vx * uz + m.vz * ux; if (Math.abs(n) < FENCE_V || !touch(m.x + m.vx * h * 1.5, m.z + m.vz * h * 1.5, m.a, m.o.hl + 0.05, m.o.hw + 0.05, mx, mz, Math.atan2(uz, ux), L / 2, 0.08)) continue; this.breakFence(s, q, L, ux, uz, m, n); break; }
    }
  }
  /** A car of the traffic is hit: from now on it is a loose car. */
  knock(o) { const c = o.c; if (c.cop && !c.crash && this.me) { const m = this.me, p = m.body.translation(), v = m.body.linvel(), dx = c.x - p.x - this.ox, dz = c.z - p.z - this.oz, l = Math.hypot(dx, dz) || 1, mine = (v.x * dx + v.z * dz) / l, theirs = -(Math.cos(c.a) * dx + Math.sin(c.a) * dz) / l * (c.v || 0); if (mine > 2.5 && mine > theirs + 1) this.city.law?.report('ram', c.x, c.z, { by: c }); }   // only when it was you who drove into them
     o.path = false; o.still = false; o.body.setBodyType(R.RigidBodyType.Dynamic, true); c.crash = { t: 0, still: false }; }
  /** A place in the world, from the middle of a car, as a place on its outside. */
  spot(m, dx, dz) { const c = Math.cos(m.a), s = Math.sin(m.a); return { u: clamp(dx * c + dz * s, -m.o.hl, m.o.hl), w: clamp(-dx * s + dz * c, -m.o.hw, m.o.hw) }; }
  /** Where on your car a blow came in, from how much speed and how much turning it gave you: the push goes inwards, and what turns you hit you off the middle. */
  blowAt(vx, vz, spin) {
    const o = this.me, a = headOf(o.body.rotation()), c = Math.cos(a), s = Math.sin(a), du = vx * c + vz * s, dw = -vx * s + vz * c, I = ((o.hl * 2) ** 2 + (o.hw * 2) ** 2) / 12 * 1.1; if (Math.abs(du) >= Math.abs(dw)) { const u = -Math.sign(du) * o.hl; return { u, w: clamp((I * spin + u * dw) / (du || 1e-3), -o.hw, o.hw) }; }
    const w = -Math.sign(dw) * o.hw; return { u: clamp((w * du - I * spin) / (dw || 1e-3), -o.hl, o.hl), w };
  }
  /** The car that you ran into, and where: { ref, n, col, u, w, d } or null. */
  other(at, d) {
    const o = this.me, p = o.body.translation(), a = headOf(o.body.rotation()), x = p.x + at.u * Math.cos(a) - at.w * Math.sin(a), z = p.z + at.u * Math.sin(a) + at.w * Math.cos(a); for (const q of this.objs.values()) { if (!q.n) continue; const b = q.body.translation(), dx = x - b.x, dz = z - b.z; if (dx * dx + dz * dz > 20) continue; const e = this.spot({ o: q, a: headOf(q.body.rotation()) }, dx, dz), r = headOf(q.body.rotation()), px = e.u * Math.cos(r) - e.w * Math.sin(r), pz = e.u * Math.sin(r) + e.w * Math.cos(r); if (Math.hypot(px - dx, pz - dz) > 0.4) continue; const ref = q.c || q.q; return { ref, n: q.n, col: q.c ? q.c.col : q.q[5], ...e, d: d * Math.min(1.5, o.m / q.m) }; } return null;
  }
  // ── Low fences: a piece of up to 3 m gives way. The wall gets a hole (also for you on foot), the picture as well (U.gaps), and two panels fly off ──
  breakFence(s, q, L, ux, uz, m, n) {
    const S = this.city.stream, sign = m.vx * Math.cos(m.a) + m.vz * Math.sin(m.a) < 0 ? -1 : 1, px = m.x + Math.cos(m.a) * m.o.hl * sign + this.ox - s[0], pz = m.z + Math.sin(m.a) * m.o.hl * sign + this.oz - s[1], at = clamp(px * ux + pz * uz, 0, L), a = at - 1.5 < 0.35 ? 0 : at - 1.5, b = L - at - 1.5 < 0.35 ? L : at + 1.5, was = s.slice(0, 5), h = s[4], P = k => [was[0] + ux * k, was[1] + uz * k];
    let rest = null; if (b < L) { rest = S.block(...P(b), was[2], was[3]); if (rest) rest[4] = h; } if (a > 0) [s[2], s[3]] = P(a); else s[0] = s[2] = 1e9; this.world.removeCollider(q.col, false); q.was = s[0] + s[1] * 3 + s[2] * 7 + s[3] * 11; q.col = this.wall(a > 0 ? s : [0, 9e4, 1, 9e4]);
    const [cx, cz] = P((a + b) / 2), gap = { x: cx, z: cz, r: (b - a) / 2, s, was, rest, tile: S.tileAt(cx, cz) }; this.gaps.push(gap); if (this.gaps.length > GAPS) this.mend(this.gaps.shift());
    const w = (b - a) / 2, k = Math.sign(n) * 0.16; for (const f of [0.25, 0.75]) { const [x, z] = P(a + (b - a) * f), key = { panel: true }, o = this.add(key, { q: [x, 0.1, z, -Math.atan2(uz, ux), 1], kind: 'panel', hold: 0, hl: w / 2, hw: 0.03, m: 12, h, w, gap }, x, this.ground(x, z), z, Math.atan2(uz, ux), R.ColliderDesc.cuboid(w / 2 - 0.02, h / 2, 0.025).setTranslation(0, h / 2, 0).setMass(12).setFriction(0.5).setRestitution(0.2).setCollisionGroups(groups(M_THING, ALL))); (gap.panels ||= []).push(o.q); o.q.size = [w, h]; o.still = false; o.body.setLinvel({ x: m.vx * 0.75 - uz * k, y: 1.1, z: m.vz * 0.75 + ux * k }, true); o.body.setAngvel({ x: ux * n * 0.35, y: (f - 0.5) * n * 0.25, z: uz * n * 0.35 }, true); }
    m.o.body.applyImpulse({ x: -m.vx * 0.05 * m.o.m, y: 0, z: -m.vz * 0.05 * m.o.m }, true); this.wait = 0; this.draw(); this.hit(Math.min(5, 1.5 + Math.abs(n) * 0.2), 'tin', m.o === this.me, { u: m.o.hl * sign, w: 0 });
  }
  /** The oldest hole is closed again when there are too many. */
  mend(g) { if (this.objs) for (const [k, o] of this.objs) if (o.gap === g) { this.world.removeRigidBody(o.body); this.objs.delete(k); } if (g.rest) g.rest[0] = g.rest[2] = 1e9; for (let i = 0; i < 4; i++) g.s[i] = g.was[i]; }
  forget(t) { const n = this.gaps.length; this.gaps = this.gaps.filter(g => g.tile !== t); if (n !== this.gaps.length) this.draw(); }
  /** Holes and panels in the picture. Runs outside every frame, because the city shifts its zero point. */
  look() { const V = U.gaps.value, r = this.city.root.position; for (let i = 0; i < V.length; i++) { const g = this.gaps[i]; if (!g && !V[i].z) break; if (g) V[i].set(g.x + r.x, g.z + r.z, g.r, 0); else V[i].set(0, 0, 0, 0); } }
  draw() {
    const L = this.gaps.flatMap(g => g.panels || []); if (!L.length && !this.panels) return;
    // two kinds, like the fences of CityWorker: bars (1.25 m) and a rail on posts (1 m)
    const make = (n, color, list) => { const P = list.map(([x, y, w, h, d]) => new THREE.BoxGeometry(w, h, d).translate(x, y, 0).toNonIndexed()), g = new THREE.BufferGeometry(); for (const k of ['position', 'normal']) g.setAttribute(k, new THREE.BufferAttribute(Float32Array.from(P.flatMap(q => [...q.attributes[k].array])), 3)); const im = new THREE.InstancedMesh(g, this.city.life.std({ name: n, color, metalness: 0.4, roughness: 0.55 }), GAPS * 2); im.name = n; im.frustumCulled = false; im.castShadow = true; this.city.root.add(im); return im; };
    this.panels ||= [make('City_FenceBars', '#3b403e', [[0, 0.965, 1, 0.045, 0.035], [0, 0.08, 1, 0.04, 0.03], ...Array.from({ length: 11 }, (_, i) => [-0.48 + i * 0.096, 0.52, 0.012, 0.88, 0.018])]), make('City_FenceRail', '#787c7e', [[0, 0.93, 1, 0.12, 0.04], [0, 0.45, 1, 0.1, 0.03], [-0.44, 0.46, 0.05, 0.92, 0.05], [0.44, 0.46, 0.05, 0.92, 0.05]])];
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0); this.panels.forEach((im, k) => { let n = 0; for (const q of L) { if ((q.size[1] < 1.1) !== (k === 1)) continue; if (q.rot) Q.copy(q.rot); else Q.setFromAxisAngle(up, q[3]); im.setMatrixAt(n++, M.compose(p.set(q[0], q[1], q[2]), Q, s.set(q.size[0], q.size[1], 1))); } im.count = n; im.visible = n > 0; im.instanceMatrix.needsUpdate = true; });
  }

  // ── A frame ──
  get at() { if (this.me) { const p = this.me.body.translation(); return { x: p.x + this.ox, z: p.z + this.oz }; } return this.last; }
  /** c: what you ask of the car (see tyres), or null when nobody drives and things only come to rest. */
  step(dt, c = null) {
    const t0 = performance.now(), n = clamp(Math.round(dt * 60), 1, 4), h = Math.min(dt / n, 0.02); if (h < 1e-4) return; this.last = this.at; if (Math.abs(this.last.x - this.ox) > 600 || Math.abs(this.last.z - this.oz) > 600) this.shift(this.last.x, this.last.z); if ((this.wait -= dt) <= 0) { this.wait = 0.2; this.gather(); } this.traffic(); this.floor.setFriction(0.75 * (this.mu ?? 1));
    for (let i = 0; i < n; i++) {
      const me = c && this.me; if (me) this.tyres(c, h); this.strike(h); this.world.timestep = h; const j = me && me.body.linvel(), w0 = me && me.body.angvel().y; this.world.step(); this.stats.steps++;
      if (me) { const v = this.me.body.linvel(), d = Math.hypot(v.x - j.x, v.z - j.z); if (d > 0.45) { const at = this.blowAt(v.x - j.x, v.z - j.z, this.me.body.angvel().y - w0); this.hit(d, 'car', true, at, d > 1 ? this.other(at, d) : null); } }
    }
    this.write(dt); if (this.me) { this.read(); this.upright(dt); } else if ((this.idle += dt) > 9 || this.idle > 0.6 && [...this.objs.values()].every(o => o.path || o.still)) this.close(); this.stats.bodies = this.objs?.size || 0; this.stats.most = Math.max(this.stats.most, this.stats.bodies); this.stats.ms = this.stats.ms * 0.95 + (performance.now() - t0) * 0.05;
  }
  /** The traffic, buses and trams around you, where their route has them. */
  traffic() {
    const { life, rail } = this.city, { x, z } = this.at, seen = new Set(), put = (key, o, len, w, h) => { if (!!o.low !== this.low) return; if ((o.x - x) ** 2 + (o.z - z) ** 2 > 900) return; seen.add(key); let q = this.objs.get(key); if (q && !q.path) { if (o.crash) return; q.path = true; q.body.setBodyType(R.RigidBodyType.KinematicVelocityBased, true); q.dy = 0; } if (o.crash && !q) { const w = this.add(key, { c: o, kind: 'traffic', n: o.n, q: { rot: o.rot, lie: this.low ? o.y : 0 }, hl: CAR[o.n][0], hw: CAR[o.n][1], m: CAR[o.n][3], hold: 0, snd: 'car' }, o.x, this.low ? o.y : 0, o.z, o.a); w.dy = 0; return; } if (!q) q = this.add(key, h ? { path: true, heavy: true, c: o, kind: 'tram', hl: len / 2, hw: w, m: 2e4, hold: 0 } : { path: true, c: o, kind: 'traffic', n: o.n, hl: CAR[o.n][0], hw: CAR[o.n][1], m: CAR[o.n][3], hold: 0, snd: 'car' }, o.x, 0, o.z, o.a, h ? R.ColliderDesc.cuboid(len / 2, h / 2, w).setTranslation(0, h / 2, 0).setFriction(0.3).setCollisionGroups(groups(M_CAR, ALL)) : null); q.c = o; q.body.setTranslation({ x: o.x - this.ox, y: this.low ? o.y : 0, z: o.z - this.oz }, false); q.body.setRotation(yawQ(-o.a), false); q.body.setLinvel({ x: Math.cos(o.a) * (o.v || 0), y: 0, z: Math.sin(o.a) * (o.v || 0) }, false); };
    for (const c of life.cars) if (CAR[c.n]) put(c, c, 0, 0, 0); for (const c of rail.cars) if (c.id) put(c.id, c, c.h.len, 1.25, 3); for (const [k, o] of this.objs) if (o.path && !seen.has(k)) { this.world.removeRigidBody(o.body); this.objs.delete(k); }
  }
  /** What moved goes back to its own list, where CityLife draws it. */
  write(dt) {
    const { life } = this.city, dirty = new Set(); let panels = false; const stray = [];
    for (const o of this.objs.values()) {
      if (o.path || o.hold) continue; const asleep = o.body.isSleeping(); if (o.kind === 'parked' && o.stray) stray.push(o.stray); if (asleep && o.still) continue;
      const p = o.body.translation(), r = o.body.rotation(), q = o.q, up = upOf(r), X = p.x + this.ox, Z = p.z + this.oz; const fl = this.low ? this.ground(X, Z) : 0; if (p.y - fl < -0.25 && up > 0.9 || p.y - fl < -5) { o.body.setTranslation({ x: p.x, y: fl + 0.02, z: p.z }, true); continue; }
      if (o.still && !asleep && q && Math.hypot(q[0] - X, q[2] - Z) < 0.03 && up > 0.999) continue;   // only leaned on
      if (o.still && !asleep && o.snd && !o.c) { const v = o.body.linvel(), f = Math.hypot(v.x, v.z); if (f > 1) this.hit(Math.min(5, 0.8 + f * 0.3), o.snd, false); }
      if (o.still && q?.seg) { for (const s of q.seg) s[0] = s[2] = 1e9; q.seg = null; } o.still = asleep; o.dy += ((this.low ? 0 : this.ground(X, Z)) - o.dy) * Math.min(1, dt * 5);
      if (o.c) { const c = o.c, v = o.body.linvel(); c.x = X; c.z = Z; c.a = headOf(r); c.y = p.y + o.dy; c.rot = { x: r.x, y: r.y, z: r.z, w: r.w }; c.v = Math.hypot(v.x, v.z); c.tip = up < 0.8; if (c.crash) c.crash.still = asleep || c.v < 0.05 && Math.abs(o.body.angvel().y) < 0.05; continue; }
      q[0] = X; q[2] = Z; q[1] = p.y + o.dy; q.lie = p.y; q[3] = -headOf(r); q.rot = { x: r.x, y: r.y, z: r.z, w: r.w }; q.tip = up < 0.8; if (o.kind === 'panel') { panels = true; continue; } if (o.list) dirty.add(o.kind); if (q.tip && !q.down) { q.down = true; if (o.kind === 'xlsa') life.sig = false; if (/^xarm|xtop|lamp_old/.test(o.kind)) life.at = null; }
      if (o.kind === 'parked') o.stray = this.city.stream.nav(X, Z) === NAV.road ? { low: this.low, y: fl, x: X, z: Z, a: -q[3], v: 0, h: { len: o.hl * 2 }, bus: true, still: true } : null; if (asleep) this.rest(o);
    }
    life.strays = stray; for (const n of dirty) life.refill(n); if (panels) this.draw();
  }
  /** It lies still: a wall again for whoever walks there. */
  rest(o) {
    if (o.c?.crash) o.c.crash.still = true; const q = o.q; if (!q || o.path || !q.rot) return; if (upOf(q.rot) > 0.9995 && Math.abs(q.lie) < 0.02) { q.rot = null; q.lie = 0; }
    if (o.kind === 'parked' && !q.seg) { const c = Math.cos(-q[3]), s = Math.sin(-q[3]), P = [[o.hl, 0.9], [o.hl, -0.9], [-o.hl, -0.9], [-o.hl, 0.9]].map(([u, v]) => [q[0] + u * c - v * s, q[2] + u * s + v * c]); q.seg = P.map((p, i) => this.city.stream.block(...p, ...P[(i + 1) % 4])).filter(Boolean); for (const k of q.seg) { k.own = true; if (q.low) k[5] = 1; } }
  }
  fl(o) { return this.low ? this.ground(o.x, o.z) : 0; }
  read() { const o = this.me, p = o.body.translation(), r = o.body.rotation(); o.x = p.x + this.ox; o.z = p.z + this.oz; o.y = p.y; o.a = headOf(r); o.rot = { x: r.x, y: r.y, z: r.z, w: r.w }; o.up = upOf(r); if (!Number.isFinite(p.x + p.y + p.z) || p.y - this.fl(o) < -3 || p.y > 40) o.lost = true; }
  /** On its side or roof and lying still: back on its wheels. */
  upright(dt) { const o = this.me, v = o.body.linvel(); o.tipped = o.up < 0.55 && Math.hypot(v.x, v.y, v.z) < 1 ? o.tipped + dt : 0; if (o.tipped < 1.4) return; o.tipped = 0; const p = o.body.translation(); o.body.setTranslation({ x: p.x, y: this.fl(o) + 0.35, z: p.z }, true); o.body.setRotation(yawQ(-o.a), true); o.body.setLinvel({ x: 0, y: 0, z: 0 }, true); o.body.setAngvel({ x: 0, y: 0, z: 0 }, true); }
}
export { CAR as CAR_SIZE };
