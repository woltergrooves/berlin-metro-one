// Berlin Life — districts/Room: a room of your own size to walk into: a club, a museum hall, a church, a ghost station, a stand.
//   class Club extends Room { constructor() { super({ name: 'Club', W: 18, D: 24, H: 5 }); this.build(k => { … }); } }
// Local axes: x −W/2 … W/2, z −D/2 … D/2, floor y = 0; the way out is a door in the wall z = +D/2 at x = `door` (default 0), 1.4 m wide.
// `k` is the Kit of RoomKit.js: k.box(material, sx, sy, sz, x, y, z) (centre!), k.c(colour, rough, metal), k.mat({…}, basic), k.tex, k.panel, k.mesh.
//   this.block(x0, x1, z0, z1)         you cannot walk there           this.spot(x, y, z, label, fn, reach)   what you look at is what the yellow button does
//   this.person({ x, z, yaw, kind, … })  somebody from Crowd.js        this.crowd([[x, y, z, yaw, pose, seed]])  many at once (StillCrowd.js)
//   tick(dt, eye)                       your own movement, every frame   this.beat = beats so far, for dancers
import * as THREE from 'three';
import { Kit, focus, lift } from '../street/RoomKit.js';
import { Walker } from '../people/Crowd.js';
import { StillCrowd } from '../people/StillCrowd.js';

export class Room {
  constructor({ name = '', W = 10, D = 12, H = 3.4, door = 0, wall = '#cfc8ba', floor = '#8a7a66', ceiling = '#e6e1d6', light = '#fff1d8', dim = 1 } = {}) {
    Object.assign(this, { name, W, D, H, door, spots: [], blocks: [], people: [], t: 0, on: null, beat: null }); this.group = new THREE.Group(); this.group.name = 'DistrictRoom'; const k = this.kit = new Kit(this.group), g = this.shell = new THREE.Group(); this.group.add(g);
    if (floor) k.box(k.c(floor, 0.7), W, 0.1, D, 0, -0.05, 0, g); if (ceiling) k.box(k.c(ceiling, 0.9), W, 0.1, D, 0, H + 0.05, 0, g);
    if (wall) { const m = k.c(wall, 0.92); k.box(m, 0.1, H, D, -W / 2 - 0.05, H / 2, 0, g); k.box(m, 0.1, H, D, W / 2 + 0.05, H / 2, 0, g); k.box(m, W, H, 0.1, 0, H / 2, -D / 2 - 0.05, g); const a = door - 0.75 + W / 2, b = W / 2 - door - 0.75; k.box(m, a, H, 0.1, -W / 2 + a / 2, H / 2, D / 2 + 0.05, g); k.box(m, b, H, 0.1, W / 2 - b / 2, H / 2, D / 2 + 0.05, g); k.box(m, 1.5, H - 2.3, 0.1, door, 2.3 + (H - 2.3) / 2, D / 2 + 0.05, g); k.box(k.mat({ color: '#dfe9ef' }, true), 1.5, 2.3, 0.04, door, 1.15, D / 2 + 0.12, g); for (const s of [-1, 1]) k.box(k.c('#f1ece0', 0.6), 0.08, 2.3, 0.16, door + s * 0.75, 1.15, D / 2, g); }
    this.light = light; this.dim = dim;
  }
  build(f) { f(this.kit, this.shell, this); this.kit.bake(this.shell); return this; }
  block(x0, x1, z0, z1) { this.blocks.push([Math.min(x0, x1), Math.max(x0, x1), Math.min(z0, z1), Math.max(z0, z1)]); return this; }
  spot(x, y, z, label, fn, reach = 1.9, obj = null) { const s = { x, y, z, label: typeof label === 'function' ? label : () => label, fn, reach, obj, base: obj ? obj.scale.x : 0 }; this.spots.push(s); return s; }
  person(o) { const w = new Walker(this.group, { y: 0, ...o }); for (const k of ['sit', 'seat', 'phone', 'talk', 'pose']) if (o[k] !== undefined) w[k] = o[k]; this.people.push(w); return w; }
  crowd(L) { (this.many ||= new StillCrowd(this.group, { max: 160, shadow: false })).set(L); }
  entry() { return [this.door, this.D / 2 - 1, 0]; }
  leaving(x, z) { return z > this.D / 2 - 0.12 && Math.abs(x - this.door) < 0.7; }
  resolve(x0, z0, x, z) { const r = 0.3, { W, D } = this; x = Math.max(-W / 2 + r, Math.min(W / 2 - r, x)); z = Math.max(-D / 2 + r, z); for (const [a, b, c, d] of this.blocks) if (x > a - r && x < b + r && z > c - r && z < d + r) { if (!(x0 > a - r && x0 < b + r)) x = x0; else z = z0; } if (z > D / 2 - 0.35 && Math.abs(x - this.door) > 0.5) z = D / 2 - 0.35; return [x, z]; }
  focus(x, z, yaw) { return (this.on = focus(this.spots, x, z, yaw)); }
  tick() {}
  update(dt, eye, daylight) { this.t += dt; this.daylight = daylight; lift(this.spots, this.on, dt); for (const w of this.people) w.update(dt, eye, 40); this.many?.update(dt, this.beat); this.tick(dt, eye); }
  dispose() { for (const w of this.people) w.drop(); this.many?.dispose(); this.music?.stop?.(); this.closed?.(); this.kit.dispose(); this.group.removeFromParent(); }
}
