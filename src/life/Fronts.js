// Berlin Life — life/Fronts: a front door with a sign on a real house, for a place that is always there (roadmap 13g: Tierheim, practice, gym, evening school, university).
//   new Fronts(o, [{ id, door: [x, z, yaw], name, sub, col (door), sign (board), ink, map: { icon, label, open } }])      update(dt, x, z)      at(x, z) → the place whose door you stand at      onMap()
import { THREE } from './Talk.js';
import { Kit } from '../street/RoomKit.js';

const NEAR = 170;
export class Fronts {
  constructor(o, L) { this.o = o; this.L = L; this.t = 0; this.live = new Map(); this.root = new THREE.Group(); this.root.name = 'LifeFronts'; o.city.root.add(this.root); this.kit = new Kit(this.root); for (const p of L) { const [x, z, a] = p.door; p.x = x + Math.sin(a) * 1.1; p.z = z + Math.cos(a) * 1.1; } }
  update(dt, x, z) { if ((this.t -= dt) > 0) return; this.t = 0.7; for (const p of this.L) { const near = Math.hypot(p.x - x, p.z - z) < NEAR, g = this.live.get(p.id); if (near && !g && this.o.city.stream.loaded(p.x, p.z, 25)) this.build(p); else if (!near && g) { g.removeFromParent(); g.traverse(q => { if (q.isMesh && q.geometry !== this.kit.unit) q.geometry.dispose(); }); this.live.delete(p.id); } } }
  build(p) {
    const k = this.kit, g = new THREE.Group(), b = new THREE.Group(), [x, z, yaw] = p.door, m = k.c(p.col, 0.5), st = k.c('#d8cfbd', 0.8), pane = k.c('#2a363e', 0.18, 0.25); g.position.set(x, 0.1, z); g.rotation.y = yaw; k.box(st, 2.1, 2.75, 0.12, 0, 1.375, 0.05, b); for (const s of [-1, 1]) { k.box(m, 0.86, 2.4, 0.08, s * 0.44, 1.2, 0.12, b); k.box(pane, 0.62, 1.45, 0.02, s * 0.44, 1.5, 0.165, b); k.box(k.c('#c9ccd0', 0.3, 0.8), 0.035, 0.5, 0.05, s * 0.08, 1.1, 0.19, b); } k.box(k.c('#b9b2a4', 0.9), 2.0, 0.1, 0.5, 0, 0, 0.28, b); k.box(k.c('#3a4045', 0.5, 0.4), 2.7, 0.07, 0.9, 0, 2.86, 0.45, b); k.box(k.mat({ color: '#ffe9c0' }, true), 0.5, 0.05, 0.12, 0, 2.8, 0.5, b);
    if (p.more) p.more(k, b); k.bake(b); g.add(b); this.tex ||= new Map(); if (!this.tex.has(p.id)) this.tex.set(p.id, k.tex(1024, 256, (c, w, h) => { c.fillStyle = p.sign; c.fillRect(0, 0, w, h); c.fillStyle = p.ink; c.textAlign = 'center'; let s = 112; do { c.font = `800 ${s}px "Helvetica Neue", Arial`; s -= 6; } while (c.measureText(p.name).width > w - 70 && s > 40); c.fillText(p.name, w / 2, 128); s = 56; do { c.font = `600 ${s}px Arial`; s -= 4; } while (c.measureText(p.sub).width > w - 70 && s > 28); c.fillText(p.sub, w / 2, 212); }));
    k.box(k.c(p.sign, 0.6), 3.3, 0.86, 0.07, 0, 3.4, 0.1 + (p.out || 0), g); k.panel(3.2, 0.8, this.tex.get(p.id), 0, 3.4, 0.142 + (p.out || 0), 0, g); this.root.add(g); this.live.set(p.id, g);
  }
  at(x, z) { return this.L.find(p => Math.hypot(p.x - x, p.z - z) < 1.9) || null; }
  door(id) { const [x, z, yaw] = this.L.find(p => p.id === id).door; return { x, z, yaw }; }
  onMap() { return this.L.map(p => ({ k: 'work', name: p.name, x: p.x, z: p.z, icon: p.map.icon, label: p.map.label(), shut: p.map.open ? !p.map.open() : false })); }
}
