#!/usr/bin/env python3
"""Berlin Life — bare trees, drawn branch by branch (no pictures): python3 build_winter.py <public/assets/city/tex>.
trees_bare.webp: the same 4 x 3 cells as trees.webp; conifers (cell 6) stay as they are. twigs.webp: one spray of twigs for the crowns close by."""
import sys, math, random, cv2, numpy as np, cairocffi as cairo
O = sys.argv[1]; C = 512; PAD = 200   # twigs grow past the outline of the summer tree: draw with room around it, then fit the whole tree into its cell (else the crown is cut off straight, a brown block in the distance)
def surf(w, h): s = cairo.ImageSurface(cairo.FORMAT_ARGB32, w, h); c = cairo.Context(s); c.set_line_cap(cairo.LINE_CAP_ROUND); return s, c
def arr(s): return np.frombuffer(s.get_data(), 'u1').reshape(s.get_height(), s.get_width(), 4).copy()
def limb(c, x, y, a, L, w, d, R, spread, up, col, inside):
    n = 4; 
    for i in range(n):
        a += R.gauss(0, .09) + (-math.pi / 2 - a) * up * .12; x2 = x + math.cos(a) * L / n; y2 = y + math.sin(a) * L / n
        k = R.uniform(.75, 1.2); c.set_source_rgba(col[0] * k, col[1] * k, col[2] * k, 1); c.set_line_width(max(.7, w * (1 - .3 * i / n))); c.move_to(x, y); c.line_to(x2, y2); c.stroke(); x, y = x2, y2
        if d > 0 and i > 0 and inside(x, y): limb(c, x, y, a + R.choice((-1, 1)) * R.uniform(.35, .95) * spread, L * R.uniform(.5, .74), w * .5, d - 1, R, spread, up, col, inside)
    if d > 0 and inside(x, y):
        for s in (-1, 1): limb(c, x, y, a + s * R.uniform(.18, .5) * spread, L * R.uniform(.62, .8), w * .62, d - 1, R, spread, up, col, inside)
SP = [(1.0, .5, .30, (.23, .20, .17)), (1.05, .35, .3, (.25, .22, .18)), (1.15, .2, .26, (.22, .19, .15)), (1.1, .3, .3, (.42, .39, .32)), (1.0, .4, .28, (.24, .2, .17)), (.8, .1, .22, (.62, .6, .57)), None, (.45, .9, .14, (.27, .24, .2)), (1.1, .5, .3, (.26, .18, .15)), (1.0, .5, .3, (.24, .2, .17)), (1.0, .4, .3, (.24, .2, .17)), (1.0, .4, .3, (.24, .2, .17))]
old = cv2.imread(f'{O}/trees.webp', cv2.IMREAD_UNCHANGED); H, W = old.shape[:2]; cw, ch = W // 4, H // 3; out = np.zeros_like(old)
for i, p in enumerate(SP):
    X, Y = i % 4 * cw, i // 4 * ch; cell = old[Y:Y + ch, X:X + cw]
    if p is None: out[Y:Y + ch, X:X + cw] = cell; continue
    a = cell[:, :, 3] > 100
    if not a.any(): continue
    big = cv2.dilate(cv2.resize(a.astype('u1'), (C, C)), np.ones((9, 9))); ys, xs = np.nonzero(big); top, bot, lef, rig = ys.min(), ys.max(), xs.min(), xs.max(); s, c = surf(C + 2 * PAD, C + PAD); c.translate(PAD, PAD); R = random.Random(i + 3); ins = lambda x, y: 0 <= int(x) < C and 0 <= int(y) < C and big[int(y), int(x)] > 0
    h = bot - top; c.set_source_rgba(*p[3], 1); c.move_to(C / 2 - h * .017, bot); c.line_to(C / 2 - h * .009, bot - h * p[2] - 6); c.line_to(C / 2 + h * .009, bot - h * p[2] - 6); c.line_to(C / 2 + h * .017, bot); c.fill(); y0 = bot - h * p[2]
    for k in range(7): limb(c, C / 2, y0 + h * .02 * k, -math.pi / 2 + (k - 3) * .30 * p[0] + R.gauss(0, .08), h * R.uniform(.2, .27), h * .013, 4, R, p[0], p[1], p[3], ins)
    limb(c, C / 2, y0, -math.pi / 2, h * .34, h * .017, 4, R, p[0], p[1], p[3], ins)
    A = arr(s); ys, xs = np.nonzero(A[:, :, 3] > 8); mid = PAD + C / 2; k = min(1, (C - 8) / (PAD + C - ys.min()), (C / 2 - 8) / max(mid - xs.min(), xs.max() - mid)); M = np.array([[k, 0, C / 2 - mid * k], [0, k, C - (PAD + C) * k]]); A = cv2.warpAffine(cv2.GaussianBlur(A, (0, 0), .4 / k) if k < .8 else A, M, (C, C), flags=cv2.INTER_AREA)   # the foot stays in the middle at the bottom
    q = cv2.resize(A, (cw, ch), interpolation=cv2.INTER_AREA).astype('f4'); al = q[:, :, 3:] / 255; rgb = np.where(al > .02, q[:, :, :3] / np.maximum(al, .02), np.array(p[3][::-1]) * 255); out[Y:Y + ch, X:X + cw] = np.dstack([np.clip(rgb, 0, 255), np.clip(al[:, :, 0] * 1.35, 0, 1) * 255]).astype('u1')
for i, p in enumerate(SP):
    cell = out[i // 4 * ch:(i // 4 + 1) * ch, i % 4 * cw:(i % 4 + 1) * cw, 3]; assert p is None or max(cell[0].max(), cell[:, 0].max(), cell[:, -1].max()) < 100, f'tree {i} is cut off'
cv2.imwrite(f'{O}/trees_bare.webp', out, [cv2.IMWRITE_WEBP_QUALITY, 82])
s, c = surf(C, C); R = random.Random(5); limb(c, C * .5, C - 4, -math.pi / 2, C * .5, 9, 5, R, .85, .12, (.24, .205, .175), lambda x, y: math.hypot(x - C / 2, y - C / 2) < C * .47); q = cv2.resize(arr(s), (256, 256), interpolation=cv2.INTER_AREA).astype('f4'); al = q[:, :, 3:] / 255; rgb = np.where(al > .02, q[:, :, :3] / np.maximum(al, .02), np.array([.175, .205, .24]) * 255)
cv2.imwrite(f'{O}/twigs.webp', np.dstack([np.clip(rgb, 0, 255), np.clip(al[:, :, 0] * 1.4, 0, 1) * 255]).astype('u1'), [cv2.IMWRITE_WEBP_QUALITY, 82])
def show(a): a = a.astype('f4'); return (a[:, :, :3] * (a[:, :, 3:] / 255) + 215 * (1 - a[:, :, 3:] / 255)).astype('u1')
cv2.imwrite('/tmp/t.jpg', np.hstack([cv2.resize(show(old), (900, 675)), cv2.resize(show(out), (900, 675))]))
