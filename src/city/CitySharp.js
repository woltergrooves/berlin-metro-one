// Berlin Life — CitySharp: the façade sheets once more, twice as sharp, as compressed textures (KTX2). They take the same memory on the graphics
// card as the small ones and are read faster. The small ones (CityTextures.js) come first, so that nobody has to wait; these replace them.
// Files: public/assets/city/ktx/c00–c20 (colour, A = where the house colour goes) and n00–n20 (normal xy, roughness, glass), one per sheet;
// made by tools/city/build_sharp.py. Not on the low setting. Off: localStorage 'berlin-sharp' = '0'.
import * as THREE from 'three';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { U } from './CityMaterials.js';
import { OWN } from './CityTextures.js';
import { device } from '../state/Device.js';

const N = 21, status = { state: 'waiting', ms: 0, mb: 0, error: null };
/** One array texture that is filled sheet by sheet, so that never more than a few unpacked sheets are in memory. drop = leave out that many of the largest sizes (a phone). */
class Stack {
  constructor(srgb, drop) { this.srgb = srgb; this.drop = drop; this.mips = null; }
  put(k, q) {
    if (!q.isCompressedTexture) throw new Error('not compressed'); const M = q.mipmaps.slice(this.drop); if (!this.mips) { this.format = q.format; this.mips = M.map(m => ({ data: new Uint8Array(m.data.byteLength * N), width: m.width, height: m.height })); for (const m of this.mips) status.mb += m.data.length / 1048576; }
    if (q.format !== this.format || M.length !== this.mips.length) throw new Error('mixed formats'); M.forEach((m, i) => { const n = m.data.byteLength; this.mips[i].data.set(new Uint8Array(m.data.buffer, m.data.byteOffset, n), k * n); }); q.dispose(); q.mipmaps = [];
  }
  texture() { const { mips } = this, t = new THREE.CompressedArrayTexture(mips, mips[0].width, mips[0].height, N, this.format, THREE.UnsignedByteType); t.colorSpace = this.srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; t.needsUpdate = true; t.onUpdate = () => { t.mipmaps = mips.map(m => ({ width: m.width, height: m.height, data: null })); this.mips = null; t.onUpdate = null; }; return t; }
}
/** Another city (CityStream.textures): start again. */
export function blunt() { status.run = (status.run || 0) + 1; status.state = 'waiting'; status.mb = 0; }
export async function sharpen(renderer, ams = false) {
  if (status.state !== 'waiting' || !renderer || localStorage.getItem('berlin-sharp') === '0') return; status.state = 'loading'; const run = status.run, own = ams ? OWN : [], t0 = performance.now();
  const loader = new KTX2Loader().setTranscoderPath(new URL('/assets/basis/', location.href).href).setWorkerLimit(device.lean ? 1 : 2).detectSupport(renderer);
  try {
    if (!loader.workerConfig?.astcSupported && !loader.workerConfig?.bptcSupported) throw new Error('no ASTC or BC7 on this device');
    const base = new URL('/assets/city/ktx/', location.href).href;
    for (const [k, key, srgb] of [['c', 'facC', true], ['n', 'facN', false]]) {
      const S = new Stack(srgb, device.lean ? 1 : 0), many = device.lean ? [0] : [0, 1, 2]; let i = 0; await Promise.all(many.map(async () => { while (i < N) { const j = i++; S.put(j, await loader.loadAsync(`${own.includes(j) ? base.replace('ktx/', 'ktx_ams/') : base}${k}${String(j).padStart(2, '0')}.ktx2`)); } }));
      if (run !== status.run) return; const t = S.texture(); renderer.initTexture(t); const old = U[key].value; U[key].value = t; setTimeout(() => old?.dispose(), 500);
    }
    status.state = 'done';
  } catch (e) { if (run !== status.run) return; status.state = 'off'; status.error = String(e.message || e); console.info('[City] sharp façades stay off:', status.error); } finally { loader.dispose(); status.ms = Math.round(performance.now() - t0); }
}
export const Sharp = { status: () => ({ ...status }) };
(globalThis.BerlinDev ??= {}).Sharp = Sharp;
