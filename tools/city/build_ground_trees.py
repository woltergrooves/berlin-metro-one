#!/usr/bin/env python3
"""Berlin Life — ground materials (Poly Haven, CC0) for the city (Dec 2026). Trees: build_leaves.py and build_trees.mjs.
  python3 build_ground_trees.py <cache> <out>
g_c.webp / g_n.webp: 3 × 3 sheets of 512 px, layers 0 asphalt · 1 concrete · 2 setts · 3 paving · 4 slabs · 5 mosaic · 6 gravel · 7 grass · 8 soil (cut into a texture array in the game)."""
import sys, os, json, urllib.request, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
CACHE, OUT = sys.argv[1:3]; os.makedirs(CACHE, exist_ok=True)
def dl(u):
    f = f"{CACHE}/{u.split('/')[-1]}"
    if not os.path.exists(f): open(f, 'wb').write(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'berlin-life'}), timeout=90).read())
    return f
def ph(a, k):
    f = f'{CACHE}/{a}.json'
    if not os.path.exists(f): open(f, 'wb').write(urllib.request.urlopen(urllib.request.Request(f'https://api.polyhaven.com/files/{a}', headers={'User-Agent': 'berlin-life'}), timeout=60).read())
    return Image.open(dl(json.load(open(f))[k]['1k']['jpg']['url'])).convert('RGB').resize((512, 512), Image.LANCZOS)
L = [('asphalt_04', (.27, .27, .28), .5), ('concrete_pavement', (.50, .49, .47), .4), ('cobblestone_square', (.40, .385, .365), .55), ('pavement_04', (.42, .40, .385), .5), ('large_square_pattern_01', (.56, .545, .515), .45), ('floor_pattern_02', (.45, .445, .435), .4), ('gravel_floor_02', (.56, .53, .47), .8), ('leafy_grass', (.27, .31, .16), .55), ('park_dirt', (.42, .355, .27), .9)]
C, Nn = Image.new('RGB', (1536, 1536)), Image.new('RGB', (1536, 1536))
for i, (a, mean, sat) in enumerate(L):
    x = np.asarray(ph(a, 'Diffuse'), np.float32) / 255; l = x.mean(2, keepdims=True); x = l + (x - l) * sat
    lo = np.dstack([gaussian_filter(x[..., k], 60, mode='wrap') for k in range(3)]); x = x / np.maximum(lo, .02) * x.reshape(-1, 3).mean(0) * .6 + x * .4; x *= np.array(mean) / x.reshape(-1, 3).mean(0)
    if i == 4:                                                           # Berlin pavement slabs (35 cm), laid on the diagonal in the game
        x = np.asarray(ph('asphalt_04', 'Diffuse'), np.float32) / 255; l = x.mean(2, keepdims=True); x = np.roll(l / l.mean(), 200, 0); x = 1 + (x - 1) * .55; r_ = np.random.RandomState(3); n = 3; q = 512 / n
        for a_ in range(n):
            for b_ in range(n): x[int(a_ * q):int((a_ + 1) * q), int(b_ * q):int((b_ + 1) * q)] *= r_.uniform(.93, 1.06)
        g_ = np.ones((512, 512), np.float32); u_ = np.arange(512) % q; e_ = np.minimum(u_, q - u_); k_ = np.clip(e_ / 2.6, 0, 1) * .5 + np.clip(e_ / 9, 0, 1) * .12 + .38; g_ = np.minimum(k_[None], k_[:, None]); x = x * g_[..., None] * np.array(mean); flatn = np.minimum(np.clip(e_ / 5, 0, 1)[None], np.clip(e_ / 5, 0, 1)[:, None])
    C.paste(Image.fromarray((np.clip(x, 0, 1) * 255).astype(np.uint8)), (i % 3 * 512, i // 3 * 512)); Nn.paste(ph('asphalt_04' if i == 4 else a, 'nor_gl'), (i % 3 * 512, i // 3 * 512))
C.save(f'{OUT}/g_c.webp', quality=82, method=6); Nn.save(f'{OUT}/g_n.webp', quality=82, method=6)
print({f: os.path.getsize(f'{OUT}/{f}') // 1024 for f in ('g_c.webp', 'g_n.webp')})
