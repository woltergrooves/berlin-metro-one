// Berlin Life — FrameGovernor (Dec 2026): keeps the picture smooth. When frames take too long it draws a little less sharp, in small steps,
// and sharper again when there is room. Sharp comes first (23 Dec 2026: down to 0.62 it looked out of focus): two small steps under 40 a second (25 ms), one more only
// for a really slow picture (under 31 a second). Lower than that never: who wants more speed takes a lower setting in the GOD menu.
// When drawing less does not help (Low Power Mode is fixed at 30), it leaves the picture alone. RenderBase asks `scale` whenever it sets the pixel ratio.
const STEPS = [1, 0.93, 0.86, 0.78], SLOW = [25, 25, 32, 32]; let i = 0, last = 0, n = 0, sum = 0, good = 0, apply = null, slow = 0, need = 9, was = 0, capped = false, held = false, from = 0;
export const FrameGovernor = {
  get scale() { return STEPS[i]; }, ms: 0, changes: 0,
  start(fn) { apply = fn; const tick = t => { requestAnimationFrame(tick); const d = t - last; last = t; if (d > 250 || d <= 0 || document.hidden || capped || held) { n = sum = 0; return; } sum += d; if (++n < 80) return; const ms = this.ms = sum / n; n = sum = 0; if (globalThis.BerlinWalk3D?.map?.()?.on) return;
    if (ms > SLOW[i]) { good = 0; if (++slow >= 2) { slow = 0; if (i === 0 || (was < 30 && ms > 30)) { was = ms; from = i; } else if (i === Math.min(from + 2, STEPS.length - 1) && was > 30 && ms > was * 0.94) { i = 0; capped = true; apply(); return; } if (i === STEPS.length - 1) return; i++; need = Math.min(90, need * 2); this.changes++; apply(); } } else { slow = 0; if (i > 0 && ms < SLOW[i - 1] * 0.84 && ++good >= need) { good = 0; i--; this.changes++; apply(); } } }; requestAnimationFrame(tick); },
  /** The speed test wants the picture as it is meant to be: full sharpness, no changes. */
  hold(on) { held = on; n = sum = slow = good = 0; if (on) i = 0; apply?.(); },
  status() { return { scale: this.scale, ms: +this.ms.toFixed(1), changes: this.changes, capped }; },
};
(globalThis.BerlinDev ??= {}).Frames = FrameGovernor;
