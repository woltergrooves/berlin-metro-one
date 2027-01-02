// Berlin Life — life/Trade: buying, keeping and selling things that have a story (roadmap 43). No list to complete and nothing that tells you to sell.
//   the boxes   at every flea market; what lies in them follows from the stall and the day. The same thing is worth more in one part of the city than in another (data/collect.js, TASTE)
//   a stall     Frau Budde stands on every flea market with a list. Twelve euros, a table, eight people who stop. You can walk away from it at any time
//   an auction  Thursday evening at Zenk, half past six to nine: the yellow button is your hand
//   online      Kleinkram: one thing of yours at a time, and three of others every day (phone/WebPage.js, Call.js)
//   the shelf   at home, in every kind of flat: what you kept (Shelf.js)
// Words and people: data/collect.js · prices: state/Trade.js · models: things3d.js
import { near } from '../state/Near.js';
import { THREE, Stand, Talker, bond, euro, note } from './Talk.js';
import { send } from './mail.js';
import { Shelf } from './Shelf.js';
import { Kit } from '../street/RoomKit.js';
import { Walker } from '../people/Crowd.js';
import { regie } from '../systems/Regie.js';
import { CAREERS } from '../data/careers.js';
import { FAIRS } from '../data/fairs.js';
import { AUCTION, BUDDE, FANS, KINDS, KNOWN, NET, PLOTS, STALL, TASTE } from '../data/collect.js';
import { chance } from '../state/Chance.js';
import { clock } from '../state/Clock.js';
import { goods } from '../state/Goods.js';
import { season } from '../state/Season.js';
import { self } from '../state/Self.js';
import { CUSTOMERS, FEE, PREMIUM, SHARE, Sale, trade } from '../state/Trade.js';
import { years } from '../state/Years.js';

const of = (L, ...k) => L[Math.floor(chance(...k) * L.length) % L.length], cid = id => 'fan:' + id, fill = (t, o) => t.replace(/\{(\w+)\}/g, (m, k) => o[k] ?? m), fit = (t, n = 62) => (t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t), GUEST = ['A woman with a dog', 'A man in cycling shorts', 'Somebody with a very small child', 'A couple who do not agree', 'A student with an empty rucksack', 'A tourist from Kassel', 'An old man with a magnifying glass', 'Somebody in a wedding dress'], LOOK = ['f_long', 'm_shirt', 'f_sweater', 'm_hoodie', 'f_stripe', 'm_parka', 'm_old', 'f_club'], ZENK = CAREERS.trade.door, EVE = [1110, 1260];
let R = null, asked = false; const rooms = () => { if (!asked) { asked = true; Promise.all([import('./auctionroom.js'), import('./things3d.js')]).then(([a, b]) => { R = { ...a, ...b }; }).catch(e => { console.warn('[Trade] rooms', e?.message || e); setTimeout(() => { asked = false; }, 6000); }); } return R; };
export class Trade {
  constructor(o) {
    this.o = o; this.t = 0; this.shop = null; this.shelf = null;
    this.stand = new Stand(o.life2, { id: 'budde', title: 'The list of stalls', high: 1.6, vanish: true, reach: 3, label: () => (trade.data.n ? 'Talk to Frau Budde' : 'Ask about a stall'), cast: [{ k: BUDDE.k, seed: BUDDE.seed, name: BUDDE.n }], talk: c => this.budde(c) }, () => { const f = this.fair(), p = f && PLOTS[f.id]; return p ? [p[0] + Math.cos(p[2]) * 3.2, p[1] - Math.sin(p[2]) * 3.2, p[2], 1] : null; }, () => !!this.fair() && !this.shop, 90);
    this.buyer = new Stand(o.life2, { id: 'kleinkram-buyer', title: 'With a bag', high: 1.6, vanish: true, label: () => 'Hand it over', cast: [{ k: 'm_hoodie', seed: 9967 }], props: () => [['bags', 0.7, 0]], talk: c => this.hand(c) }, () => (trade.net ? this.o.life?.call?.near?.(trade.net.at) : null), () => !!this.due(), 105);
  }
  /** The flea market that is open near you now. */
  fair() { const [x, z] = this.o.at(), h = clock.minute / 60; return FAIRS.find(f => { const p = PLOTS[f.id]; return p && Math.hypot(p[0] - x, p[1] - z) < 260 && f.on(season, clock.weekday) && h >= f.hours[0] && h < f.hours[1]; }) || null; }
  // ── The boxes ──
  /** The yellow button at a stall full of things (CityFairs.js). */
  flea(f, x, z) { const T = this.talker(); if (T.on) return; this.from = this.o.at(); const at = `${f.id} ${Math.round(x)} ${Math.round(z)}`; T.play(c => this.dig(c, at, f.name)); }
  talker() { return (this.street ||= new Talker({ parent: this.o.city.root, reach: 0, where: 'On the flea market', src: 'trade' })); }
  async dig(c, place, where) {
    const L = goods.crate(place, 4, { kind: 'old', dear: 0.95 }); if (!L.length) return void await c.think('Nothing left in here but newspaper. You read the newspaper.', ['Next time']); await c.think(of(['A box under the table, and in it another box. The man says: “Go on. The good things are at the bottom. That is why nobody buys them.”', 'You kneel down. Everybody who really looks for something kneels at some point.', '“Everything has a price,” says the man, “I only do not know which.”'], place, 'dig'), ['Look through it']); clock.pass(8);
    for (const g of L) { const q = goods.type(g.t), i = await c.think(`${q.n}. ${q.by}, ${q.year}. ${q.line}. ${goods.how(g)}`, [`Take it · ${euro(g.price)}`, 'The next one', 'That is enough']); if (i === 2) return; if (i) continue; if (!c.pay(g.price, q.n)) { await c.think('You turn your pockets out. The man looks away, as if you had begun to undress.', ['The next one']); continue; } goods.taken(place, g.k); goods.add(g.t, { c: g.c, sc: g.s, from: where, paid: g.price }); years.mark('find'); self.feel('mood', 2); await c.think(of(['He wraps it in a page with the television programme. Tonight there was a film with trains.', 'It is yours. You do not know yet where it should go, and that is the best moment.', '“Be nice to it,” says the man. “I was not always.”'], g.t, 'got'), ['Go on']); }
  }
  // ── A stall of your own ──
  async budde(c) {
    const f = this.fair(); if (!f) return; const S = STALL, T = TASTE[f.id], ask = (t, a) => c.ask(t, a, 0, BUDDE.n), K = Object.keys(KINDS).filter(k => T[k]).sort((a, b) => T[b] - T[a]); let t = S.hi[trade.data.n ? 1 : 0]; for (let n = 0; n < 4; n++) {
      const i = await ask(t, S.a0); if (i === 2) return; if (i === 1) { t = fill(S.want, { area: T.n, best: KINDS[K[0]][0], worst: KINDS[K.at(-1)][0] }); continue; }
      if (!trade.pitch()) return void await ask(S.today, ['All right']); if (clock.minute > f.hours[1] * 60 - 45) return void await ask(S.late, ['Next time']); const all = goods.list; if (!all.length) return void await ask(S.none, ['I will begin']);
      const w = all.length < 2 ? 0 : await c.ask(S.what, S.whats, null), P = [...all].sort((a, b) => goods.worth(b) - goods.worth(a)), home = new Set(trade.data.shelf || []), L = P.filter(g => !home.has(g.i) && (w === 0 || w === 1 && goods.type(g.t).kind === 'record' || w === 2 && goods.type(g.t).kind !== 'record' || w === 3 && all.some(q => q !== g && q.t === g.t))).slice(0, 10); if (!L.length) { t = '“Of that you have nothing with you,” says Budde. She has very good eyes.'; continue; }
      if (!c.pay(FEE, 'a stall at the flea market')) return void await ask(S.poor, ['Next time']); trade.stand(); years.mark('stall'); await c.ask(fill(S.up, { n: L.length }), ['Good morning, everybody'], null); this.next = [f, L.map(g => g.i)]; return;
    }
  }
  open([f, L]) {
    if (!rooms()) return; this.close(); const [x, z, a] = PLOTS[f.id], g = new THREE.Group(), k = new Kit(g), b = new THREE.Group(), wood = k.c('#a88458', 0.85), cloth = k.c('#35506a', 0.95); g.position.set(x, 0.1, z); g.rotation.y = a; k.box(wood, 2.3, 0.04, 0.8, 0, 0.74, 0, b); for (const u of [-1.05, 1.05]) for (const v of [-0.33, 0.33]) k.box(wood, 0.05, 0.72, 0.05, u, 0.36, v, b); k.box(cloth, 2.36, 0.012, 0.86, 0, 0.768, 0, b); k.box(cloth, 2.36, 0.3, 0.012, 0, 0.62, 0.43, b); k.bake(b); g.add(b); this.o.city.root.add(g);
    this.shop = { f, g, k, x, z, a, L, m: new Map(), n: 0, sold: 0, cents: 0, t: 5, guest: null, key: `${f.id} ${clock.livedDay}`, known: chance('known', f.id, clock.livedDay) < 0.4 ? 2 + Math.floor(chance('known', 'when', clock.livedDay) * 4) : -1 }; this.lay(); regie.took('scene', { group: 'trade' }); note('🧺 Your table. Stay near it, and people will stop');
  }
  /** What still lies on the cloth. */
  lay() { const S = this.shop; for (const [i, g] of S.m) if (!S.L.includes(i)) { g.removeFromParent(); S.m.delete(i); } S.L.forEach((i, n) => { const q = goods.get(i); if (!q || S.m.has(i)) return; const c = Math.min(5, Math.ceil(S.L.length / 2)); S.m.set(i, R.thing(S.k, S.g, goods.type(q.t), (n % c - (c - 1) / 2) * 0.42, 0.775, n < c ? 0.2 : -0.18, (chance(q.t, 'turn') - 0.5) * 0.7, 1)); }); }
  close() { const S = this.shop; if (!S) return; this.shop = null; S.guest?.w.drop(); S.g.removeFromParent(); S.k.dispose(); this.street?.abort(); }
  /** People come past: one after the other they stop, and say something about your things. */
  tend(dt, x, z) {
    const S = this.shop, T = this.talker(), eye = this.o.game.camera.getWorldPosition(this.eye ||= new THREE.Vector3()); eye.sub(this.o.city.root.position); const d = Math.hypot(S.x - x, S.z - z); if (d > 9 || this.o.drive()?.kind) { note(d > 40 ? 'Frau Budde has packed up your table. The bag is with you again' : STALL.away); return this.close(); } const G = S.guest; if (G) { G.w.update(dt, eye, 60); if (G.out && (G.t -= dt) < 0) { G.w.drop(); S.guest = null; } else if (!G.out && !G.here && !G.w.target) { G.here = 1; T.play(c => this.deal(c, G), G.w, () => { if (!this.shop) return; G.out = 1; G.t = 7; G.w.to(...G.from); this.lay(); if (!S.L.length || S.n >= CUSTOMERS || clock.minute > S.f.hours[1] * 60 - 5) this.pack(); }); } return; }
    if (T.on || (S.t -= dt) > 0) return; if (S.n >= CUSTOMERS || !S.L.length || clock.minute > S.f.hours[1] * 60 - 5) return this.pack(); S.t = 6 + chance(S.key, 'pause', S.n) * 6;
    if (chance(S.key, 'wait', S.n) < 0.3 && S.quiet !== S.n) { S.quiet = S.n; return void note(fill(of(STALL.wait, S.key, 'say', S.n), { thing: goods.short(goods.get(of(S.L, S.key, 'which', S.n))) })); }
    const n = S.n++, i = of(S.L, S.key, 'pick', n), g = goods.get(i); if (!g) { S.L = S.L.filter(q => q !== i); return; } const fan = trade.fan(g), isFan = !!fan && chance(S.key, 'fan', n) < 0.42 && S.fan !== fan.id; if (isFan) S.fan = fan.id; const side = n % 2 ? 1 : -1, C = Math.cos(S.a), N = Math.sin(S.a), at = (u, v) => [S.x + u * C + v * N, S.z - u * N + v * C], from = at(side * 7.5, 3.2), w = new Walker(this.o.city.root, { x: from[0], y: 0.1, z: from[1], kind: isFan ? fan.k : LOOK[(n * 3 + clock.livedDay) % 8], seed: isFan ? fan.seed : 9970 + (n * 7 + clock.livedDay) % 60, speed: 1.35 }); w.name = isFan ? fan.n : ''; w.to(...at((n % 3 - 1) * 0.5, 1.25)); S.guest = { w, n, i, from, fan: isFan ? fan : null };
  }
  async deal(c, G) {
    const S = this.shop, A = STALL, g = goods.get(G.i); if (!g) return; clock.pass(11); const ask = (t, a) => c.ask(t, a, G.w, G.fan?.n || ''), o = { thing: goods.short(g), who: G.fan?.n || of(GUEST, S.key, 'who', G.n) }, key = `${S.key} ${G.n}`, sold = async (p, line) => { S.L = S.L.filter(q => q !== G.i); if (p) { trade.sell(G.i, p); c.earn(p, `Sold: ${o.thing}`); } else trade.sell(G.i, 0); S.sold++; S.cents += p; years.mark('sold'); self.feel('mood', p ? 2 : 6); if (line) await ask(fill(line, o), ['Goodbye']); };
    if (G.n === S.known) { const [t, B, E] = of(KNOWN.filter((_, i) => !trade.data.known.includes(i)).length ? KNOWN.filter((_, i) => !trade.data.known.includes(i)) : KNOWN, 'who', clock.livedDay); trade.data.known.push(KNOWN.findIndex(q => q[0] === t)); trade.data.known = trade.data.known.slice(-2); trade.store(); const i = await ask(fill(t, o), B); if (/yours|back/.test(B[i])) { await sold(0, ''); this.o.life2()?.rep(4, 'You gave something back'); years.mark('gave'); } else if (/price|costs/.test(B[i])) await sold(trade.offer(g, S.f.id, key), ''); return void await ask(fill(E[i], o), ['Goodbye']); }
    if (G.fan) { const me = this.o.life2()?.person?.(cid(G.fan.id)), first = me && !me.met; if (me) { me.met = 1; me.who = G.fan.n; me.last = clock.dayNumber; } await ask(first ? G.fan.first : of(G.fan.say, key, 'fan'), ['Have a look']); if (!trade.data['b' + G.fan.id] || trade.data['b' + G.fan.id] !== clock.livedDay) { trade.data['b' + G.fan.id] = clock.livedDay; trade.store(); bond(cid(G.fan.id), 1); } }
    let p = trade.offer(g, S.f.id, key, !!G.fan), t = fill(of(A.ask, key, 'ask'), { ...o, p: euro(p) }), more = true; for (;;) {
      const L = [[fill(A.a[0], { p: euro(p) }), 'yes'], ...(more ? [[A.a[1], 'more'], [A.a[2], 'tale']] : []), [A.a[3], 'no']], x = L[await ask(t, L.map(q => q[0]))][1]; if (x === 'yes') return void await sold(p, of(A.sold, key, 'sold')); if (x === 'no') return void await ask(fill(A.kept, o), ['Have a nice Sunday']); more = false;
      const q = trade.raise(p, g, S.f.id, key, x === 'tale' ? 1 : 0, !!G.fan); if (q === null) return void await ask(fill(of(A.less, key, 'less'), o), ['Well']); if (x === 'tale') self.train?.('talk', 1); const up = q > p; p = q; t = fill(x === 'tale' ? (up ? of(A.tale, key, 'tale') : A.bored) : of(A.more, key, 'more'), { ...o, p: euro(p) });
    }
  }
  pack() { const S = this.shop; if (!S) return; note(S.L.length ? fill(STALL.end, { n: S.sold || 'Nothing', p: euro(S.cents) }) : STALL.empty); this.close(); }
  // ── The auction ──
  get eve() { return clock.weekday === 3 && clock.minute >= EVE[0] && clock.minute < EVE[1]; }
  auction() {
    if (!rooms()) return void note('Somebody is carrying a grandfather clock through the door. In a moment'); const A = AUCTION, w = trade.week(), T = this, [x, z, yaw] = ZENK; this.o.enter(() => new R.Hall3({ fans: FANS, lots: () => T.queue(w), over: () => { trade.next(w); }, money: () => globalThis.BerlinStreet?.balance?.() || 0,
      won: (lot, p) => { const q = p + Math.round(p * PREMIUM / 50) * 50; if (!(globalThis.BerlinStreet?.charge(q, goods.type(lot.g.t).n, { where: 'Auktionshaus Zenk', src: 'trade' }) ?? false)) return note('Your purse says no. Rosalie looks over her glasses, and the next one gets it'); goods.add(lot.g.t, { c: lot.g.c, sc: lot.g.s, from: 'Auktionshaus Zenk', paid: q }); years.mark('hammer'); self.feel('mood', 4); note(fill(A.got, { p: euro(p), q: euro(q) })); },
      sold: (lot, p, who) => { if (!lot.own) return note(who === null ? A.back : fill(A.lost, { p: euro(p), who: who || 'the man at the back' })); trade.data.lot = (trade.data.lot || []).filter(i => i !== lot.g.i); if (!who && who !== '') { trade.store(); return note(A.unsold); } const q = p - Math.round(p * SHARE / 50) * 50; trade.sell(lot.g.i, q); globalThis.BerlinStreet?.earn(q, `Auction: ${goods.type(lot.g.t).n}`, { where: 'Auktionshaus Zenk', src: 'trade' }); years.mark('sold'); note(fill(A.sold, { p: euro(p), q: euro(q) })); },
      spots: r => { this.room = r; r.say(r.boss, () => (r.sale ? '' : 'Talk to Rosalie Zenk'), c => T.rosalie(c, r, w)); for (const p of r.folk.filter(q => q.fan)) r.say(p, () => (r.sale ? '' : `Talk to ${p.name}`), async c => { const f = p.fan, me = T.o.life2()?.person?.(cid(f.id)), first = me && !me.met; if (me) { me.met = 1; me.who = f.n; me.last = clock.dayNumber; } await c.ask(first ? f.first : of(f.say, 'zenk', f.id, w), ['Good luck'], p, f.n); }); } }), 'Auktionshaus Zenk', { x, z, yaw });
  }
  /** What still comes under the hammer this evening: five things of the house, then yours. */
  queue(w = trade.week()) { const L = trade.lots(w).map(g => ({ g, own: false, key: `${w} ${g.k}` })), M = (trade.data.lot || []).map(i => goods.get(i)).filter(Boolean).map(g => ({ g, own: true, key: `${w} own ${g.i}` })), n = trade.over(w); return [...L.slice(n), ...M].map((q, i) => ({ ...q, n: n + i + 1 })); }
  async rosalie(c, r, w) {
    const A = AUCTION, ask = (t, a) => c.ask(t, a, r.boss, 'Rosalie Zenk'); let t = of(A.hi, 'zenk', w); for (let n = 0; n < 6; n++) { const Q = this.queue(w); if (!Q.length) return void await ask(A.over, ['Good night']); const i = await ask(t, A.a); if (i === 3) return; if (i === 2) { r.begin(); return; } if (i === 0) { const b = [...Q].filter(q => !q.own).sort((a, k) => goods.worth(k.g) - goods.worth(a.g))[0]; t = b ? fill(A.good, { thing: goods.short(b.g) }) : '“Only yours are left,” says Rosalie. “I am looking forward to it.”'; continue; }
      if (trade.sent(w) >= 2) { t = A.full; continue; } const lot = (trade.data.lot ||= []), L = [...goods.list].filter(g => !lot.includes(g.i) && goods.worth(g) >= 1500).sort((a, b) => goods.worth(b) - goods.worth(a)).slice(0, 4); if (!L.length) { t = A.nothing; continue; } const k = await ask(A.bring, [...L.map(g => fit(goods.short(g))), 'Nothing after all']); if (k >= L.length) { t = A.nothing; continue; } lot.push(L[k].i); trade.send(w); t = A.bring2; }
  }
  // ── Online ──
  due() { const n = trade.net; return n && clock.dayNumber === n.day + 1 && clock.minute > 600 && clock.minute < 1200 ? n : null; }
  async hand(c) { const n = this.due(), g = n && goods.get(n.i); if (!g) { trade.gone(); return; } const o = { thing: goods.short(g), p: euro(n.p) }, i = await c.ask(fill(NET.meet[0], o), NET.meet[1].map(t => fill(t, o))); trade.gone(); if (i) return void await c.ask(NET.kept, ['Sorry']); trade.sell(n.i, n.p); c.earn(n.p, `Kleinkram: ${o.thing}`); years.mark('sold'); await c.ask(NET.took, ['Goodbye']); }
  /** For the browser: put thing i online → what it says. */
  put(i) { const at = near.station(`net:${i}:${clock.dayNumber}`, { from: 300, to: 1900, days: 9 }) || of(['Alexanderplatz', 'Rosenthaler Platz', 'Kottbusser Tor', 'Senefelderplatz', 'Hermannplatz', 'Warschauer Straße', 'Zoologischer Garten'], 'net', i, clock.dayNumber), n = trade.put(i, at); return n ? fill(NET.on, { thing: goods.short(goods.get(i)) }) : ''; }
  /** What private people are getting rid of today: [{ …crate thing, who, text }] */
  net() { return goods.crate('kleinkram', 3, { kind: 'old', dear: 1.05 }).map((g, i) => ({ ...g, who: NET.who[(i * 2 + clock.dayNumber) % 6], text: NET.text[(i + clock.dayNumber) % 6] })); }
  async pickup(c, d) { const q = goods.type(d.g.t), i = await c.ask(`“${q.n}. ${euro(d.price)}, as written.” It is wrapped in a towel with a palm tree. ${goods.how(d.g)}`, [`Pay ${euro(d.price)}`, 'I have changed my mind']); if (i) { await c.ask('The towel goes back round it. “I had already said goodbye,” says the seller.', ['Sorry']); return true; } if (!c.pay(d.price, q.n)) return false; goods.add(d.g.t, { c: d.g.c, sc: d.g.s, from: 'Kleinkram', paid: d.price }); goods.taken('kleinkram', d.g.k, d.day); years.mark('find'); await c.ask(`“${q.line}.” The seller stands there for a moment longer than necessary. “You can keep the towel.”`, ['Thank you']); return true; }
  letter(r) { if (!String(r.id).startsWith('trade:')) return false; const n = trade.net, g = n && goods.get(n.i); if (g) send('buyer', fill(NET.mail, { thing: goods.short(g), p: euro(n.p), at: n.at }), { name: 'Kleinkram' }); return true; }
  face(id) { const f = FANS.find(q => cid(q.id) === id); return f ? { k: f.k, seed: f.seed, name: f.n } : null; }
  watch() { const n = trade.net; if (!n) return; if (!goods.get(n.i) || clock.dayNumber > n.day + 1 || clock.dayNumber === n.day + 1 && clock.minute >= 1200) { trade.gone(); return; } if (clock.dayNumber === n.day + 1 && clock.minute > 570 && !n.told) { n.told = 1; trade.store(); regie.ask({ id: `trade:${n.i}`, channel: 'mail', group: 'town', who: 'buyer', days: 0, data: {} }); } }
  // ── The parts of Life ──
  update(dt, x, z) {
    this.stand.update(dt, x, z); this.buyer.update(dt, x, z); this.shelf?.drop(); this.shelf = null; if (this.room) this.room = null; if (this.next) { if (rooms()) { const n = this.next; this.next = null; this.open(n); } } if (this.shop) this.tend(dt, x, z);
    if (this.street) { const T = this.street; if (T.on && !this.shop && this.from && Math.hypot(this.from[0] - x, this.from[1] - z) > 2.6) T.abort(); const e = this.o.game.camera.getWorldPosition(this.eye2 ||= new THREE.Vector3()); e.sub(this.o.city.root.position); T.update(dt, e); } if ((this.t -= dt) > 0) return; this.t = 1; if (this.fair() || Math.hypot(ZENK[0] - x, ZENK[1] - z) < 120) rooms(); this.watch();
  }
  inside(dt, room, eye) { if (this.shop) this.close(); if (this.shelf?.room !== room) { this.shelf?.drop(); this.shelf = null; } if (!this.shelf && !this.no?.has(room)) { if (!Shelf.fits(room)) { (this.no ||= new WeakSet()).add(room); return; } if (rooms()) this.shelf = new Shelf(room, R.thing); } this.shelf?.update(dt, eye); }
  away() { this.close(); this.street?.abort(); }
  fresh() { this.close(); goods.reload(); trade.reload(); this.next = null; this.shelf?.drop(); this.shelf = null; }
  onMap() { return [{ k: 'fun', name: 'Auction at Zenk', x: ZENK[0], z: ZENK[1], icon: 'bag', label: `Auction · ${AUCTION.open}`, shut: !this.eve }]; }
  at(x, z, hold) { const T = this.street?.at(); if (T) return T; if (hold || this.o.busy() || this.o.drive()?.kind) return null; if (this.eve && Math.hypot(ZENK[0] + Math.sin(ZENK[2]) * 1.1 - x, ZENK[1] + Math.cos(ZENK[2]) * 1.1 - z) < 1.9) return { text: 'Go in · the auction', fn: () => this.auction() }; return null; }
}
