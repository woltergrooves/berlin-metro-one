#!/usr/bin/env python3
"""Berlin Life — sheets for the houses that are modelled with real depth (src/city/CityHouses.js). Everything here is drawn, no photos.
  python3 tools/city/build_facades_near.py public/assets/city/tex      (pip install numpy opencv-python-headless)
Same files as build_facades.py: f<k>_c colour · f<k>_n normal · f<k>_m R paint mask, G roughness, B glass that can be lit. 8 × 8 cells, row 0 = bottom.
17 window panes, one kind per row (see ROWS) · 18 stone slabs, 8 × 8 m · 19 smooth panels, 8 × 8 m · 20 brick, 4 × 4 m"""
import sys, numpy as np, cv2
OUT = sys.argv[1]; S, C = 2048, 256; R = np.random.default_rng(1932)
def noise(cells, oct=3, sx=1.0):
    o = np.zeros((S, S), 'f4'); a = 1.0; t = 0
    for i in range(oct):
        n = cells * 2 ** i; g = R.random((n, max(1, int(n * sx)))).astype('f4'); g = np.pad(g, ((2, 2), (2, 2)), mode='wrap'); k = S / n, S / max(1, int(n * sx))
        z = cv2.resize(g, None, fx=k[1], fy=k[0], interpolation=cv2.INTER_CUBIC); y, x = int(2 * k[0]), int(2 * k[1]); o += a * z[y:y + S, x:x + S]; t += a; a *= .5
    return o / t
def save(k, c, h, m, r, e, relief=9):
    w = lambda n, a, z, q: cv2.imwrite(f'{OUT}/f{k}_{n}.webp', cv2.resize(np.clip(a * 255, 0, 255).astype('u1')[..., ::-1], (z, z), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, q])
    h = cv2.GaussianBlur(h.astype('f4'), (0, 0), 1.2, borderType=cv2.BORDER_REPLICATE); dx, dy = (np.roll(h, -2, 1) - np.roll(h, 2, 1)) * relief, (np.roll(h, -2, 0) - np.roll(h, 2, 0)) * relief; n = np.dstack([-dx, dy, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    w('c', c, 1024, 84); w('n', n * .5 + .5, 512, 84); w('m', np.dstack([m, r, e]), 512, 88)
# ── 17: panes ──
c = np.zeros((S, S, 3), 'f4'); h = np.full((S, S), .1, 'f4'); m = np.zeros((S, S), 'f4'); r = np.full((S, S), .05, 'f4'); e = np.zeros((S, S), 'f4')
def rect(x0, y0, x1, y1, col=None, H=None, paint=None, rough=None, glow=None):
    s = np.s_[int(round(y0)):int(round(y1)), int(round(x0)):int(round(x1))]
    if col is not None: c[s] = np.array(col) / 255
    for a, v in ((h, H), (m, paint), (r, rough), (e, glow)):
        if v is not None: a[s] = v
def glass(x, y, w, hh, top, low, glow, blind=.4, tilt=.0):
    """Pane: sky above, room below, some with blinds or curtains."""
    g = np.linspace(0, 1, hh)[:, None, None] + np.linspace(-.12, .12, w)[None, :, None] * R.choice((-1, 1)); g = np.clip(g + R.uniform(-.08, .08), 0, 1); a = np.array(top) * (1 - g) ** 1.5 + np.array(low) * (1 - (1 - g) ** 1.5); c[y:y + hh, x:x + w] = a * R.uniform(.88, 1.1) / 255
    h[y:y + hh, x:x + w] = .1; m[y:y + hh, x:x + w] = 0; r[y:y + hh, x:x + w] = .05; ee = np.repeat(np.linspace(1, .72, hh)[:, None], w, 1) * glow
    if R.random() < blind:
        q = int(hh * R.choice([.25, .5, .75, 1.0])); col = np.array([(214, 212, 204), (188, 190, 188), (226, 222, 208)][R.integers(3)]) / 255; b = c[y:y + q, x:x + w]; line = .84 + .16 * (np.arange(q) % 9 < 6)[:, None, None]; b[:] = b * .4 + col * line * .6; ee[:q] *= .8
    e[y:y + hh, x:x + w] = ee
def frame(x, y, w, hh, t, cols, rows, col=(214, 212, 206), mt=None, paint=1.0, rough=.45):
    mt = mt or t
    for a in [(x, y, x + w, y + t), (x, y + hh - t, x + w, y + hh), (x, y, x + t, y + hh), (x + w - t, y, x + w, y + hh)] + [(x + w * k - mt / 2, y, x + w * k + mt / 2, y + hh) for k in cols] + [(x, y + hh * k - mt / 2, x + w, y + hh * k + mt / 2) for k in rows]: rect(*a, col, .5, paint, rough, 0)
SKY, ROOM = (150, 170, 190), (30, 36, 42)
for b in range(8):
    x = b * C; Y = lambda f: S - (f + 1) * C
    y = Y(0); glass(x, y, C, C, (122, 134, 144), (38, 42, 46), 1, .3); frame(x, y, C, C, 17, [.5], [.5], mt=13)                                    # 0 two casements, two lights (Behrens, 1931)
    y = Y(1); glass(x, y, C, C, (118, 136, 144), (42, 50, 54), 1, .4); frame(x, y, C, C, 9, [.5], [.24], (150, 154, 156), 7, 0, .3)                 # 1 office
    y = Y(2); glass(x, y, C, C, (66, 68, 66), (96, 84, 68), 1, 0)                                                                                 # 2 shop window
    for k in range(7):
        w = R.integers(20, 42); q = R.integers(40, 130); px = x + 14 + k * 33; col = np.array([(168, 120, 84), (186, 176, 150), (96, 116, 136), (190, 184, 174), (142, 72, 66), (84, 102, 82), (52, 52, 56)][R.integers(7)]) * .8; rect(px, y + C - 14 - q, px + w, y + C - 14, col)
    q_ = c[y:y + C, x:x + C]; q_[:] = cv2.GaussianBlur(q_, (0, 0), 7); q_[:] = q_ * .62 + q_.mean((0, 1)) * .3 + np.linspace(.1, 0, C)[:, None, None]
    for k in range(4): cv2.circle(c, (x + 32 + k * 64, y + 40), 6, (1, .93, .78), -1, cv2.LINE_AA)
    frame(x, y, C, C, 9, [], [.16], (120, 122, 122), 6, 0, .3)
    y = Y(3); glass(x, y, C, int(C * .66), (176, 200, 220), (96, 122, 146), 1, .3); rect(x, y + C * .66, x + C, y + C, (176, 192, 204), .16, 0, .14, 0); frame(x, y, C, C, 12, [.5], [.66], (226, 230, 232), 9, 0, .35)          # 3 hotel tower: mirror glass and pale parapet
    y = Y(4); glass(x, y, C, C, (112, 122, 128), (34, 38, 42), 1, .12); frame(x, y, C, C, 7, [.5], [], (70, 76, 80), 6, 0, .3)                         # 4 dark smooth glass
    y = Y(5); glass(x, y, C, C, (130, 142, 152), (40, 44, 48), 1, .5); frame(x, y, C, C, 14, [.36], [], (222, 222, 218), 12)                          # 5 sixties: a wide light and a narrow one
    y = Y(6); glass(x, y, C, C, (150, 172, 184), (92, 108, 114), .6, 0); frame(x, y, C, C, 6, [.25, .5, .75], [.2, .4, .6, .8], (92, 100, 98), 5, 0, .4)      # 6 station hall
    y = Y(7); glass(x, y, C, C, (130, 146, 156), (44, 50, 56), 1, .3); frame(x, y, C, C, 8, [.7], [], (70, 74, 78), 7, 0, .3); rect(x + C * .72, y + 8, x + C - 8, y + C - 8, (30, 38, 56), .12, 0, .12, 0); [rect(x + C * .72, y + 8 + k * 30, x + C - 8, y + 10 + k * 30, (62, 72, 92)) for k in range(8)]      # 7 new tower: window and a solar panel
save(17, c, h, m, r, e, 6)
# ── 18: stone slabs, 1.0 × 0.62 m, half bond; every slab its own tone ──
def slabs(w, q, joint, base, var, vein, grain, rough, bond=.5, k=18, relief=6):
    yy, xx = np.mgrid[0:S, 0:S].astype('f4'); px = S / 8.0; W, H = w * px, q * px; row = np.floor(yy / H); u = (xx + (row % 2) * W * bond) % S; col = np.floor(u / W); fx, fy = u - col * W, yy - row * H
    t = R.random((int(8 / q) + 2, int(8 / w) + 2)).astype('f4')[np.minimum(row, int(8 / q) + 1).astype(int), np.minimum(col, int(8 / w) + 1).astype(int)]; j = np.minimum(np.minimum(fx, W - fx), np.minimum(fy, H - fy)) < joint
    v = noise(6, 5, .35); f = noise(180, 2); a = base * (1 + (t - .5) * var + (v - .5) * vein + (f - .5) * grain); col3 = np.dstack([a, a * .992, a * .978]); col3[j] *= .62; hh = .5 + (f - .5) * grain * .25; hh[j] = .3
    save(k, col3, hh, np.ones((S, S), 'f4'), np.clip(rough + (f - .5) * .1, 0, 1), np.zeros((S, S), 'f4'), relief)
slabs(1.0, .625, 1.6, .80, .10, .13, .13, .8)
slabs(2.0, 1.0, 1.4, .82, .035, .06, .02, .3, 0, 19, 4)
# ── 20: brick 25 × 7.7 cm on a sheet of 4 m (UV of 8 units = 4 m) ──
yy, xx = np.mgrid[0:S, 0:S].astype('f4'); nx, ny = 16, 52; W, H = S / nx, S / ny; row = np.floor(yy / H); u = (xx + (row % 2) * W / 2) % S; col = np.floor(u / W); fx, fy = u - col * W, yy - row * H; t = R.random((ny + 1, nx + 1)).astype('f4')[np.minimum(row, ny).astype(int), np.minimum(col, nx).astype(int)]
j = (np.minimum(fx, W - fx) < 3) | (np.minimum(fy, H - fy) < 3); f = noise(200, 2); v = noise(5, 3); a = .78 * (.84 + .3 * t + (f - .5) * .3 + (v - .5) * .3); col3 = np.dstack([a, a, a]); col3[j] = .74; hh = .55 + (f - .5) * .2; hh[j] = .3; mm = np.ones((S, S), 'f4'); mm[j] = .45
save(20, col3, hh, mm, np.full((S, S), .9, 'f4'), np.zeros((S, S), 'f4'), 7)
