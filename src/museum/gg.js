// Berlin Life — museum/gg: what only the Gemäldegalerie has: the long hall with its pillars and round lanterns, and quiet grey-white mouldings.
// GG.make(ctx) → the room for ctx.enterRoom. The button at the door is in tickets.js.
import { Gallery } from './Gallery.js';
import { PLAN } from './gg.plan.js';
import { WORKS } from './gg.works.js';
import { GUARDS, SAY, VISITORS, HOUSE } from './voices.js';
import { tint } from './Shell.js';

const PI = Math.PI, BAY = [-12, -6, 0, 6, 12], POST = [-15, -9, -3, 3, 9, 15], AISLE = 4.2, RL = 2.05, LOW = 0.45;
/** Ceiling of the Wandelhalle: a round lantern over every bay, beams from pillar to pillar, a lower light over the side aisles. */
function lanterns(h, G, st) {
  const g = G.trim, c = st.ceiling, { H, Hw, cove, r } = h, keep = g.light, hx = AISLE, hz = 3; g.light = () => 0.84; h.run && h.edges.forEach(e => h.run(g, e, [[0.001, Hw], [cove * 0.12, Hw + cove * 0.45], [cove * 0.45, Hw + cove * 0.85], [cove, H]], 0, e.len, c)); const down = (x0, x1, z0, z1, y, k) => g.face([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], k);
  for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const z = r.z - 18 + i * 3; g.light = p => 0.84 - 0.10 * Math.abs(p[0]) / 7; if (s < 0) down(h.x0 + cove, -hx, z, z + 3, H, c); else down(hx, h.x1 - cove, z, z + 3, H, c); } for (const [a, b] of [[-18, -15], [15, 18]]) { g.light = () => 0.8; down(-hx, hx, r.z + a, r.z + b, H, c); }
  for (const z0 of BAY) {
    const cz = r.z + z0, A = [...Array.from({ length: 32 }, (_, i) => i / 32 * PI * 2), ...[[hx, hz], [hx, -hz], [-hx, -hz], [-hx, hz]].map(([x, z]) => (Math.atan2(x, z) + PI * 2) % (PI * 2))].sort((a, b) => a - b); for (let i = 0; i < A.length; i++) { const a = A[i], b = i + 1 < A.length ? A[i + 1] : A[0] + PI * 2; if (b - a < 1e-4) continue; const at = (t, q) => [Math.sin(t) * q, cz + Math.cos(t) * q], sq = t => at(t, Math.min(hx / Math.max(1e-6, Math.abs(Math.sin(t))), hz / Math.max(1e-6, Math.abs(Math.cos(t))))), F = (P, y0, Q, y1, l) => { g.light = () => l; g.face([P[1][0], y0, P[1][1]], [Q[1][0], y1, Q[1][1]], [Q[0][0], y1, Q[0][1]], [P[0][0], y0, P[0][1]], c); };
      F([sq(b), sq(a)], H, [at(b, RL + 0.16), at(a, RL + 0.16)], H, 0.88); F([at(b, RL + 0.16), at(a, RL + 0.16)], H, [at(b, RL + 0.12), at(a, RL + 0.12)], H - 0.07, 0.8); F([at(b, RL + 0.12), at(a, RL + 0.12)], H - 0.07, [at(b, RL), at(a, RL)], H - 0.07, 0.86); F([at(b, RL), at(a, RL)], H - 0.07, [at(b, RL * 0.94), at(a, RL * 0.94)], H + 0.75, 1.02);
      const q = RL * 0.94, L = G.glow; L.face([0, H + 0.72, cz], [at(b, q)[0], H + 0.72, at(b, q)[1]], [at(a, q)[0], H + 0.72, at(a, q)[1]], [0, H + 0.72, cz], [[1, 1.02, 1.035], [0.93, 0.95, 0.965], [0.93, 0.95, 0.965], [1, 1.02, 1.035]], undefined, [0, -1, 0]); }
    g.light = () => 0.62; for (const o of [-0.95, 0, 0.95]) { const l = Math.sqrt((RL * 0.94) ** 2 - o * o); g.box(-l, l, H + 0.64, H + 0.71, cz + o - 0.022, cz + o + 0.022, st.steel, 'lrt').box(o - 0.022, o + 0.022, H + 0.64, H + 0.71, cz - l, cz + l, st.steel, 'kft'); }
  }
  g.light = (p, n) => (n[1] < -0.5 ? 0.70 : 0.84); for (const z of POST) g.box(-hx, hx, H - LOW, H, r.z + z - 0.2, r.z + z + 0.2, c, 'tlr'); for (const s of [-1, 1]) { g.box(s * hx - 0.2, s * hx + 0.2, H - LOW, H, r.z - 18, r.z + 18, c, 'tfk'); for (const z of POST) g.box(Math.min(s * hx, s * (7 - cove * 0.5)), Math.max(s * hx, s * (7 - cove * 0.5)), H - LOW, H, r.z + z - 0.2, r.z + z + 0.2, c, 'tlr'); } g.light = keep;
}
const STYLE = { trim: '#dfdcd2', skirtColor: '#a7a295', reveal: '#cfcbbf', lamps: { hall: BAY.flatMap(z => [[-1, z - 1], [1, z - 1], [-1, z + 1], [1, z + 1]]) }, ceiling: '#f3f1ea', wood: '#6f5643', leather: '#2d2a28', column: null, ceilings: { hall: lanterns } };
export const extra = {
  about: [[/uncle Dieter/, '869623'], [/nobody smile/, '868769'], [/that dog/, '869327'], [/paint the glass/, '870774'], [/it was a Rembrandt/, '865524'], [/the hand, only/, '868879'], [/food in it/, '864593'], [/eight corners/, '868879']],
  style: STYLE,
  /** Square pillars with a slim groove down each side. */
  furnish(g, h, G) {
    if (h.id === 'foyer') { const t = G.trim.frame(null), n = 48; for (const [q, w, col] of [[3.1, 0.16, '#6f6a60'], [2.8, 0.03, '#6f6a60'], [0.42, 0.05, '#6f6a60']]) for (let i = 0; i < n; i++) { const a = i / n * PI * 2, b = (i + 1) / n * PI * 2, P = (k, e) => [h.r.x + Math.sin(k) * e, 0.0025, h.r.z + Math.cos(k) * e]; t.face(P(a, q), P(b, q), P(b, q - w), P(a, q - w), col); } }
    if (h.id !== 'hall') return; const c = '#dcd8cb', t = G.trim.frame(null), H = h.H - LOW; for (const z0 of POST) for (const s of [-1, 1]) { const x = s * AISLE, z = h.r.z + z0, a = 0.27; t.box(x - a - 0.05, x + a + 0.05, 0, 0.16, z - a - 0.05, z + a + 0.05, tint(c, 0.86), 'b'); for (const [y0, y1] of [[0.16, 1.4], [1.4, 3.2], [3.2, 5.6], [5.6, H]]) t.box(x - a, x + a, y0, y1, z - a, z + a, c, 'tb'); for (const k of [-1, 1]) { t.box(x - 0.02, x + 0.02, 0.4, H - 0.5, z + k * a - 0.002, z + k * a + 0.002, tint(c, 0.62), 'lrtb'); t.box(x + k * a - 0.002, x + k * a + 0.002, 0.4, H - 0.5, z - 0.02, z + 0.02, tint(c, 0.62), 'kftb'); } t.box(x - a - 0.04, x + a + 0.04, H - 0.12, H, z - a - 0.04, z + a + 0.04, c, 't'); g.floorShade(G, x, z, a, a, 0, 0.1, 0.4); g.blockOf(h, x, z, a, a, 0); } },
};
export const GG = { id: 'gg', the: 'the Gemäldegalerie', plan: PLAN, say: SAY.gg, make: ctx => new Gallery(ctx, { plan: PLAN, works: WORKS, voices: { GUARDS: GUARDS.gg, SAY: SAY.gg, VISITORS: VISITORS.gg, HOUSE: HOUSE.gg }, extra }) };
