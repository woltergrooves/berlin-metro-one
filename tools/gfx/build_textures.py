#!/usr/bin/env python3
"""Berlin Life — street and façade textures (22 Dec 2026).
Photo textures from Poly Haven (CC0) at 512 px, plus drawn façades (Altbau, post-war), a leaf cluster and clouds.
Usage: python3 build_textures.py <cacheDir> <outDir>     needs: pip install numpy pillow scipy
Façade files: <kind>_c colour · _n normal · _m R = paint mask (where the building colour applies), G = roughness · _e night windows."""
import sys, os, io, json, urllib.request, random, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter
CACHE, OUT = sys.argv[1], sys.argv[2]; os.makedirs(CACHE, exist_ok=True); os.makedirs(OUT, exist_ok=True)

def get(url):
    f = f"{CACHE}/{url.split('/')[-1]}"
    if not os.path.exists(f): open(f, 'wb').write(urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'berlin-life'}), timeout=60).read())
    return f
def ph(asset, kind):
    j = json.load(open(get_api(asset))); e = j[kind]['1k']['jpg']; return Image.open(get(e['url'])).convert('RGB')
def get_api(a):
    f = f'{CACHE}/{a}.json'
    if not os.path.exists(f): open(f, 'wb').write(urllib.request.urlopen(urllib.request.Request(f'https://api.polyhaven.com/files/{a}', headers={'User-Agent': 'berlin-life'}), timeout=60).read())
    return f
def save(im, name, q=80): im.save(f'{OUT}/{name}.webp', quality=q, method=6); print(name, im.size, os.path.getsize(f'{OUT}/{name}.webp') // 1024, 'KB')
def neutral(im, mean, sat=1.0):
    """Bring a photo to a given mean colour so the game keeps its own palette."""
    a = np.asarray(im, np.float32) / 255; l = a.mean(2, keepdims=True); a = l + (a - l) * sat; a *= np.array(mean) / a.reshape(-1, 3).mean(0); return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))

for name, asset, mean, sat, s in [('asphalt', 'asphalt_02', (.36, .36, .37), .6, 512), ('slabs', 'large_square_pattern_01', (.60, .585, .555), .5, 512), ('mosaic', 'floor_pattern_02', (.47, .465, .455), .5, 512),
                                  ('grass', 'leafy_grass', (.30, .37, .18), .95, 512), ('plaster', 'white_plaster_02', (.8, .8, .79), .4, 512)]:
    save(neutral(ph(asset, 'Diffuse'), mean, sat).resize((s, s), Image.LANCZOS), name + '_c', 78)
    if name != 'plaster': save(ph(asset, 'nor_gl').resize((s, s), Image.LANCZOS), name + '_n', 78)

# Building surfaces (Surface.js): stored around mid grey, multiplied with the colour of the object.
for name, asset, sat, s in [('ballast', 'gravel_stones', .35, 512), ('concrete', 'concrete_wall_008', .3, 512), ('paint', 'green_metal_rust', .25, 512), ('granite', 'granite_tile_04', .3, 512), ('brick', 'brick_wall_006', .5, 512), ('planks', 'wood_planks', .5, 512), ('metal', 'metal_plate_02', .2, 512), ('bark', 'bark_brown_02', .5, 256)]:
    save(neutral(ph(asset, 'Diffuse'), (.5, .5, .5), sat).resize((s, s), Image.LANCZOS), name + '_c', 74); save(ph(asset, 'nor_gl').resize((s, s), Image.LANCZOS), name + '_n', 74)
if len(sys.argv) > 3 and sys.argv[3] == 'surfaces': sys.exit()

# ── Façades ──────────────────────────────────────────────────────────────────────────────────────────────
S = 2048; N = 8; CW = S // N; R = random.Random(1888)
class Sheet:
    def __init__(s): s.c = Image.new('RGB', (S, S), (255, 255, 255)); s.h = Image.new('F', (S, S), 0.5); s.m = Image.new('L', (S, S), 255); s.r = Image.new('L', (S, S), 225); s.e = Image.new('RGB', (S, S), (0, 0, 0)); s.d = {k: ImageDraw.Draw(getattr(s, k)) for k in 'chmre'}
    def rect(s, x, y, w, h, c=None, H=None, paint=None, rough=None):
        b = (int(x), int(y), int(x + w) - 1, int(y + h) - 1)
        if b[2] < b[0] or b[3] < b[1]: return
        if c is not None: s.d['c'].rectangle(b, fill=c)
        if H is not None: s.d['h'].rectangle(b, fill=H)
        if paint is not None: s.d['m'].rectangle(b, fill=paint)
        if rough is not None: s.d['r'].rectangle(b, fill=rough)
    def poly(s, p, c, H, paint=255):
        p = [(int(a), int(b)) for a, b in p]; s.d['c'].polygon(p, fill=c); s.d['h'].polygon(p, fill=H); s.d['m'].polygon(p, fill=paint)
    def glass(s, x, y, w, h, lit=None, curtain=True, H=0.12):
        x, y, w, h = map(int, (x, y, w, h)); g = np.linspace(0, 1, h)[:, None, None]; sky, room = np.array([96, 112, 126]), np.array([28, 32, 38])
        a = np.repeat(sky * (1 - g) ** 1.6 + room * (1 - (1 - g) ** 1.6), w, 1) * R.uniform(.75, 1.15); s.c.paste(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)), (x, y))
        k = R.random()
        if curtain and k < .62:                                              # curtains or a blind behind the glass
            col = R.choice([(196, 190, 178), (170, 160, 150), (186, 176, 150), (150, 156, 160)]); lay = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
            if k < .36:
                q = int(w * R.uniform(.16, .32))
                for i in range(0, q, 7): d.rectangle((i, 0, i + 4, h), fill=col + (150,)); d.rectangle((w - i - 5, 0, w - i - 1, h), fill=col + (150,))
            else: d.rectangle((0, 0, w, int(h * R.uniform(.2, .6))), fill=col + (165,))
            s.c.paste(lay, (x, y), lay)
        s.rect(x, y, w, h, None, H, 0, 22)
        if lit: 
            g2 = np.linspace(1, .55, h)[:, None, None]; a = np.repeat(np.array(lit) * g2, w, 1); a[:, :int(w * .16)] *= .62; a[:, w - int(w * .16):] *= .62; s.e.paste(Image.fromarray(a.astype(np.uint8)), (x, y))
    def out(s, name, relief, plaster):
        h = gaussian_filter(np.asarray(s.h, np.float32), 1.6, mode='wrap'); pl = np.asarray(plaster.convert('L').resize((S // 2, S // 2)), np.float32) / 255; pl = np.tile(pl, (2, 2)); pl = pl / pl.mean()
        m = np.asarray(s.m, np.float32)[..., None] / 255
        occ = np.clip(1 - 1.5 * np.clip(gaussian_filter(h, 14, mode='wrap') - h, 0, .4), .45, 1)[..., None]                       # soft shade in reveals
        up = np.clip(1 - 2.4 * np.clip(np.roll(h, 9, 0) - h, 0, .25), .5, 1)[..., None]                                            # shadow under ledges
        c = np.asarray(s.c, np.float32) * (1 + m * (pl[..., None] ** .45 - 1)) * occ * up
        save(Image.fromarray(np.clip(c, 0, 255).astype(np.uint8)).resize((1024, 1024), Image.LANCZOS), name + '_c', 80)
        dx = (np.roll(h, -2, 1) - np.roll(h, 2, 1)) * relief; dy = (np.roll(h, -2, 0) - np.roll(h, 2, 0)) * relief; n = np.dstack([-dx, dy, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
        save(Image.fromarray(((n * .5 + .5) * 255).astype(np.uint8)).resize((1024, 1024), Image.LANCZOS), name + '_n', 82)
        save(Image.merge('RGB', (s.m, s.r, Image.new('L', (S, S), 0))).resize((512, 512), Image.LANCZOS), name + '_m', 82)
        save(s.e.filter(ImageFilter.GaussianBlur(3)).resize((512, 512), Image.LANCZOS), name + '_e', 80)
WARM = [(255, 211, 138), (255, 226, 176), (255, 201, 119), (232, 236, 255), (255, 233, 196)]
lit = lambda p: R.choice(WARM) if R.random() < p else None
FRAME = (236, 232, 224)

def window(s, x, y, w, h, bars=True, p=.36):
    """Casement window with a top light, in a reveal."""
    s.rect(x - 7, y - 7, w + 14, h + 14, (214, 210, 202), .3, 40, 200); s.glass(x, y, w, h, lit(p)); t = 9
    for a in [(x, y, w, t), (x, y + h - t, w, t), (x, y, t, h), (x + w - t, y, t, h), (x + w / 2 - 6, y, 12, h)] + ([(x, y + h * .3, w, 10)] if bars else []): s.rect(*a, FRAME, .24, 0, 130)

pla = Image.open(f'{OUT}/plaster_c.webp')
a = Sheet()
for f in range(N):
    y0 = S - (f + 1) * CW
    if f == 0:                                                               # ground floor: rusticated, shops and doors
        a.rect(0, y0, S, CW, (226, 222, 214), .55)
        for k in range(5): a.rect(0, y0 + 26 + k * 46, S, 5, (178, 174, 166), .36)
        a.rect(0, y0, S, 20, (240, 236, 228), .86); a.rect(0, S - 26, S, 26, (150, 146, 140), .62)
    else:
        a.rect(0, y0 + CW - 12, S, 12, (242, 239, 232), .8)                  # string course
        if f in (1, 4): a.rect(0, y0 + CW - 24, S, 24, (242, 239, 232), .92)
    for b in range(N):
        x0 = b * CW
        if f == 0:
            k = b % 8
            if k in (0, 1, 3, 4, 6):                                         # shop window with fascia
                col = R.choice([(52, 64, 58), (92, 40, 36), (38, 48, 66), (70, 62, 50), (44, 44, 48)])
                a.rect(x0 + 16, y0 + 34, CW - 32, CW - 60, col, .66, 0, 120); a.rect(x0 + 16, y0 + 30, CW - 32, 40, tuple(min(255, int(c * 1.5 + 20)) for c in col), .84, 0, 130)
                a.glass(x0 + 28, y0 + 80, CW - 56, CW - 136, lit(.8), False, .2); a.rect(x0 + CW / 2 - 4, y0 + 80, 8, CW - 136, col, .5, 0)
                for i in range(6): a.rect(x0 + 40 + i * 28, y0 + CW - 100 + R.randint(-14, 12), 20, 44, R.choice([(150, 90, 60), (170, 160, 120), (90, 110, 130), (180, 170, 160)]), None, 0)
            elif k == 2:                                                     # house door with arch
                a.d['c'].ellipse((x0 + 54, y0 + 26, x0 + CW - 54, y0 + 170), fill=(210, 205, 196)); a.d['h'].ellipse((x0 + 54, y0 + 26, x0 + CW - 54, y0 + 170), fill=.78)
                a.rect(x0 + 70, y0 + 56, CW - 140, CW - 56, (74, 52, 36), .3, 0, 140)
                for i in (0, 1): a.rect(x0 + 80 + i * 52, y0 + 118, 40, 110, (92, 66, 46), .42, 0, 130)
                a.glass(x0 + 80, y0 + 66, 92, 40, lit(.6), False, .26); a.rect(x0 + 126, y0 + 170, 6, 14, (200, 170, 90), .5, 0, 60)
            else: window(a, x0 + 76, y0 + 64, CW - 152, 130, p=.5)
            continue
        w, h = 108, 150; x, y = x0 + (CW - w) / 2, y0 + 56; low, rich = f in (1, 2), f in (1, 2, 3)
        if rich:                                                             # moulded surround with a pediment (piano nobile) or a cornice
            a.rect(x - 24, y - 18, w + 48, h + 34, (244, 241, 234), .72); a.rect(x - 34, y - 30, w + 68, 14, (247, 244, 238), .92)
            if f == 1 or (f == 2 and b % 2): a.poly([(x - 34, y - 30), (x + w + 34, y - 30), (x + w / 2, y - 54)], (240, 236, 228), .86); a.poly([(x - 14, y - 33), (x + w + 14, y - 33), (x + w / 2, y - 46)], (206, 201, 192), .7)
            a.rect(x - 30, y + h + 12, w + 60, 12, (240, 236, 228), .92)
        else: a.rect(x - 16, y - 14, w + 32, h + 24, (240, 237, 230), .64); a.rect(x - 22, y + h + 8, w + 44, 10, (238, 234, 226), .86)
        window(a, x, y, w, h)
        if f in (2, 3, 4) and b in (2, 5):                                   # iron balcony in front of a French window
            a.glass(x + 9, y + h - 4, w - 18, 30, None, False, .15); a.rect(x - 52, y + h + 22, w + 104, 14, (196, 191, 182), 1.0, 90)
            for i in range(0, w + 100, 11): a.rect(x - 50 + i, y + h - 38, 3, 60, (34, 36, 38), .95, 0, 110)
            a.rect(x - 52, y + h - 42, w + 104, 6, (34, 36, 38), 1.0, 0, 110)
a.out('altbau', 9, pla)

b_ = Sheet(); R.seed(1970)
for f in range(N):
    y0 = S - (f + 1) * CW; b_.rect(0, y0, S, CW, (232, 231, 226), .5)
    b_.rect(0, y0 + CW - 6, S, 6, (170, 170, 166), .3)
    for b in range(N):
        x0 = b * CW; b_.rect(x0, y0, 5, CW, (176, 176, 172), .32)            # panel joints
        if f == 0:
            if b % 4 == 1: b_.rect(x0 + 60, y0 + 40, 136, CW - 40, (70, 76, 80), .3, 0, 90); b_.glass(x0 + 70, y0 + 50, 54, CW - 60, lit(.8), False); b_.glass(x0 + 132, y0 + 50, 54, CW - 60, lit(.8), False); b_.rect(x0 + 36, y0 + 24, 184, 14, (120, 122, 122), 1, 0)
            else: b_.rect(x0 + 14, y0 + 50, CW - 28, CW - 74, (62, 66, 70), .36, 0, 90); b_.glass(x0 + 22, y0 + 60, CW - 44, CW - 94, lit(.6), b % 2 == 0)
            continue
        if b % 4 == 2:                                                       # loggia with a coloured parapet
            b_.rect(x0 + 10, y0 + 20, CW - 20, CW - 34, (120, 120, 118), .02, 60); b_.glass(x0 + 40, y0 + 44, 100, 130, lit(.4)); b_.glass(x0 + 150, y0 + 44, 60, 170, lit(.4)); b_.rect(x0 + 146, y0 + 44, 5, 170, FRAME, .1, 0)
            b_.rect(x0 + 6, y0 + 150, CW - 12, 92, (214, 206, 190), .9, 200)
            for i in range(9): b_.rect(x0 + 18 + i * 25, y0 + 158, 2, 78, (180, 172, 158), .84, 200)
            if R.random() < .6: b_.rect(x0 + 30 + R.randint(0, 90), y0 + 138, 70, 14, R.choice([(96, 120, 60), (140, 60, 60), (80, 110, 80)]), .95, 0)
        else:
            w = 180; x, y = x0 + 38, y0 + 56; b_.rect(x - 8, y - 8, w + 16, 146, (150, 152, 152), .36, 60); b_.glass(x, y, w, 130, lit(.36))
            for q in (0, w * .36, w - 8): b_.rect(x + q, y, 9, 130, (224, 224, 220), .26, 0, 120)
            b_.rect(x, y, w, 8, (224, 224, 220), .26, 0); b_.rect(x, y + 122, w, 8, (224, 224, 220), .26, 0); b_.rect(x - 14, y + 138, w + 28, 9, (206, 206, 200), .8, 120)
b_.out('modern', 8, pla)

# ── Leaves: a round cluster with alpha ──────────────────────────────────────────────────────────────────
L = 512; im = Image.new('RGBA', (L, L), (0, 0, 0, 0)); R.seed(7)
for i in range(620):
    a0 = R.uniform(0, 6.283); r = (R.random() ** .62) * 232; x, y = 256 + math.cos(a0) * r, 256 + math.sin(a0) * r; l, w, t = R.uniform(15, 27), R.uniform(8, 14), R.uniform(0, 6.283)
    v = .55 + .45 * i / 620; g = (int(R.uniform(92, 128) * v), int(R.uniform(122, 156) * v), int(R.uniform(52, 78) * v))
    leaf = [(x + math.cos(t) * l, y + math.sin(t) * l), (x + math.cos(t + 1.57) * w, y + math.sin(t + 1.57) * w), (x - math.cos(t) * l, y - math.sin(t) * l), (x - math.cos(t + 1.57) * w, y - math.sin(t + 1.57) * w)]
    ImageDraw.Draw(im).polygon(leaf, fill=g + (255,))
A_ = np.asarray(im, np.float32); al = A_[..., 3:] / 255; bl = np.dstack([gaussian_filter(A_[..., i] * al[..., 0], 14) for i in range(3)]) / np.maximum(gaussian_filter(al[..., 0], 14), .02)[..., None]
A_ = np.dstack([np.where(al > .5, A_[..., :3], bl), A_[..., 3]]); save(Image.fromarray(np.clip(A_, 0, 255).astype(np.uint8), 'RGBA').resize((256, 256), Image.LANCZOS), 'leaves', 82)

# ── Clouds: seamless in u, R = thin high cloud, G = cumulus ─────────────────────────────────────────────
def fbm(seed, w=1024, h=512, beta=2.6, ax=1.0):
    rs = np.random.RandomState(seed); fx = np.fft.fftfreq(w)[None] * w * ax; fy = np.fft.fftfreq(h)[:, None] * h * 2; k = np.sqrt(fx ** 2 + fy ** 2); k[0, 0] = 1
    z = np.real(np.fft.ifft2(np.fft.fft2(rs.randn(h, w)) * k ** (-beta / 2) * (k > 2))); return (z - z.mean()) / z.std()
hi, cu = fbm(3, beta=3.0, ax=.45), fbm(11, beta=3.1); sm = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1) ** 1.0
shade = np.clip(.5 + .35 * (cu - np.roll(cu, 14, 0)), 0, 1)
save(Image.fromarray(np.dstack([sm(hi, -.2, 2.2) * 255, sm(cu, .1, 1.5) * 255, shade * 255]).astype(np.uint8)).resize((512, 256), Image.LANCZOS), 'clouds', 84)
