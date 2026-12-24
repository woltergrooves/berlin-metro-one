// Berlin Life — packs the cars of build_own_cars.py: one small file per kind (webp textures of 512, meshopt geometry). Prints what is in it.
//   npm i --no-save @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer sharp ; node pack_own_cars.mjs <in> <public/assets/cars>
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, weld, prune, textureCompress, meshopt, unpartition } from '@gltf-transform/functions'; import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer'; import sharp from 'sharp'; import fs from 'node:fs';
const [IN, OUT, ...ONLY] = process.argv.slice(2), BIG = { van: 1024, hatch: 1024, stroke: 1024, volt: 1024, super: 1024 };
await MeshoptEncoder.ready; await MeshoptDecoder.ready; fs.mkdirSync(OUT, { recursive: true });
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder }); let all = 0;
for (const f of fs.readdirSync(IN).filter(f => f.endsWith('.glb')).sort()) {
  const kind = f.slice(0, -4); if (ONLY.length && !ONLY.includes(kind)) continue; const doc = await io.read(`${IN}/${f}`), px = BIG[kind] || 512;
  for (const m of doc.getRoot().listMaterials()) { for (const e of m.listExtensions()) m.setExtension(e.extensionName, null); m.setOcclusionTexture(null).setNormalTexture(null).setMetallicRoughnessTexture(null).setEmissiveTexture(null).setEmissiveFactor([0, 0, 0]); }
  for (const me of doc.getRoot().listMeshes()) for (const p of me.listPrimitives()) { const bare = !p.getMaterial()?.getBaseColorTexture(); for (const s of p.listSemantics()) if (s === 'TANGENT' || s === 'TEXCOORD_1' || s.startsWith('COLOR') || bare && s.startsWith('TEXCOORD')) p.setAttribute(s, null); }
  await doc.transform(prune({ keepLeaves: true }), dedup(), weld(), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [px, px], quality: 82 }), unpartition(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  await io.write(`${OUT}/${f}`, doc); const kb = fs.statSync(`${OUT}/${f}`).size / 1024 | 0; all += kb; console.log(kind.padEnd(8), kb + ' KB', doc.getRoot().listMaterials().map(m => m.getName() + (m.getBaseColorTexture() ? '*' : '')).join(' '), '|', doc.getRoot().listNodes().map(n => n.getName()).join(' '));
} console.log('all', all, 'KB');
