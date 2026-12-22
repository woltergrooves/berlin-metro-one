#!/usr/bin/env python3
"""Heights of the open city: DGM1 (Geoportal Berlin, dl-de/zero-2-0) -> public/assets/city/h/<i>_<j>.bin
usage: build_heights.py <folder with <e>_<n>.bin (tools/city/dgm2.c)> <out folder = public/assets/city/h>
2 m means -> 4 m -> everything within 24 m of a railway is left out and filled in from both sides -> narrow trenches and dams up to 72 m wide are taken out (railway cuttings, canals, motorway cuttings; the streets run over them on
bridges) -> blurred (14 m) -> one value every 16 m. A file covers 4 x 4 km: 251 x 251 int16 in cm, second differences along x, deflate.
City metres: x = east - 392000, z = 5820000 - north. index.json: { step, n, size, files: ["i_j", ...] } with i = floor(x / 4000), j = floor(z / 4000)."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glob, json, zlib, numpy as np, cv2
src, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True)
F = {tuple(map(int, os.path.basename(f)[:-4].split('_'))): f for f in glob.glob(src + '/*_*.bin')}
E0, E1, N0, N1 = min(e for e, _ in F), max(e for e, _ in F) + 2, min(n for _, n in F), max(n for _, n in F) + 2
W, H = (E1 - E0) * 250, (N1 - N0) * 250; A = np.full((H, W), np.nan, np.float32)            # 4 m cells, row 0 = north
for (e, n), f in F.items():
    a = np.fromfile(f, '<i2').reshape(1000, 1000).astype(np.float32); a[a < -30000] = np.nan; a /= 100
    with np.errstate(all='ignore'): a = np.nanmean(a.reshape(500, 2, 500, 2), axis=(1, 3))
    r, c = (N1 - n - 2) * 250, (e - E0) * 250; A[r:r + 500, c:c + 500] = a
print('grid', A.shape, 'filled', np.isfinite(A).mean())
def fill(a):   # push-pull: everything outside Berlin gets the height of the nearest part
    m = np.isfinite(a).astype(np.float32); v = np.where(m > 0, a, 0).astype(np.float32); P = [(v, m)]
    while min(P[-1][0].shape) > 2: v, m = P[-1]; s = (max(1, (v.shape[1] + 1) // 2), max(1, (v.shape[0] + 1) // 2)); q = cv2.resize(m, s, interpolation=cv2.INTER_AREA); w = cv2.resize(v, s, interpolation=cv2.INTER_AREA); P.append((np.where(q > 1e-6, w / np.maximum(q, 1e-6), 0) * (q > 1e-6), (q > 1e-6).astype(np.float32)))
    v = P[-1][0]
    for w, m in P[-2::-1]: v = np.where(m > 0, w, cv2.resize(v, (w.shape[1], w.shape[0]), interpolation=cv2.INTER_LINEAR))
    return v
A = fill(A); np.save(src + '/raw4.npy', A.astype(np.float16)); x0, z0 = E0 * 1000 - 392000, 5820000 - N1 * 1000
from cutlib import tracks
m = np.zeros(A.shape, np.uint8)
for kind, p, h in tracks(out + '/..'):
    if kind != 3: cv2.polylines(m, [np.round(np.stack([(p[:, 0] - x0) / 4 - .5, (p[:, 1] - z0) / 4 - .5], 1) * 16).astype(np.int32)], False, 1, 13, cv2.LINE_8, 4)
print('railway land', round(m.mean() * W * H * 16 / 1e6, 1), 'km2'); A[m > 0] = np.nan; del m; A = fill(A); R = 9; K = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * R + 1, 2 * R + 1))
B = cv2.morphologyEx(A, cv2.MORPH_CLOSE, K); B = cv2.morphologyEx(B, cv2.MORPH_OPEN, K); B = cv2.GaussianBlur(B, (0, 0), 3.5)
np.save(src + '/base4.npy', B.astype(np.float16))
x0, z0 = E0 * 1000 - 392000, 5820000 - N1 * 1000                                              # city metres of the north-west corner
def at(x, z): return cv2.remap(B, ((x - x0) / 4 - 0.5).astype(np.float32), ((z - z0) / 4 - 0.5).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
files = []; total = 0; S, n = 16, 251
for i in range(int(np.floor(x0 / 4000)), int(np.ceil((x0 + W * 4) / 4000))):
    for j in range(int(np.floor(z0 / 4000)), int(np.ceil((z0 + H * 4) / 4000))):
        gx, gz = np.meshgrid(i * 4000 + np.arange(n) * S, j * 4000 + np.arange(n) * S); h = np.round(at(gx, gz) * 100).astype(np.int32); d = h.copy(); d[:, 1:] -= h[:, :-1]; q = d.copy(); q[1:, :] -= d[:-1, :]
        b = zlib.compress(q.astype('<i2').tobytes(), 9); open(f'{out}/{i}_{j}.bin', 'wb').write(b); files.append(f'{i}_{j}'); total += len(b)
json.dump({'step': S, 'n': n, 'size': 4000, 'files': files}, open(out + '/index.json', 'w')); print(len(files), 'files', total // 1024, 'KB', 'min', B.min(), 'max', B.max())
for name, x, z in [('Alexanderplatz', 0, 0), ('Senefelderplatz', 250, -1450), ('Viktoriapark', -2300, 3500), ('Brandenburger Tor', -2014, 294), ('Prenzlauer Allee', 1800, -2700), ('Teufelsberg', -10500, 2400)]: print(name, round(float(at(np.array([[x]]), np.array([[z]]))[0, 0]), 1))
