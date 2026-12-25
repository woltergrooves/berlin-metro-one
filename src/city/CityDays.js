// Berlin Life — CityDays (23 Dec 2026, roadmap 13): what you see in the street on a special day (src/state/SpecialDay.js).
//   strike    a picket with a banner at every U-Bahn entrance, until 14:00 · marathon  runners towards the Brandenburg Gate · snow  a neighbour with a shovel, whom you can help
import { Build, M, THREE, sign, put } from '../districts/kit.js';
import { Walker } from '../people/Crowd.js';
import { clock } from '../state/Clock.js';
import { limit } from '../state/Limit.js';
import { special } from '../state/SpecialDay.js';
import { pick } from '../state/Chance.js';

const RUN = [[-1210, 224], [-1960, 291], [-2082, 300], [-2620, 346]], KINDS = ['m_shirt', 'f_sweater', 'm_shirt', 'f_long'], rnd = i => { const s = Math.sin(i * 41.3 + 2.2) * 43758.5453; return s - Math.floor(s); };
export class CityDays {
  /** o: { city, game } */
  constructor(o) { Object.assign(this, o); this.root = new THREE.Group(); this.root.name = 'CityDays'; o.city.root.add(this.root); this.t = 0; this.L = []; this.key = ''; this.runners = []; this.dug = new Set(); }
  clear() { for (const q of this.L) { q.w.drop(); } this.L = []; for (const r of this.runners) r.w.drop(); this.runners = []; for (const c of [...this.root.children]) { c.removeFromParent(); c.traverse(o => o.geometry?.dispose?.()); } this.key = ''; }
  update(dt, eye, x, z) {
    for (const q of this.L) q.w.update(dt, eye, 60); for (const r of this.runners) if (r.w.update(dt, eye, 90) || !r.w.target) { r.i++; if (r.i >= RUN.length) { r.i = 1; r.w.pos.set(RUN[0][0], 0, RUN[0][1] + r.o); } r.w.to(RUN[r.i][0], RUN[r.i][1] + r.o); }
    if ((this.t += dt) < 1) return; this.t = 0; const id = special.id, h = clock.minute / 60;
    if (id === 'marathon' && h > 9 && h < 17 && Math.hypot(x + 2000, z - 296) < 420) { if (!this.runners.length) for (let i = 0; i < (this.city.stream.low ? 12 : 22); i++) { const k = rnd(i) * 0.96, a = RUN[1], b = RUN[3], o = (rnd(i + 50) - 0.5) * 5, w = new Walker(this.root, { x: a[0] + (b[0] - a[0]) * k, y: 0, z: a[1] + (b[1] - a[1]) * k + o, speed: 2.7 + rnd(i + 9) * 1.1, seed: 900 + i, kind: KINDS[i % 4] }); w.yaw = w.face = -Math.PI / 2; this.runners.push({ w, i: 3, o }); w.to(b[0], b[1] + o); } return; } if (this.runners.length) this.clear();
    if (id === 'strike' && special.on) { const e = this.city.stations.nearest(x, z)?.e, k = e ? `${e.place.n}:${e.x}` : ''; if (k === this.key || !e || Math.hypot(e.x - x, e.z - z) > 70) return; this.clear(); this.key = k; const S = this.city.stream, a = e.dir + Math.PI, [px, pz] = S.freeNear(e.x + Math.cos(a) * 3.4, e.z + Math.sin(a) * 3.4), yaw = Math.atan2(Math.cos(a), Math.sin(a)); for (let i = 0; i < 3; i++) { const u = (i - 1) * 0.95, w = new Walker(this.root, { x: px + Math.cos(yaw) * u, y: 0.1, z: pz - Math.sin(yaw) * u, yaw, seed: 700 + i, kind: ['m_parka', 'f_parka', 'm_old'][i] }); w.talk = i === 1; this.L.push({ w }); } const g = new THREE.Group(), b = new Build(); for (const s of [-1.25, 1.25]) b.cyl('#a0855c', 0.02, 0.02, 1.9, s, 0, 0.45, 6); g.add(b.mesh(M.stone()), put(sign('WIR STREIKEN HEUTE · BIS 14 UHR', 2.5, 0.62, { color: '#ffffff', bg: '#b3261e' }), 0, 0.95, 0.47)); g.position.set(px, 0.1, pz); g.rotation.y = yaw; this.root.add(g); this.at0 = [px, pz]; return; }
    if (id === 'snow' && h > 7 && h < 19) { if (this.L.length && Math.hypot(this.L[0].w.pos.x - x, this.L[0].w.pos.z - z) < 90) return; this.clear(); for (const [t] of this.city.life.lists) for (let i = 0; i < (t.doors?.length || 0); i += 2) { const X = t.doors[i] + t.cx, Z = t.doors[i + 1] + t.cz, D = Math.hypot(X - x, Z - z); if (D < 9 || D > 60) continue; const [a, b] = this.city.stream.freeNear(X, Z); if (this.city.stream.nav(a, b) !== 2) continue; const w = new Walker(this.root, { x: a, y: 0.1, z: b, yaw: rnd(i) * 6, seed: 640 + i, kind: 'm_old' }), g = new THREE.Group(), q = new Build(); q.bar('#a0855c', [0, 1.25, 0.25], [0, 0.12, 0.85], 0.018).box('#c8322a', 0.46, 0.3, 0.03, 0, 0.02, 0.92); g.add(q.mesh(M.stone())); g.position.set(a, 0.1, b); g.rotation.y = w.yaw; this.root.add(g); this.L.push({ w, dig: `${Math.round(a)},${Math.round(b)}` }); return; } return; }
    if (this.L.length) this.clear();
  }
  at(x, z) {
    const q = this.L[0]; if (!q || Math.hypot(q.w.pos.x - x, q.w.pos.z - z) > 2.2) return null; const say = t => this.game.ui?.notify?.(t);
    if (q.dig) return this.dug.has(q.dig) || !limit.left('snow', 3) ? null : { text: '❄️ Help to clear the snow (20 min)', fn: () => { this.dug.add(q.dig); limit.use('snow'); clock.pass(20); globalThis.BerlinStreet?.earn(800, 'Cleared the snow', { where: 'On the street', src: 'snow' }); say('“Until seven the pavement must be clear, that is the law. Here, for a coffee.” · +€8.00'); } };
    return { text: '✊ Ask what it is about', fn: () => say(pick(['“More people, or fewer trams. One of the two will happen anyway.”', '“I drive the night bus for nineteen years. Ask me when I last had a Sunday.”', '“From two o’clock it runs again. Walk a little, it is good for you.”'])) };
  }
  sleep() { this.clear(); }
}
