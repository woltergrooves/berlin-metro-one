// Berlin Life — Prenzlauer Berg/talk: a conversation inside a room, with the same boards as on the street (src/street/Bubble.js, fetched when needed).
//   const T = new Talk(room, ctx); T.run([walker, …], async t => { const a = await t.ask('Text', ['Yes', 'No'], 0); … })   who = number in the list, null = nobody (a note)
// Walking away ends it: the promise never comes back, `left` is called.
let Bubble = null, live = null; void import('../../street/Bubble.js').then(m => { Bubble = m.Bubble; }).catch(e => console.error('[District] bubble', e));
const GONE = Symbol('gone'); let down = null;
addEventListener('pointerdown', e => { down = [e.clientX, e.clientY, performance.now()]; }, true);
addEventListener('pointerup', e => { const d = down, b = live?.b; if (!d || !b?.on || !live.answer || e.target?.closest?.('button') || performance.now() - d[2] > 350 || Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 12) return; const i = b.hit(e.clientX, e.clientY); if (i >= 0) live.choose(i); }, true);

export class Talk {
  constructor(room, ctx) { this.room = room; this.ctx = ctx; this.on = false; this.answer = null; this.left = 0; }
  /** at(who) → where the voice comes from. */
  run(people, f, { at = null, reach = 4.6, left = null } = {}) {
    if (this.on) return; if (!Bubble) return this.ctx.say('…'); this.b ||= new Bubble({ parent: this.room.group, player: this.ctx.game.player, camera: this.ctx.game.camera }); this.people = people; this.spot = at; this.reach = reach; this.onLeft = left; this.on = true; this.fail = null; live = this; const need = () => { if (!this.on) throw GONE; };
    const t = {
      ask: (text, answers = ['Go on'], who = 0) => { need(); return new Promise((ok, no) => { this.fail = no; const w = who === null ? null : people[who]; this.who = w; for (const p of people) p.talk = p === w; this.answer = i => { this.fail = null; ok(i); }; this.b.open(text, w ? w.called || '' : '', answers, this.anchor()); }); },
      wait: s => { need(); return new Promise((ok, no) => { this.fail = no; this.timer = [s, () => { this.fail = null; ok(); }]; }); },
    };
    Promise.resolve().then(() => f(t)).catch(e => { if (e !== GONE) console.error('[District] talk', e); }).finally(() => { if (live === this) this.end(); });
  }
  anchor() { const w = this.who; if (w) return { x: w.pos.x, y: w.pos.y + (w.sit ? 1.3 : 1.78), z: w.pos.z }; const s = this.spot || { x: 0, y: 1.4, z: 0 }; return { x: s.x, y: s.y ?? 1.4, z: s.z }; }
  choose(i) { const f = this.answer; if (!f) return; this.answer = null; this.b.close(); f(i); }
  end() { this.on = false; this.answer = null; this.timer = null; this.b?.close(); for (const p of this.people || []) p.talk = false; if (live === this) live = null; }
  /** What the yellow button says while somebody talks. */
  focus() { return { label: () => (this.b.on ? this.b.answers[this.b.sel] || '' : ''), fn: () => this.choose(this.b.sel) }; }
  update(dt, eye) {
    if (!this.on) return; const a = this.anchor(); if (this.b.on) { this.b.anchor = a; this.b.update(dt, eye); if (Math.hypot(a.x - eye.x, a.z - eye.z) > this.reach) { const f = this.fail; this.end(); this.fail = null; this.onLeft?.(); f?.(GONE); return; } }
    if (this.timer && (this.timer[0] -= dt) <= 0) { const f = this.timer[1]; this.timer = null; f(); }
  }
  dispose() { const f = this.fail; if (this.on) this.end(); this.fail = null; f?.(GONE); this.b?.dispose(); this.b = null; }
}
