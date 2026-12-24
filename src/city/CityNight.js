// Berlin Life — CityNight (24 Dec 2026, roadmap 8e): the not quite legal side of the open city in one place, so that Walk3D.js needs one line for it.
//   garage   CityGarage.js      three cars to order every week        race   CityNightRace.js   one street a night        stunts   CityStunts.js   twelve jumps
// Each part runs behind `safe`: when one of them fails it is switched off and says so in the console, and the city goes on.
import { CityGarage } from './CityGarage.js';
import { CityNightRace } from './CityNightRace.js';
import { CityStunts } from './CityStunts.js';

export class CityNight {
  /** o: see the three parts */
  constructor(o) { this.dead = new Set(); this.garage = this.safe('garage', () => new CityGarage(o)); this.race = this.safe('race', () => new CityNightRace(o)); this.stunts = this.safe('stunts', () => new CityStunts(o)); }
  safe(n, f) { if (this.dead.has(n)) return null; try { return f(); } catch (e) { this.dead.add(n); console.error('[City] ' + n, e); return null; } }
  update(dt, x, z) { this.safe('garage', () => this.garage.update(dt, x, z)); this.safe('race', () => this.race.update(dt, x, z)); this.safe('stunts', () => this.stunts.update(dt, x, z)); }
  wheel(x, z) { return this.safe('race', () => this.race.wheel(x, z)); }
  onMap() { return ['garage', 'race', 'stunts'].flatMap(n => this.safe(n, () => this[n].onMap()) || []); }
  sleep() { for (const n of ['garage', 'race', 'stunts']) this.safe(n, () => this[n].sleep()); }
}
