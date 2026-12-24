import { CONFIG } from '../config.js';

const OPEN = () => CONFIG.train.openDelaySeconds;
const DWELL = () => CONFIG.train.doorOpenSeconds;
const DEPART = () => CONFIG.train.departDelaySeconds;
const RIDE = () => CONFIG.train.estimatedRideSeconds;

/** How long a train is on its way when it has done this many metres (cruise() read the other way round). */
function rideTimeAt(done, distance, { ramp, total, top }) {
  const gain = top / ramp, start = 0.5 * top * ramp;
  if (done <= start) return Math.sqrt(2 * Math.max(0, done) / gain);
  return done <= distance - start ? ramp + (done - start) / top : total - Math.sqrt(2 * Math.max(0, distance - done) / gain);
}

/** real: the timetable of the VBB rules (RealService.js). Then every timeline can carry trip { id, dest, end }, plan { index, in, dest } for the boards, hold = not on the track now, and over = the last train of the night, it ends here. */
export class TrainTimeline {
  static real = false;
  constructor(spec, onStatus = null) {
    this.spec = spec;
    this.route = spec.stations;
    this.direction = spec.direction;
    this.onStatus = onStatus;
    this.initialDelay = Math.max(0, spec.initialDelaySeconds || 0);
    this.resetToApproachAt(spec.startStationIndex, this.initialDelay);
    this.setStatus(this.initialDelay > 0
      ? `${spec.line} towards ${this.terminusName} coming`
      : `${spec.line} towards ${this.terminusName} approaching ${this.originName}`);
  }

  get line() { return this.spec.line; }
  get terminusName() { return this.trip?.dest || this.plan?.dest || this.ends?.[this.direction > 0 ? 1 : 0] || (this.direction > 0 ? this.route.at(-1).name : this.route[0].name); }
  get originStation() { return this.route[this.currentStationIndex]; }
  get originName() { return this.originStation.name; }
  get destinationIndex() {
    if (this.over || this.trip?.end === this.currentStationIndex) return null;   // this trip goes no further
    const next = this.currentStationIndex + this.direction;
    return next >= 0 && next < this.route.length ? next : null;
  }
  get destinationStation() { return this.destinationIndex == null ? null : this.route[this.destinationIndex]; }
  get destinationName() { return this.destinationStation?.name || this.terminusName; }
  get isTerminal() { return this.destinationIndex == null; }

  resetToApproachAt(stationIndex, delaySeconds = 0) {
    this.currentStationIndex = Math.max(0, Math.min(this.route.length - 1, stationIndex));
    this.segmentOriginIndex = this.currentStationIndex;
    this.segmentDestinationIndex = this.destinationIndex;
    this.state = delaySeconds > 0 ? 'waiting-to-approach' : 'approaching';
    this.stateTime = 0;
    this.waitSeconds = Math.max(0, delaySeconds);
    this.z = this.originStation.z - this.direction * CONFIG.train.approachDistance;
    this.doorsOpen = false;
  }

  recenterNear(stationIndex, delaySeconds = CONFIG.train.localLoopDelaySeconds) {
    if (TrainTimeline.real) return false;   // the real timetable decides (RealService.js)
    const index = Math.max(0, Math.min(this.route.length - 1, stationIndex));
    const hasDeparture = index + this.direction >= 0 && index + this.direction < this.route.length;
    if (!hasDeparture) return false;
    this.resetToApproachAt(index, delaySeconds);
    this.setStatus(`${this.line} towards ${this.terminusName} coming`);
    return true;
  }

  setStatus(text) {
    this.status = text;
    if (this.onStatus) this.onStatus(text);
  }

  moveToward(targetZ, speed, delta) {
    const diff = targetZ - this.z;
    if (Math.abs(diff) <= 0.04) return true;
    const step = Math.sign(diff) * Math.min(Math.abs(diff), speed * delta);
    this.z += step;
    return Math.abs(targetZ - this.z) <= 0.04;
  }

  get routeProgress() {
    if (this.state === 'cruising' && this.segmentDestinationIndex != null) {
      const from = this.route[this.segmentOriginIndex].z;
      const to = this.route[this.segmentDestinationIndex].z;
      const length = to - from;
      if (Math.abs(length) < 0.001) return 1;
      return Math.max(0, Math.min(1, (this.z - from) / length));
    }
    if (this.state === 'opening-arrival') return 1;
    return 0;
  }

  get approachSeconds() {
    return CONFIG.train.approachDistance / CONFIG.train.approachSpeed;
  }

  get secondsUntilCurrentArrival() {
    if (this.state === 'waiting-to-approach') {
      return Math.max(0, this.waitSeconds - this.stateTime) + this.approachSeconds;
    }
    if (this.state === 'approaching') {
      return Math.abs(this.originStation.z - this.z) / CONFIG.train.approachSpeed;
    }
    return 0;
  }

  timeUntilDepartureFromCurrent() {
    if (this.state === 'waiting-to-approach' || this.state === 'approaching') {
      return this.secondsUntilCurrentArrival + OPEN() + DWELL() + DEPART();
    }
    if (this.state === 'opening-first' || this.state === 'opening-arrival') {
      return Math.max(0, OPEN() - this.stateTime) + DWELL() + DEPART();
    }
    if (this.state === 'boarding') {
      const dwell = this.isTerminal ? CONFIG.train.terminalDwellSeconds : DWELL();
      return Math.max(0, dwell - this.stateTime) + (this.isTerminal ? 0 : DEPART());
    }
    if (this.state === 'depart-delay') return Math.max(0, DEPART() - this.stateTime);
    return 0;
  }

  etaToStation(targetIndex) {
    if (TrainTimeline.real && this.plan?.index === targetIndex) return Math.max(0, this.plan.in);
    if (targetIndex < 0 || targetIndex >= this.route.length) return Infinity;

    // Train is currently travelling between two stations.
    if (this.state === 'cruising' && this.segmentDestinationIndex != null) {
      const nextIndex = this.segmentDestinationIndex;
      let t = Math.max(0.3, (1 - this.routeProgress) * RIDE());
      if (targetIndex === nextIndex) return t;
      let idx = nextIndex;
      let guard = 0;
      while (guard++ < this.route.length + 2) {
        if (idx === (this.direction > 0 ? this.route.length - 1 : 0)) {
          t += OPEN() + CONFIG.train.terminalDwellSeconds + CONFIG.train.recycleDelaySeconds + this.approachSeconds;
          idx = this.direction > 0 ? 0 : this.route.length - 1;
          if (targetIndex === idx) return t;
        }
        const next = idx + this.direction;
        if (next < 0 || next >= this.route.length) break;
        t += OPEN() + DWELL() + DEPART() + RIDE();
        idx = next;
        if (targetIndex === idx) return t;
      }
      return Infinity;
    }

    // Approaching or standing at the current station.
    const current = this.currentStationIndex;
    const arrivalCurrent = this.secondsUntilCurrentArrival;
    if (targetIndex === current) return arrivalCurrent;

    let t = this.timeUntilDepartureFromCurrent();
    let idx = current;
    let guard = 0;
    while (guard++ < this.route.length + 2) {
      if (idx === (this.direction > 0 ? this.route.length - 1 : 0)) {
        t += CONFIG.train.recycleDelaySeconds + this.approachSeconds;
        idx = this.direction > 0 ? 0 : this.route.length - 1;
        if (targetIndex === idx) return t;
        t += OPEN() + DWELL() + DEPART();
      }
      const next = idx + this.direction;
      if (next < 0 || next >= this.route.length) continue;
      t += RIDE();
      idx = next;
      if (targetIndex === idx) return t;
      t += OPEN() + DWELL() + DEPART();
    }
    return Infinity;
  }

  stopsUntilStation(targetIndex) {
    const n = this.route.length;
    if (this.direction > 0) return (targetIndex - this.currentStationIndex + n) % n;
    return (this.currentStationIndex - targetIndex + n) % n;
  }

  /** Into the station: the train brakes visibly instead of coming in at one speed and stopping dead. */
  approach(delta) {
    const to = this.originStation.z, key = `${this.currentStationIndex}|${this.direction}|${to}`;
    if (this.approachKey !== key) { this.approachKey = key; this.approachFrom = this.z; this.approachTime = Math.max(2.4, Math.abs(to - this.z) / Math.max(1, CONFIG.train.approachSpeed) * 1.08); this.stateTime = 0; }
    this.stateTime += delta;
    const t = Math.min(1, this.stateTime / this.approachTime);
    this.z = this.approachFrom + (to - this.approachFrom) * (1 - (1 - t) ** 2.35);
    if (t < 1) return;
    this.z = to; this.approachKey = null; this.arrive('opening-first');
  }
  /** Between two stations: pick up speed, cruise, brake. */
  cruise(delta) {
    const from = this.route[this.segmentOriginIndex].z, to = this.route[this.segmentDestinationIndex].z, distance = Math.abs(to - from), key = `${this.segmentOriginIndex}|${this.segmentDestinationIndex}|${this.direction}`;
    if (this.rideKey !== key) {
      const ramp = Math.min(1.55, Math.max(1.05, distance / 130)), total = Math.max(6.8, distance / Math.max(1, CONFIG.train.cruiseSpeed) + ramp);
      this.rideKey = key; this.curve = { ramp, total, top: distance / Math.max(0.2, total - ramp) };
      this.stateTime = rideTimeAt(Math.abs(this.z - from), distance, this.curve);   // not always 0: out of the open city a train comes in halfway (RealService.dive)
    }
    this.stateTime += delta;
    const { ramp, total, top } = this.curve, time = Math.min(total, this.stateTime), gain = top / ramp, left = total - time;
    const done = time < ramp ? 0.5 * gain * time * time : time <= total - ramp ? 0.5 * top * ramp + top * (time - ramp) : distance - 0.5 * gain * left * left;
    this.z = from + (Math.sign(to - from) || this.direction) * Math.min(distance, done);
    if (time < total && Math.abs(to - this.z) >= 0.03) return;
    this.z = to; this.currentStationIndex = this.segmentDestinationIndex; this.rideKey = null; this.arrive('opening-arrival');
  }
  arrive(state) { this.state = state; this.stateTime = 0; this.setStatus(`${this.originName} · train has stopped · doors opening`); }

  update(delta, { allowRecycle = true } = {}) {
    if (this.hold) return;
    if (this.state === 'approaching') return this.approach(delta);
    if (this.state === 'cruising' && this.segmentDestinationIndex != null) return this.cruise(delta);
    this.stateTime += delta;

    if (this.state === 'waiting-to-approach') {
      if (this.stateTime >= this.waitSeconds) {
        this.state = 'approaching';
        this.stateTime = 0;
        this.setStatus(`${this.line} towards ${this.terminusName} approaching ${this.originName}`);
      }
      return;
    }

    if ((this.state === 'opening-first' || this.state === 'opening-arrival') && this.stateTime >= OPEN()) {
      this.doorsOpen = true;
      this.state = 'boarding';
      this.stateTime = 0;
      this.setStatus(`${this.originName} · ${this.line} towards ${this.terminusName}`);
      return;
    }

    if (this.state === 'boarding') {
      if (this.isTerminal) {
        if (!allowRecycle) {
          this.stateTime = Math.min(this.stateTime, CONFIG.train.terminalDwellSeconds);
          return;
        }
        if (this.stateTime >= CONFIG.train.terminalDwellSeconds) {
          this.doorsOpen = false;
          this.state = 'recycling';
          this.stateTime = 0;
          this.setStatus(`Next ${this.line} towards ${this.terminusName} coming`);
        }
        return;
      }

      if (this.stateTime >= DWELL()) {
        this.doorsOpen = false;
        this.state = 'depart-delay';
        this.stateTime = 0;
        this.segmentOriginIndex = this.currentStationIndex;
        this.segmentDestinationIndex = this.destinationIndex;
        this.setStatus(`Doors closed · next: ${this.destinationName}`);
      }
      return;
    }

    if (this.state === 'depart-delay' && this.stateTime >= DEPART()) {
      this.state = 'cruising';
      this.stateTime = 0;
      this.setStatus(`${this.line} → ${this.destinationName}`);
      return;
    }

    if (this.state === 'recycling' && this.stateTime >= CONFIG.train.recycleDelaySeconds) {
      const startIndex = this.direction > 0 ? 0 : this.route.length - 1;
      this.resetToApproachAt(startIndex, 0);
      this.setStatus(`${this.line} towards ${this.terminusName} approaching ${this.originName}`);
    }
  }
}

// ── Ringbahn (S41/S42, Fase 45 deel b, 9 nov 2026): een route zonder eindpunten ─────────────────────
// De haltes liggen in de lijnwereld op x = 0, sp, 2·sp … (n−1)·sp; na de laatste halte volgt weer de eerste
// (op afstand sp). De trein keert nooit: de volgende halte is (index ± 1) modulo n. Midden in het stuk tussen
// de laatste en de eerste halte springt z met de ringlengte n·sp rond — daar ligt in LineWorld aan beide kanten
// hetzelfde tussenstuk, dus de sprong is onzichtbaar.
export class RingTimeline extends TrainTimeline {
  get sp() { return this.route[1].z - this.route[0].z; }
  get ringLength() { return this.sp * this.route.length; }
  get destinationIndex() { if (this.over) return null; const n = this.route.length; return ((this.currentStationIndex + this.direction) % n + n) % n; }
  /** z van halte `index` in de rijrichting vóór de trein (eventueel een ronde verder). */
  aheadZ(index) {
    const L = this.ringLength; let z = this.route[index].z;
    if (this.direction > 0) { while (z < this.z - 0.05) z += L; while (z - L >= this.z - 0.05) z -= L; }
    else { while (z > this.z + 0.05) z -= L; while (z + L <= this.z + 0.05) z += L; }
    return z;
  }
  wrap() {
    const L = this.ringLength, lo = this.route[0].z - this.sp / 2, hi = this.route.at(-1).z + this.sp / 2;
    if (this.z > hi) this.z -= L; else if (this.z < lo) this.z += L;
  }
  get routeProgress() {
    if (this.state === 'cruising' && this.segmentDestinationIndex != null) return Math.max(0, Math.min(1, 1 - Math.abs(this.aheadZ(this.segmentDestinationIndex) - this.z) / this.sp));
    return this.state === 'opening-arrival' ? 1 : 0;
  }
  get secondsUntilCurrentArrival() {
    if (this.state === 'waiting-to-approach') return Math.max(0, this.waitSeconds - this.stateTime) + this.approachSeconds;
    if (this.state === 'approaching') return Math.abs(this.originStation.z - this.z) / CONFIG.train.approachSpeed;
    return 0;
  }
  recenterNear(stationIndex, delaySeconds = CONFIG.train.localLoopDelaySeconds) {
    if (TrainTimeline.real) return false;
    this.resetToApproachAt(Math.max(0, Math.min(this.route.length - 1, stationIndex)), delaySeconds);
    this.setStatus(`${this.line} towards ${this.terminusName} coming`);
    return true;
  }
  etaToStation(target) {
    if (TrainTimeline.real && this.plan?.index === target) return Math.max(0, this.plan.in);
    const n = this.route.length, stop = OPEN() + DWELL() + DEPART();
    if (target < 0 || target >= n) return Infinity;
    const step = i => ((i + this.direction) % n + n) % n;
    if (this.state === 'cruising' && this.segmentDestinationIndex != null) {
      let idx = this.segmentDestinationIndex, t = Math.max(0.3, (1 - this.routeProgress) * RIDE());
      for (let k = 0; k <= n; k++) { if (idx === target) return t; t += stop + RIDE(); idx = step(idx); }
      return Infinity;
    }
    const current = this.currentStationIndex;
    if (target === current) return this.secondsUntilCurrentArrival;
    let t = this.timeUntilDepartureFromCurrent(), idx = current;
    for (let k = 0; k <= n; k++) { t += RIDE(); idx = step(idx); if (idx === target) return t; t += stop; }
    return Infinity;
  }
  update(delta, opts = {}) {
    if (this.state !== 'cruising') return super.update(delta, opts);
    this.stateTime += delta;
    const target = this.segmentDestinationIndex, tz = this.aheadZ(target);
    const speedFactor = Math.max(0.22, Math.min(1, Math.abs(tz - this.z) / 22));
    if (this.moveToward(tz, CONFIG.train.cruiseSpeed * speedFactor, delta)) {
      this.z = this.route[target].z;
      this.currentStationIndex = target;
      this.state = 'opening-arrival';
      this.stateTime = 0;
      this.setStatus(`${this.originName} · doors opening`);
    } else this.wrap();
  }
}
