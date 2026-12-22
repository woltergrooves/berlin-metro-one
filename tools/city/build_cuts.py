#!/usr/bin/env python3
"""Where the railway runs below the street -> public/assets/city/h/cuts.bin (run build_heights.py first: it leaves raw4.npy and base4.npy)
usage: build_cuts.py <folder of build_heights.py> <public/assets/city>
Depth = terrain model minus the smoothed ground (build_heights.py), only around ground-level tracks that lie more than 1.2 m deep; the bed under the
tracks is made even. File: deflate of [uint32 length][json {"n":127,"t":{"i_j":number}}][per tile 127 x 127 uint8: depth in decimetres (0-126) + 128 where a
track is within 6 m]. Cells of 4 m, centre at 4k + 2 m; a tile of 500 m has one cell extra on every side."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import json, struct, zlib, glob, numpy as np, cv2
from scipy.ndimage import gaussian_filter1d
src, pub = sys.argv[1:3]; from cutlib import tracks
A, G = (np.load(f'{src}/{q}4.npy', mmap_mode='r') for q in ('raw', 'base'))
F = [tuple(map(int, os.path.basename(f)[:-4].split('_'))) for f in glob.glob(src + '/*_*.bin')]; x0 = min(e for e, _ in F) * 1000 - 392000; z0 = 5820000 - (max(q for _, q in F) + 2) * 1000; SH = A.shape
def deep(p):   # terrain minus smoothed ground at points (one small window per track)
    X, Z = (p[:, 0] - x0) / 4 - .5, (p[:, 1] - z0) / 4 - .5; c, r = max(0, int(X.min()) - 3), max(0, int(Z.min()) - 3); w = slice(r, int(Z.max()) + 4), slice(c, int(X.max()) + 4); d = np.minimum(A[w].astype(np.float32) - G[w].astype(np.float32), 0)
    return cv2.remap(d, (X - c).astype(np.float32)[None], (Z - r).astype(np.float32)[None], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)[0], X, Z
P = []; km = 0
for kind, p, h in tracks(pub):
    if kind == 3 or len(p) < 2: continue
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; u = np.arange(0, s[-1], 2.0); q = np.stack([np.interp(u, s, p[:, 0]), np.interp(u, s, p[:, 1])], 1); d, X, Z = deep(q); d = d.copy(); d[np.interp(u, s, h) > .35] = 0; d = gaussian_filter1d(d, 14, mode='nearest'); on = d < -1.2
    if on.sum() < 12: continue
    on = cv2.dilate(on.astype(np.uint8)[None], np.ones((1, 41)))[0] > 0; on &= np.interp(u, s, h) <= .35; km += on.sum() * .002; P.append(np.stack([X[on], Z[on], d[on]], 1))
P = np.concatenate(P); E8 = np.zeros(SH, np.uint8); BL, MG = 1000, 60; low = 0
for r0 in range(0, SH[0], BL):
    for c0 in range(0, SH[1], BL):
        r, c = max(0, r0 - MG), max(0, c0 - MG); w = slice(r, min(SH[0], r0 + BL + MG)), slice(c, min(SH[1], c0 + BL + MG)); m = (P[:, 1] > r + 3) & (P[:, 1] < w[0].stop - 4) & (P[:, 0] > c + 3) & (P[:, 0] < w[1].stop - 4)
        if not m.any(): continue
        D = np.minimum(A[w].astype(np.float32) - G[w].astype(np.float32), 0); W = np.zeros(D.shape, np.float32); bed = W.copy(); tr = np.zeros(D.shape, np.uint8); X, Z, d = (P[m] - [c, r, 0]).T
        for a in np.arange(-1.2, 1.21, .4):
            for e in np.arange(-1.2, 1.21, .4):
                if a * a + e * e > 1.5: continue
                i, j = np.round(Z + a).astype(int), np.round(X + e).astype(int); g = np.exp(-2 * (a * a + e * e)); np.add.at(bed, (i, j), d * g); np.add.at(W, (i, j), g); tr[i, j] = 1
        near = cv2.distanceTransform(1 - tr, cv2.DIST_L2, 5) * 4; R = np.where(near < 34, cv2.GaussianBlur(D, (0, 0), .7), 0) * np.clip((36 - near) / 10, 0, 1)
        lab, L = cv2.connectedComponents(((R < -.6) | (tr > 0)).astype(np.uint8)); ok = np.zeros(lab, bool); ok[np.unique(L[tr > 0])] = True; ok[0] = False; reg = cv2.dilate(ok[L].astype(np.uint8), np.ones((3, 3))) > 0
        E = np.where(reg, R, 0); E = np.where(W > 0, bed / np.maximum(W, 1e-6), E); E = np.where(E < -2, E, np.minimum(0, (E + .6) * 2 / 1.4)); q = np.clip(np.round(-E * 10), 0, 126).astype(np.uint8) | ((near < 6) & (E < 0)).astype(np.uint8) << 7
        E8[r0:min(SH[0], r0 + BL), c0:min(SH[1], c0 + BL)] = q[r0 - r:r0 - r + BL, c0 - c:c0 - c + BL]; low = min(low, E.min())
Q = E8; D = E8
tiles, body = {}, []
for i in range(int(x0 // 500), int((x0 + D.shape[1] * 4) // 500)):
    for j in range(int(z0 // 500), int((z0 + D.shape[0] * 4) // 500)):
        r, c = (j * 500 - z0) // 4 - 1, (i * 500 - x0) // 4 - 1
        if r < 0 or c < 0 or r + 127 > D.shape[0] or c + 127 > D.shape[1]: continue
        q = Q[r:r + 127, c:c + 127]
        if (q & 127).max() < 3: continue
        tiles[f'{i}_{j}'] = len(body); body.append(q.tobytes())
hd = json.dumps({'n': 127, 't': tiles}, separators=(',', ':')).encode(); hd += b' ' * (-len(hd) % 4); z = zlib.compress(struct.pack('<I', len(hd)) + hd + b''.join(body), 9); open(pub + '/h/cuts.bin', 'wb').write(z); np.save(src + '/cut4.npy', E8); print(len(tiles), 'tiles', len(z) // 1024, 'KB', round(km, 1), 'km of track, deepest', low)
for nm, x, z in [('Schoenhauser Allee', 900, -3150), ('Prenzlauer Allee', 1900, -3000), ('Storkower', 4300, -1500), ('Westkreuz', -9000, 1800)]:
    r, c = int((z - z0) / 4), int((x - x0) / 4); print(nm, (E8[r - 60:r + 60, c - 60:c + 60] & 127).max() / 10)
