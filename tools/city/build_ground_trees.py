#!/usr/bin/env python3
"""Berlin Life — ground materials (Poly Haven, CC0) and tree pictures for the city (Dec 2026).
  python3 build_ground_trees.py <cache> <out>
g_c.webp / g_n.webp: 3 × 3 sheets of 512 px, layers 0 asphalt · 1 concrete · 2 setts · 3 paving · 4 slabs · 5 mosaic · 6 gravel · 7 grass · 8 soil (cut into a texture array in the game).
trees.webp: 4 × 3 cells of 256 px, species as in build_tiles.py (GEN)."""
import sys, os, json, math, random, urllib.request, numpy as np
from PIL import Image, ImageDraw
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
# Trees: leaf dabs in clumps, drawn from back to front at double size. cell = [crown width .. full height]
SP = {0: dict(c=(74, 98, 40), w=.96, y=(.20, 1), n=60, s=.17, dens=1.0), 1: dict(c=(82, 106, 44), w=.98, y=(.24, .99), n=52, s=.17, dens=.95), 2: dict(c=(66, 88, 38), w=1.0, y=(.22, .98), n=46, s=.19, dens=.9), 3: dict(c=(98, 116, 58), w=.98, y=(.26, 1), n=50, s=.15, dens=.75), 4: dict(c=(58, 84, 34), w=.98, y=(.18, .99), n=58, s=.18, dens=1.1), 5: dict(c=(108, 126, 62), w=.84, y=(.2, 1), n=54, s=.11, dens=.55), 6: dict(c=(48, 68, 44), w=.80, y=(.42, 1), n=34, s=.17, dens=.95), 7: dict(c=(82, 104, 52), w=.62, y=(.10, 1), n=70, s=.12, dens=.85), 8: dict(c=(90, 110, 50), w=1.0, y=(.24, .98), n=40, s=.18, dens=.9)}
sheet = Image.new('RGBA', (1024, 768), (0, 0, 0, 0)); Z = 768
for k, p in SP.items():
    R = random.Random(k * 7 + 3); im = Image.new('RGBA', (Z, Z), (0, 0, 0, 0)); d = ImageDraw.Draw(im); bark = (206, 204, 196) if k == 5 else (128, 82, 56) if k == 6 else (150, 142, 122) if k == 3 else (92, 80, 68); y0, y1 = p['y']; ym, ry, rx = (y0 + y1) / 2, (y1 - y0) / 2, p['w'] / 2; P = lambda x, y: (Z / 2 + x * Z, Z - y * Z)
    def limb(a, b, w0, w1, c):
        (ax, ay), (bx, by) = P(*a), P(*b); n = math.hypot(bx - ax, by - ay) + 1e-6; nx, ny = -(by - ay) / n, (bx - ax) / n
        for t, q in ((1, .62), (.6, 1), (.2, 1.18)): d.polygon([(ax + nx * w0 * t, ay + ny * w0 * t), (bx + nx * w1 * t, by + ny * w1 * t), (bx - nx * w1, by - ny * w1), (ax - nx * w0, ay - ny * w0)], fill=tuple(min(255, int(v * q)) for v in c) + (255,))
    clump = []
    for i in range(p['n']):
        while True:
            x, y, z = (R.uniform(-1, 1) for _ in range(3)); r = math.sqrt(x * x + y * y + z * z)
            if .35 < r < 1: break
        f = 1 - .34 * max(0, y) ** 2 if k != 7 else 1 - .6 * abs(y) ** 3
        if k == 6: f = 1 - .25 * abs(y)
        clump.append((x * f * (rx - p['s'] * .5), ym + y * (ry - p['s'] * .45), z))
    tw = .019 if k in (5, 7) else .026; limb((0, 0), (R.uniform(-.02, .02), ym + (ry * .55 if k in (5, 6, 7) else 0)), Z * tw, Z * tw * .5, bark)
    for (x, y, z) in clump[::3]: limb((0, max(y0 * .9, y - .25)), (x * .85, y), Z * tw * .38, Z * .003, bark)
    lay = []
    for (x, y, z) in clump:
        for _ in range(int(230 * p['dens'] * (p['s'] / .17) ** 1.4)):
            a, b = R.gauss(0, .42), R.gauss(0, .36); u, v = x + a * p['s'], y + b * p['s']; lay.append((z + R.gauss(0, .18) + abs(b) * -.1, u, v, a, b, z))
    lay.sort()
    for zz, u, v, a, b, z in lay:
        e = (v - y0) / (y1 - y0); sh = .40 + .42 * e + .20 * b * 1.6 + .22 * (zz * .5 + .5) + R.uniform(-.10, .10) - .10 * u / rx; c = tuple(int(max(0, min(255, q * sh * 1.32 + (10 if i_ < 2 else 0) * e))) for i_, q in enumerate(p['c'])); cx, cy = P(u, v); s = Z * R.uniform(.0085, .0155) * (1.25 if k == 4 else .8 if k in (5, 7) else 1); t = R.uniform(0, 3.14)
        if k == 6: d.line([(cx - math.cos(t) * s * 1.5, cy - math.sin(t) * s), (cx + math.cos(t) * s * 1.5, cy + math.sin(t) * s)], fill=c + (255,), width=3); continue
        ca, sa = math.cos(t), math.sin(t); d.polygon([(cx + ca * s, cy + sa * s), (cx - sa * s * .62, cy + ca * s * .62), (cx - ca * s, cy - sa * s), (cx + sa * s * .62, cy - ca * s * .62)], fill=c + (255,))
    A = np.asarray(im, np.float32); al = A[..., 3:] / 255; bl = np.dstack([gaussian_filter(A[..., i] * al[..., 0], 16) for i in range(3)]) / np.maximum(gaussian_filter(al[..., 0], 16), .004)[..., None]; A = np.dstack([np.where(al > .5, A[..., :3], bl), A[..., 3]])
    sheet.paste(Image.fromarray(np.clip(A, 0, 255).astype(np.uint8), 'RGBA').resize((256, 256), Image.LANCZOS), (k % 4 * 256, k // 4 * 256))
sheet.save(f'{OUT}/trees.webp', quality=88, method=6, exact=True); print({f: os.path.getsize(f'{OUT}/{f}') // 1024 for f in ('g_c.webp', 'g_n.webp', 'trees.webp')})
bg = Image.new('RGBA', sheet.size, (178, 196, 210, 255)); bg.alpha_composite(sheet); bg.save(f'{CACHE}/trees_view.png')
# Leaf cluster for the near trees: many small leaves, light on top
Z = 1024; R = random.Random(5); im = Image.new('RGBA', (Z, Z), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
for i in range(26): a = R.uniform(0, 6.283); r = R.uniform(.2, .46) * Z; d.line([(Z / 2, Z / 2), (Z / 2 + math.cos(a) * r, Z / 2 + math.sin(a) * r)], fill=(86, 74, 58, 255), width=4)
for i in range(1500):
    a = R.uniform(0, 6.283); r = (R.random() ** .58) * Z * .47 * (1 + .12 * math.sin(a * 5)); x, y = Z / 2 + math.cos(a) * r, Z / 2 + math.sin(a) * r; l, w, t = R.uniform(17, 28), R.uniform(9, 14), R.uniform(0, 6.283); v = (.62 + .38 * i / 1500) * R.uniform(.82, 1.12); c = (int(118 * v), int(142 * v), int(74 * v)); ca, sa = math.cos(t), math.sin(t)
    P = [(x + ca * l * u - sa * w * q, y + sa * l * u + ca * w * q) for u, q in ((1, 0), (.45, .8), (-.3, .9), (-1, 0), (-.3, -.9), (.45, -.8))]; d.polygon(P, fill=c + (255,)); d.line([P[0], P[3]], fill=tuple(int(k * .8) for k in c) + (255,), width=2)
A = np.asarray(im, np.float32); al = A[..., 3:] / 255; bl = np.dstack([gaussian_filter(A[..., i] * al[..., 0], 12) for i in range(3)]) / np.maximum(gaussian_filter(al[..., 0], 12), .02)[..., None]
Image.fromarray(np.clip(np.dstack([np.where(al > .5, A[..., :3], bl), A[..., 3]]), 0, 255).astype(np.uint8), 'RGBA').resize((512, 512), Image.LANCZOS).save(f'{OUT}/leaves.webp', quality=86, method=6, exact=True)
