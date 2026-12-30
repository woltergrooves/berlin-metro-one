// Berlin Life — phone/TodayPage: the app Today (25 Dec 2026, instead of the old Home and Places): the sky, what needs you, the job of the day, and what is open around you now.
//   needs()   one list of everything that waits for you, the urgent things first: { icon, n, t, go: [what a tap does] }. A new part of the game that can wait for the player = one line here
// It decides nothing and remembers nothing.
import { screens, esc, euro, back, btn, pocket } from './ui.js';
import { CSS } from './WorkPage.js';
import { coat } from '../city/CityPolice.js';
import { svg } from '../city/MapIcons.js';
import { mapThings } from '../city/MapThings.js';
import { ILLS, COURSES } from '../data/years.js';
import { MOTOR } from '../data/economy.js';
import { book } from '../data/books.js';
import { books } from '../state/Books.js';
import { cars } from '../state/Cars.js';
import { clock } from '../state/Clock.js';
import { high } from '../state/High.js';
import { DOORS, say } from '../data/drugs.js';
import { firms } from '../state/Firms.js';
import { homes } from '../state/Homes.js';
import { memory } from '../state/Memory.js';
import { money } from '../state/Money.js';
import { pets, WALK } from '../state/Pets.js';
import { season } from '../state/Season.js';
import { town } from '../state/Town.js';
import { special } from '../state/SpecialDay.js';
import { years } from '../state/Years.js';
import { registered } from '../life/story.js';
import { dailyEvent } from '../systems/DailyWorldModel.js';

const W = () => globalThis.BerlinWalk3D, B = () => globalThis.BerlinStory, hm = h => `${Math.floor(h)}:${String(Math.floor(h % 1 * 60)).padStart(2, '0')}`, far = m => (m < 950 ? `${Math.max(10, Math.round(m / 10) * 10)} m` : `${(m / 1000).toFixed(1)} km`);
export function needs() {
  const L = [], put = (icon, n, t, ...go) => L.push({ icon, n, t, go }), now = clock.dayNumber;
  const f = memory.wanted(); if (f) put('🚓', 'The police have a description', `They are looking for ${coat(f.l)}. Another coat helps`, 'app', 'me');
  if (years.ill) put(ILLS[years.ill.k].icon, ILLS[years.ill.k].n, years.ill.seen ? 'The doctor has seen it. It takes its time' : ILLS[years.ill.k].way, 'app', 'me');
  const w = high.want(), H = high.data.help, L0 = DOORS.lotse; if (w) put(w.risk ? '⚠️' : '🧭', w.risk ? 'Do not stop this by yourself' : `You are craving ${w.k === 'alcohol' ? 'a drink' : say(w.k)}`, `Lotsenstelle, ${L0.street}. It costs nothing`, 'way', L0.door[0], L0.door[1], L0.name); else if (H && H.day !== clock.livedDay) put('🧭', 'Frau Nowak is expecting you', `Lotsenstelle, ${L0.street} · visit ${H.n + 1}`, 'way', L0.door[0], L0.door[1], L0.name); if (high.weak) put('🚑', 'You are still weak', 'Take it slowly until tomorrow', 'app', 'me');
  for (const p of pets.list) { if (!p.bowl) put(p.cat ? '🐈' : '🐕', `${p.name}’s bowl is empty`, 'Food from any supermarket or Späti, then fill it at home', 'app', 'me'); else if (!p.cat && p.m < WALK) put('🐕', `${p.name} wants to go out`, 'The lead lies in the basket at home', 'app', 'me'); }
  for (const c of cars.list) { const n = cars.name(c); if (c.held >= now) put('🚗', `${n} is clamped`, 'Until tomorrow', 'app', 'cars'); else if (!c.dead && cars.range(c) < 15) put('⛽', `${n} is nearly empty`, `${Math.round(cars.range(c))} km left`, 'app', 'cars'); if (c.note) put('🧾', `Something is under the wiper of ${n}`, euro(MOTOR.fine * c.note), 'way', c.x, c.z, n); }
  for (const q of firms.list) { if (q.open.length) put('⚠️', q.sign, 'Something has gone wrong. They have written to you', 'app', 'work'); else if (q.slate) put('⚠️', q.sign, `${euro(q.slate)} on the slate`, 'app', 'work'); if (q.till > 0) put('💶', q.sign, `${euro(q.till)} in the till`, 'app', 'work'); }
  if (homes.data.view) put('🔑', 'You have a viewing', 'It stands on your map', 'app', 'homes');
  if (years.learn && years.lesson) put('🎓', COURSES[years.learn.k].n, 'Today’s lesson is still to come', 'app', 'me');
  const m = money.due().filter(q => q.day !== null && q.day - now < 3); if (m.length) put('💳', m.length > 1 ? `${m.length} things to pay` : m[0].label, `${euro(m.reduce((a, q) => a + q.cents, 0))} by Monday`, 'app', 'money');
  const B = books.out[0]; if (B && B.due - now < 3) put('📚', B.late ? 'A library book is late' : 'A library book has to go back', book(B.id).title, 'way', -1884, -3853, 'Bibliothek am Luisenbad');
  if (!registered()) put('🗂️', 'You are not registered yet', 'Without the Anmeldung no contract, no plate, no Kutsche', 'app', 'web'); return L;
}
/** Everything that you can do somewhere now, the nearest first. */
export function around(all = false) {
  const at = W()?.at?.(); if (!at) return []; let mine = []; try { mine = B()?.onMap?.() || []; } catch { /* a part that is not there yet */ }
  return [...mapThings.list(), ...mine.filter(p => /fun|work|homes/.test(p.k) && p.name !== 'Filling station')].filter(p => (all || !p.shut) && Number.isFinite(p.x)).map(p => ({ ...p, d: Math.hypot(p.x - at[0], p.z - at[1]) })).sort((a, b) => a.d - b.d);
}
const thing = p => `<button class="rw${p.shut ? ' no' : ''}" data-do="way" data-x="${p.x}|${p.z}|${esc(p.name)}"><span class="av">${svg(p.icon || 'star', 22)}</span><span><b>${esc(p.name)}</b><small>${esc(p.label || '')}</small></span><span class="rt">${far(p.d)}</span></button>`;
/** What somebody told you about tonight. It is gone in the morning, and nothing happens when you do not go. */
const heard = () => { const at = W()?.at?.(), L = town.heard(), P = town.pieces(); return L.length || P.length ? `<h4>Word on the street</h4>${P.map(q => `<div class="cd"><b>Something without an address</b>${q.map(t => `<p style="margin:4px 0 0"><small>${esc(t)}</small></p>`).join('')}</div>`).join('')}<div>${L.map(e => `<button class="rw" data-do="way" data-x="${e.x}|${e.z}|${esc(e.what)}"><span class="av">🗞</span><span><b>${esc(e.what)}</b><small>${esc(`${e.where}, ${town.time(e)}`)}${e.told ? `<br>${esc(e.mate ? `${e.told} will be there` : `from ${e.told}`)}` : ''}</small></span>${at ? `<span class="rt">${far(Math.hypot(e.x - at[0], e.z - at[1]))}</span>` : ''}</button>`).join('')}</div>` : ''; };
const sky = () => { const h = clock.minute / 60, up = h < season.rise ? `sun up at ${hm(season.rise)}` : h < season.down ? `dark from ${hm(season.down)}` : `sun up at ${hm(season.rise)}`; return `${season.text} · ${up}`; };
export function page(el) {
  const a = screens(el, {
    home: () => {
      const L = needs(), N = around().slice(0, 4), T = globalThis.BerlinToday?.line, s = special.text(), e = dailyEvent(globalThis.__berlinMetroGame?.metroEconomy || {}); return `<div class="cd"><b style="font-size:20px">${esc(clock.weekdayName)}, day ${clock.dayNumber}</b><p style="margin-top:3px">${esc(sky())}</p>${s ? `<p><b class="am">${esc(s[0])}</b><br>${esc(s[1])}</p>` : ''}<p style="margin:0"><small>${esc(e.title)}. ${esc(e.text)}</small></p></div>
        <h4>${L.length ? 'What needs you' : 'Nothing needs you'}</h4>${L.length ? `<div>${L.map((q, i) => `<button class="rw" data-do="need" data-x="${i}"><span class="av">${q.icon}</span><span><b>${esc(q.n)}</b><small>${esc(q.t)}</small></span></button>`).join('')}</div>` : '<div class="cd">Nobody is waiting, nothing is empty, nothing is due. Enjoy it, it will not last.</div>'}
        ${T ? `<h4>Heute in Berlin</h4><div class="cd"><b>${esc(T.text)}</b>${T.done ? `<p class="ok" style="margin:4px 0 0">Done${T.streak > 1 ? `, ${T.streak} days in a row` : ''}</p>` : `${T.goal > 1 ? `<span class="ba" role="img" aria-label="${esc(T.sub)}"><u style="width:${Math.max(3, Math.round(T.k * 100))}%"></u></span><small>${esc(T.sub)}</small>` : ''}${T.at ? btn('way', `${T.at[0]}|${T.at[1]}|${T.at[2]}`, 'Show the way', 'q') : ''}`}</div>` : ''}
        ${heard()}
        <h4>Open near you</h4>${N.length ? `<div>${N.map(thing).join('')}</div>${btn('go2', 'near', 'More around here', 'q')}` : '<div class="cd">Down here there is only the timetable. Go up and look again.</div>'}`;
    },
    near: () => `${back('Today')}<h3>Around here</h3><button class="bt q" style="margin:0 0 12px" data-do="all">${a?.all ? 'Only what is open now' : 'Also what is shut now'}</button><div>${around(a?.all).slice(0, 40).map(thing).join('')}</div><p style="margin:12px 4px"><small>All of it stands on the map as well, under Things to do.</small></p>`,
  });
  a.css = CSS; const way = x => { const [px, pz, ...n] = x.split('|'); if (!W()?.goTo) return; W().goTo(+px, +pz, n.join('|')); pocket(); };
  a.on = { way: (_, x) => way(x), go2: (_, x) => a.go(x), all: () => { a.all = !a.all; a.again(); }, need: (_, i) => { const q = needs()[+i]; if (!q) return a.again(); if (q.go[0] === 'app') globalThis.BerlinPhoneSkin?.openApp(q.go[1]); else way(q.go.slice(1).join('|')); } }; a.draw();
}
