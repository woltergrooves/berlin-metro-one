// Berlin Life — FrameGovernor (Dec 2026): keeps the picture smooth. When frames take too long it draws a little less sharp, in small steps,
// and sharper again when there is room. The first two steps are for 60 a second (from 19 ms), the blurrier ones only for a really slow picture (from 22.5 ms).
// When drawing less does not help (Low Power Mode is fixed at 30), it leaves the picture alone. RenderBase asks `scale` whenever it sets the pixel ratio.
const STEPS = [1, 0.9, 0.8, 0.7, 0.62]; let i = 0, last = 0, n = 0, sum = 0, good = 0, apply = null, slow = 0, need = 9, was = 0, capped = false, held = false, from = 0;
export const FrameGovernor = {
  get scale() { return STEPS[i]; }, ms: 0, changes: 0,
  start(fn) { apply = fn; const tick = t => { requestAnimationFrame(tick); const d = t - last; last = t; if (d > 250 || d <= 0 || document.hidden || capped || held) { n = sum = 0; return; } sum += d; if (++n < 80) return; const ms = this.ms = sum / n; n = sum = 0; if (globalThis.BerlinWalk3D?.map?.()?.on) return;
    if (ms > (i < 2 ? 19 : 22.5)) { good = 0; if (++slow >= 2) { slow = 0; if (i === 0 || (was < 30 && ms > 30)) { was = ms; from = i; } else if (i === Math.min(from + 2, STEPS.length - 1) && was > 30 && ms > was * 0.94) { i = 0; capped = true; apply(); return; } if (i === STEPS.length - 1) return; i++; need = Math.min(90, need * 2); this.changes++; apply(); } } else { slow = 0; if (ms < 17.8 && i > 0 && ++good >= need) { good = 0; i--; this.changes++; apply(); } } }; requestAnimationFrame(tick); },
  /** The speed test wants the picture as it is meant to be: full sharpness, no changes. */
  hold(on) { held = on; n = sum = slow = good = 0; if (on) i = 0; apply?.(); },
  status() { return { scale: this.scale, ms: +this.ms.toFixed(1), changes: this.changes, capped }; },
};
globalThis.BerlinFrames = FrameGovernor;
