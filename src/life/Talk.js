// Berlin Life — life/Talk (24 Dec 2026): the same talking as in the street (Encounters.js, Bubble.js), for places where the street is not: rooms, a taxi, a phone box.
//   Talker     one conversation at a time. play(async c => { await c.ask('Text', ['Yes', 'No'], somebody) }) · walking away ends it (the promise never comes back)
//   TalkRoom   a district Room (districts/Room.js) with people who talk: this.say(walker, name, fn) puts a talk on somebody, this.play(fn) starts one by itself
//   Stand      somebody who stands in the street for as long as `want()` says so (a person of Encounters with a place of their own)
import * as THREE from 'three';
import { Room } from '../districts/Room.js';
import { Bubble } from '../street/Bubble.js';
import { clock } from '../state/Clock.js';

const GONE = Symbol('gone'), G = () => globalThis.__berlinMetroGame, S = () => globalThis.BerlinStreet;
export const euro = c => `€${(c / 100).toFixed(2).replace('.00', '')}`;
/** What every talk can do with your life: money, things, name, telephone. */
export const hands = (where, src) => ({
  pay: (cents, what, o) => S()?.charge(cents, what, { where, src, ...o }) ?? false, earn: (cents, what, o) => { S()?.earn(cents, what, { where, src, ...o }); note(`${what} · +${euro(cents)}`); }, money: () => S()?.balance() || 0,
  has: id => (S()?.has(id) || 0) > 0, take: id => S()?.take(id) || false, give: (id, n = 1) => { const s = G()?.metroEconomy; if (!s) return; s.surfaceItems ??= {}; s.surfaceItems[id] = (s.surfaceItems[id] || 0) + n; S()?.earn(0); },
  rep: (n, why) => globalThis.BerlinStreetLife?.rep(n, why), bond: (id, n) => bond(id, n), time: min => clock.pass(min), note: t => note(t), get day() { return clock.livedDay; }, get hour() { return clock.minute / 60; },
});
export const note = t => G()?.ui?.notify?.(t);
/** What one person thinks of you, −6 … 12 (the same number as in Encounters). */
export function bond(id, n = 0) { const E = globalThis.BerlinStreetLife; if (!E) return 0; const p = E.person(id); if (n) { p.bond = Math.max(-6, Math.min(12, p.bond + n)); E.store(); } return p.bond; }

export class Talker {
  /** o: { parent, reach (metres), where, src } */
  constructor(o) { Object.assign(this, { reach: 5, where: '', src: 'life' }, o); this.bubble = new Bubble({ parent: o.parent, player: G().player, camera: G().camera }); this.T = null; this.tap = e => { const d = this.down; if (e.type === 'pointerdown') { this.down = [e.clientX, e.clientY, performance.now()]; return; } if (!d || !this.bubble.on || e.target?.closest?.('button') || performance.now() - d[2] > 350 || Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 12) return; const i = this.bubble.hit(e.clientX, e.clientY); if (i >= 0) this.choose(i); }; for (const t of ['pointerdown', 'pointerup']) addEventListener(t, this.tap, true); }
  get on() { return !!this.T; }
  /** fn(c) · who: the walker it begins with, else a point { x, y, z } */
  play(fn, who = null, end = null) {
    if (this.T) return false; const T = (this.T = { who, answer: null, no: null, wait: 0 }), need = () => { if (this.T !== T) throw GONE; return T; };
    const c = { ...hands(this.where, this.src),
      ask: (text, answers = ['Go on'], w = who, name) => new Promise((ok, no) => { need(); T.no = no; T.who = w; T.answer = i => { T.answer = null; ok(i); }; for (const p of this.people || []) p.talk = p === w; this.bubble.open(text, name ?? w?.name ?? '', answers, this.mouth(w)); }),
      think: (text, answers = ['Go on']) => new Promise((ok, no) => { need(); T.no = no; T.who = null; T.answer = i => { T.answer = null; ok(i); }; this.bubble.open(text, '', answers, this.mouth(null)); }),
      wait: s => new Promise((ok, no) => { need(); T.no = no; T.wait = s; T.over = ok; }), stop: () => { throw GONE; } };
    this.at0 = null; Promise.resolve().then(() => fn(c)).catch(e => { if (e !== GONE) console.error('[Talk]', this.where, e); }).finally(() => { if (this.T === T) { this.T = null; this.bubble.close(); } for (const p of this.people || []) p.talk = false; end?.(); }); return true;
  }
  mouth(w) { if (w?.pos) return { x: w.pos.x, y: w.pos.y + (w.sit ? 1.25 : 1.72), z: w.pos.z }; if (w && Number.isFinite(w.x)) return w; const e = this.eye || { x: 0, y: 1.6, z: 0 }, y = G().player.yaw; return { x: e.x - Math.sin(y) * 2, y: e.y - 0.2, z: e.z - Math.cos(y) * 2 }; }
  choose(i) { const f = this.T?.answer; if (!f) return; this.bubble.close(); f(i); }
  /** eye in the coordinates of the parent. */
  update(dt, eye) { this.eye = eye; const T = this.T; if (!T) return; const w = T.who; if (w && this.reach && Math.hypot((w.pos?.x ?? w.x) - eye.x, (w.pos?.z ?? w.z) - eye.z) > this.reach) return this.abort(); if (T.wait > 0 && (T.wait -= dt) <= 0) { const f = T.over; T.over = null; f(); } if (this.bubble.on) { if (w) this.bubble.anchor = this.mouth(w); this.bubble.update(dt, eye); } }
  /** The yellow button while somebody talks. */
  at() { return this.T ? { text: this.bubble.on ? this.bubble.answers[this.bubble.sel] : '', fn: () => this.choose(this.bubble.sel), hold: true } : null; }
  abort() { const T = this.T; if (!T) return; this.T = null; this.bubble.close(); for (const p of this.people || []) p.talk = false; T.no?.(GONE); }
  drop() { this.abort(); for (const t of ['pointerdown', 'pointerup']) removeEventListener(t, this.tap, true); this.bubble.dispose(); }
}

export class TalkRoom extends Room {
  constructor(o) { super(o); this.talker = new Talker({ parent: this.group, where: o.where || o.name, src: o.src || 'life', reach: o.reach || 5 }); this.talker.people = this.people; this.shut = false; }
  /** Somebody who can be spoken to. label: text or () => text; '' = not now */
  say(w, label, fn) { w.name ??= ''; return this.spot(w.pos.x, 1.3, w.pos.z, label, () => this.play(fn, w), 2.6); }
  play(fn, who = null, end = null) { return this.talker.play(fn, who, end); }
  focus(x, z, yaw) { const a = this.talker.at(); if (a) return { label: () => a.text, fn: a.fn }; return super.focus(x, z, yaw); }
  leaving(x, z) { return !this.shut && super.leaving(x, z); }
  resolve(...a) { const q = super.resolve(...a); if (this.shut && q[1] > this.D / 2 - 0.35) q[1] = this.D / 2 - 0.35; return q; }
  update(dt, eye, daylight) { this.eye = eye; super.update(dt, eye, daylight); this.talker.update(dt, eye); for (const w of this.people) if (w.watch !== false && !w.target && !w.sit) { const d = Math.hypot(eye.x - w.pos.x, eye.z - w.pos.z); w.face = d < 3.4 || w.talk ? Math.atan2(eye.x - w.pos.x, eye.z - w.pos.z) : w.home ?? w.face; } }
  person(o) { const w = super.person(o); w.home = o.yaw || 0; w.name = o.name; w.watch = o.watch; return w; }
  dispose() { this.talker.drop(); super.dispose(); }
}

export class Stand {
  /** life2: () => Encounters · def: { id, name, stranger?, k, seed, label, talk(c, me), call, hello, props, pose, reg (remembers you) } · place() → [x, z, yaw] or null while the street is loading · want() */
  constructor(life2, def, place, want, range = 105) { Object.assign(this, { life2, def, place, want, range }); this.key = 'x:' + def.id; this.t = 0; }
  get o() { return this.life2()?.live.get(this.key) || null; }
  update(dt, x, z) {
    if ((this.t -= dt) > 0) return; this.t = 0.6; const E = this.life2(); if (!E) return; const o = E.live.get(this.key), want = this.want(); if (o) { if (!want && !o.talking) { if (Math.hypot(o.x - x, o.z - z) > 18 || this.def.vanish) E.drop(this.key); else { o.done = true; } } else if (want && o.done && !o.talking && (this.again = (this.again || 0) + 0.6) > 1.6) { o.done = o.used = false; this.again = 0; } return; }
    if (!want) return; const p = this.place(); if (!p || Math.hypot(p[0] - x, p[1] - z) > this.range || !E.city.stream.loaded(p[0], p[1], 12)) return; const d = this.def, S = E.city.stream, q = p[3] || S.free(p[0], p[1], 0.6) && S.nav(p[0], p[1]) !== 1 ? p : S.freeNear(p[0], p[1]);
    E.add(this.key, { ...d, reg: d.reg ? { id: d.id, name: d.name, stranger: d.stranger || d.name, call: d.call, hello: d.hello } : null, label: d.label || (() => (E.person(d.id).met ? `Talk to ${d.name}` : d.stranger || `Talk to ${d.name}`)), cast: d.cast || [{ k: d.k, seed: d.seed, name: d.reg ? undefined : d.name, ...d.pose }], props: d.props }, { x: q[0], z: q[1], yaw: p[2] ?? Math.atan2(x - q[0], z - q[1]) }, { fixed: true, own: true });
  }
  drop() { this.life2()?.drop(this.key); }
}
export { THREE, TalkRoom as default };
