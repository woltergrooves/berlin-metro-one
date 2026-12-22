// Berlin Life — packs the props from build_props.py into one small file per set (webp textures, meshopt geometry).
//   npm i --no-save @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer sharp ; node pack_props.mjs <in> <out>
import { NodeIO, Document } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, weld, prune, textureCompress, meshopt, mergeDocuments, unpartition } from '@gltf-transform/functions'; import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer'; import sharp from 'sharp'; import fs from 'node:fs';
const [IN, OUT] = process.argv.slice(2);
const SETS = {
  station: { bench_slat: 512, bench_row: 256, ticket: 1024, snack: 512, bin: 512, hose: 256, camera: 256, signal: 256, bottles: 256, bottles2: 256, extinguisher: 256 },
  street: { bench_city: 512, shelter: 512, bike: 256, bike_old: 256, scooter: 256, stand: 256, wheelie: 512, dumpster: 512, post: 1024, cabinet: 1024, light_car: 512, light_ped: 512, lamp: 512, lamp_old: 256, hydrant: 256, phone: 1024, cafe: 512, parasol: 256, planter: 512, trashbag: 256, carton: 256, manhole: 256, monobloc: 256, aircon: 256, ubahn: 128 },
  cars: Object.fromEntries(Object.entries({ car_hatch: 1024, car_sedan: 512, car_wagon: 512, car_van: 1024, car_old: 512, car_suv: 512, bus: 1024 }).flatMap(([k, v]) => [[k, v], [k + '_lo', v]])),
  shop: { crate: 256, fridge: 256, doner: 512, goods: 256, counter: 512 },
};
await MeshoptEncoder.ready; await MeshoptDecoder.ready; fs.mkdirSync(OUT, { recursive: true });
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
for (const [set, items] of Object.entries(SETS)) {
  const doc = new Document(); let scene = null;
  for (const [name, px] of Object.entries(items)) {
    const d = await io.read(`${IN}/${name}.glb`);
    for (const m of d.getRoot().listMaterials()) { m.setExtension('KHR_materials_specular', null); m.setExtension('KHR_materials_ior', null); m.setOcclusionTexture(null); const n = m.getName(); if (!/^(Paint|Glass|Flat|Metal)$/.test(n)) m.setName('Tex'); }
    for (const me of d.getRoot().listMeshes()) for (const p of me.listPrimitives()) { const n = p.getMaterial()?.getName(); if (!['Flat', 'Metal'].includes(n)) for (const s of p.listSemantics()) if (s.startsWith('COLOR')) p.setAttribute(s, null); for (const s of p.listSemantics()) if (s === 'TANGENT' || s === 'TEXCOORD_1' || (s === 'TEXCOORD_0' && ['Flat', 'Metal', 'Glass'].includes(n) )) p.setAttribute(s, null); }
    await d.transform(prune(), dedup({ propertyTypes: ['Accessor', 'Mesh', 'Texture'] }), weld(), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [px, px], quality: 80 }));
    // data maps can be smaller than the colour
    await d.transform(textureCompress({ encoder: sharp, targetFormat: 'webp', slots: /normal|metallic/i, resize: [Math.min(px, 512), Math.min(px, 512)], quality: 70 }));
    mergeDocuments(doc, d); const scenes = doc.getRoot().listScenes(), s = scenes.at(-1); if (!scene) { scene = s; } else { for (const c of s.listChildren()) scene.addChild(c); s.dispose(); }
  }
  doc.getRoot().setDefaultScene(scene); await doc.transform(unpartition(), dedup({ propertyTypes: ['Texture'] }), prune({ keepAttributes: true }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  await io.write(`${OUT}/${set}.glb`, doc); console.log(set, (fs.statSync(`${OUT}/${set}.glb`).size / 1024 | 0) + ' KB', scene.listChildren().map(n => n.getName()).join(' '));
}
