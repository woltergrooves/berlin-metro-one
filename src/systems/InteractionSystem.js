// Berlin Life — InteractionSystem: which thing are you looking at? Every thing has userData.interaction = { kind, label, button, action }.
// Only things within reach are tested, against userData.hit (an invisible box) when they have one.
import * as THREE from 'three';

const _p = new THREE.Vector3(), MIDDLE = new THREE.Vector2(0, 0);
export class InteractionSystem {
  constructor(camera, { maxDistance = 2.8, onFocus = null } = {}) { this.camera = camera; this.maxDistance = maxDistance; this.onFocus = onFocus; this.targets = new Set(); this.focused = null; this.raycaster = new THREE.Raycaster(); this.raycaster.far = maxDistance; }
  add(target) { this.targets.add(target); }
  remove(target) { this.targets.delete(target); if (this.focused === target) this.setFocused(null); }
  update() {
    let next = null, best = Infinity, aimed = false;
    for (const t of this.targets) {
      if (!t.parent || t.getWorldPosition(_p).distanceTo(this.camera.position) > this.maxDistance + 1.6 || !this.shown(t)) continue; if (!aimed) { aimed = true; this.raycaster.setFromCamera(MIDDLE, this.camera); }
      const hit = this.raycaster.intersectObject(t.userData.hit || t, true)[0]; if (hit && hit.distance < best) { best = hit.distance; next = t; }
    }
    this.setFocused(next);
  }
  shown(o) { for (; o; o = o.parent) if (!o.visible) return false; return true; }
  setFocused(target) { if (target === this.focused) return; this.focused = target; this.onFocus?.(target?.userData?.interaction || null); }
  interact() { const i = this.focused?.userData?.interaction; if (!i?.action) return false; i.action(this.focused); return true; }
}
