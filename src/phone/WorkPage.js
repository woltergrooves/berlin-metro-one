// Berlin Life — phone/WorkPage: the app Work (25 Dec 2026, instead of the old Jobs and City): every kind of work there is, how far you have come in it, what it pays now, whether you may and can go today, and what belongs to you.
// It decides nothing: amounts and steps are state/Work.js, words and places data/jobs.js, firms state/Firms.js, the parcel DeliveryJobs.js (game.kurier), the walks through Berlin CityMissionModel.js.
import { screens, esc, euro, back, btn, pocket } from './ui.js';
import { career } from '../state/Career.js';
import { CAREERS, CREW, SMALL } from '../data/careers.js';
import { PAPER, PLACES } from '../data/permits.js';
import { WORK } from '../data/economy.js';
import { JOBS } from '../data/jobs.js';
import { COURSES } from '../data/years.js';
import { DOORS } from '../data/firms.js';
import { clock } from '../state/Clock.js';
import { firms } from '../state/Firms.js';
import { crew as band } from '../state/Crew.js';
import { opens } from '../state/Hours.js';
import { homes } from '../state/Homes.js';
import { memory } from '../state/Memory.js';
import { friday, work } from '../state/Work.js';
import { years } from '../state/Years.js';
import { readSection } from '../state/Store.js';
import { registered } from '../life/story.js';
import { cityMissionSummary } from '../systems/CityMissionModel.js';
import { nightWorkAvailability } from '../systems/ContactWork.js';

const G = () => globalThis.__berlinMetroGame, W = () => globalThis.BerlinWalk3D, DAY = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const CSS = `.ph .ln{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-top:.5px solid #38383a}.ph .ln:first-child{border-top:0;padding-top:0}.ph .ln:last-child{padding-bottom:0}.ph .ln>:first-child{color:#a0a0a8}.ph .ln>:last-child{text-align:right}.ph .ba{display:block;height:6px;border-radius:3px;background:#38383a;overflow:hidden;margin-top:6px}.ph .ba u{display:block;height:100%;border-radius:3px;background:var(--c,#f0c419)}
.ph .sp{display:flex;align-items:flex-end;gap:5px;height:92px;margin:2px 0 6px}.ph .sp span{flex:1;display:flex;flex-direction:column;justify-content:flex-end;font-size:12px;color:#a0a0a8;font-variant-numeric:tabular-nums}.ph .sp i{display:block;border-radius:4px 4px 0 0;background:#48484a;margin:3px 0}.ph .sp .on{color:#fff;font-weight:700}.ph .sp .on i{background:#f0c419}.ph .no b{color:#a0a0a8}.ph .ok{color:#30d158}.ph .am{color:#ffb340}`;
export const line = (a, b, c = '') => `<div class="ln"><span>${esc(a)}</span><span class="${c}">${esc(b)}</span></div>`;
/** What is still missing before they take you, or ''. Only what the work itself asks for (it asks again on the spot). */
export function missing(id) {
  if (WORK[id].needs && !years.has(WORK[id].needs)) return `Needs a diploma: ${COURSES[WORK[id].needs]?.n || 'evening school'}`; if (/^(kutsche|bvg|fundbuero)$/.test(id) && !registered()) return 'Needs your registration (Anmeldung)';
  if (id === 'desk' && !homes.data.list.length && !readSection('districts')?.prenzlauerberg?.flat) return 'Needs a home with a desk'; if (id === 'nightbox') { const s = G()?.metroEconomy, r = Number(s?.contacts?.deniz?.relationship) || 0, q = Number(s?.jobStats?.reputation) || 0; if (r < 2 || q < 2) return r < 2 ? 'Deniz wants to know you better first' : `Needs a courier reputation of 2, you have ${q}`; } return '';
}
/** One line: what to know about it now. → [text, class] */
export function state(id) {
  const no = missing(id); if (no) return [no, 'am']; const J = JOBS[id], n = work.times(id), w = work.left(id); if (!w) return ['Enough for now', '']; const o = opens(id === 'yildiz' && n >= 5 ? J.late : J.open); if (J.open && !o.open) return [o.text, '']; return [`${w} more today${J.open ? ` · ${o.text}` : ''}`, 'ok'];
}
const seen = id => work.times(id) > 0 || !JOBS[id].story || !!readSection('story')?.on;
const spot = id => { const a = JOBS[id].at; if (typeof a === 'string') { const p = W()?.city?.()?.stations.places.find(q => q.n === a); return p ? [p.x, p.z] : null; } return a || null; };
const next = id => { const L = WORK[id].steps, n = work.times(id), s = work.offer(id).step, a = L[s][0], b = L[s + 1]?.[0]; return b ? { to: b - n, k: (n - a) / (b - a), n, s } : { to: 0, k: 1, n, s }; };
const row = id => { const J = JOBS[id], [t, c] = state(id), q = next(id); return `<button class="rw${c === 'am' ? ' no' : ''}" data-do="go" data-to="job" data-x="${id}"><span class="av">${J.icon}</span><span><b>${esc(J.n)}</b><small class="${c}">${esc(t)}</small>${q.n && q.to ? `<span class="ba" role="img" aria-label="${q.to} more until the next step"><u style="width:${Math.max(4, Math.round(q.k * 100))}%"></u></span>` : ''}</span><span class="rt">${euro(work.offer(id).pay)}</span></button>`; };
/** How you get on with somebody from work, in words. */
const mood = m => { const n = memory.bond('job:' + m) || 0; return n < 0 ? CREW.dislike : CREW.like[n < 1 ? 0 : n < 3 ? 1 : n < 6 ? 2 : 3]; };
/** Tomorrow, and with whom. Two rosters may lie on top of each other: you choose, nobody is cross. */
function roster() {
  const N = career.hired().map(id => career.next(id)).filter(Boolean).sort((a, b) => a.day - b.day || a.from - b.from); if (!N.length) return ''; const two = N.length > 1 && N.find((r, i) => i && career.clash(N[0], r));
  return `<h4>Next shift</h4>${N.slice(0, 3).map(r => `<div class="cd"><b>${esc(career.when(r))} · ${esc(CAREERS[r.id].n.split(',')[0])}</b><p style="margin:4px 0 0">${r.mates.map(m => `${esc(career.mate(r.id, m).n)} <small>${esc(career.mate(r.id, m).like)}. ${esc(mood(m))}</small>`).join('<br>')}</p>${btn('off', `${r.id}|${r.day}`, 'Give this shift away', 'q')}</div>`).join('')}${two ? '<p style="margin:0 4px 10px"><small>Two of them are at the same time. Give one away, or simply do not go: nobody counts it.</small></p>' : ''}`;
}
/** Who is there: for a career the boss and three colleagues, for the other jobs the same in small. */
function crew(id) {
  const C = CAREERS[id], q = career.of(id); if (!C) { const s = SMALL[id]; return s && work.times(id) ? `<div class="cd"><b>Who is there</b>${line('The boss', s.boss)}${s.mates.map(([n, t]) => line(n, t)).join('')}</div>` : ''; } if (!q?.met) return `<div class="cd"><b>Who is there</b>${line(C.boss.n, C.boss.like)}</div>`;
  return `<div class="cd"><b>${esc(C.steps[q.step].n)}</b><p style="margin-top:4px">${esc(C.steps[q.step].what.replace('{boss}', C.boss.n))}</p>${q.step < 4 ? `<small>${career.ready(id) ? `${esc(C.boss.n)} thinks you are ready for more: ${esc(C.steps[q.step + 1].n)}` : `After that: ${esc(C.steps[q.step + 1].n)}. When you are ready, they will tell you.`}${C.paper && q.step + 1 === C.paper[0] && career.lacks(id) ? ` It needs a paper: ${esc(PAPER[C.paper[1]].n)}, ${esc(PLACES[C.paper[1]].name)}.` : ''}</small>` : q.end ? `<small>${esc(C.ends[q.end - 1][0])}</small>` : ''}${q.warn ? '<p class="am" style="margin:6px 0 0">You have had a warning. Three good shifts and it is forgotten</p>' : ''}</div><div class="cd"><b>Who is there</b>${line(C.boss.n, `${C.boss.like}. ${mood(C.boss.id)}`)}${C.mates.map(m => line(m.n, `${m.like}. ${mood(m.id)}`)).join('')}</div>
      <div class="cd"><b>The roster</b>${career.week(id, 8).map(r => line(career.when(r), r.on ? `with ${r.mates.map(m => career.mate(id, m).n).join(' and ')}` : 'free', r.on ? 'ok' : '')).join('')}<p style="margin:8px 0 0"><small>On a free day you can step in. Not coming is never held against you.</small></p></div>`;
}
const PAY = { now: 'Straight away', friday: 'On Friday', later: 'In two days' };
/** What is on its way right now: the parcel, with a clock. */
function parcel() {
  const k = G()?.kurier, j = k?.active(); if (j) { let r = ''; try { r = globalThis.BerlinPhoneNetz?.summary?.(j.to) || ''; } catch { /* no route */ } return `<div class="cd"><b>${j.kind === 'night' ? '🌙' : '📦'} ${esc(j.from)} → ${esc(j.to)}</b><p>${esc(r || j.line || '')}</p>${line('Time left', mmss(k.left()), k.left() < 60 ? 'am' : '')}${line('Pay', `${euro(j.basePay || 0)}${j.maxTip ? ` and up to ${euro(j.maxTip)}` : ''}`)}</div>`; }
  const R = W()?.aboard?.(), o = R && k?.offer(); return o ? `<div class="cd"><b>A courier on your train</b><p>${esc(o.to)} · ${euro(o.basePay || 0)} and a tip. You are on the way already.</p>${btn('take', '', `Take it over on the ${R.line}`)}</div>` : '';
}
function mine() {
  const shop = readSection('districts')?.neukoelln?.shop, L = firms.list.map(f => `<button class="rw" data-do="go" data-to="firm" data-x="${f.k}"><span class="av">${{ garage: '🔧', taxi: '🚕', club: '🪩' }[f.k]}</span><span><b>${esc(f.sign)}</b><small class="${f.open.length ? 'am' : ''}">${f.open.length ? 'Something is waiting for you' : firms.free(f.k) ? 'The small job of today is still there' : 'Runs by itself today'}</small></span><span class="rt">${euro(f.till)}</span></button>`);
  if (band.on) L.unshift(`<button class="rw" data-do="way" data-x="2152|2126|${esc(band.name)}"><span class="av">🎶</span><span><b>${esc(band.name)}</b><small>${esc(band.members.map(m => `${m.n}, ${m.does}`).join(' · '))}</small></span></button>`);
  if (shop) L.unshift(`<button class="rw" data-do="way" data-x="1798|3764|Your Späti"><span class="av">🏪</span><span><b>Your Späti</b><small class="${shop.tab ? 'am' : ''}">${shop.tab ? `${euro(shop.tab)} open with Günay` : 'Weserstraße, Neukölln'}</small></span><span class="rt">${euro(shop.till || 0)}</span></button>`); return L;
}
const WANT = { name: k => `Needs a better name somewhere in Berlin`, weeks: () => 'Needs more weeks in business', rides: () => `Needs 40 rides with Kutsche, you have ${work.times('kutsche')}`, cash: () => 'You could, with more money' };
export function page(el) {
  const ids = Object.keys(JOBS), a = screens(el, {
    home: () => {
      const owed = work.owed(), sum = owed.reduce((n, q) => n + q.cents, 0), L = ids.filter(seen), done = L.filter(id => work.times(id)).sort((p, q) => work.times(q) - work.times(p)), rest = L.filter(id => !work.times(id)), can = rest.filter(id => !missing(id)), not = rest.filter(id => missing(id)), M = mine(), buy = Object.keys(DOORS).filter(k => !firms.get(k)), s = G()?.metroEconomy || {};
      return `${parcel()}${roster()}${sum ? `<div class="cd">${line('Still owed to you', euro(sum))}${line('Next one', DAY[(clock.weekday + Math.max(0, owed[0].day - clock.dayNumber)) % 7])}</div>` : ''}${done.length ? `<h4>Your work</h4><div>${done.map(row).join('')}</div>` : ''}${M.length ? `<h4>Yours</h4><div>${M.join('')}</div>` : ''}${can.length ? `<h4>${done.length ? 'What else there is' : 'What there is'}</h4><div>${can.map(row).join('')}</div>` : ''}${not.length ? `<h4>Not yet</h4><div>${not.map(row).join('')}</div>` : ''}
      ${buy.length ? `<h4>For sale</h4><div>${buy.map(k => { const c = firms.can(k), d = DOORS[k]; return `<button class="rw${c && c !== 'cash' ? ' no' : ''}" data-do="way" data-x="${d.door[0]}|${d.door[1]}|${esc(d.for)}"><span class="av">🏷️</span><span><b>${{ garage: 'A garage', taxi: 'A taxi firm', club: 'A club' }[k]}</b><small>${esc(c ? WANT[c]?.(k) || '' : 'You can buy it')}</small></span></button>`; }).join('')}</div>` : ''}
      <h4>Walks through Berlin</h4><div class="cd">${esc(cityMissionSummary(s))}${btn('walks', '', 'Have a look', 'q')}</div><p style="margin:12px 4px"><small>Three kinds of work in one week, and people begin to ask for you.</small></p>`;
    },
    job: (_, id) => {
      const J = JOBS[id], q = next(id), o = work.offer(id), L = WORK[id].steps, [, , , , day, week] = L[q.s], top = L.at(-1)[1], no = missing(id), h = opens(id === 'yildiz' && q.n >= 5 ? J.late : J.open), at = spot(id), night = id === 'nightbox' && !no ? nightWorkAvailability(G()?.metroEconomy || {}, clock.minute) : null;
      return `${back('Work')}<h3>${J.icon} ${esc(J.n)}</h3><div class="cd"><p>${esc(J.what)}</p><div class="sp" role="img" aria-label="Pay in ${L.length} steps, you are at step ${q.s + 1}">${L.map(([n, c], i) => `<span class="${i === q.s ? 'on' : ''}">${euro(c)}<i style="height:${Math.max(4, Math.round(c / top * 48))}px"></i>${n ? `${n} times` : 'at first'}</span>`).join('')}</div><small>${q.to ? `${q.n} done. ${q.to} more until the next step.` : q.n ? `${q.n} done. There is no higher step.` : 'Not done yet.'}</small></div>
      <div class="cd">${line('Now', no || state(id)[0], no ? 'am' : state(id)[1])}${line('Pay', `about ${euro(o.pay)}${o.tip ? `, tips ${euro(o.tip)}` : ''}`)}${line('Paid', WORK[id].when === 'friday' ? `On Friday${friday() - clock.dayNumber < 7 ? '' : ' of next week'}` : PAY[WORK[id].when])}${line('At most', `${day} a day, ${week} a week`)}${J.open !== undefined ? line('Hours', J.open ? h.text : 'Always') : ''}</div>
      ${crew(id)}
      <div class="cd"><b>How it begins</b><p style="margin-top:4px">${esc(J.how)}.</p>${night && !night.ready ? `<p><small>“${esc(night.reason)}”</small></p>` : ''}${at ? btn('way', `${at[0]}|${at[1]}|${J.n}`, 'Show the way') : J.app ? btn('app', J.app, 'Open the app') : ''}</div>`;
    },
    firm: (_, k) => {
      const f = firms.get(k), d = DOORS[k]; if (!f) return `${back('Work')}<div class="cd">This one is no longer yours.</div>`; const away = Math.max(0, clock.livedDay - (f.in.at(-1) ?? clock.livedDay));
      return `${back('Work')}<h3>${esc(f.sign)}</h3><div class="cd">${line('In the till', euro(f.till))}${f.slate ? line('On the slate', euro(f.slate), 'am') : ''}${line('Weeks', String(f.weeks))}${line('You were there', away ? `${away} day${away > 1 ? 's' : ''} ago` : 'today', away > 3 ? 'am' : '')}${line('The small job', firms.free(k) ? 'Still to do' : 'Done for today', firms.free(k) ? 'ok' : '')}${line('A manager', f.boss ? 'Yes, for a share' : 'No, that is you')}${line('Waiting for you', f.open.length ? 'One thing that went wrong' : 'Nothing', f.open.length ? 'am' : '')}</div>${btn('way', `${d.door[0]}|${d.door[1]}|${f.sign}`, 'Show the way')}<p style="margin-top:12px"><small>It settles on Monday. The money waits in the till until you fetch it. After three days without you it runs a little worse every day.</small></p>`;
    },
  });
  a.css = CSS; a.on = { off: (_, x) => { const [id, d] = x.split('|'); career.swap(id, +d, 'off'); a.again(); }, way: (_, x) => { const [px, pz, ...n] = x.split('|'); if (!W()?.goTo) return; W().goTo(+px, +pz, n.join('|')); pocket(); }, app: (_, x) => globalThis.BerlinPhoneSkin?.openApp(x), walks: () => { pocket(); document.dispatchEvent(new CustomEvent('metro-missions-open')); }, take: () => { const R = W()?.aboard?.(); if (R && G()?.kurier?.takeOver(R.next[0])) a.again(); } };
  a.draw(); const t = setInterval(() => { if (!a.alive) return clearInterval(t); if (a.stack.length === 1 && G()?.kurier?.active()) a.again(); }, 1000); void memory;
}
