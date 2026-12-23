// Berlin Life — helmholtz/tennis: Rundlauf on Helmholtzplatz, round the table with five others. Hit, run, stand at the other end, hit again. Two lives each, the last one wins.
// The game is one long line of beats. Who hits at beat n, from which side, where everybody runs and who misses follows from the day, so two phones side by side see the same game.
import { THREE, picture } from '../kit.js';
import { Walker } from '../../people/Crowd.js';
import { Pots, drop, rnd, near, mix, clamp, PI, TAU } from './lib.js';

export const TABLE = { x: 777, z: -2607.4, yaw: 0.62 };
const S = Math.sin(TABLE.yaw), C = Math.cos(TABLE.yaw), at = (u, v) => [TABLE.x + u * C + v * S, TABLE.z - u * S + v * C];
/** [name, figure, seed, misses out of a hundred] */
const TEAM = [['You'], ['Jette, 9', 'f_club', 8301, 9], ['Mo', 'm_hoodie', 8302, 13], ['Kurt, 73', 'm_old', 8303, 6], ['Rosa', 'f_stripe', 8304, 16], ['Emil', 'm_shirt', 8305, 19]];
/** The lap round the table: k = 0…1, 0 is the end at −u, 0.5 the end at +u. → [u, v] */
const lap = k => { const a = (k + 0.5) * TAU; return [Math.cos(a) * 2.45, Math.sin(a) * 1.75]; };
const pace = n => Math.max(0.78, 1.18 - n * 0.022);

export class Rundlauf {
  constructor(ctx, root, seat) { Object.assign(this, { ctx, root, seat, g: null, slow: 0, L: [], go: null }); }
  get on() { const s = this.ctx.season, h = this.ctx.hour; return s.rain < 0.1 && s.snow < 0.1 && s.temp > 4 && h >= 10 && h < Math.min(21, (s.down || 20) + 0.6); }
  build() {
    this.clear(); const g = this.g = new THREE.Group(), P = new Pots(); this.root.add(g); P.at(TABLE.x, 0.1, TABLE.z, TABLE.yaw); P.s.box('#8f918c', 2.74, 0.085, 1.525, 0, 0.68, 0).box('#83857f', 0.2, 0.68, 0.9, -0.85, 0, 0).box('#83857f', 0.2, 0.68, 0.9, 0.85, 0, 0); P.w.box('#e6e6e2', 2.72, 0.006, 0.025, 0, 0.764, 0); for (const q of [-0.75, 0.75]) P.w.box('#e6e6e2', 2.74, 0.006, 0.025, 0, 0.764, q); P.m.box('#8d9295', 0.02, 0.15, 1.62, 0, 0.765, 0);
    for (const [u, v] of [[-3.9, -2.2], [-3.4, -2.6]]) P.w.box('#a5764a', 0.42, 0.28, 0.2, u, 0, v).box('#4f6f7f', 0.36, 0.3, 0.16, u + 0.5, 0, v); P.w.box('#6a4c34', 0.06, 1.5, 0.06, -4.6, 0, 0.6).box('#6a4c34', 0.06, 1.5, 0.06, -4.6, 0, -0.6); P.into(g);
    const [x, z] = at(-4.55, 0), c = this.canvas = document.createElement('canvas'); c.width = 384; c.height = 288; this.board = picture(c, 1.2, 0.9, { day: 0.1, night: 0.4 }); this.board.position.set(x, 1.25, z); this.board.rotation.y = TABLE.yaw + PI / 2; g.add(this.board); this.ball = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), new THREE.MeshStandardMaterial({ name: 'District_Ball', color: '#f4a03a', roughness: 0.5, emissive: '#5a2a08' })); this.ball.material.userData.outdoor = true; this.ball.visible = false; g.add(this.ball);
    TEAM.forEach((q, i) => { if (i) { const [a, b] = at(...lap(i / 6 + 0.04)); this.L[i] = new Walker(g, { x: a, y: 0.1, z: b, yaw: Math.atan2(TABLE.x - a, TABLE.z - b), seed: q[2], kind: q[1] }); this.L[i].talk = i % 2 === 0; } }); this.chalk([2, 2, 2, 2, 2, 2]);
    if (!this.solid || this.solid.tile !== this.ctx.city.stream.tileAt(TABLE.x, TABLE.z)) { const B = [[-1.37, -0.76], [1.37, -0.76], [1.37, 0.76], [-1.37, 0.76]].map(q => at(...q)); B.forEach((q, i) => this.ctx.city.stream.block(...q, ...B[(i + 1) % 4])); this.solid = { tile: this.ctx.city.stream.tileAt(TABLE.x, TABLE.z) }; }
  }
  clear() { if (this.go) { this.go = null; this.seat.leave(); } for (const w of this.L) w?.drop(); this.L = []; if (this.g) drop(this.g); this.g = null; }
  chalk(lives) { const x = this.canvas.getContext('2d'); x.fillStyle = '#2a3330'; x.fillRect(0, 0, 384, 288); x.font = '700 34px "Chalkboard SE", "Comic Sans MS", Georgia, serif'; x.textBaseline = 'middle'; TEAM.forEach((q, i) => { const y = 28 + i * 46; x.fillStyle = lives[i] > 0 ? '#f3efe2' : '#6f7a72'; x.textAlign = 'left'; x.fillText(q[0], 22, y); x.textAlign = 'right'; x.fillText(lives[i] > 0 ? '●'.repeat(lives[i]) : '×', 362, y); }); this.board.material.map.needsUpdate = true; }
  at(x, z) {
    if (!near(x, z, [TABLE.x, TABLE.z], 4.6)) return null; if (!this.g) { if (!this.ctx.city.stream.loaded(TABLE.x, TABLE.z, 12)) return null; this.build(); } const n = this.ctx.save.laps || 0; return this.on ? { text: n ? '🏓 Rundlauf: one more round' : '🏓 Rundlauf: round the table with them', fn: () => this.start() } : { text: 'Table tennis · when it is dry and light', fn: () => this.ctx.say('Stone table, steel net. It has outlived four generations of balls.') };
  }
  // ── One game ──
  start() {
    const s = this.ctx.save, no = s.laps || 0; this.go = { t: 0, no, lives: [2, 2, 2, 2, 2, 2], alive: [0, 1, 2, 3, 4, 5], n: 0, beat: 0, at: 2.6, from: null, wait: 2.6, me: null, best: 0, rally: 0, out: 0, text: 'Hit when the ball is with you' };
    this.lay(); const go = this.go; this.seat.take({ n: 'hh-tennis', x: TABLE.x, z: TABLE.z, yaw: TABLE.yaw, f: () => this.eyes(), hh: () => this.button(), done: () => { if (this.go === go) this.go = null; if (this.ball) this.ball.visible = false; this.back(); } }); this.ctx.title().show('Rundlauf', 'Two lives each. Press when the ball jumps up in front of you, then run. The bats are on the table, yours has no rubber on one side.', 6000);
  }
  /** Where everybody stands at the start of a rally. */
  lay() { const g = this.go; g.was = g.pos ? [...g.pos] : TEAM.map((_, i) => lap(i / 6 + 0.04)); g.pos = TEAM.map((_, i) => { const k = g.alive.indexOf(i); return k < 0 ? [4.4, -2.2 + i * 0.75] : this.place(k, 0); }); g.n = 0; g.wait = g.wait0 = 2.4; g.at = 0; }
  /** Player number k of the living at b beats into the rally: they stand at an end when it is their beat. */
  place(k, b) { const m = this.go.alive.length; if (m === 2) return [k ? 2.35 : -2.35, Math.sin(b * 2 + k * 2) * 0.25]; const w = m % 2 ? 0.5 : 1, first = k % 2 ? 0.5 : 0; return lap(first + (b - k) / m * w); }
  hitter(n) { const g = this.go; return g.alive[n % g.alive.length]; }
  eyes() { const g = this.go; if (!g) return { x: 0, y: 1.6, z: 3, end: true }; const p = g.now?.[0] || g.pos[0], look = Math.atan2(-p[0], -p[1]), lx = g.lives[0] > 0 ? p : [3.6, 2.6], a = g.lives[0] > 0 ? look : Math.atan2(-3.6, -2.6); if (g.turn === undefined) g.turn = a; g.turn += Math.atan2(Math.sin(a - g.turn), Math.cos(a - g.turn)) * 0.16; return { x: lx[0] * 1.12, y: 1.5 + (g.wait > 0 ? 0 : Math.abs(Math.sin(g.t * 7)) * 0.025), z: lx[1] * 1.12, turn: g.turn - 0, pitch: -0.24, end: !!g.end }; }
  button() {
    const g = this.go; if (!g) return { text: 'Hop off', fn: () => this.seat.leave() }; if (g.over) return { text: 'Put the bat down', fn: () => { g.end = true; } }; if (g.lives[0] <= 0) return { text: 'You are out. Watch, or leave', fn: () => { g.end = true; } }; if (g.wait > 0) return { text: g.text, fn() {} };
    const mine = this.hitter(g.n) === 0, left = g.next - g.t; if (mine && left < 0.62) return { text: left < 0.3 ? '🏓 HIT!' : 'Yours …', fn: () => this.hit(left) }; const m = g.alive.length, i = g.alive.indexOf(0), away = (i - g.n % m + m) % m; return { text: away === 1 ? 'You are next. Get ready' : away ? `Run · ${away} before you` : 'Coming to you …', fn: () => { if (mine) this.hit(left); } };
  }
  hit(left) { const g = this.go; if (g.done === g.n) return; g.done = g.n; g.good = Math.abs(left) < 0.34; if (g.good) g.mine = (g.mine || 0) + 1; else this.ctx.say(left > 0 ? 'Too early. The bat says hello to nobody.' : 'Too late.'); }
  step(dt) {
    const g = this.go; if (g.over) return; g.t += dt; if (g.wait > 0) { g.wait -= dt; const k = clamp(1 - g.wait / g.wait0); g.now = g.pos.map((p, i) => [mix(g.was[i][0], p[0], k), mix(g.was[i][1], p[1], k)]); if (g.wait <= 0) { g.beat = 0; g.next = g.t + 1.0; g.len = 1.0; } return; }
    const k = clamp(1 - (g.next - g.t) / g.len), b = g.n - 1 + k; g.now = g.pos.map((p, i) => { const q = g.alive.indexOf(i); return q < 0 ? p : this.place(q, Math.max(b, -0.999)); });
    const p = this.hitter(g.n), late = p === 0 ? 0.32 : 0; if (g.t < g.next + late && !(p === 0 && g.done === g.n && g.t >= g.next)) return; let ok; if (p === 0) ok = g.done === g.n && g.good; else ok = rnd(this.ctx.clock.dayNumber * 7 + g.no, g.rally * 31 + g.n, p) > (TEAM[p][3] + g.n * 0.7) / 100 * (g.alive.length === 2 ? 0.8 : 1);
    if (ok) { g.n++; g.best = Math.max(g.best, g.n); g.len = pace(g.n); g.next = g.t + g.len; return; } this.miss(p);
  }
  miss(p) {
    const g = this.go, me = p === 0; g.lives[p]--; g.rally++; this.chalk(g.lives); const name = TEAM[p][0].split(',')[0]; if (g.lives[p] <= 0) { g.alive = g.alive.filter(q => q !== p); if (me) { g.place = g.alive.length + 1; return this.finish(false); } if (g.alive.length === 1) return this.finish(true); }
    g.text = me ? 'Missed. One life left' : g.lives[p] > 0 ? `${name} misses` : `${name} is out · ${g.alive.length} left`; if (g.alive.length === 2 && g.lives[p] <= 0) this.ctx.title().show('Final', `You and ${TEAM[g.alive.find(q => q)][0]}. No more running, now it is only you two and the ball.`, 4200); else if (!me && g.lives[p] <= 0) this.ctx.say(['', 'Jette: “The ball had a dent.”', 'Mo bows to the audience of three.', 'Kurt sits down. He was only waiting for it.', 'Rosa: “I was laughing!”', 'Emil has already started his roll.'][p]); this.lay();
  }
  finish(won) {
    const g = this.go, s = this.ctx.save; g.over = true; s.laps = (s.laps || 0) + 1; if (won) s.lapWins = (s.lapWins || 0) + 1; s.lapBest = Math.max(s.lapBest || 0, g.best); this.ctx.store(); this.ctx.time(18); globalThis.BerlinToday?.count('play'); if (won) this.ctx.rep(s.lapWins === 1 ? 3 : 1, 'You won the Rundlauf at Helmholtzplatz');
    this.ctx.title().show(won ? 'Won' : `Out. Place ${g.place} of 6`, won ? (s.lapWins > 1 ? `“Again?” says Kurt. “Then we will have to tie your shoelaces together.” Longest rally: ${g.best}.` : `Jette holds up your arm. It does not reach very high. Longest rally: ${g.best}.`) : g.place > 4 ? `“Everybody is out first once,” says Kurt. “I was, in 1961.” Longest rally: ${g.best}.` : `Not bad for somebody with that bat. Longest rally: ${g.best}.`, 7000);
  }
  /** Afterwards everybody goes back to the edge. */
  back() { this.L.forEach((w, i) => { if (w) { const [x, z] = at(...lap(i / 6 + 0.04)); w.to(x, z); w.after = 1; } }); }
  update(dt, eye, x, z) {
    const d = Math.hypot(x - TABLE.x, z - TABLE.z); if ((this.slow -= dt) < 0) { this.slow = 0.7; const want = d < 90 && this.ctx.city.stream.loaded(TABLE.x, TABLE.z, 12); if (want && !this.g) this.build(); else if (this.g && d > 130) this.clear(); } if (!this.g) return; this.seat.now(); const show = this.on || !!this.go;
    if (this.go) this.step(dt); const g = this.go; for (let i = 1; i < 6; i++) { const w = this.L[i]; if (!w) continue; if (!show) { w.drop(); continue; } if (g?.now && !g.over) { const q = g.now[i], [X, Z] = at(...q), v = Math.hypot(X - w.pos.x, Z - w.pos.z) / Math.max(0.001, dt), up = g.alive.includes(i) && this.hitter(g.n) === i; w.target = null; w.talk = up; w.pos.x = X; w.pos.z = Z; w.v = Math.min(3, v); w.face = v > 0.6 && !up ? Math.atan2(X - (w.ox ?? X), Z - (w.oz ?? Z)) : Math.atan2(TABLE.x - X, TABLE.z - Z); w.ox = X; w.oz = Z; } w.update(dt, eye, 50); if (w.after && !w.target) { w.after = 0; w.face = Math.atan2(TABLE.x - w.pos.x, TABLE.z - w.pos.z); } }
    const b = this.ball; if (!g || g.over || g.wait > 0 || !g.len) { b.visible = false; return; } b.visible = true; const k = clamp(1 - (g.next - g.t) / g.len), m = g.alive.length, side = n => (m === 2 ? (n % 2 ? 1 : -1) : m % 2 ? (n % 2 ? 1 : -1) : (n % m) % 2 ? 1 : -1), to = side(g.n), v0 = (rnd(g.rally, g.n) - 0.5) * 0.8, v1 = (rnd(g.rally, g.n + 1) - 0.5) * 0.8, u = mix(-to * 1.65, to * 1.65, k), y = k < 0.66 ? 0.8 + 0.42 * Math.sin((k / 0.66 * 0.8 + 0.2) * PI) : 0.8 + 0.3 * Math.sin((k - 0.66) / 0.34 * PI * 0.72), [X, Z] = at(u, mix(v0, v1, k)); b.position.set(X, 0.1 + y, Z);
  }
  sleep() { this.clear(); }
  status() { const g = this.go; return { on: this.on, game: g && { lives: g.lives, n: g.n, wait: +g.wait.toFixed(1), over: !!g.over } }; }
}
