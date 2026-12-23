// Berlin Life — kulturforum/c_platz: what you can do on Potsdamer Platz itself. The only place in the rooms, rides and buttons that imports from towers.js (view.js takes the Kollhoff-Tower from here), so that the
// square can move to a district of its own: the lift to the Panoramapunkt (view.js), the lever in the traffic tower, the text at the pieces of the Wall. save: { lift, lever }
import { KT, VT, SEG, verkehr, kollhoff } from '../potsdamerplatz/towers.js';
import { clamp, near, PI } from './lib.js';
import { Snd } from './orchestra.js';

export { KT, kollhoff };
const TOWER_FOOT = [-2200.6, 1084.6];

export class Square {
  constructor(ctx, top, ride, title, later) {
    const { save, season } = ctx, me = ctx.game.player, day = () => ctx.clock.dayNumber, pOpen = () => ctx.hour >= 10 && ctx.hour < (season.month >= 4 && season.month <= 10 ? 20 : 18); let T = 0, again = 0, shown = -1, vt = null;
  /** Rectangles you bump into: middle, half width, half depth. */
  this.rings = [[VT, 1.2, 1.2], [SEG, 5.6, 0.35]];
  // ── The traffic tower: Herr Kubitza has the key, you have the lever ──
  const vOpen = () => ctx.hour >= 10 && ctx.hour < 17, lamp = j => { let o = null; const L = ctx.city.marks?.live; if (L) for (const [k, g] of L) if (k.n === verkehr.n) o = g; o?.userData.lamps?.forEach((m, i) => m.material.color.copy(m.userData.col).multiplyScalar(i === j ? 1.25 : 0.13)); };
  const lever = () => { vt = { j: 0, t: 0, n: 0, good: 0 }; ctx.through({ x: TOWER_FOOT[0], z: TOWER_FOOT[1], yaw: 0 }, 'Verkehrsturm'); Snd.clunk(); later(() => { if (!vt) return; const g = vt; g.act = ride({ n: 'kulturforum-tower', x: VT.x, z: VT.z, yaw: 0, f: t => { const dt = clamp(t - (g.t0 ?? t), 0, 0.1); g.t0 = t; g.t += dt; return { x: 0, z: 0, y: VT.y + 1.45, turn: PI, end: g.over }; } }, () => leverButton(g)); title('In the cabin', '“Red, yellow, green, all by hand. Yellow is five seconds, by the watch, and the colleagues had no watch that beeped. Three rounds. Look down when you have had enough.”', 10000); }, 160); };
  const leverButton = g => { if (g.n >= 3 || me.pitch < -0.72) return { text: 'Down the ladder', fn: () => { g.over = true; } }; return { text: ['Lever: yellow', 'Lever: green, after five seconds', 'Lever: red'][g.j], fn: () => { Snd.lever(); if (g.j === 1) { const d = g.t - 5, a = Math.abs(d); if (a < 0.45) { g.good++; title('Five seconds', ['“Exact. In 1924 you would have got a coat with buttons.”', '“Again! Do you have a clock in your stomach?”', '“Three trams, no scratch.”'][g.n % 3], 4500); } else title(`${g.t.toFixed(1)} seconds`, d < 0 ? '“Too early. The brewery cart was still in the middle.”' : '“Too late. They have started without you. They always do.”', 4500); } g.j = (g.j + 1) % 3; if (g.j === 0) g.n++; g.t = 0; } }; };
  const leverEnd = () => { const g = vt; vt = null; ctx.through({ x: TOWER_FOOT[0], z: TOWER_FOOT[1], yaw: 0.6 }, 'Off duty'); ctx.time(10); if (g.n < 3) return; const s = (save.lever ||= { n: 0, best: 0 }); s.n++; s.best = Math.max(s.best, g.good); if (s.day !== day()) { s.day = day(); ctx.rep(g.good === 3 ? 3 : 1, g.good === 3 ? 'Potsdamer Platz ran like a clock' : ''); } ctx.store(); title(`${g.good} of 3 on time`, g.good === 3 ? 'The people down there have not looked up once. That is the highest praise a traffic light can get.' : 'Down there the modern lights go on doing it by themselves, and nobody waves at them either.', 8000); };
  Object.defineProperties(this, { vt: { get: () => vt }, busy: { get: () => !!vt } });
  this.update = (dt, x, z) => { T += dt; if (vt?.act && ctx.ground().act !== vt.act) leverEnd(); const on = vt ? vt.j : near(x, z, [VT.x, VT.z], 260) ? (T % 24 < 10 ? 0 : T % 24 < 12.5 ? 1 : 2) : -1; if (on >= 0 && (on !== shown || (again -= dt) < 0)) { again = 1; lamp(shown = on); } };
  this.at = (x, z) => {
      if (near(x, z, KT.door, 4.2)) return pOpen() ? { text: `🛗 Panoramapunkt · €${save.lift === day() ? '0, ticket of today' : '9.00'}`, fn: () => { if (save.lift !== day()) { if (!ctx.pay(900, 'the lift')) return; save.lift = day(); ctx.store(); } top.start('kollhoff'); } } : { text: '🛗 Panoramapunkt: closed', fn: () => title('Panoramapunkt', 'April to October from ten to eight in the evening, in winter until six.', 6000) };
    if (near(x, z, TOWER_FOOT, 2.6)) return vOpen() ? { text: '🚦 Up to the lever', fn: lever } : { text: '🚦 A small green door', fn: () => title('Verkehrsturm', 'Locked. Herr Kubitza has the key, and he is here from ten to five.', 6000) };
    if (near(x, z, [SEG.x, SEG.z], 11)) return { text: 'Read', fn: () => title('Segments of the Berlin Wall', 'The Wall ran straight across Potsdamer Platz from August 1961. It was opened here on 12 November 1989. A double row of cobblestones shows the line through the city.', 13000) };
    return null;
  };
  }
}
