// Berlin Life — ui/Vitals: how you are, always in sight (roadmap 13h): three rings under the strip top left, sleep, health and mood. Whatever gets low says so with a word; a tap opens the page Health on your telephone.
//   vitals()        → [{ id, val 0 … 100, low 0 | 1 | 2, word, say }]: the numbers belong to state/Sleep.js and state/Self.js, nothing is decided here
//   lids.shut() · lids.open()   your eyes: they fall shut by themselves when you are exhausted, and open again in the morning with one card: which day, how long you slept, what it did
// A new vital = one line in LIST and an icon. HudState.js draws what is going on just now next to it.
import { Tick } from '../state/Tick.js';
import { clock } from '../state/Clock.js';
import { self } from '../state/Self.js';
import { sleep } from '../state/Sleep.js';
import { word } from '../data/self.js';

const svg = d => `<svg class="ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${d}</svg>`;
export const LOOK = {
  sleep: { n: 'Sleep', c: '#93a9ff', icon: svg('<path d="M20.500 14.600A8.800 8.800 0 0 1 9.400 3.500 9 9 0 1 0 20.500 14.600z"/>') },
  health: { n: 'Health', c: '#63d296', icon: svg('<path d="M12 20.800 3.900 12.600a5.100 5.100 0 0 1 7.200-7.200l.9.9.9-.9a5.100 5.100 0 0 1 7.200 7.200z"/>') },
  mood: { n: 'Mood', c: '#f0c419', icon: svg('<path fill-rule="evenodd" d="M12 2.500a9.500 9.500 0 1 0 0 19 9.500 9.500 0 0 0 0-19zM8.600 8a1.500 1.500 0 1 1 0 3 1.500 1.500 0 0 1 0-3zm6.800 0a1.500 1.500 0 1 1 0 3 1.500 1.500 0 0 1 0-3zM6.900 13.500h10.200a5.200 5.200 0 0 1-10.200 0z"/>') },
};
const LOW = { sleep: ['', 'Tired', 'Exhausted'], health: ['', 'Not well', 'In a bad way'], mood: ['', 'Feeling low', 'Feeling awful'] }, step = v => (v < 15 ? 2 : v < 30 ? 1 : 0);
const LIST = [['sleep', () => sleep.val, () => sleep.step, () => sleep.word], ['health', () => self.val('health')], ['mood', () => self.val('mood')]];
export const vitals = () => LIST.map(([id, v, l, w]) => { const val = Math.round(v()), low = l ? l() : step(val); return { id, val, low, word: LOW[id][low], say: `${LOOK[id].n} ${val} of 100, ${w ? w() : word(id, val)}` }; });
/** A ring that fills clockwise from the top. */
export const ring = (id, val, low = 0, size = 26) => `<span class="vring l${low}" style="--c:${LOOK[id].c};--s:${size}px;--v:${Math.max(1.5, val)}"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.500"/><circle class="v" cx="18" cy="18" r="15.500" pathLength="100"/></svg>${LOOK[id].icon}</span>`;

export const RING = `.vring{position:relative;display:block;flex:none;width:var(--s);height:var(--s);color:var(--c)}.vring>svg:first-child{display:block;width:100%;height:100%;transform:rotate(-90deg)}.vring circle{fill:none;stroke:#ffffff2b;stroke-width:4.500}.vring .v{stroke:currentColor;stroke-linecap:round;stroke-dasharray:var(--v) 100;transition:stroke-dasharray .6s}.vring .ic{position:absolute;inset:0;margin:auto;width:48%!important;height:48%!important}.vring.l1{color:#ffb340}.vring.l2{color:#ff6a55}`;
const CSS = `${RING}
#cleanHudV1 .vrow{display:flex;align-items:center;gap:5px}#hudVitals{position:relative;display:flex;align-items:center;gap:7px;height:34px;box-sizing:border-box;padding:0 8px 0 5px;border:0;border-radius:5px;background:#14171be6;color:#f6f4ec;box-shadow:0 2px 9px #0006;font:700 13px var(--hudfont);cursor:pointer;touch-action:manipulation;white-space:nowrap}#hudVitals::after{content:'';position:absolute;inset:-4px -3px -8px -6px}#hudVitals:focus-visible{outline:2px solid var(--bvg);outline-offset:2px}#hudVitals b{padding-right:2px;color:#ffb340}#hudVitals b.l2{color:#ff6a55}
#hudVitals .vring>svg:first-child{width:100%;height:100%}#hudVitals .vring.l2{animation:vlow 1.600s ease-in-out infinite}#hudVitals .up{animation:vup .7s ease-out}@keyframes vlow{50%{opacity:.45}}@keyframes vup{35%{transform:scale(1.280)}}
#blLids{position:fixed;inset:0;z-index:8900;pointer-events:none;overflow:hidden;--k:0;--t:0s}#blLids i{position:absolute;left:-15%;width:130%;height:64%;background:#050506;transition:transform var(--t) cubic-bezier(.45,0,.3,1)}#blLids .a{top:0;border-radius:0 0 50% 50%/0 0 26% 26%;transform:translateY(calc(-102% + var(--k)*102%));box-shadow:0 0 34px 26px #050506}#blLids .b{bottom:0;border-radius:50% 50% 0 0/26% 26% 0 0;transform:translateY(calc(102% - var(--k)*102%));box-shadow:0 0 34px 26px #050506}#blLids.off i{box-shadow:none}
#blMorning{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:12000;pointer-events:none;display:flex;align-items:center;gap:16px;padding:14px 22px 14px 14px;border-radius:6px;background:#14171bf2;color:#f6f4ec;font:600 15px/1.350 var(--hudfont);box-shadow:inset 0 2px 0 var(--bvg),0 10px 40px #000a;transition:opacity .6s;max-width:88vw}#blMorning strong{display:block;font-size:21px;letter-spacing:-.010em}#blMorning small{display:block;margin-top:3px;font-size:14px;color:#c6c8c4}#blMorning.out{opacity:0}#blMorning .v{transition-duration:1.600s}
@media (orientation:portrait) and (max-width:760px){#hudVitals b{display:none}}@media (prefers-reduced-motion:reduce){#hudVitals .vring{animation:none!important}#blLids i,.vring .v{transition:none!important}}`;

// ── Eyes ──
let el = null, held = false, blink = 0, nextAt = 20;
const put = (k, t) => { if (!el) return; el.classList.toggle('off', !k); el.style.setProperty('--t', `${t}s`); el.style.setProperty('--k', k); };
export const lids = { get held() { return held; }, shut(t = 0.9) { held = true; put(1, t); }, open(t = 1.4) { held = false; blink = 0; nextAt = 20; put(0, t); } };
/** The longer you are up, the longer your eyes stay shut. Behind the wheel that is as dangerous as it is. */
function nod(dt) { if (held || clock.hold) return; const v = sleep.val; if (blink > 0) { if ((blink -= dt) <= 0) put(0, 0.35); return; } if (sleep.step < 2) { nextAt = Math.min(nextAt, 20); return; } if ((nextAt -= dt) > 0) return; const k = 1 - v / 12; nextAt = 19 - 11 * k; blink = 0.28 + 0.75 * k; put(0.8 + 0.2 * k, 0.22); }

const BED = { bed: 'in your own good bed', home: 'in your own bed', floor: 'on the floor', hostel: 'in the dormitory', pension: 'in the pension', grand: 'in the grand hotel', car: 'in the car', estate: 'in the back of the car', jail: 'behind a locked door' };
const long = h => { const m = Math.round(h * 12) * 5; return m < 60 ? `${m} minutes` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`; };
export const slept = L => ({ head: `${clock.weekdayName} · ${clock.hhmm}`, text: `Day ${clock.dayNumber} · slept ${long(L.h)} ${BED[L.kind] || ''}` });
function morning(L) {
  lids.shut(0); setTimeout(() => lids.open(1.5), 450); document.querySelector('#blMorning')?.remove(); const T = slept(L), c = document.createElement('div'); c.id = 'blMorning'; c.setAttribute('role', 'status'); c.innerHTML = `${ring('sleep', L.was, 0, 54)}<span><strong></strong><small></small></span>`; c.querySelector('strong').textContent = T.head; c.querySelector('small').textContent = T.text; document.body.append(c);
  setTimeout(() => c.querySelector('.vring').style.setProperty('--v', L.val), 700); setTimeout(() => c.classList.add('out'), 4200); setTimeout(() => c.remove(), 4900);
}
/** Opens the page Health on the telephone. */
function open() { const b = document.querySelector('#phoneBtnV2'), m = document.querySelector('#phoneModalV2'); if (!b || !m) return; if (m.style.display !== 'flex') b.click(); setTimeout(() => { if (m.style.display === 'flex') globalThis.BerlinPhoneSkin?.openApp('me', 'health'); }, 60); }

/** h = the block of HudSign.js */
export function installVitals(h) {
  const st = document.createElement('style'); st.id = 'hudVitalsCss'; st.textContent = CSS; document.head.append(st); const row = document.createElement('div'), b = document.createElement('button'); row.className = 'vrow'; b.id = 'hudVitals'; b.type = 'button'; b.innerHTML = `${Object.keys(LOOK).map(id => ring(id, 100)).join('')}<b hidden></b>`; b.onclick = e => { e.stopPropagation(); open(); }; row.append(b); h.querySelector('.strip').after(row); document.documentElement.classList.add('bl-state');
  el = document.createElement('div'); el.id = 'blLids'; el.className = 'off'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = '<i class="a"></i><i class="b"></i>'; document.body.append(el);
  sleep.on((what, x) => { if (what === 'slept') morning(x); if (what === 'tired') globalThis.__berlinMetroGame?.ui?.notify?.(x > 1 ? '😴 Your eyes fall shut by themselves. You need a bed, any bed' : '🥱 You are getting tired. A bed would be good, and coffee helps for a while'); });
  const last = {}, name = b.querySelector('b'); const draw = () => {
    const L = vitals(); let bad = null; L.forEach((q, i) => { const r = b.children[i], key = `${q.val}|${q.low}`; if (q.low && (!bad || q.low > bad.low)) bad = q; if (last[q.id]?.key === key) return; const rise = last[q.id] && q.val - last[q.id].val >= 2; r.className = `vring l${q.low}${rise ? ' up' : ''}`; r.style.setProperty('--v', Math.max(1.5, q.val)); last[q.id] = { key, val: q.val }; });
    const t = bad?.word || ''; if (name.textContent !== t) { name.textContent = t; name.hidden = !t; } if (bad) name.className = `l${bad.low}`; const say = `${L.map(q => q.say).join('. ')}. Open Health`; if (b.getAttribute('aria-label') !== say) b.setAttribute('aria-label', say);
  };
  let t = 0, at = performance.now(); Tick.frame('Vitals', { after() { if (t++ % 6) return; const n = performance.now(), dt = Math.min(0.5, (n - at) / 1000); at = n; nod(dt); if (t % 30 !== 1) return; sleep.check(); draw(); } }); draw(); return row;
}
