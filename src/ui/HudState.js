// Berlin Life — ui/HudState (25 Dec 2026): the second strip top left, next to the three rings of Vitals.js. Only there when there is something to know: how much is in the tank, what is broken, what parking costs here,
// how much breath you have left, that you are ill, how long the coffee still works, that the police know your coat, what is left in the can.
//   chips()   → [{ id, icon, text, bar 0 … 1 or undefined, low 0 | 1 | 2, say (for the screen reader) }], at most four, the important ones first. A new state of the player = one line there
// HudSign.js draws the strip above it. The numbers belong to Cars.js, Damage.js, Self.js, Years.js, Held.js, Memory.js, Guard.js: nothing is decided here.
import { Tick } from '../state/Tick.js';
import { CARS, MOTOR, REPAIR } from '../data/economy.js';
import { ARMS } from '../data/guard.js';
import { ILLS } from '../data/years.js';
import { cars } from '../state/Cars.js';
import { held } from '../state/Held.js';
import { high } from '../state/High.js';
import { DRUGS, DRINK, STAGES } from '../data/drugs.js';
import { memory } from '../state/Memory.js';
import { pets, WALK } from '../state/Pets.js';
import { self } from '../state/Self.js';
import { readSection } from '../state/Store.js';
import { years } from '../state/Years.js';
import { installVitals } from './Vitals.js';

const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICON = {
  fuel: svg('<path d="M4 20.500V5a1.500 1.500 0 0 1 1.500-1.500h6A1.500 1.500 0 0 1 13 5v15.500M2.500 20.500h12M6.500 7.500h4M13 12h1.500a1.500 1.500 0 0 1 1.500 1.500v3a1.700 1.700 0 0 0 3.400 0V9L16.500 6"/>'), bolt: svg('<path d="M13 2.500 5 13.500h6l-1 8 8-11h-6z"/>'), wrench: svg('<path d="M20 7.500a4.800 4.800 0 0 1-6.500 4.500L7 18.600a2.100 2.100 0 0 1-3-3L10.500 9A4.800 4.800 0 0 1 16.500 3.500L13.700 6.300l2.500 2.500L19 6z"/>'),
  park: svg('<rect x="3.500" y="3.500" width="17" height="17" rx="3"/><path d="M9.500 17V7.500h3.300a3 3 0 0 1 0 6H9.500"/>'), lungs: svg('<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7"/>'), ill: svg('<path d="M12 4.500v15M4.500 12h15"/>'), cup: svg('<path d="M5 9h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10.500h1.400a2.200 2.200 0 0 1 0 4.400H16M8.500 3.800v2.200M12.500 3.800v2.200"/>'),
  glass: svg('<path d="M6 4h12l-1.500 16h-9zM6.800 11h10.400"/>'), spiral: svg('<path d="M12 13a1.500 1.500 0 1 1 1.500-1.500 4 4 0 1 1-4-4 6.500 6.500 0 1 1-4.500 11"/>'), hook: svg('<path d="M14 3.500h4M16 3.500V14a5 5 0 0 1-10 0v-2.500l3 2.500"/>'),
  coat: svg('<path d="M8.500 4 4 7v13h4V11M15.500 4 20 7v13h-4V11M8 20h8M8.500 4 12 8l3.500-4"/>'), can: svg('<path d="M7.500 10.500H14V20H7.500zM9.300 10.500V7h3v3.500M16.500 6.500h.01M19.500 4.500h.01M19.500 8.500h.01"/>'), paw: svg('<path d="M12 12.500c-2.500 0-5 3-5 5.200 0 2.600 2.600 2.300 5 2.300s5 .3 5-2.300c0-2.200-2.500-5.200-5-5.200zM5 11.500h.01M9.300 6.500h.01M14.700 6.500h.01M19 11.500h.01"/>'), bars: svg('<path d="M5 3.500v17M10 3.500v17M14.500 3.500v17M19 3.500v17M3 7.500h18M3 16.500h18"/>'),
};
const T = () => globalThis.BerlinStory?.cars, mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
/** 1 = as good as new, 0 = as broken as it gets. */
export const shape = c => { const L = cars.repair(c).jobs; if (!L.length) return 1; return Math.max(0, 1 - cars.repair(c).all / Math.max(1, CARS[c.k].price * REPAIR.most)); };
export function chips(D = T()?.o.drive?.()) {
  const L = [], put = (id, icon, text, o = {}) => L.push({ id, icon, text, low: 0, ...o }), M = D?.kind === 'car' && D.mine?.c;
  if (M) {
    const km = cars.range(M), e = CARS[M.k].burns === 'power'; put('fuel', e ? 'bolt' : 'fuel', km < 1 ? 'Empty' : `${Math.round(km)} km`, { bar: Math.max(0, Math.min(1, M.fuel || 0)), low: km < 5 ? 2 : km < 15 ? 1 : 0, say: `${e ? 'Battery' : 'Tank'}: ${Math.round((M.fuel || 0) * 100)} percent, ${Math.round(km)} kilometres` });
    const k = shape(M); if (k < 1) put('car', 'wrench', '', { bar: k, low: k < 0.35 ? 2 : k < 0.7 ? 1 : 0, say: `Condition of the car: ${Math.round(k * 100)} percent` });
    if (Math.abs(D.v || 0) < 1.2) { const here = { ...M, x: D.x, z: D.z }, z = T()?.zone?.(here); put('park', 'park', !z ? 'Free' : cars.covered(M) ? 'Paid' : `€${MOTOR.ticket / 100}`, { low: z && !cars.covered(M) ? 1 : 0, say: 'Parking here' }); }
  }
  const J = readSection('jail'); if (J?.on) put('jail', 'bars', `Status ${Math.round(J.st || 0)} · ${Math.max(0, J.left || 0)} ${J.left === 1 ? 'day' : 'days'}`, { say: 'Wing C' });
  const p = high.pm, on = high.list()[0], w = high.want(), { up, down } = high.load(), much = Math.max(up, down) / DRINK.most, low = much > 0.7 ? 2 : much > 0.45 ? 1 : 0;
  if (p >= 0.05) put('pm', 'glass', `${p.toFixed(1)} ‰`, { low: Math.max(low, high.unfit('car') && D?.kind ? 2 : 0), say: STAGES[high.stage()][1] }); if (on && on.v > 0.05) put('high', 'spiral', `${DRUGS[on.k].n} ${on.left >= 1 ? `${Math.round(on.left)} h` : `${Math.max(1, Math.round(on.left * 60))} min`}`, { low: p >= 0.05 ? 0 : low, say: 'Works for another' });
  if (w && w.sev > 0.15) put('want', 'hook', w.k === 'alcohol' ? 'A drink' : DRUGS[w.k].n, { bar: Math.min(1, w.sev), low: w.sev > 0.6 || w.risk ? 2 : 1, say: 'You are craving' }); else if (high.weak) put('weak', 'ill', 'Weak', { low: 1, say: 'After the hospital' }); else if (high.hung) put('hung', 'ill', 'Hangover', { low: 1, say: 'The day after' });
  if (!D?.kind) {
    if (self.wind < 0.97) put('wind', 'lungs', '', { bar: self.wind, low: self.wind < 0.15 ? 2 : self.wind < 0.4 ? 1 : 0, say: `Breath: ${Math.round(self.wind * 100)} percent` });
    const dog = pets.out; if (dog && !dog.cat && dog.m < WALK) put('dog', 'paw', '', { bar: dog.m / WALK, say: `${dog.name}, walk of today` });
    const w = held.id === 'guard' && held.what, g = w && readSection('guard'); if (w === 'tierspray') put('can', 'can', `${Math.max(0, ARMS.tierspray.uses - (g?.spray || 0))} of ${ARMS.tierspray.uses}`, { say: 'Left in the can' }); else if (w === 'knall') put('can', 'can', `${g?.rounds || 0} of ${ARMS.knall.uses}`, { low: g?.rounds ? 0 : 1, say: 'Rounds left' });
  }
  if (years.ill) put('ill', 'ill', ILLS[years.ill.k].n, { low: 1, say: 'You are ill' });
  if (memory.wanted()) put('coat', 'coat', 'Known coat', { low: 1, say: 'The police have a description of what you are wearing' });
  const b = (held.until - performance.now()) / 1000; if (held.pace > 1 && b > 0) put('cup', 'cup', mmss(b), { say: 'You walk faster' });
  return L.slice(0, globalThis.innerWidth < 500 ? 2 : 4);
}
const CSS = `#hudStateV1{display:flex;align-items:center;height:34px;box-sizing:border-box;padding:0 10px;gap:12px;border-radius:5px;background:#14171be6;color:#f6f4ec;box-shadow:0 2px 9px #0006;font-size:13px;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}#hudStateV1 span{display:flex;align-items:center;gap:5px}#hudStateV1 svg{width:16px;height:16px;flex:none}#hudStateV1 i{display:block;width:34px;height:7px;border-radius:2px;background:#ffffff2e;overflow:hidden}#hudStateV1 i u{display:block;height:100%;background:#f6f4ec;transition:width .3s}
#hudStateV1 .l1{color:#ffb340}#hudStateV1 .l1 u{background:#ffb340}#hudStateV1 .l2{color:#ff6a55}#hudStateV1 .l2 u{background:#ff6a55}@media (prefers-reduced-motion:reduce){#hudStateV1 i u{transition:none}}
html.bl-state #cityPlay,html.bl-state #lostPill{top:calc(max(10px,env(safe-area-inset-top)) + 123px)!important}html.bl-state #routeProgress{top:calc(max(10px,env(safe-area-inset-top)) + 119px)!important}
@media (max-width:760px){html.bl-state #dfiV1{top:calc(max(8px,env(safe-area-inset-top)) + 123px)!important}}@media (orientation:portrait) and (max-width:760px){#hudStateV1{gap:9px;padding:0 8px}#hudStateV1 [data-id=ill] b,#hudStateV1 [data-id=coat] b{display:none}#hudStateV1 i{width:26px}html.bl-state #routeProgress{top:calc(max(8px,env(safe-area-inset-top)) + 225px)!important}html.bl-state #navSign{top:calc(max(8px,env(safe-area-inset-top)) + 257px)!important}}`;
/** h = the block of HudSign.js: the strip goes under the first one, in one row with Vitals.js. */
export function installHudState(h) {
  const st = document.createElement('style'); st.id = 'hudState'; st.textContent = CSS; document.head.append(st); const el = document.createElement('div'); el.id = 'hudStateV1'; el.hidden = true; installVitals(h).append(el); let key = '';
  const draw = () => { let L = []; try { L = chips(); } catch (e) { if (!draw.said) { draw.said = true; console.warn('[HudState]', e); } } const ids = L.map(q => q.id + (q.bar === undefined ? '' : '|')).join(); if (ids !== key) { key = ids; el.hidden = !L.length; el.innerHTML = L.map(q => `<span data-id="${q.id}" role="img">${ICON[q.icon]}${q.bar === undefined ? '' : '<i><u></u></i>'}<b></b></span>`).join(''); }
    L.forEach((q, i) => { const s = el.children[i], c = q.low ? `l${q.low}` : '', b = s.lastChild; if (s.className !== c) s.className = c; if (b.textContent !== q.text) b.textContent = q.text; b.hidden = !q.text; if (q.say) s.setAttribute('aria-label', `${q.say}${q.text ? `: ${q.text}` : ''}`); const u = s.querySelector('u'); if (u) u.style.width = `${Math.round(q.bar * 100)}%`; }); };
  let t = 0; Tick.frame('HudState', { after() { if (t++ % 12 === 0) draw(); } }); draw();
}
