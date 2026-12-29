// Berlin Life — walk/Feet: walking and jumping, and what is under your feet. Also the camera: the city needs a longer view than a platform.
import { CONFIG } from '../config.js';
import { held } from '../state/Held.js';
import { self } from '../state/Self.js';
import { you, status } from './Player.js';
import { game, city, local, setPos } from './City.js';
import { entering } from './Arrive.js';
import { linesOf, descend } from './Stairs.js';
import { getOff, toPlatform } from './Platforms.js';
import { fly } from './Flight.js';
import { ground2, drive, finds, bodies } from './World.js';
import { room, insideAt, goOutside } from './Rooms.js';

let run = 0;
export function camera(on) { const c = game.camera; if (!c) return; if (on) { c.__near ??= c.near; c.__far ??= c.far; c.near = 0.14; c.far = 4200; } else if (c.__far) { c.near = c.__near; c.far = c.__far; } c.updateProjectionMatrix(); }
export function move(p, delta) {
  if (you.sit) { p.__speed = 0; if (Math.hypot(p.input.moveX, p.input.moveY) > 0.55) you.sit.up(); return; }
  if (you.riding && city.rail.ride?.l.k === 'u') return walkTrain(p, delta); if (you.riding || you.auto || ground2?.act && !ground2.act.ball) return; if (fly?.on) { const q = fly.move(p, Math.min(0.1, delta), ...local()); if (!fly.on) return; setPos(...q); p.__speed = Math.min(30, fly.v); p.__flyH = fly.h; return; } if (drive?.kind) { const [a, b] = local(), q = drive.kind === 'car' ? drive.car(p, delta) : drive.kind === 'bike' ? drive.bike(p, Math.min(0.1, delta), a, b) : drive.scooter(p, delta, a, b); setPos(q[0], q[1]); p.__speed = city.life.speed = drive.speed; return; } const f = p.input.moveY, s = p.input.moveX, len = Math.hypot(f, s); if (len < 0.02) { run = 0; self.breath(delta, 0); return; } if (descend.busy) return;
  run = f > 0.8 ? run + delta : 0; const speed = CONFIG.player.speed * (you.inside ? 0.85 : 1.1 + Math.min(0.75, Math.max(0, run - 1.6) * 0.5) + (you.inside ? 0 : self.breath(delta, run))) * held.pace * self.hurt.pace * self.tired.pace * self.body.pace, k = speed * delta / Math.max(1, len), yaw = p.yaw + self.body.lean, mx = (s * Math.cos(yaw) - f * Math.sin(yaw)) * k, mz = (-s * Math.sin(yaw) - f * Math.cos(yaw)) * k; let [x, z] = local();   // straight on for a while = a brisk pace
  if (you.inside) { const [a, b] = room.resolve(x - insideAt[0], z - insideAt[1], x - insideAt[0] + mx, z - insideAt[1] + mz); if (room.leaving(a, b)) return goOutside(); setPos(a + insideAt[0], b + insideAt[1]); return; }
  if (you.perch) { const q = you.perch.resolve(x, z, x + mx, z + mz); if (!you.riding) setPos(...q); return; }
  const x9 = x, z9 = z;
  const st = city.stream, over = p.jump.over, n = Math.max(1, Math.ceil(Math.hypot(mx, mz) / 0.15)); for (let i = 0; i < n; i++) { const [rx, rz, hit] = st.resolve(x, z, x + mx / n, z + mz / n, 0.34, over); if (hit) status.blocked++; x = rx; z = rz; }
  const up = city.plats.foot(x9, z9, x, z); if (up) { you.perch = up; you.stairY = 0; setPos(x, z); return; }
  if (!p.air && !ground2?.act) { const [bx, bz] = bodies.walk(x, z, run > 2.2); x = bx; z = bz; }
  const q = city.stations.stairs(x, z); you.stairY = q ? q.depth : 0; setPos(x, z); if (q?.in) { if (q.e.up || linesOf(q.e).length > 1) descend(q.e); else you.auto = { e: q.e, from: 3.9, to: 5.5, t: 0, T: 0.55, down: true }; }
}
/** Walking about in the U-Bahn; out through an open door. */
function walkTrain(p, delta) {
  const f = p.input.moveY, s = p.input.moveX, len = Math.hypot(f, s); if (len < 0.02 || p.air) return; const k = CONFIG.player.speed * 0.8 * delta / Math.max(1, len); if (city.rail.walk((s * Math.cos(p.yaw) - f * Math.sin(p.yaw)) * k, (-s * Math.sin(p.yaw) - f * Math.cos(p.yaw)) * k) && you.riding.q) { if (!getOff(you.riding.q)) toPlatform(you.riding.q); }
}
/** How high you can jump here, in metres; 0 = not now. On a bike the bike hops. */
export function hop() {
  if (!city || you.auto || you.sit || descend.busy || fly?.on || ground2?.act || entering) return 0; if (drive?.kind) { if (drive.kind === 'bike') drive.hop(); return 0; } return you.riding ? 0.16 : you.inside ? 0.32 : you.perch ? 0.5 : 0.95;
}
/** What is under your feet when they are y metres up: the seat of a bench, else the ground (0). */
export function support(y) {
  if (y < 0.3 || !city || you.inside || you.riding || you.perch || you.auto || fly?.on || drive?.kind) return 0; const [x, z] = local();
  for (const [t, L] of city.life.lists) { if (t.d > 5) continue; for (const q of L.bench_city || []) { const dx = x - q[0], dz = z - q[2]; if (dx * dx + dz * dz > 1.2) continue; const c = Math.cos(q[3]), s = Math.sin(q[3]); if (Math.abs(dx * c - dz * s) < 0.95 && Math.abs(dx * s + dz * c) < 0.42) return 0.45; } } return 0;
}
/** Your hands are not free: you drive, sit, fly or hold an old photo. */
export const busy = () => !!(drive?.kind || you.sit || ground2?.act || fly?.on || you.auto || finds?.view);
