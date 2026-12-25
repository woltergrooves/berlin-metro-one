// Berlin Life — life/Been: writes down where you walk (state/Been.js): neighbourhoods, named places, stations. The app Discover shows it. Says something only when a neighbourhood is new.
import { SIGHTS } from '../data/discoveries.js';
import { PHOTOS, GRAFFITI, YARDS } from '../data/finds.js';
import { DISTRICT_MARKS, DISTRICT_SIGHT } from '../districts/index.js';
import { been } from '../state/Been.js';
import { memory } from '../state/Memory.js';
import { readSection } from '../state/Store.js';
import { years } from '../state/Years.js';
import { note } from './Talk.js';

let L = null;
/** Every named place that has something to say for itself, without the sixty sights (they have their own list): [{ n, x, z, r, t }] */
export const places = () => { if (!L) { const own = new Set(SIGHTS.map(s => s.name)), got = new Set(); L = DISTRICT_MARKS.filter(m => DISTRICT_SIGHT[m.n] && !own.has(m.n) && !got.has(m.n) && got.add(m.n)).map(m => ({ n: m.n, x: m.x, z: m.z, r: Math.min(90, Math.max(28, m.near || 45)), t: DISTRICT_SIGHT[m.n] })); } return L; };
export class Been {
  constructor(o) { this.o = o; this.t = 1; const f = readSection('finds') || {}, s = new Set(readSection('sandbox')?.sights || []), at = (D, k) => D.filter(p => f[k]?.[p.id]).map(p => (p.s ? p.s : [p.x, p.z])); try { been.seed([...SIGHTS.filter(q => s.has(q.name)).map(q => [q.x, q.z]), ...at(PHOTOS, 'photo'), ...at(GRAFFITI, 'graffiti'), ...at(YARDS, 'yard')], Object.entries(readSection('memory')?.names || {}).filter(q => q[1]).map(q => q[0])); } catch (e) { console.warn('[Been]', e); } void memory; }
  update(dt, x, z) {
    if ((this.t -= dt) > 0) return; const d = 1 - this.t; this.t = 1; const q = been.step(d, x, z); if (q) { const n = been.count(2); note(`🗺️ New to you: ${q[1]} · ${n} of ${been.all} neighbourhoods`); years.mark('hood'); } if (been.foot <= 0) return;
    for (const p of places()) if (Math.abs(p.x - x) < p.r && Math.abs(p.z - z) < p.r && Math.hypot(p.x - x, p.z - z) < p.r) been.place(p.n); const e = this.o.city.stations?.nearest?.(x, z); if (e?.d < 40 && e.e?.place?.n) been.station(e.e.place.n);
  }
}
