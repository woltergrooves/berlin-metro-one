#!/usr/bin/env node
// Berlin Life — the pictures of the trees in the distance, photographed from the real shapes (CityTrees.js), so that you do not see the one take over from the other.
//   node tools/city/build_trees.mjs <repo> <three checkout> [folder for a proof picture]      after build_leaves.py or a change in TreeKinds.js / CityTrees.js
// Writes public/assets/city/tex/trees.webp and trees_bare.webp: 4 × 3 cells of 256 px, cell = sort. Prints the triangles of every sort.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { chromium } from 'playwright';
const [repo, three, proof] = process.argv.slice(2), types = { '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp' };
const page = `<!doctype html><script type="importmap">{"imports":{"three":"/__three/build/three.module.js","three/addons/":"/__three/examples/jsm/"}}</script><script type="module">
import * as THREE from 'three'; import { U } from '/src/city/CityMaterials.js'; import { SKYW } from '/src/state/Season.js'; import { FAR } from '/src/city/TreeKinds.js'; import { KINDS, treeShape, treeMat, PIC } from '/src/city/CityTrees.js';
const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }), Z = 768; r.setSize(Z, Z); r.setClearColor(0x808080, 0); const scene = new THREE.Scene(), mat = treeMat(); scene.add(new THREE.AmbientLight(0xffffff, Math.PI)); U.treeNear.value = 1e6; U.treeBand.value = 1; const tris = {};
window.shoot = async bare => { SKYW.set(0, 0, bare ? 0 : 1, 0); const cv = document.createElement('canvas'); cv.width = 256 * PIC.cols; cv.height = 256 * PIC.rows; const c = cv.getContext('2d');
  for (let k = 0; k < FAR; k++) { const K = KINDS[k], g = treeShape(k), m = new THREE.InstancedMesh(g, mat, 1); tris[K.name] = g.index.count / 3; g.setAttribute('aT', new THREE.InstancedBufferAttribute(new Float32Array([k, .5, 1, K.h0]), 4)); m.setMatrixAt(0, new THREE.Matrix4().makeScale(K.w0, K.h0, K.w0)); m.frustumCulled = false; scene.add(m);
    const w = K.w0 * PIC.wide / 2, cam = new THREE.OrthographicCamera(-w, w, K.h0 * PIC.high, 0, .1, 200); cam.position.set(0, 0, 60); for (let i = 0; i < (k ? 1 : 12); i++) { r.render(scene, cam); await new Promise(q => setTimeout(q, k ? 20 : 250)); } r.render(scene, cam); c.imageSmoothingQuality = 'high'; c.drawImage(r.domElement, k % PIC.cols * 256, Math.floor(k / PIC.cols) * 256, 256, 256); m.removeFromParent(); }
  return [cv.toDataURL('image/png'), tris]; }; window.ready = 1;</script>`;
const srv = http.createServer((q, s) => { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p === '/') { s.writeHead(200, { 'content-type': 'text/html' }); return s.end(page); } const f = p.startsWith('/__three/') ? path.join(three, p.slice(9)) : p.startsWith('/src/') ? path.join(repo, p) : path.join(repo, 'public', p); if (!fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await b.newPage(); pg.on('pageerror', e => console.log('PAGE', String(e.stack || e).slice(0, 500))); pg.on('console', m => { if (/error|warn/.test(m.type())) console.log(m.text().slice(0, 1800)); });
await pg.goto(`http://localhost:${srv.address().port}/`); await pg.waitForFunction(() => window.ready); const out = path.join(repo, 'public/assets/city/tex');
for (const [n, bare] of [['trees', false], ['trees_bare', true]]) { const [d, t] = await pg.evaluate(v => shoot(v), bare); const f = `/tmp/${n}.png`; fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); if (!bare) console.log(JSON.stringify(t)); }
await b.close(); srv.close();
// Colour under the clear pixels = the colour next to them (no grey rims in the small sizes); thin twigs keep a little more cover
execFileSync('python3', ['-c', `
import sys, numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter
for n, k in (('trees', 1.0), ('trees_bare', 1.4)):
    A = np.asarray(Image.open(f'/tmp/{n}.png').convert('RGBA'), np.float32).copy()
    for y in range(3):
        for x in range(4):
            c = A[y*256:y*256+256, x*256:x*256+256]; al = c[..., 3:] / 255; rgb = c[..., :3].copy(); out = rgb
            for s in (30, 8, 2.5):
                g = gaussian_filter(al[..., 0], s)[..., None]; b = np.dstack([gaussian_filter(rgb[..., i] * al[..., 0], s) for i in range(3)]) / np.maximum(g, 1e-4); out = np.where(g > .03, b, out)
            c[..., :3] = np.where(al > .8, rgb, out); c[..., 3] = np.clip(c[..., 3] * k, 0, 255); c[:2, :, 3] = 0; c[:, :2, 3] = 0; c[:, -2:, 3] = 0
    im = Image.fromarray(np.clip(A, 0, 255).astype(np.uint8), 'RGBA'); im.save(f'{sys.argv[1]}/{n}.webp', quality=86, method=6, exact=True)
    if len(sys.argv) > 2 and sys.argv[2]: bg = Image.new('RGBA', im.size, (178, 196, 210, 255)); bg.alpha_composite(im); bg.convert('RGB').save(f'{sys.argv[2]}/{n}.jpg')
`, out, proof || ''], { stdio: 'inherit' });
