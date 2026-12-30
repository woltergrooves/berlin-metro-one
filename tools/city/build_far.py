#!/usr/bin/env python3
"""Berlin Life — the skyline: one light file per km² (houses merged and simplified) + all high buildings of the city.
  python3 build_far.py <data folder> <out folder>     (after build_tiles.py)"""
import sys, os, pickle, collections, numpy as np, shapely
from multiprocessing import Pool
A = sys.argv[1:3]; os.makedirs(A[1], exist_ok=True); sys.argv = ['x', A[0], A[1]]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_tiles import Tile, flat_polys, simpring
WALL = {0: (205, 188, 160), 1: (205, 192, 165), 2: (206, 202, 190), 3: (200, 198, 190), 4: (222, 218, 208), 5: (176, 182, 186), 6: (170, 150, 136), 7: (222, 210, 188), 8: (160, 112, 94), 9: (185, 180, 170), 10: (150, 108, 92), 11: (216, 204, 180)}
if os.path.exists(f'{A[0]}/years.npz'): WALL.update({0: (150, 118, 100), 1: (146, 104, 84), 2: (178, 156, 134), 3: (186, 180, 168), 4: (164, 146, 130), 7: (166, 130, 106), 8: (152, 112, 92), 11: (160, 128, 108)})   # Amsterdam is of brick
c565 = lambda c: (int(c[0]) >> 3) << 11 | (int(c[1]) >> 2) << 5 | int(c[2]) >> 3
def pack(t, P):
    n, h, w, r, q, v = [], [], [], [], [], []
    for g, hh, rc, st, quad in P:
        c = np.asarray(g.exterior.coords)[:-1]
        if len(c) < 3 or len(c) > 250: continue
        if not g.exterior.is_ccw: c = c[::-1]
        n.append(len(c)); h.append(int(hh * 10)); w.append(c565(WALL.get(st, WALL[2]))); r.append(c565(rc)); q.append(quad); v.append(t.q(c))
    t.u8('n', n); t.u16('h', h); t.u16('w', w); t.u16('r', r); t.u8('q', q); t.d2('v', np.concatenate(v) if v else np.zeros((0, 2)), 2)
def job(f):
    e, n = map(int, f[:-4].split('_')); d = pickle.load(open(f'{A[0]}/far/{f}', 'rb')); X0, Z0 = (e - 392) * 1000.0, (5820 - n - 1) * 1000.0; B = collections.defaultdict(list); tall = []
    for w, h, c, s in d['far']:
        g = shapely.from_wkb(w); p = g.centroid
        if h > 42: continue
        B[int(p.x >= X0 + 500) + 2 * int(p.y >= Z0 + 500), round(h / 3.5), s if s in (0, 5, 8, 3) else 2].append((g, h, c))
    P = []
    for (q, hb, s), L in B.items():
        if hb < 2: continue
        u = shapely.union_all([g for g, _, _ in L], grid_size=.1).buffer(1.5, join_style='mitre', quad_segs=1).buffer(-1.5, join_style='mitre', quad_segs=1); h = float(np.mean([x[1] for x in L])); c = np.mean([x[2] for x in L], 0)
        for g in flat_polys(shapely.simplify(u, 1.8)):
            if g.area > (60 if hb > 2 else 140): P.append((g, h, c, s, q))
    t = Tile(0, 0); t.cx, t.cz = X0 + 500, Z0 + 500; t.i, t.j = f'k{int(X0 // 1000)}', int(Z0 // 1000); pack(t, P); b = t.write() if P else 0
    return b, len(P), [(g, h, c, s) for w, h, c, s in d['tall'] for g in [shapely.from_wkb(w)] if h > 42]
if __name__ == '__main__':
    F = sorted(os.listdir(f'{A[0]}/far')); tot = 0; T = []
    with Pool(2) as p:
        for b, n, tall in p.imap_unordered(job, F, 8): tot += b; T += tall
    print(len(F), 'km²', tot // 1024, 'KB', 'tall', len(T))
    off = (-62000., 3000.) if os.path.exists(f'{A[0]}/years.npz') else (0., 0.)       # Amsterdam lies too far west for 16 bits: CityStream.js puts it back
    t = Tile(0, 0); t.i, t.j = 'tall', 'ams' if off[0] else 0; G = [(shapely.simplify(g, .6), h, c, s, 0) for g, h, c, s in T if g.area > 60]; n, hh, w, r, v = [], [], [], [], []
    for g, h, c, s, _ in G:
        q = np.asarray(g.exterior.coords)[:-1]
        if len(q) < 3 or len(q) > 250: continue
        q = q if g.exterior.is_ccw else q[::-1]; n.append(len(q)); hh.append(int(h * 10)); w.append(c565(WALL.get(s, WALL[5]))); r.append(c565(c)); v.append(np.round(q - off).astype(int))      # whole metres
    t.u8('n', n); t.u16('h', hh); t.u16('w', w); t.u16('r', r); t.u8('q', [0] * len(n)); t.d2('v', np.concatenate(v), 2); print('tall', t.write() // 1024, 'KB')
