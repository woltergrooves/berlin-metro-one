// Berlin Life — life/kick: six against six on half a pitch, worked out without a picture (roadmap 42). life/Pitch.js draws it, life/Football.js decides when it is played, tools/life/football.mjs plays it a thousand times.
//   new Kick({ mine: [skill × 5], theirs: [skill × 6], key, half (seconds) })      step(dt, { u, v, yaw }) → what has just happened: [{ k: 'goal' | 'save' | 'out' | 'steal' | 'half' | 'end', t, i }]
//   u along the pitch (we play towards +u), v across it, both in metres from the middle. yaw: 0 = you look along +u, a quarter turn = +v
//   label() what the yellow button would do now      press() does it      P[0] is you · P[1 … 5] your five, P[1] in goal · P[6 … 11] the others, P[6] in goal
// Chances come from the key of the match, never from Math.random.
import { dice } from '../state/Chance.js';

export const LEN = 23, WID = 15, GOAL = 2.5, BAR = 2, TOP = 5.3;
const FORM = [[0.2, 0.62], [-0.97, 0], [-0.55, -0.42], [-0.55, 0.42], [-0.05, -0.62], [0.4, 0], [-0.97, 0], [-0.55, -0.45], [-0.5, 0.45], [-0.1, -0.6], [-0.1, 0.6], [0.38, 0]], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), turn = a => Math.atan2(Math.sin(a), Math.cos(a));
export class Kick {
  constructor({ mine, theirs, key = 'match', half = 90 }) {
    this.r = dice(`kick ${key}`, 'match'); this.half = half; this.t = 0; this.part = 0; this.wait = 3; this.score = [0, 0]; this.by = []; this.call = 0; this.over = false; this.touch = 0; this.hot = 0;
    this.P = FORM.map(([a, b], i) => { const s = i > 5 ? 1 : 0; return { i, s, gk: i === 1 || i === 6, me: i === 0, k: i === 0 ? 1 : i < 6 ? mine[i - 1] : theirs[i - 6], home: [a, b], u: 0, v: 0, du: 0, dv: 0, cool: 0, think: 0, sp: 0 }; }); this.ball = { u: 0, v: 0, y: 0.11, du: 0, dv: 0, dy: 0, o: null, last: null, for: 0, dead: 1 }; this.line(0);
  }
  dir(s) { return s ? -1 : 1; }
  /** Everybody to their own half; side s kicks off. */
  line(s) { for (const p of this.P) if (!p.me) { const d = this.dir(p.s); p.u = Math.min(-1.2, p.home[0] * LEN) * d; p.v = p.home[1] * WID * d; p.du = p.dv = 0; } Object.assign(this.ball, { u: 0, v: 0, y: 0.11, du: 0, dv: 0, dy: 0, o: null, last: null, for: s, dead: 1 }); this.wait = Math.max(this.wait, 1.6); }
  near(s, u = this.ball.u, v = this.ball.v, f = null) { let b = null, bd = 1e9; for (const p of this.P) if (p.s === s && (!f || f(p))) { const d = Math.hypot(p.u - u, p.v - v); if (d < bd) { bd = d; b = p; } } return [b, bd]; }
  /** The ball leaves a foot: towards (u, v) with this speed, y = how steep. */
  send(p, u, v, speed, y = 0) { const B = this.ball, d = Math.hypot(u - B.u, v - B.v) || 1; Object.assign(B, { o: null, last: p, du: (u - B.u) / d * speed, dv: (v - B.v) / d * speed, dy: y, dead: 0, shot: 0 }); p.cool = 0.55; }
  shoot(p, off = 0) { const d = this.dir(p.s), D = Math.hypot(d * LEN - p.u, p.v), miss = (0.5 + D * 0.085) / p.k; this.send(p, d * LEN, off + (this.r() + this.r() - 1) * miss * 1.5, 15 + this.r() * 4, 0.8 + this.r() * 3.2); this.ball.shot = 1; }
  pass(p, q) { const D = Math.hypot(q.u - p.u, q.v - p.v), T = D / 13; this.send(p, q.u + q.du * T * 0.8, q.v + q.dv * T * 0.8, clamp(5.5 + D * 0.62, 7, 18), D > 15 ? (p.gk ? 5.4 : 3) : 0); this.aim = q; if (q.me) this.call = 0; }
  // ── You ──
  get mine() { return this.ball.o?.me || false; }
  aimed() { const m = this.P[0], a = Math.atan2(-m.v, LEN - m.u), D = Math.hypot(LEN - m.u, m.v), o = turn(m.yaw - a); if (D < 19 && Math.abs(o) < 0.2 + 2.6 / D) return { shot: true, off: clamp(m.v + Math.tan(clamp(m.yaw, -1.2, 1.2)) * (LEN - m.u), -4, 4) }; let b = null, bv = 0.62; for (const p of this.P) if (p.s === 0 && !p.me) { const w = Math.abs(turn(Math.atan2(p.v - m.v, p.u - m.u) - m.yaw)) + Math.hypot(p.u - m.u, p.v - m.v) * 0.006; if (w < bv) { bv = w; b = p; } } return { to: b }; }
  label(names = []) { if (this.over || this.wait > 0 && !this.mine) return '…'; if (!this.mine) return this.call > 0 ? '…' : 'Call for the ball'; const a = this.aimed(); return a.shot ? 'Shoot' : a.to ? `Pass to ${names[a.to.i] || 'the next one'}` : 'Kick it ahead'; }
  press() {
    if (this.over) return; const m = this.P[0]; if (!this.mine) { if (this.call <= 0) this.call = 4; return; } const a = this.aimed(); this.touch++; if (a.shot) { this.shoot(m); const B = this.ball, D = Math.hypot(LEN - B.u, a.off * 0.8 - B.v) || 1, s = Math.hypot(B.du, B.dv), e = (this.r() - 0.5) * (0.16 + D * 0.012); B.du = (LEN - B.u) / D * s; B.dv = ((a.off * 0.8 - B.v) / D + e) * s; } else if (a.to) this.pass(m, a.to); else this.send(m, m.u + Math.cos(m.yaw) * 9, m.v + Math.sin(m.yaw) * 9, 9);
  }
  // ── The others ──
  think(p) {
    const d = this.dir(p.s), D = Math.hypot(d * LEN - p.u, p.v), [, near] = this.near(1 - p.s, p.u, p.v), r = this.r; p.think = 0.45 + r() * 0.6; if (p.gk) { p.think = 1.2; } else if (D < 13.5 && Math.abs(p.v) < 11 && r() < (D < 8 ? 0.85 : 0.42) * p.k) return this.shoot(p);
    if (near > 2.6 && r() > 0.3 && !p.gk && !(this.call > 0 && p.s === 0)) return; let b = null, bv = near < 1.8 || p.gk ? -9 : 1.2; for (const q of this.P) if (q.s === p.s && q !== p && !q.gk) { const L = Math.hypot(q.u - p.u, q.v - p.v); if (L < 3 || L > (p.gk ? 34 : 26)) continue; const [, free] = this.near(1 - p.s, q.u, q.v), v = (q.u - p.u) * d * (p.gk ? 0.2 : 0.13) + Math.min(4, free) * 0.75 - Math.abs(L - (p.gk ? 24 : 11)) * 0.12 + (q.me ? (this.call > 0 ? 5 : 0.7) : 0) + r() * 1.2; if (v > bv) { bv = v; b = q; } } if (b) this.pass(p, b);
  }
  want(p) {
    const B = this.ball, d = this.dir(p.s), O = B.o, T = clamp(Math.hypot(B.du, B.dv) * 0.05, 0, 0.6), bu = B.u + B.du * T, bv = B.v + B.dv * T; if (p.gk) { const own = -d * LEN, w = B.shot && B.du * d < 0 ? B.v + B.dv * clamp((own - B.u) / (B.du || 1), 0, 1.2) : B.v * 0.2; return O === p ? [p.u + d * 2, p.v, 2] : [own + d * clamp(1 + (Math.abs(bu - own) - 12) * 0.12, 0.7, 3.4), clamp(w, -GOAL + 0.2, GOAL - 0.2), B.shot ? 3.1 * p.k : 3]; }
    if (O === p) { const [q, near] = this.near(1 - p.s, p.u, p.v, k => (k.u - p.u) * d > -0.6), side = q && near < 4 ? Math.sign(p.v - q.v || 1) * 3.2 : 0; return [p.u + d * 6, clamp(p.v + side - p.v * 0.12, -WID + 1, WID - 1), TOP * 0.82 * (0.85 + 0.15 * p.k)]; }
    const free = !O && (!B.dead || B.for === p.s), first = this.near(p.s, bu, bv, k => !k.gk && !(k.me && !B.dead))[0]; if (free && (first === p || this.aim === p)) return [bu, bv, TOP]; if (O && O.s !== p.s && first === p) { const e = O.gk ? 5 : 0; return [O.u + O.du * 0.25 + this.dir(O.s) * (0.5 + e), O.v + O.dv * 0.25, TOP * (0.9 + 0.14 * p.k)]; }
    if (O?.me && p.s === 1 && this.near(1, O.u, O.v, k => !k.gk && k !== first)[0] === p) return [O.u + 2.2, O.v * 0.75, TOP * 0.95]; const ours = O ? O.s === p.s : B.for === p.s, push = ours ? 0.22 : -0.16, w = Math.sin(this.t * 0.9 + p.i * 2.1) * 1.4; return [clamp((p.home[0] + push) * LEN * d + bu * 0.42, -LEN + 2, LEN - 2) + w, clamp(p.home[1] * WID * d + bv * 0.24 + Math.cos(this.t * 0.7 + p.i) * 1.3, -WID + 1, WID - 1), TOP * 0.8];
  }
  step(dt, me) {
    const E = [], P = this.P, B = this.ball, m = P[0], r = this.r; if (this.over) return E; dt = Math.min(dt, 0.05); this.call -= dt; const du = (me.u - m.u) / Math.max(dt, 0.001), dv = (me.v - m.v) / Math.max(dt, 0.001); if (Math.hypot(du, dv) < 16) { m.du += (du - m.du) * 0.3; m.dv += (dv - m.dv) * 0.3; } m.u = me.u; m.v = me.v; m.yaw = me.yaw; m.sp = Math.hypot(m.du, m.dv); m.cool -= dt;
    for (const p of P) if (!p.me) { p.cool -= dt; const [u, v, top] = this.want(p), a = u - p.u, b = v - p.v, L = Math.hypot(a, b), s = Math.min(top, L * 2.4), k = 1 - Math.exp(-dt * 5); p.du += ((L > 0.05 ? a / L * s : 0) - p.du) * k; p.dv += ((L > 0.05 ? b / L * s : 0) - p.dv) * k; for (const q of P) if (q !== p) { const x = p.u - q.u, y = p.v - q.v, D = Math.hypot(x, y); if (D < 0.7 && D > 0.01) { p.u += x / D * (0.7 - D) * 0.3; p.v += y / D * (0.7 - D) * 0.3; } } p.u += p.du * dt; p.v += p.dv * dt; p.sp = Math.hypot(p.du, p.dv); }
    if (this.wait > 0) { this.wait -= dt; return E; } this.t += dt;
    if (this.t >= this.half * (this.part + 1) && !B.shot) { if (this.part) { this.over = true; E.push({ k: 'end' }); return E; } this.part = 1; this.wait = 6; this.line(1); E.push({ k: 'half' }); return E; }
    if (B.o) {
      const o = B.o, L = 0.62 + Math.min(0.5, o.sp * 0.08), a = o.me ? m.yaw : o.gk ? (o.s ? Math.PI : 0) : Math.atan2(o.dv, o.du || this.dir(o.s) * 0.01), k = 1 - Math.exp(-dt * 12); B.u += (o.u + Math.cos(a) * L - B.u) * k; B.v += (o.v + Math.sin(a) * L - B.v) * k; B.y = 0.11; B.du = o.du; B.dv = o.dv; if (!o.gk && (Math.abs(B.u) > LEN || Math.abs(B.v) > WID)) { B.o = null; B.last = o; o.cool = 0.6; return E; } if (o.me) { this.hot = o.sp > 6.7 ? this.hot + dt : 0; if (this.hot > 1.3) { this.hot = 0; this.send(o, o.u + Math.cos(a) * 9, o.v + Math.sin(a) * 9, 10.5); return E; } }
      for (const q of P) if (q.s !== o.s && q.cool <= 0 && !o.gk && Math.hypot(q.u - B.u, q.v - B.v) < (q.me ? 1.25 : o.me ? 1.25 : 0.95)) { const c = q.me ? 1 : (o.me ? 4.6 : 0.95) * q.k / o.k; if (r() < c * dt) { o.cool = 0.9; B.o = q; B.last = q; q.think = 0.35; E.push({ k: 'steal', i: q.i, from: o.i }); break; } } if (B.o === o && !o.me && (o.think -= dt) <= 0) this.think(o);
    } else {
      const pu = B.u; B.u += B.du * dt; B.v += B.dv * dt; B.y += B.dy * dt; if (B.y > 0.12) B.dy -= 9.8 * dt; else { B.y = 0.11; B.dy = B.dy < -1.5 ? -B.dy * 0.45 : 0; } const f = Math.exp(-dt * (B.y > 0.2 ? 0.12 : 0.62)); B.du *= f; B.dv *= f;
      for (const g of [P[1], P[6]]) { const own = -this.dir(g.s) * LEN; if (B.shot && B.last?.s !== g.s && (g.u - pu) * (g.u - B.u) <= 0 && Math.abs(g.u - own) < 5) { const D = Math.abs(B.v - g.v); if (D < 1.5 && B.y < 2.3 && r() < (0.9 - D * 0.33 + (B.last?.me ? 0.13 - Math.max(0, D - 0.9) * 0.1 : -0.1)) * clamp(g.k, 0.6, 1.12)) { B.shot = 0; B.o = g; B.last = g; g.think = 1.1; E.push({ k: 'save', s: g.s, i: g.i }); return E; } } }
      if (Math.abs(B.u) > LEN) { const s = B.u > 0 ? 0 : 1; if (Math.abs(B.v) < GOAL && B.y < BAR && !B.dead) { this.score[s]++; const i = B.last?.s === s ? B.last.i : -1; this.by.push([s, i, this.t]); E.push({ k: 'goal', s, i }); B.shot = 0; this.wait = 4.4; this.line(1 - s); return E; } const g = s ? P[1] : P[6]; E.push({ k: 'wide', s: B.last?.s ?? s, shot: B.shot }); Object.assign(B, { o: g, last: g, shot: 0, u: g.u, v: g.v }); g.think = 1.3; return E; }
      if (Math.abs(B.v) > WID) { const s = B.last ? 1 - B.last.s : 0; Object.assign(B, { v: Math.sign(B.v) * WID, y: 0.11, du: 0, dv: 0, dy: 0, dead: 1, for: s, shot: 0, last: null }); this.aim = null; E.push({ k: 'out', s }); }
      const V = Math.hypot(B.du, B.dv); let b = null, bd = 9; for (const p of P) { if (p.cool > 0 || B.y > 1.3 || B.dead && B.for !== p.s) continue; const D = Math.hypot(p.u - B.u, p.v - B.v), R = p.me ? 1.2 : 0.85; if (D < R && D / R < bd) { bd = D / R; b = p; } } if (b && (V < 11 || b === this.aim || r() < dt * 9)) { B.o = b; B.last = b; B.dead = 0; B.shot = 0; b.think = 0.35 + r() * 0.5; this.aim = null; this.hot = 0; if (b.me) this.touch++; }
    } return E;
  }
}
