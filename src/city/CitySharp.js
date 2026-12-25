// Berlin Life — CitySharp: the façade sheets once more, twice as sharp, as compressed textures (KTX2). They take the same memory on the graphics
// card as the small ones and are read faster. The small ones (CityTextures.js) come first, so that nobody has to wait; these replace them.
// Files: public/assets/city/ktx/c00–c20 (colour, A = where the house colour goes) and n00–n20 (normal xy, roughness, glass), one per sheet;
// made by tools/city/build_sharp.py. Not on the low setting. Off: localStorage 'berlin-sharp' = '0'.
import * as THREE from 'three';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { U } from './CityMaterials.js';

const N = 21, status = { state: 'waiting', ms: 0, mb: 0, error: null };
function stack(L, srgb) {   // 21 pictures → one array texture
  const f = L[0].format; if (L.some(t => t.format !== f || t.mipmaps.length !== L[0].mipmaps.length || !t.isCompressedTexture)) throw new Error('mixed formats');
  const mips = L[0].mipmaps.map((m, i) => { const n = m.data.byteLength, d = new Uint8Array(n * L.length); L.forEach((t, k) => d.set(new Uint8Array(t.mipmaps[i].data.buffer, t.mipmaps[i].data.byteOffset, n), k * n)); status.mb += d.length / 1048576; return { data: d, width: m.width, height: m.height }; });
  const t = new THREE.CompressedArrayTexture(mips, mips[0].width, mips[0].height, L.length, f, THREE.UnsignedByteType); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; t.needsUpdate = true; t.onUpdate = () => { t.mipmaps = mips.map(m => ({ width: m.width, height: m.height, data: null })); t.onUpdate = null; }; return t;
}
export async function sharpen(renderer) {
  if (status.state !== 'waiting' || !renderer || localStorage.getItem('berlin-sharp') === '0') return; status.state = 'loading'; const t0 = performance.now();
  const loader = new KTX2Loader().setTranscoderPath(new URL('/assets/basis/', location.href).href).setWorkerLimit(2).detectSupport(renderer);
  try {
    if (!loader.workerConfig?.astcSupported && !loader.workerConfig?.bptcSupported) throw new Error('no ASTC or BC7 on this device');
    const base = new URL('/assets/city/ktx/', location.href).href;
    for (const [k, key, srgb] of [['c', 'facC', true], ['n', 'facN', false]]) {
      const L = new Array(N); let i = 0; await Promise.all([0, 1, 2].map(async () => { while (i < N) { const j = i++; L[j] = await loader.loadAsync(`${base}${k}${String(j).padStart(2, '0')}.ktx2`); } }));
      const t = stack(L, srgb); renderer.initTexture(t); const old = U[key].value; U[key].value = t; for (const q of L) q.dispose(); setTimeout(() => old?.dispose(), 500);
    }
    status.state = 'done';
  } catch (e) { status.state = 'off'; status.error = String(e.message || e); console.info('[City] sharp façades stay off:', status.error); } finally { loader.dispose(); status.ms = Math.round(performance.now() - t0); }
}
export const Sharp = { status: () => ({ ...status }) };
(globalThis.BerlinDev ??= {}).Sharp = Sharp;
