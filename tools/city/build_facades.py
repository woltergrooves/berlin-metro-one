#!/usr/bin/env python3
"""Berlin Life — façade sheets per building period (Dec 2026), drawn on photo materials (Poly Haven, CC0).
  python3 build_facades.py <cache> <out>      (pip install numpy pillow scipy)
Sheet = 8 bays × 8 storeys, row 0 (bottom) = street level. Files per layer k: f<k>_c colour · f<k>_n normal · f<k>_m R paint mask, G roughness, B glass that can be lit.
Layers: see NAMES. Same numbers as `style()` in build_tiles.py; 12 yard side, 13 blind wall, 14 tiles, 15 flat roof."""
import sys, os, json, random, math, urllib.request
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter, zoom
CACHE, OUT = sys.argv[1:3]; os.makedirs(CACHE, exist_ok=True); os.makedirs(OUT, exist_ok=True)
S, N, CW = 2048, 8, 256; R = random.Random(1)
def get(u):
    f = f"{CACHE}/{u.split('/')[-1]}"
    if not os.path.exists(f): open(f, 'wb').write(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'berlin-life'}), timeout=90).read())
    return f
def ph(a, k='Diffuse', size=1024):
    f = f'{CACHE}/{a}.json'
    if not os.path.exists(f): open(f, 'wb').write(urllib.request.urlopen(urllib.request.Request(f'https://api.polyhaven.com/files/{a}', headers={'User-Agent': 'berlin-life'}), timeout=60).read())
    im = Image.open(get(json.load(open(f))[k]['1k']['jpg']['url'])).convert('RGB').resize((size, size), Image.LANCZOS); a = np.asarray(im, np.float32) / 255; return np.tile(a, (S // size, S // size, 1))
def noise(seed, cells, stretch=1):
    r = np.random.RandomState(seed); a = r.rand(cells, max(1, int(cells * stretch))); a = np.pad(a, 2, mode='wrap'); z = zoom(a, (S / cells, S / max(1, int(cells * stretch))), order=1); o = z[int(2 * S / cells):, int(2 * S / max(1, int(cells * stretch))):][:S, :S]; return gaussian_filter(o, S / cells / 4, mode='wrap')
class Sheet:
    def __init__(s, base=(235, 233, 228), mat=None, amount=1.0, relief=9):
        s.c = Image.new('RGB', (S, S), base); s.h = Image.new('F', (S, S), .5); s.m = Image.new('L', (S, S), 255); s.r = Image.new('L', (S, S), 225); s.e = Image.new('L', (S, S), 0); s.mat, s.amount, s.relief = mat, amount, relief; s.dr()
    def dr(s): s.d = {k: ImageDraw.Draw(getattr(s, k)) for k in 'chmre'}
    def rect(s, x, y, w, h, c=None, H=None, paint=None, rough=None):
        b = (int(round(x)), int(round(y)), int(round(x + w)) - 1, int(round(y + h)) - 1)
        if b[2] < b[0] or b[3] < b[1]: return
        for k, v in (('c', c), ('h', H), ('m', paint), ('r', rough)):
            if v is not None: s.d[k].rectangle(b, fill=v)
    def poly(s, p, c, H, paint=255): p = [(float(a), float(b)) for a, b in p]; s.d['c'].polygon(p, fill=c); s.d['h'].polygon(p, fill=H); s.d['m'].polygon(p, fill=paint)
    def ell(s, b, c, H, paint=255): s.d['c'].ellipse(b, fill=c); s.d['h'].ellipse(b, fill=H); s.d['m'].ellipse(b, fill=paint)
    def glass(s, x, y, w, h, H=.1, curtain=.6, glow=255):
        x, y, w, h = (int(round(v)) for v in (x, y, w, h)); g = np.linspace(0, 1, h)[:, None, None]; sky, room = np.array([112, 126, 138]), np.array([24, 28, 33]); a = np.repeat(sky * (1 - g) ** 1.7 * R.uniform(.5, .95) + room * (1 - (1 - g) ** 1.7), w, 1)
        a += np.linspace(-9, 9, w)[None, :, None] * R.choice((-1, 1)); s.c.paste(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)), (x, y)); e = np.repeat(np.linspace(255, 165, h)[:, None], w, 1) * glow / 255
        k = R.random()
        if k < curtain:
            col = R.choice([(214, 209, 198), (196, 188, 176), (206, 196, 172), (176, 182, 186), (226, 224, 218)]); lay = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
            if k < curtain * .55:
                q = int(w * R.uniform(.14, .34))
                for i in range(0, q, 6): v = R.uniform(.72, 1); f = tuple(int(c * v) for c in col) + (175,); d.rectangle((i, 0, i + 4, h), fill=f); d.rectangle((w - i - 5, 0, w - i - 1, h), fill=f)
                e[:, :q] *= .6; e[:, w - q:] *= .6
            elif k < curtain * .8: q = int(h * R.uniform(.2, .75)); d.rectangle((0, 0, w, q), fill=col + (185,)); e[:q] *= .75
            else:
                q = int(h * .5)
                for i in range(0, w, 5): d.rectangle((i, h - q, i + 3, h), fill=col + (120,))
            s.c.paste(lay, (x, y), lay)
        s.rect(x, y, w, h, None, H, 0, 14); s.e.paste(Image.fromarray(np.clip(e, 0, 255).astype(np.uint8)), (x, y)); s.dr()
    def win(s, x, y, w, h, frame=(238, 236, 230), cols=2, light=.3, reveal=7, t=8, curtain=.6, sill=None, H=.1):
        """Window in a reveal: `cols` casements, top light at `light` of the height."""
        s.rect(x - reveal, y - reveal, w + 2 * reveal, h + reveal + 4, (176, 172, 164), .3, 120, 210); s.glass(x, y, w, h, H, curtain); f = frame
        for a in [(x, y, w, t), (x, y + h - t, w, t), (x, y, t, h), (x + w - t, y, t, h)] + [(x + w * i / cols - t * .7, y, t * 1.4, h) for i in range(1, cols)] + ([(x, y + h * light, w, t)] if light else []): s.rect(*a, f, H + .1, 0, 120); s.d['e'].rectangle((int(a[0]), int(a[1]), int(a[0] + a[2]) - 1, int(a[1] + a[3]) - 1), fill=0)
        if sill: s.rect(x - reveal - 5, y + h + 2, w + 2 * reveal + 10, 8, sill, .8, 60, 150)
    def rail(s, x, y, w, h, c=(38, 40, 42), step=11, H=.95):
        for i in np.arange(0, w, step): s.rect(x + i, y, 3, h, c, H, 0, 110)
        s.rect(x - 2, y - 2, w + 4, 6, c, 1.0, 0, 110); s.rect(x - 2, y + h - 4, w + 4, 5, c, 1.0, 0, 110)
    def out(s, k, dirt=1.0, seed=3):
        h = gaussian_filter(np.asarray(s.h, np.float32), 1.3, mode='wrap'); m = np.asarray(s.m, np.float32)[..., None] / 255; c = np.asarray(s.c, np.float32) / 255
        if s.mat is not None: g = s.mat / s.mat.reshape(-1, 3).mean(0); c = c * (1 + np.maximum(m, .25) * (g ** s.amount - 1))
        occ = np.clip(1 - 1.7 * np.clip(gaussian_filter(h, 11, mode='wrap') - h, 0, .4), .4, 1)[..., None]; up = np.clip(1 - 2.6 * np.clip(np.roll(h, 10, 0) - h, 0, .26), .45, 1)[..., None]; c = c * occ * gaussian_filter(up, (2, 1, 0))
        ledge = np.clip(h - np.roll(h, -6, 0) - .12, 0, .5); st = np.zeros_like(h); a = ledge * (noise(seed, 160) > .5)        # rain streaks under ledges and sills
        for i in range(1, 9): st = np.maximum(st, np.roll(a, i * 12, 0) * (1 - i / 9))
        st = gaussian_filter(st, (14, 2), mode='wrap'); big = noise(seed + 1, 9) - .5; fine = noise(seed + 2, 60, .3) - .5
        c = c * (1 - dirt * m * np.clip(st * 1.5, 0, .4)[..., None]) * (1 + dirt * m * (big * .16 + fine * .09)[..., None]); im = lambda a, q, n, z=1024: (Image.fromarray(np.clip(a * 255, 0, 255).astype(np.uint8)).resize((z, z), Image.LANCZOS).save(f'{OUT}/f{k}_{n}.webp', quality=q, method=6), print(k, n, os.path.getsize(f'{OUT}/f{k}_{n}.webp') // 1024, 'KB', end=' · '))
        im(c, 80, 'c'); hh = h
        if s.mat is not None: hh = h + (s.mat.mean(2) - s.mat.mean()) * .05 * m[..., 0]
        dx, dy = (np.roll(hh, -2, 1) - np.roll(hh, 2, 1)) * s.relief, (np.roll(hh, -2, 0) - np.roll(hh, 2, 0)) * s.relief; n = np.dstack([-dx, dy, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True); im(n * .5 + .5, 82, 'n', 512)
        im(np.dstack([m[..., 0], np.asarray(s.r, np.float32) / 255, np.asarray(s.e, np.float32) / 255]), 84, 'm', 512); print()
PL = ph('white_plaster_02') if True else None; ROUGH = ph('worn_plaster_wall') if False else ph('concrete_wall_008'); BRICK = ph('brick_wall_006', 'Diffuse', 512); 
Y = lambda f: S - (f + 1) * CW; X = lambda b: b * CW; W_ = (238, 236, 230)
def shop(s, x0, y0, col=None, sign=True):
    col = col or R.choice([(46, 58, 52), (84, 38, 34), (34, 44, 62), (62, 56, 46), (40, 40, 44), (90, 84, 70)]); s.rect(x0 + 10, y0 + 22, CW - 20, CW - 34, col, .62, 0, 120); s.rect(x0 + 10, y0 + 22, CW - 20, 38, tuple(min(255, int(c * 1.35 + 14)) for c in col), .84, 0, 130)
    s.glass(x0 + 22, y0 + 68, CW - 44, CW - 108, .16, 0); s.rect(x0 + CW * .62, y0 + 68, 7, CW - 108, col, .5, 0); d = s.d['e']
    for i in range(7): c = R.choice([(150, 92, 62), (172, 160, 122), (92, 112, 132), (182, 172, 160), (120, 60, 60), (70, 90, 70)]); hh = R.randint(26, 74); s.rect(x0 + 30 + i * 26, y0 + CW - 44 - hh, 21, hh, c, None, 0)
def door(s, x0, y0, wood=(82, 56, 38), arch=True):
    s.rect(x0 + 46, y0 + 40, CW - 92, CW - 40, (212, 206, 196), .72)
    if arch: s.ell((x0 + 46, y0 + 8, x0 + CW - 46, y0 + 112), (212, 206, 196), .72); s.ell((x0 + 62, y0 + 24, x0 + CW - 62, y0 + 110), wood, .3, 0)
    s.rect(x0 + 62, y0 + 60, CW - 124, CW - 60, wood, .3, 0, 140); li = tuple(int(c * 1.25) for c in wood)
    for i in (0, 1): s.rect(x0 + 72 + i * 58, y0 + 122, 48, 44, li, .42, 0, 130); s.rect(x0 + 72 + i * 58, y0 + 176, 48, 60, li, .42, 0, 130)
    s.glass(x0 + 70, y0 + 66, CW - 140, 44, .2, 0); s.rect(x0 + 126, y0 + 60, 4, CW - 60, (40, 28, 20), .24, 0); s.rect(x0 + 133, y0 + 172, 5, 16, (205, 175, 95), .55, 0, 60)

# 0 Gründerzeit, street side
a = Sheet((236, 233, 226), PL, .5); R.seed(1888)
for f in range(N):
    y0 = Y(f)
    if f == 0:
        a.rect(0, y0, S, CW, (226, 222, 213), .56); [a.rect(0, y0 + 24 + k * 44, S, 5, (184, 180, 171), .36) for k in range(6)]; a.rect(0, y0, S, 22, (243, 240, 232), .9); a.rect(0, y0 + 22, S, 5, (190, 186, 177), .5); a.rect(0, S - 24, S, 24, (158, 153, 145), .66)
    else:
        a.rect(0, y0 + CW - 11, S, 11, (244, 241, 234), .84)
        if f in (1, 4, 7): a.rect(0, y0 + CW - 26, S, 26, (244, 241, 234), .94); [a.rect(i, y0 + CW - 36, 9, 10, (228, 224, 215), .8) for i in range(0, S, 18)]
    for b in range(N):
        x0 = X(b)
        if f == 0: (door if b == 2 else shop if b not in (5, 7) else (lambda s, x, y: s.win(x + 74, y + 62, CW - 148, 138, sill=(200, 196, 188))))(a, x0, y0); continue
        w, h = 104, 158; x, y = x0 + (CW - w) / 2, y0 + 52
        if f in (1, 2, 3, 5):
            a.rect(x - 24, y - 16, w + 48, h + 32, (246, 243, 236), .7); a.rect(x - 16, y - 8, w + 32, h + 18, (226, 222, 213), .62); a.rect(x - 34, y - 30, w + 68, 15, (249, 246, 240), .96); a.rect(x - 30, y - 15, w + 60, 5, (204, 199, 190), .7)
            for q in (x - 28, x + w + 14): a.rect(q, y - 14, 14, 22, (240, 236, 228), .88)
            if (f + b) % 2 == 1 and f < 4: a.poly([(x - 36, y - 30), (x + w + 36, y - 30), (x + w / 2, y - 55)], (246, 243, 236), .92); a.poly([(x - 14, y - 33), (x + w + 14, y - 33), (x + w / 2, y - 47)], (214, 209, 200), .72)
            elif f < 4: a.d['c'].pieslice((x - 30, y - 56, x + w + 30, y - 4), 180, 360, fill=(246, 243, 236)); a.d['h'].pieslice((x - 30, y - 56, x + w + 30, y - 4), 180, 360, fill=.9); a.ell((x + w / 2 - 12, y - 52, x + w / 2 + 12, y - 30), (220, 215, 206), .98)
            a.rect(x - 30, y + h + 12, w + 60, 12, (246, 243, 236), .94)
            if f < 3: [a.rect(x + 8 + i * 24, y + h + 26, 14, 16, (222, 217, 208), .72) for i in range(4)]
        else: a.rect(x - 15, y - 13, w + 30, h + 22, (244, 241, 234), .64); a.rect(x - 22, y + h + 8, w + 44, 10, (242, 238, 230), .88)
        a.win(x, y, w, h)
a.out(0)

# 1 between the wars: smooth plaster, brick plinth and bands, wide windows, stairwell strip
a = Sheet((236, 234, 228), PL, .6); R.seed(1928)
for f in range(N):
    y0 = Y(f)
    if f == 0: a.rect(0, S - 74, S, 74, (150, 96, 74), .56, 40, 220)
    [a.rect(0, S - 74 + k * 12, S, 2, (120, 78, 62), .5, 30) for k in range(6)] if f == 0 else None
    if f in (1, 5): a.rect(0, y0 + CW - 14, S, 14, (170, 112, 88), .66, 60)
    for b in range(N):
        x0 = X(b)
        if b == 3:
            if f == 0: a.rect(x0 + 52, y0 + 30, CW - 104, CW - 30, (150, 98, 76), .7, 40); a.rect(x0 + 72, y0 + 54, CW - 144, CW - 54, (60, 78, 70), .26, 0, 130); a.glass(x0 + 84, y0 + 66, 36, 120, .2, 0); a.glass(x0 + 136, y0 + 66, 36, 120, .2, 0); a.rect(x0 + 40, y0 + 24, CW - 80, 12, (214, 210, 200), 1)
            else: a.rect(x0 + 84, y0, 88, CW, (160, 104, 80), .58, 40); a.win(x0 + 98, y0 + 40, 60, 176, cols=1, light=.5, curtain=0)
            continue
        w = 158 if b % 4 != 1 else 92; a.win(x0 + (CW - w) / 2, y0 + 66, w, 128, cols=3 if w > 100 else 1, light=.32, sill=(168, 110, 86), t=7)
        if f and b in (5, 6): a.rect(x0 + (16 if b == 5 else 0), y0 + 168, CW - 16, 80, (228, 225, 218), .96, 255); a.rect(x0 + (16 if b == 5 else 0), y0 + 160, CW - 16, 9, (190, 186, 178), 1, 200)
a.out(1, 1.1, 13)

# 2 fifties / sixties: plain walls, square windows, small balconies with coloured panels
a = Sheet((234, 233, 227), ROUGH, .32); R.seed(1958)
for f in range(N):
    y0 = Y(f)
    if f == 0: a.rect(0, S - 46, S, 46, (150, 148, 142), .56, 60)
    for b in range(N):
        x0 = X(b)
        if f == 0 and b == 4: a.rect(x0 + 60, y0 + 44, 136, CW - 44, (96, 104, 108), .3, 0, 90); a.glass(x0 + 70, y0 + 54, 52, 190, .24, 0); a.glass(x0 + 134, y0 + 54, 52, 190, .24, 0); a.rect(x0 + 30, y0 + 28, 196, 15, (172, 172, 168), 1, 60); continue
        if f and b in (2, 6):
            a.rect(x0 + 8, y0 + 18, CW - 16, CW - 26, (168, 166, 160), .1, 160); a.win(x0 + 26, y0 + 40, 74, 170, cols=1, light=0, H=.06); a.win(x0 + 118, y0 + 40, 108, 116, cols=2, light=0, H=.06)
            c = R.choice([(196, 178, 120), (122, 150, 168), (188, 122, 98), (150, 168, 132), (206, 204, 196)]); a.rect(x0 + 2, y0 + 160, CW - 4, 76, c, .95, 40); [a.rect(x0 + 2 + i * 32, y0 + 160, 2, 76, tuple(int(v * .8) for v in c), .85, 30) for i in range(8)]; a.rail(x0, y0 + 150, CW, 12, (190, 190, 186), 400)
            if R.random() < .5: a.rect(x0 + 24 + R.randint(0, 110), y0 + 142, 66, 15, R.choice([(92, 118, 60), (150, 62, 60), (84, 112, 82)]), .98, 0)
            continue
        w = 148 if b % 2 else 112; a.win(x0 + (CW - w) / 2, y0 + 72, w, 118, cols=2, light=0, sill=(206, 204, 198), t=9)
a.out(2, 1.2, 23)

# 3 slab estates: concrete panels with joints, loggias
a = Sheet((222, 220, 213), ROUGH, .42); R.seed(1974)
for f in range(N):
    y0 = Y(f)
    for b in range(N):
        x0 = X(b); a.rect(x0, y0, 6, CW, (120, 120, 116), .3, 200); a.rect(x0, y0 + CW - 6, CW, 6, (120, 120, 116), .3, 200); a.rect(x0 + 6, y0, 3, CW, (206, 204, 198), .56)
        if f == 0:
            if b % 4 == 1: a.rect(x0 + 50, y0 + 36, 156, CW - 36, (86, 92, 96), .3, 0, 90); a.glass(x0 + 60, y0 + 48, 62, 196, .24, 0); a.glass(x0 + 134, y0 + 48, 62, 196, .24, 0); a.rect(x0 + 24, y0 + 20, 208, 18, (150, 150, 146), 1, 60)
            else: a.win(x0 + 70, y0 + 96, 116, 70, cols=2, light=0, t=7)
            continue
        if b % 4 == 2:
            a.rect(x0 + 12, y0 + 14, CW - 20, CW - 24, (134, 132, 126), .04, 120); a.win(x0 + 28, y0 + 38, 116, 124, cols=2, light=0, H=.03); a.win(x0 + 158, y0 + 38, 64, 190, cols=1, light=0, H=.03)
            c = R.choice([(214, 206, 188), (196, 150, 112), (164, 178, 184), (222, 220, 212)]); a.rect(x0 + 8, y0 + 158, CW - 12, 86, c, .95, 120); [a.rect(x0 + 16 + i * 24, y0 + 162, 3, 78, tuple(int(v * .86) for v in c), .88, 120) for i in range(10)]
            if R.random() < .55: a.rect(x0 + 30 + R.randint(0, 100), y0 + 142, 78, 17, R.choice([(92, 118, 60), (150, 62, 60), (84, 112, 82), (190, 160, 70)]), .98, 0)
        else: a.win(x0 + 46, y0 + 62, 166, 124, cols=3 if b % 2 else 2, light=0, sill=(186, 186, 180), t=9)
a.out(3, 1.5, 33)

# 4 new housing: tall windows, slim frames, glass balconies
a = Sheet((240, 239, 235), PL, .35); R.seed(2008); DK = (62, 64, 66)
for f in range(N):
    y0 = Y(f)
    if f == 0: a.rect(0, y0, S, CW, (170, 166, 158), .48, 160); a.rect(0, y0, S, 8, (120, 118, 114), .4, 100)
    for b in range(N):
        x0 = X(b)
        if f == 0: (a.win(x0 + 14, y0 + 34, CW - 28, 212, DK, 2, 0, t=7, curtain=.1) if b % 4 != 3 else (a.rect(x0 + 60, y0 + 40, 136, CW - 40, (58, 60, 62), .28, 0, 110), a.glass(x0 + 74, y0 + 54, 46, 190, .24, 0))); continue
        if b % 4 in (1, 2):
            a.win(x0 + 18, y0 + 26, CW - 36, 206, DK, 2, 0, t=7, H=.06)
            a.rect(x0 + (10 if b % 4 == 1 else 0), y0 + 236, CW - 10, 20, (222, 221, 217), 1.0, 160); g = np.asarray(a.c.crop((x0, y0 + 140, x0 + CW, y0 + 236)), np.float32); a.c.paste(Image.fromarray(np.clip(g * .72 + np.array([118, 134, 138]) * .34, 0, 255).astype(np.uint8)), (x0, y0 + 140)); a.dr(); a.rect(x0, y0 + 138, CW, 5, (150, 154, 156), 1, 0, 70)
        else: w = 92 if b % 4 == 0 else 140; a.win(x0 + (CW - w) / 2, y0 + 34, w, 196, DK, 1 if w < 100 else 2, 0, t=7); a.rail(x0 + (CW - w) / 2, y0 + 150, w, 82, (92, 94, 96), 13, .7)
a.out(4, .7, 43)

# 5 offices: grid of pillars and glass
a = Sheet((206, 206, 202), ROUGH, .25); R.seed(1996)
for f in range(N):
    y0 = Y(f)
    for b in range(N):
        x0 = X(b)
        if f == 0: a.rect(x0, y0, CW, CW, (66, 70, 74), .4, 0, 100); a.glass(x0 + 14, y0 + 30, CW - 28, CW - 40, .16, .08); a.rect(x0, y0, CW, 26, (150, 152, 152), .8, 120, 110); a.rect(x0 + CW / 2 - 3, y0 + 30, 6, CW - 40, (50, 54, 58), .3, 0, 90)
        else:
            a.glass(x0 + 22, y0 + 18, CW - 44, 178, .08, .45); [a.rect(x0 + 22 + (CW - 44) * i / 3 - 4, y0 + 18, 8, 178, (74, 80, 84), .2, 0, 80) for i in range(0, 4)]; a.rect(x0 + 22, y0 + 74, CW - 44, 6, (74, 80, 84), .2, 0, 80)
            a.rect(x0 + 22, y0 + 196, CW - 44, 54, (92, 100, 106), .26, 30, 70)
        a.rect(x0 - 0, y0, 22, CW, (212, 211, 206), .78); a.rect(x0 + CW - 6, y0, 6, CW, (196, 195, 190), .7)
a.out(5, .8, 53)

# 6 halls and workshops: brick with steel windows
a = Sheet((190, 178, 166), BRICK, .75, 12); R.seed(1905)
for f in range(N):
    y0 = Y(f); a.rect(0, y0 + CW - 16, S, 16, (178, 160, 146), .72)
    for b in range(N):
        x0 = X(b); a.rect(x0, y0, 34, CW, (184, 168, 154), .72)
        if f == 0 and b % 4 == 2: a.rect(x0 + 44, y0 + 40, CW - 58, CW - 40, (104, 112, 108), .3, 0, 130); [a.rect(x0 + 44, y0 + 44 + i * 18, CW - 58, 3, (80, 88, 84), .24, 0, 120) for i in range(12)]; continue
        a.rect(x0 + 48, y0 + 38, CW - 66, 172, (120, 104, 94), .3, 90); a.glass(x0 + 54, y0 + 44, CW - 78, 160, .1, .05); 
        for i in range(6): a.rect(x0 + 54 + (CW - 78) * i / 5 - 2, y0 + 44, 5, 160, (54, 62, 60), .22, 0, 110)
        for i in range(5): a.rect(x0 + 54, y0 + 44 + 160 * i / 4 - 2, CW - 78, 5, (54, 62, 60), .22, 0, 110)
        a.rect(x0 + 44, y0 + 210, CW - 58, 12, (196, 188, 176), .8, 60)
a.out(6, 1.3, 63)

# 7 houses with a garden: few windows, shutters
a = Sheet((240, 237, 230), PL, .7); R.seed(1936)
for f in range(N):
    y0 = Y(f)
    if f == 0: a.rect(0, S - 40, S, 40, (150, 144, 136), .6, 60)
    for b in range(N):
        x0 = X(b)
        if f == 0 and b == 1: a.rect(x0 + 74, y0 + 46, 108, CW - 46, (238, 235, 228), .64); a.rect(x0 + 84, y0 + 56, 88, CW - 56, (74, 92, 76), .3, 0, 140); a.glass(x0 + 100, y0 + 70, 56, 66, .24, .3); a.rect(x0 + 56, y0 + 30, 144, 14, (150, 92, 70), 1, 0); continue
        if b % 2 == 0 or b == 5:
            a.win(x0 + 70, y0 + 74, 116, 118, cols=2, light=.3, sill=(188, 180, 168))
            if b % 4 == 0: c = (92, 108, 92); [(a.rect(q, y0 + 70, 34, 126, c, .74, 0, 150), [a.rect(q + 4, y0 + 78 + i * 12, 26, 4, (72, 86, 72), .64, 0) for i in range(10)]) for q in (x0 + 24, x0 + 198)]
a.out(7, .9, 73)

# 8 old schools and offices of the city: red brick with arches
a = Sheet((168, 116, 98), BRICK, .55, 12); R.seed(1899)
for f in range(N):
    y0 = Y(f); a.rect(0, y0 + CW - 18, S, 18, (150, 98, 82), .8, 200); a.rect(0, y0 + CW - 24, S, 5, (214, 200, 176), .7, 60)
    if f == 0: a.rect(0, S - 50, S, 50, (168, 160, 148), .64, 60)
    for b in range(N):
        x0 = X(b)
        if f == 0 and b == 3: door(a, x0, y0, (70, 46, 34)); continue
        w, h = 122, 160; x, y = x0 + (CW - w) / 2, y0 + 50; a.ell((x - 18, y - 30, x + w + 18, y + 60), (180, 126, 106), .74); a.rect(x - 18, y + 14, w + 36, h - 8, (180, 126, 106), .74); a.ell((x - 2, y - 16, x + w + 2, y + 48), (90, 70, 62), .26, 0); a.win(x, y + 8, w, h - 8, cols=3, light=.34, reveal=3, sill=(210, 198, 176), curtain=.2)
a.out(8, 1.2, 83)

# 9 garages and sheds
a = Sheet((206, 203, 196), ROUGH, .5); R.seed(9)
for f in range(N):
    y0 = Y(f)
    for b in range(N):
        x0 = X(b); c = R.choice([(150, 154, 150), (120, 132, 124), (170, 164, 150), (132, 118, 104), (186, 188, 186)]); a.rect(x0 + 20, y0 + 50, CW - 40, CW - 50, c, .34, 0, 140); [a.rect(x0 + 20 + i * 18, y0 + 50, 3, CW - 50, tuple(int(v * .78) for v in c), .28, 0, 130) for i in range(12)]; a.rect(x0 + 118, y0 + 168, 20, 6, (60, 60, 60), .5, 0, 80); a.rect(x0, y0, CW, 14, (120, 118, 112), .8, 100)
a.out(9, 1.6, 93)

# 10 churches: brick, tall pointed windows
a = Sheet((158, 112, 96), BRICK, .5, 12); R.seed(10)
for b in range(N):
    x0 = X(b); a.rect(x0, 0, 44, S, (150, 104, 88), .86)
    if b % 2: continue
    for q in (0, 4):
        yt = S - (q + 4) * CW + 60; a.ell((x0 + 92, yt - 50, x0 + 216, yt + 150), (216, 200, 172), .7, 60); a.rect(x0 + 92, yt + 50, 124, 730, (216, 200, 172), .7, 60); a.ell((x0 + 108, yt - 30, x0 + 200, yt + 130), (40, 46, 60), .16, 0); a.glass(x0 + 108, yt + 50, 92, 714, .14, 0, 150)
        for i in range(18): a.rect(x0 + 108, yt + 40 + i * 40, 92, 3, (60, 54, 48), .24, 0)
        for i in range(1, 3): a.rect(x0 + 108 + i * 30, yt - 10, 5, 774, (190, 176, 150), .4, 0)
a.rect(0, S - 40, S, 40, (160, 152, 140), .7, 60); a.out(10, 1.2, 103)

# 11 grand public buildings: ashlar stone
a = Sheet((226, 216, 196), ROUGH, .38, 11); R.seed(11)
for f in range(N):
    y0 = Y(f)
    for r in range(6): a.rect(0, y0 + r * 43, S, 3, (176, 166, 146), .4); [a.rect(i * 128 + (64 if r % 2 else 0), y0 + r * 43, 3, 43, (180, 170, 150), .42) for i in range(17)]
    a.rect(0, y0 + CW - 20, S, 20, (234, 225, 206), .96)
    for b in range(N):
        x0 = X(b); w, h = 112, 166; x, y = x0 + 72, y0 + 46
        if f == 0 and b == 4: door(a, x0, y0, (64, 44, 34)); continue
        a.rect(x - 22, y - 16, w + 44, h + 30, (236, 227, 208), .76); a.rect(x - 32, y - 30, w + 64, 15, (240, 232, 214), 1)
        if f in (1, 2): a.poly([(x - 34, y - 30), (x + w + 34, y - 30), (x + w / 2, y - 46)], (238, 230, 212), .95)
        a.win(x, y, w, h, (96, 78, 58) if f == 0 else W_, 2, .3, curtain=.3, sill=(238, 230, 212))
a.out(11, 1.3, 113)

# 12 yard side of the old houses: bare plaster
a = Sheet((226, 223, 214), ROUGH, .7); R.seed(12)
for f in range(N):
    y0 = Y(f)
    if f == 0: a.rect(0, S - 60, S, 60, (150, 146, 138), .54, 120)
    for b in range(N):
        x0 = X(b)
        if f == 0 and b == 6: a.rect(x0 + 66, y0 + 52, 120, CW - 52, (92, 74, 58), .28, 0, 150); a.glass(x0 + 80, y0 + 66, 92, 44, .2, 0); continue
        if b == 3: a.win(x0 + 104, y0 + 84, 52, 92, cols=1, light=0, t=7); continue
        a.win(x0 + 80, y0 + 60, 96, 148, sill=(196, 192, 184), t=8)
a.rect(X(5) - 7, 0, 13, S, (150, 152, 150), 1, 40, 120); a.out(12, 2.0, 123)

# 13 blind wall (Brandmauer): old plaster coming off the brick
a = Sheet((214, 208, 196), ROUGH, .9, 10); n = noise(131, 11) * .65 + noise(132, 40) * .35; k = (n > np.quantile(n, .92)); kb = Image.fromarray((gaussian_filter(k.astype(np.float32), 2) * 255).astype(np.uint8)); br = Image.fromarray(np.clip((BRICK * .35 + BRICK.mean(2, keepdims=True) * .65) / BRICK.mean() * np.array([134, 100, 86]), 0, 255).astype(np.uint8)); a.c.paste(br, (0, 0), kb); hh = np.asarray(a.h).copy(); hh[k] = .34 + (BRICK.mean(2)[k] - BRICK.mean()) * .2; a.h = Image.fromarray(hh); mm = np.asarray(a.m).copy(); mm[k] = 90; a.m = Image.fromarray(mm); a.dr(); a.out(13, 2.4, 133)

# 14 roof tiles (rows run along the eaves) · 15 bitumen and gravel. Grey, the colour comes from the aerial photo.
u, v = np.meshgrid(np.arange(S), np.arange(S)); tw, th = 64, 85.3333; row = np.floor(v / th); uu = (u + (row % 2) * tw / 2) % tw / tw; vv = (v / th) % 1; a = Sheet((205, 205, 205), ROUGH, .35, 7); r_ = np.random.RandomState(4).rand(64, 64); ton = r_[(row.astype(int)) % 24, (((u + (row % 2) * tw / 2) // tw).astype(int)) % 32]
h = .35 + .35 * np.sin(np.pi * uu) ** .6 + .25 * vv; a.h = Image.fromarray(h.astype(np.float32)); a.c = Image.fromarray(np.dstack([np.clip(205 * (.8 + .32 * ton), 0, 255)] * 3).astype(np.uint8)); a.dr(); a.out(14, .8, 143)
a = Sheet((200, 200, 200), ph('gravel_stones'), .3, 5); [a.rect(0, i * 170, S, 4, (170, 170, 170), .62) for i in range(12)]; a.out(15, 1.6, 153)
# 16 plain plaster: balconies, cornices, walls without windows
a = Sheet((226, 224, 218), PL, .9, 6); a.out(16, .8, 163)
