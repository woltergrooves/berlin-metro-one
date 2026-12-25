// Berlin Life — Motion (24 Dec 2026, roadmap 9b): recorded ways of walking and standing. Everybody has one of their own, chosen by who they are.
//   Data: public/assets/people/motion.bin and .json, made by tools/people/build_motion.py from the 100STYLE recordings (CC BY 4.0, makers in the credits).
//   A moment is a row of numbers: rotation vectors of pelvis, chest and head, then directions of thigh, calf, foot, upper arm and forearm, left and right.
//   People.js asks moment() and lays it over the computed pose: running, cycling, sitting, falling and playing an instrument stay computed.
import * as THREE from 'three';
import { clock } from '../state/Clock.js';

let D = null, M = null, wait = null; const S = new Map();
export function loadMotion() {
  return (wait ??= Promise.all([fetch(new URL('/assets/people/motion.json', location.href)).then(r => r.json()), fetch(new URL('/assets/people/motion.bin', location.href)).then(r => r.arrayBuffer())]).then(([j, b]) => {
    const q = new Int16Array(b), d = new Float32Array(q.length), n = j.P + j.F; for (let i = 0; i < q.length; i++) d[i] = q[i] / 32767 * (i % j.C < 9 ? Math.PI : 1); M = j; D = d;
    j.styles.forEach((s, k) => { const at = k * n * j.C, flat = [0, 1].map(o => { let y = 0; for (let f = 0; f < j.F; f++) { const p = at + (j.P + f) * j.C + 21 + o * 3; y += Math.atan2(d[p + 1], Math.hypot(d[p], d[p + 2])); } return y / j.F; }); S.set(s.n, { ...s, at, still: at + j.P * j.C, flat }); });
  }).catch(e => { wait = null; console.warn('[People] recorded movement not loaded', e); }));
}
// Who walks how: name × how often. The clock of the game knows when some have had enough to drink.
const WAYS = {
  male: 'Neutral*5 ArmsBySide*4 HandsInPockets*5 SwingShoulders*4 Proud*2 Strutting*2 Depressed*2 Heavyset*1 Rushed*2 Angry*1 ArmsFolded*1 BigSteps*1 Stiff*1 ArmsBehindBack*1 OnPhoneRight*1 LimpLeft*1',
  female: 'Neutral*5 ArmsBySide*4 HandsInPockets*3 GracefulArms*1 Elated*3 Proud*2 ArmsFolded*3 Rushed*2 SwingShoulders*2 Depressed*2 OnPhoneRight*1 Stiff*1',
  old: 'Old*4 ArmsBehindBack*3 Neutral*2 Heavyset*2 LimpLeft*1',
};
const LIST = Object.fromEntries(Object.entries(WAYS).map(([k, t]) => [k, t.split(' ').flatMap(q => { const [n, c] = q.split('*'); return Array(+c).fill(n); })]));
export function wayOf(seed, info) {
  if (!D) return null; const L = LIST[/old/.test(info.age + info.id) ? 'old' : info.g] || LIST.male, m = clock.minute; if ((m > 1350 || m < 300) && seed % 7 === 3 && !/old/.test(info.id)) return S.get('Drunk'); return S.get(L[Math.floor(seed * 0.61803 % 1 * L.length)]) || S.get('Neutral');
}
export const way = n => S.get(n) || null;
/** One moment: w = weight of the walk at phase ph (0 … 1), i = weight of standing at time t (s). Fills out[C]. */
export function moment(s, ph, w, t, i, out) {
  const { P, F, C } = M, sum = w + i || 1, add = (at, n, x, k) => { x = ((x % n) + n) % n; const a = Math.floor(x), f = x - a, p = at + a * C, q = at + (a + 1) % n * C; for (let j = 0; j < C; j++) out[j] += (D[p + j] * (1 - f) + D[q + j] * f) * k; }; out.fill(0); if (w > 0.001) add(s.at, P, ph * P, w / sum); if (i > 0.001) add(s.still, F, t * 5, i / sum); return out;
}
const _a = new THREE.Vector3(); export const turn = (q, x, y, z) => { const l = Math.hypot(x, y, z); return l < 1e-5 ? q.identity() : q.setFromAxisAngle(_a.set(x / l, y / l, z / l), l); };
export const ready = () => !!D;
