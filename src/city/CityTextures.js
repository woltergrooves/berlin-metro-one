// Berlin Life — CityTextures (Dec 2026): puts the façade sheets and ground photos into texture arrays (one material for the whole city).
// Runs in the worker where OffscreenCanvas exists, else on the main thread. Files: tools/city/build_facades.py, build_facades_near.py (17–20), build_ground_trees.py.
export const FACADES = 21, GROUNDS = 9;
const make = n => (typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(n, n) : Object.assign(document.createElement('canvas'), { width: n, height: n }));
const blob = url => fetch(url).then(r => { if (!r.ok) throw new Error('texture ' + url); return r.blob(); });
async function image(b) { return createImageBitmap(await b); }
function pixels(img, n, sx = 0, sy = 0, sw = img.width, sh = img.height) { const c = pixels[n] ||= make(n), g = pixels['g' + n] ||= c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, sx, sy, sw, sh, 0, 0, n, n); return g.getImageData(0, 0, n, n).data; }
/** → [façade colour (A = where the house colour goes), façade normal xy + roughness + glass, ground colour (A = height), ground normal] */
/** The sheets that are other ones in Amsterdam (tex_ams/, build_facades_ams.py). */
export const OWN = [0, 1, 2, 4, 7, 8, 12, 13];
export async function buildArrays(base, size = 1024, ams = false) {
  const half = size / 2, from = k => (ams && (k === 'g' || OWN.includes(k)) ? base.replace('tex/', 'tex_ams/') : base), fc = new Uint8Array(size * size * 4 * FACADES), fn = new Uint8Array(half * half * 4 * FACADES), G = 512, gc = new Uint8Array(G * G * 4 * GROUNDS), gn = new Uint8Array(G * G * 4 * GROUNDS);
  const all = [...Array.from({ length: FACADES }, (_, k) => ['c', 'n', 'm'].map(t => blob(`${from(k)}f${k}_${t}.webp`))), [blob(from('g') + 'g_c.webp'), blob(from('g') + 'g_n.webp')]]; await Promise.all(all.flat());   // all at once; unpacked one by one, that is what takes memory
  for (let k = 0; k < FACADES; k++) {
    const [c, n, m] = await Promise.all(all[k].map(image)), o = k * size * size * 4, q = k * half * half * 4;
    const a = pixels(c, size); fc.set(a, o); const mm = pixels(m, size); for (let i = 0; i < size * size * 4; i += 4) fc[o + i + 3] = mm[i];
    const nn = pixels(n, half); fn.set(nn, q); const m2 = pixels(m, half); for (let i = 0; i < half * half * 4; i += 4) { fn[q + i + 2] = m2[i + 1]; fn[q + i + 3] = m2[i + 2]; } c.close?.(); n.close?.(); m.close?.();
  }
  const [c, n] = await Promise.all(all[FACADES].map(image));
  for (let k = 0; k < GROUNDS; k++) { const x = k % 3 * 512, y = (k / 3 | 0) * 512, o = k * G * G * 4; gc.set(pixels(c, G, x, y, 512, 512), o); gn.set(pixels(n, G, x, y, 512, 512), o); }
  for (const k of Object.keys(pixels)) delete pixels[k];
  return [{ data: fc, size, depth: FACADES }, { data: fn, size: half, depth: FACADES }, { data: gc, size: G, depth: GROUNDS }, { data: gn, size: G, depth: GROUNDS }];
}
