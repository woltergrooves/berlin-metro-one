// Berlin Life — U8Train: a train of the U8. It runs along x. Its timetable counts in the same steps as the U2 (stationSpacing), the stations of the U8 stand closer together: placeOf() translates.
import * as THREE from 'three';
import { Train } from '../Train.js';
import { sign } from '../Paint.js';
import { CONFIG } from '../../config.js';
import { U8_STOPS, U8_ALEX_INDEX, U8_SPACING, U8_Y, stopX } from '../../data/u8.js';

const DOORS = [-7.5, -2.5, 2.5, 7.5], STEP = CONFIG.train.stationSpacing, MAP = new THREE.PlaneGeometry(8.2 * 0.63, 1.52 * 0.25), SCREEN = new THREE.PlaneGeometry(5.9 * 0.6, 0.31);
export const stations = U8_STOPS.map((s, index) => ({ ...s, index, z: index * STEP }));
export class U8Train extends Train {
  constructor(parent, zc, { id, direction }) {
    super(parent, { id, line: 'U8', stations, direction, start: U8_ALEX_INDEX, delay: direction < 0 ? 0.8 : 1.6 }, { side: direction < 0 ? 'p' : 'n', slide: 0.58, film: 12.147 - 2.675 * 0.19 });
    this.platformSide = direction < 0 ? 1 : -1; this.group.position.set(0, U8_Y, zc + direction * 9.1);
    this.map = sign(1500, 280, null, { both: false }); const m = new THREE.Mesh(MAP, this.map.material); m.name = 'TrainRoute'; m.position.set(-5.3, 2.73, -1.58); this.group.add(m);
    this.screen = sign(1100, 190, null, { both: false }); for (const s of [-1, 1]) { const q = new THREE.Mesh(SCREEN, this.screen.material); q.name = 'TrainNext'; q.position.set(0, 2.73, s * 1.475); q.rotation.y = s > 0 ? Math.PI : 0; this.group.add(q); }
    this.snap();
  }
  get x() { return this.group.position.x; }
  get z() { return this.group.position.z; }
  get canUseDoors() { return this.timeline.doorsOpen && this.state === 'boarding' && this.door > 0.82; }
  /** The doors are open far enough for somebody to walk through (also while they are still opening). */
  get wide() { return this.door > 0.82 && /opening|boarding/.test(this.state); }
  /** In front of a door? x in the world. */
  nearDoor(x) { return DOORS.some(d => Math.abs(x - this.x - d) < 1.25); }
  get doorPlaces() { return DOORS; }
  place() { this.group.position.x = stopX(U8_ALEX_INDEX) + (this.timeline.z / STEP - U8_ALEX_INDEX) * U8_SPACING; }
  /** Without the real timetable: keep a train coming to the platform where you wait. */
  maintain(index, now) {
    const tl = this.timeline, near = this.direction < 0; if (index + this.direction < 0 || index + this.direction >= U8_STOPS.length) return;
    if (tl.stopsUntilStation(index) > CONFIG.train.maxLocalStopsAway) this.recenterNear(index, CONFIG.train.localLoopDelaySeconds);
    if (tl.etaToStation(index) > (near ? 12.5 : 16) && now - (this.fetched || -99) > 14) { this.recenterNear(index, near ? 0.8 : 1.6); this.fetched = now; }
  }

  paint() {
    const tl = this.timeline; if (!this.screen) return; const at = `${tl.currentStationIndex}`; if (at !== this.at) { this.at = at; this.map.draw((x, w, h) => this.paintMap(x, w, h)); }
    const s = tl.state, end = this.direction < 0 ? 'Wittenau' : 'Hermannstraße', arrow = `U8  ${this.direction < 0 ? '←' : '→'}  ${end}`;
    const [main, sub] = s === 'cruising' ? [`Nächster Halt  ${tl.destinationName}`, arrow] : s === 'depart-delay' ? ['Türen schließen', arrow] : [tl.originName, `Richtung ${end}`]; if (main + sub === this.said) return; this.said = main + sub;
    this.screen.draw((x, w, h) => { x.fillStyle = '#f4f1e8'; x.fillRect(0, 0, w, h); x.fillStyle = '#173b69'; x.fillRect(0, 0, 145, h); x.fillStyle = '#fff'; x.font = '900 70px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('U8', 72, h / 2); x.textAlign = 'left'; x.fillStyle = '#111'; x.font = '800 46px Arial'; x.fillText(main, 178, 70, 875); x.font = '600 31px Arial'; x.fillStyle = '#333'; x.fillText(sub, 178, 132, 860); });
  }
  paintMap(x, w, h) {
    const at = this.currentStationIndex, from = Math.max(0, Math.min(U8_STOPS.length - 7, at - 3)), xs = [250, 440, 630, 820, 1010, 1200, 1390]; x.fillStyle = '#f3f1e9'; x.fillRect(0, 0, w, h); x.fillStyle = '#173b69'; x.fillRect(20, 24, 150, 232); x.fillStyle = '#fff'; x.font = '900 72px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('U8', 95, 140);
    x.strokeStyle = '#173b69'; x.lineWidth = 15; x.beginPath(); x.moveTo(xs[0], 125); x.lineTo(xs.at(-1), 125); x.stroke();
    U8_STOPS.slice(from, from + 7).forEach((s, i) => { x.beginPath(); x.fillStyle = s.id === at ? '#f0c419' : '#fff'; x.strokeStyle = '#173b69'; x.lineWidth = 8; x.arc(xs[i], 125, 22, 0, Math.PI * 2); x.fill(); x.stroke(); x.fillStyle = '#111'; x.font = '600 21px Arial'; x.textAlign = 'center'; x.fillText(s.name, xs[i], 190, 170); });
    x.fillStyle = '#111'; x.font = '700 29px Arial'; x.textAlign = 'left'; x.fillText(this.direction < 0 ? '←  Wittenau' : 'Hermannstraße  →', 205, 48);
  }
}
