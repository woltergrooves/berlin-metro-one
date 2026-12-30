// Berlin Life — LifeCard: one sheet with a whole life on it, before you get on the train (roadmap 24f). Time stands still while you read it.
//   await LifeCard.show(life, [[label, value], …]) → true = get on the train (the sheet stays, the page starts again behind it), false = stay
import { clock } from '../state/Clock.js';
import { CARD, WHERE } from '../data/lives.js';

const CSS = `.blLife{position:fixed;inset:0;z-index:17100;overflow:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y;background:#0c0d0f;padding:max(14px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(14px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));display:flex;font:500 16px/1.42 var(--hudfont,"Helvetica Neue",Arial,sans-serif);color:#17191c}
.blLife *{box-sizing:border-box}.blLife article{margin:auto;width:min(100%,640px);background:#fbfaf5;border-radius:4px;overflow:hidden}.blLife header{background:#f0c419;padding:10px 20px;font-weight:700;display:flex;justify-content:space-between;gap:12px}.blLife section{padding:18px 20px 20px}.blLife h2{margin:0 0 6px;font-size:clamp(25px,5.4vw,36px);line-height:1.1;font-weight:800;text-wrap:balance}
.blLife p{margin:0 0 8px}.blLife .q{font:500 17px/1.45 Georgia,serif;margin:14px 0;padding-top:12px;border-top:2px solid #17191c}.blLife dl{margin:0 0 14px;display:grid;grid-template-columns:auto 1fr;gap:5px 16px;border-top:2px solid #17191c;padding-top:12px}.blLife dt{color:#5a5f66}.blLife dd{margin:0;font-weight:700;overflow-wrap:anywhere}
.blLife .do{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}.blLife button{flex:1 1 200px;min-height:50px;padding:0 18px;border:0;border-radius:10px;font:inherit;font-weight:800;cursor:pointer;background:#e6e2d5;color:#17191c;-webkit-tap-highlight-color:transparent}.blLife button.go{background:#17191c;color:#fff}.blLife button:disabled{opacity:.55}.blLife button:focus-visible{outline:3px solid #1b4b9a;outline-offset:2px}`;
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), days = n => (n === 1 ? '1 day' : `${n} days`); let el = null, styled = false;
export const LifeCard = {
  get on() { return !!el; }, close() { el?.remove(); el = null; clock.hold = false; },
  html: (l, rows) => `<article><header><span>${esc(CARD.to.replace('{to}', WHERE[l.to]?.[1] || l.to))}</span><span>No. ${l.n}</span></header><section><h2>${esc(l.title)}</h2><p>${l.name ? `${esc(l.name)}, ` : ''}${l.age} years old, ${days(l.days)} in Berlin</p>${l.lines.length ? `<div class="q">${l.lines.map(([, t]) => `<p>${esc(t)}</p>`).join('')}</div>` : ''}<dl>${rows.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl><p>${CARD.warn}</p><div class="do"><button data-k="stay">${CARD.stay}</button><button class="go" data-k="go">${CARD.go}</button></div></section></article>`,
  show(life, rows) {
    return new Promise(ok => {
      if (!styled) { styled = true; const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); } this.close(); if (document.pointerLockElement) document.exitPointerLock?.(); clock.hold = true;
      el = document.createElement('div'); el.className = 'blLife'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'The end of this life'); el.innerHTML = this.html(life, rows); for (const e of ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'click', 'wheel', 'keydown', 'keyup']) el.addEventListener(e, q => q.stopPropagation(), { passive: true }); document.body.append(el);
      el.querySelector('[data-k=stay]').onclick = () => { this.close(); ok(false); }; el.querySelector('[data-k=go]').onclick = e => { for (const b of el.querySelectorAll('button')) b.disabled = true; e.target.textContent = CARD.gone; ok(true); };
    });
  },
};
