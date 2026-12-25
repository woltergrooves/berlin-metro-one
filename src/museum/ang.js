// Berlin Life — museum/ang: what only the Alte Nationalgalerie has: marble columns, a panelled foot to the walls, a little beam over every doorway, a thin line of gold under
// the ceiling, and a flight of steps behind a rope (the house has three floors, the game has one).
// ANG.make(ctx) → the room for ctx.enterRoom. The button at the door is in tickets.js.
import { Gallery } from './Gallery.js';
import { PLAN } from './ang.plan.js';
import { WORKS } from './ang.works.js';
import { GUARDS, SAY, VISITORS, HOUSE } from './voices.js';
import { tint } from './Shell.js';

const STYLE = { trim: '#e6dcc6', reveal: '#d9cdb3', ceiling: '#efe8d8', coffer: '#e3d9c3', wood: '#6b4629', leather: '#5b2f28', sill: '#8b7a66', desk: '#cbbd9f', line: '#5b4a30', arch: 0.19, grid: 1, window: { w: 1.6, y0: 0.75 }, column: { shaft: '#6a4438', base: '#d8ccb4', cap: '#e2d5b4' },
  skirt: [[0, 0], [0.035, 0], [0.035, 0.20], [0.02, 0.225], [0.02, 0.25], [0, 0.262]], cornice: [[0, -0.34], [0.015, -0.33], [0.02, -0.24], [0.05, -0.22], [0.055, -0.13], [0.12, -0.07], [0.13, -0.02], [0.15, -0.01], [0.15, 0.03], [0, 0.05]],
  arched: [[0, 0], [0, 0.05], [0.02, 0.06], [0.07, 0.06], [0.08, 0.075], [0.13, 0.075], [0.145, 0.10], [0.19, 0.10], [0.19, 0]], hood: [[0, 0.16, 0.07, 0], [0.16, 0.21, 0.13, 0.05], [0.21, 0.26, 0.19, 0.11]] };
export const extra = {
  about: [[/almost nothing in it|on the beach alone/, '965511'], [/room with the curtain/, '963470'], [/painted a foot/, '966273'], [/in the greenhouse/, '962626'], [/he painted this too/, '958640'], [/this tree nine/, '959549'], [/in this factory/, '958605'], [/That is Unter den Linden/, '965513'], [/one Monet/, '959918'], [/this one by heart/, '965511']],
  style: STYLE,
  furnish(g, h, G) {
    for (const e of h.edges) h.run(G.trim, e, [[0.001, h.Hw - 0.40], [0.012, h.Hw - 0.395], [0.012, h.Hw - 0.37], [0.001, h.Hw - 0.365]], 0, e.len, '#c39a4a'); const f = PLAN.flight; if (!f || f[0] !== h.id) return;
    const [, x, z, W, D] = f, t = G.trim.frame(null), n = 11, d = D * 0.78 / n, top = n * 0.165, z1 = z + D / 2, st = '#d5cab3', a = W / 2; for (let i = 0; i < n; i++) { const y = i * 0.165, b = z1 - i * d; t.box(x - a + 0.2, x + a - 0.2, y, y + 0.165, b - d, b, st, 'kblr').box(x - 0.55, x + 0.55, y + 0.165, y + 0.172, b - d, b + 0.006, '#7d2f2c', 'kblr').box(x - 0.55, x + 0.55, y, y + 0.17, b - 0.001, b + 0.006, tint('#7d2f2c', 0.85), 'kblrt'); } const zb = z - D / 2, zt = z1 - n * d; t.box(x - a + 0.2, x + a - 0.2, top - 0.02, top, zb, zt, st, 'b'); t.box(x - a, x + a, 0, top, zb - 0.001, zb + 0.12, st, 'bt');
    for (const s of [-1, 1]) { const u0 = x + s * a - (s > 0 ? 0.2 : 0), u1 = u0 + 0.2, S = 6; for (let i = 0; i < S; i++) { const za = z1 + 0.12 - (z1 + 0.12 - zt) * i / S, zc = z1 + 0.12 - (z1 + 0.12 - zt) * (i + 1) / S, ya = 0.62 + top * i / S, yb = 0.62 + top * (i + 1) / S, q = (A, B, C, E, k = st) => t.quad(A, B, C, E, k); q([u1, 0, za], [u1, 0, zc], [u1, yb, zc], [u1, ya, za]); q([u0, 0, zc], [u0, 0, za], [u0, ya, za], [u0, yb, zc]); q([u0 - 0.03, ya, za], [u1 + 0.03, ya, za], [u1 + 0.03, yb, zc], [u0 - 0.03, yb, zc], '#c9b48f'); } t.box(u0, u1, 0, top + 0.62, zb, zt, st, 'bk').box(u0 - 0.03, u1 + 0.03, top + 0.62, top + 0.68, zb, zt, '#c9b48f', 'b').box(u0 - 0.06, u1 + 0.06, 0, 0.95, z1 + 0.05, z1 + 0.37, st, 'b').box(u0 - 0.1, u1 + 0.1, 0.95, 1.03, z1 + 0.01, z1 + 0.41, '#c9b48f', 'b'); t.box(u0, u1, 0, top + 0.62, zb - 0.02, zb, st, 'bf'); } t.box(x - a, x + a, top, top + 0.62, zb, zb + 0.14, st, 'b').box(x - a, x + a, top + 0.62, top + 0.68, zb - 0.03, zb + 0.17, '#c9b48f', 'b');
    const R = z1 + 0.75, posts = [-1.05, 0, 1.05]; for (const u of posts) t.turn([[0.14, 0], [0.14, 0.02], [0.03, 0.045], [0.02, 0.07], [0.02, 0.90], [0.035, 0.92], [0.035, 0.96], [0.012, 0.99]], x + u, R, '#b08c46', 10); for (let k = 0; k < 2; k++) { const S = 8, p = i => { const v = i / S; return [x + posts[k] + (posts[k + 1] - posts[k]) * v, 0.90 - 0.16 * Math.sin(v * Math.PI)]; }; for (let i = 0; i < S; i++) { const [xa, ya] = p(i), [xb, yb] = p(i + 1), w = 0.017; t.quad([xa, ya - w, R + w], [xb, yb - w, R + w], [xb, yb + w, R + w], [xa, ya + w, R + w], '#7d2f2c').quad([xb, yb - w, R - w], [xa, ya - w, R - w], [xa, ya + w, R - w], [xb, yb + w, R - w], '#7d2f2c').quad([xa, ya + w, R + w], [xb, yb + w, R + w], [xb, yb + w, R - w], [xa, ya + w, R - w], '#7d2f2c'); } }
    g.floorShade(G, x, z, a, D / 2, 0, 0.12, 0.5); h.blocks.push([x - a - 0.05, x + a + 0.05, zb - 0.02, R + 0.05]);
  },
};
export const ANG = { id: 'ang', the: 'the Alte Nationalgalerie', plan: PLAN, say: SAY.ang, make: ctx => new Gallery(ctx, { plan: PLAN, works: WORKS, voices: { GUARDS: GUARDS.ang, SAY: SAY.ang, VISITORS: VISITORS.ang, HOUSE: HOUSE.ang }, extra }) };
