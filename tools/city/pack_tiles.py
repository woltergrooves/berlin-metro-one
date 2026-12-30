#!/usr/bin/env python3
"""Berlin Life — last step: make the tiles as small as they can be.   python3 pack_tiles.py <tiles from build_tiles.py> <final folder>
The ground raster is stored as the difference with the row above, libdeflate (pip install deflate) packs better than gzip, and the cover picture goes to 1 m outside the Ring (and outside the centre of Amsterdam)."""
import sys, os, struct, json, gzip, numpy as np, cv2
from multiprocessing import Pool
A, B = sys.argv[1:3]
def job(f):
    import deflate as z
    n = f[:-4]; o = f'{B}/{f}'
    if not os.path.exists(o):
        d = gzip.open(f'{A}/{f}').read(); k, = struct.unpack_from('<I', d); m = json.loads(d[4:4 + k]); b = bytearray(d[4 + k:]); t, c, p, l = m['s']['nav']
        if m['v'] == 1: v = np.frombuffer(bytes(b[p:p + l]), 'u1').reshape(500, 500).copy(); v[1:] ^= v[:-1].copy(); b[p:p + l] = v.tobytes(); m['v'] = 2
        h = json.dumps(m, separators=(',', ':'), ensure_ascii=False).encode(); open(o, 'wb').write(z.gzip_compress(struct.pack('<I', len(h)) + h + bytes(b), 12))
    w = f'{B}/{n}.webp'
    if not os.path.exists(w):
        i, j = map(int, n.split('_')); im = cv2.imread(f'{A}/{n}.webp', cv2.IMREAD_COLOR)
        if not (-18 <= i <= 9 and -8 <= j <= 9 or -128 <= i <= -114 and -3 <= j <= 9): im = cv2.resize(im, (500, 500), interpolation=cv2.INTER_AREA).astype(int) // 32 * 32; im[im > 210] = 255; im = im.astype('u1')
        cv2.imwrite(w, im, [cv2.IMWRITE_WEBP_QUALITY, 101])
    return os.path.getsize(o), os.path.getsize(w)
if __name__ == '__main__':
    os.makedirs(B, exist_ok=True); F = sorted(f for f in os.listdir(A) if f.endswith('.bct')); a = b = 0
    with Pool(2) as p:
        for i, (x, y) in enumerate(p.imap_unordered(job, F, 16)):
            a += x; b += y
            if i % 400 == 0: print(i, a // 1000000, b // 1000000, flush=True)
    print('done', len(F), a / 1e6, b / 1e6)
