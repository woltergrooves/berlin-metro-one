// Berlin Life — LookSheet: what you can change while you stand in front of a mirror (roadmap 13b). The mirror itself shows you (people/Wardrobe.js); this is only a narrow board next to it.
//   LookSheet.open({ title, name: true, done })     name: also ask what you are called      LookSheet.close()      LookSheet.on
//   LookSheet.board({ title, html, on, done })   the same narrow board for something else (the boot of your car): html() → what is on it, on(key, value) for everything with data-k / data-v
//   LookSheet.ask({ title, text, value, ok })       one line to type, → what you typed (Promise), '' when you leave it empty
import { self } from '../state/Self.js';
import { BODIES, LOOKS } from '../data/self.js';
import { WEAR, HATS, wearing, closet, putOn } from '../people/Wardrobe.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CSS = `.blLook{position:fixed;z-index:16500;box-sizing:border-box;display:flex;flex-direction:column;background:#fbfaf5;color:#17191c;border-radius:12px;box-shadow:0 12px 40px #000a;font:500 15px/1.3 var(--hudfont,"Helvetica Neue",Arial,sans-serif);overflow:hidden;right:max(12px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top));bottom:max(12px,env(safe-area-inset-bottom));width:min(330px,44vw)}
.blLook *{box-sizing:border-box}.blLook header{flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;background:#f0c419;padding:4px 4px 4px 14px;min-height:48px;font-weight:800;font-size:17px}.blLook .in{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:6px 14px 14px}.blLook h4{margin:12px 0 5px;font-size:14px;font-weight:700}
.blLook button{font:inherit;color:inherit;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent}.blLook .ok{min-height:44px;padding:0 18px;border-radius:9px;background:#17191c;color:#fff;font-weight:700}.blLook .row{display:flex;align-items:center;gap:8px}.blLook .row b{flex:1;text-align:center;font-weight:600}.blLook .ar{flex:none;width:48px;height:44px;border-radius:9px;background:#e6e2d5;font-size:20px;font-weight:700}
.blLook .sw{display:flex;flex-wrap:wrap;gap:4px}.blLook .sw button{width:44px;height:44px;padding:6px;border-radius:50%;background:none}.blLook .sw i{display:block;width:32px;height:32px;border-radius:50%;box-shadow:inset 0 0 0 1px #0003}.blLook .sw .on i{box-shadow:0 0 0 2px #fbfaf5,0 0 0 5px #17191c}.blLook .sw .as i{background:linear-gradient(135deg,#d8d2c2 47%,#17191c 47% 53%,#d8d2c2 53%)!important}
.blLook input{width:100%;min-height:46px;border:2px solid #17191c;border-radius:9px;background:#fff;color:#17191c;padding:0 12px;font:600 17px var(--hudfont,"Helvetica Neue",Arial,sans-serif)}.blLook button:focus-visible,.blLook input:focus-visible{outline:3px solid #1b4b9a;outline-offset:2px}.blLook p{margin:4px 0 12px}
.blLook .it{display:flex;align-items:center;gap:8px;width:100%;min-height:48px;padding:4px 10px;margin-top:4px;border-radius:9px;background:#e6e2d5;text-align:left;font-weight:600}.blLook .it span{flex:1;overflow-wrap:anywhere}.blLook .it i{font-style:normal;color:#1b4b9a;font-weight:700}
.blLook.ask{right:auto;bottom:auto;left:50%;top:max(9vh,env(safe-area-inset-top));transform:translateX(-50%);width:min(420px,92vw)}.blLook.ask .in{padding:12px 14px 14px}.blLook.ask .ok{width:100%;margin-top:10px}
@media (orientation:portrait){.blLook:not(.ask){left:10px;right:10px;width:auto;top:auto;height:44vh}}
html.bl-look #walk3dGo,html.bl-look #walk3dBar,html.bl-look .blRound,html.bl-look #phoneBtnV2,html.bl-look #cityMini,html.bl-look #hint{visibility:hidden!important}`;
let el = null, end = null, styled = false;
function make(cls, title) {
  if (!styled) { styled = true; const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); } LookSheet.close(); el = document.createElement('div'); el.className = `blLook ${cls}`; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', title); for (const e of ['pointerdown', 'pointerup', 'touchstart', 'mousedown', 'click', 'keydown']) el.addEventListener(e, q => q.stopPropagation(), { passive: true }); document.body.append(el); document.documentElement.classList.add('bl-look'); if (document.pointerLockElement) document.exitPointerLock?.(); return el;
}
const step = (L, v, d) => L[(L.indexOf(v) + d + L.length) % L.length];
export const LookSheet = {
  get on() { return !!el; },
  open({ title = 'The mirror', name = true, done = null } = {}) {
    make('', title); end = done; const draw = () => {
      if (!el) return; const l = self.look(), w = wearing(), C = closet(), old = el.querySelector('.in')?.scrollTop || 0, arrows = (k, t) => `<div class="row"><button class="ar" data-k="${k}" data-d="-1" aria-label="Previous">‹</button><b>${esc(t)}</b><button class="ar" data-k="${k}" data-d="1" aria-label="Next">›</button></div>`;
      el.innerHTML = `<header><span>${esc(title)}</span><button class="ok" data-k="ok">Done</button></header><div class="in">${name ? `<h4>Name</h4><input maxlength="24" autocomplete="off" autocapitalize="words" spellcheck="false" aria-label="Your name" placeholder="What are you called?" value="${esc(self.name)}">` : ''}<h4>Figure</h4>${arrows('who', `${BODIES.indexOf(l.who) + 1} of ${BODIES.length}`)}${Object.entries(LOOKS).map(([k, [n, L]]) => `<h4>${n}${w.on !== 'own' && (k === 'top' && w.look.top || k === 'legs' && w.look.legs) ? ' · under your clothes' : ''}</h4><div class="sw" role="group" aria-label="${n}">${L.map((c, i) => `<button data-c="${k}" data-i="${i}" class="${l[k] === i ? 'on ' : ''}${c ? '' : 'as'}" aria-pressed="${l[k] === i}" aria-label="${c ? `${n} ${i}` : 'As it was'}"><i style="background:${c || 'none'}"></i></button>`).join('')}</div>`).join('')}${C.all.length > 1 ? `<h4>Wearing</h4>${arrows('on', w.look.n)}` : ''}${C.hats.length > 1 ? `<h4>Hat and scarf</h4>${arrows('hat', HATS[w.hat].n)}` : ''}</div>`;
      el.querySelector('.in').scrollTop = old; const I = el.querySelector('input'); if (I) I.onchange = () => self.set({ name: I.value.trim().slice(0, 24) });
      el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { const k = b.dataset.k, d = +b.dataset.d; if (I) self.set({ name: I.value.trim().slice(0, 24) }); if (k === 'ok') return LookSheet.close(); if (k === 'who') self.set({ who: step(BODIES, l.who, d) }); if (k === 'on') putOn({ on: step(C.all, C.all.includes(w.on) ? w.on : 'own', d) }); if (k === 'hat') putOn({ hat: step(C.hats, C.hats.includes(w.hat) ? w.hat : 'none', d) }); draw(); el?.querySelector(`[data-k="${k}"][data-d="${d}"]`)?.focus({ preventScroll: true }); }; });
      el.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => { self.set({ [b.dataset.c]: +b.dataset.i }); draw(); }; });
    }; draw();
  },
  board({ title, html, on, done = null }) {
    make('', title); end = done; const draw = () => { if (!el) return; const old = el.querySelector('.in')?.scrollTop || 0; el.innerHTML = `<header><span>${esc(title)}</span><button class="ok" data-k="ok">Done</button></header><div class="in">${html()}</div>`; el.querySelector('.in').scrollTop = old; el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { if (b.dataset.k === 'ok') return LookSheet.close(); on(b.dataset.k, b.dataset.v); draw(); }; }); }; draw();
  },
  ask({ title, text = '', value = '', ok = 'That is me', max = 24 }) {
    return new Promise(done => { make('ask', title); let said = null; end = () => done(said ?? ''); el.innerHTML = `<header><span>${esc(title)}</span></header><form class="in"><p>${esc(text)}</p><input maxlength="${max}" autocomplete="off" autocapitalize="words" spellcheck="false" aria-label="${esc(title)}" value="${esc(value)}"><button class="ok" type="submit">${esc(ok)}</button></form>`; const I = el.querySelector('input'); el.querySelector('form').onsubmit = e => { e.preventDefault(); said = I.value.trim().slice(0, max); I.blur(); LookSheet.close(); }; });
  },
  close() { if (!el) return; const f = end; el.remove(); el = null; end = null; document.documentElement.classList.remove('bl-look'); f?.(); },
};
