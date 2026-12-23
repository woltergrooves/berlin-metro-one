// Berlin Life — Held (23 Dec 2026): what you have in your hand, and how a coffee works. Written by HandHeld.js, read by the weather and by walking.
export const held = {
  id: null,          // 'umbrella' | 'torch' | 'camera' | 'ticket' | 'spray' | null
  dry: false,        // an open umbrella over your head
  until: 0, k: 1,    // a quicker step until (performance.now()) after eating or drinking
  /** How much faster you walk now. */
  get pace() { return performance.now() < held.until ? held.k : 1; },
  boost(k, seconds) { const n = performance.now(); held.k = n < held.until ? Math.max(held.k, k) : k; held.until = Math.max(held.until, n + seconds * 1000); },
};
