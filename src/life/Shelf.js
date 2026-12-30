// Berlin Life — life/Shelf: your things at home (roadmap 43). A low shelf that finds its own place against a wall in every kind of flat you live in, with up to twelve things on it that you can take into your hand.
//   findPlace(room, W, D) → [x, z, yaw] a free piece of wall, or null      Shelf.fits(room) is this a room where you live?      new Shelf(room, thing)      drop()
// What stands there: trade.shelf. Without a choice of yours: the finest things that you have (state/Trade.js). Records lean on the bottom board.
import { THREE, Talker, note } from './Talk.js';
import { homeOf } from './Pets.js';
import { Kit } from '../street/RoomKit.js';
import { SHELF } from '../data/collect.js';
import { chance } from '../state/Chance.js';
import { goods } from '../state/Goods.js';
import { self } from '../state/Self.js';
import { trade } from '../state/Trade.js';

const W = 1.3, D = 0.34, H = 1.24, PI = Math.PI, fill = (t, o) => t.replace(/\{(\w+)\}/g, (m, k) => o[k] ?? m), cap = t => t[0].toUpperCase() + t.slice(1);
/** Places that are better than what the search finds: kind of home → [x, z, yaw]. The wall there has a door or a cupboard that is no obstacle on the floor. */
export const AT = { altbau: [1.05, 4.46, PI], water: [3.3, 4.65, PI] };
/** Against a wall, on free floor, not in front of a door, a window or something that you use. */
export function findPlace(r, W, D) {
  const B = r.blocks || [], e = r.entry?.() || [0, r.D / 2], z0 = r.P?.zw ?? -r.D / 2, hit = (x0, x1, a, b, m) => B.some(([p, q, u, v]) => x1 > p - m && x0 < q + m && b > u - m && a < v + m); let best = null, bs = -1e9; const test = (x, z, yaw) => {
    const c = Math.abs(Math.cos(yaw)) > 0.5, [a, d] = c ? [W / 2, D / 2] : [D / 2, W / 2], fx = x + Math.sin(yaw) * 0.62, fz = z + Math.cos(yaw) * 0.62; if (Math.abs(x) + a > r.W / 2 + 0.001 || z + d > r.D / 2 + 0.001 || z - d < z0 + 0.45 || hit(x - a, x + a, z - d, z + d, 0.02) || hit(fx - (c ? 0.4 : 0.3), fx + (c ? 0.4 : 0.3), fz - (c ? 0.3 : 0.4), fz + (c ? 0.3 : 0.4), 0.05)) return; const door = Math.hypot(x - e[0], z - e[1]), near = Math.min(3, ...r.spots.map(q => Math.hypot(q.x - x, q.z - z))); if (door < 1.35 || near < 0.85) return; const s = Math.min(near, 1.8) * 1.5 + Math.min(door, 3) * 0.5 - Math.abs(x) * 0.02 + (c ? 0 : 0.3); if (s > bs) { bs = s; best = [x, z, yaw]; }
  };
  for (let u = z0 + 1; u < r.D / 2 - 0.6; u += 0.15) { test(-r.W / 2 + D / 2 + 0.07, u, PI / 2); test(r.W / 2 - D / 2 - 0.07, u, -PI / 2); } for (let u = -r.W / 2 + 0.7; u < r.W / 2 - 0.6; u += 0.15) test(u, r.D / 2 - D / 2 - 0.07, PI); return best;
}
export class Shelf {
  static fits(r) { return !!r.group && !!r.spots && !!homeOf(r) && goods.list.length > 0; }
  constructor(room, thing) {
    this.room = room; this.thing = thing; const p = (this.p = AT[room.P ? room.a?.k : room.kind || room.name] || findPlace(room, W, D)); if (!p) return; const [x, z, yaw] = p, k = (this.kit = new Kit(room.group)), g = (this.g = new THREE.Group()), b = new THREE.Group(), wood = k.c('#8a6242', 0.6), back = k.c('#6d4a30', 0.8); g.position.set(x, 0, z); g.rotation.y = yaw; room.group.add(g); for (const s of [-1, 1]) k.box(wood, 0.035, H, D, s * (W / 2 - 0.017), H / 2, 0, b); for (const y of [0.05, 0.46, 0.85, H]) k.box(wood, W, 0.03, D, 0, y, 0, b); k.box(back, W, H, 0.012, 0, H / 2, -D / 2 + 0.006, b); k.bake(b); g.add(b);
    const c = Math.abs(Math.cos(yaw)) > 0.5, [a, d] = c ? [W / 2, D / 2] : [D / 2, W / 2]; this.block = [x - a, x + a, z - d, z + d]; room.blocks?.push(this.block); this.lay(); this.talk = room.talker || new Talker({ parent: room.group, reach: 0, where: 'At home', src: 'home' }); this.own = !room.talker; if (this.own && room.focus) { const T = this.talk, old = room.focus; room.focus = function (...a) { const q = T.at(); return q ? { label: () => q.text, fn: q.fn } : old.apply(this, a); }; } this.spot = { x: x + Math.sin(yaw) * 0.25, y: 0.9, z: z + Math.cos(yaw) * 0.25, reach: 1.9, base: 0, label: () => (this.talk.on ? '' : SHELF.label), fn: () => this.talk.play(q => this.look(q)) }; room.spots.push(this.spot);
  }
  /** Only where the room has no talking of its own. */
  update(dt, eye) { if (this.own && this.g) this.talk.update(dt, eye); }
  lay() { this.t?.removeFromParent(); const t = (this.t = new THREE.Group()), L = trade.shelf, S = L.filter(g => goods.type(g.t).kind !== 'record').slice(0, 10), rec = [...L.filter(g => goods.type(g.t).kind === 'record'), ...goods.of('record').filter(g => !L.includes(g)).slice(-3)].slice(0, 3); this.g.add(t); this.L = [...S, ...rec]; S.forEach((g, i) => this.thing(this.kit, t, goods.type(g.t), [-0.42, -0.14, 0.14, 0.42, -0.42, -0.14, 0.14, 0.42, -0.36, 0.36][i], i < 4 ? H + 0.016 : i < 8 ? 0.866 : 0.476, 0.02, (chance(g.t, 'shelf') - 0.5) * 0.5, i < 4 ? 1 : 0.95)); rec.forEach((g, i) => this.thing(this.kit, t, goods.type(g.t), (i - (rec.length - 1) / 2) * 0.38, 0.066, 0, 0, 1)); }
  async look(c) {
    let i = this.L.length ? Math.floor(chance('shelf', 'look', trade.data.look || 0) * this.L.length) : -1; trade.data.look = (trade.data.look || 0) + 1; if (i < 0) return void await c.think(SHELF.empty, ['Not yet']); self.feel('mood', 1);
    for (let n = 0; n < 14; n++) { const g = this.L[i % this.L.length], q = goods.type(g.t), x = await c.think(cap(fill(SHELF.look[n % SHELF.look.length], { thing: q.kind === 'record' ? goods.short(g) : goods.name(g), line: q.line, how: goods.how(g) })), SHELF.a); if (x === 0) return; if (x === 1) { i++; continue; } const L = trade.shelf; if (x === 2) { trade.keep(L.filter(k => k.i !== g.i)); this.lay(); await c.think(SHELF.back, ['Go on']); if (!this.L.length) return; continue; } const M = goods.list.filter(k => !this.L.some(q2 => q2.i === k.i)).sort((a, b) => b.day - a.day || b.i - a.i).slice(0, 4); if (!M.length) { await c.think(SHELF.all, ['All right']); continue; } const k = await c.think(SHELF.out, [...M.map(g2 => (t => (t.length > 60 ? t.slice(0, 59) + '…' : t))(goods.short(g2))), 'Leave it']); if (k < M.length) { trade.keep([M[k], ...L]); this.lay(); i = 0; note(`It stands there as if it had always stood there`); } }
  }
  drop() { if (!this.g) return; const r = this.room; if (this.own) { this.talk.drop(); delete r.focus; } r.spots = r.spots.filter(s => s !== this.spot); if (r.blocks) r.blocks = r.blocks.filter(b => b !== this.block); this.g.removeFromParent(); this.kit.dispose(); this.g = null; }
}
