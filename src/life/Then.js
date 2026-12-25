// Berlin Life — life/Then: a window into the time of the Wall (roadmap 26). Words, places and photos: data/then.js. The line of the Wall: data/wall.js (Geoportal Berlin). What is built there: thenworld.js.
//   Herr Lindemann   sits in Bernauer Straße by day and gives you three photographs, one after the other. After the third there is a file that he has never opened
//   the photo        at the spot where it was taken the yellow button holds it up. It grows until the edges fit: then it is then, for as long as you like, within a hundred metres. Lower it and you are back
//   while it is then no traffic, no passers-by of today, the colours of the print; the Wall is solid; three things to find in each picture. Your clock goes on as always: it is only looking
// Save section `then`: got (photos you have), seen { id: day }, found { 'id:n': 1 }, file (1 = read, 2 = left closed), told
import { FILE, FILE_END, LIND, SAY, SHOTS } from '../data/then.js';
import { clock } from '../state/Clock.js';
import { dark, hhmm } from '../state/Hours.js';
import { season } from '../state/Season.js';
import { self } from '../state/Self.js';
import { years } from '../state/Years.js';
import { Stand, note } from './Talk.js';
import { section } from './save.js';

/** He sits there as long as he can see his pictures: from 9 until the sun goes down, at the latest 19:00. */
const until = () => Math.min(19, Math.floor(season.down * 2) / 2), sits = () => hour() >= 9 && hour() < until();
const T = section('then', () => ({ got: 0, seen: {}, found: {}, file: 0, met: 0 })), IDS = Object.keys(SHOTS), hour = () => clock.minute / 60, FAR = 105;
let W = null, asked = false; const world = () => { if (!asked) { asked = true; import('./thenworld.js').then(m => { W = m; }).catch(e => { console.warn('[Then] world', e?.message || e); setTimeout(() => { asked = false; }, 6000); }); } return W; };
const cross = (a, b, c, d) => { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };

export class Then {
  constructor(o) { this.o = o; this.t = 1; this.on = null; const S = () => o.city.stream; this.stands = [new Stand(o.life2, { id: 'lindemann', name: 'Herr Lindemann', stranger: 'The man on the folding chair', reg: true, k: LIND.who[0], seed: LIND.who[1], label: () => (T.met ? 'Talk to Herr Lindemann' : 'Talk to the man on the folding chair'), talk: c => this.lind(c) }, () => { const [x, z] = LIND.at; if (!S().loaded(x, z, 25)) return [x, z, 0]; const [a, b] = S().freeNear(x, z); return [a, b, 0.78]; }, () => sits() && !this.on)]; }
  /** The photo you could hold up here. */
  here(x, z) { for (let i = 0; i < T.got; i++) { const s = SHOTS[IDS[i]]; if (Math.hypot(s.spot[0] - x, s.spot[1] - z) < 7) return IDS[i]; } return null; }
  update(dt, x, z) {
    if (this.on) return this.during(dt, x, z); for (const s of this.stands) s.update(dt, x, z); if ((this.t -= dt) > 0) return; this.t = 1; for (let i = 0; i < T.got; i++) { const s = SHOTS[IDS[i]]; if (Math.hypot(s.spot[0] - x, s.spot[1] - z) < 120) world(); } const id = this.here(x, z); if (id && this.near !== id) { this.near = id; note(`📷 ${SHOTS[id].back}`); } else if (!id) this.near = null;
  }
  at(x, z, hold) {
    if (this.o.drive()?.kind) return null; if (this.on) { const s = SHOTS[this.on.id]; if (hold) return null; let b = null, bd = 2.6; s.look.forEach((q, i) => { const d = Math.hypot(q[0] - x, q[1] - z); if (d < bd) { bd = d; b = i; } }); return b === null ? { text: '📷 Lower the photo', fn: () => this.lower() } : { text: s.look[b][2], fn: () => this.look(b) }; }
    if (hold) return null; const id = this.here(x, z); if (!id) return null; const s = SHOTS[id]; if (s.night && !dark()) return { text: '📷 The photo is too dark for the day', fn: () => note(`Come back when it is dark. Today that is from ${hhmm(Math.ceil((season.down + 0.5) * 2))}`) }; return { text: '📷 Hold up the photo', fn: () => this.raise(id) };
  }
  // ── Then ──
  raise(id) {
    const M = world(); if (!M || this.busy) return void (M || note('The edges do not fit yet. Try again')); this.busy = true; const s = SHOTS[id], c = this.o.city, g = this.o.game, el = document.createElement('div'), cv = M.print(id); el.style.cssText = 'position:fixed;inset:0;z-index:11900;display:grid;place-items:center;pointer-events:none'; cv.style.cssText = 'width:min(56vw,340px);border:10px solid #f4f0e4;border-bottom-width:34px;border-radius:2px;box-shadow:0 18px 50px #000a;transform:translateY(90vh) rotate(-7deg);transition:transform 1.1s cubic-bezier(.2,.8,.3,1),opacity 1.1s'; el.append(cv); document.body.append(el); void cv.offsetWidth; cv.style.transform = 'translateY(0) rotate(-1deg)'; g.player.yaw = s.yaw; g.player.pitch = 0;
    setTimeout(() => { cv.style.transform = 'scale(6) rotate(0)'; }, 1500); setTimeout(() => { const [x, z] = this.o.at(); this.on = { id, t: 0, p: [x, z], world: new M.World(c, id, { night: !!s.night }) }; c.life.empty = true; g.renderer.domElement.style.filter = s.sky; cv.style.opacity = 0; this.o.title?.()?.show?.(`${s.n}, ${s.when}`, s.tell, 9000); }, 2250); setTimeout(() => { el.remove(); this.busy = false; }, 3500);
  }
  during(dt, x, z) {
    const n = this.on; n.t += dt; n.world.update(dt, x, z); const p = n.p; if (Math.hypot(x - p[0], z - p[1]) < 6) for (const [a, b] of n.world.solid) if (cross(p, [x, z], a, b)) { this.o.setPos(p[0], p[1]); return; } n.p = [x, z]; const s = SHOTS[n.id]; if (Math.hypot(x - s.spot[0], z - s.spot[1]) > FAR || this.o.drive()?.kind || this.o.law()?.case) this.lower();
  }
  look(i) {
    const s = SHOTS[this.on.id], [x, z, , title, text] = s.look[i], k = `${this.on.id}:${i}`, fresh = !T.found[k]; T.found[k] = 1; T.store(); this.o.title?.()?.show?.(title, text, 11000); if (fresh) { self.feel('smarts', 2); years.mark('then'); } void z; if (/platform/.test(s.look[i][2])) this.climb(x, z);
  }
  /** Up the wooden steps, look over the top, down again. */
  climb(x, z) { const s = SHOTS[this.on.id]; import('../districts/gruenau/lib.js').then(({ ride }) => { let end = false; const up = 2.75; this.o.game.player.yaw = s.yaw; ride(this.o, { n: 'then', f: t => { const k = Math.min(1, t / 1.6), y = end ? 0 : up * k * k * (3 - 2 * k); return { x, y: 1.6 + y, z, turn: s.yaw - Math.PI, end }; } }, () => ({ text: 'Climb down', fn: () => { end = true; } })); }).catch(() => {}); }
  lower() { const n = this.on; if (!n) return; this.on = null; const g = this.o.ground?.(); if (g?.act?.n === 'then') g.act = null; n.world.dispose(); this.o.city.life.empty = false; this.o.city.life.at = null; this.o.game.renderer.domElement.style.filter = ''; if (n.t > 12 && !T.seen[n.id]) { T.seen[n.id] = clock.livedDay; T.store(); } const L = SHOTS[n.id].look.filter((_, i) => T.found[`${n.id}:${i}`]).length; note(L < 3 ? `📷 Today again. ${L} of 3 things found in this photo` : '📷 Today again. A bicycle bell, somebody’s music, the tram'); }
  // ── Herr Lindemann ──
  async lind(c) {
    const say = ([t, A]) => c.ask(t, Array.isArray(A) ? A : [A]), seen = i => !!T.seen[IDS[i]]; if (!T.met) { if (await say(SAY.hello)) return; T.met = 1; } if (!T.got) { T.got = 1; T.store(); await say(SAY.first); return void await say(SAY.first2); } if (!seen(T.got - 1)) return void await say(SAY.notyet);
    if (T.got === 1) { T.got = 2; T.store(); await say(SAY.second); return void await say(SAY.second2); } if (T.got === 2) { T.got = 3; T.store(); await say(SAY.third); return void await say(SAY.third2); } if (T.file) return void await say(SAY.after);
    await say(SAY.end); if (await say(SAY.end2)) { T.file = 2; T.store(); c.bond('lindemann', 2); return void await say(SAY.closed); } for (const p of FILE) await c.ask(p, ['Turn the page']); T.file = 1; T.store(); await say(FILE_END); c.bond('lindemann', 4); self.gain?.('heart', 1); years.mark('file'); c.rep(2);
  }
  onMap() {
    const L = IDS.slice(0, T.got).map(id => { const no = SHOTS[id].night && !dark(); return { k: 'work', name: `Photo: ${SHOTS[id].n}`, x: SHOTS[id].spot[0], z: SHOTS[id].spot[1], icon: 'camera', shut: !!no, label: `${SHOTS[id].when} · ${no ? 'Only when it is dark' : 'Hold it up here'}` }; });
    if (!T.file) L.push({ k: 'fun', name: T.met ? 'Herr Lindemann' : 'The man on the folding chair', x: LIND.at[0], z: LIND.at[1], icon: 'camera', big: 1, shut: !sits(), label: `Old photographs of the Wall · ${sits() ? `There until ${hhmm(until() * 2)}` : `There from 9:00${hour() < 9 ? '' : ' tomorrow'}`}` }); return L;
  }
  away() { this.lower(); }
  sleep() { this.lower(); for (const s of this.stands) s.drop(); }
  async poke(rnd, tell) { const say = async (t, A = ['Go on']) => { tell(t, 'text'); A.forEach(q => tell(q, 'answer')); return rnd(A.length); }, c = { ask: say, think: say, bond() {}, rep() {}, note: t => tell(t, 'note') }, keep = JSON.stringify(T); T.met = rnd(2); T.got = rnd(4); T.file = rnd(3); T.seen = Object.fromEntries(IDS.filter(() => rnd(3)).map(k => [k, 1])); for (const s of Object.values(SHOTS)) { tell(s.back, 'note'); tell(s.tell, 'text'); for (const q of s.look) { tell(q[2], 'answer'); tell(q[4], 'text'); } } await this.lind(c); for (const k in T) delete T[k]; Object.assign(T, JSON.parse(keep)); T.store(); }
}
