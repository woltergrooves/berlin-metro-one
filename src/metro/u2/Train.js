// Berlin Life — U2Train: a train of the U2. It runs along z; its doors open to the platform between the two tracks.
import * as THREE from 'three';
import { Train } from '../Train.js';
import { sign } from '../Paint.js';
import { CONFIG } from '../../config.js';

const DOORS = [-8, -2.7, 2.7, 8], FONT = '-apple-system, BlinkMacSystemFont, Arial', ROUTE = new THREE.PlaneGeometry(6.8 * 0.66, 1.55 * 0.27), NEXT = new THREE.PlaneGeometry(3 * 0.44, 0.64 * 0.35);
export class U2Train extends Train {
  constructor(parent, { trackX, doorSide, ...spec }, onStatus) {
    super(parent, { line: 'U2', ...spec }, { turn: -Math.PI / 2, side: doorSide > 0 ? 'n' : 'p', slide: 1.05, film: 12.147 - 2.675 * 0.23 }, onStatus);
    this.trackX = trackX; this.doorSide = doorSide; this.stations = spec.stations;
    this.route = sign(1024, 260); this.next = sign(720, 160);
    const a = new THREE.Mesh(ROUTE, this.route.material), b = new THREE.Mesh(NEXT, this.next.material); a.name = 'TrainRoute'; b.name = 'TrainNext';
    a.position.set(-doorSide * 1.575, 2.72, 1); a.rotation.y = doorSide * Math.PI / 2; b.position.set(0, 2.59, this.direction > 0 ? -10.78 : 10.78); b.rotation.y = this.direction > 0 ? 0 : Math.PI; this.group.add(a, b);
    this.group.position.x = trackX; this.snap();
  }
  place() { this.group.position.z = this.timeline.z; }
  isAtStation(z) { return Math.abs(this.timeline.z - z) < 0.7; }
  /** Are you (z in the world) in front of a door? */
  isDoorCorridor(z) { const d = z - this.group.position.z; return DOORS.some(q => Math.abs(d - q) < 1.15); }
  get doorPlaces() { return DOORS; }
  setVisibleNear(z, yours) { this.group.visible = yours || !this.timeline.hold && Math.abs(this.group.position.z - z) < CONFIG.train.stationSpacing * 2.4; }

  paint() {
    const tl = this.timeline, key = `${tl.currentStationIndex}|${tl.destinationIndex}|${tl.state}|${tl.terminusName}`; if (key === this.key || !this.next) return; this.key = key;
    const route = `${tl.currentStationIndex}|${tl.destinationIndex}|${tl.terminusName}`; if (route !== this.routeKey) { this.routeKey = route; this.route.draw((x, w, h) => this.paintRoute(x, w, h)); }
    this.next.draw((x, w, h) => this.paintNext(x, w, h));
  }
  paintRoute(x, w, h) {
    x.fillStyle = '#f5f1e7'; x.fillRect(0, 0, w, h); x.fillStyle = '#161616'; x.font = `800 38px ${FONT}`; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillText(`U2  Richtung ${this.terminusName}`, 38, 52);
    const L = this.stations, at = this.currentStationIndex, d = this.direction, stops = []; for (let k = -2; k <= 4; k++) if (L[at + k * d]) stops.push(at + k * d);
    if (stops.length < 2) stops.push(Math.max(0, Math.min(L.length - 1, at + d))); const xs = stops.map((_, i) => 85 + i * (w - 170) / Math.max(1, stops.length - 1)), y = 132;
    x.strokeStyle = '#f2c900'; x.lineWidth = 14; x.beginPath(); x.moveTo(xs[0], y); x.lineTo(xs.at(-1), y); x.stroke();
    stops.forEach((s, i) => {
      const on = s === this.timeline.destinationIndex; x.beginPath(); x.arc(xs[i], y, on ? 17 : 13, 0, Math.PI * 2); x.fillStyle = on ? '#f2c900' : '#fff'; x.fill(); x.strokeStyle = '#181818'; x.lineWidth = 5; x.stroke();
      x.fillStyle = '#151515'; x.font = `${on ? '800 18px' : '650 16px'} -apple-system, Arial`; x.textAlign = 'center'; x.fillText(L[s].name, xs[i], 205, 140);
    });
  }
  paintNext(x, w, h) {
    const s = this.state, open = /opening|boarding/.test(s); x.fillStyle = '#0d0f10'; x.fillRect(0, 0, w, h); x.fillStyle = '#f4cf22'; x.fillRect(18, 20, 88, 120); x.fillStyle = '#111'; x.font = `900 42px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('U2', 62, 80);
    const [name, under] = open ? [this.originName, this.timeline.isTerminal ? 'Endstation · Bitte aussteigen' : `Richtung ${this.terminusName}`] : s === 'approaching' ? [this.originName, 'Einfahrt'] : [this.destinationName, s === 'depart-delay' ? 'Bitte zurückbleiben' : s === 'cruising' ? 'Nächster Halt' : `Richtung ${this.terminusName}`];
    x.textAlign = 'left'; x.fillStyle = '#f4cf22'; x.font = `800 39px ${FONT}`; x.fillText(name, 132, 62, w - 155); x.fillStyle = '#f0f0ed'; x.font = `650 24px ${FONT}`; x.fillText(under, 132, 111, w - 155);
  }
}
