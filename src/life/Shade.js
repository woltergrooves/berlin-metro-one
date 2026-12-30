// Berlin Life — life/Shade: going quietly behind somebody you know (roadmap 24, “Schaduwen”). You see somebody go the wrong way, and you may follow. Whoever is noticed gets an answer and no punishment; whoever loses them has lost them, and there is another evening.
//   stand → walk (along the real streets, looking round now and then) → do (what they do when they think that nobody is there) → … → end: they have known it for a while, and you talk
// Who, where and what: data/core.js, SHADOWS · section `tales`.sh { id: 0 = not yet, −day = tried on that day, 1 = done }
import { Talker, note } from './Talk.js';
import { tell } from './script.js';
import { inTime } from './Paper.js';
import { T, has, tools } from './Tales.js';
import { Walker } from '../people/Crowd.js';
import { route } from '../city/CityRoute.js';
import { SHADOWS } from '../data/core.js';
import { chance } from '../state/Chance.js';
import { clock } from '../state/Clock.js';

const LOST = 62, CLOSE = 3.6, SEEN = 8;
export class Shade {
  constructor(o) { this.o = o; this.t = 0; this.c = null; }
  fresh() { this.drop(); }
  /** Somebody who could be followed now. */
  want(x, z) { return SHADOWS.find(s => { const v = T.sh[s.id]; if (v === 1 || v === -clock.livedDay || !inTime(s.when) || s.need && !has(s.need)) return false; if (s.id !== 'annika' && !this.o.life2()?.person(s.id).met) return false; return Math.hypot(s.at[0] - x, s.at[1] - z) < 75; }) || null; }
  start(s) { const E = this.o.life2(), S = this.o.city.stream; if (!E || !S.loaded(...s.at, 20) || E.live.get('p:' + s.id)?.talking) return; (E.out ||= new Set()).add(s.id); const p = S.freeNear(...s.at), w = new Walker(this.o.city.root, { x: p[0], y: 0.1, z: p[1], kind: s.k, seed: s.seed, speed: 1.2 }); w.name = s.n; w.phone = true; this.c = { s, w, m: 'stand', i: 0, P: null, k: 0, look: 9, wait: 0 }; }
  drop() { const c = this.c; if (!c) return; this.c = null; this.talker?.abort(); c.w.drop(); this.o.life2()?.out?.delete(c.s.id); }
  over(done) { const c = this.c; if (!c) return; T.sh[c.s.id] = done ? 1 : -clock.livedDay; T.store(); c.m = 'gone'; c.wait = 14; const p = this.o.city.stream.freeNear(c.w.pos.x + 14, c.w.pos.z + 6); c.w.to(...p); }
  talk(f, w, end) { this.talker ||= new Talker({ parent: this.o.city.root, reach: 0, where: 'On the street', src: 'shade' }); return this.talker.play(f, w, end); }
  /** The way to the next place, along the streets; when the map does not answer, straight on. */
  async way() { const c = this.c, q = c.s.stops[c.i]; c.m = 'think'; let P = null; try { P = await route(c.w.pos.x, c.w.pos.z, q[0], q[1], 'foot'); } catch { /* straight on */ } if (this.c !== c) return; c.P = P?.length > 1 ? [...P].slice(1).map(p => [p[0], p[1]]) : [[q[0], q[1]]]; c.k = 0; c.m = 'walk'; c.look = 7 + chance(c.s.id, 'look', c.i) * 5; c.w.to(...c.P[0]); }
  begin() { note('👣 Stay far enough behind. When you see the face, you are too close'); this.c.w.phone = false; this.c.free = 16; this.way(); }
  update(dt, x, z) {
    this.x = x; this.z = z; const c = this.c, busy = this.o.drive()?.kind; if (!c) { if ((this.t -= dt) > 0) return; this.t = 1.3; if (busy || this.o.busy()) return; const s = this.want(x, z); if (s) this.start(s); return; }
    const eye = this.o.game.camera.getWorldPosition(this.eye ||= this.o.game.camera.position.clone()); eye.sub(this.o.city.root.position); const w = c.w; w.update(dt, eye, 95); this.talker?.update(dt, eye); const d = Math.hypot(w.pos.x - x, w.pos.z - z);
    if (c.m === 'stand') { if (d < 26 && !c.told) { c.told = 1; note(`👀 ${c.s.see}`.slice(0, 150)); } if (d > 95 || !inTime(c.s.when)) this.drop(); return; }
    if (c.m === 'gone') { if ((c.wait -= dt) < 0 && d > 20 || d > 70) this.drop(); return; } if (c.m === 'think' || this.talker?.on) return;
    if (busy) { note('In a car nobody can be followed on foot'); return this.over(false); } if (d > LOST) { note(`${c.s.n} has gone. Berlin has corners`); return this.over(false); }
    if (c.m === 'end') { if (d < 4) { c.m = 'talk'; this.talk(async q => { await tell(q, c.s.end, tools(c.s.id === 'annika' ? 'reuter' : c.s.id, { who: () => w })); this.over(true); }, w, () => { if (this.c === c && c.m === 'talk') c.m = 'end'; }); } return; } if (c.m === 'talk') return;
    c.free -= dt; if (d < CLOSE && c.free < 0) return this.caught();   // in the first moments they may walk right past you
    if (c.m === 'turn') { w.face = Math.atan2(x - w.pos.x, z - w.pos.z); if (d < SEEN && c.free < 0) return this.caught(); if ((c.wait -= dt) < 0) { c.m = 'walk'; c.look = 9 + chance(c.s.id, 'look', c.i, c.k) * 7; w.to(...c.P[c.k]); } return; }
    if (c.m === 'do') { if ((c.wait -= dt) < 0) { c.i++; if (c.i < c.s.stops.length) return void this.way(); c.m = 'end'; w.home = w.face; note(`${c.s.n} is not going any further. You could walk up`); } return; }
    if ((c.look -= dt) < 0) { c.m = 'turn'; c.wait = 1.9; w.target = null; return; }
    if (!w.target) { c.k++; if (c.k < c.P.length) return w.to(...c.P[c.k]); const q = c.s.stops[c.i]; c.m = 'do'; c.wait = q[3] / 2; this.talk(t => t.think(q[2], ['Stay where you are']), null); }
  }
  caught() { const c = this.c; c.m = 'talk'; c.w.target = null; this.talk(t => t.ask(c.s.seen, ['Good evening']), c.w, () => { if (this.c === c) this.over(false); }); }
  inside() { this.drop(); }
  at(x, z) { const a = this.talker?.at(); if (a) return a; const c = this.c; if (c?.m !== 'stand') return null; const d = Math.hypot(c.w.pos.x - x, c.w.pos.z - z); return d > 5 && d < 24 && !this.o.drive()?.kind ? { text: `👣 ${c.s.label}`, fn: () => this.begin() } : null; }
}
