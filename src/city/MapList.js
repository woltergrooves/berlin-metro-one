// Berlin Life — MapList (26 Dec 2026): everything on the map as a list, kind by kind. A row of signs under the search field of the big map (CityMap.js): the first opens the overview, the others go straight to
// their list. Three orders: nearest, by district, A to Z. Tap a line and the map flies there; on a wide screen the list stays, on a telephone the card has a way back to it.
//   new MapList(map)   the CityMap: where everything comes from (extra, places, sights, stations, marks, m.d)        reset() when the map opens        hide()        back() the list as it was
// A new kind = one line in KINDS and, when it does not come from map.extra(), one line in `from`.
import { svg, TONE, SHOP } from './MapIcons.js';
import { short } from './MapLines.js';
import { been } from '../state/Been.js';

const KINDS = {
  fun: ['Things to do', 'ticket', TONE.fun, 'To do'], sights: ['Sights', 'star', TONE.sights], hoods: ['Districts', 'blocks', '#5b6068'], spots: ['Seen from a roof', 'eye', TONE.finds],
  food: ['Food and drink', 'cutlery', TONE.food, 'Food'], night: ['Bars and clubs', 'beer', TONE.night, 'Bars'], shops: ['Shops and markets', 'bag', TONE.shops, 'Shops'],
  stations: ['Stations', 'U', '#1b4b9a'], stops: ['Tram and bus stops', 'H', '#17803f', 'Stops'],
  work: ['Work and races', 'flag', TONE.work, 'Work'], yours: ['Yours', 'home', '#8a6200'], homes: ['Homes', 'home', TONE.homes, 'Homes'], car: ['For your car', 'fuel', TONE.car, 'Car'], people: ['People you know', 'person', TONE.people, 'People'], finds: ['Already found', 'photo', TONE.finds],
};
const GROUPS = [['See and do', ['fun', 'sights', 'hoods', 'spots']], ['Eat, drink, buy', ['food', 'night', 'shops']], ['Getting around', ['stations', 'stops', 'car']], ['Your Berlin', ['work', 'yours', 'homes', 'people', 'finds']]], CHIPS = ['fun', 'sights', 'food', 'night', 'shops', 'work', 'stations', 'car', 'homes', 'people'];
const MOST = 80, FONT = 'system-ui,-apple-system,Arial', esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), km = d => (d < 1000 ? `${Math.max(10, Math.round(d / 10) * 10)} m` : `${(d / 1000).toFixed(d < 9950 ? 1 : 0)} km`), num = n => n.toLocaleString('en-GB');
export const CSS = `
#cityMap .cats{display:flex;gap:6px;margin-top:8px;padding:1px 1px 6px;overflow-x:auto;scrollbar-width:none;touch-action:pan-x}#cityMap .cats::-webkit-scrollbar,#cityMap .lst .rows::-webkit-scrollbar{display:none}#cityMap.typing .cats,#cityMap.typing .lst{display:none}
#cityMap .cats button{flex:none;display:flex;align-items:center;gap:7px;height:38px;padding:0 12px 0 6px;border:0;border-radius:6px;background:#fff;color:#16191d;font:700 13px/1 ${FONT};box-shadow:0 0 0 1px #0002,0 2px 7px #0003;cursor:pointer}#cityMap .cats button.on{background:#16191d;color:#fff}#cityMap .cats .all{padding:0 12px 0 9px}
#cityMap .ic{flex:none;display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--c);color:#fff;font:900 15px/1 Arial}#cityMap .ic.q{border-radius:4px}#cityMap .ic.h{color:#f6d022}
#cityMap .lst{display:none;flex-direction:column;margin-top:2px;max-height:var(--lh,60vh);background:#fff;border-radius:8px;box-shadow:0 0 0 1px #0002,0 6px 24px #0005;overflow:hidden;-webkit-user-select:none}#cityMap .lst.on{display:flex}
#cityMap .lst header{flex:none;display:flex;align-items:center;gap:10px;padding:12px 8px 10px 14px}#cityMap .lst header h3{flex:1;margin:0;font:800 18px/1.15 ${FONT}}#cityMap .lst header small{display:block;margin-top:3px;font:600 12px/1.2 ${FONT};color:#5b6068}#cityMap .lst header button{flex:none;width:40px;height:40px;border:0;border-radius:6px;background:none;color:#5b6068;font:700 18px/1 ${FONT};cursor:pointer}#cityMap .lst header .bk{margin-left:-8px;background:#f1f0eb;color:#1b4b9a}
#cityMap .lst .how{flex:none;display:flex;gap:4px;margin:0 14px 10px;padding:3px;border-radius:7px;background:#f1f0eb}#cityMap .lst .how button{flex:1;min-height:34px;border:0;border-radius:5px;background:none;color:#5b6068;font:700 13px/1.1 ${FONT};cursor:pointer}#cityMap .lst .how button.on{background:#fff;color:#16191d;box-shadow:0 1px 3px #0003}#cityMap .lst .how .op{flex:1.15;margin-left:4px}#cityMap .lst .how .op.on{background:#17803f;color:#fff}
#cityMap .lst .rows{overflow:hidden auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y;scrollbar-width:none;padding-bottom:6px;border-top:1px solid #0001}
#cityMap .lst h4{position:sticky;top:0;z-index:1;display:flex;justify-content:space-between;margin:0;padding:8px 14px 6px;background:#f7f6f1;color:#5b6068;font:800 12px/1.2 ${FONT}}#cityMap .lst h4 span{font-weight:600}
#cityMap .lst .rw{display:flex;align-items:center;gap:11px;width:100%;min-height:54px;padding:8px 14px;border:0;border-bottom:1px solid #0000000d;background:none;color:#16191d;font:700 15px/1.2 ${FONT};text-align:left;cursor:pointer}#cityMap .lst .rw:active{background:#e7ecf5}#cityMap .lst .rw.me{background:#e7ecf5}
#cityMap .lst .rw>span:nth-child(2){flex:1;min-width:0;overflow-wrap:anywhere}#cityMap .lst .rw small{display:block;margin-top:2px;color:#5b6068;font:500 13px/1.25 ${FONT}}#cityMap .lst .rw em{flex:none;font:700 13px/1 ${FONT};color:#5b6068;font-variant-numeric:tabular-nums}#cityMap .lst .rw.shut{color:#6b7078}#cityMap .lst .rw.shut .ic{background:${TONE.closed}}#cityMap .lst .rw .ln{display:inline-block;margin:4px 4px 0 0;padding:2px 5px;border-radius:3px;color:#fff;font:800 11px/1.2 ${FONT}}
#cityMap .lst .gr{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px;padding:4px 14px 10px;background:#fff}#cityMap .lst .gr button{display:flex;align-items:center;gap:10px;min-height:58px;padding:8px 9px;border:0;border-radius:7px;background:#f1f0eb;color:#16191d;font:700 14px/1.15 ${FONT};text-align:left;cursor:pointer}#cityMap .lst .gr button:active{background:#e7ecf5}#cityMap .lst .gr small{display:block;margin-top:3px;color:#5b6068;font:600 12px/1.15 ${FONT}}
#cityMap .lst .no{margin:0;padding:20px 16px 22px;color:#5b6068;font:500 14px/1.4 ${FONT}}#cityMap .lst .rows p.end{margin:0;padding:12px 14px;color:#5b6068;font:500 13px/1.35 ${FONT}}
#cityMap .card .bk2{display:flex;align-items:center;gap:5px;margin:-4px 0 8px -4px;height:34px;padding:0 8px 0 4px;border:0;border-radius:5px;background:none;color:#1b4b9a;font:700 14px/1 ${FONT};cursor:pointer}#cityMap.beside .card{left:calc(50% + 216px)}
#cityMap button:focus-visible{outline:3px solid #1b4b9a;outline-offset:2px}`;
const disc = ([, i, c]) => `<span class="ic${i === 'U' ? ' q' : i === 'H' ? ' h' : ''}" style="--c:${c}">${i.length === 1 ? i : svg(i, 17)}</span>`;

export class MapList {
  constructor(map) {
    this.map = map; this.kind = null; this.sort = 'near'; this.open = false; this.at = 0; const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); const top = map.el.querySelector('.top'), C = this.cats = document.createElement('div'), L = this.el = document.createElement('div'); C.className = 'cats'; C.setAttribute('role', 'toolbar'); C.setAttribute('aria-label', 'Lists'); L.className = 'lst'; top.append(C, L);
    C.innerHTML = `<button class="all" data-k="all"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M7 3.500h9M7 9h9M7 14.500h9M2 3.500h.01M2 9h.01M2 14.500h.01"/></svg>List</button>${CHIPS.map(k => `<button data-k="${k}">${disc(KINDS[k])}${KINDS[k][3] || KINDS[k][0]}</button>`).join('')}`;
    C.onclick = e => { const k = e.target.closest('button')?.dataset.k; if (!k) return; if (this.open && (this.kind || 'all') === k) this.hide(); else this.show(k === 'all' ? null : k); }; L.onclick = e => this.tap(e);
    map.input.addEventListener('input', () => map.el.classList.toggle('typing', map.input.value.trim().length > 1));
  }
  /** Is there room for the list beside the card? */
  get wide() { const [w, h] = this.map.size(); return w >= 900 && h >= 500; }
  reset() { this.map.el.classList.remove('typing'); this.kind = null; this.at = 0; this.hide(); }
  hide() { this.open = false; this.el.classList.remove('on'); this.map.el.classList.remove('beside'); this.mark(); }
  back() { this.map.pick = null; this.map.showCard(); this.show(this.kind, true); }
  mark() { for (const b of this.cats.children) { const v = this.open && b.dataset.k === (this.kind || 'all'); b.classList.toggle('on', v); b.setAttribute('aria-pressed', v); } }
  show(kind, keep = false) {
    const M = this.map, F = M.el.querySelector('.flt'); if (F?.classList.contains('on')) M.el.querySelector('.fl').click(); M.input.blur(); M.hits.textContent = ''; M.el.classList.remove('typing'); this.kind = kind; this.open = true; this.el.classList.add('on'); if (!keep) this.at = 0; if (!this.wide) { M.pick = null; M.card.classList.remove('on'); } else M.el.classList.add('beside');
    const [, h] = M.size(), y = this.cats.getBoundingClientRect().bottom; this.el.style.setProperty('--lh', `${Math.max(150, h - y - 66)}px`); this.draw(); const R = this.el.querySelector('.rows'); R.scrollTop = this.at; const c = [...this.cats.children].find(b => b.dataset.k === (kind || 'all')); if (c) this.cats.scrollTo?.({ left: c.offsetLeft - 60, behavior: 'smooth' }); this.mark();
  }
  /** Everything of one kind: { name, x, z, icon, sub, shut, st, s } */
  from(k) {
    const M = this.map, [, icon] = KINDS[k];
    if (k === 'sights') return (M.sights?.() || []).map(p => ({ name: p.name, x: p.x, z: p.z, icon: 'star', sub: p.done ? 'You have been here' : 'Not seen yet', done: p.done })).concat(M.places().filter(p => SHOP[p.kind]?.[0] === k).map(p => ({ name: p.name, x: p.x, z: p.z, icon: SHOP[p.kind][1], sub: p.label })));
    if (k === 'food' || k === 'night' || k === 'shops') return M.places().filter(p => SHOP[p.kind]?.[0] === k).map(p => ({ name: p.name, x: p.x, z: p.z, icon: SHOP[p.kind][1], sub: p.label, shut: !M.openNow(p) }));
    if (k === 'stations') return M.stops.map(p => { const [x, z] = M.hub(p); return { name: p.n, x, z, icon: p.on ? 'train' : p.l.some(l => l[0][0] === 'U') ? 'U' : 'S', st: p, sub: '', s: 0.6 }; });
    if (k === 'stops') return M.halts().map(p => ({ name: p.name, x: p.x, z: p.z, icon: 'H', sub: p.label, s: 0.9 }));
    if (k === 'hoods') return (M.m?.d || []).filter(q => q[2] <= 1).map(([x, z, r, n]) => ({ name: n, x, z, icon, sub: `${r ? 'Neighbourhood' : 'District'}${M.town ? '' : ['', ' · you came through', ' · you walked here'][been.of(n)?.lvl || 0]}`, s: 0.14 }));
    if (k === 'yours') return M.marks().map(p => ({ name: p.name, x: p.x, z: p.z, icon: p.icon, sub: p.label || '' }));
    return M.extra().filter(p => p.k === k).map(p => ({ name: p.name, x: p.x, z: p.z, icon: p.icon, sub: p.label || '', shut: p.shut }));
  }
  /** One of each: the same name within 60 metres is the same thing. */
  all(k) { const seen = new Map(); return this.from(k).filter(p => { if (!p.name || !Number.isFinite(p.x)) return false; const L = seen.get(p.name) || []; if (L.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 60)) return false; L.push(p); seen.set(p.name, L); return true; }); }
  draw() { this.kind ? this.list(this.kind) : this.overview(); }
  overview() {
    let n = 0; const T = GROUPS.map(([t, K]) => { const B = K.map(k => { const L = this.all(k), o = L.some(p => p.shut !== undefined) ? L.filter(p => !p.shut).length : -1; n += L.length; return L.length ? `<button data-k="${k}">${disc(KINDS[k])}<span>${KINDS[k][0]}<small>${o >= 0 && o < L.length ? `${num(o)} of ${num(L.length)} open` : num(L.length)}</small></span></button>` : ''; }).join(''); return B ? `<h4>${t}</h4><div class="gr">${B}</div>` : ''; }).join('');
    this.el.innerHTML = `<header><h3>What there is in Berlin<small>${num(n)} places on the map</small></h3><button class="cl" aria-label="Close the list">✕</button></header><div class="rows">${T}</div>`;
  }
  list(k) {
    const M = this.map, me = M.me(), K = KINDS[k], L0 = this.all(k), can = L0.some(p => p.shut) && L0.some(p => !p.shut), only = can && this.now, L = L0.filter(p => !only || !p.shut); for (const p of L) p.d = Math.hypot(p.x - me.x, p.z - me.z); L.sort((a, b) => a.d - b.d); const cut = L.slice(0, k === 'fun' || k === 'sights' || k === 'stations' || k === 'hoods' ? 1000 : MOST); this.L = cut;
    const part = this.sort === 'near' ? p => (p.d < 1000 ? 'Round the corner' : p.d < 5000 ? 'Within 5 kilometres' : 'Further away') : this.sort === 'hood' ? p => this.hood(p) : p => (/^[a-zäöü]/i.test(p.name) ? p.name[0].toUpperCase().replace('Ä', 'A').replace('Ö', 'O').replace('Ü', 'U') : '0 to 9'), S = new Map(); if (this.sort === 'az') cut.sort((a, b) => a.name.localeCompare(b.name, 'de', { numeric: true })); cut.forEach((p, i) => { const h = part(p); if (!S.has(h)) S.set(h, []); S.get(h).push([p, i]); });
    const open = L0.filter(p => !p.shut).length, sub = `${num(L0.length)} ${L0.length === 1 ? 'place' : 'places'}${can ? `, ${num(open)} open now` : ''}`, row = ([p, i]) => `<button class="rw${p.shut ? ' shut' : ''}" data-i="${i}">${disc([0, p.icon, p.icon === 'S' ? '#17803f' : p.done === false ? '#c9a24b' : K[2]])}<span>${esc(p.name)}${p.st ? `<br>${this.lines(p.st)}` : p.sub ? `<small>${esc(p.sub)}</small>` : ''}</span><em>${km(p.d)}</em></button>`;
    this.el.innerHTML = `<header><button class="bk" aria-label="All lists">‹</button><h3>${K[0]}<small>${sub}</small></h3><button class="cl" aria-label="Close the list">✕</button></header><div class="how">${[['near', 'Nearest'], ...(k === 'hoods' ? [] : [['hood', 'District']]), ['az', 'A to Z']].map(([q, t]) => `<button data-s="${q}" class="${this.sort === q ? 'on' : ''}" aria-pressed="${this.sort === q}">${t}</button>`).join('')}${can ? `<button class="op${only ? ' on' : ''}" aria-pressed="${!!only}">Open</button>` : ''}</div>
      <div class="rows">${[...S].map(([h, P]) => `<h4>${esc(h)}<span>${P.length}</span></h4>${P.map(row).join('')}`).join('') || `<p class="no">${only ? 'Nothing of this is open at the moment. Berlin sleeps too, now and then.' : { people: 'Nobody yet. Say something to somebody in the street, and the next time you know where to find them.', finds: 'Nothing found yet.', yours: 'Nothing here is yours yet.' }[k] || 'Nothing here at the moment.'}</p>`}${L.length > cut.length ? `<p class="end">These are the ${MOST} nearest of ${num(L.length)}. Walk on, and the list comes along.</p>` : ''}</div>`;
  }
  hood(p) { let b = 'Berlin', bd = 1e9; for (const [x, z, r, n] of this.map.m?.d || []) { if (r > 1) continue; const d = Math.hypot(x - p.x, z - p.z) * (r ? 1.25 : 1); if (d < bd) { bd = d; b = n; } } return b; }
  lines(st) { const C = this.map.colours || {}; return [...new Set(st.l.map(l => l[0]))].map(l => `<i class="ln" style="font-style:normal;background:${C[l] || '#5b6068'}${l === 'U4' ? ';color:#16191d' : ''}">${esc(short(l))}</i>`).join(''); }
  tap(e) {
    const b = e.target.closest('button'); if (!b) return; const R = this.el.querySelector('.rows'); if (b.classList.contains('cl')) return this.hide(); if (b.classList.contains('bk')) return this.show(null); if (b.dataset.k) return this.show(b.dataset.k); if (b.dataset.s) { this.sort = b.dataset.s; this.draw(); return; } if (b.classList.contains('op')) { this.now = !this.now; this.draw(); return; }
    const p = this.L?.[b.dataset.i]; if (!p) return; const M = this.map, s = p.s || 0.7; this.at = R.scrollTop; for (const q of R.querySelectorAll('.rw.me')) q.classList.remove('me'); b.classList.add('me'); M.pick = { name: p.name, x: p.x, z: p.z, sub: p.sub, st: p.st, listed: true }; if (this.wide) M.fly(p.x - 216 / s, p.z, s); else { this.hide(); M.fly(p.x, p.z, s); } M.showCard(); M.dirty = true;
  }
}
