// Berlin Life — U8Passengers: who waits on the platforms of the U8 and rides along. How people look and move: src/people/ (Crowd.js).
//   state: wait → board → ride → exit → leave → away (and after a while somebody new waits there)
import * as THREE from 'three';
import { host, unhost } from '../../people/Crowd.js';

/** Places in a train: x, z, sit. Everybody has a place of their own. */
const PLACES = [[-5.5, -1.16, 1], [0.45, 1.16, 1], [5.5, -1.16, 1], [-9.9, 1.16, 1], [-0.45, -1.16, 1], [-4.7, 1.16, 1], [9.9, -1.16, 1], [4.7, 1.16, 1], [-7.2, 0.22], [-4.8, 0.28], [-2.4, 0.2], [0, 0.3], [2.4, 0.2], [4.8, 0.28], [7.2, 0.22], [-6, 0.82], [-3, 0.82], [3, 0.82], [6, 0.82]];
const FLOOR = 0.09, GROUND = 0.07, EACH = matchMedia('(pointer: coarse)').matches ? 9 : 13;   // GROUND: the floor of these stations lies a little higher than the feet of the platform
export class U8Passengers {
  constructor(world, trains) { this.world = world; this.trains = trains; this.at = new Map(); this.riders = new Set(); this.stops = new Map(); this.places = new Map(trains.map(t => [t, new Map()])); world.dropped = i => { for (const n of this.at.get(i) || []) if (n.state !== 'ride') this.remove(n); this.at.delete(i); }; }
  /** The people of a station that comes into view. */
  fill(s) {
    const i = s.index, L = []; this.at.set(i, L); for (let j = 0; j < EACH; j++) {
      const seed = i * 11 + j, n = { g: new THREE.Group(), state: 'wait', seed, floor: GROUND, phone: seed % 3 === 0, sit: false, x: -21 + j * (42 / EACH) + ((i * 7 + j * 13) % 10) * 0.22, z: (j % 2 ? 1 : -1) * (2.7 + ((i * 5 + j * 3) % 7) * 0.16), yaw: (j % 2 ? 0 : Math.PI) + (((i + j * 5) % 9) - 4) * 0.14, station: s, train: null };
      n.g.name = 'Passenger'; this.stand(n); host(n, { seed: seed * 31 + 7 }); L.push(n);
    }
  }
  stand(n) { n.state = 'wait'; n.station.group.add(n.g); n.g.position.set(n.x, FLOOR, n.z); n.g.rotation.y = n.yaw; }
  remove(n) { unhost(n); n.g.removeFromParent(); this.riders.delete(n); this.free(n); }
  free(n) { for (const p of this.places.values()) if (p.get(n.place) === n) p.delete(n.place); }
  walk(n, x, z, dt, pace) { const p = n.g.position, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < 0.04) return true; const q = Math.min(d, pace * dt); p.x += dx / d * q; p.z += dz / d * q; n.g.rotation.y = Math.atan2(dx, dz); return d < 0.12; }
  /** Doors open: up to three get off, up to four get on. */
  open(t) {
    const i = t.currentStationIndex, key = `${i}:${t.direction}`; if (this.stops.get(t) === key) return; this.stops.set(t, key); const s = this.world.stations.get(i), mine = [...this.riders].filter(n => n.train === t); for (const n of mine) n.left--;
    for (const n of mine.filter(n => n.left < 0).slice(0, 3)) { this.riders.delete(n); this.free(n); if (!s || !this.at.has(i)) { this.remove(n); continue; } s.group.attach(n.g); n.station = s; n.state = 'exit'; n.sit = n.phone = false; n.g.position.y = FLOOR; n.to = [t.x - s.group.position.x + t.doorPlaces[n.door % 4], t.z - s.group.position.z + t.platformSide * 4]; this.at.get(i).push(n); }
    (this.at.get(i) || []).filter(n => n.state === 'wait' && Math.abs(n.x) < 13).slice(0, 4).forEach((n, k) => { n.state = 'board'; n.train = t; n.door = k; n.phone = false; });
  }
  update(dt) {
    for (const s of this.world.stations.values()) if (s.group.visible && !this.at.has(s.index)) this.fill(s); for (const t of this.trains) if (t.wide) this.open(t); const now = performance.now();
    for (const L of this.at.values()) for (let k = L.length - 1; k >= 0; k--) {
      const n = L[k], s = n.station.group; if (n.state === 'board') {
        const t = n.train; if (!t.wide) { n.state = 'wait'; n.train = null; n.g.position.set(n.x, FLOOR, n.g.position.z); continue; }
        if (this.walk(n, t.x - s.position.x + t.doorPlaces[n.door % 4], t.z - s.position.z + t.platformSide * 0.95, dt, 1.8)) this.ride(n, t);
      } else if (n.state === 'exit') { if (this.walk(n, ...n.to, dt, 1.6)) { n.state = 'leave'; n.to = [n.g.position.x + (n.seed % 2 ? 8 : -8), n.g.position.z]; } }
      else if (n.state === 'leave') { if (this.walk(n, ...n.to, dt, 1.2)) { n.state = 'gone'; n.back = now + 14000 + (n.seed % 9) * 2500; } }
      else if (n.state === 'gone' && now > n.back) { n.phone = n.seed % 3 === 0; this.stand(n); }
    }
  }
  ride(n, t) {
    const used = this.places.get(t); let i = PLACES.findIndex((_, k) => !used.has(k)); if (i < 0) i = n.seed % PLACES.length; used.set(i, n); const [x, z, sit] = PLACES[i]; t.group.add(n.g); n.g.position.set(x, 0.12, z); n.g.rotation.y = sit ? (z < 0 ? 0 : Math.PI) : (n.seed % 7 - 3) * 0.1;
    const L = this.at.get(n.station.index); L?.splice(L.indexOf(n), 1); n.place = i; n.sit = !!sit; n.phone = n.seed % 2 === 1; n.state = 'ride'; n.left = 1 + n.seed % 3; n.train = t; this.riders.add(n);
  }
}
