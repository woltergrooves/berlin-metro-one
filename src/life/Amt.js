// Berlin Life — life/Amt: all real Bürgerämter (state/Offices.js), each with a door on its own house or a sign in front of it (25 Dec 2026). The one in Lichtenberg is made by hand (districts/lichtenberg/live.js).
//   In the first weeks every door leads to the same waiting room (First.js): you can register anywhere, and what you have begun in one house you can finish in another.
import { Fronts } from './Fronts.js';
import { THREE, hands, note } from './Talk.js';
import { registered } from './story.js';
import { clock } from '../state/Clock.js';
import { opens } from '../state/Hours.js';
import { OFFICES, isOpen } from '../state/Offices.js';

const label = o => `${registered() ? 'Registration and papers' : 'Get registered here'} · ${o.street} · ${opens(o.w).text}`, INK = '#a3161c', WHITE = '#f4f2ea';
class Signs extends Fronts {
  build(p) {
    if (p.kind !== 1) return super.build(p); const k = this.kit, g = new THREE.Group(), b = new THREE.Group(), [x, z, yaw] = p.door, steel = k.c('#4a5157', 0.4, 0.5); g.position.set(x, 0.1, z); g.rotation.y = yaw; this.tex ||= new Map();
    if (!this.tex.has(p.id)) this.tex.set(p.id, k.tex(512, 768, (c, w, h) => { c.fillStyle = WHITE; c.fillRect(0, 0, w, h); c.fillStyle = INK; c.fillRect(0, 0, w, 96); c.textAlign = 'center'; const fit = (t, y, s, f = 800) => { do { c.font = `${f} ${s}px "Helvetica Neue", Arial`; s -= 4; } while (c.measureText(t).width > w - 56 && s > 24); c.fillText(t, w / 2, y); }; fit('Bürgeramt', 230, 92); fit(p.short, 310, 56); c.fillStyle = '#22262a'; fit(p.sub, 372, 40, 600); ['Mo', 'Di', 'Mi', 'Do', 'Fr'].forEach((d, i) => { const [a, e] = p.days[i].map(q => `${Math.floor(q / 2)}:${q % 2 ? '30' : '00'}`); c.font = '600 38px Arial'; c.textAlign = 'left'; c.fillText(d, 92, 470 + i * 54); c.textAlign = 'right'; c.fillText(`${a} – ${e}`, w - 92, 470 + i * 54); }); }));
    for (const s of [-1, 1]) k.box(steel, 0.07, 2.3, 0.07, s * 0.56, 1.15, 0, b); k.box(k.c(WHITE, 0.6), 1.12, 1.66, 0.06, 0, 1.45, 0, b); k.bake(b); g.add(b); for (const s of [0, Math.PI]) k.panel(1.06, 1.59, this.tex.get(p.id), 0, 1.45, s ? -0.034 : 0.034, s, g); this.root.add(g); this.live.set(p.id, g);
  }
}
export class Amt {
  constructor(o) { this.o = o; this.fronts = new Signs(o, OFFICES.filter(q => q.kind !== 2).map(q => ({ ...q, office: q, door: [q.x, q.z, q.yaw], sub: q.street, col: '#5a6a72', sign: WHITE, ink: INK, map: { icon: 'columns', open: () => isOpen(q), label: () => label(q) } }))); this.hand = OFFICES.filter(q => q.kind === 2); }
  update(dt, x, z) { this.fronts.update(dt, x, z); }
  at(x, z) {
    const p = this.fronts.at(x, z); if (!p) return null; const q = p.office, t = opens(q.w); if (!t.open) return { text: `Bürgeramt · ${t.text}`, fn: () => note(`${q.name}: ${t.text}`) }; const own = this.o.life.office(this.fronts.door(p.id), q); if (own) return own;
    if (registered() && globalThis.BerlinStreet?.has?.('meldung') === 0) return { text: 'Bürgeramt · fetch your certificate', fn: () => { clock.pass(20); hands(q.name, 'life').give('meldung'); note('📄 You live here. It says so'); } }; return { text: 'Bürgeramt · all done', fn: () => note('You are registered. There is nothing more this house can do for you') };
  }
  onMap() { return [...this.fronts.onMap(), ...this.hand.map(q => ({ k: 'work', name: q.name, x: q.x, z: q.z, icon: 'columns', shut: !isOpen(q), label: label(q) }))]; }
}
