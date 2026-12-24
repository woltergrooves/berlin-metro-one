// Berlin Life — Train: one train of the U2 or the U8. The timetable part is TrainTimeline (when it comes, opens, leaves); this is the train you see:
// a car from TrainModels, sliding doors, the destination in front and the signs inside. The trains of the other lines: lines/LineTrains.js.
import * as THREE from 'three';
import { TrainTimeline } from './TrainTimeline.js';
import { TrainModels, makeCar, moveDoors } from './TrainModels.js';
import { sleeper } from './Rest.js';
import { sign } from './Paint.js';

const smooth = t => t * t * (3 - 2 * t), FILM = new THREE.PlaneGeometry(1.62, 0.215);
export class Train {
  /** at = { x, y, z } of the track, turn = around the upright axis, side = 'p' or 'n': where the doors open, slide = how far, film = x of the destination in front. */
  constructor(parent, { id, line, stations, direction, start, delay }, { turn = 0, side, slide, film }, onStatus = null) {
    this.id = id; this.line = line; this.moved = 0;   // moved = how far it went this frame (who is in it goes along)
    this.side = side; this.slide = slide; this.door = 0;
    this.group = sleeper(new THREE.Group()); this.group.name = `Train:${id}`; parent.add(this.group);
    this.car = sleeper(new THREE.Group()); this.car.rotation.y = turn; this.group.add(this.car); this.unit = null;
    this.film = sign(768, 100, null, { both: false }); for (const end of [-1, 1]) { const m = new THREE.Mesh(FILM, this.film.material); m.name = 'LiveDestination'; m.position.set(end * film, 2.675, 0); m.rotation.y = end * Math.PI / 2; this.car.add(m); }
    this.timeline = new TrainTimeline({ id, line, stations, direction, startStationIndex: start, initialDelaySeconds: delay }, text => { if (this.timeline) this.show(); onStatus?.(this, text); });
    void TrainModels.load(line).then(t => { this.unit = makeCar(t); this.car.add(this.unit.group); this.open(); });
  }
  get state() { return this.timeline.state; }
  get doorsOpen() { return this.timeline.doorsOpen; }
  get direction() { return this.timeline.direction; }
  get currentStationIndex() { return this.timeline.currentStationIndex; }
  get routeProgress() { return this.timeline.routeProgress; }
  get originName() { return this.timeline.originName; }
  get destinationName() { return this.timeline.destinationName; }
  get terminusName() { return this.timeline.terminusName; }
  etaToStation(index) { return this.timeline.etaToStation(index); }

  open() { if (this.unit) moveDoors(this.unit, this.side, this.slide * smooth(this.door)); }
  /** Everything that is written on and in the train. */
  show() {
    const text = `${this.line} ${this.terminusName}`; if (text !== this.written) { this.written = text; this.film.draw((x, w, h) => { x.fillStyle = '#080b0b'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd05b'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '600 67px monospace'; x.fillText(text, 384, 52, 742); }); }
    this.paint?.();
  }
  /** Put where the timetable says it is, doors shut (RealService gives a train another trip). */
  snap() { this.door = 0; this.open(); this.place(); this.moved = 0; this.show(); }
  /** Bring this train to a station you are waiting at. → true when it moved. */
  recenterNear(index, delay) { const moved = this.timeline.recenterNear(index, delay); if (moved) this.snap(); return moved; }
  update(delta, { rider = false } = {}) {
    const tl = this.timeline, from = tl.z; this.moved = 0; if (tl.hold) return; tl.update(delta, { allowRecycle: !rider }); this.moved = tl.z - from; this.place();
    const to = tl.doorsOpen ? 1 : 0; if (this.door === to) return; const step = delta / (to > this.door ? 0.72 : 0.86); this.door = to > this.door ? Math.min(to, this.door + step) : Math.max(to, this.door - step); this.open();
  }
}
