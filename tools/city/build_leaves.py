#!/usr/bin/env python3
"""Berlin Life — sprays of leaves for the trees close by, drawn leaf by leaf (no pictures): python3 build_leaves.py <public/assets/city/tex>.
sprays.webp: 4 x 2 cells of 256 px, the stem comes in at the bottom in the middle and the spray grows upwards (CityTrees.js hangs it on a branch that way):
0 lime · 1 maple and plane · 2 oak · 3 chestnut · 4 small leaves (birch, poplar, cherry, hedge) · 5 needles · 6 robinia · 7 bare twigs. After a change: node tools/city/build_trees.mjs (the far pictures)."""
import sys, math, random, numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter
Z = 1024; OUT = sys.argv[1]; cos, sin, pi = math.cos, math.sin, math.pi
def lime(n=9): return [(-.02, 0), (.10, .34), (.38, .47), (.68, .32), (1.02, 0), (.68, -.32), (.38, -.47), (.10, -.34)]
def maple(): return [(0, 0), (.02, .30), (.22, .56), (.34, .36), (.62, .54), (.66, .20), (1.04, 0), (.66, -.20), (.62, -.54), (.34, -.36), (.22, -.56), (.02, -.30)]
def oak(): return [(0, 0), (.18, .14), (.28, .26), (.40, .17), (.54, .34), (.66, .21), (.82, .30), (1, 0), (.82, -.30), (.66, -.21), (.54, -.34), (.40, -.17), (.28, -.26), (.18, -.14)]
def oval(w=.27): return [(0, 0), (.22, w * .8), (.5, w), (.8, w * .6), (1, 0), (.8, -w * .6), (.5, -w), (.22, -w * .8)]
class Cell:
    def __init__(s, seed, col): s.im = Image.new('RGBA', (Z, Z), (0, 0, 0, 0)); s.d = ImageDraw.Draw(s.im); s.R = random.Random(seed); s.col = col
    def stem(s, a, b, w, c=(92, 76, 50)): s.d.line([a, b], fill=c + (255,), width=max(1, int(w)))
    def leaf(s, x, y, a, l, shape, v):
        R = s.R; c = [min(255, int(q * v)) for q in s.col]; c[0] = min(255, int(c[0] * R.uniform(.9, 1.14))); ca, sa = cos(a), sin(a); f = R.uniform(.62, 1)   # f: the leaf is tilted, so it looks narrower
        P = [(x + l * (u * ca - q * f * sa), y + l * (u * sa + q * f * ca)) for u, q in shape]; s.d.polygon(P, fill=tuple(c) + (255,)); half = [(x, y)] + [p for p, (u, q) in zip(P, shape) if q >= 0] + [(x + l * ca, y + l * sa)]
        s.d.polygon(half, fill=tuple(int(k * .87) for k in c) + (255,)); s.d.line([(x, y), (x + l * .92 * ca, y + l * .92 * sa)], fill=tuple(min(255, int(k * 1.18)) for k in c) + (255,), width=3)
    def done(s, blur=14):
        A = np.asarray(s.im.resize((256, 256), Image.LANCZOS), np.float32); al = A[..., 3:] / 255; g = np.maximum(gaussian_filter(al[..., 0], blur / 3), .004)[..., None]; bl = np.dstack([gaussian_filter(A[..., i] * al[..., 0], blur / 3) for i in range(3)]) / g
        far = np.array([(A[..., i] * al[..., 0]).sum() / al.sum() for i in range(3)]); bl = np.where(g > .02, bl, far); return Image.fromarray(np.clip(np.dstack([np.where(al > .6, A[..., :3], bl), A[..., 3]]), 0, 255).astype(np.uint8), 'RGBA')
def spray(seed, col, shape, size, n, clumps=15, special=None):
    """Loose bunches of small leaves along a branching stem, spread over the whole cell with sky between them: never the outline of one big leaf."""
    c = Cell(seed, col); R = c.R; P = []
    for _ in range(4000):   # where the bunches are: far enough from each other, the outline ragged
        x, y = R.uniform(.10, .90), R.uniform(.09, .84)
        if ((x - .5) / .43) ** 2 + ((y - .46) / .42) ** 2 < R.uniform(.55, 1.25) and all(math.hypot(x - a, y - b) > .145 for a, b in P): P.append((x, y))
        if len(P) == clumps: break
    for x, y in P:   # each hangs on a twig that leaves the stem lower down
        v = min(.97, y + .16 + .25 * abs(x - .5)); a, b = (.5 + .03 * sin(v * 9)) * Z, v * Z; mx, my = (a + x * Z) / 2, (b + y * Z) / 2 + Z * .03; c.stem((a, b), (mx, my), 6); c.stem((mx, my), (x * Z, y * Z), 4)
    for k in range(20): u, w = k / 20 * .8 + .2, (k + 1) / 20 * .8 + .2; c.stem(((.5 + .03 * sin(u * 9)) * Z, u * Z), ((.5 + .03 * sin(w * 9)) * Z, w * Z), 3 + 8 * u)
    lay = []
    for _ in range(n): x, y = R.choice(P); a, r = R.uniform(0, 6.283), abs(R.gauss(0, .052)); lay.append((R.random(), (x + cos(a) * r) * Z, (y + sin(a) * r) * Z, a + R.uniform(-.8, .8), a))
    lay.sort()
    for z, px, py, b, a in lay:
        l = size * Z * R.uniform(.7, 1.15); ex, ey = px + cos(b) * l, py + sin(b) * l
        if not (14 < ex < Z - 14 and (40 if special else 14) < ey < Z - 14 and 14 < px < Z - 14 and py > 14): continue
        v = (.42 + .62 * z - .16 * sin(a)) * R.uniform(.82, 1.18)   # light on the upper side of a bunch, deep shade in it
        if special: special(c, px, py, b, l, v)
        else: c.leaf(px, py, b, l, shape, v)
    return c.done()
def chestnut(c, x, y, a, l, v):
    c.stem((x, y), (x - cos(a) * l * .4, y - sin(a) * l * .4), 5, (110, 120, 60))
    for i, k in ((-3, .55), (3, .55), (-2, .8), (2, .8), (-1, .96), (1, .96), (0, 1)): c.leaf(x, y, a + i * .50, l * k, [(0, 0), (.3, .09), (.65, .19), (.85, .15), (1, 0), (.85, -.15), (.65, -.19), (.3, -.09)], v * (1 - .03 * i))
def robinia(c, x, y, a, l, v):
    bx, by = x, y
    for i in range(7):
        x2, y2 = bx + cos(a) * l / 7, by + sin(a) * l / 7; c.stem((bx, by), (x2, y2), 3, (120, 128, 70)); bx, by = x2, y2; a += .05
        for s in (-1, 1): c.leaf(bx, by, a + s * 1.25, l * .22, oval(.33), v)
    c.leaf(bx, by, a, l * .22, oval(.33), v)
def needles(c, x, y, a, l, v):
    for i in range(17): b = a + c.R.uniform(-1.0, 1.0); k = [int(q * v * c.R.uniform(.75, 1.2)) for q in c.col]; c.d.line([(x, y), (x + cos(b) * l, y + sin(b) * l)], fill=tuple(k) + (255,), width=6)
def twigs():
    """Few, long, slender twigs that run outwards side by side: short ones close together melt into brown crumbs a few metres away."""
    c = Cell(5, (0, 0, 0)); R = c.R
    def limb(x, y, a, L, w, d):
        n = 8; side = R.choice((-1, 1))
        for i in range(n):
            a += R.gauss(0, .07); x2, y2 = x + cos(a) * L / n, y + sin(a) * L / n; k = R.uniform(.85, 1.15)
            if not (16 < x2 < Z - 16 and y2 > 16): return
            c.stem((x, y), (x2, y2), max(5, w * (1 - .5 * i / n)), tuple(int(q * k) for q in (92, 82, 73))); x, y = x2, y2
            if d and 0 < i < n - 1 and i % (2 if d == 1 else 1) == 0: side = -side; limb(x, y, a + side * R.uniform(.45, .75), L * (1 - i / n) * R.uniform(.55, .8) + Z * .05, max(5, w * .6), d - 1)
    limb(Z / 2, Z, -pi / 2, Z * .95, 13, 2); return c.done(5)
CELLS = [spray(3, (100, 130, 54), lime(), .058, 520), spray(4, (98, 126, 50), maple(), .062, 480), spray(5, (90, 114, 46), oak(), .062, 480), spray(7, (82, 114, 42), None, .088, 170, special=chestnut), spray(8, (106, 132, 60), oval(.36), .046, 720), spray(9, (62, 86, 54), None, .075, 190, special=needles), spray(11, (118, 144, 68), None, .15, 150, 13, special=robinia), twigs()]
sheet = Image.new('RGBA', (1024, 512)); [sheet.paste(c, (i % 4 * 256, i // 4 * 256)) for i, c in enumerate(CELLS)]; sheet.save(f'{OUT}/sprays.webp', quality=86, method=6, exact=True)
print([round(float((np.asarray(c)[..., 3] > 110).mean()), 2) for c in CELLS]); bg = Image.new('RGBA', sheet.size, (170, 190, 215, 255)); bg.alpha_composite(sheet); bg.convert('RGB').save('/tmp/sprays.jpg')
