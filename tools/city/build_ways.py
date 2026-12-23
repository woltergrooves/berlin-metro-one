"""Berlin Life - the streets and paths of Berlin as a network, for "Show the way" (CityRoute.js). From OpenStreetMap (ODbL).
  python3 build_ways.py <osm_high.pkl> <out folder>     osm_high.pkl = [(id, highway, tags, [(node, lon, lat), ...]), ...]
out: <i>_<j>.bin (gzip), squares of 2 km: Int16 numbers, per edge: kind, number of points, then x z of every point in steps of 0.25 m from the corner of the square (first point) or from the point before.
kind bits: 1 on foot · 2 by car forwards · 4 by car backwards · 8 by bike · 16 middle of a street (on foot you take the pavement next to it) · 32 steps · 64 main road · 128 small way for cars (yards, parking) · 256 a path for feet or bikes only"""
import sys, pickle, gzip, collections, os, numpy as np, shapely
from pyproj import Transformer
W = pickle.load(open(sys.argv[1], 'rb')); OUT = sys.argv[2]; os.makedirs(OUT, exist_ok=True); T = Transformer.from_crs(4326, 25833, always_xy=True); S = 2000
CAR = {'motorway': 64, 'trunk': 64, 'primary': 64, 'secondary': 64, 'tertiary': 0, 'unclassified': 0, 'residential': 0, 'living_street': 0, 'service': 128, 'motorway_link': 64, 'trunk_link': 64, 'primary_link': 64, 'secondary_link': 64, 'tertiary_link': 0, 'road': 0}
NO = ('no', 'private', 'military', 'agricultural', 'forestry', 'customers_only')
def kind(h, t):
    acc, foot, bike, mv = t.get('access'), t.get('foot'), t.get('bicycle'), t.get('motor_vehicle') or t.get('vehicle'); k = 0
    walk = (foot not in NO) if foot else (acc not in NO); 
    if h in ('motorway', 'motorway_link') or t.get('sidewalk') == 'separate' and h in ('primary', 'trunk') : walk = walk and h not in ('motorway', 'motorway_link')
    if h == 'cycleway' and foot not in ('yes', 'designated', 'permissive'): walk = False
    if walk and h not in ('motorway', 'motorway_link'): k |= 1
    if h in CAR:
        if (mv or acc or 'yes') not in NO and t.get('service') not in ('emergency_access',):
            ow = t.get('oneway'); r = t.get('junction') == 'roundabout' or h == 'motorway'
            k |= 4 if ow == '-1' else 2 if ow in ('yes', 'true', '1') or r else 6
        k |= CAR[h]; k |= 16 if h not in ('service', 'living_street', 'motorway', 'motorway_link') and t.get('footway') is None else 0
    else: k |= 256
    if h == 'steps': k |= 32
    elif h not in ('motorway', 'motorway_link') and (bike not in NO if bike else (h in CAR or h in ('cycleway', 'path', 'track', 'pedestrian')) and acc not in NO): k |= 8
    return k
ids, lon, lat = {}, [], []; 
for w in W:
    for n, a, b in w[3]:
        if n not in ids: ids[n] = len(lon); lon.append(a); lat.append(b)
e, n = T.transform(lon, lat); X = np.round((np.array(e) - 392000) * 4).astype(np.int64); Z = np.round((5820000 - np.array(n)) * 4).astype(np.int64); del e, n
use = collections.Counter(); L = []
for wid, h, t, nd in W:
    if t.get('area') == 'yes' or len(nd) < 2: continue
    k = kind(h, t)
    if not k & 15: continue
    v = [ids[a[0]] for a in nd]; L.append((k, v)); use.update(v); use[v[0]] += 1; use[v[-1]] += 1
# only what hangs together: small islands (a path on a roof) would be a trap
par = {}
def root(a):
    while par.setdefault(a, a) != a: par[a] = par[par[a]]; a = par[a]
    return a
for k, v in L:
    a = root(v[0])
    for b in v[1:]: b = root(b); par[b] = a
size = collections.Counter(root(v[0]) for k, v in L); big = size.most_common(1)[0]; print('ways', len(L), 'biggest net', big[1]); L = [(k, v) for k, v in L if root(v[0]) == big[0]]
tiles = collections.defaultdict(list); ne = 0
for k, v in L:
    a = 0
    for i in range(1, len(v)):
        if i < len(v) - 1 and use[v[i]] < 2: continue
        q = v[a:i + 1]; a = i; p = np.c_[X[q], Z[q]]
        if len(p) > 2: p = np.asarray(shapely.simplify(shapely.LineString(p), 3.2).coords).astype(np.int64)
        if len(p) == 2 and (p[0] == p[1]).all(): continue
        o = [p[0]]                                            # no step may be longer than an Int16 holds
        for c in p[1:]:
            m = int(np.abs(c - o[-1]).max() // 30000) + 1; b = o[-1]; o += [np.round(b + (c - b) * j / m).astype(np.int64) for j in range(1, m + 1)]
        i0, j0 = int(o[0][0] // (S * 4)), int(o[0][1] // (S * 4)); r = [k, len(o), int(o[0][0] - i0 * S * 4), int(o[0][1] - j0 * S * 4)]
        for b, c in zip(o, o[1:]): r += [int(c[0] - b[0]), int(c[1] - b[1])]
        tiles[(i0, j0)] += r; ne += 1
tot = 0; names = []
for (i, j), r in tiles.items():
    if abs(i) > 14 or abs(j) > 13: continue
    a = np.array(r); assert np.abs(a).max() < 32768; b = gzip.compress(a.astype('<i2').tobytes(), 9); open(f'{OUT}/{i}_{j}.bin', 'wb').write(b); tot += len(b); names.append(f'{i}_{j}')
import json; json.dump(sorted(names), open(f'{OUT}/index.json', 'w'), separators=(',', ':')); print('edges', ne, 'squares', len(names), tot // 1024, 'KB', max(os.path.getsize(f'{OUT}/{n}.bin') for n in names) // 1024, 'KB max')
