#!/usr/bin/env python3
"""Berlin Life — cut the OSM pickle into cells of 2 km (city metres: x = east − 392000, z = 5820000 − north), so a tile job loads little.
  python3 osm_shard.py osm.pkl <folder>"""
import sys, os, pickle, gc, numpy as np, collections
R = pickle.load(open(sys.argv[1], 'rb')); OUT = sys.argv[2]; os.makedirs(OUT, exist_ok=True); C = 2000; M = 90
def loc(a): return np.c_[a[:, 0] - 392000.0, 5820000.0 - a[:, 1]].astype('f4')
S = collections.defaultdict(lambda: collections.defaultdict(list))
def put(kind, a, item):
    lo, hi = a.min(0) - M, a.max(0) + M
    if (hi - lo).max() > 60000: return
    for i in range(int(lo[0] // C), int(hi[0] // C) + 1):
        for j in range(int(lo[1] // C), int(hi[1] // C) + 1): S[i, j][kind].append(item)
pickle.dump(R.pop('routes'), open(f'{OUT}/routes.pkl', 'wb'))
for k in ('roads', 'rails', 'barriers', 'pois', 'entrances', 'stops', 'trees', 'areas', 'builds', 'platforms'):
    L = R.pop(k)
    if k == 'trees': L = loc(L); [put(k, p[None], p) for p in L]; continue
    if k == 'entrances': pickle.dump([(loc(x[0][None])[0], *x[1:]) for x in L], open(f'{OUT}/entrances.pkl', 'wb'))
    if k == 'rails': pickle.dump([(loc(x[0]), *x[1:]) for x in L], open(f'{OUT}/rails.pkl', 'wb'))
    for x in L:
        if k in ('areas', 'builds', 'platforms'): g = [(loc(o), [loc(h) for h in hs]) for o, hs in x[0]]; put(k, np.concatenate([o for o, _ in g]), (g, *x[1:]))
        elif k in ('pois', 'entrances', 'stops'): p = loc(x[0][None]); put(k, p, (p[0], *x[1:]))
        else: p = loc(x[0]); put(k, p, (p, *x[1:]))
    del L; gc.collect()
for (i, j), v in S.items(): pickle.dump(dict(v), open(f'{OUT}/{i}_{j}.pkl', 'wb'))
print(len(S), 'cells')
