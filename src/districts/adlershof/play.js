// Berlin Life — Adlershof/play: two things to do under the open sky. Climb: up the outer stair of the spin tower and let paper spinners go from the landing (they turn as the models
// once did in the rising air). Glider: throw a balsa glider along the walk of the old airfield; how you look when you throw is how it flies, and the wind has a say.
// save.spin = { a, b, c best turns } · save.glide = { best (m), n }
import { Build, M, THREE } from '../kit.js';
import { Snd, clamp, mix, rnd, smooth } from './lib.js';
import { STAIR, TRUDEL_FOOT } from './aero.js';

const TOP = 2.53, RW = 6.5;
/** Three ways to fold a strip of paper: name, fall m/s, turns a second, what it teaches. */
const SPIN = [
  ['a', 'Short wings', 1.55, 7.2, 'Quick and nervous. A steep spin: the nose down, everything turning. From that a pilot can get out, if there is enough air below.'],
  ['b', 'Long wings', 0.95, 3.4, 'Slow and dignified. People on the path stop and look up. One of them holds out a hand.'],
  ['c', 'One wing torn off', 1.2, 9.4, 'It lies flat in the air and turns round itself. The flat spin was the one they were afraid of. To understand it they built this tower.'],
];
function spinner(kind) { const k = new Build(), l = kind === 1 ? 0.26 : 0.15; k.box('#f4efe0', 0.05, 0.16, 0.004, 0, -0.16, 0).box('#c8402f', 0.02, 0.05, 0.02, 0, -0.18, 0); k.bar('#f4efe0', [0, 0, 0], [l, l * 0.45, 0.02], 0.004, 0.05); if (kind !== 2) k.bar('#e6dfc8', [0, 0, 0], [-l, l * 0.45, -0.02], 0.004, 0.05); const m = k.mesh(M.plain(), true); m.scale.setScalar(1.7); return m; }
export class Climb {
  constructor(ctx, root, ride) { Object.assign(this, { ctx, root, ride }); this.go = null; this.k = 0; this.air = []; }
  tell(a, b, ms = 8000) { this.ctx.title().show(a, b, ms); }
  start() { if (this.go) return; const go = (this.go = { t: 0, u: 0, top: false }); go.act = this.ride({ n: 'trudel', x: STAIR.x, z: STAIR.z, yaw: 0, f: t => this.at(go, t) }, () => this.button()); this.tell('Trudelturm', '34 steps round the outside. The chain is off its hook today, because Frau Dr. Quandt has the key and a good mood.', 6500); }
  at(go, t) {
    const dt = clamp(t - go.t, 0, 0.05); go.t = t; const d = go.down ? -1 : 1; if (!go.top || go.down) { go.u = clamp(go.u + d * dt * 3.1, 0, STAIR.n + 4); const s = Math.floor(go.u); if (s !== go.s) { go.s = s; Snd.step(s); } if (go.u >= STAIR.n + 4 && !go.top) { go.top = true; this.ctx.time(2); this.view(); } if (go.down && go.u <= 0) go.end = true; }
    const a = go.u <= STAIR.n ? mix(STAIR.a0 - 0.1, STAIR.a1, go.u / STAIR.n) : mix(STAIR.a1, TOP, (go.u - STAIR.n) / 4), y = Math.min(STAIR.n, go.u) * STAIR.rise, out = go.top && !go.down; go.face = mix(go.face ?? 0, out ? 1 : 0, 1 - Math.exp(-dt * 2.5));
    // the camera looks along −z at yaw 0, so turn + π is the way the walker faces: up the stair (tangent), and outwards on the landing
    const way = a + (d > 0 ? Math.PI / 2 : -Math.PI / 2), turn = way + (go.down ? 0 : -go.face * Math.PI / 2); return { x: Math.sin(a) * RW, z: Math.cos(a) * RW, y: y + 1.62 + (out ? 0 : Math.abs(Math.sin(go.u * Math.PI)) * 0.03), turn, end: go.end };
  }
  view() { const h = this.ctx.hour, S = this.ctx.season; this.tell('Six metres up', h > S.down || h < S.rise ? 'The park lies in the dark. In the laboratories some windows are lit, and in each one somebody is waiting for a number.' : S.snow > 0.4 ? 'Snow on the round back of the wind tunnel. It looks as if something very big had lain down to sleep.' : 'On one side the wind tunnel lies like a whale on the lawn. On the other side stand the two chimneys of the test bed, which swallowed the noise.', 8500); }
  button() { const go = this.go; if (!go) return null; if (!go.top) return { text: `Step ${Math.min(STAIR.n, Math.max(1, Math.ceil(go.u)))} of ${STAIR.n}`, fn: () => {} }; if (go.down) return { text: 'Down again', fn: () => {} }; const free = go.act.free || 0; if (Math.abs(free) > 1.05) return { text: 'Go down again', fn: () => { go.down = true; } }; if (this.air.length) return { text: 'Watch it turn …', fn: () => {} }; return { text: `🌀 Let one go · ${SPIN[this.k][1].toLowerCase()}`, fn: () => this.drop() }; }
  drop() { const s = SPIN[this.k], m = spinner(this.k), a = TOP; m.position.set(STAIR.x + Math.sin(a) * (RW + 1.35), STAIR.top + 1.75, STAIR.z + Math.cos(a) * (RW + 1.35)); this.root.add(m); this.air.push({ m, s, t: 0, turns: 0 }); this.k = (this.k + 1) % 3; Snd.rustle(); }
  update(dt) {
    const w = this.ctx.season.wind || 8; for (const q of [...this.air]) { q.t += dt; const up = smooth(q.t / 0.7), gust = 0.75 + 0.25 * Math.sin(q.t * 2.3 + this.ctx.clock.dayNumber); q.m.position.y -= q.s[2] * up * dt * gust; q.turns += q.s[3] * up * dt; q.m.rotation.y = q.turns * Math.PI * 2; q.m.rotation.z = q.s[0] === 'c' ? 0.5 : 0.08; q.m.position.x += w * 0.022 * dt * up; q.m.position.z -= w * 0.012 * dt * up; if (q.m.position.y < 0.35 || q.t > 14) { const n = Math.round(q.turns), S = (this.ctx.save.spin ||= {}), first = S[q.s[0]] === undefined, best = n > (S[q.s[0]] || 0); if (best) S[q.s[0]] = n; this.ctx.store(); this.tell(`${n} turns`, `${q.s[1]}. ${q.s[4]}${best && !first ? ' Your best so far.' : ''}`, 8500); if (first && S.a && S.b && S.c) this.ctx.rep(3, 'All three kinds of spin'); this.free(q); } }
    if (this.go?.act && this.ctx.ground().act !== this.go.act) { this.go = null; }
  }
  free(q) { q.m.removeFromParent(); q.m.geometry.dispose(); this.air.splice(this.air.indexOf(q), 1); }
  sleep() { for (const q of [...this.air]) this.free(q); if (this.go) { const a = this.go.act; this.go = null; if (a && this.ctx.ground()?.act === a) this.ctx.ground().stop(); } }
}
export { TRUDEL_FOOT };

/** The nature reserve in the middle of the field (OpenStreetMap, simplified). */
const RES = [[7532.6, 9205.8], [7557.9, 9413.4], [7226.2, 9713.2], [7008.8, 9649.5], [6978.4, 9188.3], [7240.3, 9046.2], [7374.6, 9202.8]];
export const inReserve = (x, z) => { let on = false; for (let i = 0, j = RES.length - 1; i < RES.length; j = i++) { const [a, b] = RES[i], [c, d] = RES[j]; if (b > z !== d > z && x < (c - a) * (z - b) / (d - b) + a) on = !on; } return on; };

/** A small aeroplane of balsa wood: v speed, g angle of the path, h heading, all in SI. Pure, so that it can be tried without a picture. */
export class Flight {
  /** pitch and yaw of the eyes; wind in m/s and the compass angle it blows to; warm: 0 … 1 rising air. */
  constructor({ yaw = 0, pitch = 0, wind = 2, to = 0, warm = 0, seed = 0 } = {}) { this.v = 6.3; this.g = clamp(pitch, -0.7, 1.1); this.h = yaw; this.p = [0, 1.75, 0]; this.t = 0; this.wx = -Math.sin(to) * wind; this.wz = -Math.cos(to) * wind; this.warm = warm; this.seed = seed; this.on = true; }
  step(dt) {
    if (!this.on) return; this.t += dt; const G = 9.81, vt = 5.2, q = (this.v / vt) ** 2, air = Math.min(1, this.p[1] / 3); this.v = Math.max(0.6, this.v + dt * (-G * Math.sin(this.g) - G * q / 10.5)); this.g += dt * G / this.v * (Math.min(q, 2.4) - Math.cos(this.g)) * 0.42; this.g = clamp(this.g, -1.35, 1.35); this.h += dt * 0.16 * Math.sin(this.t * 0.7 + this.seed * 6.28);
    this.p[0] += dt * (-Math.sin(this.h) * Math.cos(this.g) * this.v + this.wx * 0.55 * air); this.p[2] += dt * (-Math.cos(this.h) * Math.cos(this.g) * this.v + this.wz * 0.55 * air); this.p[1] += dt * (Math.sin(this.g) * this.v + this.warm * 0.42 * air); if (this.p[1] <= 0.08) { this.p[1] = 0.08; this.on = false; }
  }
  get far() { return Math.hypot(this.p[0], this.p[2]); }
}
export class Glider {
  constructor(ctx, root) { this.ctx = ctx; this.root = root; this.f = null; this.m = null; }
  get on() { return !!this.f; }
  mesh() { const k = new Build(), W = '#d9b98a', R = '#c8402f'; k.box(W, 0.025, 0.035, 0.62, 0, 0, 0).box(W, 0.86, 0.012, 0.13, 0, 0.035, -0.08).box(R, 0.1, 0.014, 0.132, 0.38, 0.035, -0.08).box(R, 0.1, 0.014, 0.132, -0.38, 0.035, -0.08).box(W, 0.3, 0.01, 0.08, 0, 0.03, 0.27).box(R, 0.01, 0.12, 0.09, 0, 0.03, 0.27).box('#5d6366', 0.035, 0.05, 0.05, 0, -0.01, -0.32); return k.mesh(M.plain(), true); }
  throw(x, z) { if (this.f) return; const me = this.ctx.game.player, S = this.ctx.season, d = this.ctx.clock.dayNumber, h = Math.floor(this.ctx.clock.minute / 20); this.f = new Flight({ yaw: me.yaw, pitch: me.pitch + 0.06, wind: clamp((S.wind || 8) / 3.6, 0, 9), to: rnd(d, 5) * 6.28, warm: S.temp > 17 && this.ctx.hour > 10 && this.ctx.hour < 17 && S.rain < 0.05 ? 1 : 0, seed: rnd(d, h) }); this.x = x; this.z = z; this.m = this.mesh(); this.root.add(this.m); Snd.whoosh(); }
  update(dt) {
    const f = this.f; if (!f) return; if (f.on) { for (let i = 0; i < 4; i++) f.step(Math.min(dt, 0.1) / 4); this.m.position.set(this.x + f.p[0], f.p[1], this.z + f.p[2]); this.m.rotation.set(f.g, f.h, Math.sin(f.t * 1.3 + f.seed * 6) * 0.14, 'YXZ'); if (!f.on) this.land(); return; } if ((this.w -= dt) < 0) { this.m.removeFromParent(); this.m.geometry.dispose(); this.m = this.f = null; }
  }
  land() { const f = this.f, { ctx } = this, wild = inReserve(this.x + f.p[0], this.z + f.p[2]), d = Math.round(f.far * 10) / 10, S = (ctx.save.glide ||= { best: 0, n: 0 }), best = d > S.best, first = !S.n; S.n++; if (best) S.best = d; ctx.store(); ctx.time(3); this.w = 4; const T = f.t < 1.4 ? 'Nose first. The grass is patient.' : f.t < 3 ? 'A short one. Melli Beese also began with short ones.' : d > 32 ? 'It goes on and on, as if it had remembered something about this place.' : 'It sinks slowly, turns its head once and lies down.'; ctx.title().show(`${String(d).replace('.', ',')} metres`, `${T} ${best && !first ? 'Your best throw so far. ' : ''}${wild ? 'It is lying in the reserve, where only sheep may go. The shepherd hands it to you over the fence and says nothing. ' : first ? 'You fetch it back. ' : ''}${first ? 'Throw level, or a hand above level. Straight up is for rockets.' : f.t.toFixed(1).replace('.', ',') + ' seconds in the air.'}`, 8000); if (best && d >= 25 && !S.good) { S.good = 1; ctx.store(); ctx.rep(3, 'Twenty-five metres over the old airfield'); } }
  drop() { if (this.m) { this.m.removeFromParent(); this.m.geometry.dispose(); } this.m = this.f = null; }
}
