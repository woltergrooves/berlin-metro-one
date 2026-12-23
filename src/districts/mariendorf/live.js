import { near, PI, THREE } from './lib.js';
import { Derby } from './derby.js';
import { TRAB_WALLS } from './trab.js';
export const ITEMS = [];
export function create(ctx) {
  const root = new THREE.Group(); root.name = 'District_Mariendorf'; ctx.city.root.add(root); const S = ctx.city.stream, me = ctx.game.player, title = (t, l, ms = 8000) => ctx.title().show(t, l, ms); let px = 0, pz = 0, slow = 0;
  const seat = { me, ride(act, button) { const G = ctx.ground(); if (!G.mdfAt) { const own = G.at.bind(G); G.mdfAt = true; G.at = (x, z) => { const b = G.act?.mdf?.(); return b ? { ...b, hold: true } : own(x, z); }; } me.pitch = 0; me.__speed = 0; act.t = 0; act.x = act.z = act.yaw = 0; act.mdf = button; G.act = act; return act; } };
  const D = new Derby(ctx, root, seat, title); const held = new Map(), WALLS = [...TRAB_WALLS], solid = () => { for (const q of WALLS) { if (Math.abs(q[0] - px) > 220 || Math.abs(q[1] - pz) > 220) continue; const t = S.tileAt(q[0], q[1]); if (t?.done && held.get(q) !== t && S.block(...q)) held.set(q, t); } };
  return { update(dt, eye, x, z, night) { px = x; pz = z; D.update(dt, eye, x, z, night); if ((slow -= dt) > 0) return; slow = 0.7; solid(); }, at: (x, z) => D.at(x, z), sleep() { D.drop(); root.removeFromParent(); }, status: () => ({ st: D.st.k, t: D.st.t, pad: D.pad }) };
}
