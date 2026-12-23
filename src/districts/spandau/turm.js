// Berlin Life — spandau/turm: up the Juliusturm. The shaft inside (3.60 m of wall, a wooden stair round a post, 153 steps) is built only while somebody climbs. You go up flight by flight,
// on four landings you may stop for breath, and on top you walk along the battlements: the real city, up to the horizon (CityFly shows the ground far away).
import { Skin, brick, clamp, smooth, mix, PI, TAU } from './lib.js';
import { M, THREE } from '../kit.js';
import { TOWER as T, SPOTS, JULIUSTURM } from './zitadelle.js';
import { Snd } from './sounds.js';

const N = T.steps, RISE = T.deck / N, TURN = 28, IN = T.r - 3.6, WALK = 1.72, ang = s => PI - (N - s) * TAU / TURN, STOP = [31, 62, 93, 124];
const TELL = [['Thirty-one', 'The wall beside you is 3.60 metres thick. Down here lay the war treasure of the German Empire until 1919: gold coins, most of them paid by France after 1871.'], ['Sixty-two', 'Somebody has scratched a heart into the brick, with one name. For the second name the courage was missing.'], ['Ninety-three', 'The tower is from the 13th century. Most things people call old in Berlin could be its grandchildren.'], ['A hundred and twenty-four', 'You can feel the wind already. The battlements up there are new, by the standards of this house: 1836, after a design by Schinkel.']];
/** What you see from up there: name, x, z, one true line. */
const SEEN = [['Rathaus Spandau', -14043, -2064, 'Finished in 1913. Seven years later the proud town became a district of Berlin. The tower stayed that high.'], ['St.-Nikolai-Kirche', -13738, -2427, 'The old town grew around it. Brick below, copper on top.'], ['Siemensturm', -9413, -1880, 'A clock tower that is also a chimney. People in Siemensstadt set their lives by it.'], ['Schaltwerk-Hochhaus', -9984, -2364, 'Ten storeys of factory, 1928. Before that, factories used to lie down.'], ['Kraftwerk Reuter', -10933, -1710, 'The chimney of the power station is 123 metres high. When it steams, somebody in Spandau has warm feet.'], ['Teufelsberg', -11438, 2115, 'White domes on a hill of rubble.'], ['Glockenturm', -11982, 324, 'The bell tower of the Olympic grounds, 77 metres.'], ['Fernsehturm', 80, -157, 'Alexanderplatz. From here Berlin is something that happens over there.'], ['Funkturm', -8866, 1396, '1926. Looks like a relative of the Eiffel Tower who became an engineer.'], ['Eiswerder', -12900, -3650, 'An island in the Havel. Gunpowder and fireworks for the army, later studios and flats.'], ['Bastion König', -13300, -2570, 'Right under you. From above you understand the shape: no corner where anybody could hide from the guns.'], ['Bastion Brandenburg', -13120, -2850, 'The far corner of the square. The four walls between the bastions are equally long.']];

function shaft() {
  const k = new Skin(), s = new Skin(), w = new Skin(), gl = new Skin(), lamp = []; for (const q of [4, ...STOP, 148]) { const a = ang(q) + 0.5; lamp.push([Math.cos(a) * (IN - 0.16), q * RISE + 2.35, Math.sin(a) * (IN - 0.16)]); gl.box('#ffd79a', 0.12, 0.2, 0.12, ...lamp.at(-1)); }
  const lit = (x, y, z, base) => { let v = 0.12 + 0.5 * clamp((y - T.deck + 4) / 5) ** 2; for (const l of lamp) v += 1.1 / (1 + 0.75 * ((x - l[0]) ** 2 + (y - l[1]) ** 2 * 0.6 + (z - l[2]) ** 2)); v = Math.min(1.25, v); const c = new THREE.Color(base); c.setRGB(Math.min(1, c.r * v), Math.min(1, c.g * v * 0.95), Math.min(1, c.b * v * 0.85)); return '#' + c.getHexString(); };
  for (let i = 0; i < 28; i++) for (let j = 0; j < 34; j++) { const a = i / 28 * TAU, b = (i + 1) / 28 * TAU, y = j * 0.92 - 0.4, P = (q, h) => [Math.cos(q) * IN, h, Math.sin(q) * IN]; if (y > T.deck) continue; const m = P((a + b) / 2, y + 0.46); k.quad(P(a, y), P(b, y), P(b, y + 0.92), P(a, y + 0.92), lit(...m, i * 7 % 5 ? '#a8694f' : '#99604a')); }
  for (let q = 0; q < N; q++) { const a = ang(q), b = ang(q + 1), y = (q + 1) * RISE, P = (r, t, h) => [Math.cos(t) * r, h, Math.sin(t) * r], c = lit(Math.cos(a) * 1.6, y + 0.4, Math.sin(a) * 1.6, q % 3 ? '#8a6842' : '#7e5e3b'), d = lit(Math.cos(a) * 1.6, y, Math.sin(a) * 1.6, '#5c4329'); w.quad(P(0.3, a, y), P(0.3, b, y), P(IN, b, y), P(IN, a, y), c); w.quad(P(IN, a, y - RISE), P(0.3, a, y - RISE), P(0.3, a, y), P(IN, a, y), d); w.quad(P(IN, a, y - 0.06), P(IN, b, y - 0.06), P(0.3, b, y - 0.06), P(0.3, a, y - 0.06), d); }
  for (let j = 0; j < 30; j++) { const n = 8; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, P = (t, h) => [Math.cos(t) * 0.3, h, Math.sin(t) * 0.3]; w.quad(P(b, j), P(a, j), P(a, j + 1), P(b, j + 1), lit(0.4, j + 0.5, 0, '#6b5033')); } }
  for (let q = 0; q < N - 1; q += 2) { const a = ang(q), b = ang(q + 2), h = 1.0 + RISE; w.bar(lit(Math.cos(a) * 2.4, q * RISE + 1, Math.sin(a) * 2.4, '#a88a5a'), [Math.cos(a) * (IN - 0.1), q * RISE + h, Math.sin(a) * (IN - 0.1)], [Math.cos(b) * (IN - 0.1), (q + 2) * RISE + h, Math.sin(b) * (IN - 0.1)], 0.05); }
  // on every landing a slit with daylight, at the foot an old chest
  for (const q of STOP) { const a = ang(q) - 0.35, x = Math.cos(a) * (IN - 0.03), z = Math.sin(a) * (IN - 0.03); gl.at(x, q * RISE + 1.35, z, -a - PI / 2).box('#d9ecff', 0.13, 0.95, 0.03).at(); w.at(x, q * RISE + 1.2, z, -a - PI / 2).box('#4a3a30', 0.4, 1.25, 0.02, 0, 0, -0.01).at(); }
  const g = new THREE.Group(); g.name = 'Spandau_Shaft'; g.add(k.mesh(brick('shaft'), false), w.mesh(brick('wood'), false), s.mesh(M.plain()), gl.mesh(new THREE.MeshBasicMaterial({ name: 'Spandau_Slit', vertexColors: true, fog: false }), false)); g.position.set(T.x, 0, T.z); return g;
}

export class Climb {
  constructor(ctx, root, ride, ticket) { Object.assign(this, { ctx, root, ride, ticket, go: null, fly: null }); }
  get on() { return !!this.go; }
  title(t, l, ms = 7000) { this.ctx.title().show(t, l, ms); }
  start() {
    if (this.go) return; const { ctx } = this; if (!this.ticket()) return; this.in = shaft(); this.root.add(this.in); this.lid(false); const go = (this.go = { s: 0, stop: 0, run: true, last: 0, seen: new Set(), top: null, spin: 0, gust: 3 }); ctx.through({ x: SPOTS.tower[0], z: SPOTS.tower[1], yaw: 0 }, 'Juliusturm');
    setTimeout(() => { if (this.go !== go) return; go.act = this.ride({ n: 'spandau-turm', x: T.x, z: T.z, yaw: 0, f: t => this.at(go, t, go.act) }, () => this.button()); this.title('Juliusturm', '153 steps, wood, always to the right. The post in the middle has been polished by hands.', 6500); }, 140);
  }
  /** Where your eyes are. */
  at(go, t, act) {
    const dt = clamp(t - (go.t0 ?? t), 0, 0.05); go.t0 = t; if (go.top === null) {
      if (go.run) { const goal = STOP[go.stop] ?? N; go.v = mix(go.v || 0, go.s > 110 ? 1.75 : go.s > 60 ? 2.1 : 2.5, 1 - Math.exp(-dt * 3)); go.s = Math.min(goal, go.s + go.v * dt); if (Math.floor(go.s) !== go.last) { go.last = Math.floor(go.s); Snd.wood(go.last); } if (go.s >= goal) { go.run = false; go.v = 0; if (goal === N) { go.top = t; go.spin = 0; this.in.visible = false; this.lid(true); this.wide(true); this.ctx.time(10); } else { const [a, b] = TELL[go.stop]; this.title(a, b, 9000); go.stop++; } } }
      const a = ang(go.s), bob = go.run ? Math.abs(Math.sin(go.s * PI)) * 0.05 : 0; return { x: Math.cos(a) * WALK, z: Math.sin(a) * WALK, y: go.s * RISE + 1.56 + bob, turn: -a + (go.run ? 0 : 0.0), pitch: go.run ? 0.12 : 0 };
    }
    // on the deck: you always stand at the gap in the battlements that you look through
    const f = act?.free || 0; if (Math.abs(f) > 0.8) { go.spin += f * 0.5; act.free = f * 0.5; } const look = go.spin + (act?.free || 0), want = Math.round((-PI / 2 - look) / TAU * 16) / 16 * TAU; go.gap = go.gap === undefined ? want : go.gap + Math.atan2(Math.sin(want - go.gap), Math.cos(want - go.gap)) * (1 - Math.exp(-dt * 5)); const k = smooth((t - go.top) / 2.2), r = mix(0.6, 5.42, k); if ((go.gust -= dt) < 0) { go.gust = 4 + (go.top % 3); Snd.gust(0.6 + this.ctx.season.wind / 40); }
    return { x: Math.cos(go.gap + PI) * -r, z: Math.sin(go.gap + PI) * -r, y: T.deck + 0.36 * k + 1.62, turn: go.spin + PI, end: go.over };
  }
  button() {
    const go = this.go, me = this.ctx.game.player; if (!go) return null; if (go.top === null) return go.run ? { text: `Step ${Math.max(1, Math.floor(go.s))} of ${N}`, fn: () => {} } : { text: go.stop === 4 ? 'The last 29' : 'Climb on', fn: () => { go.run = true; } };
    if (me.pitch < -0.6) return { text: 'Climb down again', fn: () => { go.over = true; } }; const s = this.facing(); if (s) return { text: '🔭 What is that?', fn: () => { this.title(s[0], `${s[4] > 950 ? (s[4] / 1000).toFixed(1).replace('.0', '') + ' km' : Math.round(s[4] / 10) * 10 + ' m'}. ${s[3]}`, 8000); this.note(s[0]); } }; return { text: 'Look round · look down to leave', fn: () => {} };
  }
  facing() { const me = this.ctx.game.player; let b = null, bd = 0.11; for (const s of SEEN) { const dx = s[1] - T.x, dz = s[2] - T.z, a = Math.atan2(-dx, -dz) - me.yaw, e = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); if (e < bd) { bd = e; b = [...s, Math.hypot(dx, dz)]; } } return b; }
  note(n) { const { ctx } = this, S = (ctx.save.seen ||= {}); if (S[n]) return; S[n] = 1; ctx.store(); const c = Object.keys(S).length; if (c === 6 || c === SEEN.length) { ctx.say(`🔭 ${c} of ${SEEN.length} things found from the tower`); ctx.rep(c === 6 ? 1 : 3, c === 6 ? '' : 'You know the horizon by name'); } }
  async wide(on) { const me = this.ctx.game.player, c = this.ctx.game.camera; if (on) { me.__flyH = 130; c.near = 0.3; c.far = 16000; c.updateProjectionMatrix(); try { const { CityFly } = await import('../../city/CityFly.js'); if (!this.go) return; this.fly ||= new CityFly(this.ctx.city); this.fly.start(0); this.fly.h = 95; this.fly.lift = 0; } catch (e) { console.error('[District] spandau view', e); } } else { me.__flyH = 0; c.near = 0.14; c.far = 4200; c.updateProjectionMatrix(); this.fly?.stop(); } }
  update() {
    const go = this.go; if (!go?.act) return; const { ctx } = this; if (ctx.ground().act !== go.act) { const up = go.top !== null; this.end(); ctx.through({ x: SPOTS.tower[0], z: SPOTS.tower[1], yaw: 0.5 }, up ? '153 down' : 'Down again'); if (up) { ctx.time(8); const s = ctx.save; s.climbs = (s.climbs || 0) + 1; if (s.top !== ctx.clock.dayNumber) { s.top = ctx.clock.dayNumber; ctx.rep(s.climbs === 1 ? 3 : 1, s.climbs === 1 ? 'A hundred and fifty-three steps' : ''); } ctx.store(); } return; }
    if (go.top !== null) { if (this.fly?.on) this.fly.update(T.x, T.z); if (!go.told && go.act.t - go.top > 2) { go.told = true; const h = ctx.hour, S = ctx.season; if (Math.abs(h - S.down) < 0.8) this.title('The sun goes down behind Staaken', 'The Havel is orange for a few minutes. Then somebody in the old town switches the lights on.', 8500); else this.title(`${N} steps, 30 metres`, S.fog > 0.4 ? 'Fog. You see the moat, half a bastion, and a lot of white. It is very quiet.' : 'Where the Spree runs into the Havel. To the east the whole of Berlin, to the west the end of it.', 8500); } }
  }
  lid(on) { const l = this.ctx.city.marks?.live.get(JULIUSTURM)?.userData.lid; if (l) l.visible = on; }
  end() { this.wide(false); this.lid(true); this.in?.removeFromParent(); this.in?.traverse(o => o.geometry?.dispose()); this.in = null; this.go = null; }
  sleep() { if (this.go) { const a = this.go.act; this.end(); if (a && this.ctx.ground()?.act === a) this.ctx.ground().stop(); } }
}
