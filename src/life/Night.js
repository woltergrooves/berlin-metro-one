// Berlin Life — life/Night: records, parties without an address, and a collective of your own (roadmap 41). The dj career itself is `music` in data/careers.js; the evenings of the collective take place in life/Bar.js, like Zora's.
//   records    the shop Rille & Sohn, the crates at every flea market, any record bought in a bookshop: from now on each one is a copy of its own (state/Goods.js). On Saturday they swap in the shop
//   parties    eight houses with a grey door. Nothing on the map, no arrow: people know a bit each (town.clue), and you can follow the bass. At the door it matters who told you
//   the crew   six people whom you meet in there again and again. When two of them like you, one of you says it aloud. Then: a name, a poster, crates under the viaduct, a cellar, and one day the boiler house
// Words: data/nightlife.js, data/records.js · memory: state/Goods.js, state/Crew.js, state/Town.js (clues). Not coming, saying no and walking out never cost anything.
import { THREE, Stand, Talker, bond, euro, note } from './Talk.js';
import { Fronts } from './Fronts.js';
import { send } from './mail.js';
import { drawPoster } from './poster.js';
import { Kit } from '../street/RoomKit.js';
import { Booth } from '../districts/friedrichshain/music.js';
import { regie } from '../systems/Regie.js';
import { chance, dice, look } from '../state/Chance.js';
import { clock } from '../state/Clock.js';
import { crew } from '../state/Crew.js';
import { goods, STATE } from '../state/Goods.js';
import { high } from '../state/High.js';
import { later, opens } from '../state/Hours.js';
import { self } from '../state/Self.js';
import { town } from '../state/Town.js';
import { work } from '../state/Work.js';
import { years } from '../state/Years.js';
import { CIRCLE } from '../data/evenings.js';
import { DIG, SHOP, SWAP } from '../data/records.js';
import { AFTER, CREW, DOOR, INK, INSIDE, MEET, MOTIF, NAMES, PARTIES } from '../data/nightlife.js';

const RILLE = { id: 'rille', door: [1899.93, 3649.84, -0.69], name: 'RILLE & SOHN', sub: 'Schallplatten · Ankauf · Tausch am Samstag', col: '#7a2f22', sign: '#e8d9b4', ink: '#7a2318' }, WHEN = [[1, 12, 62, 24, 40]], VIADUCT = [2152, 2126, 0.4], DAY = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
/** The rooms for a night of your own, as one says them, and how many fit in. The first three are the halls of data/bar.js. */
export const PLACES = [['The cellar under Nachttarif', 60], ['The coach house behind it', 140], ['The old laundry', 300], ['The boiler house', 500]];
const LIKE = 3, of = (L, ...k) => L[Math.floor(chance(...k) * L.length) % L.length], cid = id => 'crew:' + id, out = ([x, z, a], d) => [x + Math.sin(a) * d, z + Math.cos(a) * d], short = g => `${goods.type(g.t).n} · ${STATE[g.c][0].split(',')[0].toLowerCase()}`, fit = (t, n = 62) => (t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t);
let R = null, B = null, asked = false; const rooms = () => { if (!asked) { asked = true; Promise.all([import('./musicrooms.js'), import('./barrooms.js')]).then(([a, b]) => { R = a; B = b; }).catch(e => { console.warn('[Night] rooms', e?.message || e); setTimeout(() => { asked = false; }, 6000); }); } return R && B; };
export class Night {
  constructor(o) {
    this.o = o; this.t = 0; this.live = new Map(); this.in = null; this.root = new THREE.Group(); this.root.name = 'LifeNight'; o.city.root.add(this.root); this.kit = new Kit(this.root); this.booth = new Booth();
    this.fronts = new Fronts(o, [{ ...RILLE, map: { icon: 'note', open: () => opens(WHEN).open, label: () => `Records, washed. On Saturday they swap · ${opens(WHEN).text}` } }]);
    this.stands = PARTIES.map((p, i) => new Stand(o.life2, { id: 'raum-' + p.id, title: 'A grey door', high: 1.5, k: ['m_parka', 'm_hoodie', 'f_club', 'm_club'][i % 4], seed: 9520 + i, vanish: true, label: () => (this.night(p).back ? DOOR.back.replace(/[“”]/g, '') : 'Say good evening'), talk: c => this.door(c, p) }, () => [...out(p.door, 1.5).map((v, k) => v + (k ? -1 : 1) * Math.sin(p.door[2] + (k ? 0 : Math.PI / 2)) * 1.1), p.door[2], 1], () => { const e = town.by('raum:' + p.id); return !!e && town.open(e); }, 80));
    this.stands.push(new Stand(o.life2, { id: 'crew', get title() { return crew.name; }, high: 1.5, stayNear: 6, reach: 3, label: () => 'Sit down with them', get cast() { return crew.members.slice(0, 4).map((m, i) => ({ k: m.k, seed: m.seed, name: m.n, at: [[-0.9, 0.1], [0.9, 0.2], [-0.2, 1.4], [1.3, 1.5]][i], face: [1.1, -1.2, 3.0, -2.4][i], still: true, sit: i < 3, seat: 0.32, chat: i === 1 })); }, props: () => [['kisten', 0, -0.7], ['thermos', 0.1, 0.4], ['bier', 0.4, 0.7], ['plakat', 1.9, -0.6, -0.5, crew.data]], talk: c => this.meet(c) }, () => VIADUCT, () => crew.on && town.hour > 17.4 && town.hour < 22 && !this.o.life?.bar?.on, 90));
  }
  /** What has happened at this door tonight. */
  night(p) { if (this.n !== town.night) { this.n = town.night; this.doors = {}; } return (this.doors[p.id] ||= {}); }
  // ── Records ──
  /** Through a crate, one sleeve after the other. place: which one · o: { dear, n, only } */
  async dig(c, place, o = {}, w = null) {
    const L = goods.crate(place, o.n || 5, o); if (!L.length) return void await c.think(DIG.none, ['Next time']); await c.think(of(DIG.hi, place, 'hi'), ['Go on']); clock.pass(10); for (const g of L) {
      const q = goods.type(g.t), i = await c.think(`${goods.name(g)}. ${q.line}. ${goods.how(g)}`, [`Take it · ${euro(g.price)}`, 'The next one', 'That is enough']); if (i === 2) return; if (i) continue; if (!c.pay(g.price, 'a record')) { await c.think(DIG.poor, ['The next one']); continue; }
      goods.taken(place, g.k); goods.add(g.t, { c: g.c, sc: g.s, from: o.where || place, paid: g.price }); years.mark('crate'); self.feel('mood', 2); await c.think(of(DIG.got, g.t, 'got'), ['Go on']);
    } await c.think(DIG.none, ['Next time']); void w;
  }
  /** One for one, once a day with everybody. key: who */
  async swap(c, key, name, w = null) {
    const D = goods.data, S = (D.sw ||= {}), ask = (t, a) => c.ask(t, a, w, name); if (S[key] === clock.livedDay) return void await ask(SWAP.done, ['Until tomorrow']); const mine = goods.of('record'); if (!mine.length) return void await ask(SWAP.none, ['I will']);
    const r = dice(`swap ${key}`, 'record'), all = goods.types('record').filter(q => !goods.has(q.id)), t = r.of(all.length ? all : goods.types('record')), g = { t: t.id, c: 1 + Math.floor(r() * 3), s: Math.floor(r() * 16) }, v = goods.worth(g); if (await ask(of(SWAP.ask, key, 'ask').replace('{b}', goods.name(g)).replace('{how}', goods.how(g)), ['What would you take for it?', 'Not today'])) return;
    let L = [...mine].sort((a, b) => Math.abs(goods.worth(a) - v) - Math.abs(goods.worth(b) - v)).slice(0, 4); for (let n = 0; n < 2 && L.length; n++) { const i = await ask(`${t.line}. ${n ? '“Something else, perhaps?”' : '“And what do you give?”'}`, [...L.map(q => fit(short(q))), 'I keep mine']); if (i >= L.length) return; const m = L[i]; if (goods.worth(m) < v * 0.82) { await ask(of(SWAP.no, key, `no${n}`), ['Hm']); L = L.filter(q => q !== m); continue; } S[key] = clock.livedDay; goods.drop(m.i); goods.add(g.t, { c: g.c, sc: g.s, from: name || 'a swap', paid: m.paid }); years.mark('swapped'); self.feel('mood', 3); self.train?.('talk', 1); return void await ask(of(SWAP.yes, key, 'yes'), [fit(`Under the arm: ${t.n}`)]); }
  }
  /** A record bought in a shop with books (Places.js): from now on it is a certain one. */
  bought(p, cents) { const L = goods.types('record').filter(q => q.worth > 1100 && q.worth < 2700), g = goods.add(of(L, `${p.name} ${goods.data.n}`, 'bought').id, { c: 3, from: p.name, paid: cents }); years.mark('crate'); setTimeout(() => note(`💿 ${goods.name(g)}`), 900); return true; }
  /** The yellow button at a stall with records (CityFairs.js). */
  flea(name, x, z) { const T = this.talker(); if (T.on) return; const [a, b] = this.o.at(); this.from = [a, b]; T.play(c => this.dig(c, `${name} ${Math.round(x)}`, { n: 5, dear: 0.85, where: name })); }
  talker() { return (this.street ||= new Talker({ parent: this.o.city.root, reach: 0, where: 'On the street', src: 'records' })); }
  // ── Rille & Sohn ──
  get sat() { return clock.weekday === 5; }
  shop() {
    if (!rooms()) return void note('The door bell hangs a little. In a moment'); const s = CREW[Math.floor(chance('rille', 'swap', Math.floor(clock.dayNumber / 7)) * CREW.length)]; this.o.enter(() => new R.Rille({ swap: this.sat ? s : null, spots: r => {
      const D = goods.data; r.say(r.keeper, () => (D.hart ? 'Talk to Hartmut' : 'Say hello'), async c => { if (!D.hart) { D.hart = 1; goods.store(); await c.ask(SHOP.hi[0], SHOP.hi[1], r.keeper); return void await c.ask(SHOP.sat, ['I will remember'], r.keeper, 'Hartmut'); } const i = await c.ask(of(SHOP.again, 'rille', 'again'), ['Tell me something', 'What is on tonight?', 'I am only looking'], r.keeper); if (i === 0) { D.hk = (D.hk || 0) + 1; goods.store(); await c.ask(SHOP.talk[(D.hk - 1) % SHOP.talk.length], ['Go on'], r.keeper); } if (i === 1) await this.word(c, 'Hartmut', r.keeper); });
      r.spot(-r.W / 2 + 0.7, 1, -0.6, 'Sorted', () => r.play(c => this.dig(c, 'rille left', { n: 6, dear: 1.12, where: RILLE.name })), 2.4); r.spot(r.W / 2 - 0.7, 1, -0.6, 'Honest', () => r.play(c => this.dig(c, 'rille right', { n: 6, dear: 0.9, where: RILLE.name })), 2.4);
      r.spot(0.85, 1.2, -3.2, () => (goods.of('record').length ? 'Listen to one of yours' : ''), () => { const L = goods.of('record'), g = L[Math.floor(look() * L.length)]; clock.pass(8); self.feel('mood', 1); note(`🎧 ${goods.type(g.t).n}. ${goods.type(g.t).line}`); }, 2); if (r.guest) r.say(r.guest, `Swap with ${s.n}`, async c => { this.know(s); await this.swap(c, cid(s.id), s.n, r.guest); });
    } }), RILLE.name, this.fronts.door('rille'));
  }
  /** Somebody knows something about tonight: a piece of a party, or a place that everybody knows. */
  async word(c, who, w = null) { const q = town.clue(who); if (q) { this.o.life?.town?.hint(); return void await c.ask(q, ['I have heard nothing'], w, who); } const e = town.pick(...this.o.at(), { soon: 9, name: who }); if (!e) return void await c.ask('“Tonight? Tonight I listen to side B.”', ['Also good'], w, who); town.hear(e, who); this.o.life?.town?.hint(); await c.ask(town.fill(e.say, e), ['Good to know'], w, who); }
  // ── The grey door ──
  build(p) {
    const k = this.kit, g = new THREE.Group(), [x, z, a] = p.door, steel = k.c('#5d6468', 0.5, 0.4), b = new THREE.Group(); g.position.set(x, 0.1, z); g.rotation.y = a; k.box(k.c('#8d8a82', 0.9), 1.5, 2.45, 0.1, 0, 1.22, 0.04, b); k.box(steel, 1.12, 2.18, 0.07, 0, 1.09, 0.1, b); for (const y of [0.4, 1.1, 1.8]) k.box(k.c('#50575b', 0.5, 0.4), 1.0, 0.05, 0.02, 0, y, 0.14, b); k.box(k.c('#c9ccd0', 0.3, 0.8), 0.05, 0.3, 0.07, 0.42, 1.08, 0.17, b); k.box(k.c('#2a2d31', 0.6), 0.2, 0.14, 0.2, 0, 2.62, 0.16, b); k.bake(b); g.add(b); const m = new THREE.MeshBasicMaterial({ color: '#ff3a2a' }), l = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), m); l.position.set(0, 2.5, 0.2); g.add(l); g.userData = { l, m }; this.root.add(g); this.live.set(p.id, g);
  }
  drop(id) { const g = this.live.get(id); if (!g) return; g.removeFromParent(); g.traverse(q => { if (q.isMesh && q.geometry !== this.kit.unit) q.geometry.dispose(); }); g.userData.m.dispose(); this.live.delete(id); }
  async door(c, p) {
    const e = town.by('raum:' + p.id), n = this.night(p), k = town.clues(p.id), D = DOOR; if (!e) return; if (n.in) { await c.ask(D.yes.replace('{n}', self.name || 'You'), ['Thank you'], 0); return this.go(p); } const who = [...new Set(k?.[1] || [])].slice(-2), A = [...who.map(q => [D.me.replace('{n}', q), 'who', q]), [D.bass, 'bass'], [D.all, 'all'], [D.sorry, 'end']], q = A[await c.ask(n.back ? D.back : of(D.hi, p.id, 'door', town.night), A.map(a => a[0]), 0)];
    if (q[1] === 'end') return void await c.ask(D.bye, ['Good night'], 0); if (q[1] === 'all') { n.back = 1; return void await c.ask(D.no, ['Round the block, then'], 0); } n.in = 1; town.hear(e, who[0] || ''); await c.ask(q[1] === 'who' ? D.yes.replace('{n}', q[2]) : D.honest, ['In'], 0); this.go(p);
  }
  go(p) { if (!rooms()) return void note('The door sticks. Lean on it once more'); const e = town.by('raum:' + p.id); this.in = { p, did: {}, e }; setTimeout(() => this.o.enter(() => new B.Cellar({ hall: p.hall, act: p.act, came: Math.round(p.hall.cap * (0.62 + 0.36 * chance(p.id, 'full', town.night))), where: p.n, src: 'party', quiet: true, spots: r => this.party(r, p), tick: () => this.sound(true) }), p.n, { x: out(p.door, 1.3)[0], z: out(p.door, 1.3)[1], yaw: p.door[2] }), 60); }
  /** Who of the six is there: the same for a friend. */
  here(p, n = town.night) { return CREW.filter(m => m.at.includes(p.id) && !(crew.on && crew.data.L.includes(m.id) && chance(m.id, 'home', n) < 0.4)).sort((a, b) => chance(a.id, p.id, n) - chance(b.id, p.id, n)).slice(0, 2); }
  party(r, p) {
    const { W, D } = p.hall, I = this.in, T = this.o.life?.town, first = !(town.data.been['raum:' + p.id] || 0); town.data.been['raum:' + p.id] = (town.data.been['raum:' + p.id] || 0) + 1; town.step(p.n.replace(/^(The|A) /, t => t.toLowerCase())); years.mark('raum');
    const P = this.here(p).map((m, i) => [m, r.person({ x: (i ? 1 : -1) * (W / 2 - 1), z: i ? -D * 0.02 : D * 0.16, yaw: i ? -1.4 : 1.4, kind: m.k, seed: m.seed, name: m.n })]), ck = Object.keys(CIRCLE), k = ck[Math.floor(chance(p.id, 'circle', town.night) * ck.length)], q = CIRCLE[k], w = r.person({ x: -W / 2 + 2.9, z: D / 2 - 2.6, yaw: 2.4, kind: q.k, seed: q.seed, name: q.n });
    for (const [m, u] of P) r.say(u, () => (this.known(m) ? `Talk to ${m.n}` : 'Say something to them'), c => this.talk(c, m, u, P)); r.say(w, () => (this.o.life2()?.person?.('night:' + k)?.met ? `Talk to ${q.n}` : 'Say hello'), async c => { const E = this.o.life2(), me = E?.person?.('night:' + k) || { met: 0, k: {} }, t = T ? await T.circle({ ...c, ask: (x, a) => c.ask(x, a, w) }, k, q, me, 'night:' + k) : '“Later,” they shout.'; if (await c.ask(t, ['Back to the floor', INSIDE.next.replace(/[“”]/g, '')], w) === 1) await this.word(c, q.n, w); });
    p.does.forEach((d, i) => r.spot((i ? 1 : -1) * W * 0.2, 1.3, i ? D * 0.06 : -D * 0.04, () => (I.did[i] || r.talker.on ? '' : d.a), () => { I.did[i] = 1; clock.pass(d.m); for (const v of ['mood', 'smarts']) if (d[v]) self.feel(v, d[v]); if (d.rep) this.o.life2()?.rep(d.rep); if (/Dance/.test(d.a)) self.did?.('dance'); r.play(c => c.think(d.t, ['Go on'])); }, 2.6));
    r.spot(-W / 2 + 1.5, 1.3, D / 2 - 1.8, () => (r.talker.on ? '' : `Something from the bar · ${euro(300)}`), () => { if (globalThis.BerlinStreet?.charge(300, 'a beer', { where: p.n, src: 'party' }) ?? false) { high.drink('sterni'); clock.pass(5); self.feel('mood', 1); note('🍺 In a jam jar. It is not a concept, they have no glasses'); } }, 2);
    r.spot(0, 1.5, -D / 2 + 3.9, () => (r.talker.on || I.did.play || !goods.of('record').length ? '' : 'Put on one of yours'), () => r.play(c => this.play(c, p, P)), 2.6); setTimeout(() => { if (this.in === I) r.play(c => c.think(p.hi, [first ? 'So this is it' : 'Back again'])); }, 700);
  }
  /** One of your own records, in a room full of people whom you do not know. */
  async play(c, p, P) { const L = [...goods.of('record')].sort((a, b) => b.day - a.day || goods.worth(b) - goods.worth(a)).slice(0, 4), i = await c.think(of(INSIDE.play, p.id, 'play', town.night), [...L.map(g => fit(goods.type(g.t).n)), 'Not tonight']); if (i >= L.length) return; const g = L[i]; this.in.did.play = 1; clock.pass(6); self.feel('mood', 6); this.o.life2()?.rep(2); for (const [m] of P) { this.know(m); bond(cid(m.id), 1); } years.mark('needle'); document.dispatchEvent(new CustomEvent('berlin-did', { detail: { role: 'dj' } })); await c.think(`${goods.type(g.t).n}. ${of(INSIDE.played, g.t, 'played', town.night)}`, ['Look at the floor']); }
  known(m) { return !!this.o.life2()?.person?.(cid(m.id))?.met; }
  know(m) { const p = this.o.life2()?.person?.(cid(m.id)); if (p) { p.met = 1; p.who = m.n; p.last = clock.dayNumber; } return p; }
  /** Figure and name for a friend whom you meet somewhere else (life/Town.js). */
  face(id) { const m = crew.who(String(id).slice(5)); return m ? { k: m.k, seed: m.seed, name: m.n } : null; }
  async talk(c, m, w, P = []) {
    const met = this.known(m), me = this.know(m) || { k: {} }, K = (me.k ||= {}), ask = (t, a) => c.ask(t, a, w, m.n); if (!met) { await c.ask(m.hi[0], m.hi[1], w, ''); bond(cid(m.id), 1); K.d = clock.livedDay; } if (K.d !== clock.livedDay) { K.d = clock.livedDay; bond(cid(m.id), 1); }
    const b = bond(cid(m.id)), A = [['Go on', 0], [INSIDE.next.replace(/[“”]/g, ''), 1], ['Do you swap?', 2]]; K.t = (K.t || 0) + 1; const n = A[await ask(m.talk[(K.t - 1) % m.talk.length], A.map(a => a[0]))][1]; if (n === 1) return this.word(c, m.n, w); if (n === 2) return this.swap(c, cid(m.id), m.n, w);
    if (crew.on || b < LIKE) return; const o = CREW.find(q => q.id !== m.id && this.known(q) && bond(cid(q.id)) >= LIKE); if (!o) return void await ask(m.join, ['I will think of you']); if (crew.data.no === clock.livedDay) return; const say = t => t.replace(/\{a\}/g, m.n).replace(/\{b\}/g, o.n);
    if (await ask(say(MEET.spark[0]), MEET.spark[1])) { crew.data.no = clock.livedDay; crew.store(); return void await ask(say(MEET.no), ['Next week, then']); } await this.found(c, [m, o, ...P.map(q => q[0]).filter(q => q !== m && q !== o && bond(cid(q.id)) >= LIKE)], w, say);
  }
  async found(c, L, w, say) {
    const ask = (t, a) => c.ask(t, a, w, L[0].n); let N = [...NAMES].sort((a, b) => chance(a, 'name', 0) - chance(b, 'name', 0)), name = ''; await ask(say(MEET.name), ['Something with a door in it']); for (let i = 0; !name; i = (i + 3) % (NAMES.length - 1)) { const V = [0, 1, 2].map(k => N[(i + k) % N.length]), j = await ask('“How about …”', [...V, MEET.name2.replace(/[“”]/g, '')]); name = V[j] || ''; }
    await ask(MEET.named.replace('{n}', name), ['Say it once more']); const q = await this.look1(c, w, L[0].n); crew.found(L.map(m => m.id), name, ...q); years.mark('crew'); self.feel('mood', 8); for (const m of L) bond(cid(m.id), 1); await ask(MEET.done.replace('{n}', name), ['See you under the viaduct']); note(`🎶 ${name}. You meet in the evening under the viaduct at Schlesisches Tor`);
  }
  async look1(c, w, n) { const m = await c.ask(MEET.poster, MOTIF.map(q => q[1][0].toUpperCase() + q[1].slice(1)), w, n), i = await c.ask(MEET.ink, INK.map(q => q[2][0].toUpperCase() + q[2].slice(1)), w, n); return [m, i]; }
  // ── The crates under the viaduct ──
  async meet(c) {
    const M = crew.members, a = M[0], b = M[1] || a, bar = this.o.life?.bar, S = bar?.show, say = t => t.replace(/\{a\}/g, a.n).replace(/\{b\}/g, b.n).replace(/\{n\}/g, crew.name), ask = (t, A, i = 0) => c.ask(say(t), A, i); let hi = of(MEET.hi, 'crew', 'hi', clock.livedDay); if (crew.level() === 3 && !crew.data.big) { crew.data.big = 1; crew.store(); await ask(MEET.big, ['Say that again']); } for (const m of M) this.know(m);
    for (let g = 0; g < 6; g++) {
      const more = CREW.find(m => !crew.data.L.includes(m.id) && this.known(m)), own = S?.act === 'own', A = [[own ? 'What was it again?' : MEET.plan, 'plan'], [MEET.talk, 'sit'], ...(more ? [[MEET.join.replace('{n}', more.n), 'join']] : []), ...(g ? [] : [[MEET.look, 'look']]), [MEET.go, 'end']], x = A[await ask(hi, A.map(q => q[0]), null)][1]; if (x === 'end') return;
      if (x === 'sit') { const K = crew.data; clock.pass(25); if (K.sat !== clock.livedDay) { K.sat = clock.livedDay; crew.store(); self.feel('mood', 4); for (const m of M) bond(cid(m.id), 1); } hi = of(MEET.sit, 'sit', clock.livedDay, g); continue; } if (x === 'look') { [crew.data.motif, crew.data.ink] = await this.look1(c, 0, a.n); crew.store(); hi = '“Good,” says somebody. “Then I will throw away the forty old ones. No. I will keep them.”'; continue; }
      if (x === 'join') { if (crew.data.L.length > 3) hi = MEET.full; else if (bond(cid(more.id)) < LIKE) hi = MEET.not.replace('{n}', more.n); else { crew.join(more.id); bond(cid(more.id), 1); hi = MEET.joined.replace('{n}', more.n); } continue; }
      if (S) { await ask(MEET.on.replace('{day}', DAY[((S.day - clock.dayNumber + clock.weekday) % 7 + 7) % 7]).replace('{hall}', own ? PLACES[S.hall][0] : 'Zora has that evening'), ['Good']); return; } if (!bar || !crew.ready || !work.left('promoter')) { hi = MEET.wait; continue; }
      const lv = crew.level(), H = PLACES.slice(Math.max(0, lv - 2), lv + 1), h = await ask(MEET.where, H.map(q => `${q[0]} (${q[1]})`)), d0 = bar.today + 1, wd = k => ((d0 + k - clock.dayNumber + clock.weekday) % 7 + 7) % 7, k = await ask(MEET.when, [0, 1, 2, 3].map(i => `${DAY[wd(i)]}${i ? '' : ', tomorrow'}`)), pr = await ask(MEET.price, ['€5, for everybody', '€8, as usual', '€14, it is worth it']); bar.book({ act: 'own', hall: PLACES.indexOf(H[h]), price: [500, 800, 1400][pr], day: d0 + k, up: [] }); return void await ask(MEET.set.replace('{day}', DAY[wd(k)]).replace('{hall}', H[h][0]), ['It is going to happen']);
    }
  }
  /** On the day itself, in the afternoon; and when it went on without you. Through the director, like every message. */
  letters() { const S = this.o.life?.bar?.show, m = crew.members[0]; if (!m || S?.act !== 'own' || S.day !== clock.dayNumber || S.told || clock.minute < 960) return; S.told = 1; this.o.life.bar.keep(); regie.ask({ id: `crew:${S.day}`, channel: 'mail', group: 'town', who: cid(m.id), days: 0, data: { k: 'letter' } }); }
  letter(r) { if (!String(r.id).startsWith('crew:')) return false; const f = this.face(r.who); if (f) send(r.who, AFTER[r.data.k].replace('{a}', f.name), { name: f.name }); return true; }
  missed() { const m = crew.members[0]; if (m) regie.ask({ id: `crew:miss${clock.livedDay}`, channel: 'mail', group: 'town', who: cid(m.id), days: 2, data: { k: 'missed' } }); }
  // ── The parts of Life ──
  sound(inside, d = 0) { const b = this.booth; b.house(true); if (inside) b.place(0.5, 0.92); else b.place(Math.max(0, 0.34 * (1 - d / 46)), 0.02); this.loud = 1; }
  hush() { if (this.loud) { this.loud = 0; this.booth.stop(); } }
  update(dt, x, z) {
    this.fronts.update(dt, x, z); for (const s of this.stands) s.update(dt, x, z); if (this.in) { this.in = null; this.hush(); note(INSIDE.out); } if (this.street) { const T = this.street; if (T.on && this.from && Math.hypot(this.from[0] - x, this.from[1] - z) > 2.6) T.abort(); const e = this.o.game.camera.getWorldPosition(this.eye ||= new THREE.Vector3()); e.sub(this.o.city.root.position); T.update(dt, e); }
    if ((this.t -= dt) > 0) return; this.t = 0.5; let near = null, nd = 46; for (const p of PARTIES) { const d = Math.hypot(p.door[0] - x, p.door[1] - z), g = this.live.get(p.id); if (d < 130 && !g && this.o.city.stream.loaded(p.door[0], p.door[1], 20)) this.build(p); else if (d > 160 && g) this.drop(p.id); if (d > 160) continue; const e = town.by('raum:' + p.id), on = !!e && town.open(e); if (g) g.userData.m.color.set(on ? '#ff3a2a' : '#3a2422'); if (on && d < nd) { nd = d; near = p; } if (d < 60) rooms(); }
    if (near && !this.o.drive()?.kind) this.sound(false, nd); else this.hush(); if (Math.hypot(RILLE.door[0] - x, RILLE.door[1] - z) < 90) rooms(); this.letters();
  }
  inside(dt) { if (!this.in) this.hush(); this.booth.update(dt); }
  away() { this.street?.abort(); this.hush(); }
  fresh() { goods.reload(); crew.reload(); this.in = null; this.hush(); }
  at(x, z, hold) {
    const T = this.street?.at(); if (T) return T; if (hold || this.o.busy() || this.o.drive()?.kind) return null; if (this.fronts.at(x, z)) return opens(WHEN).open ? { text: 'Go in · Rille & Sohn', fn: () => this.shop() } : { text: `Rille & Sohn · ${later(WHEN)}`, fn: () => note('In the window lies a record on a cushion. Its hole looks at you') };
    for (const p of PARTIES) { const [a, b] = out(p.door, 1); if (Math.hypot(a - x, b - z) > 1.5) continue; const e = town.by('raum:' + p.id); if (e && town.open(e)) return null; return { text: 'A grey door', fn: () => note(e && town.wait(e) > 0 && town.wait(e) < 2 ? DOOR.early : DOOR.off) }; } return null;
  }
  onMap() { return this.fronts.onMap(); }
}
export { drawPoster };
