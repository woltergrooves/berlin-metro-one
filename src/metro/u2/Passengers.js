// Berlin Life — U2Passengers: who waits, walks, sits, boards and rides on the U2. How people look and move: src/people/ (Crowd.js gives everybody close to you a figure).
//   state: wait → board (to the door) → enter (inside, to a place) → ride → exit (out) → leave (to the stairs) → gone
import * as THREE from 'three';
import { host, unhost } from '../../people/Crowd.js';
import { look } from '../../state/Chance.js';

const BUSY = { alexanderplatz: 1, 'zoologischer-garten': 1, 'potsdamer-platz': 0.95, stadtmitte: 0.9, wittenbergplatz: 0.9, gleisdreieck: 0.85, nollendorfplatz: 0.8, 'schoenhauser-allee': 0.78, pankow: 0.72, ruhleben: 0.55 };
const rnd = (a, b) => a + look() * (b - a), pick = a => a[look() * a.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const SEATS = [[1.82, -15, Math.PI], [2.88, -15, Math.PI], [4.12, 15, 0], [5.18, 15, 0]], FLOOR = 0.03, small = () => matchMedia('(pointer: coarse)').matches || /iPad|iPhone|iPod/i.test(navigator.userAgent);
/** A free place in a train: half of the people sit. */
const placeIn = z => (look() < 0.5 ? { x: (look() < 0.5 ? -1 : 1) * 1.16, z: pick([-10.1, -5.1, 0, 5.1, 10.1]) + (look() < 0.5 ? -0.42 : 0.42), sit: true } : { x: rnd(-0.62, 0.62), z: clamp(z + rnd(-2.5, 2.5), -9.4, 9.4), sit: false });

export class U2Passengers {
  constructor(root, stations, trains) {
    this.root = root; this.stations = stations; this.trains = trains; this.list = new Set(); this.at = -1; this.more = 0; this.stops = new Map(); const phone = small(); this.waiting = phone ? 12 : 20; this.max = phone ? 26 : 42; this.boarding = phone ? 3 : 5;
    for (const t of trains) for (let i = phone ? 2 : 4; i--;) { const n = this.add('ride', t.group, rnd(-0.7, 0.7), rnd(-8, 8)); this.rides(n, t); }
  }
  add(state, parent, x, z) { const n = { g: new THREE.Group(), state, pace: rnd(1.1, 1.65), station: -1, dir: 1, train: null, sit: false, phone: look() < 0.34, t: rnd(1, 5), to: null, hurry: false }; n.g.name = 'Passenger'; n.g.position.set(x, FLOOR, z); parent.add(n.g); host(n); this.list.add(n); return n; }
  remove(n) { unhost(n); n.g.removeFromParent(); this.list.delete(n); }
  rides(n, t) { n.state = 'ride'; n.train = t; n.station = t.currentStationIndex; n.off = clamp(n.station + t.direction * (1 + (look() * 3 | 0)), 0, this.stations.length - 1); n.phone = look() < 0.46; n.spot = placeIn(n.g.position.z); n.to = [n.spot.x, n.spot.z]; }
  /** Fill the platform where you are. */
  fill(i) {
    const st = this.stations[i], here = [...this.list].filter(n => n.state === 'wait' && n.station === i).length, want = Math.max(3, Math.round(this.waiting * (BUSY[st.id] ?? 0.66))), seats = [...SEATS];
    for (let k = Math.min(want - here, this.max - this.list.size); k > 0; k--) {
      const s = look() < 0.27 && seats.splice(look() * seats.length | 0, 1)[0], n = this.add('wait', this.root, s ? s[0] : rnd(-0.1, 5.2), st.z + (s ? s[1] : rnd(-25, 25))); n.station = i; n.dir = i === 0 ? 1 : i === this.stations.length - 1 ? -1 : look() < 0.5 ? -1 : 1; if (s) { n.sit = true; n.g.rotation.y = s[2]; n.phone = look() < 0.58; }
    }
  }
  /** A train has opened its doors: some of those who wait for this direction get on. */
  open(t) {
    const i = t.currentStationIndex, side = t.trackX < 2.5 ? 1 : -1; [...this.list].filter(n => n.state === 'wait' && n.station === i && n.dir === t.direction).sort(() => look() - 0.5).slice(0, this.boarding)
      .forEach(n => { n.state = 'board'; n.train = t; n.door = pick(t.doorPlaces); n.sit = n.phone = false; n.to = [t.trackX + side * 1.72, t.group.position.z + n.door]; n.hold = 0.76; n.hurry = Math.hypot(n.to[0] - n.g.position.x, n.to[1] - n.g.position.z) > 5.2; });
  }
  /** One step towards n.to. → true when there. */
  walk(n, dt, pace) {
    const p = n.g.position, dx = n.to[0] - p.x, dz = n.to[1] - p.z, d = Math.hypot(dx, dz); if (d < 0.05) return true; const q = Math.min(d, pace * dt); p.x += dx / d * q; p.z += dz / d * q; n.g.rotation.y = Math.atan2(dx, dz); return d < 0.13;
  }
  update(dt, at) {
    if (at !== this.at) { this.at = at; for (const n of this.list) if ((n.state === 'wait' || n.state === 'leave') && Math.abs(n.station - at) > 1) this.remove(n); this.fill(at); } else if ((this.more += dt) > 5) { this.more = 0; this.fill(at); }
    for (const t of this.trains) { const k = `${t.currentStationIndex}:${t.doorsOpen}`; if (this.stops.get(t) !== k) { this.stops.set(t, k); if (t.doorsOpen) this.open(t); } }
    for (const n of this.list) this[n.state](n, dt);
  }
  wait(n, dt) {
    if (n.sit) return; if ((n.t -= dt) <= 0) { n.t = rnd(2, 6); if (n.phone) n.phone = false; else if (look() < 0.26) { n.phone = true; n.t = rnd(2, 5); n.to = null; } else { const z = this.stations[n.station].z; n.to = [clamp(n.g.position.x + rnd(-1.8, 1.8), -0.2, 5.4), clamp(n.g.position.z + rnd(-5, 5), z - 28, z + 28)]; } }
    if (n.to && !n.phone && this.walk(n, dt, 0.45)) n.to = null;
  }
  board(n, dt) {
    const t = n.train; if (!t.doorsOpen || t.currentStationIndex !== n.station) { n.state = 'wait'; n.train = n.to = null; n.hurry = false; return; } if ((n.hold -= dt) > 0) return;
    if (this.walk(n, dt, n.pace * (n.hurry ? 1.75 : 1.2))) { t.group.attach(n.g); n.state = 'enter'; n.hurry = false; n.to = [t.trackX < 2.5 ? 0.62 : -0.62, n.door + rnd(-1, 1)]; }
  }
  enter(n, dt) { if (this.walk(n, dt, n.pace)) this.rides(n, n.train); }
  ride(n, dt) {
    if (n.to && this.walk(n, dt, 0.62)) { n.to = null; if (n.spot.sit) { n.sit = true; n.g.rotation.y = n.spot.x < 0 ? Math.PI / 2 : -Math.PI / 2; } }
    const t = n.train; if (!t.doorsOpen || t.currentStationIndex !== n.off) return; this.root.attach(n.g); n.g.position.y = FLOOR; n.station = n.off; n.state = 'exit'; n.sit = n.phone = false; n.to = [t.trackX < 2.5 ? 0.35 : 4.95, this.stations[n.station].z + rnd(-4, 4)]; n.train = null;
  }
  exit(n, dt) { if (this.walk(n, dt, n.pace * 1.15)) { n.state = 'leave'; n.t = 8; n.to = [rnd(0.5, 4.8), this.stations[n.station].z + (look() < 0.5 ? -1 : 1) * rnd(25, 31)]; } }
  leave(n, dt) { this.walk(n, dt, n.pace); if ((n.t -= dt) < 0 || Math.abs(n.station - this.at) > 1) this.remove(n); }
}
