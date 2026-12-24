// Berlin Life — life/CarPumps: petrol, diesel and power (roadmap 13c). 226 real filling stations (data/fuel.js), drawn here as two pumps, a charging post and a board with the price.
// Drive up, stop, press the yellow button: €20 a time (MOTOR.fill), three times fill a tank. An empty tank means walking pace, never standing still (CityDrive.js), and somebody can bring you five litres (phone, app Cars).
import * as THREE from 'three';
import { Kit } from '../street/RoomKit.js';
import { U } from '../city/CityMaterials.js';
import { cars } from '../state/Cars.js';
import { CARS, MOTOR } from '../data/economy.js';
import { FUEL } from '../data/fuel.js';
import { euro, note } from './Talk.js';

const SEE = 210, REACH = 9.5;
export class Pumps {
  constructor(o) { this.o = o; this.t = 0; this.live = new Map(); }
  update(dt, x, z) {
    if (this.lamp) this.lamp.opacity = U.night.value * 0.5; if ((this.t -= dt) > 0) return; this.t = 1; const S = this.o.city.stream; for (const [i, q] of [...this.live]) { const [px, pz] = FUEL[i]; if (Math.hypot(px - x, pz - z) > SEE + 40 || S.tileAt(px, pz) !== q.tile) { q.g.removeFromParent(); this.live.delete(i); } }
    FUEL.forEach(([px, pz, a], i) => { if (this.live.has(i) || Math.abs(px - x) > SEE || Math.abs(pz - z) > SEE || !S.loaded(px, pz, 12)) return; const g = this.make(); g.position.set(px, S.nav(px, pz) === 1 ? 0 : 0.1, pz); g.rotation.y = -a; this.o.city.root.add(g); const c = Math.cos(a), s = Math.sin(a), P = [[-0.55, -2.3], [0.55, -2.3], [0.55, 2.3], [-0.55, 2.3]].map(([u, v]) => [px + c * u - s * v, pz + s * u + c * v]); P.forEach((p, k) => S.block(...p, ...P[(k + 1) % 4])); this.live.set(i, { g, tile: S.tileAt(px, pz) }); });
  }
  make() {
    if (!this.model) {
      const g = (this.model = new THREE.Group()), b = new THREE.Group(), k = new Kit(g), L = MOTOR.litre, white = k.c('#eceeea', 0.4), blue = k.c('#1f5f8f', 0.5), dark = k.c('#1c1f22', 0.7), glow = k.mat({ color: '#fff3d6' }, true), face = k.tex(256, 384, (x, w, h) => { x.fillStyle = '#eceeea'; x.fillRect(0, 0, w, h); x.fillStyle = '#10201a'; x.fillRect(24, 40, 208, 120); x.fillStyle = '#9fe0a8'; x.font = '700 40px monospace'; x.textAlign = 'right'; x.fillText('20.00 €', 222, 90); x.font = '700 28px monospace'; x.fillText('Super', 222, 136); x.fillStyle = '#1f5f8f'; x.fillRect(0, 200, w, 14); x.fillStyle = '#16181a'; x.textAlign = 'center'; x.font = '700 24px Arial'; x.fillText('Bitte erst zahlen,', 128, 270); x.fillText('dann träumen', 128, 302); }), m = k.mat({ map: face, roughness: 0.5 });
      k.box(k.c('#a9aca8', 0.9), 1.1, 0.14, 4.6, 0, 0.07, 0, b); for (const v of [-1.25, 1.25]) { k.box(white, 0.55, 1.75, 0.8, 0, 1.0, v, b); k.box(blue, 0.6, 0.2, 0.86, 0, 1.96, v, b); for (const s of [-1, 1]) { k.panel(0.72, 1.1, face, s * 0.281, 1.2, v, s * Math.PI / 2, g).material = m; k.box(dark, 0.07, 0.3, 0.09, s * 0.3, 0.92, v + 0.31, b); const T = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.3, 0.8, 0.31], [0.44, 0.35, 0.28], [0.42, 0.4, 0.05], [0.3, 1.5, -0.02]].map(q => new THREE.Vector3(q[0] * s, q[1], v + q[2]))), 14, 0.018, 6); k.mesh(T, dark, 0, 0, 0, b); } } k.box(k.c('#2f9a5a', 0.4), 0.34, 1.5, 0.3, 0, 0.88, 0, b); k.box(glow, 0.36, 0.05, 0.32, 0, 1.6, 0, b); for (const v of [-2.15, 2.15]) k.mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.8, 10), k.c('#e0b21c', 0.6), 0, 0.5, v, b);
      const P = [3.4, -3.6], t = k.tex(256, 512, (x, w, h) => { x.fillStyle = '#1f5f8f'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '900 62px Arial'; x.fillText('SPRIT', 128, 78); [['Super', L.petrol], ['Diesel', L.diesel], ['Strom', L.power]].forEach(([n, c], i) => { const y = 112 + i * 130; x.fillStyle = '#0e1114'; x.fillRect(16, y, 224, 116); x.fillStyle = '#fff'; x.textAlign = 'left'; x.font = '700 27px Arial'; x.fillText(n, 28, y + 34); x.fillStyle = '#ffcf3a'; x.textAlign = 'right'; x.font = '900 60px monospace'; x.fillText((c / 100).toFixed(2), 224, y + 96); }); }); k.mesh(new THREE.CylinderGeometry(0.08, 0.09, 4.4, 10), k.c('#8d959a', 0.4, 0.6), P[0], 2.2, P[1], b); k.box(blue, 1.3, 2.6, 0.16, P[0], 3.6, P[1], b); for (const s of [-1, 1]) k.panel(1.26, 2.52, t, P[0], 3.6, P[1] + s * 0.085, s > 0 ? 0 : Math.PI, g, true); k.bake(b); g.add(b); for (const o of b.children) o.castShadow = o.receiveShadow = true;
      this.lamp = k.mat({ color: '#fff0d0', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, map: k.tex(64, 64, (x, w) => { const q = x.createRadialGradient(32, 32, 2, 32, 32, 32); q.addColorStop(0, '#fff'); q.addColorStop(0.5, '#555'); q.addColorStop(1, '#000'); x.fillStyle = q; x.fillRect(0, 0, w, w); }) }, true); const l = k.mesh(new THREE.PlaneGeometry(11, 13), this.lamp, 0, 0.03, 0, g); l.rotation.x = -Math.PI / 2; l.renderOrder = 3;
    } return this.model.clone();
  }
  near(x, z, r = REACH) { return FUEL.find(([a, b]) => Math.hypot(a - x, b - z) < r) || null; }
  /** In your own car, standing next to the pumps. */
  at(D, c) {
    if (!this.near(D.x, D.z)) return null; const p = cars.price(c), e = CARS[c.k].burns === 'power'; if (p < 100) return null; if ((globalThis.BerlinStreet?.balance() || 0) < p) { if (!this.poor) note(`⛽ ${euro(p)} a go here. You have less than that`); this.poor = true; return null; } this.poor = false; return { text: `${e ? 'Charge' : 'Fill up'} · ${euro(p)} · ${Math.round(cars.range(c))} of ${Math.round(cars.full(c.k))} km`, fn: () => { const n = cars.fill(c, 'Filling station'); if (!n) return void note('⛽ The card says no. The pump says nothing, very politely'); D.tick(0.5, 420, 0.08); note(`${e ? '🔌' : '⛽'} ${euro(n)} · good for ${Math.round(cars.range(c))} km`); } };
  }
  /** The nearest ones, for the map. */
  onMap(x, z) { return FUEL.map(([a, b]) => [Math.hypot(a - x, b - z), a, b]).sort((p, q) => p[0] - q[0]).slice(0, 8).map(([, a, b]) => ({ k: 'work', name: 'Filling station', x: a, z: b, icon: 'fuel', label: 'Petrol, diesel and power' })); }
}
