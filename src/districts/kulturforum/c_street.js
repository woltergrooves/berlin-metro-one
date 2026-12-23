// Berlin Life — kulturforum/c_street: small things to do outside. A pair of swans on the Landwehrkanal (with young ones from June to September) and a place at the water to watch them ·
// a borrowed skateboard on the Piazzetta: roll down sitting and stop as close to the chalk line as you can. The swans go by the clock, so everybody sees them in the same place.
// save: { swan: day, board: { n, best, day } }
import { Build, M, THREE } from '../kit.js';
import { clamp, mix, near, smooth, turn, PI } from './lib.js';
import { Snd } from './orchestra.js';

/** The middle of the canal from west to east, the place on the bank, the lane on the Piazzetta. */
const CANAL = [[-2634, 1463], [-2606, 1477], [-2575, 1496], [-2546, 1515]], BANK = [-2550, 1499.4], EDGE = [-2556.8, 1500.2], OUT = [-0.53, 0.848];
const TOP = [-2864, 1198], FOOT = [-2832, 1201], LEND = [-2832, 1203], LANE = Math.hypot(FOOT[0] - TOP[0], FOOT[1] - TOP[1]), LINE = LANE - 3;
const LOOK = ['The two swans swim past each other, turn round, and do it again. After the third time you understand that this is a conversation.', 'A plastic lid comes down the canal. One swan inspects it, the other one waits, as one waits in front of a shop.', 'On the other bank somebody eats lunch out of a tin and tells the water about it. The water is a good listener.', 'The wind blows from the Potsdamer Platz side. It brings half a sentence, and nobody comes to fetch it.'];

/** One swan with its bill to +z, y = 0 is the water; ±650 triangles. young = small and grey. */
function swan(young) {
  const k = new Build(), w = young ? '#a8a196' : '#f2f0ea', d = young ? '#8d867b' : '#e4e1d8', E = (r, sx, sy, sz, x, y, z, c, rx = 0, n = 10) => k.add(new THREE.SphereGeometry(r, n, n * 0.7 | 0).scale(sx, sy, sz).rotateX(rx), c, x, y, z);
  E(0.3, 0.86, 0.72, 1.5, 0, 0.1, 0, w); for (const s of [-1, 1]) E(0.25, 0.42, 0.72, 1.55, s * 0.17, 0.2, -0.08, d, 0.16); E(0.12, 0.8, 0.5, 1.5, 0, 0.24, -0.5, w, 0.5, 6);
  const N = (young ? [[0.1, 0.28], [0.2, 0.38], [0.36, 0.36]] : [[0.08, 0.28], [0.2, 0.44], [0.4, 0.5], [0.6, 0.41], [0.76, 0.35], [0.84, 0.4]]).map(([y, z]) => new THREE.Vector3(0, y, z)), { y, z } = N[N.length - 1]; k.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(N), young ? 5 : 10, young ? 0.06 : 0.066, 7), w);
  E(0.078, 0.85, 0.85, 1.35, 0, y + 0.02, z + 0.05, w, 0.15, 8); k.add(new THREE.ConeGeometry(0.035, 0.16, 6).rotateX(PI / 2 + 0.15), young ? '#5f5a54' : '#d9782c', 0, y - 0.005, z + 0.2); if (!young) E(0.024, 1, 1, 1, 0, y + 0.035, z + 0.13, '#26221f', 0, 5); for (const s of [-1, 1]) E(0.011, 1, 1, 1, s * 0.056, y + 0.04, z + 0.09, '#1d1b1a', 0, 4); return k.mesh(M.plain(), false);
}
const along = u => { const f = clamp(u) * (CANAL.length - 1), i = Math.min(CANAL.length - 2, Math.floor(f)), t = f - i, a = CANAL[i], b = CANAL[i + 1]; return [mix(a[0], b[0], t), mix(a[1], b[1], t), Math.atan2(b[0] - a[0], b[1] - a[1])]; };

export class Street {
  constructor(ctx, root, ride, title, later) { Object.assign(this, { ctx, root, ride, title, later, birds: [], on: null, t: 0, come: 0 }); }
  // ── Swans: once down the canal and back in twelve hours of the game's clock (a minute there is a second here) ──
  flock(x, z) {
    const want = near(x, z, [-2590, 1490], 170); if (!want) { if (this.birds.length) this.away(); return; } const m = this.ctx.season.month, n = m >= 6 && m <= 9 ? 6 : 2; if (this.birds.length === n) return; this.away(); for (let i = 0; i < n; i++) { const b = swan(i > 1); if (i > 1) b.scale.setScalar(0.55); b.name = 'Kulturforum_Swan'; this.root.add(b); this.birds.push(b); }
  }
  away() { for (const b of this.birds) { b.removeFromParent(); b.geometry.dispose(); } this.birds = []; }
  swim(dt) { this.t += dt; const sat = this.on?.k === 'bank'; this.come = clamp(this.come + (sat ? dt / 14 : -dt / 14)); const K = smooth(this.come), T = this.ctx.clock.minute / 360 % 2; for (const [i, b] of this.birds.entries()) { const q = T - (i < 2 ? i * 0.022 : 0.03 + i * 0.008), back = q > 1 || q < 0, u = q < 0 ? -q : back ? 2 - q : q, [x, z, w] = along(u), s = i < 2 ? (i ? 1.3 : -0.4) : Math.sin(i * 2.1) * 0.7; 
      // whoever sits down gets a visit: they come to see whether there is bread, and stay at a polite distance
      const d = 4.2 + (i < 2 ? i * 1.3 : 1 + (i % 2) * 0.9), a = (i < 2 ? i * 2.2 - 1.6 : (i - 3.5) * 0.9) + Math.sin(this.t * 0.17 + i) * 0.7, X = EDGE[0] + OUT[0] * d + OUT[1] * a, Z = EDGE[1] + OUT[1] * d - OUT[0] * a, px = b.position.x, pz = b.position.z; b.position.set(mix(x + Math.cos(w) * s, X, K), Math.sin(this.t * 1.3 + i) * 0.012 - 0.02, mix(z - Math.sin(w) * s, Z, K));
      const way = K > 0.01 && K < 0.99 && Math.hypot(b.position.x - px, b.position.z - pz) > 0.0005 ? Math.atan2(b.position.x - px, b.position.z - pz) : (K > 0.5 ? Math.atan2(OUT[1], -OUT[0]) + (i % 3 ? 0 : PI) : w + (back ? PI : 0)); b.rotation.y += turn(way + Math.sin(this.t * 0.4 + i * 2) * 0.14 - b.rotation.y) * Math.min(1, dt * 2.5); } }
  /** Sit down on the edge with your feet above the water. */
  bank() {
    const { ctx } = this, g = (this.on = { over: false, k: 'bank' }); ctx.through({ x: BANK[0], z: BANK[1], yaw: 2.6 }, 'At the water'); this.later(() => { if (this.on !== g) return; g.act = this.ride({ n: 'kulturforum-bank', x: EDGE[0], z: EDGE[1], yaw: 0, f: t => ({ x: 0, z: 0, y: 1.05 + Math.sin(t * 1.3) * 0.006, turn: -0.56, pitch: -0.1, end: g.over }) }, () => ({ text: 'Get up', fn: () => { g.over = true; } })); this.title('Landwehrkanal', LOOK[(ctx.clock.dayNumber + (ctx.hour * 2 | 0)) % LOOK.length], 9500); }, 160);
  }
  // ── The board: it rolls by itself, you only have a foot ──
  board() {
    const { ctx } = this, g = (this.on = { over: false, k: 'board', s: 0, v: 0.6, foot: false, rest: 0 }), dx = (FOOT[0] - TOP[0]) / LANE, dz = (FOOT[1] - TOP[1]) / LANE; ctx.through({ x: TOP[0], z: TOP[1], yaw: 0 }, 'At the top'); this.later(() => {
      if (this.on !== g) return; g.act = this.ride({ n: 'kulturforum-board', x: TOP[0], z: TOP[1], yaw: 0, f: t => { const dt = clamp(t - (g.t0 ?? t), 0, 0.05); g.t0 = t; if (!g.rest) { g.v = Math.max(0, g.v + (g.foot ? -2.3 : 0.62) * dt); g.s += g.v * dt; if ((g.click = (g.click || 0) - g.v * dt) < 0) { g.click = 1.2; Snd.step(g.s | 0); } if (g.s > LANE - 0.4 || g.foot && g.v < 0.02) { g.rest = 0.001; g.v = 0; } } else if ((g.rest += dt) > 0.9) g.over = true; return { x: dx * g.s, z: dz * g.s, y: 0.92 + Math.sin(g.s * 5.2) * 0.008 * g.v, turn: Math.atan2(dx, dz) + Math.sin(g.s * 0.8) * 0.02, pitch: -0.05, end: g.over }; } }, () => (g.foot || g.rest ? { text: '…', fn: () => {} } : { text: `🛹 Foot down · ${Math.max(0, LINE - g.s).toFixed(0)} m to the line`, fn: () => { g.foot = true; Snd.creak(0); } }));
      this.title('Sitting down is allowed', '“Everybody starts sitting,” says Mila. “Put your foot down before the chalk line. The board needs a while to believe you.”', 7500); }, 160);
  }
  done() {
    const { ctx } = this, g = this.on; this.on = null; if (g.k === 'bank') { ctx.through({ x: BANK[0], z: BANK[1], yaw: -1.4 }, 'Dry feet'); ctx.time(15); if (ctx.save.swan !== ctx.clock.dayNumber) { ctx.save.swan = ctx.clock.dayNumber; ctx.store(); } return; }
    ctx.through({ x: LEND[0], z: LEND[1], yaw: 0.8 }, 'Back at the bottom'); ctx.time(5); if (!g.rest) return; const d = g.s - LINE, a = Math.abs(d), s = (ctx.save.board ||= { n: 0 }); s.n++; const best = s.best === undefined || a < s.best; if (best) s.best = +a.toFixed(2); if (s.day !== ctx.clock.dayNumber) { s.day = ctx.clock.dayNumber; ctx.rep(1, s.n === 1 ? 'You have rolled down the Piazzetta' : ''); } ctx.store();
    this.title(`${a.toFixed(1)} m ${d < 0 ? 'before' : 'behind'} the line`, a < 0.35 ? '“On the chalk! Have you done this for a living?” Mila draws a small star next to the line.' : d > 2 ? 'Mila catches the board. You are caught by your own two feet, just about. “That was the version with style,” she says.' : best ? '“Your best so far,” says Mila, who keeps the list in her head.' : '“Better than the man with the briefcase. He went the other way.”', 7500);
  }
  get busy() { return !!this.on; }
  lend() { const { ctx } = this, h = ctx.hour, S = ctx.season; return h >= 13 && h < 20 && S.rain < 0.15 && S.snow < 0.1 && S.temp > 4; }
  at(x, z) {
    if (near(x, z, BANK, 4.4)) return { text: this.birds.length > 2 ? '🦢 Sit by the water · with the young swans' : '🦢 Sit down by the water', fn: () => (this.ctx.season.rain > 0.3 ? this.title('Landwehrkanal', 'The canal is being filled up from above. The swans do not mind, you do.', 6000) : this.bank()) };
    if (near(x, z, LEND, 3.4) && this.lend()) return { text: '🛹 Borrow Mila’s skateboard', fn: () => this.board() }; return null;
  }
  update(dt) { if (this.birds.length) this.swim(dt); if (this.on?.act && this.ctx.ground().act !== this.on.act) this.done(); }
  slow(x, z) { this.flock(x, z); }
  /** Somebody has to lend you the board: Mila and a friend, and two who only watch (for the crowd of live.js). */
  people(x, z) { return near(x, z, LEND, 200) && this.lend() ? [[LEND[0] - 1.1, 0.1, LEND[1] + 1.3, 2.2, 'talk', 14], [LEND[0] + 0.4, 0.1, LEND[1] + 1.9, -2.4, 'stand', 26], [-2847, 0, 1206.5, 2.9, 'floor', 38], [-2846, 0, 1206.9, 3, 'floor', 17]] : []; }
  end() { const act = this.on?.act, G = this.ctx.ground(); if (act && G.act === act) G.act = null; this.on = null; this.away(); }
}
