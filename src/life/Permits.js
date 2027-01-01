// Berlin Life — life/Permits: the red card for work with food and the examination § 34a for the door of a club (roadmap 40, B5). Words and sources: data/permits.js · amounts: PERMITS in economy.js
//   A career asks for a paper once, when somebody is ready for the step that needs it (`paper` in data/careers.js); before that and without it everything goes on as always. Whoever was on that step already keeps it.
//   permits.has('food' | 'door')      permits.want(k) the boss has asked for it: from then on the place stands on the map
// Save section `permits`: food, door (own day on which you got it, 0 = no), want { k: 1 }, tried (lived day of the last examination), n (how often).
import { DOOR, FOOD, PAPER, PLACES } from '../data/permits.js';
import { PERMITS } from '../data/economy.js';
import { clock } from '../state/Clock.js';
import { later, opens } from '../state/Hours.js';
import { dice } from '../state/Chance.js';
import { self } from '../state/Self.js';
import { years } from '../state/Years.js';
import { Fronts } from './Fronts.js';
import { euro, note } from './Talk.js';
import { section } from './save.js';

const P = section('permits', () => ({ food: 0, door: 0, want: {}, tried: 0, n: 0 }));
/** Our own hours: every morning on working days. The real offices give you an appointment. */
const WHEN = { food: [[1, 12, 31, 16, 28]], door: [[1, 12, 31, 18, 30]] };
export const permits = { get data() { return P; }, has: k => !!P[k], want(k) { if (P.want[k]) return; P.want[k] = 1; P.store(); }, wants: k => !!P.want[k] && !P[k] };
let R = null; const room = () => { if (!R) void import('./yearrooms.js').then(m => { R = m.Class; }).catch(e => console.warn('[Permits]', e?.message || e)); return R; };
/** The answers never lie in the same order. → true when the first one of the list was chosen */
const pick = async (c, w, text, A, D) => { const o = A.map((_, i) => [D(), i]).sort((a, b) => a[0] - b[0]).map(q => q[1]); return o[await (w ? c.ask(text, o.map(i => A[i]), w) : c.think(text, o.map(i => A[i])))] === 0; };

export class Permits {
  constructor(o) { this.o = o; this.fronts = new Fronts(o, Object.entries(PLACES).map(([id, p]) => ({ id, ...p, map: { icon: 'columns', open: () => opens(WHEN[id]).open, label: () => `${PAPER[id].n} · ${opens(WHEN[id]).text}` } }))); }
  at(x, z, hold) { if (hold || this.o.busy()) return null; const p = this.fronts.at(x, z); if (!p) return null; return opens(WHEN[p.id]).open ? { text: `Go in · ${p.name}`, fn: () => this.enter(p.id) } : { text: `${p.name} · ${later(WHEN[p.id])}`, fn: () => note(`Closed. ${opens(WHEN[p.id]).text}`) }; }
  enter(id) { const C = room(), p = PLACES[id]; if (!C) return void note('The door sticks. Try again in a moment'); this.o.enter(() => new C({ name: p.name, where: p.name, src: 'learn', title: p.title, lines: p.board, crowd: p.crowd, spots: r => this.fill(r, id) }), p.name, this.fronts.door(id)); }
  fill(r, id) { const w = r.person({ x: 0.9, z: -r.D / 2 + 1.3, yaw: 0, ...PLACES[id].who }), s = r.mine; r.say(w, () => (P[id] ? 'Ask something' : `${PAPER[id].de} · ${euro(this.cost(id))}`), c => this[id](c, w)); r.spot(s[0], 0.9, s[2] + 0.35, () => (P[id] ? '' : 'A free seat · talk to the front first'), () => note('“First to me, please,” comes from the front'), 1.6); }
  cost(id) { return id === 'food' ? PERMITS.food : P.n ? PERMITS.resit : PERMITS.door; }
  got(id) { P[id] = clock.dayNumber; P.store(); years.mark(id === 'food' ? 'redcard' : 'sachkunde'); note(`${PAPER[id].icon} ${PAPER[id].n}. It is in your papers`); }
  async food(c, w) {
    const say = (t, A) => c.ask(t, A, w); if (P.food) return void await say(FOOD.again, ['Thank you']); await say(FOOD.hello, ['Good morning']); if (await say(FOOD.pay, [`Pay ${euro(PERMITS.food)}`, 'Another time'])) return; if (!c.pay(PERMITS.food, 'Red card, fee')) return; const D = dice('permits', 'food', clock.dayNumber); await c.think(FOOD.film, ['Look away', 'Look closely']); c.time(35);
    for (const [q, A, why] of FOOD.Q) { const ok = await pick(c, w, q, A, D); await say(`${ok ? '“Exactly.” ' : '“No. Please no.” '}${why}`, ['I have understood']); } c.time(15); await say(FOOD.done, ['Thank you']); this.got('food');
  }
  async door(c, w) {
    const say = (t, A) => c.ask(t, A, w); if (P.door) return void await say(DOOR.again, ['Thank you']); if (P.tried === clock.livedDay) return void await say(DOOR.tired, ['Until tomorrow']); const cost = this.cost('door'); await say(DOOR.hello, ['Good morning']); if (await say(P.n ? DOOR.resit : DOOR.pay, [`Pay ${euro(cost)}`, 'I will learn a little first'])) return; if (!c.pay(cost, P.n ? 'Examination § 34a, once more' : 'Examination § 34a')) return;
    const D = dice('permits', 'door', P.n + clock.dayNumber), Q = DOOR.Q.map(q => [D(), q]).sort((a, b) => a[0] - b[0]).slice(0, 6).map(q => q[1]); P.tried = clock.livedDay; P.n++; P.store(); let right = 0; for (const [i, [q, A, why]] of Q.entries()) { const ok = await pick(c, null, `Question ${i + 1} of 6. ${q}`, A, D); right += ok; await c.think(`${ok ? 'Right.' : 'Wrong.'} ${why}`, ['Next']); } c.time(120);
    if (right >= PERMITS.pass) { const [t, A] = DOOR.talk; right += A[await c.think(t, A.map(a => a[0]))][1]; c.time(15); } if (right > PERMITS.pass) { await say(DOOR.passed, ['Thank you']); self.gain('smarts', 2); self.feel('mood', 6); return this.got('door'); } self.feel('mood', -2); await say(DOOR.failed, ['Until next time']);
  }
  update(dt, x, z) { this.fronts.update(dt, x, z); if (this.fronts.L.some(p => Math.hypot(p.x - x, p.z - z) < 90)) room(); }
  onMap() { return this.fronts.onMap().filter((_, i) => { const id = this.fronts.L[i].id; return P.want[id] || P[id]; }); }
}
