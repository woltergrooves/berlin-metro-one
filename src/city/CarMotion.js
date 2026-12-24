// Berlin Life — CarMotion (24 Dec 2026): how a car of the traffic follows its way, brakes and pulls away without jerks.
// Pure functions, no drawing. c = { x, z, a, v, acc, path: [[x, z] …], k: next point of the path, h: { len } }. Check: node tools/city/car-motion.mjs

const STEP = 6, FAR = 8;   // bends are looked at every 6 m, 48 m ahead
export const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

/** Adds the stretch a → b to a path. Lanes lie beside the middle of the street, so at a corner two stretches cross or leave a hole: crossing ones are cut where they meet. */
export function join(path, a, b) {
  const l = path.at(-1), m = path.at(-2);
  if (l && m) {
    const ux = l[0] - m[0], uz = l[1] - m[1], vx = b[0] - a[0], vz = b[1] - a[1], D = ux * vz - uz * vx, wx = a[0] - m[0], wz = a[1] - m[1];
    if (Math.abs(D) > 1e-6) { const t = (wx * vz - wz * vx) / D, u = (wx * uz - wz * ux) / D; if (t > 0 && t < 1 && u > 0 && u < 1) { path[path.length - 1] = [m[0] + ux * t, m[1] + uz * t]; path.push(b); return; } }
    if (wx * ux + wz * uz < ux * ux + uz * uz && (l[0] - a[0]) * vx + (l[1] - a[1]) * vz > 0) { path[path.length - 1] = [(l[0] + a[0]) / 2, (l[1] + a[1]) / 2]; path.push(b); return; }   // would jump back
  }
  for (const p of [a, b]) { const q = path.at(-1); if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.8) path.push(p); }
}

/** Where on its way the car is: moves c.k on, and gives the point to steer for (it slides along the way, it does not jump) and the speed the bends ahead allow. null = end of the way. */
export function follow(c) {
  const P = c.path; if (!P[c.k]) return null;
  let bd = 1e9, bk = c.k, bt = 0; for (let k = Math.max(1, c.k); k < Math.min(P.length, c.k + 4); k++) { const [ax, az] = P[k - 1], dx = P[k][0] - ax, dz = P[k][1] - az, L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((c.x - ax) * dx + (c.z - az) * dz) / L2)), d = (ax + dx * t - c.x) ** 2 + (az + dz * t - c.z) ** 2; if (d <= bd) { bd = d; bk = k; bt = t; } }
  if (bk === P.length - 1 && bt > 0.999) { c.k = P.length; return null; } c.k = bk;
  const aim = 3.5 + c.v * 0.55; let k = bk, x = P[k - 1] ? P[k - 1][0] + (P[k][0] - P[k - 1][0]) * bt : P[k][0], z = P[k - 1] ? P[k - 1][1] + (P[k][1] - P[k - 1][1]) * bt : P[k][1], g = null, s = 0, top = 99, last = null, n = 0, next = STEP;
  let px = x, pz = z; while (k < P.length && n < FAR) {
    const dx = P[k][0] - x, dz = P[k][1] - z, L = Math.hypot(dx, dz), to = Math.min(next, g ? 1e9 : aim) - s; if (L < to) { x = P[k][0]; z = P[k][1]; s += L; k++; continue; }
    x += dx / (L || 1) * to; z += dz / (L || 1) * to; s += to; if (!g && s >= aim - 1e-6) g = [x, z]; if (s < next - 1e-6) continue;
    const h = Math.atan2(z - pz, x - px); if (last !== null) { const bend = Math.abs(wrap(h - last)) / STEP; if (bend > 0.004) { const v = Math.max(2.6, Math.sqrt(2.8 / bend)); top = Math.min(top, Math.sqrt(v * v + 3.2 * Math.max(0, s - STEP * 1.5))); } } last = h; px = x; pz = z; n++; next += STEP;
  }
  return { g: g || P.at(-1), top };
}

/** Steers for the point g and moves the car. The turn goes with the speed, as with real wheels: a car that stands does not turn. */
export function steer(c, gx, gz, dt) {
  const dx = gx - c.x, dz = gz - c.z, L = Math.max(2.5, Math.hypot(dx, dz)), bend = Math.max(-0.24, Math.min(0.24, 2 * Math.sin(Math.max(-1.57, Math.min(1.57, wrap(Math.atan2(dz, dx) - c.a)))) / L)), old = c.bend || 0; c.bend = old + (bend - old) * Math.min(1, dt * 7);
  const d = c.v * dt, a = c.a + Math.atan(c.bend * c.h.len * 0.29); c.x += Math.cos(a) * d; c.z += Math.sin(a) * d; c.a = wrap(c.a + c.bend * d);
}

/** How hard to brake for something q metres ahead that drives at speed w (m/s², negative = brake). A car that keeps its distance to a car as fast as itself gives 0. */
export function brakeFor(v, q, w, pull) { const want = 2 + Math.max(0, v * 1.1 + v * (v - w) / (2 * Math.sqrt(pull * 2.6))); return pull * (1 - (want / Math.max(0.4, q)) ** 2); }

/** Pull (m/s²) of a car at speed v that may go at most top, with room for `near` from brakeFor(). */
export function pullFor(v, top, near, pull) { return Math.max(-7.5, Math.min(near, v <= top ? pull * (1 - (v / Math.max(0.1, top)) ** 4) : Math.max(-3, (top - v) * 1.4))); }

/** The foot goes onto the pedal gradually, and faster when it is urgent. */
export function pedal(c, want, dt) { const old = c.acc || 0, r = want < -4 ? 40 : want < old ? 9 : 4; c.acc = old + Math.max(-r * dt, Math.min(r * dt, want - old)); c.v += c.acc * dt; if (c.v <= 0) { c.v = 0; c.acc = Math.max(0, c.acc); } }
