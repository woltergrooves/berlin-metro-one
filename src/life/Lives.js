// Berlin Life — life/Lives: the end of a life and the beginning of the next (roadmap 24f; story: VERHAAL-4, chapter 5). What is kept: state/Lives.js. Words: data/lives.js
//   the desk     Frau Zielke at the Hauptbahnhof, 6:00 to 22:00: where to, who gets the key, one thing, one sentence. Then a sheet with your whole life (ui/LifeCard.js), and only its button ends it
//   the platform the one before you is still there on your first two lived days: an envelope, the thing, the sentence. Whoever walks past gets it from Miro
//   traces       what people say about the one before you (once each), pencil lines in the flat, two messages, what they owed · in other files: the strip under the bell and room 14 (First.js), the number of the fuse (House.js), your old tags and shops (nextLife in SaveFormat.js)
// Nobody asks you to leave, and nothing reminds you of it. It stands on one page of the telephone.
import { Stand, bond, euro, note } from './Talk.js';
import { S as story } from './story.js';
import { send } from './mail.js';
import { tell } from './script.js';
import { LifeCard } from '../ui/LifeCard.js';
import { BEFORE, BEFOREA, DESK, FRAME, FRIENDS, MEET, NEED, SAID, WHERE, ZIELKE } from '../data/lives.js';
import { clock } from '../state/Clock.js';
import { readSection } from '../state/Store.js';
import { DAYS, lives } from '../state/Lives.js';

const hour = () => clock.minute / 60, HBF = ['Hauptbahnhof', 'S5', 8, 4], b = () => lives.before, named = () => b()?.name || 'the one before you', cap = t => t[0].toUpperCase() + t.slice(1);
/** A name in a sentence. Without one it is “the one before you”, with a capital where a sentence begins. */
const fill = (t, o = {}) => { let s = t; for (const [k, v] of Object.entries({ name: named(), said: b()?.said || '', word: lives.word(), no: lives.no, ...o })) s = s.replace(new RegExp(`(^|[.“] ?)?\\{${k}\\}`, 'g'), (_, p) => (p === undefined ? v : p + cap(String(v)))); return s; };
const list = L => (L.length < 2 ? L.join('') : `${L.slice(0, -1).join(', ')} and ${L.at(-1)}`);

export class Lives {
  constructor(o) {
    this.o = o; this.t = 0; const near = a => o.life?.first?.near?.(...a) || null, st = (def, place, want) => new Stand(o.life2, def, place, want); this.near = near;
    this.stands = [st({ id: 'lives:desk', ...ZIELKE, talk: c => this.desk(c) }, () => near(HBF), () => this.open), st({ id: 'lives:before', get name() { return b()?.name || ''; }, title: '', call: MEET.call, label: () => MEET.label(b()?.name), get cast() { return [{ k: b()?.who || 'm_hoodie', seed: 1500 + (b()?.n || 0), name: b()?.name || '' }]; }, talk: c => this.meet(c) }, () => this.platform(), () => this.waits)];
  }
  fresh() { lives.reload(); for (const s of this.stands) s.drop(); LifeCard.close(); }
  /** Tickets from the third lived day on, and not while somebody is looking for you or you are lost. */
  get early() { return clock.livedDay < DAYS || !!lives.left && !lives.left.got; }
  get open() { return !this.early && hour() >= 6 && hour() < 22 && !story.ask && !readSection('lost')?.on && !this.o.law?.()?.case; }
  get waits() { return !!lives.left && !lives.left.got && !story.ask && !this.o.life?.me?.pending; }
  /** Where you get off (the place of Wiebke in First.js), or in front of your house when you began there. */
  platform() { return story.on ? [-2533, -559.4, 2.4] : this.near(['Rosa-Luxemburg-Platz', 'U2', 5, 2]); }
  // ── The desk ──
  /** Whom somebody could send. */
  friends() { return Object.keys(FRIENDS).filter(id => bond(id) >= NEED).slice(0, 3); }
  async desk(c) {
    if (await c.ask(DESK.hi, DESK.hiA)) return void await c.ask(DESK.look, ['Goodbye']); const J = readSection('jail'); if (J?.on || J?.run) return void await c.ask(DESK.jail, ['Good point']); const K = Object.keys(WHERE), to = K[await c.ask(DESK.where, K.map(k => WHERE[k][0]))], E = lives.estate();
    if (E.debt) { if (await c.ask(DESK.debt.replace('{cents}', euro(E.debt)), DESK.debtA)) return void await c.ask(DESK.bye, ['Goodbye']); } else if (await c.ask(DESK.what.replace('{cents}', euro(E.cents)), DESK.whatA)) return void await c.ask(DESK.bye, ['Goodbye']);
    if (E.stays.length && await c.ask(DESK.stays.replace('{list}', list(E.stays)), DESK.staysA)) return void await c.ask(DESK.bye, ['Goodbye']);
    const F = this.friends(), i = await c.ask(DESK.who, [DESK.stranger, ...F.map(id => FRIENDS[id][0]), DESK.nobody]); if (i > F.length) return void await c.ask(DESK.bye, ['Goodbye']); const from = i ? F[i - 1] : ''; if (from) await c.ask(FRIENDS[from][1], ['Exactly']);
    const thing = await this.thing(c), s = await c.ask(DESK.said, SAID), said = s === SAID.length - 1 ? '' : SAID[s], N = lives.end({ to, from, said, thing });
    if (!await LifeCard.show(N.life, this.rows(N))) { lives.cancel(); return void await c.ask(DESK.bye, ['Goodbye']); } if (!this.go()) { lives.cancel(); LifeCard.close(); await c.ask(DESK.failed, ['I see']); }
  }
  rows(N) { const L = N.left, stranger = 'A stranger'; return [['Gets the key', L.from ? FRIENDS[L.from][0] : stranger], [L.debt ? 'Still owed' : 'A quarter', euro(L.debt || L.cents)], ['One thing', L.thing ? cap(L.thing.n) : 'Nothing'], ['Fuse number', `${N.life.n}: “${N.life.said}”`]]; }
  /** One thing, or null. First what kind of thing, then which. */
  async thing(c) {
    const T = lives.things(), kinds = Object.entries({ car: 'A car', pet: 'An animal', goods: 'Something from the shelf' }).filter(([k]) => T[k].length); if (!kinds.length) { await c.ask(DESK.none, DESK.noneA); return null; }
    for (;;) { const k = kinds[await c.ask(DESK.thing, [...kinds.map(q => q[1]), DESK.nothing])]?.[0]; if (!k) return null; const L = T[k]; for (let at = 0; ; at += 3) { if (at >= L.length) break; const P = L.slice(at, at + 3), a = await c.ask('“Which one?”', [...P.map(q => cap(q.n).slice(0, 60)), DESK.more]); if (P[a]) return P[a]; } }
  }
  /** The page starts again; before anything else is loaded the save goes on with the next one (SaveSlots.js). → false: it could not be saved */
  go() { globalThis.BerlinSaveSlots?.saveNow(); if (!lives.safe) return false; try { sessionStorage.setItem('berlin-next-life', '1'); } catch { /* private mode: then over the menu */ } setTimeout(() => location.reload(), 900); return true; }
  // ── The platform ──
  async meet(c) {
    const q = lives.left, l = b(); if (!q || q.got || !l) return; const say = (t, A = ['Thank you']) => c.ask(t, A); await tell(c, [[fill(MEET.hi[0]), ...MEET.hi.slice(1).map(a => fill(a))]], { who: i => i, has: () => false }); await say(story.on ? MEET.key : MEET.keyFlat, ['I will remember']);
    const got = this.give(); if (!got) return; await say(fill(MEET.money[got.cents ? 0 : 1], { cents: euro(got.cents) })); if (got.debt) await say(fill(MEET.debt, { cents: euro(got.debt) }), ['Oh']); await say(fill(MEET[got.thing?.k || 'none'], { thing: got.thing?.n || '' })); await say(fill(l.quiet ? MEET.silent : MEET.said), ['Good to know']);
    await tell(c, [[fill(MEET.end[0]), ...MEET.end.slice(1).map(a => fill(a))]], { who: i => i, has: () => false }); c.leave?.(null, 1.7);
  }
  /** What was left for you, once: from the hand, or from Miro. */
  give() {
    const got = lives.unpack(), l = b(); if (!got) return null; story.f.wiebke = 1; story.store(); const e = this.o.game.metroEconomy; if (e && story.on && clock.livedDay < 3 && !e.ticket && !e.abo) e.ticket = { type: 'AB', remainingMinutes: 900, boughtAt: clock.minute };
    if (got.from) { bond(got.from, 2); const F = FRIENDS[got.from]; send(got.from, F[2], { key: `lives:${l.n}:friend`, name: F[3] }); } for (const id of l.bad) if (id !== got.from) bond(id, -1); if (got.debt) this.o.game.home?.owe?.(got.debt); if (got.cents) note(`✉️ ${euro(got.cents)} from ${named()}`); return got;
  }
  // ── Traces ──
  /** Somebody you know mentions the one before you, once each. */
  async extra(id, c) {
    const T = BEFORE[id], l = b(), k = l && `${l.n}:${id}`, D = lives.data; if (!T || !l || c.first || lives.left && !lives.left.got || D.told?.[k] || D.toldDay === clock.livedDay) return false; (D.told ??= {})[k] = 1; D.toldDay = clock.livedDay; lives.store(); await c.ask(fill(T[l.good.includes(id) ? 0 : l.bad.includes(id) ? 1 : 2]), BEFOREA); return true;
  }
  inFlat(r) {
    if (!b()) return; const L = lives.list.slice(0, 5); r.kit.panel(0.2, 1.1, r.kit.tex(128, 704, (x, w, h) => { x.fillStyle = '#e6dfcd'; x.fillRect(0, 0, w, h); x.strokeStyle = x.fillStyle = '#4a4d55'; x.lineWidth = 3; x.font = '600 23px "Comic Sans MS", Arial'; x.textAlign = 'left'; L.forEach((q, i) => { const y = 70 + i * 120 + (q.n * 37) % 40; x.beginPath(); x.moveTo(6, y); x.lineTo(60 + (q.n * 13) % 40, y - 2); x.stroke(); x.fillText((q.name || '?').slice(0, 9), 10, y + 26); }); }), 2.14, 1.35, 3.57, Math.PI, r.group);
    r.spot(2.14, 1.35, 3.45, FRAME.label, () => r.play(async c => { await c.think(FRAME.text, ['Read them']); for (const q of L.slice(0, 3)) await c.think(`${q.name || 'No name'}, number ${q.n}. ${q.days === 1 ? 'One day' : `${q.days} days`}. Went to ${WHERE[q.to]?.[1] || q.to}. “${q.title}.”`, ['Go on']); }), 1.2);
  }
  update(dt, x, z) {
    for (const s of this.stands) s.update(dt, x, z); if ((this.t -= dt) > 0) return; this.t = 1; const q = lives.left, l = b(); if (!q || !l || story.ask || this.o.life?.me?.pending) return; const d = clock.livedDay;
    if (!q.got) { if (d >= 3 && this.o.game.metroEconomy) { const got = this.give(); if (got) note(MEET.post); } return; }
    if (q.wrote < 2 && d >= (q.wrote ? 10 : 4) && WHERE[l.to]) { q.wrote++; lives.store(); send('before', WHERE[l.to][q.wrote + 1], { key: `lives:${l.n}:${q.wrote}`, name: l.name || 'The one before you' }); }
  }
  onMap() { if (!this.waits) return []; const p = this.platform(); return p ? [{ k: 'people', name: cap(named()), x: p[0], z: p[1], icon: 'person', label: MEET.map }] : []; }
  /** For the telephone: where Frau Zielke stands. */
  desktop() { const p = this.near(HBF); return p && [p[0], p[1]]; }
}
