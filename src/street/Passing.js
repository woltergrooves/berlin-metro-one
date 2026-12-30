// Berlin Life — Passing: somebody says something while you go past (idea after "Ride a bike through New York", Dec 2026; own lines in src/data/passing.js).
// Uses the board of Encounters.shout, so there is only ever one voice in the street. Rare on foot, more often on a bike, always when you ring your bell.
import { LINES as LINES1, BELL } from '../data/passing.js';
import { onDistrict } from '../districts/index.js';
const LINES = [...LINES1]; onDistrict(d => LINES.push(...(d.lines || [])));
import { regie } from '../systems/Regie.js';
import { districtOf } from './Encounters.js';
import { clock } from '../state/Clock.js';
import { dice, look, moment } from '../state/Chance.js';
import { self } from '../state/Self.js';
import { KNOWN } from '../data/self.js';
import { pets } from '../state/Pets.js';
import { high } from '../state/High.js';
import { LINES as SEEN } from '../data/drugs.js';
import { PASS } from '../data/pets.js';
import { voiceOf, say } from '../people/Voices.js';
/** A line with a voice only fits somebody it sounds like. */
const fits = (t, g) => { const v = voiceOf(t); return !v || !g || v[1] === g[0]; };
export class Passing {
  constructor({ city, life2, drive }) { Object.assign(this, { city, life2, drive }); this.wait = 12; this.said = []; this.t = 0; }
  /** What this passer-by (their number) says at this hour. */
  line(x, z, bike, g, who) { const r = dice(`passer-by ${who}`, 'line', moment(120)); if (!bike && pets.out && r() < 0.4) { const L = PASS.filter(t => !this.said.includes(t)); if (L.length) return r.of(L); } const nb = !bike && globalThis.BerlinStory?.kiez?.neighbour(x, z, r); if (nb && !this.said.includes(nb)) return nb; const pp = !bike && globalThis.BerlinStory?.paper?.heard(r); if (pp && !this.said.includes(pp)) return pp; const odd = high.stage() > 1 ? SEEN.drunk : high.list()[0]?.v > 0.4 ? SEEN.high : null; if (odd && r() < 0.45) { const L = odd.filter(t => !this.said.includes(t)); if (L.length) return r.of(L); } const me = self.known(districtOf(x, z)[0]); if (me && r() < 0.24) { const K = KNOWN[me.role].lines.filter(t => !this.said.includes(t)); if (K.length) return r.of(K); } const h = clock.minute / 60 % 24, d = districtOf(x, z)[0], L = LINES.filter(([t, o = {}]) => !this.said.includes(t) && fits(t, g) && (!o.on || (o.on === 'bike') === bike) && (!o.only || o.only.includes(d)) && (!o.when || h >= o.when[0] && h < o.when[1] || h + 24 >= o.when[0] && h + 24 < o.when[1])).flatMap(q => { const n = (q[1] ? 3 : 1) * (voiceOf(q[0]) ? 4 : 1); return Array(n).fill(q); }); return L.length ? r.of(L)[0] : null; }
  update(dt, x, z, yaw) {
    this.wait -= dt; if ((this.t += dt) < 0.2) return; this.t = 0; const E = this.life2, bike = /bike|scooter/.test(this.drive.kind || ''); if (E.talk || E.shoutT > 0 || this.drive.kind === 'car' || regie.busy('chase')) return; const bell = this.drive.rang && performance.now() - this.drive.rang < 900; if (!bell && this.wait > 0) return;
    let b = null, bd = bike ? 10 : 4.6; const fx = -Math.sin(yaw), fz = -Math.cos(yaw); for (const q of this.city.life.people) { const w = q.w; if (!w.fig) continue; const dx = w.pos.x - x, dz = w.pos.z - z, d = Math.hypot(dx, dz), ahead = (dx * fx + dz * fz) / (d || 1); if (d < bd && d > 1 && ahead > (bike ? 0.82 : 0.6)) { bd = d; b = q; } } if (!b) return;
    const g = b.w.fig?.info?.g, B = BELL.filter(q => fits(q, g)), t = bell ? dice(`passer-by ${b.w.seed}`, 'bell', moment(120)).of(B) : this.line(x, z, bike, g, b.w.seed); if (!t) return; this.drive.rang = 0; this.said.push(t); if (this.said.length > 22) this.said.shift(); b.w.bubbleName = ''; if (!b.w.target) b.w.face = Math.atan2(x - b.w.pos.x, z - b.w.pos.z); E.shout(b.w, t); { const dx = b.w.pos.x - x, dz = b.w.pos.z - z, d = Math.hypot(dx, dz) || 1; void say(t, { d, side: (dx * -fz + dz * fx) / d }).then(s => { if (s && E.shoutBy === b.w) E.shoutT = Math.max(E.shoutT, s + 0.4); }); } this.wait = bike ? 9 + look() * 9 : 22 + look() * 26;
  }
}
