// Check of src/city/CarMotion.js, at 60, 30, 10 and 5 frames a second: node tools/city/car-motion.mjs
import assert from 'node:assert'; import { join, follow, steer, brakeFor, pullFor, pedal } from '../../src/city/CarMotion.js';
const near = (P, x, z) => Math.min(...P.slice(1).map((q, i) => { const [a, b] = P[i], dx = q[0] - a, dz = q[1] - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz))); return Math.hypot(a + dx * t - x, b + dz * t - z); }));
// lanes 3 m beside the middle of the street, a right and a left corner: no way back in the path
const path = []; for (const [a, b] of [[[0, 3], [80, 3]], [[77, 0], [77, 80]], [[80, 83], [160, 83]]]) join(path, a, b);
assert.deepEqual(path[1], [77, 3]); for (let i = 2; i < path.length; i++) { const [a, b, c] = path.slice(i - 2); assert((b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]) > -1e-6, 'the path turns back'); }
for (const dt of [1 / 60, 1 / 30, 0.1, 0.2]) {
  const c = { x: 0, z: 3, a: 0, v: 5, k: 0, path: path.map(p => p.slice()), h: { len: 4.4 } }, stop = 150; let off = 0, brake = 0, jerk = 0, slow = 99, t = 0;
  for (; t < 90 && c.x < 159; t += dt) { const F = follow(c); if (!F) break; const was = c.acc || 0; pedal(c, pullFor(c.v, Math.min(13, F.top), brakeFor(c.v, c.z > 70 ? stop - c.x - 4.4 : 1e9, 0, 1.9), 1.9), dt); steer(c, ...F.g, dt); off = Math.max(off, near(path, c.x, c.z)); brake = Math.min(brake, c.acc); if (c.v > 0.4) jerk = Math.max(jerk, Math.abs(c.acc - was) / dt); if (Math.hypot(c.x - 77, c.z - 3) < 8) slow = Math.min(slow, c.v); }
  const gap = stop - c.x - 4.4; console.log(`${(1 / dt).toFixed(0)} fps: ${off.toFixed(2)} m off the lane, corner at ${(slow * 3.6).toFixed(0)} km/h, brakes ${(-brake).toFixed(1)} m/s², jerk ${jerk.toFixed(1)}, stops ${gap.toFixed(1)} m behind the car in front`);
  assert(off < 2.2 && brake > -4 && jerk < 10 && slow < 6 && gap > 1.4 && gap < 3.5 && c.v < 0.2);
}
