// Berlin Life — Weight (1 Jan 2027): nothing stays in memory twice. What the graphics card has, the page lets go of. You never see a difference: nothing is drawn with less.
//   slim(group)          a finished building: the numbers of its large shapes go once they are on the card. After that nobody can read or change them (attributes.position.array is null),
//                        so never for a shape that moves, and never for one that is kept and used again after dispose(): node tools/district/weight.mjs looks for those
//   drawn(make, late)    a texture from a canvas that is only drawn when the card asks for it, and thrown away again when the card has it (late: so many milliseconds afterwards, for a drawing
//                        that another one is made from). Drawn again when it is needed again. Only for a drawing that always comes out the same. t.rest() throws it away now.
//   handed(textures, f)  pictures from a file (ImageBitmap): closed when every texture that uses them has been to the card; f runs just before, for whoever still wants to look at them.
//                        From then on they stay on the card: dispose() does nothing, because a station or a district that is cleared away also clears what it only borrowed (a bin, a lamp).
// Counted for the console and tools/city/weigh.mjs: BerlinDev.Weight.
import * as THREE from 'three';

const LARGE = 600, count = { shapes: 0, drawings: 0, redrawn: 0, pictures: 0, mb: 0 }, seen = new WeakSet(), MB = 1048576;
function free() { count.mb += (this.array?.byteLength || 0) / MB; this.array = null; }

/** Colours of 12 bytes a corner in 8: 65,536 steps a channel, so nothing changes. Not when one is brighter than white. */
function tight(g) { const a = g.attributes.color, c = a?.array; if (!(c instanceof Float32Array) || a.itemSize !== 3) return; const n = c.length / 3, q = new Uint16Array(n * 4); for (let i = 0, j = 0; j < q.length; i += 3, j += 4) { if (c[i] > 1 || c[i + 1] > 1 || c[i + 2] > 1) return; q[j] = c[i] * 65535 + 0.5; q[j + 1] = c[i + 1] * 65535 + 0.5; q[j + 2] = c[i + 2] * 65535 + 0.5; q[j + 3] = 65535; } g.setAttribute('color', new THREE.BufferAttribute(q, 4, true)); }
export function slim(group) {
  group.traverse(o => {
    const g = o.geometry; if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !g?.attributes.position || g.attributes.position.count < LARGE || seen.has(g)) return; seen.add(g);
    const list = () => [...Object.values(g.attributes), g.index].filter(Boolean); let all = list(); if (all.some(a => a.isInterleavedBufferAttribute || a.isInstancedBufferAttribute || a.usage !== THREE.StaticDrawUsage) || Object.keys(g.morphAttributes).length) return;
    tight(g); all = list(); if (!g.boundingSphere) g.computeBoundingSphere(); if (!g.boundingBox) g.computeBoundingBox(); for (const a of all) a.onUpload(free); count.shapes++;
  });
  return group;
}

export function drawn(make, late = 0) {
  let c = null, times = 0; const t = new THREE.CanvasTexture(null), s = t.source;
  Object.defineProperty(s, 'data', { configurable: true, enumerable: true, get() { if (!c) { c = make(); if (times++) count.redrawn++; } return c; }, set(v) { Object.defineProperty(s, 'data', { value: v, writable: true, configurable: true, enumerable: true }); } });
  t.rest = () => { if (!c) return; count.drawings++; count.mb += c.width * c.height * 4 / MB; c.width = c.height = 0; c = null; };
  t.onUpdate = () => { t.userData.sent = true; if (late) setTimeout(t.rest, late); else t.rest(); };
  return t;
}

export function handed(textures, before = null) {
  const by = new Map(); for (const t of new Set(textures)) { const d = t?.source?.data; if (!d?.close) continue; let q = by.get(t.source); if (!q) by.set(t.source, q = new Set()); q.add(t); }
  for (const [s, wait] of by) for (const t of wait) { t.dispose = () => {}; const was = t.onUpdate; t.onUpdate = q => { was?.(q); t.onUpdate = was; wait.delete(t); if (wait.size) return; before?.(); const d = s.data; count.pictures++; count.mb += d.width * d.height * 4 / MB; s.data = { width: d.width, height: d.height }; d.close(); }; }
}
/** Every texture of a loaded model. */
export const texturesOf = root => { const L = new Set(); root.traverse(o => { for (const m of [o.material].flat()) if (m) for (const v of Object.values(m)) if (v?.isTexture) L.add(v); }); return [...L]; };
(globalThis.BerlinDev ??= {}).Weight = { status: () => ({ ...count, mb: +count.mb.toFixed(1) }) };
