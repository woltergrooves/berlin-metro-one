// Berlin Life — Jump (23 Dec 2026, roadmap 8b): off the ground and down again.
// A jump is only a height on top of walking. Whoever moves you (platforms, trains, the open city) keeps doing that on the flat floor, so on a station the
// edge of the platform stays the edge, in the air as well, and nobody boards or leaves a train while `player.air` is on.
// Outside Walk3D asks `player.jump.over` which walls you clear, and tells here what you can stand on (`support`: benches).
const G = 13, CLEAR = 1.3;   // CLEAR: the highest thing you get over, in metres (garden fences, railings; not a garden wall)
export class Jump {
  constructor(player) { this.p = player; this.y = this.v = this.dip = 0; }
  /** Obstacles up to this height do not stop you now. */
  get over() { return this.p.air && this.y > 0.24 ? CLEAR : this.y; }
  /** → true when you left the ground. */
  press() {
    const p = this.p, W = globalThis.BerlinWalk3D; if (p.air) return false;
    const top = p.__walk3d ? W?.hop?.() ?? 0 : p.activeTrain || p.__u8Active || p.__lineTrain ? 0.16 : 0.5; if (!top) return false;
    this.v = Math.sqrt(2 * G * top); p.air = true; return true;
  }
  step(dt) {
    const p = this.p, floor = p.__walk3d ? globalThis.BerlinWalk3D?.support?.(this.y) ?? 0 : 0; this.dip *= Math.exp(-dt * 11);
    if (!p.air) { if (this.y <= floor + 0.01) { this.y = floor; return; } p.air = true; this.v = 0; }   // walked off the bench
    this.v -= G * dt; this.y += this.v * dt; if (this.v <= 0 && this.y <= floor) { this.dip = Math.min(0.1, -this.v * 0.02); this.y = floor; this.v = 0; p.air = false; }
  }
  /** What the eyes notice of it. */
  get eye() { return this.y - this.dip; }
}
