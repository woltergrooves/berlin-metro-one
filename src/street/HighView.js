// Berlin Life — HighView: how the city looks and moves when you have drunk or taken something (25 Dec 2026). It only shows what state/High.js says.
//   view(dt, game, busy)   every frame from HandHeld.js, above and below ground: a slow roll of the picture, a walk that is not quite straight, a wheel that wanders, trembling hands
//   colours                one CSS filter over the finished picture, changed four times a second, so it costs nothing when you are sober. Never a flash, never a flicker
// Who has asked their device for less movement keeps the colours and hardly any swaying.
import { high } from '../state/High.js';
import { self } from '../state/Self.js';

const calm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)'); let t = 0, wait = 0, set = '', roll = 0;
/** look: high.look() · at: seconds → text for style.filter */
export function filter(L, at = 0, still = false) {
  if (!L) return ''; const w = still ? 0 : L[5], n = (v, d = 2) => +v.toFixed(d); return `saturate(${n(Math.max(0.15, L[0] + w * 0.12 * Math.sin(at * 0.5)))}) contrast(${n(L[1])}) brightness(${n(L[2])})${Math.abs(L[3]) > 0.5 ? ` hue-rotate(${n(L[3] * (0.6 + 0.4 * Math.sin(at * 0.23)), 1)}deg)` : ''}${L[4] > 0.12 ? ` blur(${n(L[4] * (0.55 + 0.45 * Math.sin(at * 0.6)), 2)}px)` : ''}`;
}
export function view(dt, game, busy) {
  t += dt; const c = game.camera, b = self.body, still = !!calm?.matches, k = still ? 0.2 : 1; if ((wait -= dt) <= 0) { wait = 0.25; high.check(); const f = filter(high.look(), t, still), el = game.renderer?.domElement; if (el && f !== set) { el.style.transition = 'filter .6s linear'; el.style.filter = set = f; } }
  const s = b.sway, w1 = Math.sin(t * 0.83) + 0.6 * Math.sin(t * 0.37 + 1.3), w2 = Math.sin(t * 0.61 + 2) + 0.5 * Math.sin(t * 1.13); b.lean = s > 0.02 ? 0.24 * s * w1 : 0; b.wheel = s > 0.02 ? 0.2 * s * w2 : 0;
  const z = busy ? 0 : k * (0.045 * s * w1 + 0.004 * b.shake * Math.sin(t * 21)); if (z || roll) { c.rotation.z = busy ? c.rotation.z : z; if (!busy) c.rotation.x += k * 0.012 * s * w2; roll = z; }
}
