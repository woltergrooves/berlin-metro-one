#!/usr/bin/env python3
"""Berlin Life — the real houses (22 Dec 2026): official 3D buildings of the city of Berlin into a walk pack.
Source: Geoportal Berlin, 3D-Gebäudemodelle LoD2 (Datenlizenz Deutschland Zero 2.0), https://gdi.berlin.de/data/a_lod2/atom/0.atom
        roof colours: Geoportal Berlin, TrueDOP (same licence), averaged per roof.
  python3 -I tools/walk/lod2walk.py public/assets/walk/kottbusser-tor.json <folder with LoD2_33_*.xml> <orthophoto.jpg | -> 
Replaces the footprints in `b` (from OpenStreetMap, guessed heights) by the surveyed ones with measured eaves, and adds
  roofs: { v: [x, y, z, …] in cm, t: [index …], c: ['#rrggbb', …], n: [triangles per colour] }  real roofs and gables.
Buildings that bridge a street or stand on the viaduct (minimum height > 0) stay as they are: the city model draws those down to the ground."""
import sys, json, math, glob
import numpy as np, mapbox_earcut as earcut
from pyproj import Transformer
from lxml import etree
PACK, SRC, DOP = sys.argv[1:4]
d = json.load(open(PACK)); LAT0, LON0 = d['origin']; R = d['radius'] + 40; S = d['scale']
KX, KY = math.cos(math.radians(LAT0)) * 111320.0, 110574.0; T = Transformer.from_crs(25833, 4326, always_xy=True); E0, N0 = Transformer.from_crs(4326, 25833, always_xy=True).transform(LON0, LAT0)
ns = {'g': 'http://www.opengis.net/gml', 'b': 'http://www.opengis.net/citygml/building/1.0'}; B = '{%s}' % ns['b']; G = '{%s}' % ns['g']
def ring(e): a = np.array(e.find('.//' + G + 'posList').text.split(), float).reshape(-1, 3)[:-1]; lo, la = T.transform(a[:, 0], a[:, 1]); return np.c_[(np.array(lo) - LON0) * KX, a[:, 2], -(np.array(la) - LAT0) * KY]
def polys(s):
    for p in s.iter(G + 'Polygon'): yield ring(p.find(G + 'exterior')), [ring(i) for i in p.findall(G + 'interior')]
def area(p): return sum(p[i - 1][0] * p[i][1] - p[i][0] * p[i - 1][1] for i in range(len(p))) / 2
def inside(p, x, z):
    c = False
    for i in range(len(p)):
        (xi, zi), (xj, zj) = p[i], p[i - 1]
        if (zi > z) != (zj > z) and x < (xj - xi) * (z - zi) / (zj - zi) + xi: c = not c
    return c
old = [(b, [(b[i] / S, b[i + 1] / S) for i in range(3, len(b) - 1, 2)]) for b in d['b']]
keep = [b for b, p in old if b[1] > 5]; bridges = [p for b, p in old if b[1] > 5]
dop = None
if DOP != '-': from PIL import Image; dop = np.asarray(Image.open(DOP).convert('RGB'), float); DW = dop.shape[1]; DM = 400.0   # orthophoto: square of ±400 m around the origin, north up (UTM)
def tri(ext, holes):
    """Triangles of a planar polygon in space."""
    n = np.zeros(3); 
    for i in range(len(ext)): n += np.cross(ext[i - 1] - ext[0], ext[i] - ext[0])
    ax = int(np.argmax(abs(n))); uv = [i for i in range(3) if i != ax]; rings = [ext] + holes; V = np.concatenate(rings); ends = np.cumsum([len(r) for r in rings]).astype(np.uint32)
    try: t = earcut.triangulate_float64(V[:, uv], ends)
    except Exception: return []
    out = []
    for a, b, c in t.reshape(-1, 3):
        q = [V[a], V[b], V[c]]
        if np.dot(np.cross(q[1] - q[0], q[2] - q[0]), n) < 0: q = [q[0], q[2], q[1]]
        out.append(q)
    return out
def above(p, y):   # part of a wall above height y
    out = []
    for i in range(len(p)):
        a, b = p[i - 1], p[i]
        if (a[1] > y) != (b[1] > y): out.append(a + (b - a) * ((y - a[1]) / (b[1] - a[1])))
        if b[1] > y: out.append(b)
    return np.array(out)
def roofcol(q):
    if dop is None: return (106, 100, 94)
    P = np.array(q); m = [P.mean(0)] + [P.mean(0) * .5 + v * .5 for v in P]; cs = []
    for x, _, z in m:
        lo, la = LON0 + x / KX, LAT0 - z / KY; e, n = TI.transform(lo, la); u, v = int((e - E0 + DM) / (2 * DM) * DW), int((DM - (n - N0)) / (2 * DM) * DW)
        if 0 <= u < DW and 0 <= v < DW: cs.append(dop[v, u])
    return np.median(cs, 0) if cs else (106, 100, 94)
TI = Transformer.from_crs(4326, 25833, always_xy=True)
new = []; tris = {}; stats = dict(buildings=0, roofs=0, gables=0, pitched=0); seen = set()
for f in sorted(glob.glob(SRC + '/**/*.xml', recursive=True)):
    for _, bd in etree.iterparse(f, tag=B + 'Building', huge_tree=True):
        for part in [bd] + list(bd.iter(B + 'BuildingPart')):
            sur = [s for bb in part.findall(B + 'boundedBy') for s in bb]; gr = [p for s in sur if s.tag == B + 'GroundSurface' for p in polys(s)]
            if not gr: continue
            ext = gr[0][0]; 
            if not (np.hypot(ext[:, 0], ext[:, 2]) < R).any(): continue
            idn = part.get(G + 'id')
            if idn in seen: continue
            seen.add(idn); base = ext[:, 1].mean(); fp = [(x, z) for x, _, z in ext]; cx, cz = np.mean(fp, 0)
            if abs(area(fp)) < 4 or any(inside(p, cx, cz) for p in bridges): continue
            walls = [p for s in sur if s.tag == B + 'WallSurface' for p in polys(s)]; roofs = [p for s in sur if s.tag == B + 'RoofSurface' for p in polys(s)]
            if not walls or not roofs: continue
            for p in walls + roofs:
                p[0][:, 1] -= base
                for h in p[1]: h[:, 1] -= base
            top = max(p[0][:, 1].max() for p in roofs); eave = min(p[0][:, 1].min() for p in roofs)
            if top < 2.2: continue
            if eave < 2.2 or eave < top * .35: eave = min(top, max(2.3, np.median([p[0][:, 1].min() for p in roofs])))
            kind = next((b[2] for b, p in old if inside(p, cx, cz)), 2 if top < 3.4 else 0); fp2 = [fp[0]]
            for q in fp[1:]:
                if math.dist(q, fp2[-1]) > .12: fp2.append(q)
            new.append([round(eave * S), 0, kind] + [c for q in fp2 for c in (round(q[0] * S), round(q[1] * S))]); stats['buildings'] += 1; stats['pitched'] += top - eave > 1
            for e_, h_ in roofs:
                t = tri(e_, h_)
                if not t: continue
                c = np.median([roofcol(q) for q in t[:4]], 0); key = '#%02x%02x%02x' % tuple(int(min(255, round(v / 12) * 12)) for v in c); tris.setdefault(key, []).extend(t); stats['roofs'] += 1
            for e_, _ in walls:
                q = above(e_, eave + .02)
                if len(q) >= 3:
                    t = tri(q, []); tris.setdefault('gable', []).extend(t); stats['gables'] += len(t) > 0
        bd.clear()
V = []; I = {}; idx = []; cols = []; cnt = []
for k, ts in tris.items():
    n = 0
    for q in ts:
        w = [tuple(int(round(v * 100)) for v in p) for p in q]
        if len(set(w)) < 3: continue
        for p in w:
            if p not in I: I[p] = len(I); V.extend(p)
            idx.append(I[p])
        n += 1
    cols.append(k); cnt.append(n)
d['b'] = keep + new; d['roofs'] = dict(v=V, t=idx, c=cols, n=cnt); d['lod2'] = 'Geoportal Berlin, 3D-Gebäudemodelle LoD2, dl-de/zero-2-0'
json.dump(d, open(PACK, 'w'), separators=(',', ':'), ensure_ascii=False); print(stats, 'kept', len(keep), 'tris', len(idx) // 3, 'verts', len(V) // 3, 'colours', len(cols), 'KB', len(open(PACK).read()) // 1024)
