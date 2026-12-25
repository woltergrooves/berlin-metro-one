// Berlin Life — museum/Folk: who is in the house: three guards, visitors who go from picture to picture, an art student, now and then a school class, two people at the desks.
// Who comes follows from the day and the hour, nothing from chance. They walk from room to room through the doors, round benches and columns, and wait when you stand in the way.
//   Folk(g)      g = Gallery.  start() new people for this hour · update(dt, eye) · near(x, z) somebody you would walk into · play() what is said
//   Hush(g)      the sounds: the room itself, steps of others, the beep of the alarm
import { Walker } from '../people/Crowd.js';
import { StillCrowd } from '../people/StillCrowd.js';
import { Ambience } from '../systems/Ambience.js';
import { Say } from '../districts/mitte/held.js';
import { clamp, noise } from './Shell.js';
import { inFront } from './Pictures.js';

const PI = Math.PI, hash = (a, b = 0, c = 0) => noise(a * 1.37 + c * 7.7 + 3, b * 2.11 + 5), pick = (L, r) => L[Math.min(L.length - 1, Math.floor(r * L.length))];
const SUIT = { top: '#1d2430', legs: '#1b2029' }, LOOKS = { 'Renate Kowalke': ['f_office', { ...SUIT, hair: '#9b938a' }], 'Cem Aydin': ['m_suit', { ...SUIT, hair: '#1c1815', skin: '#c69674' }], 'Herr Lindner': ['m_suit', { ...SUIT, hair: '#b9b4ab' }], 'Ingrid Paschke': ['f_office', { ...SUIT, hair: '#c9bfa8' }], 'Tomasz Zielinski': ['m_suit', { ...SUIT, hair: '#7a5a36' }], 'Emeka Okafor': ['m_suit', { ...SUIT, hair: '#15110f', skin: '#6b452f' }] };

export class Folk {
  constructor(g) { this.g = g; this.L = []; this.said = new Say(g.group); this.queue = []; this.rest = 6; this.gap = 0; this.turns = new Map(); this.many = null; this.class = null; }
  add(o) { const w = new Walker(this.g.group, { x: o.x, z: o.z, yaw: o.yaw || 0, seed: o.seed, kind: o.kind || null, speed: o.pace || 0.85 }); for (const k of ['sit', 'seat', 'talk', 'pose']) if (o[k] !== undefined) w[k] = o[k]; const p = { t: 0, ...o, w, path: [], wait: 0, n: 0, gone: 9, foot: 0 }; this.L.push(p); this.g.people.push(w); return p; }
  clear() { for (const p of this.L) { if (p.w.fig) p.w.fig.root.scale.setScalar(1); p.w.drop(); } this.L.length = 0; this.g.people.length = 0; this.many?.clear(); this.class = null; this.said.o.visible = false; this.queue.length = 0; if (this.easel) this.easel.visible = false; for (const b of this.g.benches) b.taken = 0; this.g.loose = []; }
  /** Everybody who is here at this hour. */
  start() {
    this.clear(); const { g } = this, { plan, voices } = g, c = g.ctx.clock, day = c.cityDay || c.dayNumber || 1, wd = c.weekday ?? 1, h = (c.minute ?? 780) / 60, hours = g.hours() || [10, 18], late = hours[1] - h, V = voices.VISITORS || [], G = voices.GUARDS || [], seed = day * 31 + Math.floor(h);
    (plan.posts || g.halls.slice(1, 4).map(q => [q.id, q.x1 - 1.2, q.z1 - 1.2, PI / 2])).slice(0, 3).forEach(([id, x, z, yaw], i) => { const hall = g.by.get(id), who = G[i] || { name: 'The guard', line: [] }, [kind, wear] = LOOKS[who.name] || ['m_suit', SUIT]; this.add({ role: 'guard', x, z, yaw: yaw + PI, hall, kind, wear, seed: 9100 + i, who, spots: [[x, z, yaw + PI], this.beat(hall, x, z)], t: 20 + 14 * hash(seed, i), pace: 0.6, i }); });
    for (const [k, kind, s] of [['desk', 'f_office', 9201], ['cloak', 'm_shirt', 9203]]) if (plan[k]) { const [id, x, z, yaw] = plan[k], hall = g.by.get(id); this.add({ role: k, x, z, yaw: yaw + PI, hall, kind, wear: { top: k === 'desk' ? '#2c3542' : '#59636b', legs: '#23272d' }, seed: s, still: true, who: { name: k === 'desk' ? 'At the ticket desk' : 'At the cloakroom' } }); }
    const free = g.works.filter(o => this.spot(o, 0)); if (!free.length) return; let n = late < 0.6 ? 1 : late < 1.3 ? 3 : late < 2.2 ? 4 : h < hours[0] + 1 ? 4 : 7; if (wd > 4 && n < 7) n++; const turn = Math.floor(hash(day, Math.floor(h)) * 4), kinds = ['one', 'sit', 'child'], used = new Set(), of = k => V.filter(v => v.k === k), took = {}, take = k => { const L = of(k); took[k] = (took[k] ?? day + turn) + 1; return L[took[k] % (L.length || 1)]; };
    const home = v => { const t = v?.line?.join(' ') || '', q = (g.extra.about || []).find(([re]) => re.test(t)); return q && free.find(o => o.w.id === q[1]) || null; };   // some lines belong to one picture
    const work = i => { for (let k = 0; k < free.length; k++) { const o = free[(Math.floor(hash(seed, i, 5) * free.length) + k * 5) % free.length]; if (!used.has(o)) { used.add(o); return o; } } return free[0]; };
    let id = 0; for (const k of ['two', 'student', ...kinds.map((_, i) => kinds[(i + turn) % 3]), 'two', 'one']) {
      if (n <= 0) break; const s = 5200 + day * 17 + id++ * 97;
      if (k === 'student') { const line = take(k), o = home(line) || [...free].sort((a, b) => hash(day, a.i) - hash(day, b.i)).find(q => q.H < 1.7 && !used.has(q)); if (!o || late < 1) continue; const e = o.edge, [x, z] = inFront(o, clamp(1.5 + o.R * 0.5, 1.6, 2.3)), X = x + e.r[0] * 0.6, Z = z + e.r[1] * 0.6, face = [-e.n[0] * 0.8 - e.r[0] * 0.6, -e.n[1] * 0.8 - e.r[1] * 0.6]; used.add(o); this.add({ role: 'student', x: X, z: Z, yaw: Math.atan2(face[0], face[1]), hall: o.hall, kind: hash(day, 3) < 0.5 ? 'f_sweater' : 'm_hoodie', seed: s, still: true, line, o }); this.stand(o, X + face[0] * 0.58, Z + face[1] * 0.58, Math.atan2(-face[0], -face[1])); n--; continue; }
      if (k === 'sit') { const L = g.benches; if (!L.length) continue; const b = L[Math.floor(hash(day, 8, turn) * L.length)], q = this.seat(b, 0.45); this.add({ role: 'sit', x: q[0], z: q[1], yaw: q[2], hall: b.hall, sit: true, seat: 0.46, seed: s, still: true, line: take(k), bench: b, kind: day % 2 ? 'm_old' : 'f_old' }); b.taken = 1; n--; continue; }
      const line = take(k), own = home(line), o = own && !used.has(own) ? own : work(id), a = this.spot(o, k === 'one' ? 0 : -0.36); used.add(o); if (!a) continue; const p = this.add({ role: k, x: a[0], z: a[1], yaw: a[2], hall: o.hall, seed: s, line, home: own, o, t: 8 + 26 * hash(s, 1) + (own ? 25 : 0), pace: 0.72 + 0.25 * hash(s, 2) }); n--;
      if (k !== 'one' && n > 0) { const b = this.spot(o, 0.36) || a; p.mate = this.add({ role: k, x: b[0], z: b[1], yaw: b[2], hall: o.hall, seed: s + 41, o, lead: p, pace: p.pace * 1.06, small: k === 'child' ? 0.74 : 0, kind: k === 'child' ? 'f_stripe' : null }); n--; }
    }
    if (wd > 0 && wd < 5 && h < 12.4 && h >= hours[0] && hash(day, 77) < 0.55) { const v = of('class'), line = v[day % (v.length || 1)], own = home(line); this.school(own && !used.has(own) ? [own] : free.filter(o => !used.has(o)), line, day); }
  }
  /** A second place for a guard: some metres on in the same room. */
  beat(hall, x, z) { let best = [x, z, 0], bd = 0; for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2, X = x + Math.sin(a) * 4.5, Z = z + Math.cos(a) * 4.5, d = hall.deep(X, Z); if (d > 0.9 && d < 3 && !this.g.blocked(X, Z, 0.5) && this.g.clear(x, z, X, Z, 0.4) && !this.g.gate(hall, X, Z, 1.3)) { const s = Math.min(d, 1.6) + hash(i, hall.i) * 0.5; if (s > bd) { bd = s; best = [X, Z, Math.atan2(hall.r.x - X, hall.r.z - Z)]; } } } return best; }
  /** Where one stands to look at a work: [x, z, yaw], aside in metres. */
  spot(o, aside = 0) { for (const f of [1, 0.8, 1.25]) { const D = clamp(1.25 + o.R * 0.9, 1.4, 3.3) * f, [x, z] = inFront(o, D), X = x + o.edge.r[0] * aside, Z = z + o.edge.r[1] * aside; if (o.hall.deep(X, Z) > 0.55 && !this.g.blocked(X, Z, 0.42)) return [X, Z, Math.atan2(o.x - X, o.z - Z)]; } return null; }
  /** A place on a bench, side metres from its middle: [x, z, yaw]. */
  seat(b, side) { const c = Math.cos(b.yaw), s = Math.sin(b.yaw); return [b.x + c * side + Math.sin(b.face) * 0.06, b.z - s * side + Math.cos(b.face) * 0.06, b.face]; }
  /** Drawing board on a light easel. */
  stand(o, x, z, yaw) { const e = (this.easel ||= this.g.makeEasel()); e.position.set(x, 0, z); e.rotation.y = yaw; e.updateMatrix(); e.userData.hall = o.hall; this.g.loose = [[x - 0.3, x + 0.3, z - 0.3, z + 0.3]]; }
  school(works, line, day) {
    const o = works.filter(q => q.W > 0.6).sort((a, b) => hash(day, a.i, 2) - hash(day, b.i, 2)).find(q => { const [x, z] = inFront(q, 3); return q.hall.deep(x, z) > 1 && !this.g.blocked(x, z, 0.9); }); if (!o || !line) return; const e = o.edge, L = [], S = [1, 2, 5, 1, 2, 5, 8, 9], R = [], at = (a, d) => { const [x, z] = inFront(o, d); return [x + e.r[0] * a, z + e.r[1] * a]; };
    for (let i = 0; i < 7; i++) { const row = i < 4 ? 0 : 1, a = (row ? i - 5 : i - 1.5) * 0.72 + (hash(i, day) - 0.5) * 0.2, [x, z] = at(a, 2.1 + row * 0.75 - Math.abs(a) * 0.12 + hash(i, 4) * 0.15); if (o.hall.deep(x, z) < 0.5 || this.g.blocked(x, z, 0.3)) continue; L.push([x, 0, z, Math.atan2(o.x - x, o.z - z), i % 4 === 3 ? 'talk' : 'stand', S[i % 8], 0.86]); R.push([x, z]); }
    const [tx, tz] = at(o.wide / 2 + 0.55, 0.95); if (o.hall.deep(tx, tz) > 0.4) { L.push([tx, 0, tz, Math.atan2(e.n[0] - e.r[0] * 0.5, e.n[1] - e.r[1] * 0.5), 'talk', 6, 1]); R.push([tx, tz]); } if (!R.length) return;
    this.many ||= new StillCrowd(this.g.group, { max: 16, kinds: ['m_parka', 'f_sweater', 'm_hoodie', 'f_long', 'm_shirt', 'f_stripe', 'f_office'], shadow: false }); this.many.set(L); this.class = { hall: o.hall, R, line, x: tx, z: tz, o };
  }
  // ── Ways ──
  /** Points to walk along inside one room, round what stands there. */
  round(hall, a, b) {
    const g = this.g; if (g.clear(a[0], a[1], b[0], b[1], 0.32)) return [b]; const C = [], d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), ok = (p, q) => g.clear(p[0], p[1], q[0], q[1], 0.28); for (const q of hall.blocks) for (const x of [q[0] - 0.5, q[1] + 0.5]) for (const z of [q[2] - 0.5, q[3] + 0.5]) if (hall.deep(x, z) > 0.35 && !g.blocked(x, z, 0.3)) C.push([x, z]);
    let best = null, bl = 1e9; const A = C.filter(p => ok(a, p)), Z = C.filter(p => ok(p, b)); for (const p of A) if (Z.includes(p)) { const l = d(a, p) + d(p, b); if (l < bl) { bl = l; best = [p, b]; } } if (!best) for (const p of A) for (const q of Z) { const l = d(a, p) + d(p, q) + d(q, b); if (l < bl && ok(p, q)) { bl = l; best = [p, q, b]; } } return best || [b];
  }
  way(from, a, to, b) {
    if (from === to) return this.round(from, a, b); const prev = new Map([[from, null]]), Q = [from]; while (Q.length) { const h = Q.shift(); if (h === to) break; for (const d of h.doors) if (d.to && !prev.has(d.to)) { prev.set(d.to, [h, d]); Q.push(d.to); } } if (!prev.has(to)) return [b]; const steps = []; for (let h = to; prev.get(h); h = prev.get(h)[0]) steps.unshift(prev.get(h)); let p = a; const out = [];
    for (const [h, d] of steps) { const e = d.edge, m = d.w > 1.7 ? 0.35 : 0.2, X = d.x + e.r[0] * m, Z = d.z + e.r[1] * m, i = [X + e.n[0] * 0.75, Z + e.n[1] * 0.75], o = [X - e.n[0] * 0.75, Z - e.n[1] * 0.75]; out.push(...this.round(h, p, i), o); p = o; } out.push(...this.round(to, p, b)); return out;   // everybody keeps to the right in a doorway
  }
  go(p, x, z, yaw, hall) { p.path = this.way(p.hall, [p.w.pos.x, p.w.pos.z], hall, [x, z]); p.end = yaw; p.goal = hall; p.w.sit = false; }
  /** The next work, in this room or in the next one; never where somebody stands already. */
  next(p) { const g = this.g, busy = new Set(this.L.map(q => q.o)), n = ++p.n, here = p.hall, ok = o => o !== p.o && !busy.has(o) && o !== g.look.o, L = [...here.works, ...(n % 3 === 0 || here.works.length < 2 ? here.doors.flatMap(d => d.to?.works || []) : [])].filter(ok), o = p.home && !p.told && n % 2 === 0 && ok(p.home) ? p.home : pick(L.length ? L : g.works.filter(ok), hash(p.seed, n)), a = o && this.spot(o, p.mate ? -0.36 : 0); if (!a) { p.t = 5; return; } p.o = o; this.go(p, ...a, o.hall); if (p.mate) { p.mate.o = o; this.go(p.mate, ...(this.spot(o, 0.36) || a), o.hall); p.mate.late = 0.9; } }
  update(dt, eye) {
    const g = this.g, seen = g.seen, me = g.me(); for (const p of this.L) {
      const w = p.w, near = Math.hypot(w.pos.x - eye.x, w.pos.z - eye.z); if (p.late > 0) p.late -= dt; else if (p.path.length) {
        if (!w.target) { w.to(...p.path[0]); } const dx = w.target[0] - w.pos.x, dz = w.target[1] - w.pos.z, l = Math.hypot(dx, dz) || 1, ahead = ((eye.x - w.pos.x) * dx + (eye.z - w.pos.z) * dz) / l; if (near < 0.95 && ahead > 0.1 && p.wait >= 0) { p.wait += dt; w.target = null; w.v *= 0.8; if (p.wait > 1.8) { p.wait = -1.6; for (const s of [1, -1]) { const X = w.pos.x + dz / l * s * 0.95 + dx / l * 0.5, Z = w.pos.z - dx / l * s * 0.95 + dz / l * 0.5; if (g.clear(w.pos.x, w.pos.z, X, Z, 0.3) && g.hallAt(X, Z)) { p.path.unshift([X, Z]); break; } } } } else if (p.wait) p.wait = p.wait > 0 ? Math.max(0, p.wait - dt) : Math.min(0, p.wait + dt);
      } else if (!p.still) { p.t -= dt; if (p.role === 'guard') this.guard(p); else if (!p.lead && p.t < 0) { this.next(p); p.t = 14 + 26 * hash(p.seed, p.n, 3); } else if (p.o && g.look.o === p.o && near < 1.6 && !p.lead) p.t = Math.min(p.t, 0.5); }
      const vis = seen.has(p.hall) || !!p.goal && seen.has(p.goal), had = w.target, f0 = w.fig; p.gone = vis ? 0 : p.gone + dt; const off = p.gone > 1.5; if (f0 && off) f0.root.scale.setScalar(1); const done = w.update(dt, eye, off ? 0 : 90); if (w.fig) { if (w.fig !== f0) { if (p.wear) w.fig.wear(p.wear); if (p.small) w.fig.root.scale.setScalar(p.small); } w.fig.root.visible = vis && (g.inView(p.hall, w.pos.x, w.pos.z, 0.6, eye.x, eye.z) || !!p.goal && g.inView(p.goal, w.pos.x, w.pos.z, 0.6, eye.x, eye.z)); }
      if (done && had) { p.hall = g.hallAt(w.pos.x, w.pos.z) || p.hall; p.path.shift(); if (!p.path.length) { w.face = p.end; if (p.goal) p.hall = p.goal; p.goal = null; } }
      if (w.v > 0.2 && (p.foot += w.v * dt) > 0.68) { p.foot = 0; if (near < 16) g.hush.step(w.pos.x, w.pos.z, me); }
    }
    if (this.many) { this.many.update(dt); const c = this.class, on = !!c && seen.has(c.hall) && g.inView(c.hall, c.R[1]?.[0] ?? c.x, c.R[1]?.[1] ?? c.z, 1.6, eye.x, eye.z); for (const m of this.many.pools.values()) m.visible = on && m.count > 0; } if (this.easel) this.easel.visible = g.loose.length > 0 && seen.has(this.easel.userData.hall); this.talk(dt, eye);
  }
  guard(p) { if (p.t > 0) return; p.n++; const s = p.spots[p.n % 2]; p.t = 26 + 24 * hash(p.i, p.n); this.go(p, s[0], s[1], s[2], p.hall); }
  /** Somebody stands in your way here (whoever you already touch lets you go). */
  near(x0, z0, x, z, r = 0.44) { const hit = (a, b) => { const d = Math.hypot(a - x, b - z); return d < r && d < Math.hypot(a - x0, b - z0); }; for (const p of this.L) if (hit(p.w.pos.x, p.w.pos.z)) return true; return !!this.class && this.class.R.some(q => hit(q[0], q[1])); }
  // ── What is said ──
  say(name, text, at, sec = 0) { this.said.say(name, text, sec); this.at = at; this.gap = 0.35; }
  turnOf(key, L = []) { const n = this.turns.get(key) || 0; this.turns.set(key, n + 1); return L.length ? L[n % L.length] : ''; }
  /** Several lines one after the other: [[name, text, at], …] */
  play(list) { this.queue = list.slice(1); if (list[0]) this.say(...list[0]); }
  get busy() { return this.said.o.visible || this.queue.length > 0; }
  overheard(p) {
    const T = p.line?.line || [], c = p === this.class, m = p.mate, kid = p.role === 'child', shift = c && /^Frau /.test(T[0]) ? 1 : 0, names = c ? ['The teacher', 'A pupil'] : kid ? ['A child', 'The grown-up'] : p.role === 'student' ? ['The art student'] : p.role === 'sit' ? ['Somebody on the bench'] : m ? ['A visitor', 'The other visitor'] : ['A visitor'];
    this.play(T.map((t, i) => { const k = (i + shift) % names.length, q = m ? (k === (kid ? 1 : 0) ? p : m) : p; return [names[k], t, c ? { x: k ? p.R[0][0] : p.x, z: k ? p.R[0][1] : p.z } : q.w.pos]; }));
  }
  talk(dt, eye) {
    const g = this.g; this.rest -= dt; if (this.said.o.visible) { const a = this.at || eye; this.said.update(dt, { x: a.x, y: 1.72, z: a.z }, eye, g.ctx.game.camera); } else if (this.queue.length && (this.gap -= dt) < 0) this.say(...this.queue.shift());
    if (this.busy || this.rest > 0 || g.look.on || g.look.back) return; for (const p of [...this.L, this.class]) { if (!p?.line || p.told || p.path?.length || p.home && p.o !== p.home) continue; const q = p.w ? p.w.pos : p; if (p.hall === g.hall && Math.hypot(q.x - eye.x, q.z - eye.z) < (p === this.class ? 4.5 : 3)) { p.told = true; this.rest = 16; this.overheard(p); if (p.w) p.t = Math.max(p.t, 14); return; } }
  }
  /** The nearest guard, for a warning. */
  guardFor(x, z) { let b = null, bd = 1e9; for (const p of this.L) if (p.role === 'guard') { const d = Math.hypot(p.w.pos.x - x, p.w.pos.z - z) + (p.hall === this.g.hall ? 0 : 20); if (d < bd) { bd = d; b = p; } } return b; }
  dispose() { this.clear(); this.many?.dispose(); this.said.drop(); }
}

// ── Sounds ──
export class Hush {
  constructor(g) { this.g = g; this.steps = null; this.room = null; this.n = 0; }
  async start() {
    const a = Ambience.ctx; if (!a || !Ambience.master || this.on) return; this.on = true; try { const n = a.sampleRate * 3, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); let y = 0, s = 11; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; y = (y + 0.02 * (s / 1073741823 - 1)) / 1.02; d[i] = y * 3 * Math.min(1, i / 4000, (n - i) / 4000); } const q = a.createBufferSource(), f = a.createBiquadFilter(), v = a.createGain(); q.buffer = b; q.loop = true; f.type = 'lowpass'; f.frequency.value = 260; v.gain.value = 0; v.gain.setTargetAtTime(0.05, a.currentTime, 1.5); q.connect(f).connect(v).connect(Ambience.master); q.start(); this.room = { q, v };
      if (!this.steps) { const r = await fetch(new URL('/assets/sound/steps.mp3', location.href)); if (r.ok) this.steps = await a.decodeAudioData(await r.arrayBuffer()); } } catch (e) { console.info('[Museum] sound', String(e.message || e)); }
  }
  step(x, z, me) { const a = Ambience.ctx; if (!a || !this.steps || !this.on) return; const d = Math.hypot(x - me.x, z - me.z), s = a.createBufferSource(), v = a.createGain(), f = a.createBiquadFilter(), n = this.n++; s.buffer = this.steps; s.playbackRate.value = 0.86 + (n * 7 % 5) * 0.03; f.type = 'lowpass'; f.frequency.value = 2200 / (1 + d * 0.18); v.gain.value = 0.10 / (1 + d * d * 0.07); let o = v; if (a.createStereoPanner) { const p = a.createStereoPanner(), an = Math.atan2(-(x - me.x), -(z - me.z)) - me.yaw; p.pan.value = clamp(-Math.sin(an) * 0.8, -1, 1); v.connect(p); o = p; } s.connect(f).connect(v); o.connect(Ambience.master); s.start(0, (n % 6) * 0.5, 0.46); }
  beep() { const a = Ambience.ctx; if (!a || !Ambience.master) return; for (let i = 0; i < 2; i++) { const o = a.createOscillator(), v = a.createGain(), t = a.currentTime + i * 0.19; o.type = 'sine'; o.frequency.value = 1180; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(0.045, t + 0.012); v.gain.setValueAtTime(0.045, t + 0.09); v.gain.exponentialRampToValueAtTime(0.0001, t + 0.14); o.connect(v).connect(Ambience.master); o.start(t); o.stop(t + 0.16); } }
  stop() { if (this.room) { try { this.room.v.gain.setTargetAtTime(0, Ambience.ctx.currentTime, 0.1); this.room.q.stop(Ambience.ctx.currentTime + 0.5); } catch { /* already silent */ } } this.room = null; this.on = false; }
}
