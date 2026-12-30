"""Berlin Life - the networks the navigation works with (23 Dec 2026). From OpenStreetMap (ODbL). Replaces build_ways.py.
  python3 build_nav.py scan <Berlin.osm.pbf> <ways.pkl>        reads streets, corners (lights, bollards, gates), turn restrictions, water and parks
  python3 build_nav.py car  <ways.pkl> <folder public/assets/city>     -> nav/car.bin   all streets for cars, with directions, speeds, forbidden turns, names
  python3 build_nav.py foot <ways.pkl> <folder public/assets/city>     -> w2/<i>_<j>.bin  streets and paths on foot and by bike, squares of 2 km
Every piece is laid over the ground of the game (picture `nav` in the tiles t2): what runs through a house or water there, or in a tunnel that the game has not got, is left out.
car.bin (gzip): Uint32 length, JSON { n, e, p, r, names, s: { key: [type, count, offset] } }, then the numbers (little endian, bytes of a kind together). Units 0.25 m.
  nx nz   corners (Int32) · ea eb corners of an edge · en points in between · ek class 0 motorway … 7 service, +8 slip road · ef flags: 1 forwards 2 backwards 4 roundabout 8 only for who has to be there
  es km/h · eo how far to the right of the drawn middle you drive (0.1 m) · el lanes in one direction · eg lights forwards | backwards << 4 · em name · px pz points in between (steps from the point before)
  rf rt   forbidden turns: from edge*2+(backwards) to edge*2+(backwards) · wn wx wz wk  water (0) and parks (1): points per ring, steps
w2: Int16 per edge: kind, number of points, x z of every point (first from the corner of the square, then steps)
  kind bits: 1 on foot · 2 by car forwards · 4 by car backwards · 8 by bike · 16 middle of a street · 32 steps · 64 main road · 128 small way for cars · 256 only feet or bikes · 512 bikes only forwards · 1024 bikes only backwards"""
import sys, os, json, gzip, glob, struct, pickle, collections, math, re, numpy as np
Q = 4
CLS = {'motorway': 0, 'trunk': 1, 'primary': 2, 'secondary': 3, 'tertiary': 4, 'unclassified': 5, 'residential': 5, 'road': 5, 'living_street': 6, 'service': 7}
SPEED = [80, 60, 50, 50, 50, 30, 10, 10]; WIDTH = [11, 11, 13, 11.5, 10, 9, 6, 5]
NO = {'no', 'private', 'military', 'agricultural', 'forestry', 'emergency', 'permit', 'residents', 'psv', 'bus', 'employees', 'agricultural;forestry'}; DEST = {'destination', 'customers', 'delivery', 'destination;delivery', 'delivery;destination'}
HARD = {'bollard', 'block', 'jersey_barrier', 'planter', 'log', 'chain', 'fence', 'cycle_barrier', 'kissing_gate', 'full-height_turnstile', 'turnstile', 'step', 'rock', 'stone', 'barrier_board', 'motorcycle_barrier', 'debris', 'wall', 'hedge', 'parking_lock', 'bus_trap', 'sump_buster', 'height_restrictor'}; GATE = {'gate', 'lift_gate', 'swing_gate', 'sliding_gate', 'yes', 'wicket_gate'}

def scan(pbf, out):
    import osmium
    HW = set(CLS) | {k + '_link' for k in ('motorway', 'trunk', 'primary', 'secondary', 'tertiary')} | {'pedestrian', 'footway', 'path', 'cycleway', 'steps', 'track'}
    roads, rest, nodes, areas = [], [], {}, []; d = lambda t: {x.k: x.v for x in t}
    class H(osmium.SimpleHandler):
        def node(s, n):
            if not len(n.tags): return
            t = d(n.tags)
            if t.get('highway') == 'traffic_signals' or t.get('barrier'): nodes[n.id] = t
        def way(s, w):
            t = d(w.tags)
            if t.get('highway') in HW:
                try: roads.append((w.id, t['highway'], t, [(n.ref, n.lon, n.lat) for n in w.nodes]))
                except osmium.InvalidLocationError: pass
        def relation(s, r):
            t = d(r.tags)
            if t.get('type') in ('restriction', 'restriction:motorcar'): rest.append((t, [(m.type, m.ref, m.role) for m in r.members]))
        def area(s, a):
            t = d(a.tags); k = 0 if t.get('natural') == 'water' or t.get('waterway') in ('riverbank', 'dock') else 1 if t.get('leisure') in ('park', 'garden', 'nature_reserve') and 'name' in t or t.get('landuse') in ('forest', 'cemetery', 'allotments') or t.get('natural') == 'wood' else None
            if k is None: return
            for r in a.outer_rings():
                try: areas.append((k, [(n.lon, n.lat) for n in r]))
                except osmium.InvalidLocationError: pass
    H().apply_file(pbf, locations=True, idx='flex_mem'); pickle.dump((roads, nodes, rest, areas), open(out, 'wb'), -1); print(len(roads), 'ways', len(rest), 'restrictions', len(areas), 'areas')

AMS = os.environ.get('CITY') == 'ams'   # Amsterdam (build_ams.md): only `foot`; afterwards join w2/index.json with the one of Berlin
def metres(roads):
    from pyproj import Transformer
    T = Transformer.from_crs(4326, 28992 if AMS else 25833, always_xy=True); ids, lon, lat = {}, [], []
    for w in roads:
        for n, a, b in w[3]:
            if n not in ids: ids[n] = len(lon); lon.append(a); lat.append(b)
    e, n = T.transform(np.array(lon), np.array(lat)); return ids, np.round((e - (182000 if AMS else 392000)) * Q).astype(np.int64), np.round(((488000 if AMS else 5820000) - n) * Q).astype(np.int64)

class Ground:
    """What stands where in the game: 1 road 2 pavement 3 house 4 water 5 green 6 path 0 yard, 255 no tile."""
    def __init__(s, city):
        s.c = city; s.t = {}; js = open(os.path.join(city, '../../../src/districts/manifest.js')).read(); s.open = []
        for m in re.finditer(r'"skip":(\[\[.*?\]\])', js): s.open += [q for q in json.loads(m.group(1)) if len(q) > 3 and q[3] == 1]
        s.open.append([-2082.1, 301.3, 13, 1])
    def tile(s, i, j):
        k = (i, j)
        if k in s.t: return s.t[k]
        f = f'{s.c}/t2/{i}_{j}.bct'; a = None
        if os.path.exists(f):
            b = open(f, 'rb').read(); b = gzip.decompress(b) if b[:2] == b'\x1f\x8b' else b; n, = struct.unpack_from('<I', b); m = json.loads(b[4:4 + n]); _, c, o, l = m['s']['nav']; a = np.frombuffer(b, 'u1', l, 4 + n + o)
            assert len(a) == 250000, (len(a), m['s']['nav']); a = a.reshape(500, 500); a = np.bitwise_xor.accumulate(a, axis=0) if m['v'] == 2 else a   # pack_tiles.py keeps the difference with the row above
            for x, z, r, _ in s.open:
                if abs(x - (i + .5) * 500) < 300 and abs(z - (j + .5) * 500) < 300: X, Z = np.meshgrid(np.arange(500) + i * 500, np.arange(500) + j * 500); a = np.where((a == 3) & (np.hypot(X - x, Z - z) < r * 1.35), 2, a)
        s.t[k] = a; return a
    def at(s, x, z):
        i, j = np.floor(x / 500).astype(int), np.floor(z / 500).astype(int); out = np.full(len(x), 255, 'u1'); key = i * 1000 + j; o = np.argsort(key, kind='stable'); ks, st = np.unique(key[o], return_index=True)
        for k, a, b in zip(ks, st, np.r_[st[1:], len(o)]):
            q = o[a:b]; t = s.tile(int(i[q[0]]), int(j[q[0]]))
            if t is not None: out[q] = t[np.minimum(499, (z[q] - j[q] * 500).astype(int)), np.minimum(499, (x[q] - i[q] * 500).astype(int))]
        return out
    def check(s, L):
        """L = list of polylines (units 0.25 m) -> for each: longest stretch through house or water (m), share of road, share without a tile."""
        n = len(L); bad = np.zeros(n); road = np.zeros(n); gone = np.zeros(n); B = 60000
        for a in range(0, n, B):
            X, Z, I = [], [], []
            for i in range(a, min(n, a + B)):
                p = np.asarray(L[i], float) / Q; g = np.hypot(*np.diff(p, axis=0).T); c = np.r_[0, np.cumsum(g)]; m = max(2, int(c[-1]) + 1); u = np.linspace(0, c[-1], m); X.append(np.interp(u, c, p[:, 0])); Z.append(np.interp(u, c, p[:, 1])); I.append(np.full(m, i))
            I = np.concatenate(I); v = s.at(np.concatenate(X), np.concatenate(Z)); h = (v == 3) | (v == 4); st = np.r_[True, (h[1:] != h[:-1]) | (I[1:] != I[:-1])]; run = np.flatnonzero(st); ln = np.diff(np.r_[run, len(h)]); ok = h[run]; np.maximum.at(bad, I[run][ok], ln[ok]); cnt = np.bincount(I, minlength=n); has = cnt > 0; road[has] += (np.bincount(I, v == 1, n) / np.maximum(1, cnt))[has]; gone[has] += (np.bincount(I, v == 255, n) / np.maximum(1, cnt))[has]
        return bad, road, gone

def kmh(t, c, link):
    v = t.get('maxspeed'); 
    if v and re.fullmatch(r'\d+', v): return min(130, int(v))
    if v == 'none': return 130
    if v == 'walk' or v == 'DE:living_street': return 7
    if v == 'DE:zone30' or v == 'DE:zone:30' or t.get('zone:maxspeed') in ('DE:30', '30'): return 30
    return 40 if link else SPEED[c]

def car(pkl, city):
    roads, nodes, rest, areas = pickle.load(open(pkl, 'rb')); W = []
    for wid, h, t, nd in roads:
        link = h.endswith('_link'); c = CLS.get(h[:-5] if link else h)
        if c is None or len(nd) < 2 or t.get('area') == 'yes' or t.get('indoor') in ('yes', 'highway'): continue
        if c == 7 and t.get('service') not in (None, 'alley', 'delivery'): continue
        acc = t.get('motorcar') or t.get('motor_vehicle') or t.get('vehicle') or t.get('access') or 'yes'
        if acc in NO or t.get('level', '0') not in ('0', '0;1', '0;-1', '-1;0'): continue
        ow = t.get('oneway:motor_vehicle') or t.get('oneway'); r = t.get('junction') in ('roundabout', 'circular'); f = 2 if ow == '-1' else 1 if ow in ('yes', 'true', '1') or r and ow != 'no' or h in ('motorway', 'motorway_link') and ow != 'no' else 3
        W.append((wid, c, link, t, nd, f | (4 if r else 0) | (8 if acc in DEST or c >= 6 else 0)))
    ids, X, Z = metres([(0, 0, 0, w[4]) for w in W]); use = collections.Counter(); stop = set()
    for wid, c, link, t, nd, f in W:
        v = [a[0] for a in nd]; use.update(v); use[v[0]] += 1; use[v[-1]] += 1
        for n in v[1:-1] if v[0] != v[-1] else v:
            q = nodes.get(n); b = q and q.get('barrier')
            if b and (b in HARD or b in GATE) and not any(q.get(k) in ('yes', 'permissive', 'designated', 'destination') for k in ('access', 'motor_vehicle', 'motorcar', 'vehicle')) and (b in HARD or c == 7 or q.get('access') in NO): stop.add(n)
    E = []; new = -1                                              # [node a, node b, points, way, class, link, tags, flags, lights f, lights b]
    for wid, c, link, t, nd, f in W:
        a = 0; v = [q[0] for q in nd]; e0 = None
        for i in range(1, len(v)):
            if i < len(v) - 1 and use[v[i]] < 2 and v[i] not in stop: continue
            s = v[a:i + 1]; a = i; n0, n1 = s[0], s[-1]
            if n0 in stop: n0 = new; new -= 1
            if n1 in stop: n1 = new; new -= 1
            lf = lb = 0
            for k, n in enumerate(s):
                q = nodes.get(n)
                if q and q.get('highway') == 'traffic_signals': d = q.get('traffic_signals:direction') or q.get('direction'); lf += k > 0 and d != 'backward'; lb += k < len(s) - 1 and d != 'forward'
            E.append([n0, n1, [ids[n] for n in s], wid, c, link, t, f, min(lf, 7), min(lb, 7), s[0], s[-1]])
    P = [np.c_[X[e[2]], Z[e[2]]] for e in E]; G = Ground(city); bad, road, gone = G.check(P); keep = []; lost = []; why = collections.Counter()
    for i, e in enumerate(E):
        t = e[6]; tun = t.get('tunnel') in ('yes', 'covered') or t.get('layer', '0').startswith('-') and t.get('tunnel') not in (None, 'no', 'building_passage')
        w = 'no tile' if gone[i] > 0.02 else 'house or water' if bad[i] > 5 else 'tunnel' if tun and road[i] < 0.6 else 'point' if len(P[i]) == 2 and (P[i][0] == P[i][1]).all() else None
        if w: why[w] += 1
        else: keep.append(i)
        if w and w != 'no tile' and e[4] < 7: lost.append((e[4], t.get('name', ''), int(bad[i]), round(float(road[i]), 2), w, (P[i][0] // 4).tolist()))
    print('edges', len(E), 'left out', dict(why)); [print('  ', *q) for q in sorted(lost)] if '-v' in sys.argv else None
    # only what you can get to and away from again (Tarjan, without recursion)
    out = collections.defaultdict(list)
    for i in keep:
        e = E[i]
        if e[7] & 1: out[e[0]].append(e[1])
        if e[7] & 2: out[e[1]].append(e[0])
    idx, low, comp, st, on, k = {}, {}, {}, [], set(), 0
    for s0 in list(out):
        if s0 in idx: continue
        call = [(s0, iter(out[s0]))]; idx[s0] = low[s0] = k; k += 1; st.append(s0); on.add(s0)
        while call:
            v, it = call[-1]
            for w in it:
                if w not in idx: idx[w] = low[w] = k; k += 1; st.append(w); on.add(w); call.append((w, iter(out.get(w, ())))); break
                if w in on: low[v] = min(low[v], idx[w])
            else:
                call.pop()
                if call: low[call[-1][0]] = min(low[call[-1][0]], low[v])
                if low[v] == idx[v]:
                    while True:
                        w = st.pop(); on.discard(w); comp[w] = v
                        if w == v: break
    big = collections.Counter(comp.values()).most_common(2); print('corners that hang together', big); big = big[0][0]; keep = [i for i in keep if comp.get(E[i][0]) == big and comp.get(E[i][1]) == big]
    import shapely
    no, NX, NZ, names, nid = {}, [], [], [''], {'': 0}
    def node(n, x, z):
        if n not in no: no[n] = len(NX); NX.append(int(x)); NZ.append(int(z))
        return no[n]
    A = collections.defaultdict(list); byway = collections.defaultdict(list)
    for q, i in enumerate(keep):
        a, b, _, wid, c, link, t, f, lf, lb, ra, rb = E[i]; p = P[i]
        if len(p) > 2: p = np.asarray(shapely.simplify(shapely.LineString(p), 2.4).coords).round().astype(np.int64)
        A['ea'].append(node(a, *p[0])); A['eb'].append(node(b, *p[-1])); d = np.diff(p, axis=0)[:-1]; o = []
        for dx, dz in d: m = int(max(abs(dx), abs(dz)) // 30000) + 1; o += [(dx // m, dz // m)] * (m - 1) + [(dx - dx // m * (m - 1), dz - dz // m * (m - 1))]
        A['en'].append(len(o)); A['px'] += [int(v[0]) for v in o]; A['pz'] += [int(v[1]) for v in o]; one = f & 3 != 3
        try: lanes = max(1, min(8, int(t.get('lanes', ''))))
        except ValueError: lanes = 0
        try: width = float(t.get('width', ''))
        except ValueError: width = 0
        per = (lanes or (2 if one and c < 3 and not link else 1)) if one else max(1, (lanes or 2) // 2)
        off = (per - 1) / 2 * 3.1 if one else max(1.4, min(4.8, (width or max(WIDTH[c], (lanes or 0) * 3.1)) / 4 + (per - 1) * 0.9))
        nm = t.get('ref') if c == 0 and not link else t.get('name') or t.get('ref') if not link else (t.get('destination') or '').split(';')[0] or t.get('destination:ref') or t.get('name') or ''; nm = nm or ''
        if nm not in nid: nid[nm] = len(names); names.append(nm)
        A['ek'].append(c | (8 if link else 0)); A['ef'].append(f); A['es'].append(kmh(t, c, link)); A['eo'].append(int(round(off * 10))); A['el'].append(per); A['eg'].append(lf | lb << 4); A['em'].append(nid[nm]); byway[wid].append((q, ra, rb, f))
    adj = collections.defaultdict(list)
    for q in range(len(A['ea'])):
        if A['ef'][q] & 1: adj[A['ea'][q]].append(q * 2)
        if A['ef'][q] & 2: adj[A['eb'][q]].append(q * 2 + 1)
    R = set(); skipped = 0
    for t, mem in rest:
        k = t.get('restriction') or t.get('restriction:motorcar'); fr = [m[1] for m in mem if m[2] == 'from']; to = [m[1] for m in mem if m[2] == 'to']; via = [m for m in mem if m[2] == 'via']
        if not k or len(via) != 1 or via[0][0] != 'n' or 'motorcar' in t.get('except', ''): skipped += 1; continue
        v = via[0][1]; into = [q * 2 + (0 if rb == v else 1) for w in fr for q, ra, rb, f in byway.get(w, ()) if (rb == v and f & 1) or (ra == v and f & 2)]; away = [q * 2 + (0 if ra == v else 1) for w in to for q, ra, rb, f in byway.get(w, ()) if (ra == v and f & 1) or (rb == v and f & 2)]
        if not into or not away or v not in no: continue
        for a in into:
            for b in (adj[no[v]] if k.startswith('only_') else away):
                if k.startswith('only_') and b in away: continue
                if k.startswith('only_') or k != 'no_u_turn' or True: R.add((a, b))
    # a corner whose every way out is forbidden would be a trap: then the map is wrong
    for a in {a for a, _ in R}:
        n = A['ea'][a >> 1] if a & 1 else A['eb'][a >> 1]
        if all((a, b) in R for b in adj[n]): R = {q for q in R if q[0] != a}
    R = sorted(R); print('forbidden turns', len(R), 'skipped', skipped)
    from pyproj import Transformer
    T = Transformer.from_crs(4326, 25833, always_xy=True); wn, wx, wz, wk = [], [], [], []
    for k, ring in areas:
        r = np.array(ring); x, z = T.transform(r[:, 0], r[:, 1]); g = shapely.Polygon(np.c_[x - 392000, 5820000 - z])
        if not g.is_valid: g = g.buffer(0)
        if g.area < (1500 if k == 0 else 12000): continue
        for h in getattr(g, 'geoms', [g]):
            if h.is_empty or h.geom_type != 'Polygon': continue
            c = np.asarray(shapely.simplify(h.exterior, 5 if k == 0 else 9).coords).round().astype(int)[:-1]
            if len(c) < 3 or np.abs(c).max() > 32000: continue
            wn.append(len(c)); wk.append(k); d = np.diff(np.r_[[[0, 0]], c], axis=0); wx += d[:, 0].tolist(); wz += d[:, 1].tolist()
    S = {'nx': ('i4', NX), 'nz': ('i4', NZ), 'ea': ('i4', A['ea']), 'eb': ('i4', A['eb']), 'en': ('u2', A['en']), 'ek': ('u1', A['ek']), 'ef': ('u1', A['ef']), 'es': ('u1', A['es']), 'eo': ('u1', A['eo']), 'el': ('u1', A['el']), 'eg': ('u1', A['eg']), 'em': ('u2', A['em']), 'px': ('i2', A['px']), 'pz': ('i2', A['pz']), 'rf': ('i4', [a for a, _ in R]), 'rt': ('i4', [b for _, b in R]), 'wn': ('u2', wn), 'wk': ('u1', wk), 'wx': ('i4', wx), 'wz': ('i4', wz)}
    body = b''; info = {}
    for k, (ty, v) in S.items(): a = np.array(v, '<' + ty); b = a.view('u1').reshape(-1, a.itemsize).T.tobytes(); info[k] = [ty, len(a), len(body)]; body += b
    j = json.dumps({'names': names, 's': info}, ensure_ascii=False, separators=(',', ':')).encode(); os.makedirs(f'{city}/nav', exist_ok=True); z = gzip.compress(struct.pack('<I', len(j)) + j + body, 9); open(f'{city}/nav/car.bin', 'wb').write(z); print('corners', len(NX), 'edges', len(A['ea']), 'names', len(names), 'areas', len(wn), len(z) // 1024, 'KB')

def foot(pkl, city):
    import shapely
    roads, nodes, rest, areas = pickle.load(open(pkl, 'rb')); S = 2000; WNO = ('no', 'private', 'military', 'agricultural', 'forestry', 'customers_only'); BIG = {0: 64, 1: 64, 2: 64, 3: 64}
    def kind(h, t):
        link = h.endswith('_link'); c = CLS.get(h[:-5] if link else h); acc, ft, bk, mv = t.get('access'), t.get('foot'), t.get('bicycle'), t.get('motor_vehicle') or t.get('vehicle'); k = 0
        if t.get('indoor') in ('yes', 'highway') or t.get('level', '0') not in ('0', '0;1', '1;0', '0;-1', '-1;0'): return 0
        if (ft not in WNO if ft else acc not in WNO) and not (h == 'cycleway' and ft not in ('yes', 'designated', 'permissive')) and c != 0: k |= 1
        if c is not None:
            if (mv or acc or 'yes') not in WNO: ow = t.get('oneway'); k |= 4 if ow == '-1' else 2 if ow in ('yes', 'true', '1') or t.get('junction') == 'roundabout' or c == 0 else 6
            k |= BIG.get(c, 128 if c == 7 else 0); k |= 16 if c not in (0, 6, 7) and t.get('footway') is None else 0
        else: k |= 256
        if h == 'steps': return k | 32
        if c != 0 and (bk not in WNO + ('dismount', 'use_sidepath') if bk else (c is not None or h in ('cycleway', 'path', 'track')) and acc not in WNO):
            k |= 8; ow = t.get('oneway:bicycle') or (None if any(str(t.get(q, '')).startswith('opposite') for q in ('cycleway', 'cycleway:left', 'cycleway:right', 'cycleway:both')) else t.get('oneway') or ('yes' if t.get('junction') == 'roundabout' else None)); k |= 512 if ow in ('yes', 'true', '1') else 1024 if ow == '-1' else 0
        return k
    L = [(kind(h, t), t, nd) for _, h, t, nd in roads if len(nd) > 1 and t.get('area') != 'yes']; L = [q for q in L if q[0] & 9]; ids, X, Z = metres([(0, 0, 0, q[2]) for q in L]); use = collections.Counter(); E = []
    for k, t, nd in L: v = [a[0] for a in nd]; use.update(v); use[v[0]] += 1; use[v[-1]] += 1
    for k, t, nd in L:
        v = [q[0] for q in nd]; a = 0
        for i in range(1, len(v)):
            if i < len(v) - 1 and use[v[i]] < 2: continue
            s = [ids[n] for n in v[a:i + 1]]; a = i; p = np.c_[X[s], Z[s]]
            if len(p) == 2 and (p[0] == p[1]).all(): continue
            E.append((k, t, v[a - 0] if 0 else None, p))
    bad, road, gone = Ground(city).check([e[3] for e in E]); why = collections.Counter(); K = []
    for i, (k, t, _, p) in enumerate(E):
        tun = t.get('tunnel') in ('yes', 'covered', 'passage') and t.get('layer', '-1').startswith('-')
        w = 'no tile' if gone[i] > 0.02 else 'house or water' if bad[i] > 3 else 'tunnel' if tun and road[i] < 0.3 and len(p) and np.hypot(*(p[-1] - p[0])) > 160 else None
        if w: why[w] += 1
        else: K.append((k, p))
    print('edges', len(E), 'left out', dict(why)); par = {}
    def root(a):
        while par.setdefault(a, a) != a: par[a] = par[par[a]]; a = par[a]
        return a
    key = lambda q: (int(q[0]), int(q[1]))
    for k, p in K: par[root(key(p[0]))] = root(key(p[-1]))
    size = collections.Counter(root(key(p[0])) for k, p in K); big = size.most_common(3); print('hangs together', [b[1] for b in big]); K = [q for q in K if root(key(q[1][0])) == big[0][0]]; tiles = collections.defaultdict(list)
    for k, p in K:
        if len(p) > 2: p = np.asarray(shapely.simplify(shapely.LineString(p), 3.2).coords).round().astype(np.int64)
        o = [p[0]]
        for c in p[1:]: m = int(np.abs(c - o[-1]).max() // 30000) + 1; b = o[-1]; o += [np.round(b + (c - b) * j / m).astype(np.int64) for j in range(1, m + 1)]
        i0, j0 = int(o[0][0] // (S * Q)), int(o[0][1] // (S * Q)); r = [k, len(o), int(o[0][0] - i0 * S * Q), int(o[0][1] - j0 * S * Q)]
        for b, c in zip(o, o[1:]): r += [int(c[0] - b[0]), int(c[1] - b[1])]
        tiles[(i0, j0)] += r
    out = f'{city}/w2'; os.makedirs(out, exist_ok=True); tot = 0; names = []
    for (i, j), r in tiles.items(): a = np.array(r); assert np.abs(a).max() < 32768; b = gzip.compress(a.astype('<i2').tobytes(), 9); open(f'{out}/{i}_{j}.bin', 'wb').write(b); tot += len(b); names.append(f'{i}_{j}')
    json.dump(sorted(names), open(f'{out}/index.json', 'w'), separators=(',', ':')); print('edges', len(K), 'squares', len(names), tot // 1024, 'KB')

if __name__ == '__main__': {'scan': scan, 'car': car, 'foot': foot}[sys.argv[1]](*sys.argv[2:4])
