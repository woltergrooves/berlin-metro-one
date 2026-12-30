// Berlin Life — OnTheWay (23 Dec 2026, roadmap 8d): who gets on while you ride. In the trains below ground and in everything that drives through the open city:
// people with a story, musicians, rumours, small jobs, and now and then the inspectors. You meet them nowhere else. What they say: src/data/rides.js.
// Who gets on follows from the trip and the stop, not from chance: two players in one train would meet the same person. Talking and choosing is Encounters.js.
// Walk3D.js says every frame where you are in the carriage:
//   R { id trip · s metres along the line · l the line (Timetable.js) · stop: standing at one? · x, z city · eye · host: group in which people stand
//       at { x, y, z } middle of the carriage, floor · f, r directions along and across · ox, oz where you stand in it · lo, hi how far people can walk · fix: no carriage to walk in }
import { clock } from '../state/Clock.js';
import { jam } from '../state/Rush.js';
import { Timetable as TT } from '../state/Timetable.js';
import { RIDES } from '../data/rides.js';
import { regie } from '../systems/Regie.js';

const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return ((h ^ h >>> 13) >>> 0) / 4294967296; };
const bare = s => (s || '').replace(/^(S\+U|U\+S|S|U) /, '').replace(/Str\./g, 'Straße').replace(/str\./g, 'straße').replace(/Pl\./g, 'Platz').replace(/pl\./g, 'platz').replace(/ \[.*\]| \(.*\)/g, '');
/** The stops this trip still has to come: ['Zoologischer Garten', …]. */
export function ahead(l, s, id) { const P = id && TT.trip(id).P, end = P ? l.stops[P.idx.at(-1)][0] : l.L; return l.stops.filter(q => q[0] > s + 5 && q[0] <= end + 1).map(q => bare(q[1])); }

export class OnTheWay {
  constructor(E) { this.E = E; this.trip = ''; this.seg = ''; this.o = null; this.checked = false; this.data = null; }
  /** Does this one ride here and now? */
  fits(q, k, next) {
    const E = this.E, h = clock.minute / 60, [a, b] = q.hours || [0, 24], seen = E.save.seen[q.id]; if (q.on && !q.on.includes(k) || q.days && !q.days.includes(clock.weekday) || !(h >= a && h < b || h + 24 >= a && h + 24 < b)) return false;
    if (seen && clock.dayNumber - seen[1] < (q.again ?? 2)) return false; return !q.when || !!q.when(E.save, E, { next, jam: jam(clock.minute, clock.weekday) });
  }
  update(dt, R) {
    const E = this.E, next = ahead(R.l, R.s, R.id); if (this.o && !E.live.has('s:ride')) { this.o = null; } if (R.id !== this.trip || R.host !== this.host) { this.over(); this.trip = R.id; this.host = R.host; this.seg = R.stop ? '' : `${next.length}`; this.checked = false; E.seatBubble(R.host); }
    E.eye = R.eye; if (!R.stop && this.seg !== `${next.length}`) { this.seg = `${next.length}`; if (this.o && !this.o.def.stays && !this.o.talking) this.o.leave = true; if (!this.o && next.length > 1) this.board(R, next); }   // the doors have just closed: who got on?
    const o = this.o; if (o) this.move(dt, R, o, next); E.calls(dt, R.eye); const T = E.talk; if (T && T.o === o) { if (E.bubble.on) { E.bubble.anchor = E.anchor(T.who, o); E.bubble.update(dt, R.eye); } T.mode?.tick?.(dt, R.x, R.z); }
  }
  board(R, next) {
    if (this.want) { const q = this.want; this.want = null; return this.spawn(R, q, { line: R.l.ref, kind: R.l.k, next }, next); }
    const E = this.E, key = `${R.id}|${this.seg}|${clock.dayNumber}`, k = R.l.k === 'r' ? 'l' : R.l.k; if (!this.checked && hash(key + 'k') < 0.1 && regie.may('danger') || E.forceCheck) { E.forceCheck = false; this.checked = true; regie.took('danger'); return this.spawn(R, E.queued('inspection'), { line: R.l.ref, kind: k }, next); }
    if (hash(key) > 0.4 || !regie.may('scene', { ride: true, filler: true, ready: E.ready })) return; const L = RIDES.filter(q => this.fits(q, k, next)); if (!L.length) return; let w = hash(key + 'w') * L.reduce((s, q) => s + (q.w || 1), 0); const def = L.find(q => (w -= q.w || 1) < 0) || L[0]; this.spawn(R, def, { line: R.l.ref, kind: k, next }, next);
  }
  spawn(R, q, data, next) {
    const def = q.reg ? { ...q, reg: q, cast: [{ k: q.k, seed: q.seed }] } : q, E = this.E, dir = R.ox > (R.lo + R.hi) / 2 ? -1 : 1, far = R.fix ? 1.15 : Math.max(R.lo, Math.min(R.hi, R.ox + dir * 8)), was = E.root; E.root = R.host; let o; try { o = E.add('s:ride', { id: 'inspection', ...def }, { x: R.at.x, z: R.at.z, yaw: 0 }, { fixed: true, data, aboard: true }); } finally { E.root = was; }
    o.dir = dir; o.pos = far; o.goal = R.fix ? far : Math.max(R.lo + 0.6, Math.min(R.hi - 0.6, R.ox + dir * 2.2)); for (const w of o.cast) w.aboard = true; this.o = o; o.direct = def === E.queued('inspection');
  }
  move(dt, R, o, next) {
    const E = this.E, goal = o.leave ? R.ox + o.dir * 11 : o.goal, d = goal - o.pos, step = Math.min(Math.abs(d), dt * 1.15), going = Math.abs(d) > 0.03; o.pos += Math.sign(d) * step; o.x = R.x; o.z = R.z; o.data.next = next;
    o.cast.forEach((w, i) => { const s = o.pos + (R.fix ? -i * 0.1 : i * 0.35 * o.dir), c = o.cast.length > 1 ? (i ? -0.55 : 0.35) : R.fix ? 0.35 : -Math.sign(R.oz || 1) * 0.25; w.pos.set(R.at.x + R.f[0] * s + R.r[0] * c, R.at.y, R.at.z + R.f[1] * s + R.r[1] * c); const px = R.at.x + R.f[0] * R.ox + R.r[0] * R.oz, pz = R.at.z + R.f[1] * R.ox + R.r[1] * R.oz; if (going) { w.v = 1.15; w.face = Math.atan2(R.f[0] * d, R.f[1] * d); } else w.face = Math.atan2(px - w.pos.x, pz - w.pos.z); if (!o.turned) { w.yaw = w.face; } w.talk = o.speaker === w; w.phone = !!w.p.phone && !o.talking && !going; w.update(dt, R.eye, 24); E.hold(w); o.away = Math.hypot(px - w.pos.x, pz - w.pos.z); }); o.turned = true;
    if (o.leave ? !going || R.fix : false) return this.drop(); if (going && !R.fix) return; o.here = true;
    if (o.direct) { o.direct = false; E.begin(o); } else if (!o.called && !o.used) { o.called = true; regie.took('scene', { ride: true, group: 'ride' }); const t = o.reg ? E.greet(o.reg) : o.def.call && [].concat(o.def.call)[Math.floor(hash(this.trip + this.seg) * [].concat(o.def.call).length)]; if (t) E.shout(o.cast[0], t); }
    if (o.def.music && !o.leave) { if (E.sound !== o) { E.sound = o; E.music.play(o.def.music); } E.music.place(o.away, 0); }
    if (E.talk?.o === o && o.away > 6.5) E.abort(); if (o.used && !o.talking) { if (o.stay) o.stay = o.done = o.used = false; else o.leave = true; } if (!o.talking && !o.leave && o.def.missed?.(o.data)) { o.leave = true; E.shout(o.cast[0], 'That was my stop! You were looking right at me!'); E.rep(-1); }
  }
  /** What the yellow button says: { text, fn, hold } or null. */
  at() {
    const E = this.E, o = this.o; if (E.talk) return E.at(0, 0); if (!o?.here || o.leave || o.done || o.away > 3.6) return null; const l = o.def.label, text = o.reg ? (E.person(o.reg.id).met ? `Talk to ${o.reg.name}` : o.reg.stranger) : typeof l === 'function' ? l(o.data, E) : l; return text ? { text, fn: () => E.begin(o) } : null;
  }
  drop() { if (this.o) regie.over(this.o.def === this.E.queued('inspection') ? 'danger' : 'scene'); this.o = null; this.E.drop('s:ride'); }
  over() { const E = this.E; this.trip = ''; if (this.o) { if (E.talk?.o === this.o) E.abort(); this.drop(); } E.shoutT = 0; E.shoutBoard.hide(); E.seatBubble(E.root); }
  /** For testing: this one gets on at the next stop. */
  force(id) { return !!(this.want = RIDES.find(r => r.id === id)); }
}
