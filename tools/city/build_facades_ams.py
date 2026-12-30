#!/usr/bin/env python3
"""Berlin Life — the façade sheets of Amsterdam (Dec 2026, roadmap 32). Drawn like those of Berlin (build_facades.py: same cells, same files), only the ones that look different there:
  0 old house with a shop · 8 the same with a dwelling on the ground floor · 1 Amsterdam School · 2 after the war · 4 since 1980 · 7 terraced house · 12 the garden side · 13 blind wall, all of brick
  g_c / g_n: the ground, where 3 = clinkers and 5 = pavement tiles of 30 cm
  python3 build_facades_ams.py <cache> <out>            (public/assets/city/tex_ams)
The brick is painted almost white: the house gives it its colour (PALA in CityWorker.js). Bays are 2 m wide for 0 and 8 there, 3 m for the others. Where the openings lie: OPENA in CityMaterials.js."""
import sys, os, re
here = os.path.dirname(os.path.abspath(__file__)); src = open(f'{here}/build_facades.py').read(); exec(src[:src.index('# 0 Gründerzeit, street side')])
CR, GN = (240, 236, 222), (38, 58, 48)
def bricks(bw, seed, rows=48, amount=.13, joint=.12, course=None):
    """Brick over the whole sheet: bw = bricks per bay. → multiplier (S, S, 3)."""
    r = np.random.RandomState(seed); v, u = np.mgrid[0:S, 0:S].astype('f4'); rh = CW / rows; row = np.floor(v / rh); w = CW / bw; uu = u + (row % 2) * w / 2; col = np.floor(uu / w) % (bw * N); T = r.rand(rows * N, bw * N).astype('f4'); t = T[row.astype(int) % (rows * N), col.astype(int)]
    f = 1 + (t - .5) * 2 * amount; hot = 1 + (r.rand(rows * N, bw * N)[row.astype(int) % (rows * N), col.astype(int)] - .5) * .12; j = np.clip(1.2 - np.minimum((v % rh), rh - (v % rh)) / .9, 0, 1) * .8; j = np.maximum(j, np.clip(1.2 - np.minimum(uu % w, w - uu % w) / .9, 0, 1)); f = f * (1 - joint * j); return np.dstack([f * hot, f, f / hot])
def finish(a, k, m, dirt=.8, seed=3):
    a.mat, a.amount = m.astype(np.float32), 1.0; a.out(k, dirt, seed)
def sash(s, x, y, w, h, cols=2, rows=(.5,), curtain=.5, frame=CR, H=.1, sill=True, arch=True, dark=None):
    """A Dutch window: a heavy white frame flush with the wall, two sashes, a stone sill, a flat brick arch."""
    if arch: s.rect(x - 15, y - 34, w + 30, 23, (250, 244, 238), .56); [s.rect(x - 15 + i * (w + 30) / 13, y - 34, 2, 23, (196, 188, 180), .5) for i in range(14)]
    s.rect(x - 11, y - 11, w + 22, h + 20, frame, .6, 0, 120); s.glass(x, y, w, h, H, curtain); q = dark or frame
    for r in [(x, y, w, 7), (x, y + h - 9, w, 9), (x, y, 7, h), (x + w - 7, y, 7, h)] + [(x, y + h * f - 5, w, 10) for f in rows] + [(x + w * i / cols - 2.5, y, 5, h) for i in range(1, cols)]: s.rect(*r, q, .3, 0, 130); s.d['e'].rectangle((int(r[0]), int(r[1]), int(r[0] + r[2]) - 1, int(r[1] + r[3]) - 1), fill=0)
    if sill: s.rect(x - 17, y + h + 8, w + 34, 9, (206, 202, 190), .82, 0, 160)
def front_door(s, x0, y0, c=GN, w=128, top=20):
    x = x0 + (CW - w) / 2; s.rect(x - 12, y0 + top, w + 24, CW - top, CR, .66, 0, 120); s.glass(x + 8, y0 + top + 12, w - 16, 44, .2, 0); [s.rect(x + 8 + (w - 16) * i / 4 - 1, y0 + top + 12, 3, 44, CR, .3, 0) for i in range(1, 4)]; s.rect(x, y0 + top + 64, w, CW - top - 64, c, .34, 0, 60); li = tuple(int(v * 1.3 + 8) for v in c)
    for i, (b, h) in enumerate(((y0 + top + 74, 58), (y0 + top + 142, 74))): [s.rect(x + 10 + k * (w / 2), b, w / 2 - 18, h, li, .44, 0, 60) for k in (0, 1)]
    s.rect(x + w / 2 - 1, y0 + top + 64, 3, CW - top - 64, (12, 16, 14), .26, 0); s.rect(x + w / 2 + 5, y0 + top + 134, 6, 14, (206, 172, 88), .6, 0, 50)
B2 = bricks(10, 5); B3 = bricks(14, 6, 46)

# 0 and 8: the old city. Tall sashes, much window and little wall
for k in (0, 8):
    a = Sheet((236, 232, 228), None, 1.0); R.seed(1660)
    for f in range(N):
        y0 = Y(f)
        if f == 0: a.rect(0, S - 30, S, 30, (150, 146, 138), .62, 0, 190)
        if f == 0 and k == 0: a.rect(0, y0, S, 20, CR, .95, 0, 130); a.rect(0, y0 + 20, S, 6, (170, 166, 154), .7, 0)
        if f and f % 3 == 1 and k == 8: a.rect(0, y0 + CW - 8, S, 7, (224, 218, 206), .62, 60)
        for b in range(N):
            x0 = X(b)
            if f == 0 and k == 0: (front_door(a, x0, y0) if b == 2 else shop(a, x0, y0) if b not in (5, 7) else sash(a, x0 + 60, y0 + 52, 136, 158, 3, (.42,), .3, arch=False)); continue
            if f == 0 and b in (3,): front_door(a, x0, y0, R.choice([GN, (92, 26, 24), (34, 46, 70), (28, 28, 30)])); continue
            h = 176 if f < 3 else 162 if f < 5 else 140; y = y0 + 44 + (0 if f < 3 else 8); sash(a, x0 + 56, y, 144, h, 3 if f % 2 else 2, (.5,) if f else (.4,), .55, dark=None if b % 3 else CR)
    finish(a, k, B2, 1.1, 3 + k)

# 1 Amsterdam School and Plan Zuid: long bands of white windows with small panes, dark brick, rounded brick bands, stairwell with a tall window
a = Sheet((234, 228, 222), None); R.seed(1922)
for f in range(N):
    y0 = Y(f)
    for i in range(3): a.rect(0, y0 + CW - 16 + i * 5, S, 2, (180, 170, 160), .42)
    if f == 0: a.rect(0, S - 52, S, 52, (200, 190, 182), .62); [a.rect(0, S - 52 + i * 9, S, 2, (160, 150, 142), .5) for i in range(6)]
    if f in (2, 5): a.rect(0, y0 + CW - 24, S, 24, (252, 246, 240), .84)
    for b in range(N):
        x0 = X(b)
        if b == 3:
            if f == 0: a.rect(x0 + 34, y0 + 16, 188, CW - 16, (214, 204, 196), .74); front_door(a, x0, y0, (86, 34, 26), 116, 30)
            else: a.rect(x0 + 84, y0, 88, CW, (222, 212, 204), .6); sash(a, x0 + 98, y0 + 18, 60, 220, 2, tuple(i / 7 for i in range(1, 7)), 0, sill=False, arch=False)
            continue
        w = 178; x = x0 + (CW - w) / 2; y = y0 + 58; sash(a, x, y, w, 138, 3, (.34,), .6, arch=False); [a.rect(x + w * i / 6 - 1.5, y + 4, 3, 44, CR, .3, 0) for i in (1, 3, 5)]
        if f and b in (5, 6): a.rect(x0 + (12 if b == 5 else 0), y0 + 172, CW - 12, 78, (244, 236, 230), .98); a.rect(x0 + (12 if b == 5 else 0), y0 + 166, CW - 12, 9, (214, 210, 198), 1, 0, 160)
finish(a, 1, B3, .9, 13)

# 2 after the war: pale brick, concrete floors, wide windows with a coloured panel
a = Sheet((238, 235, 228), None); R.seed(1957)
for f in range(N):
    y0 = Y(f); a.rect(0, y0 + CW - 14, S, 14, (196, 194, 186), .74, 0, 190)
    for b in range(N):
        x0 = X(b)
        if f == 0 and b == 4: a.rect(x0 + 56, y0 + 40, 144, CW - 40, (226, 224, 216), .5, 0, 110); a.glass(x0 + 66, y0 + 50, 56, 196, .24, 0); a.glass(x0 + 134, y0 + 50, 56, 196, .24, 0); a.rect(x0 + 26, y0 + 24, 204, 15, (190, 188, 182), 1, 0); continue
        if f and b in (2, 6): a.rect(x0 + 6, y0 + 14, CW - 12, CW - 26, (176, 172, 164), .1, 120); a.win(x0 + 22, y0 + 34, 86, 178, CR, 1, 0, H=.06); a.win(x0 + 122, y0 + 34, 112, 122, CR, 2, 0, H=.06); c = R.choice([(112, 146, 168), (206, 180, 96), (222, 220, 210), (150, 172, 150)]); a.rect(x0 + 2, y0 + 158, CW - 4, 80, c, .95, 0); a.rail(x0, y0 + 148, CW, 12, (206, 206, 200), 400); continue
        w = 184 if b % 2 else 120; x = x0 + (CW - w) / 2; a.rect(x - 8, y0 + 54, w + 16, 152, CR, .6, 0, 120); a.glass(x, y0 + 62, w, 136, .12, .6); [a.rect(x + q - 4, y0 + 62, 8, 136, CR, .4, 0) for q in ((w * .36, w * .7) if b % 2 else (w * .5,))]; a.rect(x, y0 + 100, w * .36 if b % 2 else w * .5, 7, CR, .4, 0); a.rect(x - 12, y0 + 206, w + 24, 8, (200, 198, 190), .8, 0)
finish(a, 2, B3, 1.0, 23)

# 4 since 1980: smooth brick, tall dark frames, French balconies
a = Sheet((236, 234, 230), None); R.seed(2005); DK = (52, 54, 56)
for f in range(N):
    y0 = Y(f)
    if f == 0: a.rect(0, y0, S, 10, (150, 148, 144), .4, 60)
    for b in range(N):
        x0 = X(b)
        if f == 0: (a.win(x0 + 14, y0 + 34, CW - 28, 212, DK, 2, 0, t=7, curtain=.15) if b % 4 != 3 else (a.rect(x0 + 60, y0 + 40, 136, CW - 40, (58, 60, 62), .28, 0, 110), a.glass(x0 + 74, y0 + 54, 46, 190, .24, 0))); continue
        if b % 4 in (1, 2): a.win(x0 + 20, y0 + 24, CW - 40, 212, DK, 2, 0, t=7, H=.06); a.rail(x0 + 20, y0 + 146, CW - 40, 90, (70, 72, 74), 12, .8)
        else: w = 104 if b % 4 == 0 else 150; a.win(x0 + (CW - w) / 2, y0 + 40, w, 176, DK, 1 if w < 110 else 2, 0, t=7, sill=(150, 150, 146))
finish(a, 4, B3, .5, 43)

# 7 terraced house: a big window downstairs, two upstairs, a door every other bay
a = Sheet((236, 232, 226), None); R.seed(1965)
for f in range(N):
    y0 = Y(f)
    for b in range(N):
        x0 = X(b)
        if f == 0 and b % 2 == 1: a.rect(x0 + 64, y0 + 34, 128, CW - 34, CR, .6, 0, 120); a.rect(x0 + 76, y0 + 82, 104, CW - 82, R.choice([GN, (96, 36, 30), (40, 58, 84), (222, 218, 206)]), .34, 0, 80); a.glass(x0 + 80, y0 + 42, 96, 32, .2, 0); a.glass(x0 + 112, y0 + 96, 32, 90, .24, 0); a.rect(x0 + 40, y0 + 22, 176, 12, (214, 210, 200), 1, 0); continue
        w, h, y = (212, 156, y0 + 54) if f == 0 else (150, 112, y0 + 66); x = x0 + (CW - w) / 2; a.rect(x - 9, y - 9, w + 18, h + 18, CR, .6, 0, 120); a.glass(x, y, w, h, .12, .6); [a.rect(x + w * q - 4, y, 8, h, CR, .4, 0) for q in ((.3, .7) if f == 0 else (.5,))]; a.rect(x - 14, y + h + 9, w + 28, 8, (190, 170, 150), .84, 60)
finish(a, 7, B3, .8, 73)

# 12 the garden side: the same brick, fewer and plainer windows, here and there a door to a balcony
a = Sheet((230, 226, 220), None); R.seed(12)
for f in range(N):
    y0 = Y(f)
    for b in range(N):
        x0 = X(b)
        if f == 0 and b == 6: a.rect(x0 + 60, y0 + 44, 136, CW - 44, CR, .5, 0, 130); a.glass(x0 + 72, y0 + 56, 52, 180, .2, .2); a.glass(x0 + 132, y0 + 56, 52, 180, .2, .2); continue
        if b == 3: sash(a, x0 + 98, y0 + 84, 60, 92, 1, (), 0, arch=False); continue
        sash(a, x0 + 72, y0 + 62, 112, 144, 2, (.4,), .6, arch=b % 2 == 0)
    for i in range(1, 8): a.rect(X(5) - 6, y0 + i * 32, 12, 4, (150, 150, 146), .9, 0)
a.rect(X(5) - 6, 0, 12, S, (168, 170, 168), 1, 0, 120); finish(a, 12, B3, 1.6, 123)
# 13 blind wall: brick, darker where a neighbour once stood, an iron anchor here and there
a = Sheet((226, 220, 214), None); R.seed(13); r_ = np.random.RandomState(8)
for i in range(26): x, y = r_.randint(0, S - 200), r_.randint(0, S - 260); w, h = r_.randint(60, 260), r_.randint(60, 300); a.rect(x, y, w, h, tuple(int(v * r_.uniform(.88, 1.06)) for v in (226, 220, 214)), .5)
for i in range(34): x, y = r_.randint(40, S - 40), r_.randint(40, S - 60); a.rect(x, y, 5, 40, (34, 34, 34), .8, 0, 150); a.rect(x - 7, y + 17, 19, 5, (34, 34, 34), .8, 0, 150)
finish(a, 13, bricks(14, 9, 46, .16, .15), 2.0, 133)

# The ground: the sheet of Berlin with clinkers instead of its paving and tiles instead of its mosaic
g, n = (Image.open(f'{here}/../../public/assets/city/tex/g_{q}.webp').convert('RGB') for q in 'cn'); G = 512
def slabs(L, W, rows, cols, mean, var, joint, hue=.0, herring=False):
    r = np.random.RandomState(rows * 31 + cols); v, u = np.mgrid[0:G, 0:G].astype('f4'); rh, w = G / rows, G / cols; row = np.floor(v / rh); uu = (u + (row % 2) * w / 2) % G; c = np.floor(uu / w).astype(int) % cols; t = r.rand(rows, cols)[row.astype(int), c]; q = r.rand(rows, cols)[row.astype(int), c]; e = np.minimum(np.minimum(v % rh, rh - v % rh), np.minimum(uu % w, w - uu % w)); k = np.clip(e / joint, 0, 1); x = np.array(mean)[None, None] * (1 + (t - .5)[..., None] * 2 * var) * (1 + (q - .5)[..., None] * hue * np.array([1, .1, -.8])); fine = np.asarray(ph('concrete_wall_008', 'Diffuse', 512))[:G, :G].mean(2); x = x * (.55 + .45 * k)[..., None] * (1 + (fine / fine.mean() - 1) * .5)[..., None]; h = gaussian_filter(k + fine * .3, .8, mode='wrap'); dx, dy = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * 1.6, (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * 1.6; m = np.dstack([-dx, dy, np.ones_like(h)]); m /= np.linalg.norm(m, axis=2, keepdims=True); im = lambda z: Image.fromarray(np.clip(z * 255, 0, 255).astype(np.uint8)); return im(x), im(m * .5 + .5)
for i, q in ((3, slabs(0, 0, 24, 8, (.415, .325, .285), .17, 2.2, .3)), (5, slabs(0, 0, 4, 4, (.475, .47, .455), .06, 2.6, .03))): at = (i % 3 * 512, i // 3 * 512); g.paste(q[0], at); n.paste(q[1], at)
if OUT.endswith('sheets'): g = n = None
else: g.save(f'{OUT}/g_c.webp', quality=86, method=6); n.save(f'{OUT}/g_n.webp', quality=86, method=6)
