// Berlin Life — life/Football: football as something people do together (roadmap 42). No missions: there is always a Sunday, a table in a pub and a train, and they manage without you as well.
//   the club    BSV Kanal 08, a real pitch in Kreuzberg: training Tuesday and Thursday evening, a match on Sunday from eleven that you play yourself (kick.js, Pitch.js), the canteen behind it
//   the pubs    one for Hertha, one for Union: beer, a table, people with a name; one day they ask whose you are. Two and a half hours before a home match everybody gets up and goes by train, and you walk with them (Town.follow)
//   the banner  words, picture and colours by you: it hangs in the pub, and in front of your place in the ground (banner.js, districts/outer/matchday.js)
//   away        outside Berlin only as far as the station: you bring them to the train, and late in the evening they come back and tell you how it was. The result is the real one of the league
//   the others  Samira beside you in defence is for the other club. On derby days that means coffee, and in the pub that nobody is going anywhere
// Words: data/football.js · memory: state/Club.js. Messages and scenes go through the director like everything else.
import { THREE, Stand, bond, euro, note } from './Talk.js';
import { Fronts } from './Fronts.js';
import { Kick, WID } from './kick.js';
import { Pitch } from './Pitch.js';
import { send } from './mail.js';
import { regie } from '../systems/Regie.js';
import { LENGTH, fixture } from '../districts/outer/match.js';
import { chance } from '../state/Chance.js';
import { cityClock } from '../state/City.js';
import { clock } from '../state/Clock.js';
import { club } from '../state/Club.js';
import { high } from '../state/High.js';
import { later, opens } from '../state/Hours.js';
import { self } from '../state/Self.js';
import { town } from '../state/Town.js';
import { years } from '../state/Years.js';
import { AWAY, BANNER, CANTEEN, CLUB, CLUBMAIL, COACH, CROSS, PITCH, PUB, SIDES, TEAM } from '../data/football.js';

const OPEN = [[1, 12, 10, 34, 46], [1, 12, 16, 36, 46], [1, 12, 64, 22, 36]], PUBS = [[1, 12, 31, 28, 48], [1, 12, 96, 20, 48]], DAY = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], of = (L, ...k) => L[Math.floor(chance(...k) * L.length) % L.length], cid = id => 'foot:' + id, other = k => (k === 'oly' ? 'af' : 'oly'), fill = (t, o) => t.replace(/\{(\w)\}/g, (m, k) => o[k] ?? m), KEYS = Object.keys(SIDES), uwe = { n: 'Uwe', k: 'm_parka', seed: 9917 };
let R = null, asked = false; const rooms = () => { if (!asked) { asked = true; import('./clubrooms.js').then(m => { R = m; }).catch(e => { console.warn('[Football] rooms', e?.message || e); setTimeout(() => { asked = false; }, 6000); }); } return R; };
export class Football {
  constructor(o) {
    this.o = o; this.t = 0; this.play = null; this.plan = new Pitch(null, [...CLUB.pitch, CLUB.yaw]);
    this.fronts = new Fronts(o, [{ id: 'kanal', door: CLUB.door, name: CLUB.canteen, sub: CLUB.n, col: CLUB.col, sign: CLUB.col2, ink: CLUB.col, map: { icon: 'ball', open: () => opens(OPEN).open, label: () => `${CLUB.n}. Training Tuesday and Thursday at half past six, on Sunday at eleven they play · ${opens(OPEN).text}` } }, ...KEYS.map(k => { const S = SIDES[k]; return { id: k, door: S.door, name: S.n, sub: S.sub, col: S.col, sign: S.sign, ink: S.ink, map: { icon: 'beer', open: () => opens(PUBS).open, label: () => `The pub of ${S.group}, for ${S.club} · ${opens(PUBS).text}` } }; })]);
    const at = (u, v) => this.plan.from(u, v), who = [COACH, TEAM[1], TEAM[3], TEAM[2]];
    this.stands = [new Stand(o.life2, { id: 'kanal', title: CLUB.n, high: 1.6, vanish: true, stayNear: 8, reach: 3.4, label: () => (this.done ? 'Shake hands' : club.on ? 'Say hello to the team' : 'Look over the fence'), cast: who.map((m, i) => ({ k: m.k, seed: m.seed, name: m.n, at: [[0, 0], [1.3, 0.4], [-1.2, 0.6], [2.1, -0.5]][i], face: [0, -0.9, 0.9, -1.4][i], still: true, chat: i === 1 })), talk: c => this.side(c) }, () => [...at(-6, WID + 3.4), this.plan.a + Math.PI, 1], () => !this.play && !!this.on(), 95),
      new Stand(o.life2, { id: 'fans', title: 'With a drum', high: 1.6, vanish: true, stayNear: 7, reach: 3.4, label: () => (this.trip()?.t < 0 ? AWAY.label : AWAY.back), get cast() { return (SIDES[club.side] || SIDES.oly).who.map((m, i) => ({ k: m.k, seed: m.seed, name: m.n, at: [[0, 0], [1.1, 0.5], [-1.1, 0.5]][i], face: [0, -0.8, 0.8][i], still: true, chat: i === 0 })); }, props: () => [['trommeln', 0.7, -0.8], ['sapling', -0.8, -0.8]], talk: c => this.away2(c) }, () => (SIDES[club.side] ? [...SIDES[club.side].meet, 0.6] : null), () => !!this.trip(), 95)];
  }
  // ── The club ──
  /** 'sun' · 'tue' · null: what is going on at the pitch now. */
  on() { const w = clock.weekday, m = clock.minute; return w === 6 && m >= 600 && m < 750 ? 'sun' : (w === 1 || w === 3) && m >= 1110 && m < 1230 ? 'tue' : null; }
  get week() { return club.week(); }
  get done() { return this.on() === 'sun' && !!club.data.res[this.week]; }
  face(id) { const m = [...TEAM, COACH, ...KEYS.flatMap(k => SIDES[k].who)].find(q => q.id === String(id).slice(5)); return m ? { k: m.k, seed: m.seed, name: m.n } : null; }
  known(m) { return !!this.o.life2()?.person?.(cid(m.id))?.met; }
  know(m) { const p = this.o.life2()?.person?.(cid(m.id)); if (p) { p.met = 1; p.who = m.n; p.last = clock.dayNumber; } return p; }
  async side(c) {
    const P = PITCH, on = this.on(), foe = club.foe(this.week)[0], say = t => fill(t, { o: foe, c: CLUB.n, n: self.name || 'you' }), ask = (t, a) => c.ask(say(t), a, 0, COACH.n); this.know(COACH); if (!on) return;
    if (!club.on) { if (await ask(...P.first)) return void await ask(P.look, ['See you, perhaps']); await ask(P.in, ['All right']); await ask(P.shirt, ['Put it on']); club.enter(); years.mark('club'); for (const m of TEAM) this.know(m); }
    if (on === 'sun') {
      const r = club.data.res[this.week]; if (r) { const w = r[0] - r[1]; return void await ask(of(w > 0 ? P.won : w ? P.done : P.draw, 'kubi', this.week).replace('{s}', r.join(':')), ['See you in the canteen']); }
      let t = of(P.sunday, 'sunday', this.week); for (;;) { const i = await ask(t, P.sun); if (i === 1) { t = P.who; continue; } if (i === 2) return void await ask(P.watch, ['Good']); this.next = ['sun', club.foe(this.week)]; return; }
    }
    const i = await ask(of(P.tue, 'kubi', clock.livedDay), P.tr); if (i === 3) { for (const m of [TEAM[1], TEAM[3]]) if (club.once(`hi${m.id}${clock.livedDay}`)) bond(cid(m.id), 1); return void await ask(P.hello, ['Good evening, everybody']); }
    if (club.data.last === clock.livedDay) return void await ask(P.tired, ['Good']); if (i === 0) { await ask(P.small, ['Shirts']); this.next = ['tue', ['The jumpers', '#8a8f94', club.skill * 0.97]]; return; } clock.pass(35); this.trained(); await c.ask(say(of(i === 1 ? P.run : P.shots, 'train', clock.livedDay)), ['Breathe'], null);
  }
  trained() { if (!club.trained()) return false; self.train('legs', 12); self.feel('health', 5); self.feel('mood', 3); for (const m of [TEAM[1], TEAM[2], TEAM[3]]) bond(cid(m.id), 1); return true; }
  // ── Ninety minutes in three ──
  start([kind, foe]) {
    const [n, col, k] = foe, s = club.skill, sun = kind === 'sun'; this.stop(); const pitch = new Pitch(this.o.city.root, [...CLUB.pitch, CLUB.yaw], { shirts: [CLUB.col, col], people: TEAM, short: n }); this.play = { kind, foe, pitch, week: this.week, K: new Kick({ mine: TEAM.map((_, i) => s * [1, 1.02, 0.94, 1.04, 0.98][i]), theirs: Array(6).fill(k), key: `${kind} ${this.week} ${clock.livedDay}`, half: sun ? 90 : 45 }) }; this.play.K.wait = 7; regie.took('scene', { group: 'football' }); note(PITCH.go.replace('{o}', n));
  }
  stop() { this.play?.pitch.drop(); this.play = null; }
  tick(dt, x, z) {
    const P = this.play, K = P.K, G = PITCH, [u, v] = P.pitch.to(x, z), cam = this.o.game.camera.getWorldPosition(this.eye ||= new THREE.Vector3()); cam.sub(this.o.city.root.position); if (Math.hypot(u, v) > 44 || this.o.drive()?.kind) return this.leave();
    const say = (t, a = '') => note(fill(t, { s: K.score.join(':'), o: P.foe[0], a })); let left = Math.min(dt, 0.25); while (left > 0.001) { const q = Math.min(left, 0.034); left -= q; for (const e of K.step(q, { u, v, yaw: P.pitch.yaw(this.o.game.player.yaw) })) { if (e.k === 'goal') { say(e.s ? G.goal[2] : e.i === 0 ? G.goal[0] : G.goal[1], e.i > 0 && e.i < 6 ? TEAM[e.i - 1].n : 'Somebody’s knee'); if (!e.s && e.i === 0) self.feel('mood', 4); } else if (e.k === 'save' && chance(K.t, 'save', this.week) < 0.4) say(G.save[e.s]); else if (e.k === 'half') say(G.half); else if (e.k === 'end') { say(G.end); this.finish(); return; } } } P.pitch.draw(dt, K, cam);
  }
  /** You walk away, get into a car or a house: the others finish it. */
  leave() { const P = this.play; if (!P) return; note(PITCH.left); const K = P.K; for (let i = 0; i < 9000 && !K.over; i++) { K.P[0].cool = 9; K.step(0.05, { u: -20, v: 14.5, yaw: 0 }); } if (P.kind === 'sun') club.result(P.week, [...K.score]); this.stop(); }
  finish() {
    const P = this.play, K = P.K, mine = K.by.filter(q => q[0] === 0 && q[1] === 0).length; if (P.kind === 'tue') this.trained(); else { club.result(P.week, [...K.score]); club.data.goals += mine; club.store(); years.mark('kick'); if (mine) years.mark('goal', mine); self.train('legs', 14); self.feel('health', 6); self.feel('mood', K.score[0] > K.score[1] ? 8 : 4); this.o.life2()?.rep(2); for (const m of TEAM) { this.know(m); bond(cid(m.id), 1); } } this.stop();
  }
  /** One of the team, or one of the table. */
  async chat(c, m, w, o = {}) {
    const met = this.known(m), me = this.know(m) || { k: {} }, K = (me.k ||= {}), T = t => fill(t, { n: self.name || 'you', ...o }), ask = (t, a) => c.ask(T(t), a, w, m.n); if (!met) { await c.ask(T(m.hi[0]), m.hi[1], w, ''); bond(cid(m.id), 1); K.d = clock.livedDay; } if (K.d !== clock.livedDay) { K.d = clock.livedDay; bond(cid(m.id), 1); self.feel('mood', 1); }
    K.t = (K.t || 0) + 1; if (await ask(m.talk[(K.t - 1) % m.talk.length], ['Go on', 'And where does it go on tonight?']) === 1) await this.word(c, m.n, w);
  }
  async word(c, who, w) { const e = town.pick(...this.o.at(), { soon: 6, name: who }); if (!e) return void await c.ask('“Tonight? Home, feet up, and the highlights without the sound.”', ['Also good'], w, who); town.hear(e, who); this.o.life?.town?.hint(); await c.ask(town.fill(e.say, e), ['Good to know'], w, who); }
  canteen() {
    if (!rooms()) return void note('Uwe is looking for the key. It is in his other hand'); const w = this.week, sun = clock.weekday === 6, r = sun ? club.data.res[w] : null, all = !!r || this.trainday(), L = TEAM.filter((m, i) => all || chance('canteen', m.id, clock.livedDay) < 0.42 || i === 1), upto = sun && clock.minute > 780 ? w : w - 1;
    this.o.enter(() => new R.Local({ kind: 'club', name: CLUB.canteen, wall: '#d8dcd0', col: CLUB.col, col2: CLUB.col2, host: uwe, people: L, rows: club.table(Math.max(0, upto)).map(q => ({ ...q, n: q.n || CLUB.n, own: q.i === 7 })), spots: q => {
      const C = CANTEEN; q.say(q.host, () => (club.data.uwe ? 'Talk to Uwe' : 'Say hello'), async c => { const ask = (t, a) => c.ask(t, a, q.host, 'Uwe'); let t = of(C.again, 'uwe', clock.livedDay); if (!club.data.uwe) { club.data.uwe = 1; club.store(); await ask(...C.hi); t = C.again[0]; } for (let n = 0; n < 4; n++) { const i = await ask(t, [`${C.beer[0]} · ${euro(220)}`, `${C.beer[1]} · ${euro(280)}`, ...C.beer.slice(2)]); if (i === 3) return; if (i === 2) { t = of(C.news, 'news', clock.livedDay, n).replace('{a}', L[0]?.n || 'Samira'); continue; } if (!c.pay([220, 280][i], i ? 'a sausage' : 'a shandy')) { t = '“Then on the slate. The slate is a real slate. It is from the roof.”'; continue; } clock.pass(8); if (i) self.feel('health', 1); else high.drink('sterni'); self.feel('mood', 1); t = i ? C.food : C.drink; } });
      q.folk.forEach(p => q.say(p, () => (this.known(p.who) ? `Talk to ${p.who.n}` : 'Sit down beside them'), async c => { if (p.who.id === 'samira' && await this.cross(c, p)) return; await this.chat(c, p.who, p); }));
      q.spot(-q.W / 2 + 0.6, 1.6, 1.7, C.table, () => { const T = club.table(Math.max(0, upto)), i = T.findIndex(k => k.i === 7); note(`${CLUB.n}: place ${i + 1} of 8. ${i ? `In front of you: ${T[i - 1].n}` : 'Nobody is in front of you. Take a picture'}`); }, 2.2); q.spot(-3, 1.8, -q.D / 2 + 0.6, 'The team photos', () => q.play(c => c.think(club.data.n > 2 ? C.plaque : C.photo, ['Look at the next one'])), 2.2);
      if (r && club.once(`after${w}`)) setTimeout(() => q.play(c => c.think(of(r[0] >= r[1] ? C.won : C.lost, 'canteen', w), ['Sit down with them'])), 900);
    } }), CLUB.canteen, this.fronts.door('kanal'));
  }
  trainday() { return (clock.weekday === 1 || clock.weekday === 3) && clock.minute > 1150; }
  // ── Samira ──
  async cross(c, w) {
    const q = club.data, k = club.side, ask = (t, a) => c.ask(t, a, w, 'Samira'); if (!k || !this.known(TEAM[1])) return false; const F = { c: SIDES[k].club, r: SIDES[k].rival }; if (!q.cross) { q.cross = await ask(fill(CROSS.ask[0], F), CROSS.ask[1]) ? 2 : 1; club.store(); await ask(q.cross === 1 ? CROSS.yes : CROSS.no, ['Good']); return true; }
    const d = q.derby; if (!d || d.paid || q.cross !== 1) return false; d.paid = 1; club.store(); if (d.w === 'draw') return false; bond(cid('samira'), 1); if (d.w === 'won') { self.feel('mood', 4); await ask(fill(CROSS.pay[0], { ...F, s: d.s }), CROSS.pay[1]); return true; } const i = await ask(CROSS.owe[0].replace('{s}', d.s), CROSS.owe[1]); if (i || !c.pay(280, 'a coffee for Samira')) { await ask(CROSS.none, ['All of them?']); clock.pass(20); } return true;
  }
  // ── The two pubs ──
  /** Where their people are now: 'here', 'ground', 'away'. */
  where(k) { const h = club.today(k), a = club.away(k); return h && h.t > -45 && h.t < LENGTH + 45 ? 'ground' : a && a.t > -255 && a.t < 420 ? 'away' : 'here'; }
  derby(k) { const f = fixture(cityClock.day, clock.weekday); return f && [f.home.id, f.away.id].sort().join() === 'af,oly' && (f.home.id === k || f.away.id === k) ? f : null; }
  pub(k) {
    if (!rooms()) return void note('Somebody is holding the door from inside, by accident'); const S = SIDES[k], first = !club.data.been[k], n = club.visit(k), h = club.today(k), here = this.where(k) === 'here', go = !!h && here && h.t > -175, mine = club.side === k, F = { g: S.group, r: S.rival, c: S.club, a: S.who[0].n };
    this.o.enter(() => new R.Local({ kind: 'pub', name: S.n, wall: S.wall, col: S.col, col2: S.col2, host: S.host, people: here ? S.who : [], title: S.club.toUpperCase(), banner: mine && club.banner ? { ...club.banner, side: k } : null, spots: q => {
      q.say(q.host, () => (first ? 'Say good evening' : `Talk to ${S.host.n}`), async c => {
        const ask = (t, a) => c.ask(fill(t, { ...F, a: S.host.n }), a, q.host, S.host.n); let t = first ? PUB.hi : of(PUB.again, k, clock.livedDay); for (let i = 0; i < 4; i++) { const x = await ask(t, [`${PUB.order[0]} · ${euro(300)}`, ...PUB.order.slice(1)]); if (x === 2) return; if (x === 0) { if (c.pay(300, 'a beer')) { high.drink('sterni'); clock.pass(6); self.feel('mood', 1); t = PUB.beer; } else t = '“Then water. Water is also round here.”'; continue; } const N = club.home(k); t = N ? (N[1].away.id === other(k) ? PUB.rivalday : PUB.next).replace('{o}', N[1].away.name).replace('{day}', N[0] ? (N[0] === 1 ? 'tomorrow' : 'on ' + DAY[(clock.weekday + N[0]) % 7]) : 'today').replace(/^“(\w)/, (_, z) => '“' + z.toUpperCase()) : PUB.none; }
      });
      q.folk.forEach(p => q.say(p, () => (this.known(p.who) ? `Talk to ${p.who.n}` : 'Sit down beside them'), async c => { if (await this.join(c, k, p, n, F)) return; await this.chat(c, p.who, p); })); if (!here) q.spot(-2, 0.9, 1.9, 'The empty table', () => note(this.where(k) === 'away' ? 'Three beer mats, turned over. That means: we are coming back' : 'They are at the ground. You can still hear the chairs'), 2.2);
      if (here && mine) q.spot(-2.5, 1.5, -2.9, () => (club.banner ? 'The banner' : 'A sheet on the floor'), () => q.play(c => this.paint(c, k, q.folk[1])), 2.6);
      if (go) q.spot(0.6, 1.3, 1.6, 'Everybody is getting up', () => q.play(async c => { if (await c.ask(fill(PUB.go[0], F), PUB.go[1], q.folk[0])) return void await c.ask(fill(PUB.later, F), ['All right'], q.folk[0]); await c.ask(fill(PUB.out, F), ['Go'], q.folk[0]); this.group = k; setTimeout(() => this.o.leave(), 60); }), 3);
      const t = h && h.t > LENGTH + 45 ? club.word(club.won(h.m, k)) : '', D = this.derby(k); if (t && club.once(`pub${h.m.id}`)) setTimeout(() => q.play(c => c.think(fill(of(PUB.after[t], k, clock.livedDay), { ...F, s: club.score(h.m) }), ['Stay a bit'])), 900); else if (D && here && club.once(`brawl${D.id}`)) setTimeout(() => q.play(async c => { const i = await c.ask(fill(PUB.brawl[0], F), PUB.brawl[1], q.folk[0]); await c.ask(fill(PUB.brawls[i], F), ['Drink up slowly'], q.folk[0]); this.o.life2()?.rep(i === 1 ? 1 : 3); if (i === 0) for (const m of S.who) bond(cid(m.id), 1); }), 1400);
    } }), S.n, this.fronts.door(k));
  }
  async join(c, k, w, n, F) {
    const q = club.data, ask = (t, a) => c.ask(fill(t, F), a, w, w.who.n), S = SIDES[k]; if (q.side === k || n < 2 || !this.known(w.who) || !club.once(`ask${k}${clock.livedDay}`)) return false;
    if (q.side) { if (n < 4) { await ask(PUB.other, ['Tell me']); return true; } if (await ask(...PUB.change)) return true; } else if (await ask(...PUB.join)) { await ask(PUB.thirsty, ['Cheers']); return true; }
    club.join(k); years.mark('side'); self.feel('mood', 5); for (const m of S.who) { this.know(m); bond(cid(m.id), 1); } await ask(PUB.joined, ['Put it in your pocket']); return true;
  }
  async paint(c, k, w) {
    const B = BANNER, F = { a: w?.who.n || SIDES[k].who[1].n }, had = club.banner; if (had && await c.ask(B.again, ['Yes, a new one', 'No, it is good'], w)) return; if (await c.ask(fill(B.ask[0], F), B.ask[1], w)) return; if (!c.pay(1800, 'cloth and paint')) return void await c.ask(B.poor, ['I will'], w);
    const W = B.words.map((t, i) => [t, i]).sort((a, b) => chance('banner', a[0], k) - chance('banner', b[0], k)); let words = -1; for (let i = 0; words < 0; i = (i + 3) % W.length) { const V = [0, 1, 2].map(j => W[(i + j) % W.length]), x = await c.ask(B.word, [...V.map(v => v[0]), B.word2], w); if (x < 3) words = V[x][1]; }
    const pic = await c.ask(B.pic, B.pics.map(q => q[1]), w), ink = await c.ask(B.ink, B.inks[k].map(q => q[2]), w); club.paint({ words, pic, ink }); clock.pass(120); years.mark('banner'); self.feel('mood', 6); if (w) bond(cid(w.who.id), 1); await c.ask(fill(B.done[0], F), B.done[1], null); note(`🖌 “${B.words[words]}”. It hangs in ${SIDES[k].n}, and at home matches in front of your place`);
  }
  // ── Away ──
  /** The trip that you can see something of now: leaving, or coming back. */
  trip() { const k = club.side; if (!k) return null; const a = club.away(k); if (!a) return null; const g = club.data.gave; if (a.t > -255 && a.t < -185 && g?.m !== a.m.id) return a; return a.t > 270 && a.t < 420 && !club.data.told.includes(`trip${a.m.id}`) ? a : null; }
  async away2(c) {
    const a = this.trip(), k = club.side, S = SIDES[k]; if (!a) return; const m = a.m, s = club.score(m), F = { a: S.who[0].n, o: m.home.name, s }, A = AWAY, ask = (t, x) => c.ask(fill(t, F), x, 0, S.who[0].n); for (const p of S.who) this.know(p);
    if (a.t < 0) { const L = [[A.off[1][0], 'banner'], [A.off[1][1], 'food'], [A.off[1][2], 'thing'], [A.off[1][3], 'luck']].filter(q => q[1] !== 'banner' || club.banner); let q = L[await ask(A.off[0], L.map(x => x[0]))][1]; if (q === 'food' && !c.pay(1200, 'something for the journey')) q = 'luck'; club.data.gave = { m: m.id, k: q }; club.store(); bond(cid(S.who[0].id), 1); await ask(A.gives[q], ['Have a good journey']); return void await c.ask(A.train, ['Wave'], null); }
    club.once(`trip${m.id}`); const w = club.word(club.won(m, k)), g = club.data.gave?.m === m.id ? club.data.gave.k : ''; if (!g) await ask(A.late, ['Next time']); await ask(of(A.hi[w], m.id, 'hi'), A.ask); await ask(of(A.tale[w], m.id, 'tale'), ['Go on']); if (g) await ask(A.extra[g], ['Thank you']); years.mark('away'); self.feel('mood', w === 'lost' ? 2 : 5); for (const p of S.who) bond(cid(p.id), 1); await c.ask('They go off in all directions, and from every direction you hear the same song for a while.', A.end, null);
  }
  // ── Messages ──
  mail() {
    const q = club.data, m = clock.minute; if (q.mailed === clock.livedDay) return; const send2 = (id, who, text) => { q.mailed = clock.livedDay; club.store(); regie.ask({ id: `foot:${id}`, channel: 'mail', group: 'town', who: cid(who), days: 0, data: { text } }); };
    const k = club.side, D = k && this.derby(k); if (D && m > D.kick + LENGTH + 20 && q.derby?.m !== D.id) { const w = club.word(club.won(D, k)); q.derby = { m: D.id, s: club.score(D), w }; club.store(); years.mark('derby'); if (q.cross) return void send2(`x${D.id}`, 'samira', fill(CLUBMAIL.cross[w], q.derby)); }
    const a = k && club.away(k); if (a && a.t > -420 && a.t < -262 && m > 420 && club.once(`m${a.m.id}`)) { const h = a.m.kick - 240; return void send2(`a${a.m.id}`, SIDES[k].who[0].id, `We go to ${a.m.home.name} today. Around ${Math.floor(h / 60)}:${String(h % 60).padStart(2, '0')} we stand in front of ${SIDES[k].station}. Come and wave, or do not. Late tonight we are back.`); }
    if (club.on && clock.weekday === 5 && m > 1020 && m < 1320 && q.n > 0 && club.once(`sat${this.week}`)) send2(`s${this.week}`, 'boris', of(CLUBMAIL.sat, 'sat', this.week).replace('{o}', club.foe(this.week)[0]));
  }
  letter(r) { if (!String(r.id).startsWith('foot:')) return false; const f = this.face(r.who); if (f && r.data?.text) send(r.who, r.data.text, { name: f.name }); return true; }
  // ── The parts of Life ──
  update(dt, x, z) {
    this.fronts.update(dt, x, z); for (const s of this.stands) s.update(dt, x, z); if (this.play) { this.tick(dt, x, z); if (this.play) this.o.city.life.pitch = CLUB.pitch; } else if (this.next) { const n = this.next; this.next = null; this.start(n); }
    if (this.group) { const k = this.group, S = SIDES[k], T = this.o.life?.town, e = town.by('match'); this.group = null; if (T && e) { const L = S.who.map(m => ({ id: cid(m.id), k: m.k, seed: m.seed, name: m.n })); for (const m of S.who) this.know(m); years.mark('train'); T.follow({ ...L[0], way: PUB.way }, e, null, null, L.slice(1)); } }
    if ((this.t -= dt) > 0) return; this.t = 0.8; const near = Math.hypot(CLUB.pitch[0] - x, CLUB.pitch[1] - z); if (near < 260 || this.fronts.live.size) rooms(); this.o.city.life.pitch = near < 200 && this.on() ? CLUB.pitch : null; this.mail();
  }
  away() { if (this.play) this.leave(); }
  fresh() { this.stop(); club.reload(); this.next = this.group = null; }
  at(x, z, hold) {
    const P = this.play; if (P) return { text: P.K.label(['you', ...TEAM.map(m => m.n)]), fn: () => P.K.press(), hold: true }; if (hold || this.o.busy() || this.o.drive()?.kind) return null; const p = this.fronts.at(x, z); if (!p) return null; const W = p.id === 'kanal' ? OPEN : PUBS, open = opens(W).open; return open ? { text: `Go in · ${p.name}`, fn: () => (p.id === 'kanal' ? this.canteen() : this.pub(p.id)) } : { text: `${p.name} · ${later(W)}`, fn: () => note(p.id === 'kanal' ? 'Through the window you see chairs on tables, and one ball' : 'The chairs are up. On the door: “We are at the football or asleep”') };
  }
  onMap() { return this.fronts.onMap(); }
}
