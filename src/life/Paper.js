// Berlin Life — life/Paper: the Seitenflügel, a small paper for a few streets (roadmap 45, Berlin Stories). No list and no arrows: somebody you know says something in passing, and either you go and ask or you do not. Nothing runs out.
//   a story   somebody you know mentions it (extra) → two people who were there (Stand, at their own hours) → a picture, if you like → the office: a title, who begins, and one thing that somebody would rather not see printed
//   out       the next lived day: in twelve boxes in the street, on the phone, in the mouths of people who walk past, and with the people it is about. They think of you what you made of it
// Words, places and history: data/paper.js · sources: docs/BERLIN-STORIES.md · section `paper` { s: { id: { st, d, a, b, pic, how, out, ra, rb, rf } }, last, hi, night }      a, b = what you asked them (1, 2)
import { Stand, bond, note } from './Talk.js';
import { section } from './save.js';
import { day as since, S as story } from './story.js';
import { send } from './mail.js';
import { tell } from './script.js';
import { Fronts } from './Fronts.js';
import { regie } from '../systems/Regie.js';
import { BOXES, OFFICE, SMALL, STORIES, TALK, TEAM } from '../data/paper.js';
import { chance, pick } from '../state/Chance.js';
import { clock } from '../state/Clock.js';
import { opens } from '../state/Hours.js';
import { self } from '../state/Self.js';
import { town } from '../state/Town.js';
import { work, paid } from '../state/Work.js';
import { years } from '../state/Years.js';

export const P = section('paper', () => ({ s: {}, last: -9, hi: 0, night: null }));
const fill = (t, o) => t.replace(/\{(\w+)\}/g, (m, k) => o[k] ?? m), by = id => STORIES.find(q => q.id === id), hhmm = h => `${Math.floor(h) % 24}:${h % 1 ? '30' : '00'}`, cid = (id, k) => `paper:${id}:${k}`;
/** Is it one of their hours? w = [days as bits, from, to]; to > 24 goes on after midnight. */
export const inTime = ([D, a, b], h = clock.minute / 60, d = clock.weekday) => (D >> d & 1) && h >= a && h < b || b > 24 && (D >> (d + 6) % 7 & 1) && h + 24 >= a && h + 24 < b;
const WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']; export const timeText = ([D, a, b]) => `${D === 127 ? '' : D === 31 ? 'Mon to Fri, ' : D === 96 ? 'Sat and Sun, ' : WD.filter((_, i) => D >> i & 1).join(', ') + ', '}${hhmm(a)} to ${hhmm(b)}`;
let R = null, asked = false; const rooms = () => { if (!asked) { asked = true; import('./paperroom.js').then(m => { R = m; }).catch(e => { console.warn('[Paper] room', e?.message || e); setTimeout(() => { asked = false; }, 6000); }); } return R; };

export class Paper {
  constructor(o) {
    this.o = o; this.t = 0; this.fronts = new Fronts(o, [{ id: 'paper', door: OFFICE.door, name: OFFICE.n, sub: OFFICE.sub, col: '#3a4a3e', sign: '#efe7d2', ink: '#8a2a22', map: { icon: 'work', label: () => `The paper ${OFFICE.street}. ${opens(OFFICE.open).text}`, open: () => opens(OFFICE.open).open } }]);
    this.stands = STORIES.flatMap(q => ['a', 'b'].map(k => { const w = q[k]; return new Stand(o.life2, { id: cid(q.id, k), title: w.n, call: w.call, label: () => (P.s[q.id]?.[k] ? `Talk to ${w.n}` : w.stranger), cast: [{ k: w.k, seed: w.seed, name: w.n }], talk: c => this.witness(c, q, k) }, () => [w.at[0], w.at[1], w.yaw], () => inTime(w.when) && this.waits(q.id, k)); }));
    this.boxes = BOXES.map((b, i) => new Stand(o.life2, { id: `paperbox${i}`, title: OFFICE.n, high: 1.5, reach: 1.7, label: '🗞 Read the Seitenflügel', cast: [], props: [['zeitung', 0, 0]], talk: async c => { c.stay(); await this.read(c); } }, () => b, () => true, 110));
  }
  fresh() { this.shotAt = 0; for (const q of [...this.stands, ...this.boxes]) q.drop(); }
  // ── What is known ──
  get active() { return STORIES.filter(q => P.s[q.id] && !P.s[q.id].how); }
  get out() { return STORIES.filter(q => P.s[q.id]?.out).sort((a, b) => P.s[b.id].out - P.s[a.id].out || STORIES.indexOf(b) - STORIES.indexOf(a)); }
  ready() { return this.active.find(q => P.s[q.id].a && P.s[q.id].b) || null; }
  waits(id, k) { const s = P.s[id]; return !!s && (!s[k] || !!s.out && clock.livedDay > s.out && !s['r' + k]); }
  /** What you made of the delicate thing: 0 left out · 1 printed · 2 asked first. */
  name(id) { return this.o.life2()?.face?.(id)?.name || { ilse: 'Frau Kowalski', gerda: 'Gerda', lotte: 'Lotte', minh: 'Minh', yusuf: 'Yusuf', paule: 'Paule', brandt: 'Herr Brandt', henrike: 'Henrike' }[id] || 'somebody'; }
  begin(q) { P.s[q.id] = { st: 1, d: clock.livedDay }; P.last = clock.livedDay; P.store(); }
  tools(id) { return { has: () => false, flag() {}, id, bond: (i, n) => bond(i, n), feel: (k, n) => self.feel(k, n) }; }
  /** Somebody you know has thought of something. At most one new story a lived day, and never more than two at once: more would be homework. */
  async extra(id, c) {
    const q = STORIES.find(s => s.from === id); if (!q) return false; const s = P.s[q.id];
    if (s?.out && clock.livedDay > s.out && !s.rf) { s.rf = 1; P.store(); const d = s.how.d; bond(id, d === 1 ? -1 : 2); await c.ask(fill(TALK.from[d], { who: this.name(id) }), TALK.fromA); return false; }
    if (s || c.first || P.last === clock.livedDay || this.active.length > 1 || story.on && since() < 4) return false; await tell(c, q.lead, this.tools(id)); this.begin(q); return true;
  }
  async witness(c, q, k) {
    const w = q[k], s = P.s[q.id], me = cid(q.id, k); if (s.out) { const d = s.how.d; await c.ask(w && q.after[k][d], ['Goodbye']); s['r' + k] = 1; P.store(); bond(me, d === 1 ? -2 : 2); c.rep(d === 1 ? -1 : 2, d === 1 ? '' : `You wrote it down properly`); self.feel('mood', d === 1 ? -2 : 4); return; }
    const S = await tell(c, w.t, this.tools(me)); s[k] = (S.q ?? 0) + 1; P.store(); bond(me, 1); clock.pass(20); self.train('talk', 4); c.note(s.a && s.b ? TALK.both : fill(TALK.heard, { who: w.n }));
  }
  // ── The picture ──
  spot(x, z) { return this.active.find(q => !P.s[q.id].pic && Math.hypot(q.pic.at[0] - x, q.pic.at[1] - z) < 7) || null; }
  shoot(q) {
    const [x, z] = this.o.at(), g = this.o.game, want = Math.atan2(q.pic.look[0] - x, q.pic.look[1] - z), a = Math.abs(Math.atan2(Math.sin(want - g.player.yaw - Math.PI), Math.cos(want - g.player.yaw - Math.PI))); if (a > 0.7) return note(fill(TALK.look, { n: q.pic.n })); let url = 1;
    try { const { renderer: r, scene, camera } = g, src = r.domElement, c = document.createElement('canvas'), k = Math.max(240 / src.width, 160 / src.height); c.width = 240; c.height = 160; r.render(scene, camera); c.getContext('2d').drawImage(src, (240 - src.width * k) / 2, (160 - src.height * k) / 2, src.width * k, src.height * k); url = c.toDataURL('image/jpeg', 0.62); } catch (e) { console.warn('[Paper] picture', e?.message || e); }
    P.s[q.id].pic = typeof url === 'string' && url.length < 26000 ? url : 1; P.store(); this.o.life2()?.flash?.(); note(TALK.shot);
  }
  // ── The office ──
  enter() {
    const M = rooms(); if (!M) return void note('Somebody is looking for the key. In a moment'); const T = this;
    this.o.enter(() => new M.PaperRoom({ team: TEAM, pages: this.out.slice(0, 4).map(q => ({ ...this.front(q), pic: P.s[q.id].pic })), spots(r) {
      r.say(r.henrike, () => (T.ready() ? 'Tell Henrike the story' : 'Talk to Henrike'), c => T.desk(c, r)); r.say(r.can, 'Talk to Can', c => c.ask(pick(TALK.can), ['…'], r.can)); r.frames.forEach((f, i) => r.spot(f[0], 1.5, f[1], 'Read it again', () => r.play(c => T.article(c, T.out[i])), 2));
    } }), OFFICE.n, this.fronts.door('paper'));
  }
  async desk(c, r) {
    const w = r.henrike, ask = (t, a) => c.ask(t, a, w), n = clock.livedDay; if (!P.hi) { await tell(c, TALK.hi, { ...this.tools('henrike'), who: () => w }); P.hi = n; P.store(); if (!this.ready()) return; }
    const q = this.ready(); if (q) return this.write(c, r, q); const lenin = by('lenin'); if (!P.s.lenin && this.out.length > 1 && P.last !== n && this.active.length < 2) { await tell(c, lenin.lead, { ...this.tools('henrike'), who: () => w }); return this.begin(lenin); }
    const half = this.active.find(s => P.s[s.id].a || P.s[s.id].b), h = half && P.s[half.id], L = half ? fill(TALK.half, { a: half[h.a ? 'a' : 'b'].n, b: half[h.a ? 'b' : 'a'].n }) : this.out.length || this.active.length ? pick(TALK.again) : TALK.none, tale = town.tale(), i = await ask(L, [TALK.notes, 'See you']); if (i) return;
    if (!tale || P.night?.n === tale.n) return void await ask(TALK.nonotes, ['Good night']); P.night = { n: tale.n, d: n, text: tale.text }; P.store(); bond('henrike', 1); self.feel('mood', 2); await ask(TALK.noted, ['Do not say who']);
  }
  async write(c, r, q) {
    const s = P.s[q.id], w = r.henrike, ask = (t, a) => c.ask(t, a, w), h = await ask(TALK.ready, q.heads), o = await ask(TALK.first, TALK.firsts.map(t => fill(t, { a: q.a.n, b: q.b.n }))); if (!s.pic) await ask(TALK.nopic, ['All right']);
    const d = await ask(q.deli[0], q.deli.slice(1)), good = 0.55 + (s.pic ? 0.2 : 0) + (d === 1 ? 0 : 0.15) + (chance('paper', q.id, h, o) * 0.1); s.how = { h, o, d, day: clock.livedDay }; P.store(); clock.pass(70); r.print?.(); const p = work.done('paper', { q: good, label: `Page one: ${q.heads[h]}`.slice(0, 60), where: OFFICE.n }); note(`🖋 Page one · ${paid(p)}`); years.mark('story'); bond('henrike', 1); self.train('talk', 6);
    await ask(TALK.done[0], ['And now?']); await ask(TALK.done[1], ['Until tomorrow']);
  }
  // ── What stands in it ──
  front(q) { const s = P.s[q.id], h = s.how; return { id: q.id, head: q.heads[h.h], open: q.open['abc'[h.o]], day: s.out || h.day }; }
  parts(q) { const h = P.s[q.id].how; return [q.open['abc'[h.o]], ...q.facts, `${q[h.o === 1 ? 'a' : 'b'].n} remembers it, too. ${q.tail[h.d]}`]; }
  /** Three small things, and one of them may be about you, without a name (life/House.js, NEWS). */
  small() { const w = Math.floor(clock.livedDay / 3), n = Math.floor(chance('paper small', w) * SMALL.length), L = [0, 1, 2].map(i => SMALL[(n + i * 5) % SMALL.length]), you = this.o.life?.house?.news() || []; if (you.length) L[0] = you[w % you.length]; return L; }
  async article(c, q) { const f = this.front(q), L = this.parts(q); await c.think(`${f.head.toUpperCase()}. ${L[0]}`, ['Read on']); for (const t of L.slice(1)) await c.think(t, ['Read on']); await c.think(`Letters. ${q.letters.join(' / ')}`, ['Fold it up']); }
  /** Standing at a box in the street. */
  async read(c) {
    const q = this.out[0], N = P.night && clock.livedDay - P.night.d < 6 && P.night.d < clock.livedDay ? P.night : null; if (q) { const f = this.front(q), i = await c.think(`Der Seitenflügel. On page one: “${f.head}”. Your words. Somebody has left it open at exactly this place.`, ['Read it', 'Turn the page', 'Put it back']); if (i === 2) return; if (!i) await this.article(c, q); } else if (await c.think('Der Seitenflügel, a paper for the people who live at the back. Four pages, free. On page one: a man who has been waiting for his lift since March.', ['Turn the page', 'Put it back'])) return;
    if (N) await c.think(`From the night. ${N.text}`.slice(0, 415), ['That was me']); for (const [h, t] of this.small()) if (await c.think(`${h}. ${t}`, ['Next', 'Put it back'])) return; await c.think(`Anybody who has seen something can come by: the yard ${OFFICE.street.replace('in a back yard ', '')}. ${opens(OFFICE.open).text}. Bring your own cup.`, ['Put it back']);
  }
  /** What somebody who walks past says about it (street/Passing.js). */
  heard(r) { const L = this.out.filter(q => clock.livedDay - P.s[q.id].out < 15); return L.length && r() < 0.13 ? r.of(L).heard : null; }
  letter(r) { if (!String(r.id).startsWith('paper:')) return false; send('henrike', r.data?.text || TALK.out, { key: r.id, name: 'Henrike' }); return true; }
  // ── Every moment ──
  update(dt, x, z) {
    this.x = x; this.z = z; this.fronts.update(dt, x, z); for (const s of this.stands) s.update(dt, x, z); for (const s of this.boxes) s.update(dt, x, z); if ((this.t -= dt) > 0) return; this.t = 1; if (Math.hypot(OFFICE.door[0] - x, OFFICE.door[1] - z) < 160) rooms();
    for (const q of STORIES) { const s = P.s[q.id]; if (!s?.how || s.out || clock.livedDay <= s.how.day) continue; s.out = clock.livedDay; P.store(); regie.ask({ id: `paper:${q.id}`, channel: 'mail', group: 'town', who: 'henrike', days: 3, data: { text: TALK.out } }); this.o.life2()?.rep(2, 'People have read something of yours'); }
  }
  at(x, z) {
    if (this.fronts.at(x, z)) { const h = opens(OFFICE.open); return h.open ? { text: this.ready() ? '🗞 Der Seitenflügel · you have a story' : '🗞 Der Seitenflügel', fn: () => this.enter() } : { text: `🗞 ${h.text}`, fn: () => note(TALK.shut) }; }
    const q = this.spot(x, z); return q ? { text: '📷 Take the picture', fn: () => this.shoot(q) } : null;
  }
  onMap() {
    const L = P.hi || Object.keys(P.s).length ? this.fronts.onMap() : []; for (const q of STORIES) { const s = P.s[q.id]; if (!s) continue; for (const k of ['a', 'b']) if (this.waits(q.id, k)) L.push({ k: 'people', name: q[k].n, x: q[k].at[0], z: q[k].at[1], icon: 'person', label: `${s.out ? 'Has read it' : q.n} · ${timeText(q[k].when)}`, shut: !inTime(q[k].when) }); if (!s.how && !s.pic) L.push({ k: 'work', name: q.pic.n, x: q.pic.at[0], z: q.pic.at[1], icon: 'camera', label: `A picture for: ${q.n}` }); } return L;
  }
  /** For the page on the phone. */
  site() { return { out: this.out.map(q => ({ ...this.front(q), parts: this.parts(q), letters: q.letters, pic: P.s[q.id].pic })), now: this.active.map(q => { const s = P.s[q.id]; return { n: q.n, from: this.name(q.from), who: ['a', 'b'].map(k => [q[k].n, !!s[k], timeText(q[k].when), q.area]), pic: [q.pic.n, !!s.pic] }; }), small: this.small(), night: P.night }; }
}
