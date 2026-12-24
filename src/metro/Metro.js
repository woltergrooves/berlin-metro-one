// Berlin Life — Metro: the U2, the U8 and Alexanderplatz in one place, in a fixed order. The game asks three things of it every frame (core/Game.js):
//   walk(player, delta)   where your feet can go (Walking.js); trains have moved just before that, so whoever rides along goes with them
//   update(delta)         everything around you: which stations exist and are drawn, people, signs, what you look at
//   sound(delta)          Sound.js
// Only the part where you are works. On another line or out in the city all this sleeps.
//   u2/ World, Train, Passengers, DepartureBoard   u8/ World, Train, Passengers   Hub (Alexanderplatz)   StationModels, TrainModels   PlatformObjects + Tickets
import { CONFIG } from '../config.js';
import { U2_START_INDEX } from '../data/u2.js';
import { U8_ALEX_INDEX, U8_STOPS, U8_Z_REL } from '../data/u8.js';
import { TrainTimeline } from './TrainTimeline.js';
import { StationModels } from './StationModels.js';
import { PlatformObjects } from './PlatformObjects.js';
import { Tickets } from './Tickets.js';
import { Hub } from './Hub.js';
import { Sound } from './Sound.js';
import { Hoff } from './Hoff.js';
import { U2World } from './u2/World.js';
import { U2Train } from './u2/Train.js';
import { U2Passengers } from './u2/Passengers.js';
import { U8World } from './u8/World.js';
import { U8Train } from './u8/Train.js';
import { U8Passengers } from './u8/Passengers.js';
import { areaAt, walk } from './Walking.js';
import { u8Stop } from './Place.js';

export class Metro {
  constructor(game) {
    this.game = game; const { scene, stations } = game, alex = (this.alex = stations.find(s => s.id === 'alexanderplatz')); this.zc = alex.z + U8_Z_REL; this.checked = 0;
    this.tickets = new Tickets(game); this.objects = new PlatformObjects(game.interaction, this.tickets); const parts = { models: StationModels, objects: this.objects };
    this.u2 = []; this.line2 = new U2World(scene, stations, this.u2, parts); const T = CONFIG.train;
    this.u2.push(new U2Train(this.line2.root, { id: 'u2-ruhleben', stations, direction: 1, start: U2_START_INDEX, trackX: T.tracks.ruhleben, doorSide: 1, delay: 0 }), new U2Train(this.line2.root, { id: 'u2-pankow', stations, direction: -1, start: U2_START_INDEX + 1, trackX: T.tracks.pankow, doorSide: -1, delay: T.reverseInitialDelaySeconds }));
    this.line8 = new U8World(scene, this.zc, parts); this.u8 = [new U8Train(this.line8.root, this.zc, { id: 'A', direction: -1 }), new U8Train(this.line8.root, this.zc, { id: 'B', direction: 1 })];
    this.hub = new Hub(scene, alex); this.hoff = new Hoff(game, this.line2.root, alex); this.people2 = new U2Passengers(this.line2.root, stations, this.u2); this.people8 = new U8Passengers(this.line8, this.u8); this.noise = new Sound(game);
  }
  get trainU8() { const p = this.game.player; return p.__u8Active ? this.u8.find(t => t.id === p.__u8ActiveTrainId) || null : null; }

  walk(p, delta) {
    this.look(p); if (this.on2) for (const t of this.u2) t.update(delta, { rider: p.activeTrain === t }); if (this.at8 !== null) { const mine = this.trainU8; for (const t of this.u8) t.update(delta, { rider: t === mine }); }
    walk(this.game, p, delta);
  }
  /** Which parts are awake: on2 = the U2, at8 = the stop of the U8 where you are (or null). */
  look(p) {
    const t = this.trainU8; this.at8 = p.__line ? null : t ? t.currentStationIndex : p.__u8Area ? (Number.isInteger(p.__u8FullStation) ? p.__u8FullStation : U8_ALEX_INDEX) : u8Stop(p);
    const alex = !p.__line && p.currentStation.id === 'alexanderplatz', area = alex && this.at8 === U8_ALEX_INDEX && !t ? areaAt(p.position.x, p.position.z - this.alex.z, true) : null;
    this.on2 = !p.__line && (this.at8 === null || area === 'connector'); this.onHub = alex && (this.at8 === null || this.at8 === U8_ALEX_INDEX && !t);
  }
  update(delta) {
    const { game } = this, p = game.player; this.look(p); this.line2.root.visible = this.on2; this.hub.root.visible = this.onHub; if (this.onHub) this.hub.light(globalThis.BerlinRender?.daylight ?? 1);
    if (this.on2) {
      const at = this.line2.update(p.position.z, !!p.__openAirStation), c = this.line2.chunks.get(at); p.__openAirStation = Math.abs(p.position.z - c.station.z) < 45 && StationModels.openAir(c.structure); for (const t of this.u2) t.setVisibleNear(p.position.z, t === p.activeTrain); this.people2.update(delta, at); this.hoff.update(delta); this.keepComing(delta, at);
    } else { p.__openAirStation = false; this.hoff.hide(); }
    const mine = this.trainU8; this.line8.update(this.at8, mine, delta); if (this.at8 !== null) { const x = mine?.x ?? p.position.x; for (const t of this.u8) t.group.visible = t === mine || !t.timeline.hold && Math.abs(t.x - x) < 145; this.people8.update(delta); if (!TrainTimeline.real && !mine && this.at8 < U8_STOPS.length) for (const t of this.u8) t.maintain(this.at8, performance.now() / 1000); }
    this.tickets.update(delta);
  }
  /** Without the real timetable (RealService.js): no long waits on the U2. */
  keepComing(delta, at) { if (TrainTimeline.real || (this.checked += delta) < 0.5) return; this.checked = 0; for (const t of this.u2) if (t !== this.game.player.activeTrain && this.game.stations[at + t.direction] && t.timeline.stopsUntilStation(at) > CONFIG.train.maxLocalStopsAway) t.recenterNear(at, CONFIG.train.localLoopDelaySeconds); }
  sound(delta) { this.noise.update(delta); }
}
