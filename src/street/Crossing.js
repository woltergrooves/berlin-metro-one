// Berlin Life — Crossing (Dec 2026): from the platform to the street and back without a black screen. The last picture stays on the glass
// while the other world is put in place, moves on in your walking direction and dissolves into the new view.
let cv = null, tag = null, on = false, t0 = 0, timer = 0;
function make() {
  cv = document.createElement('canvas'); tag = document.createElement('div'); cv.id = 'blCross'; tag.id = 'blCrossTag'; const st = document.createElement('style');
  st.textContent = '#blCross{position:fixed;inset:0;width:100%;height:100%;z-index:27;pointer-events:none;display:none;will-change:transform,opacity;transform-origin:50% 55%}#blCrossTag{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 96px);transform:translateX(-50%);z-index:59;background:#1b4b9a;color:#fff;font:700 15px system-ui,-apple-system,Arial;padding:10px 16px;border-radius:4px;box-shadow:0 0 0 2px #fff,0 5px 18px #0007;opacity:0;transition:opacity .25s;pointer-events:none;width:max-content;max-width:86vw;box-sizing:border-box;text-align:center;text-wrap:balance}'; document.head.append(st); document.body.append(cv, tag);
}
export const Crossing = {
  get on() { return on; },
  /** draw() renders the scene once; the picture is taken straight after it. */
  hold(renderer, draw, text = '') {
    if (!cv) make(); clearTimeout(timer); if (!on) { try { draw(); const s = renderer.domElement, k = Math.min(1, 1100 / s.width); cv.width = Math.round(s.width * k); cv.height = Math.round(s.height * k); cv.getContext('2d').drawImage(s, 0, 0, cv.width, cv.height); } catch (e) { console.warn('[Crossing]', e); } cv.style.transition = 'none'; cv.style.opacity = '1'; cv.style.transform = 'scale(1)'; cv.style.filter = 'none'; cv.style.display = 'block'; void cv.offsetWidth; cv.style.transition = 'transform 2.6s cubic-bezier(.2,.5,.4,1),filter 1.2s .35s'; cv.style.transform = 'scale(1.09)'; cv.style.filter = 'blur(5px) brightness(.86)'; on = true; t0 = performance.now(); }
    tag.textContent = text; timer = setTimeout(() => { if (on && text) tag.style.opacity = '1'; timer = setTimeout(() => Crossing.release(), 45000); }, 420);
  },
  release() { if (!on) return; on = false; clearTimeout(timer); tag.style.opacity = '0'; cv.style.transition = 'opacity .62s ease,transform .75s ease-in'; cv.style.opacity = '0'; cv.style.transform = 'scale(1.3)'; timer = setTimeout(() => { if (!on) { cv.style.display = 'none'; cv.width = 0; } }, 780); Crossing.last = Math.round(performance.now() - t0); },
  last: 0,   // ms the picture was held
};
