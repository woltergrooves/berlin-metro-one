// Berlin Life — districts/calm: what the six quiet districts at the edge of the map share (25 December 2026): grunewald, frohnau, falkenberg, seddin, eiskeller, kirschallee.
//   post(…)        an information board on two legs, as a mark        calm(o => ({ spots, parts, walls }))   makes create(ctx) from a list of places
//   glide(o, …)    you are carried along a line                        Folk      somebody who stands somewhere at certain hours
// Skin, brick, plates, sounds and rider() are the ones of Hakenfelde. Skin takes city metres, y = 0 is the ground. How the list works: docs/DISTRICTS.md, Quiet districts.
import { Build, M, THREE, many, put, sign } from './kit.js';
import { Skin, brick, plates, Snd, along, rider, turned, clamp, mix, smooth, rnd, near, eur, grow, frame, rect, out, bench, inside, grove, leaves, rigid, NIGHT } from './hakenfelde/lib.js';
import { Walker } from '../people/Crowd.js';

export { Build, M, THREE, many, put, sign, Skin, brick, plates, Snd, along, rider, turned, clamp, mix, smooth, rnd, near, eur, grow, frame, rect, out, bench, inside, grove, leaves, rigid, NIGHT, Walker };
export const PI = Math.PI;

/** A board on two legs that looks to +z before turning. lines = what stands on it from far away: [title, second line]. */
export function post(n, x, z, yaw, lines, { bg = '#2f5b3d', col = '#f4f0e2', w = 1.15, h = 0.78, far = 220, y = 1.2 } = {}) {
  return { n, x, z, yaw, far, near: 5, make(g) {
    const k = new Build(); for (const s of [-1, 1]) k.box('#6d5a43', 0.09, y + h / 2 + 0.12, 0.09, s * (w / 2 + 0.02), 0, 0); k.box('#5b4a37', w + 0.2, 0.07, 0.26, 0, y + h / 2 + 0.1, 0).box('#e7e2d3', w, h, 0.04, 0, y - h / 2, 0);
    g.add(k.mesh(M.stone()), plates([{ t: lines[0], w: w - 0.04, h: 0.2, x: 0, y: y + h / 2 - 0.12, z: 0.03, yaw: 0, bg, col, res: 220 }, { t: lines[1] || '', w: w - 0.04, h: h - 0.27, x: 0, y: y - 0.11, z: 0.03, yaw: 0, bg: '#e7e2d3', col: '#3b3a34', size: 0.085, font: 500, res: 220 }]));
  } };
}
/** Outline in city metres of a rectangle as the tools give it: middle, sizes, angle in degrees. */
export const slabAt = (x, z, w, d, deg) => { const a = deg * PI / 180, c = Math.cos(a), s = Math.sin(a); return [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([u, v]) => [x + u * c - v * s, z + u * s + v * c]); };
/** A plain house with a pitched roof on an outline: eaves and ridge above the ground, everything else as in Skin.wall. */
export function cottage(k, gl, R, eaves, ridge, { roof = '#a5523d', hip = 0, over = 0.45, col = '#ebe7dc', trim = '#d9d3c4', plinth = '#8f8a80', ...o } = {}) { k.house(gl, R, 0, eaves, { bay: 2.8, ww: 1.05, wh: 1.35, sill: 1, sh: 2.9, col, trim, ...o }); k.band(R, 0, 0.45, 0.06, plinth); k.roof(R, eaves, ridge - eaves, { hip, over, col: roof, wall: col }); return k; }
/** Pages of a board: each press the next one. */
export const read = (p, label, title, pages, r = 3) => ({ p, r, text: `📖 ${label}`, fn: o => { const s = (o.save.read ||= {}), n = s[title] = ((s[title] ?? -1) + 1) % pages.length; o.store(); o.title(title, pages[n], 6500 + pages[n].length * 28); } });

/** Somebody who is there at certain hours: { x, z, yaw, kind, seed, when(o), pose, sit, seat }. */
export class Folk {
  constructor(o, L) { this.o = o; this.L = L.map(q => ({ ...q, w: new Walker(o.root, { x: q.x, y: q.y || 0, z: q.z, yaw: q.yaw || 0, kind: q.kind, seed: q.seed }) })); for (const q of this.L) for (const k of ['pose', 'sit', 'seat', 'talk', 'act']) if (q[k] !== undefined) q.w[k] = q[k]; }
  update(dt, eye) { for (const q of this.L) if (!q.when || q.when(this.o)) q.w.update(dt, eye, 45); else q.w.drop(); }
  sleep() { for (const q of this.L) q.w.drop(); }
}

/** Carried along P = [[x, z], …] in sec seconds. each(q) with q = { k 0…1, s metres, x, z, yaw, t }; end() when you are there. eye = height, off = [right, back] of your seat. You land at `to`. */
export function glide(o, { n, P, sec, eye = 1.75, off = [0, 0], each, end, to, button, bob = 0.02, ease = 0.1 }) {
  const w = along(P); let yaw, act = null, over = false;
  act = o.ride({ n, f: t => {
    const k = clamp(t / sec), e = k < ease ? k * k / (2 * ease) : k > 1 - ease ? 1 - ease - (1 - k) * (1 - k) / (2 * ease) : k - ease / 2, s = w.L * clamp(e / (1 - ease)), p = w.at(s), a = w.at(Math.min(w.L, s + 3)), b = w.at(Math.max(0, s - 3)), want = Math.atan2(a.x - b.x, a.z - b.z); yaw = yaw === undefined ? want : yaw + turned(want - yaw) * 0.06;
    const q = { k, s, x: p.x, z: p.z, yaw, t }; each?.(q); const done = k >= 1, c = Math.cos(yaw), d = Math.sin(yaw), x = done && to ? to[0] : p.x + c * off[0] - d * off[1], z = done && to ? to[1] : p.z - d * off[0] - c * off[1]; o.follow(x, z); if (done && !over) { over = true; o.later(() => end?.(), 60); }
    return { x, y: done ? 1.68 : eye + Math.sin(t * 1.7) * bob, z, turn: yaw, end: done };
  } }, button || (() => ({ text: '👀 Look around', fn: () => {} })));
  return act;
}

/** make(o) → { spots, parts, walls }.
 *  spots: [{ p: [x, z], r: 3.5, when(o), text: '…' | o => '…' | null, fn(o) }]: the first one that fits is what the yellow button says.
 *  parts: [{ update(dt, eye, x, z), slow(x, z), at(x, z), sleep() }]: what lives; at() goes before the spots, slow() comes about once a second.
 *  walls: [[[x, z], () => [[x0, z0, x1, z1], …]]]: lines you bump into, set again when their tile is loaded again. */
export const calm = (id, make) => ctx => {
  const root = new THREE.Group(); root.name = 'District_' + id; ctx.city.root.add(root); const C = ctx.clock, S = ctx.city.stream, me = ctx.game.player, timers = new Set(); let dead = false, t = 0;
  const o = { ctx, root, C, S, me, season: ctx.season, x: 0, z: 0, night: 0, ride: rider(ctx), say: q => ctx.say(q), title: (n, l, ms = 8000) => ctx.title().show(n, l, ms), store: () => ctx.store(), pay: (c, w) => ctx.pay(c, w), rep: (n, w) => ctx.rep(n, w), time: m => ctx.time(m),
    get save() { return ctx.save; }, get hour() { return ctx.hour; }, get month() { return ctx.season.month; }, get day() { return C.dayNumber; }, get cityDay() { return C.cityDay; }, open: (a, b) => (a < b ? ctx.hour >= a && ctx.hour < b : ctx.hour >= a || ctx.hour < b),
    later: (f, ms) => { const q = setTimeout(() => { timers.delete(q); if (!dead) f(); }, ms); timers.add(q); }, follow: (x, z) => { const p = me.position, r = ctx.city.root.position; p.x = r.x + x; p.z = r.z + z; },
    /** True the first time only. */
    first: k => { const s = ctx.save; if (s[k]) return false; s[k] = 1; ctx.store(); return true; },
    /** True once a day that you really lived through. */
    daily: k => { const s = (ctx.save.on ||= {}), d = C.livedDay ?? C.dayNumber; if (s[k] === d) return false; s[k] = d; ctx.store(); return true; }, did: k => (ctx.save.on || {})[k] === (C.livedDay ?? C.dayNumber),
    wheels: () => { try { return ctx.drive?.()?.kind || null; } catch { return null; } }, busy: () => !!ctx.ground()?.act };
  const { spots = [], parts = [], walls = [] } = make(o), seen = new Map();
  return {
    update(dt, eye, x, z, night) {
      o.x = x; o.z = z; o.night = night || 0; NIGHT.value = o.night; for (const p of parts) p.update?.(dt, eye, x, z); if ((t -= dt) > 0) return; t = 0.9; for (const p of parts) p.slow?.(x, z);
      walls.forEach(([p, L], i) => { if (!near(x, z, p, 260)) return; const q = S.tileAt(p[0], p[1]); if (!q?.done || seen.get(i) === q) return; seen.set(i, q); for (const b of L()) S.block(...b); });
    },
    at(x, z) { o.x = x; o.z = z; for (const p of parts) { const a = p.at?.(x, z); if (a) return a; } for (const s of spots) { if (!near(x, z, s.p, s.r || 3.5) || s.when && !s.when(o)) continue; const q = typeof s.text === 'function' ? s.text(o) : s.text; if (q) return { text: q, fn: () => s.fn(o) }; } return null; },
    sleep() { dead = true; for (const q of timers) clearTimeout(q); for (const p of parts) p.sleep?.(); root.traverse(q => { if (q.isMesh && !q.userData.keep) q.geometry?.dispose(); }); root.removeFromParent(); },
    status: () => ({ parts: parts.length, spots: spots.length }),
    /** For the tools: where the buttons are. */
    list: () => [...spots, ...parts.filter(p => p.q?.p).map(p => p.q)],
  };
};
/** Takes away the trees of the city itself within r of (x, z) where test(x, z) says so. They go far out of sight, not only small: the branches of the nearest trees keep a size of their own. Call it now and then: a tile that comes back brings its trees along. */
export function clearTrees(S, x, z, r, test) { const seen = new Set(); let n = 0; for (const [a, b] of [[-r, -r], [r, -r], [-r, r], [r, r], [0, 0]]) { const t = S.tileAt?.(x + a, z + b); if (!t?.treeA || seen.has(t)) continue; seen.add(t); const A = t.treeA; let hit = false; for (let i = 0; i < A.length; i += 4) if (A[i + 2] > 0.02 && Math.abs(A[i] + t.cx - x) < r && Math.abs(A[i + 1] + t.cz - z) < r && test(A[i] + t.cx, A[i + 1] + t.cz)) { A[i + 2] = 0.01; A[i + 3] = 0.01; A[i] = A[i + 1] = 9e4; hit = true; n++; } if (hit) t.root?.traverse(q => { if (q.name === 'City_Trees' && q.geometry.attributes.iA) q.geometry.attributes.iA.needsUpdate = true; }); } return n; }
