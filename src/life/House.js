// Berlin Life — life/House: the house at Rosa-Luxemburg-Platz, the real R. Sommer, and everything that only happens because of how you live (roadmap 24, second half; story: VERHAAL-4 to VERHAAL-6). No missions, no counter: things lie in the staircase, people stand there, and whoever walks past misses nothing.
//   scenes    lists of words (data/house.js HOUSE · data/reinhold.js REIN · data/living.js LIVING). One of each kind a lived day; whoever walks off finds it as it was. ready(s) says whether one may come now, play() plays it, after() does what a scene changes
//   rooms     inHall(r) and inFlat(r) are asked by First.js, the rest is houserooms.js. A save without the first weeks gets the staircase too, and there what belongs in the flat happens at your door
//   the box   25,000 euros on your table: open it, water it, bring it back        the deal   Annika Reuter in the morning, from day 45: the whole house, or Herr Brandt's shoebox
//   the plan  wood has won: five papers, a public notice, witnesses, a funeral (Funeral.js)        the end   one of eight (ENDS), each with a next morning; `H.end`
//   the key   whoever has a bed somewhere else can hand it on. It comes back when you have no other bed left
// House days: as in the first weeks, but an older save begins with day 8 on the day it gets this. Section `house`; what was said and done stands with the other flags in `tales`.f
import { Stand, bond, note } from './Talk.js';
import { section } from './save.js';
import { S as story, day as storyDay, is as told } from './story.js';
import { send } from './mail.js';
import { tell } from './script.js';
import { inTime } from './Paper.js';
import { T, flag, has as tale } from './Tales.js';
import { regie } from '../systems/Regie.js';
import { BELLS, BELLTEXT, BOX, DEAL, ENDS, HOUSE, HUT, KEY, NEWS, NOTES, PENS, PLATE, ROOF, SIGN, STRIP, WHO } from '../data/house.js';
import { ABSENT, NOTICE, PAPERS, REIN } from '../data/reinhold.js';
import { EXTRA, LIFEWHO, LIVING, NICK, NICKASK } from '../data/living.js';
import { HOUSE as SUMS } from '../data/economy.js';
import { chance } from '../state/Chance.js';
import { clock } from '../state/Clock.js';
import { homes } from '../state/Homes.js';
import { money } from '../state/Money.js';
import { office } from '../state/Offices.js';
import { season } from '../state/Season.js';
import { self } from '../state/Self.js';
import { week } from '../state/Week.js';
import { lives } from '../state/Lives.js';
import { years } from '../state/Years.js';
import { moneybox } from './board.js';
import { SignSheet } from '../ui/SignSheet.js';

export const H = section('house', () => ({ d0: 0, done: {}, last: {}, sign: null, box: 0, dear: 0, own: 0, gone: 0, end: '', endDay: 0, plate: '', fun: 0, met: 0, key: '', pen: null, roof: [], rud: 0 }));
export const PEOPLE = { ...WHO, ...LIFEWHO }, today = () => clock.livedDay, hour = () => clock.minute / 60;
const ALL = [...HOUSE, ...REIN, ...LIVING.map(s => ({ g: 'life', at: 'street', ...s }))], BY = Object.fromEntries(ALL.map(s => [s.id, s])), cid = i => (/^(brandt|ilse|lea|miro|deniz|paule)$/.test(i) ? i : `house:${i}`), euro = c => (c / 100).toLocaleString('en-GB'), later = f => setTimeout(f, 430);
const HOMEAT = [[0.1, 0.9, 0.2], [1.3, -0.2, -0.3], [-0.6, -0.7, 0.5], [2.2, 1.5, -0.9]], ROOMAT = [[0.5, 0.3, 0.2], [-0.5, 1.2, 0.5], [1.4, 1.5, -0.4]], THING = { hall: { box: [3.3, 1.45, 2.05], speaker: [0.95, 1.95, 4.4], door: [-0.3, 1.5, -4.3] }, flat: { table: [2.05, 1.05, -0.75], bed: [-1.3, 0.9, -1.9], door: [1.2, 1.7, 3.4], box: [2.05, 1.05, -0.75] } };
let R = null, asked = false; export const rooms = () => { if (!asked) { asked = true; import('./houserooms.js').then(m => { R = m; }).catch(e => { console.warn('[House] rooms', e?.message || e); setTimeout(() => { asked = false; }, 6000); }); } return R; };

export class House {
  constructor(o) {
    this.o = o; this.t = 0; this.stands = ALL.filter(s => s.at === 'street').map(s => { const st = new Stand(o.life2, { id: 'house:' + s.id, name: PEOPLE[s.cast[0]].name, title: '', call: s.call || (() => 0), label: s.label, reach: 3, stayNear: 6, cast: s.cast.map((k, i) => ({ ...PEOPLE[k], ...(i ? { at: [[0.95, 0.15], [-1, 0.3]][i - 1], face: [-0.5, 0.5][i - 1] } : {}) })), props: s.props, talk: c => this.play(c, s) }, () => this.place(s), () => this.ready(s) && !this.taken(s)); st.s = s; return st; });
    this.stands.push(new Stand(o.life2, { id: 'house:keymeet', title: '', call: 'Sorry. Are you the one with the flat?', label: 'Somebody with a suitcase and a plant book', cast: [WHO.stranger], props: [['suitcase', 0.7, 0.1]], talk: c => this.meet(c) }, () => this.near(['Hauptbahnhof', 'S5', 6, 1]), () => H.key === 'ad' && today() > (H.keyDay ?? 1e9) && hour() >= 8 && hour() < 22));
  }
  fresh() { for (const s of this.stands) s.drop(); SignSheet.close(); }
  get on() { return !!H.d0 && (!story.on || !!story.key); }
  get gone() { return !!H.gone; }
  /** How many days the house has known you. */
  day() { const d = today() - H.d0 + 8; return story.on ? Math.min(d, storyDay()) : d; }
  near(a) { return this.o.life?.first?.near?.(...a) || null; }
  place(s) { if (s.xy) return [...s.xy]; if (s.amt) { const q = office('lichtenberg'), a = q.yaw + (s.amt === 1 ? 0.45 : -0.45); return [q.x + Math.sin(a) * 4.2, q.z + Math.cos(a) * 4.2, q.yaw]; } return this.near(s.near); }
  // ── What is so ──
  has(k) {
    const f = T.f, L = this.o.life?.living; if (k[0] === '~') return !!L?.lived(k.slice(1)); if (k.startsWith('end=')) return H.end === k.slice(4);
    switch (k) {
      case 'living': return /^(open|claimed|denied|absent)$/.test(f.reinhold || '') && !H.gone; case 'assommer': return f.book === 'sommer' || told('office') === 'sommer' || !!f.pension || !!f.seat || !!f.canoe || f.slate === 1 && !!f.sign || !!f.sign; case 'notice': return H.done.notice !== undefined && H.done.funeral === undefined && !f.alive; case 'funeral': return H.done.funeral !== undefined;
      case 'plan': return !!f.plan && !f.alive && H.done.notice === undefined; case 'ill': return !!years.ill; case 'born': return years.data.born === today() && today() > 0; case 'cold': return season.temp < 8; case 'day6': return this.day() >= 6 && !f.ownbell; case 'run': return Object.values(story.claims).some(q => q.why === 'run'); default: return tale(k);
    }
  }
  tools(id, o) { return { has: k => this.has(k), flag, id: cid(id), bond: (i, n) => bond(i, n), feel: (k, n) => self.feel(k, n), fill: t => t.replace('{bell}', this.bell()).replace('{peg}', this.vote() === 'wood' ? 'wood' : 'plastic'), ...o }; }
  since(id) { return H.done[id] === undefined ? -1 : today() - H.done[id]; }
  ready(s) {
    if (!this.on || H.done[s.id] !== undefined || H.gone && s.at !== 'street') return false; if (H.end && s.g === 'house' && !/^(cups|egg|mud)$/.test(s.id)) return false; if (!s.same && H.last[s.g] === today()) return false; if (story.on && (storyDay() < 3 || this.o.life.first?.dining?.())) return false;
    if (s.day && this.day() < (s.id === 'evening' ? this.arrives() : s.day)) return false; if (s.after && (H.done[s.after[0]] === undefined || this.since(s.after[0]) < s.after[1])) return false; if (s.when && !inTime(s.when)) return false; return !(s.need || []).some(k => !this.has(k)) && !(s.no || []).some(k => this.has(k));
  }
  /** Reinhold does not say when he comes. Neither does the game. */
  arrives() { return 16 + Math.floor(chance('reinhold', 'arrives', 0) * 9); }
  /** Miro stands there anyway: the two of them never at once. */
  taken(s) { const t = this.o.life.tales; return !!s.who && !!t && (t.gone || !!t.next(s.who) || !!t.core[s.who]?.o || t.usual(s.who)); }
  wants(id) { return this.stands.some(s => s.s?.who === id && (s.o || this.ready(s.s))); }
  first(at) { return ALL.filter(s => s.at === at && this.ready(s)).filter((s, i, L) => L.findIndex(q => q.g === s.g) === i); }
  /** W: the walkers of the scene, in a room. */
  async play(c, s, W = null) {
    const r = await tell(c, s.t, this.tools(s.cast?.[0] || 'house', W ? { who: i => W[i] || null } : s.cast ? { who: i => i } : { who: () => null })); H.done[s.id] = today(); H.last[s.g] = today(); H.store(); if (s.cast) bond(cid(s.cast[0]), 1); clock.pass(8); await this.after(s, c, W, r);
  }
  done(id) { H.done[id] = today(); H.store(); }
  // ── What a scene changes ──
  async after(s, c, W) {
    const f = T.f, w = W?.[0] || null; switch (s.then) {
      case 'sign': return this.sign(c, w); case 'hut': if (f.hutgo) later(() => this.hut()); return;
      case 'vote': if (f.vote === 'none') flag('vote', this.vote()); flag('there'); years.mark('vote'); return; case 'peg': return void flag('vote', this.vote());
      case 'arrive': if (this.has('living')) { self.feel('mood', 3); note('🧥 One hook, two coats'); years.mark('flatmate'); } else if (f.reinhold === 'rudow') send('reinhold', 'I am back in Rudow. It was four nights. The stairwell light has been reported. R. Sommer', { key: 'rein:rudow', name: 'Reinhold Sommer' }); return;
      case 'person': { const a = f.seen, ok = a === 'rein' || a === 'me' && !!H.sign; if (a === 'me') await c.ask(ok ? 'He puts your signature next to the one from 1990. The roof on the R is the same. “A healthy wrist,” says the man with the laser. Annika Reuter shuts the folder rather quickly.' : 'He puts your signature next to the one from 1990. “This one is wearing a hat,” says the man with the laser. Upstairs a door opens. “That is my nephew,” says Ilse. “He is nervous.”', ['Good day'], w); flag('proved', ok ? 1 : 0); return; }
      case 'chip': return this.chip(c, w); case 'plan': for (const p of Object.values(PAPERS)) if (BY_SOMMER.has(p.who)) f[p.who] = 1; this.done('plan0'); note('📁 Five papers. There is no hurry: after some days the house finds what is missing'); return;
      case 'p_swan': return this.paper('p_swan'); case 'witness': if (f.alive) { note('⚖️ The case is closed. He is alive'); years.mark('alive'); } return;
      case 'falk': if (f.falkpaid && !c.pay(15000, 'A second room, from Herr Falk')) { delete f.falkpaid; T.store(); return void await c.ask('He looks into your wallet with you. “Then we will leave the other ten out there,” says Herr Falk, disappointed for both of you.', ['Goodbye']); } if (f.falkpaid) await c.ask('He gives you a key and a piece of paper with the address. You read it on the way home. It is your address.', ['My address?']); return;
      case 'pension': if (f.pension) { money.earn(SUMS.pension[0], { label: 'Pension, first payment, with our apologies', where: 'R. Sommer', src: 'house' }); note('💶 €1,000 from the pension office, for R. Sommer'); } return;
      case 'ears': if (f.ears !== 'egon') { money.earn(SUMS.pension[1], { label: 'Pension, arrears', where: 'R. Sommer', src: 'house' }); note(`💶 €${euro(SUMS.pension[1])} from the pension office. Now ${f.ears === 'me' ? 'your' : 'Herr Brandt’s'} face is in his file`); } return;
      default: if (s.id === 'parcel') { H.box = 1; H.store(); }
    }
  }
  vote() { return T.f.vote && T.f.vote !== 'none' ? T.f.vote : this.has('living') ? 'wood' : 'plastic'; }
  async sign(c, w) {
    const S = await SignSheet.write(SIGN.L); if (!S) { delete H.done.sign; H.store(); return void await c.ask('“Tomorrow is another day,” says Ilse. She turns the sheet over. There are thirty-six years of tries on the back.', ['Tomorrow'], w); }
    H.sign = S; H.store(); await tell(c, [SIGN.end], this.tools('ilse', { who: () => w })); note('🖋 You can sign as R. Sommer now'); years.mark('signed');
  }
  async chip(c, w) { const B = c.money(), a = await c.ask('“Page two,” says Dr. Ahrens. “What may I write?”', ['€1,000', '€200', 'I will carry the chairs']), n = [100000, 20000, 0][a]; if (n && (B < n || !c.pay(n, 'A loan to your own house', { kind: 'invest' }))) await c.ask('“Then the chairs,” he says and has already written it down.', ['The chairs'], w); else if (n) await c.ask('He writes a receipt with a number on it. You are number nineteen.', ['Nineteen'], w); flag('chip', n && B >= n ? n : 1); c.rep(n > 5e4 ? 5 : 3); }
  hut() { const M = rooms(); if (!M) return void later(() => this.hut()); const me = this, d = this.o.life.here(); this.o.enter(() => new M.Hut({ spots(r) { const W = M.stand(r, [WHO.annika, WHO.paule]); r.shut = false; setTimeout(() => r.group.parent && r.play(async c => { await tell(c, HUT, me.tools('annika', { who: i => W[i] || null })); flag('known'); bond('paule', 2); years.mark('hut'); }, W[0]), 1300); r.spot(2.25, 1.35, 3.4, 'The light switch', () => note('Behind the door, on the wrong side. It is practical there')); } }), 'Pankow, allotments', d); }
  // ── The staircase ──
  bell() { return H.gone ? 'R. SOMMER' : H.plate === 'own' ? (self.name || 'your own name').toUpperCase() : H.plate === 'else' ? 'EGON' : H.end === 'dead' && T.f.heir === 'deniz' ? 'DENIZ AYDN' : T.f.ownbell ? `R. SOMMER / ${self.name || 'you'}` : 'R. SOMMER'; }
  /** What hangs there now: for the pictures in rooms.js. */
  hang() {
    const L = this.o.life?.living?.data || {}, sold = H.end === 'sold', gone = sold ? Math.min(9, Math.floor((today() - H.endDay) / 2)) : 0, names = [...BELLS.slice(0, 9).map((n, i) => (i < gone ? '' : n)), H.end === 'alone' ? '' : this.bell()];
    return { names, tape: H.gone ? '' : L.nick || '', glue: !!L.glue, before: lives.before?.title || '', krone: this.krone, notes: this.on ? this.written() : [] };
  }
  get krone() { return this.on && this.day() >= 15 && !T.f.noapp; }
  written() { const d = this.day(), L = NOTES.filter(n => n[0] <= d && (!n[2] || this.has(n[2]))).map(n => n[1]); if (H.pen && today() > H.pen[0]) L.push(`“${PENS.a[H.pen[1]][0]}” ${PENS.a[H.pen[1]][1]}`); if (this.has('notice')) L.push(NOTICE); if (H.end && today() > H.endDay) L.push(ENDS[H.end].n); if (H.end === 'sold') return [ENDS.sold.n]; return L; }
  inHall(r) {
    if (!this.on) return; rooms(); let k = 0; const put = (cast, label, fn, auto) => { const W = cast.map(q => { const [x, z, yaw] = HOMEAT[k++ % HOMEAT.length]; return r.person({ x, z, yaw, kind: PEOPLE[q].k, seed: PEOPLE[q].seed, name: PEOPLE[q].name }); }); r.say(W[0], label, c => fn(c, W)); if (auto) setTimeout(() => { if (r.group.parent && r.group.visible && !r.talker.on) r.play(c => fn(c, W), W[0]); }, 1500); return W; }, once = (s, f) => { let used = false; return [() => (used || !this.ready(s) ? '' : s.label), async (c, W) => { await f(c, W); used = true; }]; };
    const L = this.first('hall'); if (!story.on) L.push(...this.first('flat')); for (const s of L) { if (k > 3 && s.cast) break; const [label, fn] = once(s, (c, W) => this.play(c, s, W)); if (s.cast) put(s.cast, label, fn); else { const [x, y, z] = THING.hall[s.thing] || THING.hall.door; r.spot(x, y, z, label, () => r.play(c => fn(c)), 2.4); } }
    if (H.end && today() > H.endDay && !H.met) put(ENDS[H.end].cast.slice(0, 3), 'The morning after', (c, W) => this.morning(c, W), true); else if (k < 3 && this.dealing()) put(['annika'], 'Talk to Annika Reuter', (c, W) => this.deal(c, W[0])); if (H.gone && !H.said) put(['brandt'], 'Herr Brandt has a fuse in his hand', (c, W) => this.said(c, W[0]), true); const nick = this.o.life.living?.data.ask; if (k < 4 && nick && NICK[nick]) put(['detlef'], 'Detlef wants to ask you something', (c, W) => this.nick(c, W[0], nick));
    if (!story.on) { this.boxSpot(r, [-0.75, 1.05, -4]); if (k < 3 && this.has('living') && hour() >= 17 && hour() < 22) put(['reinhold'], 'Talk to Reinhold', (c, W) => c.ask(this.small(), ['That is noted'], W[0])); }
    r.spot(3.35, 1.6, -1.5, 'Read the board', () => r.play(async c => { const N = this.written(); for (const [i, t] of N.slice(-4).entries()) if (await c.think(t, [i < Math.min(4, N.length) - 1 ? 'Next' : 'Go on', 'Enough'])) return; if (!H.pen && this.day() > 9 && H.end !== 'sold') { const a = await c.think(PENS.ask, [...PENS.a.map(q => q[0]), 'Leave it empty']); if (PENS.a[a]) { H.pen = [today(), a]; H.store(); note('🖊 You have written something on the board'); } } }), 2.5);
    r.spot(-3.3, 1.2, 2.9, 'Down to the cellar', () => this.down(), 2); r.spot(-2.4, 1.7, 0.9, () => (this.first('ilse').length ? '🔔 Ring at KOWALSKI, first floor' : ''), () => this.up(), 2.6); r.spot(-2.4, 2.4, -1.9, () => (this.newYear() ? ROOF.label : ''), () => this.roof(), 3.4);
    r.spot(-0.35, 1.05, -4.35, () => (this.canGive() ? '🔑 The key with earth on it' : ''), () => r.play(c => this.key(c)), 1.7);
  }
  go(make, name) { const d = this.o.life.first?.door || this.o.life.first?.house?.(), M = rooms(); if (!M) return void note('Somebody is looking for the light switch. In a moment'); this.o.leave(); later(() => this.o.enter(() => make(M), name, d)); }
  /** Down to the wash house: always open. There is nearly always nobody. */
  down() {
    const s = this.first('cellar')[0], me = this; this.go(M => new M.Cellar({ krone: this.krone, box: H.end !== 'sold', pegs: H.done.wash !== undefined ? (this.vote() === 'wood' ? [5, 4] : [4, 5]) : [4, 4], spots(r) {
      if (s) { const W = M.stand(r, s.cast.map(k => PEOPLE[k])); let used = false; const f = async c => { await me.play(c, s, W); used = true; }; for (const w of s.cast.length > 2 ? W : [W[0]]) r.say(w, () => (used ? '' : s.label), f); if (s.big) setTimeout(() => { if (r.group.parent && !r.talker.on && !used) r.play(f, W[0]); }, 1600); } r.spot(3.6, 1.6, -2, () => (H.end === 'sold' ? 'An empty place on the shelf' : 'The shoebox'), () => r.play(c => c.think(H.end === 'sold' ? 'There is a clean rectangle in the dust, as big as a shoebox.' : T.f.fuses ? lives.word() + ' fuses in cotton wool. On the last one there is a date, and some room.' : 'A shoebox. You hear Herr Brandt on the stairs, and leave it shut.', ['Leave it there'])), 2); r.spot(-0.9, 0.6, -3.7, 'The washing machine', () => note(r.talker.on ? 'It is spinning' : 'Sixty degrees, for towels'), 1.8);
    } }), 'The cellar');
  }
  up() { const s = this.first('ilse')[0]; if (!s) return; this.go(M => new M.Kitchen({ spots: r => { const W = M.stand(r, [WHO.ilse]); let used = false; r.say(W[0], () => (used ? '' : s.label), async c => { await this.play(c, s, W); used = H.done[s.id] !== undefined; }); } }), 'Kowalski, first floor'); }
  // ── Your flat ──
  inFlat(r) {
    if (!this.on) return; rooms(); let k = 0; for (const s of this.first('flat')) { let used = false; const label = () => (used || !this.ready(s) ? '' : s.label); if (s.cast) { const W = s.cast.map(q => { const [x, z, yaw] = ROOMAT[k++ % ROOMAT.length]; return r.person({ x, z, yaw, kind: PEOPLE[q].k, seed: PEOPLE[q].seed, name: PEOPLE[q].name }); }); r.say(W[0], label, async c => { await this.play(c, s, W); used = true; }); if (s.id === 'evening' || s.id === 'paste' || s.id === 'cork') setTimeout(() => note('🔔 The bell. Once'), 900); } else { const [x, y, z] = THING.flat[s.thing] || THING.flat.table; r.spot(x, y, z, label, () => r.play(async c => { await this.play(c, s); used = true; }), 2); } }
    if (!k && this.has('living') && (hour() >= 6 && hour() < 8.5 || hour() >= 17 && hour() < 23)) { const w = r.person({ x: 1.7, z: 1.9, yaw: 2.6, kind: WHO.reinhold.k, seed: WHO.reinhold.seed, name: WHO.reinhold.name }); r.say(w, 'Talk to Reinhold', c => c.ask(this.small(), ['That is noted'], w)); }
    this.boxSpot(r);
  }
  small() { const L = [`“It is ${clock.hhmm},” says Reinhold. You had asked how he is.`, '“I have written to the BVG,” says Reinhold. “They say ‘shortly’ where they mean ‘in four minutes’.”', '“Somebody in the house sings at 21:40,” says Reinhold. “It is within the timetable.”', T.f.egonnamed ? '“Egon has had his quarter turn,” says Reinhold. “He was cooperative.”' : '“The plant has had its quarter turn,” says Reinhold.', '“Eleven is miscellaneous,” says Reinhold. You had not asked.', '“I have counted the stairs. There are seventy-one. The sign says seventy-two.” He looks quite contented.']; return L[Math.floor(chance('reinhold', 'says') * L.length)]; }
  boxSpot(r, at = THING.flat.table) { if (!H.end && (H.box === 1 && H.done.parcel !== undefined || H.box === 2 && this.back())) moneybox(r.kit, r.group, at[0], at === THING.flat.table ? 0.76 : 0, at[2], H.box === 2); r.spot(at[0] + 0.2, at[1] - 0.05, at[2] - 0.2, () => (H.box === 1 && H.done.parcel !== undefined && !H.end ? '📦 The little box' : H.box === 2 && this.back() ? '📦 The strip is broken' : ''), () => r.play(c => this.box(c)), 1.9); }
  /** Fourteen lived days to change your mind. */
  back() { return today() - (H.boxDay ?? -99) <= 14 && !H.end; }
  async box(c) {
    if (H.box === 2) { const a = await c.think('Most people get to four hundred and ninety.', [`${BOX.back} · €${euro(H.boxN || SUMS.box)}`, 'Not yet']); if (a) return; if (!money.pay(H.boxN || SUMS.box, { label: 'Five hundred notes, put back', where: 'Havelkrone Wohnen', src: 'house', kind: 'invest' })) return void await c.think('You count. You stop counting.', ['Close the lid']); H.box = 1; H.dear = 0; delete T.f.box; H.store(); return void await c.think(BOX.backs, ['Good night, Detlef']); }
    const a = await c.think(BOX.see, BOX.a); if (a === 1) { flag('box', 'egon'); self.feel('mood', 4); return void await c.think(BOX.egon, ['He looks good there']); } if (a) return;
    const n = SUMS.box + (T.f.thirtyone ? SUMS.more : 0); if (await c.think('In eight weeks the rent will be what it is everywhere else, and the whole house can no longer be yours. Really?', ['Break it', 'Leave it there'])) return; H.box = 2; H.boxN = n; H.boxDay = today(); H.dear = week.n + 8; flag('box', 'open'); H.store(); money.earn(n, { label: 'A strip of paper, broken', where: 'Havelkrone Wohnen', src: 'house', kind: 'invest' }); years.mark('window'); await c.think(BOX.open.replace('{n}', euro(n)), ['Close the lid']);
  }
  // ── Business ──
  dealing() { return this.day() >= 45 && !H.own && H.box !== 2 && (!H.end || H.end === 'left') && inTime([31, 9, 12]); }
  own() { return T.f.strip ? SUMS.down[0] : T.f.state === 'bad' || T.f.public ? SUMS.down[2] : SUMS.down[1]; }
  async deal(c, w) {
    const say = (t, A) => c.ask(t, A, w), L = [['house', DEAL.house], ...(T.f.fuses && !H.end ? [['shoebox', DEAL.shoebox]] : []), ['bye', DEAL.nothing]], k = L[await say(DEAL.hi, L.map(q => q[1]))][0], own = this.own(), n = euro(own);
    if (k === 'house') { if (await say(DEAL.price.replace('{own}', n), [DEAL.buy.replace('{own}', n), DEAL.no])) return; if (money.balance < own) return void await say(DEAL.poor, ['I see']); if (money.clean < own) return void await say(DEAL.black, ['I see']); if (!money.pay(own, { label: 'Your part of a whole house', where: 'Rosa-Luxemburg-Platz', src: 'house', kind: 'rent', clean: true })) return; H.own = 1; this.finish('yours'); years.mark('landlord'); c.rep(4, 'You have bought the house'); return void await say(DEAL.done, ['Good day, Frau Reuter']); }
    if (k === 'shoebox') { const a = await say(DEAL.sell, DEAL.sellA); if (a) { bond('brandt', 1); return void await say(DEAL.back, ['Good day']); } await say(DEAL.sold, ['Sign']); money.earn(SUMS.shoebox, { label: 'A shoebox', where: 'Havelkrone Wohnen', src: 'house', kind: 'black' }); for (const [id, b] of [['brandt', -8], ['ilse', -6], ['lea', -5], ['miro', -4], ['paule', -4], ['deniz', -3]]) bond(id, b); c.rep(-10); H.dear = week.n + 8; this.finish('sold'); years.mark('betrayed'); }
  }
  /** Rolf Zabel's strip, and the five papers: people who stand in the street anyway (Tales.js). → true when that was the talk */
  async sommer(id, c) {
    if (id === 'rolf' && this.on && this.day() >= 21 && T.n.rolf >= 2 && !T.f.strip && !H.end && H.last.strip !== today()) { H.last.strip = today(); H.store(); const a = await c.ask(STRIP.ask, STRIP.a); if (a) { if (a === 2) await c.ask(STRIP.no, ['Goodbye']); return true; } c.time(60); const b = await c.ask(STRIP.at, H.sign ? STRIP.atA : [STRIP.atA[1]]); await c.ask(H.sign && !b ? STRIP.good : STRIP.ok, ['…']); flag('strip'); c.earn(SUMS.strip, 'Forty centimetres by nineteen metres', { kind: 'black' }); await c.ask(STRIP.end, ['Goodbye, Rolf']); years.mark('strip'); return true; }
    if (!this.has('plan')) return false; const e = Object.entries(PAPERS).find(([p, q]) => q.who === id && !T.f[p]); if (!e) return false; await c.ask(e[1].t[0], e[1].t[1]); this.paper(e[0]); return false;
  }
  paper(p) { flag(p); const n = Object.keys(PAPERS).filter(q => T.f[q]).length; note(`📁 ${PAPERS[p].n} · ${n} of 5`); if (n === 5 && H.done.notice === undefined) { this.done('notice'); note('⚖️ Five papers. A public notice hangs in the staircase'); } }
  /** Somebody you know has something to say first (Life.extra). */
  async extra(id, c) {
    if (!this.on || c.first || H.last.extra === today()) return false; const did = () => { H.last.extra = today(); H.store(); };
    if (id === 'paule' && this.has('plan') && !T.f.p_garden) { did(); await c.ask(...PAPERS.p_garden.t); this.paper('p_garden'); return true; } if (id === 'brandt' && T.f.sign && !T.f.theR) { did(); const n = flag2('askR'); const a = await c.ask(['“Well?” says Herr Brandt.', '“You again,” says Herr Brandt.', 'He puts the screwdriver down.'][Math.min(2, n)], ['What does the R stand for?', 'Nothing']); if (!a) { if (n >= 2) { flag('theR'); await c.ask(SIGN.r, ['Thank you']); bond('brandt', 2); } else await c.ask(['“Ask Ilse.”', '“It stands for itself.”'][n], ['I see']); return true; } return false; }
    const e = EXTRA.find(q => q.id === id && H.done['x:' + q.key] === undefined && q.need.every(k => this.has(k))); if (!e) return false; did(); this.done('x:' + e.key); await tell(c, e.t, this.tools(id, { who: i => i })); return true;
  }
  async nick(c, w, tag) { const L = this.o.life.living.data, [n, why] = NICK[tag], f = t => t.replace('{n}', n).replace('{why}', why), a = await c.ask(f(NICKASK.ask), NICKASK.a, w); L.ask = ''; L.no[tag] = 1; if (!a) { L.nick = n; L.tag = tag; } L.store(); await c.ask(f(a ? NICKASK.no : NICKASK.yes), ['Good evening, Detlef'], w); }
  // ── How it ends ──
  finish(k) { if (H.end === k) return; H.end = k; H.endDay = today(); H.met = 0; H.store(); years.mark('house'); }
  /** Which way it falls. Nobody is asked: it follows from what you did, and what you did not. */
  which() { const f = T.f; if (H.box === 2) return 'alone'; if (H.done.funeral !== undefined) return 'dead'; if (f.act === 'play' && f.public) return 'known'; if (f.chip && f.seen !== 'no' && (f.proved || f.seen === undefined)) return 'own'; if (f.state === 'bad') return 'district'; return 'left'; }
  waiting() { return this.vote() === 'wood' && !T.f.alive && H.done.funeral === undefined && H.done.wash !== undefined && this.since('wash') < 60; }
  async morning(c, W) {
    const E = ENDS[H.end], o = { who: i => W[i] || null }; if (H.end === 'dead') await this.plate(c, W); else await tell(c, E.t, this.tools(E.cast[0], o)); H.met = 1; H.store(); note('🏠 The next morning. Everything goes on');
  }
  async plate(c, W) {
    const [b, r] = W; if (T.f.heir === 'reinhold') { H.plate = ''; return void await c.ask('R. SOMMER stays on the bell. For the first time it is correct. Reinhold puts in a new plate all the same. “The old one was crooked,” he says.', ['Congratulations, Herr Sommer'], r); } if (T.f.heir === 'deniz') return void await c.ask('Deniz has written his name himself, in felt-tip. There is a letter missing. There is already a red mark next to it. “Do I have to fix the tap now?” he asks from upstairs.', ['Good morning, landlord'], b);
    const a = await c.ask(PLATE.ask, PLATE.a, b); H.plate = ['own', '', 'else'][a]; await c.ask([PLATE.own, PLATE.leave, PLATE.else][a], ['Good'], a === 1 ? r : b);
  }
  // ── The key ──
  other() { return homes.list.some(e => !e.let); }
  canGive() { return this.on && !H.gone && !H.key && this.day() >= 14 && this.other() && !this.o.game.home?.sublet?.() && H.end !== 'yours' && !this.waiting(); }
  async key(c) { const a = await c.think(KEY.ask, KEY.a); if (a === 2) return; if (a) { await c.think(KEY.box, ['Go down the stairs']); return this.give('box'); } await c.think(KEY.ad, KEY.adA); H.key = 'ad'; H.keyDay = today(); H.store(); await c.think(KEY.wait, ['Tomorrow, then']); }
  async meet(c) { await tell(c, KEY.meet, this.tools('stranger', { who: i => i })); const f = T.f; if (f.keygiven) return this.give('stranger'); if (f.keylater) { delete f.keylater; H.keyDay = today() + 6; } else { delete f.keykept; H.key = ''; } T.store(); H.store(); }
  give(how) { const h = this.o.game.home; h?.takeItems?.(); h?.takePfand?.(); H.gone = 1; H.key = how; H.said = 0; H.store(); years.mark('key'); }
  async said(c, w) { const K = KEY.said, a = await c.ask(K.ask.replace('Fifteen', lives.word()), K.a, w); await c.ask(a === 2 ? K.none : K.yes, ['Goodbye, Herr Brandt'], w); H.said = 1 + a; H.store(); }
  /** At the front door of what is no longer your flat. */
  async ring(c) { await tell(c, [KEY.ring], this.tools('stranger', { who: () => null })); }
  // ── New Year's Eve ── the real one, from eleven in the evening on the clock of the game
  newYear() { return this.on && (season.md === 1231 && (hour() >= 23 || hour() < 4) || season.md === 101 && hour() < 2); }
  midnight() { const h = hour(); return h < 4 ? h * 3600 : -1; }
  roof() {
    const me = this, y = season.year + (season.md === 1231 ? 1 : 0), who = ['brandt', 'ilse', 'paule', 'ahrens', 'loos', 'detlef', 'tobi', 'lea', 'aylin', ...(this.o.life.tales?.gone ? [] : ['miro']), 'deniz', ...(this.has('reinhold') ? ['reinhold'] : T.f.known ? ['annika'] : ['new1'])]; this.go(M => new M.Roof({ midnight: () => me.midnight(), spots(r) {
      const W = M.stand(r, who.map(k => PEOPLE[k])), w = k => W[who.indexOf(k)] || null; r.spot(0.2, 0.5, -0.5, () => (H.roof.includes(y) ? 'The bucket' : '🥄 Hold the spoon'), () => r.play(async c => {
        if (H.roof.includes(y)) return void await c.think('Your lump lies on the rim of the bucket. From this side it looks like nothing at all.', ['Leave it']); await tell(c, [ROOF.hi], me.tools('brandt', { who: () => w('brandt') })); const L = ROOF.read.filter(q => q[0] && me.has(q[0]) && w(q[1])), rest = ROOF.read.filter(q => !q[0] && w(q[1])); for (const [, k, t] of [...L, ...rest].slice(0, 5)) await c.ask(t, ['Turn it round'], w(k)); if (me.midnight() < 0 && hour() >= 23.5 || me.midnight() >= 0 && me.midnight() < 3600) await c.ask(ROOF.count, ['SIX!'], w('loos')); await c.ask(ROOF.end, ['Happy New Year'], w('brandt')); H.roof.push(y); H.store(); self.feel('mood', 12); for (const k of ['ilse', 'brandt', 'lea', 'paule', 'deniz']) bond(k, 1); years.mark('roof'); note(`🥄 ${ROOF.keep}`);
      }, w('brandt')), 3); for (const k of ['ilse', 'lea', 'miro', 'paule']) if (w(k)) r.say(w(k), `Talk to ${PEOPLE[k].name}`, c => c.ask({ ilse: H.roof.length ? '“Last year you had one glove,” says Ilse. “Now you have a lump.”' : '“From here one could see the Centrum,” says Ilse. “Now one sees that one cannot see it.”', lea: '“Nobody can afford that light,” says Lea and holds her hand up to it.', miro: '“There is a rocket in my ice cream freezer,” says Miro. “I am only asking once.”', paule: '“They leave the bottles standing everywhere tonight,” says Paule. “Tomorrow is my Christmas.”' }[k], ['Cheers'], w(k)));
    } }), 'The roof');
  }
  // ── Every moment ──
  news() { return NEWS.filter(n => this.has(n[0])).map(n => [n[1], n[2]]); }
  update(dt, x, z) {
    this.x = x; this.z = z; for (const s of this.stands) s.update(dt, x, z); if ((this.t -= dt) > 0) return; this.t = 1; if (!H.d0) { H.d0 = Math.max(1, today()); H.store(); } if (!this.on) return; const d = this.day(), f = T.f; if (d >= 7) rooms();
    // he rang on four evenings, and you were somewhere else
    if (H.done.evening === undefined && d >= this.arrives() + 4 && !f.reinhold) { flag('reinhold', 'absent'); this.done('evening'); H.last.rein = today(); regie.ask({ id: 'house:absent', channel: 'mail', group: 'town', who: 'reinhold', days: 9 }); } if (f.reinhold === 'rudow' && clock.weekday === 3 && hour() >= 18 && H.rud < 8 && H.last.rud !== today()) { H.last.rud = today(); H.rud++; H.store(); regie.ask({ id: `house:rud${H.rud}`, channel: 'mail', group: 'town', who: 'reinhold', days: 1 }); }
    if (H.done.wash === undefined && H.done.peg === undefined && d >= 48 && f.sale && !f.vote) { flag('vote', this.vote()); this.done('peg'); this.done('wash'); }
    if (H.done.wash === undefined && H.done.peg !== undefined) this.done('wash');
    // what is missing for the court, the house finds by itself; whoever never comes to the garage is told later
    if (f.vote === 'wood' && !f.plan && H.done.wash !== undefined && this.since('wash') >= 9 && !f.alive) { f.plan = 1; T.store(); this.done('plan0'); this.done('wuttke'); } if (this.has('plan') && this.since('plan0') >= 6 && H.last.paper !== today()) { const p = Object.keys(PAPERS).find(q => !f[q]); H.last.paper = today(); H.store(); if (p) this.paper(p); }
    if (this.has('notice') && this.since('notice') >= 12 && !H.fun) { if (!f.heir) flag('heir', this.has('living') ? 'reinhold' : 'me'); H.fun = clock.dayNumber + 2; H.store(); this.o.life.funeral?.invite(); }
    // a landlord nobody asked, and the bed you always have
    if (!H.end && !this.waiting() && (d >= 60 && H.done.sale !== undefined || H.done.funeral !== undefined && this.since('funeral') >= 1 || d >= 75)) this.finish(this.which()); if (H.gone && !this.other()) { H.gone = 0; H.key = ''; H.store(); note('🔑 The key with earth on it lies in your letter box again. “She has moved in with somebody. The plant stayed. B.”'); }
  }
  letter(r) { const id = String(r.id); if (id === 'house:absent') { send('reinhold', ABSENT[0], { key: id, name: 'Reinhold Sommer' }); return true; } if (id.startsWith('house:rud')) { send('reinhold', ABSENT[H.rud % 2 ? 1 : 2], { key: id, name: 'Reinhold Sommer' }); return true; } return !!this.o.life.funeral?.letter(r); }
  onMap() {
    const L = []; if (!this.on) return L; if (H.key === 'ad') { const p = this.near(['Hauptbahnhof', 'S5', 6, 1]); if (p) L.push({ k: 'people', name: 'Somebody for the flat', x: p[0], z: p[1], icon: 'person', label: 'Hauptbahnhof, 8:00 to 22:00', shut: !(hour() >= 8 && hour() < 22) }); } if (this.has('plan') && !T.f.p_garden) L.push({ k: 'people', name: 'Paule', x: 150, z: -870, icon: 'person', label: 'His vote in the garden council' });
    const w = BY.wuttke; if (H.done.wash !== undefined && this.vote() === 'wood' && !T.f.plan && !T.f.alive) { const p = this.place(w); L.push({ k: 'people', name: 'Herr Wuttke', x: p[0], z: p[1], icon: 'person', label: 'In front of the Bürgeramt, Mon to Fri until 16:00', shut: !inTime(w.when) }); } return L;
  }
  status() { return { ...H, day: this.day(), on: this.on, vote: this.vote(), ready: ALL.filter(s => this.ready(s)).map(s => s.id) }; }
}
const BY_SOMMER = new Set(['teresa', 'volker', 'hajo']), flag2 = k => { const n = T.f[k] || 0; flag(k, n + 1); return n; };
export { ALL };
