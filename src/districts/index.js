// Berlin Life — districts: every district is one folder of its own (src/districts/<id>/index.js) and brings along what is only true there. How: docs/DISTRICTS.md.
//   this file only collects: buildings for CityLandmarks and the tile worker, scenes and people for Encounters, words for PlaceTitle and Passing,
//   and it wakes up the live part of a district (create → update, at, sleep) when you come near.
import { light } from './kit.js';
import { readSection, writeSection } from '../state/Store.js';
import { clock } from '../state/Clock.js';
import { season } from '../state/Season.js';
import kreuzberg from './kreuzberg/index.js';
import friedrichshain from './friedrichshain/index.js';
import mitte from './mitte/index.js';
import prenzlauerberg from './prenzlauerberg/index.js';
import city_west from './city_west/index.js';
import neukoelln from './neukoelln/index.js';
import outer from './outer/index.js';
import marzahn from './marzahn/index.js';
import lichtenberg from './lichtenberg/index.js';
import treptow from './treptow/index.js';
import spandau from './spandau/index.js';
import tegel from './tegel/index.js';
import wedding from './wedding/index.js';

export const DISTRICTS = [kreuzberg, friedrichshain, mitte, prenzlauerberg, city_west, neukoelln, outer, marzahn, lichtenberg, treptow, spandau, tegel, wedding];
const all = k => DISTRICTS.flatMap(d => d[k] || []), join = k => Object.assign({}, ...DISTRICTS.map(d => d[k] || {}));
/** Survey blocks that a hand-made building replaces: [x, z, radius, 1 = you can walk through]. */
export const DISTRICT_SKIP = all('skip');
/** Hand-made buildings: { n name, x, z, yaw, far, make(group) } */
export const DISTRICT_MARKS = all('marks');
export const DISTRICT_SCENES = all('scenes'), DISTRICT_QUEUED = join('queued'), DISTRICT_REGULARS = all('regulars'), DISTRICT_KIEZ = join('kiez'), DISTRICT_SIGHT = join('sight'), DISTRICT_LINES = all('lines'), DISTRICT_ITEMS = all('items');

export class Districts {
  /** o: { city, game, enterRoom(make, name, door), through(to, name), go, stop, life2(), ground(), finds(), title(), music } → ctx for every district */
  constructor(o) { this.o = o; this.on = new Map(); this.t = 0; this.data = readSection('districts') || {}; }
  ctx(d) {
    const o = this.o, S = () => globalThis.BerlinStreet, self = this; return { ...o, clock, season, id: d.id,
      /** Your own saved numbers; call store() after changing them. */
      get save() { return (self.data[d.id] ||= {}); }, store: () => writeSection('districts', self.data),
      say: t => o.game.ui?.notify?.(t), pay: (cents, what) => S()?.charge(cents, what) ?? false, earn: cents => S()?.earn(cents), money: () => S()?.balance() || 0, time: min => clock.advance(min), get hour() { return clock.minute / 60; },
      give: (id, n = 1) => { const s = o.game.metroEconomy; if (!s) return; s.surfaceItems ??= {}; s.surfaceItems[id] = (s.surfaceItems[id] || 0) + n; S()?.earn(0); }, has: id => (o.game.metroEconomy?.surfaceItems?.[id] || 0), take: id => { const s = o.game.metroEconomy; if (!(s?.surfaceItems?.[id] > 0)) return false; s.surfaceItems[id]--; S()?.earn(0); return true; },
      rep: (n, why) => { const E = o.life2(); if (!E) return; E.save.rep = Math.max(-60, Math.min(140, E.save.rep + n)); E.store(); if (why) o.game.ui?.notify?.(`${n > 0 ? '👍' : '👎'} ${why}`); } };
  }
  update(dt, eye, x, z, night) {
    light(night); this.near = null; if ((this.t -= dt) <= 0) { this.t = 0.8; for (const d of DISTRICTS) { if (!d.create) continue; const near = Math.hypot(d.x - x, d.z - z) < d.r, l = this.on.get(d); if (near && !l) { try { this.on.set(d, d.create(this.ctx(d))); } catch (e) { console.error('[District]', d.id, e); this.on.set(d, {}); } } else if (!near && l && Math.hypot(d.x - x, d.z - z) > d.r + 250) { l.sleep?.(); this.on.delete(d); } } }
    for (const [d, l] of this.on) if (l.update) try { l.update(dt, eye, x, z, night); } catch (e) { console.error('[District]', d.id, e); l.update = null; }
  }
  /** The yellow button: { text, fn } or null. */
  at(x, z) { for (const [d, l] of this.on) if (l.at) try { const a = l.at(x, z); if (a) return a; } catch (e) { console.error('[District]', d.id, e); l.at = null; } return null; }
  sleep() { for (const l of this.on.values()) l.sleep?.(); this.on.clear(); }
  status() { return Object.fromEntries([...this.on].map(([d, l]) => [d.id, l.status?.() || 'on'])); }
}
