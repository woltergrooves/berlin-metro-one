export class InputController {
  constructor({ leftZone, rightZone, stickBase, stickKnob }) {
    this.leftZone = leftZone;
    this.rightZone = rightZone;
    this.stickBase = stickBase;
    this.stickKnob = stickKnob;

    this.moveX = 0;
    this.moveY = 0;
    this.lookX = 0;
    this.lookY = 0;

    this.leftPointerId = null;
    this.rightPointerId = null;
    this.leftStart = { x: 0, y: 0 };
    this.rightLast = { x: 0, y: 0 };
    this.maxStickRadius = 42;

    // Mac/desktop (16 nov 2026): toetsenbord + muis naast de aanraakbediening.
    this.keys = new Set();
    this.mouseLook = false;

    this.bind();
    this.bindDesktop();
  }

  /** WASD/pijltjes = lopen, klik rechts (muis) = muis-kijken (Esc = los), E/Enter = actie, spatie = springen, P = telefoon (Q = inventariswiel: ItemWheel.js). */
  bindDesktop() {
    const MOVE = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r' };
    const typing = (e) => { const t = e.target; return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); };
    const visible = (el) => el && !el.classList.contains('hidden') && el.offsetParent !== null && getComputedStyle(el).display !== 'none';
    document.addEventListener('keydown', (e) => {
      if (typing(e) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (MOVE[e.code]) {
        this.keys.add(MOVE[e.code]); this.applyKeys(); e.preventDefault(); return;
      }
      if (e.repeat) return;
      if (e.code === 'KeyE' || e.code === 'Enter') {
        if (document.documentElement.classList.contains('bl-phone')) return;   // telephone in your hand: the buttons are hidden
        const go = document.querySelector('#walk3dGo'), b = go && go.style.display === 'block' ? go : document.querySelector('#interactionButton');   // outside: the yellow button (position: fixed, so no offsetParent)
        if (b === go ? b : visible(b)) { b.click(); e.preventDefault(); }
      } else if (e.code === 'Space') {
        document.activeElement?.blur?.(); e.preventDefault(); globalThis.BerlinJump?.();
      } else if (e.code === 'KeyP') {
        const m = document.querySelector('#phoneModalV2'), open = m && getComputedStyle(m).display !== 'none';
        const b = document.querySelector(open ? '#phoneCloseV2' : '#phoneBtnV2');
        if (b) { if (document.pointerLockElement) document.exitPointerLock?.(); b.click(); e.preventDefault(); }
      }
    });
    document.addEventListener('keyup', (e) => { if (MOVE[e.code]) { this.keys.delete(MOVE[e.code]); this.applyKeys(); } });
    addEventListener('blur', () => { this.keys.clear(); this.applyKeys(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { this.keys.clear(); this.applyKeys(); } });

    // Muis-kijken met pointer lock (alleen bij een echte muis/trackpad; aanraken blijft zoals het was).
    document.addEventListener('pointerlockchange', () => {
      this.mouseLook = document.pointerLockElement === this.rightZone;
      document.body.classList.toggle('bl-mouselook', this.mouseLook);
    });
    document.addEventListener('mousemove', (e) => {
      if (!this.mouseLook) return;
      this.lookX += e.movementX || 0;
      this.lookY += e.movementY || 0;
    });
    if (matchMedia?.('(hover: hover) and (pointer: fine)').matches) {
      document.body.classList.add('bl-desktop');
      const label = this.rightZone.querySelector('.look-label');
      if (label) label.textContent = 'CLICK = MOUSE LOOK';
    }
  }

  /** Toetsen → bewegingsvector (de stick gaat voor zolang je die vasthoudt). */
  applyKeys() {
    if (this.leftPointerId !== null) return;
    const k = this.keys;
    const y = (k.has('f') ? 1 : 0) - (k.has('b') ? 1 : 0), x = (k.has('r') ? 1 : 0) - (k.has('l') ? 1 : 0);
    const n = Math.hypot(x, y) || 1;
    this.moveX = x / n; this.moveY = y / n;
  }

  bind() {
    const prevent = (event) => event.preventDefault();
    document.addEventListener('contextmenu', prevent, { passive: false });
    document.addEventListener('gesturestart', prevent, { passive: false });
    // Holding a finger still must never become selecting text: iOS then takes the finger away in the middle of walking.
    document.addEventListener('selectstart', (event) => { const t = event.target, e = t?.nodeType === 3 ? t.parentElement : t; if (!e?.closest?.('input, textarea, [contenteditable], .may-select')) event.preventDefault(); });
    for (const zone of [this.leftZone, this.rightZone]) zone.addEventListener('touchstart', prevent, { passive: false });
    // And if a finger is taken away without a pointerup, the stick lets go as soon as the screen is empty or a new first finger comes down.
    for (const n of ['touchend', 'touchcancel']) document.addEventListener(n, (event) => { if (!event.touches.length) this.letGo(); }, { capture: true, passive: true });
    document.addEventListener('touchstart', (event) => { const d = this.denied; this.denied = null; if (d && event.touches.length === event.changedTouches.length) { this.letGo(); this.take(d.side, d.event); } }, { capture: true, passive: true });
    addEventListener('blur', () => this.letGo());
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.letGo(); });

    this.leftZone.addEventListener('pointerdown', (event) => this.onLeftDown(event));
    this.leftZone.addEventListener('pointermove', (event) => this.onLeftMove(event));
    this.leftZone.addEventListener('pointerup', (event) => this.onLeftUp(event));
    this.leftZone.addEventListener('pointercancel', (event) => this.onLeftUp(event));
    this.leftZone.addEventListener('lostpointercapture', (event) => this.onLeftUp(event));

    this.rightZone.addEventListener('pointerdown', (event) => this.onRightDown(event));
    this.rightZone.addEventListener('pointermove', (event) => this.onRightMove(event));
    this.rightZone.addEventListener('pointerup', (event) => this.onRightUp(event));
    this.rightZone.addEventListener('pointercancel', (event) => this.onRightUp(event));
    this.rightZone.addEventListener('lostpointercapture', (event) => this.onRightUp(event));
  }

  /** Nobody touches the screen any more: stick and look are free again. */
  letGo() {
    if (this.leftPointerId !== null) this.onLeftUp({ pointerId: this.leftPointerId });
    if (this.rightPointerId !== null) this.onRightUp({ pointerId: this.rightPointerId });
  }

  onLeftDown(event) {
    this.take('left', event);
  }

  /** A finger becomes the stick or the look. from = where it came down; the telephone in your hand passes on what happens beside it (phone/PhoneWalk.js). */
  take(side, event, from = { x: event.clientX, y: event.clientY }) {
    const id = side + 'PointerId', zone = this[side + 'Zone'];
    if (this[id] !== null) { if (event.type === 'pointerdown' && event.pointerType === 'touch') this.denied = { side, event }; return false; }
    try { zone.setPointerCapture(event.pointerId); } catch { return false; }   // the finger has gone already
    this[id] = event.pointerId;
    if (side === 'right') { this.rightLast.x = event.clientX; this.rightLast.y = event.clientY; return true; }
    this.leftStart.x = from.x;
    this.leftStart.y = from.y;
    this.positionStick(from.x, from.y);
    this.onLeftMove(event);
    return true;
  }

  onLeftMove(event) {
    if (event.pointerId !== this.leftPointerId) return;
    const dx = event.clientX - this.leftStart.x;
    const dy = event.clientY - this.leftStart.y;
    const length = Math.hypot(dx, dy) || 1;
    const limited = Math.min(length, this.maxStickRadius);
    const nx = dx / length;
    const ny = dy / length;
    const px = nx * limited;
    const py = ny * limited;

    this.moveX = px / this.maxStickRadius;
    this.moveY = -py / this.maxStickRadius;
    this.stickKnob.style.transform = `translate(calc(-50% + ${px}px), calc(-50% + ${py}px))`;
  }

  onLeftUp(event) {
    if (event.pointerId !== this.leftPointerId) return;
    this.leftPointerId = null;
    this.moveX = 0;
    this.moveY = 0;
    this.stickKnob.style.transform = 'translate(-50%, -50%)';
    this.applyKeys();
  }

  onRightDown(event) {
    if (event.pointerType === 'mouse' && !this.mouseLook && event.button === 0 && this.rightZone.requestPointerLock) {
      try { const r = this.rightZone.requestPointerLock(); r?.catch?.(() => {}); } catch {}
      return;
    }
    if (this.mouseLook) return;
    this.take('right', event);
  }

  onRightMove(event) {
    if (event.pointerId !== this.rightPointerId) return;
    this.lookX += event.clientX - this.rightLast.x;
    this.lookY += event.clientY - this.rightLast.y;
    this.rightLast.x = event.clientX;
    this.rightLast.y = event.clientY;
  }

  onRightUp(event) {
    if (event.pointerId !== this.rightPointerId) return;
    this.rightPointerId = null;
  }

  consumeLook() {
    const result = { x: this.lookX, y: this.lookY };
    this.lookX = 0;
    this.lookY = 0;
    if (this.still) result.x = result.y = 0;   // the mouse is choosing in the wheel
    return result;
  }

  positionStick(clientX, clientY) {
    const rect = this.leftZone.getBoundingClientRect();
    const x = Math.max(76, Math.min(clientX - rect.left, rect.width - 76));
    const y = Math.max(76, Math.min(clientY - rect.top, rect.height - 76));
    this.stickBase.style.left = `${x - 58}px`;
    this.stickBase.style.top = `${y - 58}px`;
    this.stickBase.style.bottom = 'auto';
  }
}
