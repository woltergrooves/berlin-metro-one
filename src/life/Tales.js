// Berlin Life — life/Tales: people with a story that goes on (roadmap 24, first half). Nobody waits with an exclamation mark: they stand where they are anyway, and tell you a little more every time you come. At most one part a lived day.
//   sommers   nine people who once lived behind the bell R. SOMMER (data/sommers.js). They stand in the street at their own hours, also when you never come. On the map only once somebody has mentioned them
//   post      what still comes for him, in the box beside your door: one letter every few lived days, some of them can be answered
//   the key   the one Miro has too many, and three doors
//   core      Miro, Lea and Deniz, six talks each (data/core.js). While one of them has something to tell, their usual stand makes room (First.js, city/CityPoints.js ask `holds`)
// Section `tales` { n: parts heard, d: last lived day, f: what was said and done, at: broken off in, post, keys, q: messages to come, away: Miro is at the sea until, sh: followed (Shade.js) }. The house, the real Sommer and your own life: House.js (its flags stand here too, in f).
import { Stand, Talker, bond, note } from './Talk.js';
import { section } from './save.js';
import { S as story, day as since } from './story.js';
import { send } from './mail.js';
import { tell } from './script.js';
import { inTime, timeText } from './Paper.js';
import { Stage } from './rooms.js';
import { regie } from '../systems/Regie.js';
import { KEYDOORS, POST, REPLY, SOMMERS, TAREK } from '../data/sommers.js';
import { AFTER, CORE, COUSIN, LEFT, TAVLA } from '../data/core.js';
import { chance, pick } from '../state/Chance.js';
import { clock } from '../state/Clock.js';
import { self } from '../state/Self.js';
import { work, paid } from '../state/Work.js';
import { years } from '../state/Years.js';

export const T = section('tales', () => ({ n: {}, d: {}, f: {}, at: {}, post: { n: 0, next: 0, open: null, re: [] }, keys: [], q: [], away: 0, sh: {} }));
export const has = k => { const [a, b] = k.split('='); return b === undefined ? !!T.f[a] : T.f[a] === b; }, flag = (k, v = 1) => { T.f[k] = v; T.store(); };
export const tools = (id, o) => ({ has, flag, id, bond: (i, n) => bond(i, n), feel: (k, n) => self.feel(k, n), ...o });
const WHO = { miro: { k: 'm_hoodie', seed: 61, n: 'Miro', at: ['Alexanderplatz', 'U2', 5, 0], call: 'You. Come here a moment.' }, lea: { k: 'f_sweater', seed: 412, n: 'Lea', at: ['Rosa-Luxemburg-Platz', 'U2', 7, 2], call: 'Oh good, it’s you.' }, deniz: { k: 'm_parka', seed: 733, n: 'Deniz', at: ['Kottbusser Tor', 'U8', 5, 0], call: 'Ey! Neighbour!' } };
const PLACE = [[0.95, 0.15, -0.5], [-1, 0.3, 0.5], [1.85, 0.6, -0.8]], THINGS = { both: [['boxes', -1.7, -0.5], ['thermos', 1.35, 0.1]], go: [['suitcase', 1.5, 0.1]], cemal: [['schach', 0.95, 0.75]], rights: [['amp', -1, -0.2]], four: [['bags', 0.6, 0.1]], long: [['amp', 0.8, 0]] };
const cid = id => 'sommer:' + id, today = () => clock.livedDay, SEA = 14;

export class Tales {
  constructor(o) {
    this.o = o; this.t = 0; this.stands = SOMMERS.map(s => new Stand(o.life2, { id: 'tale:' + s.id, name: s.n, title: '', call: () => 0, label: () => (T.n[s.id] ? `Talk to ${s.n}` : s.stranger), cast: [{ k: s.k, seed: s.seed, name: s.name || s.n, ...s.pose }, ...(s.cast || [])], props: s.props, talk: c => this.sommer(c, s) }, () => [...s.at], () => inTime(s.when)));
    SOMMERS.forEach((s, i) => { Object.defineProperty(this.stands[i].def, 'call', { enumerable: true, get: () => (T.n[s.id] ? s.hello : s.call) }); });
    this.core = Object.fromEntries(Object.entries(WHO).map(([id, w]) => [id, new Stand(o.life2, { id: 'tale:' + id }, () => this.near(w.at), () => !!this.next(id) && !this.usual(id))]));
    this.extras = [new Stand(o.life2, { id: 'tale:tavla', call: TAVLA.call, label: TAVLA.label, reach: 3, cast: [{ ...TAVLA.who, sit: true, seat: 0.45 }], props: [['bank', 0, -0.1], ['schach', 0, 0.75]], talk: c => tell(c, TAVLA.t, tools('deniz', { fill: t => t.replace('{deniz}', TAVLA.deniz[T.f.gig || 'none']) })) }, () => this.near(['Kottbusser Tor', 'U8', 8, 3]), () => has('cemal') && inTime(TAVLA.when) && !this.core.deniz.o && !this.next('deniz')),
      new Stand(o.life2, { id: 'tale:cousin', call: COUSIN.call, label: `Talk to ${COUSIN.name}`, cast: [{ k: COUSIN.k, seed: COUSIN.seed, name: COUSIN.name }], talk: c => c.ask(pick(COUSIN.again), ['Say hello to him']) }, () => this.near(WHO.miro.at), () => this.gone && clock.minute > 480),
      new Stand(o.life2, { id: 'tale:post', title: 'The letter box', high: 1.45, reach: 1.6, label: () => (this.letterNow() ? '✉️ Post for R. Sommer' : ''), cast: [], props: [['briefkasten', 0, 0]], talk: async c => { c.stay(); await this.mail(c); } }, () => this.box(), () => !!this.box(), 60)];
  }
  fresh() { for (const s of [...this.stands, ...Object.values(this.core), ...this.extras]) s.drop(); this.street?.abort(); }
  near(a) { return this.o.life?.first?.near?.(...a) || null; }
  // ── Nine Sommers ──
  async sommer(c, s) {
    if (await this.o.life?.house?.sommer(s.id, c)) return; const n = T.n[s.id] || 0; if (n >= s.parts.length || T.d[s.id] === today()) { if (s.work && has('tarekjob') && clock.minute < 720 && work.left(s.work)) { const i = await c.ask(TAREK.ask, TAREK.a); if (!i) return this.paint(c); if (i === 2) return; } return void await c.ask(s.again[today() % s.again.length], ['See you']); }
    await tell(c, s.parts[n], tools(cid(s.id), { who: i => i })); T.n[s.id] = n + 1; T.d[s.id] = today(); T.store(); bond(cid(s.id), 1); if (!n) years.mark('sommer'); clock.pass(8); self.train('talk', 3);
  }
  /** Rebellion, by the square metre. How well: whether it is what the lady with the tablet has ordered. */
  async paint(c) {
    let ok = 0; const L = TAREK.rounds, k = Math.floor(chance('tarek', today()) * L.length); for (let i = 0; i < 5; i++) { const [t, A, good, yes, no] = L[(k + i) % L.length]; await c.wait(9); const a = await c.ask(t, A), r = a === good; if (r) ok++; await c.ask(r ? yes : no, ['Go on']); } clock.pass(110); const p = work.done('tarek', { q: 0.35 + ok * 0.13, label: 'Rebellion, lower half', where: 'Heidestraße' }); note(`🎨 ${ok} of 5 as ordered · ${paid(p)}`); bond(cid('tarek'), 1); await c.ask(ok > 3 ? TAREK.good : TAREK.bad, ['Until next time']);
  }
  // ── The post ──
  box() { const h = this.o.points?.()?.homeDoor?.(); if (!h) return null; const c = Math.cos(h.yaw), s = Math.sin(h.yaw); return [h.x + c * 1.75 + s * 0.12, h.z - s * 1.75 + c * 0.12, h.yaw, 1]; }
  letterNow() { const p = T.post, r = p.re.find(q => q[0] <= today()); if (r) return { re: r }; return p.open !== null && POST[p.open] ? { i: p.open } : null; }
  async mail(c) {
    const L = this.letterNow(); if (!L) return; const p = T.post; if (L.re) { p.re = p.re.filter(q => q !== L.re); T.store(); self.feel('mood', 5); return void await c.think(REPLY[L.re[1]][1][0], ['Keep it']); }
    const [id, head, text, clue] = POST[L.i], A = REPLY[id]?.[0]; if (!p.n) await c.think(POST.first, ['Look at the envelope']); const i = await c.think(`${head}. ${text}`, A || ['Keep it', 'Put it back']); p.n = L.i + 1; p.open = null; p.next = today() + 4 + Math.floor(chance('sommer post', p.n) * 3); if (clue) flag(clue);
    if (A && !/unanswered/.test(A[i])) { p.re.push([today() + 5, id]); T.f['re:' + id] = i; await c.think('You write it on the back, in ink, and throw it into the yellow box on the corner before you can think about it.', ['Done']); } T.store();
  }
  // ── The key that is one too many ──
  door(x, z) { return has('key') && !has('begic') ? KEYDOORS.find(k => !T.keys.includes(k.id) && Math.hypot(k.at[0] - x, k.at[1] - z) < 2.6) || null : null; }
  try(k) { const t = (this.street ||= new Talker({ parent: this.o.city.root, reach: 0, where: k.n, src: 'tales' })); t.play(async c => { T.keys.push(k.id); T.store(); await tell(c, k.t, tools('miro')); }); }
  // ── Miro, Lea, Deniz ──
  get gone() { return T.away > today(); }
  /** What they would tell you now, or null. */
  next(id) {
    const ch = CORE[id][T.n[id] || 0], first = this.o.life?.first; if (!ch || id === 'miro' && this.gone || !inTime(ch.when) || ch.need && !has(ch.need)) return null; if (T.d[id] !== undefined && today() - T.d[id] < Math.max(1, ch.gap)) return null; if (!this.o.game.metroEconomy?.contacts?.[id]?.met) return null; if (story.on && (since() < 8 || !story.key || first?.dining?.())) return null; return ch;
  }
  /** Is their usual stand there now, the one of the first weeks or the one by the station? */
  usual(id) { if (this.o.life2()?.live.has('x:' + id)) return true; for (const k of this.o.points?.()?.live?.keys?.() || []) if (k.startsWith(id + '@')) return true; return false; }
  /** Then the usual stand makes room: Miro is away, or there is something to tell. Never in front of your eyes. */
  holds(id) { if (id === 'miro' && this.gone || this.core[id]?.o || this.o.life?.house?.stands.some(s => s.s?.who === id && s.o)) return true; if (!this.next(id) && !this.o.life?.house?.wants(id)) return false; if (!this.usual(id)) return true; const p = this.near(WHO[id].at); return !p || Math.hypot(p[0] - this.x, p[1] - this.z) > 30; }
  def(id, ch) {
    const w = WHO[id], more = (ch.cast || []).map((q, i) => ({ ...q, at: PLACE[i].slice(0, 2), face: PLACE[i][2] })); return { id: 'tale:' + id, name: w.n, title: '', reach: 3.2, stayNear: 7, call: ch.solo ? 'You see nobody.' : w.call, label: ch.label || `Talk to ${w.n}`, music: ch.music && 'blues', cast: ch.solo ? [{ ...ch.solo }] : [{ k: w.k, seed: w.seed, name: w.n }, ...more], props: ch.props || (THINGS[ch.id === 'four' && !ch.solo ? '' : ch.id] || []), talk: c => this.chapter(c, id, ch) };
  }
  async chapter(c, id, ch) {
    const o = tools(id, { who: i => i }), again = T.at[id] === ch.id; if (again) await c.ask(ch.solo ? '“You went off,” says Cemal. “I have had to limp all this time.”' : LEFT[id], ['Go on']); T.at[id] = ch.id; T.store(); if (!ch.room) { await tell(c, ch.t, o); return this.done(id, ch); } if (ch.pre && !again) await tell(c, ch.pre, o); setTimeout(() => this.stage(id, ch), 60);
  }
  stage(id, ch) {
    const me = this; this.o.enter(() => new Stage({ level: 1, spots(r) {
      let W = [r.booth]; if (ch.people) W = [r.person({ x: 7.9, z: 8.3, yaw: 0.4, kind: WHO[id].k, seed: WHO[id].seed, name: WHO[id].n }), ...ch.people.map((p, i) => r.person({ x: 9.9 - i, z: 7.9, yaw: -0.2, kind: p.k, seed: p.seed, name: p.name }))];
      setTimeout(() => r.play(async c => { await tell(c, ch.t, tools(id, { who: i => W[i] || null })); me.done(id, ch); }), 900);
    } }), 'The theatre');
  }
  done(id, ch) {
    T.n[id] = (T.n[id] || 0) + 1; T.d[id] = today(); delete T.at[id]; bond(id, 1); clock.pass(10); if (ch.id === 'labels' && has('miro=go')) T.away = today() + SEA;
    AFTER.forEach(([, f, d], i) => { if (has(f) && !T.f['m' + i]) { T.f['m' + i] = 1; T.q.push([today() + d, i]); } }); T.store();
  }
  letter(r) { if (!String(r.id).startsWith('tales:')) return false; const q = AFTER[+String(r.id).slice(6)]; if (q) send(q[0], q[3], { key: r.id, name: WHO[q[0]].n }); return true; }
  // ── Every moment ──
  update(dt, x, z) {
    this.x = x; this.z = z; for (const [id, s] of Object.entries(this.core)) { if (!s.o) { const ch = this.next(id); if (ch && s.ch !== ch) { s.ch = ch; s.def = this.def(id, ch); } } s.update(dt, x, z); } for (const s of this.stands) s.update(dt, x, z); for (const s of this.extras) s.update(dt, x, z);
    if (this.street?.on) { const e = this.o.game.camera.getWorldPosition(this.eye ||= this.o.game.camera.position.clone()); e.sub(this.o.city.root.position); this.street.update(dt, e); } if ((this.t -= dt) > 0) return; this.t = 1;
    const p = T.post; if (!p.next) { p.next = today() + (story.on ? 4 : 1); T.store(); } if (p.open === null && p.n < POST.length && today() >= p.next && (!story.on || since() > 4)) { p.open = p.n; T.store(); } const L = this.letterNow(), b = L && this.box(); if (b && Math.hypot(b[0] - x, b[1] - z) < 16 && this.told !== (L.i ?? L.re[1])) { this.told = L.i ?? L.re[1]; note('✉️ Something is sticking out of the letter box beside your door'); }
    const D = T.q.filter(q => q[0] <= today()); if (D.length) { T.q = T.q.filter(q => q[0] > today()); T.store(); for (const [, i] of D) regie.ask({ id: `tales:${i}`, channel: 'mail', group: 'town', who: AFTER[i][0], days: 4 }); }
  }
  inside() { this.street?.abort(); }
  at(x, z) { const s = this.street?.at(); if (s) return s; const k = this.door(x, z); return k ? { text: '🔑 Try the key that is one too many', fn: () => this.try(k) } : null; }
  onMap() {
    const L = SOMMERS.filter(s => has(s.id) || T.n[s.id]).map(s => ({ k: 'people', name: s.n, x: s.at[0], z: s.at[1], icon: 'person', label: timeText(s.when), shut: !inTime(s.when) })); if (has('key') && !has('begic')) L.push({ k: 'people', name: 'The tall ones in Lichtenberg', x: KEYDOORS[2].at[0], z: KEYDOORS[2].at[1], icon: 'key', label: 'They all got that sort of lock, says Brandt' });
    const lea = this.next('lea') && this.near(WHO.lea.at); if (lea && T.n.lea) L.push({ k: 'people', name: 'Lea', x: lea[0], z: lea[1], icon: 'person', label: 'In front of the theatre' }); const cem = has('cemal') && inTime(TAVLA.when) && this.near(['Kottbusser Tor', 'U8', 8, 3]); if (cem) L.push({ k: 'people', name: 'Cemal', x: cem[0], z: cem[1], icon: 'person', label: 'Has already moved for you' }); return L;
  }
}
