// Berlin Life — Paint: plain colours and painted signs for the metro.
import * as THREE from 'three';

/** Colours of one module: lam(0x…) = lit by the lamps, glow(0x…) = shines by itself. Every colour is made once. */
export function palette() {
  const made = new Map(), get = (key, make) => { if (!made.has(key)) made.set(key, make()); return made.get(key); };
  return {
    lam: color => get('l' + color, () => new THREE.MeshLambertMaterial({ color })),
    glow: (color, opacity = 1) => get(`g${color}:${opacity}`, () => new THREE.MeshBasicMaterial({ color, toneMapped: false, ...(opacity < 1 ? { transparent: true, opacity } : {}) })),
  };
}
/** A sign you can draw on again: paint(ctx, w, h), then the texture is sent to the graphics card. */
export function sign(w, h, paint = null, { both = true, toneMapped = false } = {}) {
  const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h; const ctx = canvas.getContext('2d'), map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace; map.minFilter = THREE.LinearFilter;
  const material = new THREE.MeshBasicMaterial({ map, toneMapped, side: both ? THREE.DoubleSide : THREE.FrontSide }), s = { canvas, material, map, draw(fn) { fn(ctx, w, h); map.needsUpdate = true; }, dispose() { map.dispose(); material.dispose(); } };
  if (paint) s.draw(paint); return s;
}
