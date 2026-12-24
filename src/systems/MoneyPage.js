// Berlin Life — MoneyPage: the app Money on the phone. Top to bottom: what you have, this week, what is coming (three at most), the last fifteen lines of the cash book (src/state/Money.js).
// It draws itself again only when something changed. Tap on the strip top left (HudSkin.js) opens it: BerlinMoney.show().
import { Tick } from '../state/Tick.js';
import { clock } from '../state/Clock.js';
import { money } from '../state/Money.js';
import { readSection } from '../state/Store.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])), DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], weekday = d => DAYS[(((clock.weekday + d - clock.dayNumber) % 7) + 7) % 7];
export const euro = c => `€${(Math.abs(c) / 100).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const past = d => { const n = clock.dayNumber - d; return n <= 0 ? 'Today' : n === 1 ? 'Yesterday' : n < 7 ? weekday(d) : `Day ${d}`; };
const when = d => { if (d === null || d === undefined) return 'No date'; const n = d - clock.dayNumber; return n < 0 ? 'Open' : n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n < 7 ? weekday(d) : `Day ${d}`; }, hhmm = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

// What the districts keep in the save, also when their code is not loaded: the flat in Prenzlauer Berg, Jette and Tadek, Günay.
let flats = null, asked = false;
money.expect('districts', () => {
  const D = readSection('districts') || {}, p = D.prenzlauerberg, s = D.neukoelln?.shop, L = [];
  if (p?.flat && !asked) { asked = true; import('../districts/prenzlauerberg/flats.js').then(m => { flats = m; }).catch(() => { asked = false; }); }
  if (p?.flat && flats) { const f = flats.FLATS[p.flat], where = f?.short || ''; L.push({ label: 'Rent you owe', where, cents: p.debt || 0, day: 0 }, { label: 'Rent', where, cents: flats.weekly(p), day: p.next }); }
  if (p?.wg?.owe) L.push({ label: 'Jette and Tadek', where: 'What they lent you', cents: p.wg.owe, day: null }); if (s) L.push({ label: 'Günay', where: 'The rest for the Späti', cents: s.owe || 0, day: null }, { label: 'Your tab with Günay', where: 'Späti', cents: s.tab || 0, day: null }); return L;
});
// Letters that are on their way (Encounters.js, CityPolice.js).
money.expect('letters', () => (readSection('encounters')?.queue || []).filter(q => /^(police-)?letter$/.test(q.s)).map(q => ({ label: 'A letter with a fine', where: q.s === 'letter' ? 'BVG' : 'Police', cents: q.data?.cents || 0, day: q.day })));

const CSS = `.mny{font:500 15px/1.3 -apple-system,system-ui,Arial}.mny .big{font:700 40px/1.1 -apple-system,system-ui,Arial;letter-spacing:-.03em;font-variant-numeric:tabular-nums;margin:2px 4px 14px}.mny .two{display:grid;grid-template-columns:1fr 1fr;gap:10px}.mny .two div,.mny ul{background:#1c1c1e;border-radius:14px}.mny .two div{padding:11px 14px}.mny small{display:block;color:#98989f;font-size:13px}.mny .big small{font:500 15px/1.4 -apple-system,system-ui,Arial;letter-spacing:0;margin-top:4px}.mny .two b{font-size:19px;font-variant-numeric:tabular-nums}.mny h4{margin:18px 4px 6px;font:600 13px -apple-system,system-ui,Arial;color:#98989f}.mny ul{list-style:none;margin:0;padding:0}.mny li{display:flex;align-items:center;gap:12px;padding:10px 14px;border-bottom:.5px solid #38383a}.mny li:last-child{border:0}.mny li span{flex:1;min-width:0;overflow-wrap:anywhere}.mny li b{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}.mny .plus{color:#30d158}.mny .own{color:#98989f}.mny .open{color:#ff9f0a}.mny p{margin:0;padding:12px 14px;color:#98989f}`;
const row = (label, sub, cents, cls = '') => `<li><span>${esc(label)}<small>${esc(sub)}</small></span><b class="${cls}">${cents}</b></li>`;
function html() {
  const w = money.week(), due = money.due().slice(0, 3), stock = globalThis.BerlinMarket?.total() || 0; let day = null, list = '';
  for (const l of money.lines(15)) { if (l.day !== day) { list += `${day === null ? '' : '</ul>'}<h4>${past(l.day)}</h4><ul>`; day = l.day; } list += row(l.label, [hhmm(l.minute), l.where].filter(Boolean).join(' · '), `${l.cents > 0 ? '+' : '−'}${euro(l.cents)}`, l.kind === 'move' ? 'own' : l.cents > 0 ? 'plus' : ''); }
  return `<style>${CSS}</style><div class="big">${euro(money.balance)}${stock > 0 ? `<small>and ${euro(stock)} in the depot</small>` : ''}${money.black ? `<small>${euro(money.black)} of it without papers</small>` : ''}</div><div class="two"><div><small>In this week</small><b class="plus">${euro(w.in)}</b></div><div><small>Out this week</small><b>${euro(w.out)}</b></div></div><h4>Coming up</h4><ul>${due.map(q => row(q.label, q.where, euro(q.cents)).replace('</b>', `<small class="${q.day !== null && q.day <= clock.dayNumber ? 'open' : ''}">${when(q.day === 0 ? -1 : q.day)}</small></b>`)).join('') || '<p>Nothing to pay for now.</p>'}</ul>${list ? list + '</ul>' : '<h4>Lines</h4><ul><p>Nothing yet. The first line comes with the first euro.</p></ul>'}`;
}
let el = null, shown = '';
const draw = () => { if (!el?.isConnected) { el = null; return; } const h = html(); if (h !== shown) { shown = h; el.innerHTML = h; } };
money.page = q => { el = q; shown = ''; q.classList.add('mny'); const h = html(); shown = h; q.innerHTML = h; };
/** One line for the widget: "Rent · Thursday · €100.00" */
money.next = () => { const q = money.due()[0]; return q ? `${q.label} · ${when(q.day === 0 ? -1 : q.day)} · ${euro(q.cents)}` : ''; };
/** Opens the phone on this app. */
money.show = (app = 'money') => { const b = document.querySelector('#phoneBtnV2'), m = document.querySelector('#phoneModalV2'); if (!b || !m) return; if (m.style.display !== 'flex') b.click(); setTimeout(() => { if (m.style.display === 'flex') globalThis.BerlinPhoneSkin?.openApp(app); }, 30); };
Tick.every('money.page', 700, () => { if (el) draw(); });
