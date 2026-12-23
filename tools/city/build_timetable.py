#!/usr/bin/env python3
"""Berlin Life - the real timetable (VBB, GTFS, CC BY 4.0) on the real tracks (OpenStreetMap, ODbL).
  python3 build_timetable.py <gt.pkl> <osm_routes.pkl> <old lines.json> <out folder>
gt.pkl = trips of four ordinary days (w Monday to Thursday, f Friday, a Saturday, o Sunday) made from the GTFS file; osm_routes.pkl = route relations of the U-Bahn and S-Bahn with their ways.
out: lines.json (one entry per line AND direction: geometry, heights, every stop) and timetable.json (per entry: patterns of stops with running times, and when they start)."""
import sys, json, pickle, re, math, collections, numpy as np, shapely
from pyproj import Transformer
from scipy.spatial import cKDTree
GT, OSM, OLD, OUT = sys.argv[1:5]; T = Transformer.from_crs(4326, 25833, always_xy=True)
def XY(lon, lat): e, n = T.transform(lon, lat); return np.c_[np.atleast_1d(e) - 392000, 5820000 - np.atleast_1d(n)]
old = json.load(open(OLD)); REL, WAY = pickle.load(open(OSM, 'rb')); trips, stops, SV = pickle.load(open(GT, 'rb')); SV = {k: set(v) for k, v in SV.items()}
def dec(l): p = np.c_[np.cumsum(l['x']), np.cumsum(l['z'])] / 10.; return p, (np.array(l['h']) / 10. if l['h'] else np.zeros(len(p)))
hp, hh = [], []
for l in old:
    if l['k'] in 'ul':
        p, h = dec(l); s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; q = np.arange(0, s[-1], 12.); i = np.searchsorted(s, q).clip(1, len(s) - 1); f = (q - s[i - 1]) / np.maximum(s[i] - s[i - 1], 1e-6); hid = (h[i] < 0) | (h[i - 1] < 0); hp.append(np.c_[np.interp(q, s, p[:, 0]), np.interp(q, s, p[:, 1])]); hh.append(np.where(hid, -1, h[i - 1] + (h[i] - h[i - 1]) * f))
TREE = {}; 
k = 0
for l in old:
    if l['k'] in 'ul': TREE.setdefault(l['k'], [[], []])[0].append(hp[k]); TREE[l['k']][1].append(hh[k]); k += 1
TREE = {k: (cKDTree(np.concatenate(a)), np.concatenate(b)) for k, (a, b) in TREE.items()}
allp = np.concatenate([dec(l)[0] for l in old]); B = [allp[:, 0].min() - 300, allp[:, 1].min() - 300, allp[:, 0].max() + 300, allp[:, 1].max() + 300]; print('box', [round(v) for v in B])
COL = {l['r']: l['c'] for l in old}; clean = lambda s: re.sub(r'\s*\[.*?\]', '', re.sub(r' (Bhf)?(/.*)?$', '', re.sub(r'\s*\(Berlin\)', '', s))).replace(' Bhf', '').strip()
SXY = {}; ids = list(stops); q = XY([float(stops[i][2]) for i in ids], [float(stops[i][1]) for i in ids]); SXY = dict(zip(ids, q))
def chain(ways, kind):
    pts, tun, last = [], [], None
    for w, role in ways:
        if role.startswith(('platform', 'stop')) or w not in WAY: continue
        t, n = WAY[w]
        if 'railway' not in t or t['railway'] in ('platform', 'station'): continue
        i = [a for a, _, _ in n]; p = XY([b for _, b, _ in n], [c for _, _, c in n]); f = t.get('tunnel') in ('yes', 'building_passage') and kind == 'u' or t.get('tunnel') == 'yes'
        if pts:
            a = pts[-1]
            if i[-1] == last or (i[0] != last and np.hypot(*(p[-1] - a)) < np.hypot(*(p[0] - a))): p, i = p[::-1], i[::-1]
        elif len(ways) > 1:
            nx = next((WAY[v][1] for v, r in ways[ways.index((w, role)) + 1:] if v in WAY), None)
            if nx and i[0] in (nx[0][0], nx[-1][0]): p, i = p[::-1], i[::-1]
        for c in p:
            if pts and np.hypot(*(c - pts[-1])) < .3: continue
            pts.append(c); tun.append(f)
        last = i[-1]
    return np.array(pts), np.array(tun)
lines = []                                    # kind, ref, colour, to, points, heights
SKIP = {9434100, 9434101, 3019044, 3019045, 2979450, 2979452, 20145223, 20145224}
for rid, t, ways, _ in REL:
    ref = t.get('ref')
    if rid in SKIP or not re.fullmatch(r'U[1-9]|S\d+', ref or ''): continue
    k = 'u' if ref[0] == 'U' else 'l'; p, tn = chain(ways, k); inb = (p[:, 0] > B[0]) & (p[:, 0] < B[2]) & (p[:, 1] > B[1]) & (p[:, 1] < B[3]); a, b = np.where(inb)[0][[0, -1]]; p, tn = p[a:b + 1], tn[a:b + 1]
    # one point at least every 40 m, so that the heights follow
    q, w = [p[0]], [tn[0]]
    for i in range(1, len(p)):
        d = np.hypot(*(p[i] - p[i - 1])); n = max(1, int(d // 40)); 
        for j in range(1, n + 1): q.append(p[i - 1] + (p[i] - p[i - 1]) * j / n); w.append(tn[i])
    p, tn = np.array(q), np.array(w); d, i = TREE[k][0].query(p); h = np.where(d < 45, TREE[k][1][i], np.where(tn, -1., 0.)); h = np.where(tn & (h < 1), -1., h)
    gap_ = ~tn & (h < 0); ok = ~gap_; sm = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]   # daylight, but the old file had no track there: between the heights on both sides
    if gap_.any() and ok.any(): h[gap_] = np.maximum(0, np.interp(sm[gap_], sm[ok], h[ok]))
    g = np.hypot(*np.diff(p, axis=0).T)
    print(ref, t.get('to'), len(p), 'km', round(g.sum() / 1000, 1), 'gap', round(g.max()), 'unknown', int((d >= 45).sum())); lines.append([k, ref, COL.get(ref) or t.get('colour', ''), t.get('to') or '', p, h])
for l in old:
    if l['k'] in 'tb': p, h = dec(l); lines.append([l['k'], l['r'], l['c'], l['to'], p, h])
TR = collections.defaultdict(lambda: collections.defaultdict(list))
for t in trips:
    r = t['route_short_name']; 
    if r[0] == 'U' and t['route_type'] != '400' or r[0] == 'S' and t['route_type'] != '109': continue
    if r[0] not in 'US' and t['route_type'] == '700' and r[0] == 'M' and any(l[1] == r and l[0] == 't' for l in lines): continue
    t0 = t['departure_time'][0]; TR[r][(tuple(t['stop_id']), tuple(a - t0 for a in t['arrival_time']), tuple(a - t0 for a in t['departure_time']))].append((t0, t['service_id']))
geo = []; 
for k, ref, c, to, p, h in lines:
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; m = np.arange(0, s[-1], 10.); geo.append((s, np.c_[np.interp(m, s, p[:, 0]), np.interp(m, s, p[:, 1])], m))
def places(gi, ids, lim):
    s, q, m = geo[gi]; out, last = [], -15.
    for i in ids:
        d = np.hypot(*(q - SXY[i]).T); ok = np.where((d < lim) & (m > last + 15))[0]
        if not len(ok): out.append(None); continue
        # first run of points that are near enough, and the nearest one in it
        e = ok[0]; f = e
        while f + 1 < len(m) and d[f + 1] < lim: f += 1
        j = e + int(np.argmin(d[e:f + 1])); out.append(float(m[j])); last = m[j]
    return out
res = [dict(st={}, pat=[], d={k: [] for k in 'wfao'}) for _ in lines]; stat = collections.Counter(); byref = collections.defaultdict(list); [byref[l[1]].append(i) for i, l in enumerate(lines)]; lost = collections.Counter()
for ref, P in TR.items():
    for (ids_, ar, de), st in P.items():
        best = None
        for gi in byref.get(ref, []):
            lim = 130 if lines[gi][0] in 'ul' else 55; pl = places(gi, ids_, lim); n = sum(v is not None for v in pl)
            if best is None or n > best[0]: best = (n, gi, pl)
        if best is None: continue
        inb = sum(B[0] < SXY[i][0] < B[2] and B[1] < SXY[i][1] < B[3] for i in ids_); pieces = [(best[1], best[2])]
        if ref in ('S41', 'S42') and best[0] < len(ids_):   # over the seam of the ring: the rest starts again at the beginning
            pl = best[2]; j = max(i for i, v in enumerate(pl) if v is not None) if best[0] else 0; r2 = places(best[1], ids_[j:], 130)
            if sum(v is not None for v in r2) > 1: pieces.append((best[1], [None] * j + r2))
        if best[0] < max(2, inb * .6) and len(pieces) == 1: lost[ref] += len(st); stat['lost'] += len(st); continue
        for gi, pl in pieces:
            I = [i for i, v in enumerate(pl) if v is not None]
            if len(I) < 2: continue
            R_ = res[gi]; idx = []
            for i in I:
                key = None
                for x in R_['st']:
                    if abs(x - pl[i]) < (120 if lines[gi][0] in 'ul' else 45): key = x; break
                if key is None: key = pl[i]; R_['st'][key] = clean(stops[ids_[i]][0])
                idx.append(key)
            if len(set(idx)) < len(idx): J = [j for j in range(len(idx)) if j == 0 or idx[j] != idx[j - 1]]; idx = [idx[j] for j in J]; I = [I[j] for j in J]
            off = ar[I[0]]; a = [ar[i] - off for i in I]; b = [de[i] - off for i in I]; pi = len(R_['pat']); R_['pat'].append([idx, a, b])
            for t0, sv in st:
                for dk, S in SV.items():
                    if sv in S: R_['d'][dk].append((t0 + off, pi)); stat[dk] += 1
print(dict(stat), 'lost', lost.most_common(20))
# ── Writing ──
out, tt = [], []
for (k, ref, c, to, p, h), R_, (s, _, _) in zip(lines, res, geo):
    if not R_['pat'] and k in 'ul': print('no trips', ref, to)
    g = shapely.LineString(p); co = np.asarray(shapely.simplify(g, .35).coords); i = np.searchsorted(s, [shapely.line_locate_point(g, shapely.Point(v)) for v in co]).clip(0, len(s) - 1); keep = set(i) | {0, len(s) - 1}
    for j in range(1, len(h)):
        if (h[j] < 0) != (h[j - 1] < 0): keep |= {j, j - 1}
    ks = sorted(keep)
    if (h != 0).any(): hi = np.interp(np.arange(len(h)), ks, h[ks]); keep |= {j for j in range(1, len(h) - 1) if h[j] >= 0 and abs(hi[j] - h[j]) > .3}; ks = sorted(keep)
    q = np.round(p[ks] * 10).astype(int); dq = np.diff(q, axis=0, prepend=[[0, 0]]); hs = np.round(h[ks] * 10).astype(int); order = sorted(R_['st']); no = {v: n for n, v in enumerate(order)}
    so = [[round(v), R_['st'][v]] for v in order]
    if not so: so = [q_ for l in old if l['r'] == ref and l['k'] == k and l['to'] == to for q_ in l['s']]
    out.append(dict(k=k, r=ref, c=c, to=to, x=dq[:, 0].tolist(), z=dq[:, 1].tolist(), h=(hs.tolist() if (hs != 0).any() else 0), s=so))
    U = 30; key = {}; pats = []; mp = {}
    for n, (idx, a, b) in enumerate(R_['pat']):
        w = ([no[v] for v in idx], [round(v / U) for v in a], [round((y - x) / U) for x, y in zip(a, b)]); kk = json.dumps(w)
        if kk not in key: key[kk] = len(pats); f = w[0]; pats.append([f[0] if f == list(range(f[0], f[0] + len(f))) else f, [w[1][0]] + [y - x for x, y in zip(w[1], w[1][1:])], w[2] if any(w[2]) else 0])
        mp[n] = key[kk]
    D = {}
    for dk, v in R_['d'].items():
        g_ = collections.defaultdict(set); [g_[mp[n]].add(round(t / U)) for t, n in v]; D[dk] = [[n] + (lambda z: [z[0]] + [y - x for x, y in zip(z, z[1:])])(sorted(z)) for n, z in sorted(g_.items())]
    if D['f'] == D['w']: D['f'] = 0
    tt.append(dict(p=pats, **D))
json.dump(out, open(f'{OUT}/lines.json', 'w'), separators=(',', ':'), ensure_ascii=False); json.dump(dict(unit=30, days='wfao', from_='VBB, 6-12 February 2027', L=tt), open(f'{OUT}/timetable.json', 'w'), separators=(',', ':'), ensure_ascii=False)
import os, gzip
for f in ('lines.json', 'timetable.json'): b = open(f'{OUT}/{f}', 'rb').read(); print(f, len(b) // 1024, 'KB', len(gzip.compress(b)) // 1024, 'KB gz')
