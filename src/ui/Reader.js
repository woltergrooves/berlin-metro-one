// Berlin Life — ui/Reader: a real book, open in front of you (docs/BOOKS.md). Reader.open('twain-german-chicago')
//   An ordinary page over the picture, not letters in 3D: sharp, and good for hours. The world goes on (clock, train, weather), but is drawn less often: `game.calm`, that saves the battery.
//   pages      columns of the browser, moved sideways. On a wide screen two pages next to each other. Tap right or left, swipe, or the arrow keys
//   place      chapter, paragraph and character at the top of the page. A new size of letters or another way of holding the device looks that place up again and never moves the bookmark
//   the train  the line on top says the next stop. Tap it to choose where you get off (or it follows the way in the app BVG): it turns yellow one stop before, and again when you are there
//   heights    of the line on top and the one below are fixed: when they change, every page in the book changes
//   quiet      nobody starts a scene while you read (regie: quiet). Police, an inspector or somebody who talks to you closes the book
import { book, books } from '../state/Books.js';
import { ownBooks } from '../state/OwnBooks.js';
import { regie } from '../systems/Regie.js';
import { Tick } from '../state/Tick.js';

const SIZES = [15, 17, 19, 21, 24, 28, 33], SPEED = 1150, GAP = 56, G = () => globalThis.__berlinMetroGame, root = document.documentElement, still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CSS = `html.bl-read body{visibility:hidden}html.bl-read #app,html.bl-read #blRead{visibility:visible}html.bl-read #hud *,html.bl-read #blNotes *,html.bl-read #walk3dGo,html.bl-read #walk3dBar,html.bl-read #phoneBtnV2,html.bl-read #cityMini,html.bl-read .blRound{visibility:hidden!important}
#blRead{--bg:#f5eee0;--ink:#2a241b;--dim:#6f6452;--line:#2a241b22;--key:#7a4a1c;position:fixed;inset:0;z-index:16800;display:grid;place-items:center;background:#0009;touch-action:none;font:500 14px/1.3 -apple-system,system-ui,Arial}#blRead.night{--bg:#12110f;--ink:#c9c0b0;--dim:#968c7b;--line:#ffffff1f;--key:#e0a45c;background:#000c}
#blRead .sh{position:relative;display:flex;flex-direction:column;width:100%;height:100%;background:var(--bg);color:var(--ink);overflow:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}#blRead.big .sh{border-radius:10px;padding:0;box-shadow:0 24px 80px #000b}#blRead.big.two .sh:before{content:'';position:absolute;z-index:1;top:56px;bottom:0;left:50%;width:70px;margin-left:-35px;pointer-events:none;background:linear-gradient(90deg,#0000,#0002 48%,#0003 50%,#0002 52%,#0000)}
#blRead button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}#blRead button:focus-visible{outline:3px solid #f0c419;outline-offset:-3px}#blRead header{position:relative;z-index:4;flex:none;display:flex;align-items:stretch;height:56px}#blRead header>button{flex:none;min-width:68px;color:var(--key);font-size:16px;font-weight:600}#blRead header .mid{flex:1;min-width:0;padding:2px 4px;color:var(--dim);overflow-wrap:anywhere}#blRead .mid b,#blRead .mid small{display:block;font-size:13px;line-height:1.15}#blRead .mid b{font-weight:600}
#blRead.off header{background:#f0c419;color:#17130a}#blRead.off header>button,#blRead.off header .mid{color:#17130a}#blRead.off .mid b{font-size:15px;font-weight:700}
#blRead .pg{flex:1;min-height:0;position:relative;overflow:hidden;margin:6px auto 0}#blRead .tx{height:100%;column-fill:auto;font-family:"Iowan Old Style",Palatino,"Palatino Linotype",Georgia,serif;line-height:1.52;transition:transform .3s cubic-bezier(.25,.8,.3,1)}#blRead .tx.now{transition:none}#blRead .tx p{margin:0;text-align:justify;text-indent:1.4em;-webkit-hyphens:auto;hyphens:auto;orphans:2;widows:2;overflow-wrap:break-word}#blRead .tx p.a{text-indent:0}#blRead .tx .hd{margin:0 0 1.6em;padding-top:1.2em;text-align:center;break-after:avoid;break-inside:avoid}#blRead .tx .hd h2{margin:0;font-size:1.5em;line-height:1.2;font-weight:600}#blRead .tx .hd span{display:block;margin-top:.5em;color:var(--dim);font-style:italic}
#blRead footer{flex:none;box-sizing:border-box;height:37px;white-space:nowrap;display:flex;justify-content:space-between;gap:14px;padding:8px 22px 12px;color:var(--dim);font-size:12.5px;font-variant-numeric:tabular-nums}#blRead .bar{position:absolute;left:0;right:0;bottom:0;height:3px;background:var(--line)}#blRead .bar i{display:block;height:100%;background:var(--key);opacity:.75}
#blRead .pn{position:absolute;inset:0;z-index:5;background:#0005}#blRead .pn[hidden]{display:none}#blRead .pn>div{position:absolute;left:50%;bottom:0;transform:translateX(-50%);box-sizing:border-box;width:min(440px,100%);max-height:86%;overflow:auto;touch-action:pan-y;padding:16px 18px calc(18px + env(safe-area-inset-bottom));border-radius:18px 18px 0 0;background:var(--bg);box-shadow:0 -10px 40px #0006,inset 0 0 0 1px var(--line)}#blRead .pn h3{margin:0 0 10px;font-size:17px}#blRead .pn h4{margin:16px 0 6px;font-size:13px;font-weight:600;color:var(--dim)}#blRead .rw{display:flex;gap:10px}#blRead .pn .rw button{flex:1;min-height:50px;border-radius:12px;box-shadow:inset 0 0 0 1px var(--line);font-size:16px}#blRead .pn .on{box-shadow:inset 0 0 0 2px var(--key)!important;font-weight:700}#blRead .pn .rw button:disabled{opacity:.35}#blRead .pn .li{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:48px;padding:6px 4px;border-top:1px solid var(--line);text-align:left;font-size:16px}#blRead .pn .li small{flex:none;color:var(--dim);font-size:13px}
#blRead .ms{position:absolute;inset:0;z-index:3;display:grid;place-content:center;gap:12px;padding:24px;text-align:center;background:var(--bg);font-size:16px}#blRead .ms[hidden]{display:none}#blRead .ms h2{margin:0;font:600 26px/1.2 "Iowan Old Style",Palatino,Georgia,serif}#blRead .ms p{margin:0;color:var(--dim)}#blRead .ms button{min-height:50px;padding:0 22px;border-radius:12px;box-shadow:inset 0 0 0 1.5px var(--key);color:var(--key);font-weight:600}
@media (max-height:480px){#blRead header{height:46px}#blRead footer{height:27px;padding:3px 22px 7px}#blRead .pg{margin-top:0}}@media (prefers-reduced-motion:reduce){#blRead .tx{transition:none}}`;

/** Your stop, one step further. s = { aim, own (you chose it yourself), after, t }, next = the stops still to come, plan = where the app BVG wants you to get off (or null), t = seconds.
    → '' nothing to say · 'next' it is the next one · 'now' you are there */
export function watchStop(s, next, plan, t) {
  if (s.said === 'now') { if (next[0] === s.after && t - s.t < 90) return 'now'; s.aim = null; s.own = false; s.said = ''; }
  if (!s.own && plan) s.aim = plan; if (!s.aim) return (s.said = ''); const i = next.indexOf(s.aim); if (i === 0) return (s.said = 'next');
  if (i < 0) { if (s.said === 'next') { s.after = next[0]; s.t = t; return (s.said = 'now'); } s.aim = null; s.own = false; return (s.said = ''); }
  if (!s.own && !plan) s.aim = null; return (s.said = '');
}
/** Where the way in the app BVG says you get off, in the words of this train. */
function planned(a) {
  const N = globalThis.BerlinPhoneNetz, to = N?.dest; if (!to) return null; let leg = null; try { leg = N.planHere(to)?.legs?.[0]; } catch { /* no way from here */ }
  const stop = leg && [leg.chip, leg.line].includes(a.line) ? leg.to : to, n = N.norm(stop); return a.next.find(q => N.norm(q) === n) || null;
}

const store = new Map();   // chapters that were fetched
async function fetchChapter(id, c) {
  const k = `${id}/${c}`; if (ownBooks.find(id)) return ownBooks.chapter(id, c); if (store.has(k)) return store.get(k); const r = await fetch(new URL(`/assets/books/${k}.json`, location.href)); if (!r.ok) throw new Error(`${k}: ${r.status}`); const q = await r.json(); store.set(k, q); return q;
}

class Open {
  constructor(b) {
    this.b = b; this.at = books.at(b.id); this.n = 0; this.pages = 1; this.stop = {}; this.turn = 0; const total = b.chapters.reduce((s, q) => s + q[1], 0); this.total = total; const el = this.el = document.createElement('div'); el.id = 'blRead'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', b.title);
    el.innerHTML = `<div class="sh"><header><button data-do="close">‹ Close</button><button class="mid" data-do="stops" aria-live="polite"></button><button data-do="look" aria-label="Letters and light">Aa</button></header><div class="pg"><div class="tx now" lang="${esc(b.lang)}"></div></div><footer><span class="l"></span><span class="r"></span></footer><div class="bar"><i></i></div><div class="ms" hidden></div><div class="pn" hidden></div></div>`;
    [this.pg, this.tx, this.ms, this.pn, this.mid, this.l, this.r, this.bar] = ['.pg', '.tx', '.ms', '.pn', '.mid', '.l', '.r', '.bar i'].map(q => el.querySelector(q)); document.body.append(el); root.classList.add('bl-read');
    for (const n of ['touchstart', 'pointerdown', 'mousedown', 'click']) el.addEventListener(n, e => e.stopPropagation(), { passive: true }); el.addEventListener('click', e => { const d = e.target.closest('[data-do]'); if (d && !d.disabled) this.do(d.dataset.do, d.dataset.x); else if (e.target === this.pn) this.pn.hidden = true; }); this.fingers();
    this.keys = e => { if (e.metaKey || e.ctrlKey || e.altKey) return; e.stopImmediatePropagation(); if (e.type !== 'keydown') return; const k = e.key; if (k === 'Tab' || (k === 'Enter' || k === ' ') && document.activeElement?.closest?.('#blRead button')) return; e.preventDefault(); if (k === 'Escape') { if (this.pn.hidden) Reader.close(); else this.pn.hidden = true; } else if (/^(ArrowRight|ArrowDown|PageDown| )$/.test(k)) this.go(1); else if (/^(ArrowLeft|ArrowUp|PageUp)$/.test(k)) this.go(-1); };
    for (const n of ['keydown', 'keyup']) addEventListener(n, this.keys, true); this.fit = () => { clearTimeout(this.wait); this.wait = setTimeout(() => this.lay(), 120); }; for (const n of ['resize', 'orientationchange']) addEventListener(n, this.fit, { passive: true });
    this.dress(); this.ride(); void this.load(this.at[0]);
  }
  drop() { this.gone = true; for (const n of ['keydown', 'keyup']) removeEventListener(n, this.keys, true); for (const n of ['resize', 'orientationchange']) removeEventListener(n, this.fit); clearTimeout(this.wait); this.el.remove(); root.classList.remove('bl-read'); }
  // ── Letters, light and the size of the page ──
  dress() { const s = books.set, i = Number.isInteger(s.size) ? s.size : Math.min(innerWidth, innerHeight) > 600 ? 3 : 2; this.size = Math.max(0, Math.min(SIZES.length - 1, i)); this.el.classList.toggle('night', !!s.night); }
  lay() {
    if (this.gone || !this.data) return; const W = innerWidth, H = innerHeight, big = Math.min(W, H) > 600, two = W > H && W >= 740, sh = this.el.querySelector('.sh'); this.el.classList.toggle('big', big); this.el.classList.toggle('two', two); sh.style.width = big ? Math.min(W - 48, two ? 1160 : 720) + 'px' : ''; sh.style.height = big ? Math.min(H - 40, two ? 860 : 1040) + 'px' : ''; const g = G(); if (g) g.calm = big ? 66 : 1000;   // on a telephone the page covers everything
    const c = getComputedStyle(sh), room = sh.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight), side = big ? 44 : 22, gap = two ? GAP : 40; this.cols = two ? 2 : 1; const w = Math.floor((room - 2 * side) / 2) * 2, col = two ? (w - gap) / 2 : w; this.step = w + gap; this.one = col + gap; this.pg.style.width = w + 'px';
    Object.assign(this.tx.style, { width: w + 'px', fontSize: SIZES[this.size] + 'px', columnWidth: col + 'px', columnGap: gap + 'px' }); this.pages = Math.floor(this.char(this.P.at(-1), this.P.at(-1).firstChild.length - 1) / this.cols) + 1; this.show(this.find(this.at), true);
  }
  /** In which column does this begin? */
  col(q) { const r = q.getClientRects()[0]; return r ? Math.max(0, Math.floor((r.left - this.tx.getBoundingClientRect().left + 2) / this.one)) : 0; }
  char(p, i) { const t = p.firstChild, L = t.length, r = document.createRange(); for (let k = Math.min(i, L - 1); k < L; k++) { r.setStart(t, k); r.setEnd(t, k + 1); if (r.getClientRects().length) return this.col(r); } return this.col(p); }   // a space at the end of a line has no place of its own
  /** A place in the text → the page it is on now. */
  find([, p, i]) { const q = this.P[Math.min(p, this.P.length - 1)]; return !p && !i ? 0 : Math.floor(this.char(q, i) / this.cols); }
  /** The page → the place in the text where it begins. */
  place(n) {
    if (!n) return [0, 0]; const from = n * this.cols; for (let k = 0; k < this.P.length; k++) { const p = this.P[k], L = p.firstChild.length; if (this.char(p, L - 1) < from) continue; if (this.char(p, 0) >= from) return [k, 0]; let a = 0, b = L - 1; while (b - a > 1) { const m = (a + b) >> 1; if (this.char(p, m) >= from) b = m; else a = m; } return [k, b]; } return [this.P.length - 1, 0];
  }
  // ── Turning over ──
  async load(c, last) {
    const t = ++this.turn; this.ms.hidden = true; let q; try { q = await fetchChapter(this.b.id, c); } catch (e) { if (t !== this.turn || this.gone) return; console.warn('[Reader]', e); return this.say(`<h2>This page did not load</h2><p>Your bookmark is safe. Is there a connection?</p><button data-do="again" data-x="${c}|${last ? 1 : ''}">Try again</button>`); }
    if (t !== this.turn || this.gone) return; const b = this.b; this.data = q; this.c = c; this.before = b.chapters.slice(0, c).reduce((s, k) => s + k[1], 0); const head = q.t || (c ? '' : b.title);
    this.tx.classList.add('now'); this.tx.innerHTML = `${head ? `<div class="hd"><h2>${esc(head)}</h2>${c ? '' : `<span>${esc(b.author)}</span>`}</div>` : ''}${q.p.map((p, i) => `<p${i ? '' : ' class="a"'}>${esc(p)}</p>`).join('')}`; this.P = [...this.tx.querySelectorAll('p')]; if (this.at[0] !== c) this.at = [c, 0, 0, 0]; this.lay(); if (last) { this.show(this.pages - 1, true); this.keep(); } if (b.chapters[c + 1]) fetchChapter(b.id, c + 1).catch(() => {});
  }
  show(n, now) { this.n = Math.max(0, Math.min(this.pages - 1, n)); this.tx.classList.toggle('now', !!now); if (now) void this.tx.offsetWidth; this.tx.style.transform = `translateX(${-this.n * this.step}px)`; this.foot(); }
  /** Only turning a page moves the bookmark. */
  keep() { const [p, i] = this.place(this.n), s = this.before + this.data.p.slice(0, p).reduce((a, q) => a + q.length, 0) + i; this.at = [this.c, p, i, s / this.total]; books.mark(this.b.id, this.at, true); this.foot(); }
  go(d) {
    if (!this.data || !this.ms.hidden && !this.over || !this.pn.hidden) return; if (this.over) { if (d < 0) { this.over = false; this.ms.hidden = true; } return; } const n = this.n + d; if (n >= 0 && n < this.pages) { this.show(n, still()); return this.keep(); } const c = this.c + d; this.show(this.n, still());
    if (c >= 0 && this.b.chapters[c]) { this.at = [c, 0, 0, 0]; void this.load(c, d < 0).then(() => { if (d > 0 && this.c === c) this.keep(); }); } else if (d > 0) { this.over = true; books.finish(this.b.id); this.say(`<h2>The end</h2><p>${esc(this.b.title)}, ${esc(this.b.author)}</p><button data-do="close">Close the book</button><button data-do="first">Read it again</button>`); }
  }
  fingers() {
    const pg = this.el.querySelector('.sh'); let d = null; pg.addEventListener('pointerdown', e => { if (d || !this.data || e.button || e.target.closest('button,.pn')) return; d = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, dx: 0 }; try { pg.setPointerCapture(e.pointerId); } catch { /* gone already */ } });
    pg.addEventListener('pointermove', e => { if (d?.id !== e.pointerId) return; d.dx = e.clientX - d.x; if (Math.abs(d.dx) < 8 && !d.on || !this.ms.hidden || still()) return; d.on = true; const edge = d.dx > 0 ? !this.n : this.n === this.pages - 1; this.tx.classList.add('now'); this.tx.style.transform = `translateX(${-this.n * this.step + d.dx * (edge ? 0.25 : 1)}px)`; });
    const end = e => { if (d?.id !== e.pointerId) return; const q = d, dt = e.timeStamp - q.t, r = this.pg.getBoundingClientRect(); d = null; if (e.type === 'pointercancel') return this.show(this.n); if (Math.abs(q.dx) > Math.min(90, r.width * 0.2) || Math.abs(q.dx) > 28 && dt < 260) return this.go(q.dx < 0 ? 1 : -1); if (q.on) return this.show(this.n); if (dt < 500 && Math.hypot(q.dx, e.clientY - q.y) < 10) this.go(q.x < r.left + r.width * 0.33 ? -1 : 1); };
    for (const n of ['pointerup', 'pointercancel']) pg.addEventListener(n, end);
  }
  foot() { if (!this.data) return; const part = this.at[3], left = Math.ceil(this.total * (1 - part) / SPEED); this.l.textContent = `Page ${this.n + 1} of ${this.pages}`; this.r.textContent = `${Math.round(part * 100)}% · ${left > 90 ? `${Math.round(left / 60)} hours` : `${Math.max(1, left)} min`} left`; this.bar.style.width = part * 100 + '%'; }
  say(h) { this.ms.innerHTML = h; this.ms.hidden = false; }
  // ── The train ──
  ride() {
    const a = globalThis.BerlinWalk3D?.aboard?.(), on = a?.next?.length ? a : null, s = this.stop, say = a && (on || s.said) ? watchStop(s, a.next, planned(a), performance.now() / 1000) : ''; this.train = on; if (a) this.seen = performance.now(); else if (performance.now() - (this.seen || 0) > 20000) this.stop = {}; /* between tunnel and daylight there is no train for a moment */ const b = this.b, k = on && s.aim ? on.next.indexOf(s.aim) : -1;
    const [x, y] = say === 'now' ? [s.aim, 'Get off now'] : say === 'next' ? [`Next stop: ${s.aim}`, 'Get off there'] : on ? [`${on.line} · next stop ${on.next[0]}`, k > 0 ? `${k + 1} stops to ${s.aim}` : 'Tell me when to get off ›'] : [b.title, b.chapters.length > 1 ? this.data?.t || b.author : b.author]; this.el.classList.toggle('off', !!say); const h = `<b>${esc(x)}</b><small>${esc(y)}</small>`; if (h !== this.told) { this.told = h; this.mid.innerHTML = h; } this.mid.disabled = !on;
  }
  // ── Buttons ──
  panel(h) { this.pn.innerHTML = `<div>${h}</div>`; this.pn.hidden = false; }
  look() { const n = !!books.set.night, C = this.b.chapters; this.panel(`<h3>Letters and light</h3><div class="rw"><button data-do="size" data-x="-1" aria-label="Smaller letters" ${this.size ? '' : 'disabled'} style="font-size:15px">A</button><button data-do="size" data-x="1" aria-label="Larger letters" ${this.size < SIZES.length - 1 ? '' : 'disabled'} style="font-size:25px">A</button></div><div class="rw" style="margin-top:10px"><button data-do="night" data-x="" class="${n ? '' : 'on'}">Paper</button><button data-do="night" data-x="1" class="${n ? 'on' : ''}">Night</button></div>${C.length > 1 ? `<h4>Chapters</h4>${C.map((q, i) => `<button class="li${i === this.c ? ' on' : ''}" data-do="chapter" data-x="${i}">${esc(q[0] || `Chapter ${i + 1}`)}</button>`).join('')}` : ''}<div class="rw" style="margin-top:14px"><button data-do="shut">Done</button></div>`); }
  do(f, x) {
    if (f === 'close') Reader.close(); else if (f === 'look') this.look(); else if (f === 'shut') this.pn.hidden = true; else if (f === 'size') { books.change({ size: this.size + +x }); this.dress(); this.lay(); this.look(); } else if (f === 'night') { books.change({ night: x ? 1 : 0 }); this.dress(); this.look(); }
    else if (f === 'chapter' || f === 'first') { const c = +x || 0; this.over = false; this.pn.hidden = true; this.at = [c, 0, 0, 0]; void this.load(c).then(() => { if (this.c === c) this.keep(); }); } else if (f === 'again') { const [c, l] = x.split('|'); void this.load(+c, !!l); }
    else if (f === 'stops' && this.train) this.panel(`<h3>Where do you get off?</h3>${this.train.next.map(n => `<button class="li${n === this.stop.aim ? ' on' : ''}" data-do="aim" data-x="${esc(n)}">${esc(n)}</button>`).join('')}`); else if (f === 'aim') { this.stop = { aim: x, own: true }; this.pn.hidden = true; this.ride(); }
  }
}

let now = null;
/** Something happens that is more important than a book. */
const called = () => regie.busy('talk') || regie.busy('chase') || root.classList.contains('bl-sheet') || !!document.getElementById('walk3dChoice') || !!document.querySelector('#boot:not(.hidden)');
export const Reader = {
  get on() { return !!now; },
  open(id) {
    const b = book(id), g = G(); if (now || !b || !books.has(id)) return false; if (called()) { g?.ui?.notify?.('Not now, somebody wants something from you'); return false; }
    if (!document.getElementById('blReadCss')) { const s = document.createElement('style'); s.id = 'blReadCss'; s.textContent = CSS; document.head.append(s); }
    g?.input?.letGo?.(); if (document.pointerLockElement) document.exitPointerLock?.(); document.activeElement?.blur?.(); now = new Open(b); return true;
  },
  close() { if (!now) return; const q = now, g = G(); now = null; q.drop(); if (g) g.calm = 0; if (q.data) books.mark(q.b.id, q.over ? [0, 0, 0, 0] : q.at); },
};
regie.watch('quiet', () => !!now);
Tick.every('reader', 500, () => { if (!now) return; if (called()) return Reader.close(); now.ride(); });
