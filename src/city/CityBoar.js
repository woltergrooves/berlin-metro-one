// Berlin Life — CityBoar (roadmap B5): wild boar in the forests of Berlin, most of them in the Grunewald. A sounder of a few grown ones, from March to September with striped piglets.
// Which piece of forest has one follows from the place and the day, so it is the same for whoever looks. By day now and then, from dusk till morning often. They dig, they look up, and then it is up to you:
//   come close      they trot off; with piglets the old sow first runs at you, stops two metres away and blows. That is all she ever does
//   stand still     they forget about you and come nearer
//   car, bike       they are out of the way in time, like every animal in this city
import { Animal } from '../people/Animals.js';
import { clock } from '../state/Clock.js';
import { season } from '../state/Season.js';
import { grunt } from '../life/petsound.js';

const CELL = 260, SEE = 95, GONE = 130, hash = (a, b, c = 0) => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s); };
const PEN = [-14789, -5900, 420];   // the enclosure in the Spandauer Forst has its own (districts/hakenfelde)
/** How likely a cell of forest has a sounder at this hour. */
export const chance = (x, z, h) => (h > 18 || h < 7 ? 0.62 : 0.26) * (x > -14500 && x < -7500 && z > 1000 && z < 9000 ? 1 : 0.5);
export class CityBoar {
  constructor(group, life) { Object.assign(this, { group, life, L: null, wait: 0, t: 0, still: 0, was: [0, 0] }); }
  /** Is there one in the forest around (x, z) today? → [x, z, key] or null */
  find(ex, ez, h) {
    const S = this.life.stream, day = clock.cityDay, i0 = Math.floor(ex / CELL), j0 = Math.floor(ez / CELL); let best = null, m = SEE;
    for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) { const x = (i + 0.2 + 0.6 * hash(i, j, 3)) * CELL, z = (j + 0.2 + 0.6 * hash(j, i, 5)) * CELL, d = Math.hypot(x - ex, z - ez); if (d > m || d < 34 || hash(i, j, day + 61) > chance(x, z, h) || Math.hypot(x - PEN[0], z - PEN[1]) < PEN[2]) continue; if (S.kind(x, z) === 'W' && S.nav(x, z) === 5 && S.free(x, z, 0.6)) { m = d; best = [x, z, i * 7919 + j]; } } return best;
  }
  come([x, z, key]) {
    const n = 2 + Math.floor(hash(key, 1) * 3), young = season.month >= 3 && season.month <= 9 ? 3 + Math.floor(hash(key, 2) * 3) : 0; this.key = key; this.home = [x, z]; this.at = [x, z]; this.mood = 'dig'; this.mt = 0; this.dared = false;
    this.L = Array.from({ length: Math.min(7, n + young) }, (_, i) => { const small = i >= n, a = new Animal(this.group, small ? 'piglet' : 'boar', { fine: small ? 0.5 : 0.42 }), r = small ? 1.6 : 2 + i * 1.3, w = hash(key, i, 4) * 6.283, s = small ? 0.9 + hash(key, i, 5) * 0.25 : i ? 0.8 + hash(key, i, 5) * 0.16 : 1; a.g.scale.setScalar(s); a.put(x + Math.sin(w) * r, z + Math.cos(w) * r, hash(key, i, 6) * 6.283, 0.1); return { a, small, i, next: hash(key, i, 7) * 5, to: null }; });
  }
  go() { for (const q of this.L || []) q.a.drop(); this.L = null; }
  sleep() { this.go(); }
  say(d, v = 1) { const e = this.life.eye, k = 1 - Math.hypot(this.L[0].a.x - e.x, this.L[0].a.z - e.z) / 45; if (k > 0 && (this.gr ?? 0) < this.t) { this.gr = this.t + d; grunt(0.75, 0.22 * k * v); } }
  update(dt, minutes, off) {
    const e = this.life.eye, S = this.life.stream, h = (minutes / 60) % 24, mine = this.life.mine; this.t += dt; const moved = Math.hypot(e.x - this.was[0], e.z - this.was[1]); this.was = [e.x, e.z]; this.still = moved > dt * 0.25 ? 0 : this.still + dt;
    if (!this.L) { if (off || (this.wait -= dt) > 0) return; this.wait = 2; const f = this.find(e.x, e.z, h); if (f && f[2] !== this.fled) this.come(f); return; }
    const sow = this.L[0].a, d = Math.hypot(sow.x - e.x, sow.z - e.z); if (d > GONE) { if (this.mood === 'run') this.fled = this.key; return this.go(); }   // whoever was chased off does not stand there again when you turn round
    const loud = !!mine && mine.v > 1, young = this.L.some(q => q.small), calm = this.still > 3, near = loud ? 26 : calm ? 0 : young ? 10 : 8, least = Math.min(...this.L.map(q => Math.hypot(q.a.x - e.x, q.a.z - e.z))), may = (x, z) => S.free(x, z, 0.35) && S.nav(x, z) === 5; this.mt += dt;
    if (this.mood === 'dig' && least < near) { this.mt = 0; if (young && !loud && !this.dared) { this.dared = true; this.mood = 'charge'; this.say(0.5, 1.6); } else this.flee(e); }
    else if (this.mood === 'charge' && (this.mt > 5 || loud || d < 2.6 && this.mt > 2.4 || d < 1.8 || least < 1.8)) { this.flee(e); }
    else if (this.mood === 'run' && this.mt > 9 && d > 32) { this.mood = 'dig'; this.mt = 0; this.at = [sow.x, sow.z]; }
    else if (this.mood === 'dig' && calm && d < 24 && d > 5) { const k = dt * 0.22 / d; this.at[0] += (e.x - this.at[0]) * k; this.at[1] += (e.z - this.at[1]) * k; }   // nobody there, only a tree with shoes
    if (this.mood === 'dig') this.say(3.5 + hash(Math.floor(this.t), 3) * 6, 0.5);
    for (const q of this.L) {
      const { a, i } = q, look = Math.atan2(e.x - a.x, e.z - a.z), far = Math.hypot(e.x - a.x, e.z - a.z); let mode = 'stand', eye = null;
      if (this.mood === 'run') { const w = far < 5 ? look + Math.PI + (i % 2 ? 0.3 : -0.3) : this.way + (i % 3 - 1) * 0.16; if (a.to(dt, a.x + Math.sin(w) * 9, a.z + Math.cos(w) * 9, q.small ? 4.6 : 5.4, may) && a.v < 0.4 && this.mt > 0.6) { const u = w + (i % 2 ? 1.1 : -1.1); a.to(dt * 2, a.x + Math.sin(u) * 6, a.z + Math.cos(u) * 6, 4, may); } }
      else if (this.mood === 'charge') { if (!i) { const stop = 2.3, x = e.x - Math.sin(look) * stop, z = e.z - Math.cos(look) * stop; a.to(dt, far > stop ? x : a.x, far > stop ? z : a.z, 5.2, may); eye = look; if (far < 3) this.say(0.7, 1.6); } else { a.to(dt, a.x, a.z, 0); eye = look; } }
      else { q.next -= dt; if (q.next < 0 || !q.to) { q.next = (q.small ? 2 : 5) + hash(this.key, i, Math.floor(this.t)) * (q.small ? 3 : 8); const c = q.small ? [sow.x, sow.z] : this.at, r = (q.small ? 2.2 : 5) * hash(i, Math.floor(this.t), 2) + 0.6, w = hash(Math.floor(this.t), i, 9) * 6.283, x = c[0] + Math.sin(w) * r, z = c[1] + Math.cos(w) * r; q.to = may(x, z) && Math.hypot(x - e.x, z - e.z) > 3 ? [x, z] : [a.x, a.z]; } const left = a.to(dt, ...q.to, q.small ? 1.5 : 0.8, may), up = far < 17 && !calm; if (left < 0.5 && !up) mode = hash(i, Math.floor(this.t / 7)) > 0.35 ? 'eat' : 'sniff'; if (up) eye = look; }
      a.pose(dt, { mode, look: eye, happy: 0.3 });
    }
  }
  flee(e) { const s = this.L[0].a; this.mood = 'run'; this.mt = 0; this.way = Math.atan2(s.x - e.x, s.z - e.z) + (hash(this.key, 8) - 0.5) * 0.7; this.say(0.2, 1.3); }
}
