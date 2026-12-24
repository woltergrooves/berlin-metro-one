// Berlin Life — Damage: what a blow does to a car (roadmap 13d). Only rules and words, no pictures (city/Dents.js) and no money (state/Cars.js). Nothing here is luck: the same blow does the same thing.
//   hurt(D, box, u, w, d) → what is new       D = { h: [[u, w, s]], p: { … } }, box = { k, hl, hw }, u forward and w to the right from the middle of the car (metres), d = m/s that you lost
//   jobs(D) → what has to be done              mended(D, id)              worn(k, n, key) = a car with n old dents, always the same ones for the same key
// h: places that were hit, s under BENT = only the paint · p: bf br bumpers (1 hangs, 2 gone) · fl fr rl rr lamps · wf wr wl wk windows, front rear left right (1 cracked, 2 gone) · dl dr doors
//    pull −1 … 1 = it wants to go left or right · eng 1 smokes, 2 broken
import { chance } from './Chance.js';
import { PARTS, SIZE } from '../data/cars.js';

export const BENT = 0.22, MOST = 14;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), r2 = v => Math.round(v * 100) / 100;
export const fresh = () => ({ h: [], p: {} });
export const whole = D => !D || !D.h.length && !Object.keys(D.p).length;
const has = (k, part) => { const P = PARTS[k.replace('my_', '')]; return !P ? /^w|^[fr][lr]$/.test(part) : part[0] === 'b' ? P[0].includes(part[1]) : part[0] === 'w' ? P[1].includes(part[1]) : true; };
/** A mark: near an old one it only gets deeper. */
function mark(D, u, w, s) { const o = D.h.find(q => Math.hypot(q[0] - u, q[1] - w) < 0.42); if (o) { o[2] = r2(Math.min(1.35, Math.max(o[2], s) + Math.min(o[2], s) * 0.45)); return; } D.h.push([r2(u), r2(w), r2(s)]); if (D.h.length > MOST) D.h.splice(D.h.indexOf(D.h.reduce((a, b) => (b[2] < a[2] ? b : a))), 1); }
export function hurt(D, { k, hl, hw }, u, w, d) {
  if (d < 1.1) return []; const end = hl - Math.abs(u) < hw - Math.abs(w) + 0.04, F = u > 0 ? 'f' : 'r', S = w > 0 ? 'r' : 'l', P = D.p, out = [], set = (n, v) => { if (has(k, n) && (P[n] || 0) < v) { P[n] = v; out.push(n + v); } }; u = clamp(u, -hl, hl); w = clamp(w, -hw, hw); if (end) u = Math.sign(u) * hl; else w = Math.sign(w) * hw;
  mark(D, u, w, d < 2 ? 0.12 : clamp((d - 0.6) / 8, BENT, 1.2));
  if (end) {
    if (Math.abs(w) > hw * 0.42 ? d > 3 : d > 6.5) set(F + S, 1); if (d > 6.5) set(F + (S === 'l' ? 'r' : 'l'), 1); const b = 'b' + F; if (d > 8.5 || P[b] && d > 3.2) set(b, 2); else if (d > 4) set(b, 1); if (d > 7.5) set('w' + F, d > 13 ? 2 : 1);
    if (F === 'f') { if (d > 13.5 || P.eng && d > 7) { if ((P.eng || 0) < 2) { P.eng = 2; out.push('eng2'); } } else if (d > 7 && !P.eng) { P.eng = 1; out.push('eng1'); } }
  } else { const mid = Math.abs(u) < hl * 0.5; if (mid && d > 4.2) set('d' + S, 1); if (mid && d > 5) set(S === 'l' ? 'wl' : 'wk', d > 8 ? 2 : 1); if (!mid && d > 5) set(F + S, 1); }
  if (d > 5 && (end ? Math.abs(w) > hw * 0.35 : Math.abs(u) > hl * 0.4)) { const was = P.pull || 0; P.pull = r2(clamp(was + (w > 0 ? 1 : -1) * Math.min(0.5, d * 0.035), -0.8, 0.8)); if (Math.abs(P.pull) < 0.1) delete P.pull; else if (!was) out.push('pull'); }
  return out;
}
/** On the roof. */
export function rolled(D, k) { if (has(k, 'wf') && !D.p.wf) D.p.wf = 1; }

const NAME = { bf: 'Front bumper', br: 'Rear bumper', fl: 'Headlamp, left', fr: 'Headlamp, right', rl: 'Rear lamp, left', rr: 'Rear lamp, right', wf: 'Windscreen', wr: 'Rear window', wl: 'Side window, left', wk: 'Side window, right', dl: 'Door, left', dr: 'Door, right', pull: 'Wheels out of line', eng: 'Radiator, it smokes', eng2: 'Engine' };
const KIND = n => (n[0] === 'b' ? 'bumper' : n[0] === 'w' ? 'window' : n === 'pull' ? 'pull' : n[0] === 'd' ? 'door' : 'lamp');
/** → [{ id, kind (REPAIR in economy.js), name, at: [u, w] on the car, drive = you notice it when you drive }]. at as part of half the length and width */
export function jobs(D) {
  if (whole(D)) return []; const L = [], P = D.p; if (P.eng) L.push({ id: 'eng', kind: P.eng > 1 ? 'engine' : 'smoke', name: P.eng > 1 ? NAME.eng2 : NAME.eng, at: [1, 0], drive: true }); if (P.pull) L.push({ id: 'pull', kind: 'pull', name: NAME.pull, at: [0.6, P.pull > 0 ? 1 : -1], drive: true });
  const AT = { bf: [1, 0], br: [-1, 0], fl: [1, -0.7], fr: [1, 0.7], rl: [-1, -0.7], rr: [-1, 0.7], wf: [0.4, 1], wr: [-1, 0.2], wl: [0, -1], wk: [0, 1], dl: [0.1, -1], dr: [0.1, 1] }; for (const n of Object.keys(AT)) if (P[n]) L.push({ id: n, kind: KIND(n), name: NAME[n], at: AT[n], drive: KIND(n) === 'lamp' || n === 'wf' });
  D.h.forEach(([u, w, s], i) => L.push({ id: 'h' + i, kind: s < BENT ? 'scratch' : 'dent', name: s < BENT ? 'Scratch' : s > 0.7 ? 'Large dent' : 'Dent', at: null, u, w })); return L;
}
/** Takes these things away. ids = names from jobs(); null = all of it. */
export function mended(D, ids = null) { if (!ids) { D.h = []; D.p = {}; return; } D.h = D.h.filter((_, i) => !ids.includes('h' + i)); for (const i of ids) delete D.p[i]; }
/** An old car: n dents that were there before you. */
export function worn(k, n, key) {
  const D = fresh(), [L, W] = SIZE[k], hl = L / 2, hw = W / 2, m = Math.min(9, Math.ceil(n * 0.8)); for (let i = 0; i < m; i++) { const h = q => chance('worn:' + key, `${q}${i}`, 0), side = h('side'), a = h('at') * 2 - 1, s = i % 3 === 2 ? 0.13 : 0.24 + h('deep') * 0.2; D.h.push(side < 0.3 ? [hl, r2(a * hw * 0.8), r2(s)] : side < 0.5 ? [-hl, r2(a * hw * 0.8), r2(s)] : [r2(a * hl * 0.8), side < 0.75 ? r2(hw) : r2(-hw), r2(s)]); } if (n > 6 && chance('worn:' + key, 'lamp', 0) < 0.4) D.p.rl = 1; return D;
}
/** In words, for the telephone and for whoever looks at it. */
export function look(D) { const J = jobs(D), n = J.filter(j => j.kind === 'dent').length, s = J.filter(j => j.kind === 'scratch').length, R = J.filter(j => j.kind !== 'dent' && j.kind !== 'scratch').map(j => j.name.toLowerCase()); return [...R, ...(n ? [`${n} dent${n > 1 ? 's' : ''}`] : []), ...(s ? [`${s} scratch${s > 1 ? 'es' : ''}`] : [])]; }
