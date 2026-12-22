#!/usr/bin/env python3
"""Berlin Life — what stands on the ground of Berlin, one small file per city tile (roadmap step 10 and 11).
  python3 build_places.py <folder with berlin.osm.pbf and the WFS layers (*.json.gz, see LAYERS)>      →  public/assets/city/p/<i>_<j>.json
Sources: OpenStreetMap contributors (ODbL): pitches, playgrounds and their equipment, garden houses, sheds, pools, table tennis, works of art, memorials,
Stolpersteine, building:colour … · Geoportal Berlin (dl-de/zero-2-0): spielplaetze, kleingarten, b_stadtstruktur_differenziert_2024.
File: { k: 10×10 letters, kind of block per 50 m (see BLOCK) · c: [building number, 'rrggbb', …] · p: surfaces [kind, detail, [x, z, …]] · f: pitches [sport, surface, x, z, yaw, length, width, [ring]]
        h: garden houses [x, z, yaw, length, width, kind] · n: things [kind, x, z, yaw, text?] } — decimetres from the middle of the tile, yaw in 1/100 rad (three.js rotation.y)."""
import sys, os, json, gzip, glob, math, struct, collections, re, pickle
import numpy as np, osmium, shapely
from shapely.geometry import Polygon, Point, LineString
from shapely.strtree import STRtree
from pyproj import Transformer
D = sys.argv[1]; here = os.path.dirname(os.path.abspath(__file__)); CITY = os.path.join(here, '../../public/assets/city'); OUT = CITY + '/p'; os.makedirs(OUT, exist_ok=True)
TR = Transformer.from_crs(4326, 25833, always_xy=True); T = 500
# kind of block: ua_stadtstruktur typ → letter used in the game (src/city/Kiez.js)
BLOCK = dict(A='1 2', B='3', C='7 8 10 6', D='11 72', E='9', F='73', V='24 25', G='22 23 21 59', K='37', I='30 31 32 36 41', M='29 33 38 43', S='12 13 44 45 46 47 49 51 60', P='53 54', O='16 17', W='55', L='56 57 98', R='91 92 94 99', Z='27', Y='100')
LET = {n: k for k, v in BLOCK.items() for n in v.split()}

class Tile:
    def __init__(s, f):
        b = gzip.open(f).read() if open(f, 'rb').read(2) == b'\x1f\x8b' else open(f, 'rb').read(); n = struct.unpack('<I', b[:4])[0]; s.m = json.loads(b[4:4 + n]); s.b = b[4 + n:]
    def get(s, k):
        q = s.m['s'].get(k)
        if not q: return np.zeros(0)
        t, n, o, l = q; b = np.frombuffer(s.b[o:o + l], 'u1')
        if t == 'u1': return b.copy()
        h = l >> 1; v = b[:h].astype('i4') | b[h:].astype('i4') << 8
        if t == 'u2': return v
        w = int(t[1]); v = v.reshape(w, n); return np.cumsum(v, 1).astype("i2").T / 40 if n else np.zeros((0, w))
    def nav(s): a = s.get('nav').reshape(500, 500); return np.bitwise_xor.accumulate(a, 0) if s.m.get('v') == 2 else a

PLAY = dict(swing='swing', basketswing='nest', slide='slide', springy='spring', climbingframe='climb', structure='tower', climbingwall='climb', seesaw='seesaw', roundabout='round', spinner='round', playhouse='house', trampoline='tramp', balancebeam='beam', platform='tower', horizontal_bar='bar', ladder='climb', zipwire='zip', sandpit='sand', water='pump', table='table', stepping_stone='stump', climbing_pole='bar', rope_traverse='climb', ropebridge='climb', spring_board='tramp', activitypanel='bar', wobble_bridge='beam', climbing_slope='climb', bridge='beam')
def cls(t):
    """tags → (group, kind, text)"""
    g = t.get
    if g('indoor') == 'yes' or g('disused') == 'yes' or g('level', '0')[0] in '-123456789' or g('location') == 'underground': return None
    if g('playground') in PLAY: return 'n', PLAY[g('playground')], ''
    l, a, h, w, m = g('leisure'), g('amenity'), g('historic'), g('tourism'), g('memorial')
    if l == 'pitch': return 'f', g('sport', ''), g('surface', '')
    if l == 'track' and 'running' in g('sport', 'running') + g('sport', 'athletics'): return 'p', 'track', g('surface', '')
    if l == 'playground': return 'p', 'play', ''
    if l == 'swimming_pool': return 'p', 'pool', ''
    if g('natural') in ('beach', 'sand'): return 'p', 'beach', ''
    if g('man_made') == 'pier' and g('floating') != 'no': return 'p', 'pier', ''
    if g('landuse') == 'construction' or g('building') == 'construction': return 'p', 'site', ''
    if a == 'marketplace': return 'p', 'market', g('opening_hours', '')
    if a == 'fountain': return 'p', 'fountain', ''
    if g('building') in ('allotment_house', 'shed', 'hut', 'greenhouse', 'kiosk', 'garage', 'carport'): return 'h', dict(allotment_house='a', shed='s', hut='a', greenhouse='g', kiosk='k', garage='r', carport='s')[g('building')], ''
    if g('memorial:type') == 'stolperstein' or m == 'stolperstein': return 'n', 'stolper', g('name') or g('memorial:name') or ''
    if w == 'artwork' or m in ('statue', 'sculpture', 'bust', 'stele', 'obelisk', 'stone', 'war_memorial', 'cross', 'memorial', 'denkstein') or h in ('monument', 'cannon', 'locomotive', 'aircraft', 'wayside_cross', 'boundary_stone', 'milestone'):
        k = g('artwork_type') or m or h or ''
        if k in ('mural', 'graffiti', 'painting', 'relief', 'mosaic', 'plaque', 'installation_light', 'print', 'poster'): return None
        k = 'statue' if k == 'statue' else 'bust' if k == 'bust' else 'stele' if k in ('stele', 'obelisk') else 'cross' if 'cross' in k else 'stone' if k in ('stone', 'war_memorial', 'denkstein', 'boundary_stone', 'milestone', 'memorial') else 'art'
        nm = g('name') or ''; who = g('artist_name') or ''; yr = (g('start_date') or '')[:4]; return 'n', k, '|'.join([nm[:60], ' · '.join(x for x in (who[:40], yr) if x)]) if nm else ''
    if l == 'picnic_table': return 'n', 'picnic', ''
    if l == 'fitness_station': return 'n', 'fit', ''
    if l == 'firepit' or a == 'bbq': return 'n', 'fire', ''
    if a == 'hunting_stand': return 'n', 'hide', ''
    if a == 'parcel_locker': return 'n', 'locker', ''
    if g('man_made') == 'flagpole': return 'n', 'flag', ''
    if g('man_made') == 'planter': return 'n', 'planter', ''
    if a == 'drinking_water': return 'n', 'drink', ''
    if g('natural') == 'tree_stump': return 'n', 'stump', ''
    if g('natural') == 'stone' or g('natural') == 'rock': return 'n', 'rock', ''
    return None
class H(osmium.SimpleHandler):
    def __init__(s): super().__init__(); s.N = []; s.A = []; s.C = []; s.L = []
    def node(s, n):
        if len(n.tags):
            c = cls({x.k: x.v for x in n.tags})
            if c: s.N.append((n.location.lon, n.location.lat, *c))
    def way(s, w):
        if w.is_closed() or not len(w.tags): return
        c = cls({x.k: x.v for x in w.tags})
        if c:
            try: s.L.append(([(q.lon, q.lat) for q in w.nodes], *c))
            except osmium.InvalidLocationError: pass
    def area(s, a):
        t = {x.k: x.v for x in a.tags}; b = t.get('building:colour') or t.get('building:color'); c = cls(t)
        if not c and not b: return
        try: R = [[(q.lon, q.lat) for q in o] for o in a.outer_rings()]
        except osmium.InvalidLocationError: return
        for r in R:
            if c: s.A.append((r, *c))
            if b: s.C.append((r, b))
def city(p): a = np.array(p, float).reshape(-1, 2); x, y = TR.transform(a[:, 0], a[:, 1]); return np.c_[x - 392000, 5820000 - y]
CSS = dict(white='f2f0ea', yellow='e3c25a', beige='d9cbaa', red='a8483c', brown='8a6a50', grey='a5a5a2', gray='a5a5a2', green='8fa37c', blue='7f98b0', orange='d48a4c', black='3a3a3c', lightgrey='c9c9c6', lightgray='c9c9c6', darkgrey='6e6e6e', darkgray='6e6e6e', pink='dbaaa8', cream='efe6cc', silver='bfc2c4', maroon='7a3a34', ivory='eee9da', lightyellow='efe3b4', wheat='e6d3a8', tan='cdb38a', orangered='c4553a', lightblue='b3c8d6', darkred='7e2f2a', darkgreen='4f6650', gold='d6b04a', olive='85865a', salmon='dc9c86', bisque='ead6bc', khaki='d8cc98', linen='ece4d8', violet='a08bb0', purple='85689a', turquoise='74aaa6', lightgreen='b5cba0', darkblue='41577a', lightpink='e6c4c0', antiquewhite='ebdfcc', navajowhite='eed7ae', peachpuff='edcfb2', moccasin='ecd9b2', gainsboro='d8d8d6', whitesmoke='efefec', burlywood='d6b68a', sandybrown='dea572', firebrick='9a3c34', sienna='96603f', chocolate='b1703c', peru='c08a56', coral='dc8866', tomato='cf5f48', crimson='a83244', dimgray='66686a', dimgrey='66686a', slategray='77828c', darkslategray='46585a', rosybrown='b8918c', goldenrod='cda54a', darkorange='d07a34', saddlebrown='7c5236', indianred='b8625c', floralwhite='f2ede2', snow='f1efec', seashell='f0e8de', oldlace='efe8da', cornsilk='efe7cc', lemonchiffon='f0eaca', palegoldenrod='e6dfae', steelblue='6c8ba6', cadetblue='7ba0a2', teal='4e8a88', mintcream='ecf1ec', honeydew='e6efe2', lavender='d8d8e4', thistle='d2c2d2', plum='c8a2c4')
def colour(s):
    s = s.strip().lower().split(';')[0].replace(' ', '').replace('_', '')
    if re.fullmatch(r'#[0-9a-f]{6}', s): h = s[1:]
    elif re.fullmatch(r'#[0-9a-f]{3}', s): h = ''.join(c * 2 for c in s[1:])
    else: h = CSS.get(s)
    if not h or not s: return None
    c = np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float)
    if s[0] == '#': l = c.mean(); c = l + (c - l) * .82; c = np.clip(c, 34, 242)   # people type in loud colours; plaster is calmer
    return '%02x%02x%02x' % tuple(int(v) for v in c)
def rect(P):
    """→ centre, yaw (rotation.y, length along local x), length, width"""
    q = np.array(shapely.minimum_rotated_rectangle(P).exterior.coords)[:4] if P.area > .05 else np.array([P.bounds[:2], [P.bounds[2], P.bounds[1]], P.bounds[2:], [P.bounds[0], P.bounds[3]]]); a, b = q[1] - q[0], q[2] - q[1]; la, lb = np.hypot(*a), np.hypot(*b)
    if lb > la: a, la, lb = b, lb, la
    return q.mean(0), -math.atan2(a[1], a[0]), la, lb
def layer(n): return [(shapely.geometry.shape(f['geometry']), f['properties']) for f in json.load(gzip.open(f'{D}/{n}.json.gz')) if f['geometry']]
def loc(g): return shapely.transform(g, lambda a: np.c_[a[:, 0] - 392000, 5820000 - a[:, 1]])

cache = f'{D}/places.pkl'
if os.path.exists(cache): h = pickle.load(open(cache, 'rb'))
else:
    k = H(); k.apply_file(f'{D}/berlin.osm.pbf', locations=True, idx='flex_mem'); h = dict(N=k.N, A=k.A, C=k.C, L=k.L); pickle.dump(h, open(cache, 'wb'))
print({k: len(v) for k, v in h.items()}, flush=True)
F = collections.defaultdict(lambda: collections.defaultdict(list)); tid = lambda x, z: (math.floor(x / T), math.floor(z / T))
poly = lambda r: shapely.make_valid(Polygon(r)); parts = lambda g: [q for q in (getattr(g, 'geoms', None) or [g]) if q.geom_type == 'Polygon' and q.area > .02]
XY = city([(a, b) for a, b, *_ in h['N']])
for (x, z), (_, _, g, k, t) in zip(XY, h['N']):
    if g == 'n': F[tid(x, z)]['n'].append((k, x, z, None, t))
    elif g == 'f' and 'table_tennis' in k: F[tid(x, z)]['n'].append(('tt', x, z, None, ''))
    elif g == 'f' and 'basketball' in k: F[tid(x, z)]['n'].append(('hoop', x, z, None, ''))
    elif g == 'p' and k == 'play': F[tid(x, z)]['play'].append(Point(x, z).buffer(7, 3))
    elif g == 'p' and k == 'fountain': F[tid(x, z)]['p'].append(('fountain', '', Point(x, z).buffer(1.6, 4)))
    elif g == 'p' and k == 'market': F[tid(x, z)]['p'].append(('market', t, Point(x, z).buffer(16, 3)))
for r, g, k, t in h['L']:   # open lines: slides, beams, zip wires, piers
    a = city(r); m = a.mean(0); L = LineString(a) if len(a) > 1 else None
    if L is None: continue
    if g == 'n': d = a[-1] - a[0]; F[tid(*m)]['n'].append((k, *m, -math.atan2(d[1], d[0]), t))
    elif k == 'pier': F[tid(*m)]['p'].append(('pier', '', L.buffer(.9, cap_style='flat')))
for r, g, k, t in h['A']:
    a = city(r)
    for P in parts(poly(a)):
        if P.area > 400000: continue
        c = P.centroid; i = tid(c.x, c.y)
        if g == 'n':
            (cx, cz), yaw, l, w = rect(P)
            if k == 'sand': F[i]['p'].append(('sand', '', P))
            else: F[i]['n'].append((k, cx, cz, yaw, t))
        elif g == 'f':
            if 'table_tennis' in k: (cx, cz), yaw, l, w = rect(P); F[i]['n'].append(('tt', cx, cz, yaw, ''))
            else: F[i]['f'].append((k, t, P))
        elif g == 'h': F[i]['h'].append((k, P))
        elif k == 'play': F[i]['play'].append(P)
        else: F[i]['p'].append((k, t, P))
for g, p in layer('spielplaetze'):
    for P in parts(loc(g)):
        c = P.centroid; i = tid(c.x, c.y)
        if not any(P.intersects(q) for q in F[i]['play']): F[i]['play'].append(P)
col = collections.defaultdict(list)
for r, b in h['C']:
    v = colour(b)
    if v:
        for P in parts(poly(city(r))): c = P.representative_point(); col[tid(c.x, c.y)].append((P, v))
bg = [(q, LET.get(p['typ'], '-')) for g, p in layer('b_stadtstruktur_differenziert_2024') for q in parts(loc(g))]; bt = STRtree([q for q, _ in bg]); bl = [k for _, k in bg]
SP = dict(soccer='s', tennis='t', padel='t', basketball='b', streetball='b', beachvolleyball='v', volleyball='w', athletics='a', running='a', multi='m', handball='s', field_hockey='h', hockey='h', skateboard='k', bmx='k', boules='o', equestrian='e', chess='c', american_football='s', baseball='g', table_soccer='x')
SU = [('g', 'grass'), ('u', 'artificial_turf'), ('c', 'clay'), ('t', 'tartan rubber acrylic decoturf'), ('a', 'asphalt concrete paving_stones paved'), ('s', 'sand'), ('f', 'fine_gravel gravel compacted dirt ground unpaved earth')]
def surf(s, sp): return next((k for k, v in SU if s and s.split(';')[0] in v.split()), dict(t='c', v='s', b='a', a='t', e='s', o='f', k='a', c='a', m='t', w='t').get(sp, 'g'))
rh = lambda x, z, k=0: (lambda s: s - math.floor(s))(math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453)
st = collections.Counter(); files = 0; total = 0
for f in sorted(glob.glob(CITY + '/t2/*.bct')):
    i, j = map(int, os.path.basename(f)[:-4].split('_')); X, Z = (i + .5) * T, (j + .5) * T; tl = Tile(f); nav = tl.nav(); q = F.get((i, j), {}); o = {}
    at = lambda x, z: nav[min(499, max(0, int(z - Z + 250))), min(499, max(0, int(x - X + 250)))]
    ring = lambda P, tol=.12: [int(round(v * 10)) for a in np.array(shapely.simplify(P, tol).exterior.coords)[:-1] - [X, Z] for v in a]
    pts = [Point(X - 225 + 50 * a, Z - 225 + 50 * b) for b in range(10) for a in range(10)]; ks = ['-'] * 100
    for a, b in bt.query(pts, 'within').T: ks[a] = bl[b]
    for a, c in enumerate(ks):
        if c == '-':
            n = bt.query_nearest(pts[a], max_distance=40); ks[a] = bl[n[0]] if len(n) else '-'
    o['k'] = ''.join(ks)
    # façade colours: the building whose outline has its middle inside the OSM outline
    if col.get((i, j)):
        wn, wb, wv = tl.get('wn').astype(int), tl.get('wb').astype(int), tl.get('wv'); s = collections.defaultdict(list); p = 0
        for n, b in zip(wn, wb): s[b].append(wv[p:p + n]); p += n + 1
        bs = sorted(s); ce = [Point(*(np.concatenate(s[b]).mean(0) + [X, Z])) for b in bs]; tr = STRtree(ce); cc = {}
        for P, v in col[i, j]:
            for a in tr.query(P.buffer(.5), 'contains'): cc[bs[a]] = v
        if cc: o['c'] = [x for b in sorted(cc) for x in (int(b), cc[b])]; st['colour'] += len(cc)
    N = []; put = lambda k, x, z, yaw, t='': (N.append([k, int(round((x - X) * 10)), int(round((z - Z) * 10)), int(round((yaw if yaw is not None else rh(x, z) * 6.283) * 100)) % 628] + ([t] if t else [])), st.update([k]))
    S = [p for p in q.get('p', []) if p[0] in ('sand', 'beach')]; PL = q.get('play', []); out = []
    for k, x, z, yaw, t in q.get('n', []):
        if at(x, z) in (3, 4) and k not in ('stolper',): continue
        put(k, x, z, yaw, t)
    dev = [Point(n[1] / 10 + X, n[2] / 10 + Z) for n in N if n[0] in set(PLAY.values())]
    for P in PL:
        if P.area < 25: continue
        c = P.representative_point()
        if at(c.x, c.y) in (3, 4): continue
        out.append(['play', '', ring(P, .3)]); st['playground'] += 1
        if any(P.buffer(2).contains(d) for d in dev): continue
        # nobody has mapped the equipment here: a set that fits the size, always the same for this place
        kinds = ['sand', 'spring', 'slide', 'swing', 'seesaw', 'tower', 'climb', 'nest', 'spring', 'house', 'beam', 'round'][:max(1, min(12, int(P.area / 75)))]; I = P.buffer(-2.2) if P.area > 120 else P; box = P.bounds; put_ = []
        for n, k in enumerate(kinds):
            for a in range(30):
                x, z = box[0] + (box[2] - box[0]) * rh(c.x, c.y, n * 31 + a), box[1] + (box[3] - box[1]) * rh(c.y, c.x, n * 17 + a * 3)
                if I.contains(Point(x, z)) and at(x, z) not in (1, 3, 4) and all(math.hypot(x - u, z - w) > 4.6 for u, w in put_):
                    put_.append((x, z)); rk = rh(x, z, 5) * 6.283
                    if k == 'sand': out.append(['sand', '', ring(Polygon([(x + math.cos(u / 9 * 6.283) * 2.6, z + math.sin(u / 9 * 6.283) * 2.1) for u in range(9)]))])
                    else: put(k, x, z, rk)
                    break
    for k, t, P in q.get('p', []):
        a = P.area
        if k == 'pool' and (a > 2600 or at(P.centroid.x, P.centroid.y) == 3) or k == 'site' and a < 60 or k == 'pier' and a < 2 or k in ('sand', 'beach') and a < 1: continue
        out.append([k, t[:60] if t else (1 if k == 'site' and a > 1500 else 0), ring(P, .4 if a > 2000 else .12)]); st[k] += 1
    if out: o['p'] = out
    f_ = []
    for sp, su, P in q.get('f', []):
        c = P.representative_point()
        if at(c.x, c.y) == 3 or P.area < 12: continue
        ps = [SP.get(x) for x in sp.split(';') if SP.get(x)]; s = ('m' if 's' in ps and 'b' in ps else ps[0]) if ps else 'm' if P.area < 1500 else 's'; (cx, cz), yaw, l, w = rect(P); f_.append([s, surf(su, s), int(round((cx - X) * 10)), int(round((cz - Z) * 10)), int(round(yaw * 1000)), int(round(l * 10)), int(round(w * 10)), ring(P, .15)]); st['pitch ' + s] += 1
    if f_: o['f'] = f_
    H_ = []
    for k, P in q.get('h', []):
        (cx, cz), yaw, l, w = rect(P)
        if at(cx, cz) in (1, 3, 4) or P.area < 1.5 or P.area > 90: continue
        H_.append([int(round((cx - X) * 10)), int(round((cz - Z) * 10)), int(round(yaw * 100)), int(round(l * 10)), int(round(w * 10)), k]); st['house ' + k] += 1
    if H_: o['h'] = H_
    if N: o['n'] = N
    s = json.dumps(o, ensure_ascii=False, separators=(',', ':')); open(f'{OUT}/{i}_{j}.json', 'w').write(s); files += 1; total += len(s)
print(files, 'files', total >> 10, 'KB'); print(sorted(st.items(), key=lambda x: -x[1]))
