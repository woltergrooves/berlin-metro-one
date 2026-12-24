// Berlin Life — Passing: somebody says something while you go past (idea after "Ride a bike through New York", Dec 2026; own lines in src/data/passing.js).
// Uses the board of Encounters.shout, so there is only ever one voice in the street. Rare on foot, more often on a bike, always when you ring your bell.
import { LINES as LINES1, BELL } from '../data/passing.js';
import { onDistrict } from '../districts/index.js';
const LINES = [...LINES1]; onDistrict(d => LINES.push(...(d.lines || [])));
import { regie } from '../systems/Regie.js';
import { districtOf } from './Encounters.js';
import { clock } from '../state/Clock.js';
export class Passing {
  constructor({ city, life2, drive }) { Object.assign(this, { city, life2, drive }); this.wait = 12; this.said = []; this.t = 0; }
  line(x, z, bike) { const h = clock.minute / 60 % 24, d = districtOf(x, z)[0], L = LINES.filter(([t, o = {}]) => !this.said.includes(t) && (!o.on || (o.on === 'bike') === bike) && (!o.only || o.only.includes(d)) && (!o.when || h >= o.when[0] && h < o.when[1] || h + 24 >= o.when[0] && h + 24 < o.when[1])).flatMap(q => (q[1] ? [q, q, q] : [q])); return L.length ? L[(Math.random() * L.length) | 0][0] : null; }
  update(dt, x, z, yaw) {
    this.wait -= dt; if ((this.t += dt) < 0.2) return; this.t = 0; const E = this.life2, bike = /bike|scooter/.test(this.drive.kind || ''); if (E.talk || E.shoutT > 0 || this.drive.kind === 'car' || regie.busy('chase')) return; const bell = this.drive.rang && performance.now() - this.drive.rang < 900; if (!bell && this.wait > 0) return;
    let b = null, bd = bike ? 10 : 4.6; const fx = -Math.sin(yaw), fz = -Math.cos(yaw); for (const q of this.city.life.people) { const w = q.w; if (!w.fig) continue; const dx = w.pos.x - x, dz = w.pos.z - z, d = Math.hypot(dx, dz), ahead = (dx * fx + dz * fz) / (d || 1); if (d < bd && d > 1 && ahead > (bike ? 0.82 : 0.6)) { bd = d; b = q; } } if (!b) return;
    const t = bell ? BELL[(Math.random() * BELL.length) | 0] : this.line(x, z, bike); if (!t) return; this.drive.rang = 0; this.said.push(t); if (this.said.length > 22) this.said.shift(); b.w.bubbleName = ''; if (!b.w.target) b.w.face = Math.atan2(x - b.w.pos.x, z - b.w.pos.z); E.shout(b.w, t); this.wait = bike ? 9 + Math.random() * 9 : 22 + Math.random() * 26;
  }
}
