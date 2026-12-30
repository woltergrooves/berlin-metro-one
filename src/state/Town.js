// Berlin Life — Town: what is on in the city this evening, and how you got from one thing to the next (roadmap 38). No picture here: life/Town.js shows it, words and places data/evenings.js.
//   town.on(night)            everything of this evening: [{ id, what, where, x, z, from, to (hours, more than 24 = after midnight), say, g }]. It follows from day, place and weather, so a friend finds the same
//   town.open(e) · town.when(e)      is it on now · 'From nine', 'They are there now, until about two'
//   town.pick(x, z, …)        what somebody would tell you about here and now: near, soon, and not what you have heard already
//   town.hear(e, from, with)  you have heard of it (it stands in the app Today, nobody reminds you)      town.heard()
//   town.step(text)           one more stop of this night. town.trail() → the way you came, for the morning and the book of your life
// An evening belongs to the day on which it begins: until six in the morning it is still yesterday (town.night).
// Save section `town`: heard [[id, night, who told, who comes along]], clue { n: night, L: { party: [pieces, [who]] } }, trail { n: night, L: [[minute, text]] }, old [the last seven trails], been { id: times }, inv night of the last invitation, miss, sat
import { ACTS } from '../data/acts.js';
import { GATHER } from '../data/evenings.js';
import { FAIRS } from '../data/fairs.js';
import { CLUB, SIDES } from '../data/football.js';
import { PARTIES, TELL } from '../data/nightlife.js';
import { THINGS } from '../data/things.js';
import { fixture } from '../districts/outer/match.js';
import { chance } from './Chance.js';
import { cityClock } from './City.js';
import { clock } from './Clock.js';
import { hours, hhmm } from './Hours.js';
import { near } from './Near.js';
import { season } from './Season.js';
import { readSection, writeSection } from './Store.js';

let s = null; const fresh = () => ({ heard: [], trail: { n: -1, L: [] }, old: [], been: {}, inv: -9, miss: null, sat: 0 }), S = () => (s ||= { ...fresh(), ...(readSection('town') || {}) });
const EARLY = 6, WORD = ['midnight', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'noon'], word = h => { const q = Math.round(h * 2) / 2 % 24, a = Math.floor(q), n = a === 0 ? 'midnight' : a === 12 ? 'noon' : WORD[a % 12]; return q % 1 ? `half past ${WORD[a % 12 || 12] === 'noon' ? 'twelve' : WORD[a % 12]}` : n; };
/** The grounds, the ballroom and other houses that are there anyway: [name in data/things.js, what, where, how somebody tells you about it] */
const HOUSES = [
  ['Clärchens Ballhaus', 'Dancing at Clärchens', 'in Auguststraße', '“They still dance at Clärchens in Auguststraße. {when}. The mirrors have been cracked since the war, and nobody has ever looked better in them.”'],
  ['Cinema in the Hackesche Höfe', 'The late film', 'in the Hackesche Höfe', '“There is a late film in the Hackesche Höfe. {when}. Go to the one that you know nothing about.”'],
  ['Philharmonie', 'The concert at eight', 'at the Philharmonie', '“There are always tickets left at the Philharmonie. {when}. They sit in a ring there, so you can watch the others listen.”'],
];
const wdOf = night => (((clock.weekday + night - clock.dayNumber) % 7) + 7) % 7;
/** Where a thing with several places is this evening. */
const spotOf = (g, day) => (g.spots ? g.spots[Math.floor(chance(g.id, 'where', day) * g.spots.length) % g.spots.length] : [g.at[0], g.at[1], g.area, g.where]);
/** Evenings that can be anywhere: if hardly anything is on round you, two of them come to a corner near you. It is fixed for the night the first time somebody asks after three o'clock. */
const ROAM = { spaeti: ['The bench in front of the Späti', 'a bench in front of a Späti, with an awning', () => true], feuer: ['A fire in a basket', 'a fire in an iron basket', s => s.rain < 0.5 && s.temp < 16], tt: ['Table tennis in the dark', 'table tennis with lamps on their heads', s => s.rain < 0.3 && s.snowing < 0.5], kueche: ['The table in the street', 'a long table in the street with a pot on it', s => s.rain < 0.6], doener: ['The queue for one with everything', 'a queue for the best döner of the night', () => true] };
function roam(L, night, day) {
  if (night !== town.night) return; const got = near.pin(`eve:${night}`, () => { if (town.hour < 15) return null; const at = near.here(); if (!at || !near.places().length) return null; if (L.filter(e => !e.secret && Math.hypot(e.x - at[0], e.z - at[1]) < 2200).length > 2) return []; const P = near.round(at, 250, 1500), S0 = P.length > 1 ? P : near.stops(at, 200, 2600).slice(0, 6), Q = S0.length ? S0 : near.round(at, 0, 1e9).slice(0, 2); return Object.keys(ROAM).filter(id => { const g = GATHER.find(q => q.id === id), e = L.find(q => q.id === id); return g && ROAM[id][2](season) && (!e || Math.hypot(e.x - at[0], e.z - at[1]) > 3000); }).sort((a, b) => (a === 'doener') - (b === 'doener') || chance(a, 'roam', day) - chance(b, 'roam', day)).slice(0, 2).map((id, i) => { const p = Q[Math.floor((chance(id, 'corner', day) * 0.5 + i * 0.5) * Q.length)][1], a = chance(id, 'side', day) * 6.28; return [id, Math.round(p.x + Math.cos(a) * 34), Math.round(p.z + Math.sin(a) * 34), p.n]; }); }, 1);
  for (const [id, x, z, n] of got || []) { const g = GATHER.find(q => q.id === id), i = L.findIndex(e => e.id === id), [a, b] = g.hours, late = a < EARLY ? 24 : 0, e = { id, what: ROAM[id][0], where: `near ${n}`, area: '', x, z, from: a + late, to: b + (b < EARLY || late ? 24 : 0), say: `“There is ${ROAM[id][1]}, near ${n}. {when}. That is only round the corner from here.”`, g, roam: 1 }; if (i >= 0) L[i] = e; else L.push(e); }
}
let key = '', L = [];
export const town = {
  get data() { return S(); }, store: () => writeSection('town', S()), reload() { s = null; key = ''; },
  /** The number of this evening, and the hour in it: at two in the morning it is hour 26 of yesterday. */
  get night() { return clock.dayNumber - (clock.minute < EARLY * 60 ? 1 : 0); }, get hour() { return clock.minute / 60 + (clock.minute < EARLY * 60 ? 24 : 0); },
  on(night = town.night) {
    const day = cityClock.day + night - clock.dayNumber, wd = wdOf(night), k = `${day}|${wd}|${season.md}|${season.rev}|${Math.round(season.temp / 3)}|${season.rain > 0.15}|${night === town.night && town.hour >= 15 ? near.places().length > 0 : ''}`; if (k === key) return L; key = k; L = [];
    for (const g of GATHER) {
      if (g.days && !g.days.includes(wd) || !g.ok(season) || chance(g.id, 'tonight', day) > g.p) continue; const [x, z, area, where] = spotOf(g, day), [a, b] = g.sun ? [season.rise - 0.9, season.rise + 0.6] : g.hours, late = a < EARLY ? 24 : 0;
      L.push({ id: g.id, what: g.n, where, area, x, z, from: a + late, to: b + (b < EARLY || late ? 24 : 0), say: g.say, g });
    }
    // things to do inside the Ring that somebody may mention in the evening (life/Acts.js)
    for (const a of ACTS) if (a.say && (!a.ok || a.ok(season))) for (const q of a.w) if (season.month >= q[0] && season.month <= q[1] && q[2] >> wd & 1) L.push({ id: `act:${a.id}`, what: a.n, where: `in ${a.area}`, area: a.area, x: a.at[0], z: a.at[1], from: q[3] / 2, to: q[4] / 2, say: a.say });
    if (wd > 2) L.push({ id: 'schicht', what: 'Dritte Schicht', where: 'at the old power station by Ostbahnhof', area: 'Friedrichshain', x: 2341.9, z: 987.3, from: 22, to: 31, say: '“Dritte Schicht. The red door at the old power station. {when}. Stand in the line, say who you are, and do not say that you read about it.”' });
    L.push({ id: 'nachttarif', what: 'A beer at Nachttarif', where: 'in Manteuffelstraße', area: 'Kreuzberg', x: 1026, z: 2518, from: 18, to: wd === 4 || wd === 5 ? 28 : 26, say: '“If you want somewhere without a photographer: Nachttarif in Manteuffelstraße. {when}. Irmi pours, and nobody asks you anything.”' });
    if (wd === 4 || wd === 5) L.push({ id: 'funkturm', what: 'The cars under the Funkturm', where: 'on the car park at the Funkturm', area: 'Westend', x: -8533, z: 1419, from: 19, to: 24, say: '“At the Funkturm they line up the good cars tonight. {when}. Do not touch. Leaning is expensive.”' });
    // parties without an address (roadmap 41): at most two a night. `secret`: nobody tells you the place, only a piece of it (town.clue)
    for (const p of PARTIES.filter(q => q.days.includes(wd) && chance(`raum:${q.id}`, 'tonight', day) < q.p).sort((a, b) => chance(a.id, 'first', day) - chance(b.id, 'first', day)).slice(0, 2)) L.push({ id: `raum:${p.id}`, what: p.n, where: p.where, area: p.area, x: p.door[0] + Math.sin(p.door[2]) * 1.6, z: p.door[1] + Math.cos(p.door[2]) * 1.6, from: 23, to: 30.5, secret: 1, say: '“A grey door, {where}. {when}. You have not got it from me.”' });
    if (wd === 3) L.push({ id: 'zenk', what: 'The auction at Zenk', where: 'in Schöneberg, at the auction house Zenk', area: 'Schöneberg', x: -3574.8, z: 2674.3, from: 18.5, to: 21, say: '“On Thursdays old Zenk’s granddaughter lets the hammer fall, {where}. {when}. Sit on your hands, or you will come home with a clock.”' });
    if (wd === 6) L.push({ id: 'kanal', what: 'Sunday football', where: 'on the pitch by Görlitzer Park', area: 'Kreuzberg', x: CLUB.pitch[0], z: CLUB.pitch[1], from: 10, to: 12.5, say: '“On Sunday mornings they play football by Görlitzer Park, six against six. {when}. They are always one short. You have legs.”' });
    roam(L, night, day);
    try { const f = fixture(day, wd), S = SIDES[f?.home.id]; if (S) L.push({ id: 'pub:' + f.home.id, what: `${S.group}, before the match`, where: `in the pub ${S.n}`, area: S.area, x: S.door[0] + Math.sin(S.door[2]) * 1.6, z: S.door[1] + Math.cos(S.door[2]) * 1.6, from: f.kick / 60 - 2.9, to: f.kick / 60 - 0.75, say: `“Before the match they sit {where}, all of them, and then they go to the ground together, by train. {when}. Whoever stands there is taken along.”` }); if (f?.ground) { const [x, z, where, area] = f.ground === 'oly' ? [-10890, 480, 'at the Olympiastadion', 'Westend'] : [10650, 6900, 'at the Alte Försterei', 'Köpenick']; L.push({ id: 'match', what: 'The match', where, area, x, z, from: f.kick / 60 - 1, to: f.kick / 60 + 2, say: '“There is football tonight, {where}. {when}. You need not understand it. You only have to stand up when everybody stands up.”' }); } } catch { /* no fixture list yet */ }
    for (const f of FAIRS) { let on = false; try { on = !!f.on(season, wd); } catch { on = false; } if (on) L.push({ id: `fair:${f.id}`, what: f.name, where: 'where it is every year', area: '', x: f.line ? (f.line[0] + f.line[2]) / 2 : f.x, z: f.line ? (f.line[1] + f.line[3]) / 2 : f.z, from: f.hours[0], to: f.hours[1], fair: 1, say: `“${f.name}. {when}. I always say I am only going to look, and then I come home with something made of felt.”` }); }
    for (const [name, what, where, say] of HOUSES) { const t = THINGS.find(q => q[0] === name); if (!t) continue; const w = t[5] && t[5].find(q => season.month >= q[0] && season.month <= q[1] && q[2] >> wd & 1); if (w && w[4] > 38 && hours(t[5], season.month, wd, 41).open) L.push({ id: `house:${name}`, what, where, area: 'Mitte', x: t[2], z: t[3], from: Math.max(19, w[3] / 2), to: w[4] / 2, say }); }
    return L;
  },
  by: (id, night) => town.on(night).find(e => e.id === id) || null,
  open: e => { const h = town.hour, d = clock.minute / 60; return h >= e.from && h < e.to || d >= e.from && d < e.to; },
  /** Hours until it begins, 0 = it is on, −1 = it is over for this evening. */
  wait(e) { if (town.open(e)) return 0; const h = town.hour; return h < e.from ? e.from - h : -1; },
  when(e) { const o = town.open(e); return o ? (e.to > 30.9 ? 'They are there now, until it gets light' : `They are there now, until about ${word(e.to)}`) : `From ${word(e.from)}`; },
  time: e => (town.open(e) ? `now, until ${hhmm(Math.round(e.to * 2))}` : `from ${hhmm(Math.round(e.from * 2))}`),
  fill: (t, e) => t.replace(/\{what\}/g, e.what).replace(/\{where\}/g, e.where).replace(/\{when\}/g, town.when(e)),
  /** o: soon = begins within so many hours · far = metres that still count as round here · not = ids · name = the same place and hour choose the same */
  pick(x, z, { soon = 5, far = 5200, not = [], name = '' } = {}) {
    const n = town.night, known = new Set(S().heard.filter(q => q[1] === n).map(q => q[0])); let b = null, bw = -1; for (const e of town.on()) {
      const w = town.wait(e), d = Math.hypot(e.x - x, e.z - z); if (e.secret || w < 0 || w > soon || d < 90 || not.includes(e.id) || e.to - Math.max(town.hour, e.from) < 0.7) continue; const v = (e.fair ? 0.35 : e.g ? 1 : 0.6) * (known.has(e.id) ? 0.12 : 1) * (d < far ? 1.25 - d / far * 0.7 : 0.18) * (w ? 1 - w / soon * 0.45 : 1) * (S().been[e.id] ? 0.7 : 1) * (0.35 + chance(e.id, `told ${name}`, n)); if (v > bw) { bw = v; b = e; } } return b;
  },
  /** Somebody told you. The same thing twice only changes who comes along. */
  hear(e, from = '', mate = '') { const q = S(), n = town.night, h = q.heard.find(o => o[0] === e.id && o[1] === n); if (h) { if (mate) h[3] = mate; } else q.heard.push([e.id, n, from, mate]); q.heard = q.heard.filter(o => o[1] >= n - 1).slice(-12); town.store(); },
  /** What you have heard for this evening and is not over: [{ …event, from who, mate }] */
  heard() { const n = town.night; return S().heard.filter(q => q[1] === n).map(([id, , told, mate]) => { const e = town.by(id); return e && town.wait(e) >= 0 ? { ...e, told, mate } : null; }).filter(Boolean).sort((a, b) => a.from - b.from); },
  // ── What has no address ──
  /** Somebody tells you a piece of it → what they say, or null when they know nothing or you have heard it from them already. */
  clue(who) {
    const n = town.night, q = S(); if (q.clue?.n !== n) q.clue = { n, L: {} }; if (town.hour < 16 || town.hour > 29) return null; const P = town.on().filter(e => e.secret && town.wait(e) >= 0).map(e => [PARTIES.find(p => `raum:${p.id}` === e.id), q.clue.L[e.id.slice(5)] || [0, []]]).filter(([, k]) => k[0] < 3 && !k[1].includes(who)).sort((a, b) => b[1][0] - a[1][0] || chance(a[0].id, who, n) - chance(b[0].id, who, n)); if (!P.length) return null;
    const [p, k] = P[0], t = p.clue[k[0]]; q.clue.L[p.id] = [k[0] + 1, [...k[1], who]]; town.store(); return TELL[Math.floor(chance(who, 'tell', n) * TELL.length) % TELL.length].replace('{c}', t);
  },
  /** What you have of a party tonight: [how many pieces, from whom], or null. */
  clues: id => (S().clue?.n === town.night && S().clue.L[id]) || null,
  /** All pieces for this evening, for the telephone: [[piece, …], …] */
  pieces: () => (S().clue?.n === town.night ? Object.entries(S().clue.L).filter(([id]) => { const e = town.by('raum:' + id); return e && town.wait(e) >= 0 && !town.told('raum:' + id); }).map(([id, k]) => PARTIES.find(p => p.id === id).clue.slice(0, k[0])) : []),
  told: id => S().heard.find(q => q[0] === id && q[1] === town.night) || null,
  // ── The way through the night ──
  step(t) { const q = S(), n = town.night; if (q.trail.n !== n) { if (q.trail.L.length > 1) q.old = [q.trail, ...q.old].slice(0, 7); q.trail = { n, L: [] }; } if (q.trail.L.at(-1)?.[1] === t || q.trail.L.length > 11) return; q.trail.L.push([Math.floor(clock.minute), t]); town.store(); },
  trail: () => S().trail,
  /** The last evening that had more than one stop, as sentences: { n, text } or null. */
  tale() { const T = [S().trail, ...S().old].find(q => q.L.length > 1 && q.n < town.night || q.L.length > 2); if (!T) return null; const at = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; return { n: T.n, text: T.L.map(([m, t], i) => (i ? `${['Then', 'After that', 'A little later', 'And then'][(i - 1) % 4]}, at ${at(m)}, ${t}.` : `It began at ${at(m)} with ${t}.`)).join(' ') }; },
};
(globalThis.BerlinDev ??= {}).Town = town;
