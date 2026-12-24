// Berlin Life — phone/PhoneWalk: walking and looking round with the telephone in your hand (24 Dec 2026). Phone3D.js asks it every frame how far the phone is lowered.
//   beside the phone   drag on the left half = the stick, on the right half = look; a short tap puts the phone away, as before
//   on the phone       everything goes on working while your thumb is on the stick, see `second`
//   lowered            while you walk the phone goes down so that you see the road (g: 0 = to read, 1 = lowered); stand still and it comes up again
//   a question         stairs with a choice of platforms, or somebody who starts to talk while you walk: the phone goes away by itself
// Only where the stick works without the phone: anything else that lies under your finger (a sheet, a sign) keeps you standing.
const DRAG = 8, STAY = 0.45, calm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export class PhoneWalk {
  constructor(game, modal, glass) {
    this.game = game; this.modal = modal; this.g = this.v = this.sway = this.phase = 0; this.rest = 9; this.x = this.y = this.roll = 0; this.fingers = new Map(); this.tap = false; this.last = null;
    const c = this.beside = document.createElement('div'); c.className = 'bl-beside'; modal.prepend(c);
    c.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button) return; this.tap = true; this.fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, free: this.free(e.clientX, e.clientY) }); });
    c.addEventListener('pointermove', e => { const f = this.fingers.get(e.pointerId); if (!f || Math.hypot(e.clientX - f.x, e.clientY - f.y) < DRAG) return; this.fingers.delete(e.pointerId); this.tap = false; if (f.free) game.input.take(f.x < innerWidth / 2 ? 'left' : 'right', e, f); });
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => this.fingers.delete(e.pointerId), { passive: true });
    c.addEventListener('click', () => { if (this.tap) this.away(); }); this.second(glass);
  }
  get busy() { const i = this.game.input; return i.leftPointerId !== null || i.rightPointerId !== null; }
  away() { this.modal.style.display = 'none'; }
  /** Is there nothing but the game under this point? */
  free(x, y) { const i = this.game.input, el = document.elementsFromPoint(x, y).find(e => !this.modal.contains(e)); return !!el && (i.leftZone.contains(el) || i.rightZone.contains(el) || el.contains(this.game.renderer.domElement)); }
  /** Safari gives no click to a second finger while the first one is down, so a short tap becomes a click here. If the real one comes after all, it does not count twice. */
  second(glass) {
    let real = -1e9, own = -1e9, down = null; const at = () => performance.now();
    this.modal.addEventListener('click', e => { if (!e.isTrusted) return; if (at() - own < 400) { e.stopImmediatePropagation(); e.preventDefault(); } else real = at(); }, true);
    for (const el of [glass, this.beside]) el.addEventListener('pointerdown', e => { down = e.pointerType === 'touch' && this.busy ? { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, el: e.target } : null; }, { passive: true });
    addEventListener('pointercancel', e => { if (down?.id === e.pointerId) down = null; }, { passive: true });   // it became a scroll
    addEventListener('pointerup', e => {
      const d = down; if (!d || e.pointerId !== d.id) return; down = null; if (e.timeStamp - d.t > 600 || Math.hypot(e.clientX - d.x, e.clientY - d.y) > DRAG) return;
      setTimeout(() => { if (real >= d.t || this.modal.style.display !== 'flex') return; const el = d.el.isConnected ? d.el : document.elementFromPoint(d.x, d.y); if (!el || !this.modal.contains(el)) return; own = at(); if (el.matches('input,textarea,select')) el.focus(); el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, clientX: d.x, clientY: d.y })); }, 60);
    }, { passive: true });
  }
  /** Every frame. open = the telephone is in use. */
  step(dt, open) {
    const i = this.game.input, root = document.documentElement.classList, much = open ? Math.min(1, Math.hypot(i.moveX, i.moveY)) : 0, on = much > 0.05;
    root.toggle('bl-stick', open && i.leftPointerId !== null); if (!open) { this.fingers.clear(); if (this.g || this.sway) this.settle(dt, this.g > 0.5 ? 1 : 0, 0); return; }
    this.rest = on ? 0 : this.rest + dt; const low = on || this.rest < STAY && this.g > 0.3; root.toggle('bl-stroll', low); this.settle(dt, low ? 1 : 0, much);
    if (document.getElementById('walk3dChoice') || this.g > 0.05 && root.contains('bl-sheet')) this.away();
  }
  settle(dt, to, much) {
    if (calm) { this.g = to; return; } for (let n = 0; n < 4; n++) { const h = dt / 4; this.v += ((to - this.g) * 62 - this.v * 15.8) * h; this.g += this.v * h; } if (Math.abs(to - this.g) < 0.0006 && Math.abs(this.v) < 0.004) { this.g = to; this.v = 0; }
    this.sway += (much - this.sway) * (1 - Math.exp(-dt * 7)); if (!much && this.sway < 0.004) this.sway = 0; this.phase = this.sway ? this.phase + dt * (3.4 + 2.6 * much) : 0;   // a step is half a turn; nothing moves when you stand, so that letters stay sharp
    this.x = Math.sin(this.phase) * 0.0009 * this.sway; this.y = -Math.cos(this.phase * 2) * 0.0011 * this.sway; this.roll = Math.sin(this.phase) * 0.009 * this.sway;
  }
  /** Put away: the next time it comes up to read. */
  reset() { this.g = this.v = this.sway = this.phase = this.x = this.y = this.roll = 0; this.rest = 9; document.documentElement.classList.remove('bl-stroll', 'bl-stick'); }
}
