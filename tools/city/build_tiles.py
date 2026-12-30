#!/usr/bin/env python3
"""Berlin Life — the whole city as tiles of 500 m.
  python3 build_tiles.py <data folder> <out folder> [km ids … | all | ring]     (pip install numpy shapely opencv-python-headless pyproj)
<data> holds bin/ (lod2bin), flat/ (wfs_pack.py), osmc/ (osm_shard.py), dop/ (orthophotos, 1 m), stations.json, places/.
City metres: x = east − 392000, z = 5820000 − north (UTM 33N), y up, street = 0. Berlin is kept flat.
Per tile i_j (x from 500·i, z from 500·j):  i_j.bct  gzip( u32 n | JSON of n bytes | sections ) and  i_j.webp  ground cover (R grass · G path · B soil/sand, 0.5 m, alpha = water).
Coordinates: int16, 2.5 cm, relative to the middle of the tile, delta coded, low bytes first and then high bytes ('d2')."""
import sys, os, json, gzip, struct, pickle, math, time, traceback, collections
import numpy as np, cv2, shapely
from shapely import Polygon, MultiPolygon, box, STRtree
cv2.setNumThreads(1); np.seterr(all='ignore')
DATA, OUT = sys.argv[1:3]; T = 500.0; Q = 40.0; PX = 4; M = 100      # 2.5 cm · 0.25 m raster · margin
GROUND = {k: ([(shapely.from_wkb(g), n) for g, n in v] if k in ('roads', 'pave') else v) for k, v in pickle.load(open(f'{DATA}/ground.pkl', 'rb')).items() if k not in ('land', 'lights')} if os.path.exists(f'{DATA}/ground.pkl') else None   # build_ber.py: land without a city street map
AMS = {k: v for k, v in np.load(f'{DATA}/years.npz').items()} if os.path.exists(f'{DATA}/years.npz') else None                            # Amsterdam (build_ams.py): storeys and year of every building, from the register
STATIONS = json.load(open(f'{DATA}/stations.json')) if os.path.exists(f'{DATA}/stations.json') else []
class Layer:
    def __init__(s, t):
        d = np.load(f'{DATA}/flat/{t}.npz'); s.xy, s.ring, s.outer, s.feat, s.box, s.a = (d[k] for k in ('xy', 'ring', 'outer', 'feat', 'box', 'a'))
    def hit(s, x0, z0, x1, z1): b = s.box; return np.where((b[:, 2] > x0) & (b[:, 0] < x1) & (b[:, 3] > z0) & (b[:, 1] < z1))[0]
    def rings(s, k): return [(s.xy[s.ring[r]:s.ring[r + 1]].astype(float), bool(s.outer[r])) for r in range(s.feat[k], s.feat[k + 1])]
    def poly(s, k):
        out = []
        for r, o in s.rings(k):
            if len(r) < 3: continue
            if o: out.append([r, []])
            elif out: out[-1][1].append(r)
        return [z for e, h in out for q in [Polygon(e, h)] for z in flat_polys(q if q.is_valid else shapely.make_valid(q))]
LY = {}
def L(t):
    if t not in LY: LY[t] = Layer(t)
    return LY[t]
# ── ALKIS: use, storeys, name per building id; age and type per housing block ──
def alkis():
    if 'alk' not in LY: d = np.load(f'{DATA}/flat/alk.npz'); LY['alk'] = (d['i'], d['g'], d['a'], d['n'])       # made from the WFS pages: uuid, gfk, aog, nam
    return LY['alk']
DEC = {'bis 1900': 1890, '1901-1910': 1905, '1911-1920': 1915, '1921-1930': 1925, '1931-1940': 1935, '1941-1950': 1945, '1951-1960': 1955, '1961-1970': 1965, '1971-1980': 1975, '1981-1990': 1985, '1991-2000': 1995, '2001-2010': 2005, '2011-2015': 2013}
def parts(km):
    f = f'{DATA}/bin/{km[0]}_{km[1]}.bin'
    if not os.path.exists(f): return
    d = open(f, 'rb').read(); p = 0
    while p < len(d):
        i = d[p:p + 16]; fn, rt, ns = struct.unpack_from('<HHH', d, p + 16); p += 22; S = []
        for _ in range(ns):
            t, nr = d[p], d[p + 1]; p += 2; R = []
            for _ in range(nr):
                n, = struct.unpack_from('<H', d, p); p += 2; a = np.frombuffer(d, 'f8', n * 3, p).reshape(-1, 3); p += n * 24; R.append(np.c_[a[:, 0] - 392000.0, a[:, 2], 5820000.0 - a[:, 1]])
            S.append((t, R))
        yield i, fn, rt, S
def style(fn, st, typ, dec, h, area, brick):
    """Façade class: 0 Gründerzeit · 1 between the wars · 2 fifties/sixties · 3 slab estate · 4 new housing · 5 office/glass · 6 hall/industry · 7 house with garden · 8 old public (brick) · 9 shed/garage · 10 church · 11 grand public (stone)."""
    if GROUND and (fn in (2461, 2462, 2465, 3071, 2513) or fn == 2430 and h < 9): return 6
    if GROUND and fn in (1000, 1010, 2000) and not dec: return 7 if h < 9 and area < 400 else 4 if fn != 2000 else 5 if h > 9 else 2   # no list of building periods outside Berlin
    if h < 3.6 and area < 120 or fn in (2463, 2723, 2465) and h < 5: return 9
    if fn in (3041, 3042, 3043, 3044, 3045): return 10
    if fn in (3034, 3030, 3031, 3032, 3033, 3010, 3011, 3012, 3013, 3014, 3015, 3016) and h > 11 and (dec < 1950 or typ in (45, 29, 43)): return 11
    if fn in (3020, 3021, 3022, 3023, 3050, 3051) and (typ == 12 or 0 < dec < 1945): return 8
    if fn in (2020, 2010, 2030, 2070, 2071, 2072): return 5 if dec == 0 or dec > 1960 else 0 if dec < 1920 else 1
    if 2100 <= fn < 2200 or fn in (2520, 2523, 2500, 2700, 2720, 2724, 2740, 2741): return 6
    if typ in (22, 23, 24, 25, 59, 21, 37) and h < 13: return 7
    if fn in (2000, 2050, 2054, 2052) and h < 8: return 6 if area > 500 else 9 if h < 4 else 2
    if dec and dec < 1920: return 0
    if dec and dec < 1946: return 1
    if typ == 9 or (h > 24 and 1960 < dec < 1992): return 3
    if dec and dec < 1972: return 2
    if dec and dec < 1992: return 3 if h > 14 else 2
    if dec: return 4
    if typ in (1, 2, 3, 6): return 0
    if typ in (7, 8): return 0 if 14 < h < 24 else 2
    if typ in (10, 72): return 1
    if typ == 11: return 2
    if typ == 73: return 4
    if typ in (30, 31, 32, 33): return 6
    if typ in (13,): return 2
    if typ in (12, 43, 44, 46, 41): return 8 if h < 26 else 5
    if fn == 1010: return 7 if h < 9 else 2
    return 5 if h > 9 else 2
def style_ams(y, h, area, st, tag, w):
    """The same numbers for Amsterdam, by year of building. The sheets behind 0, 1, 2, 4, 7, 8, 12 and 13 are other ones there (tex_ams): 0 canal house · 8 the nineteenth century · 1 Amsterdam School · 2 after the war · 4 since 1980 · 7 terraced house."""
    if tag in ('church', 'cathedral', 'chapel'): return 10
    if h < 3.6 and area < 120 or tag in ('garage', 'garages', 'shed', 'roof'): return 9
    if tag in ('industrial', 'warehouse', 'hangar', 'train_station', 'greenhouse') and y > 1900: return 6
    home = tag in ('apartments', 'house', 'residential', 'terrace', 'houseboat')
    if area > 1100 and h < 15 and y > 1945 and not home: return 6
    if y < 1855: return 0
    if y < 1915: return 11 if area > 1400 and not home else 8
    if y < 1946: return 1
    if not home and area > 700 and h > 14 or tag in ('office', 'commercial', 'hotel', 'hospital', 'university'): return 5
    if h < 9.2 and area < 170: return 7
    if y < 1980: return 3 if h > 21 else 2
    return 5 if h > 45 and not home else 4
def ear(n): return n
def d2(a):
    """int16 values, delta coded per column, low bytes then high bytes."""
    a = np.asarray(a, np.int64); a = a.reshape(len(a), -1); a = np.clip(a, -32768, 32767); d = np.diff(a, axis=0, prepend=np.zeros((1, a.shape[1]), np.int64)).astype(np.int16).T.ravel().view(np.uint16); return np.r_[(d & 255).astype('u1'), (d >> 8).astype('u1')].tobytes()
class Tile:
    def __init__(s, i, j): s.i, s.j = i, j; s.cx, s.cz = (i + .5) * T, (j + .5) * T; s.sec = {}; s.meta = dict(v=1, i=i, j=j)
    def q(s, p): p = np.asarray(p, float).reshape(-1, 2); return np.round((p - [s.cx, s.cz]) * Q).astype(np.int64)
    def write(s):
        m, blob = dict(s.meta), b''; m['s'] = {}
        for k, (t, n, b) in s.sec.items(): m['s'][k] = [t, n, len(blob), len(b)]; blob += b
        h = json.dumps(m, separators=(',', ':'), ensure_ascii=False).encode(); d = gzip.compress(struct.pack('<I', len(h)) + h + blob, 9); open(f'{OUT}/{s.i}_{s.j}.bct', 'wb').write(d); return len(d)
    def u8(s, k, a): a = np.asarray(a, np.uint8); s.sec[k] = ('u1', len(a.ravel()), a.tobytes())
    def u16(s, k, a): a = np.asarray(a, np.uint16).ravel(); s.sec[k] = ('u2', len(a), np.r_[(a & 255).astype('u1'), (a >> 8).astype('u1')].tobytes())
    def d2(s, k, a, w): a = np.asarray(a).reshape(-1, w); s.sec[k] = (f'd{w}', len(a), d2(a) if len(a) else b'')
# ── Street surfaces: kind → how it is drawn (order = painter's order) ──
ROAD = {'01': 1, '02': 0, '04': 2, '05': 2, '06': 3, '03': 3, '07': 3, '11': 0, '12': 0, '15': 0}
WALK = {'03': 10, '15': 11, '07': 11, '06': 12, '04': 13, '05': 13, '14': 14, '17': 14, '16': 14, '02': 15, '01': 10, '08': 10, '09': 10, '10': 12, '13': 14}
CAR = dict(motorway=12, trunk=11, primary=11, secondary=9, tertiary=7.5, motorway_link=5, trunk_link=5, primary_link=5, secondary_link=5, tertiary_link=5, unclassified=6, residential=5.5, living_street=5, busway=6.5)
SMALL = dict(service=3.4, track=2.6, pedestrian=4.5, footway=2.0, path=1.7, cycleway=2.0, steps=1.8)
def simp(g, tol): g = shapely.simplify(g, tol); return g
def flat_polys(g):
    if g is None or g.is_empty: return []
    if g.geom_type == 'Polygon': return [g]
    return [q for q in getattr(g, 'geoms', []) for q in flat_polys(q)] if g.geom_type != 'LineString' else []
def rail_y(t):
    """Height class of a track: tunnel None, else 0 on the ground, 1 up on a bridge/viaduct, 2 on an embankment."""
    lay = 0
    try: lay = int(float(t.get('layer', '0').split(';')[0]))
    except ValueError: pass
    if t.get('tunnel') in ('yes', 'building_passage', 'covered') or lay < 0 and t.get('tunnel') != 'no': return None
    if t.get('bridge') and t.get('bridge') != 'no': return 1
    return 2 if t.get('embankment') == 'yes' or lay > 0 else 0

def ground(d):
    """Winter photo: lawns, gardens and bare soil are brownish or green, paving is grey or bluish. Shadow says little, so it counts less."""
    f=cv2.GaussianBlur(d,(0,0),.9).astype('f4'); R,G,B=f[...,2],f[...,1],f[...,0]; s=R+G+B+1; ex=(2*G-R-B)/s; rb=(R-B)/s
    w=np.clip((s-90)/120,.04,1); red=np.clip((rb-.19)/.04,0,1); red=np.maximum(red,np.clip(((R-G)/s-.075)/.02,0,1))
    v=np.maximum(np.clip((ex-.018)/.02,0,1),np.clip((rb-.028)/.025,0,1))*(1-red)
    b=lambda a,q:cv2.GaussianBlur(a,(0,0),q); v=b(v*w,2.4)/(b(w,2.4)+1e-6); g=np.clip((v-.42)/.14,0,1)
    sand=np.clip((rb-.1)/.03,0,1)*np.clip((s-400)/60,0,1)*(1-red); sand=np.clip((b(sand,2)-.45)/.2,0,1)
    return ((g*(1-sand))*255).astype('u1'),(sand*255).astype('u1')
def km_job(km):
    t0 = time.time(); e, n = km; X0, Z0 = (e - 392) * 1000.0, (5820 - n - 1) * 1000.0; X1, Z1 = X0 + 1000, Z0 + 1000
    rng = np.random.default_rng(e * 10000 + n); W = int((1000 + 2 * M) * PX); org = np.array([X0 - M, Z0 - M])
    px = lambda p: np.round((np.asarray(p, float).reshape(-1, 2) - org) * PX * 16).astype(np.int32)
    def fill(img, rings, v): cv2.fillPoly(img, [px(r) for r in rings], v, cv2.LINE_8, 4)
    def look(img, p): q = ((np.asarray(p) - org) * PX).astype(int); q = np.clip(q, 0, W - 1); return img[q[..., 1], q[..., 0]]
    bx = (X0 - M, Z0 - M, X1 + M, Z1 + M); kb = box(X0, Z0, X1, Z1)
    # OSM around
    osm = collections.defaultdict(list); seen = set()
    for i in range(int((X0 - M) // 2000), int((X1 + M) // 2000) + 1):
        for j in range(int((Z0 - M) // 2000), int((Z1 + M) // 2000) + 1):
            f = f'{DATA}/osmc/{i}_{j}.pkl'
            if not os.path.exists(f): continue
            for k, v in pickle.load(open(f, 'rb')).items():
                for x in v:
                    if k in ('roads', 'rails'):
                        if x[2] in seen: continue
                        seen.add(x[2])
                        if (x[0].max(0) < [bx[0], bx[1]]).any() or (x[0].min(0) > [bx[2], bx[3]]).any(): continue
                    osm[k].append(x)
    # ── City street map ──
    def layer_polys(t, kinds=None, col=0):
        l = L(t); out = []
        for k in l.hit(*bx):
            v = kinds.get(l.a[k, col], 0 if t == 'cm_fahrbahn' else 10) if isinstance(kinds, dict) else kinds
            for g in l.poly(k): out.append((g, v))
        return out
    road = layer_polys('cm_fahrbahn', ROAD); park = layer_polys('ck_parkflaeche', {**ROAD, '14': 14, '17': 14}); bike = layer_polys('ch_radweg', 16); walk = layer_polys('cl_gehweg', WALK) + layer_polys('by_gehwegueberfahrt', WALK)
    walk += layer_polys('cj_fussgaengerzone', WALK) + layer_polys('ci_oeffentlicher_platz', WALK); strip = layer_polys('cf_trennstreifen', 17) + layer_polys('ce_gruenflaeche', 18); tramb = layer_polys('bz_gleiskoerper_strab', 19)
    near = lambda L_: [(g, k) for g, k in L_ if g.bounds and g.bounds[2] > bx[0] and g.bounds[0] < bx[2] and g.bounds[3] > bx[1] and g.bounds[1] < bx[3]]
    if GROUND: walk += [(q, k) for g, k in near(GROUND['pave']) for q in flat_polys(shapely.clip_by_rect(g, *bx))]
    street = np.zeros((W, W), np.uint8)                                 # 1 road · 2 pavement · 4 other street land
    def ras(L_, bit):
        m = np.zeros((W, W), np.uint8)
        for g, _ in L_:
            for q in flat_polys(g): fill(m, [np.asarray(q.exterior.coords)] + [np.asarray(h.coords) for h in q.interiors], 1)
        street[m > 0] |= bit
    ras(road, 1); ras(park, 1); ras(tramb, 4); ras(strip, 4); ras(bike, 2); ras(walk, 2)
    # Car roads the street map does not have (motorway, private estates, new streets): from OpenStreetMap.
    extra = []
    for p, t, *_ in osm['roads']:
        w = CAR.get(t['highway'])
        if w is None or t.get('tunnel') in ('yes', 'building_passage') or t.get('covered') == 'yes' or t.get('indoor') == 'yes' or len(p) < 2: continue
        q = np.concatenate([np.linspace(a, b, max(2, int(np.hypot(*(b - a)) / 3) + 1)) for a, b in zip(p[:-1], p[1:])]); ins = ((q > org) & (q < org + 1000 + 2 * M)).all(1); q = q[ins]
        if not len(q): continue
        if (look(street, q) & 1).mean() > .35: continue
        try: w = float(t.get('width', '').replace('m', '').replace(',', '.')) if t.get('width') else max(w, 3.2 * float(t.get('lanes', 0) or 0))
        except ValueError: pass
        g = shapely.LineString(p).buffer(min(w, 16) / 2, cap_style='flat', join_style='round', quad_segs=2); extra.append((g, 2 if 'sett' in t.get('surface', '') or 'cobble' in t.get('surface', '') else 0))
    if GROUND: extra += near(GROUND['roads'])
    if extra:
        cov = shapely.union_all([g for g, _ in road + walk + strip + tramb if g.area > 0], grid_size=.02) if road or walk else None
        ex2 = []
        for g, k in extra:
            g = shapely.clip_by_rect(g, *bx)
            if cov is not None and not g.is_empty: g = shapely.difference(g, cov, grid_size=.02)
            ex2 += [(q, k) for q in flat_polys(g) if q.area > 4]
        ras(ex2, 1); extra = ex2
    # ── Buildings ──
    blocks = L('ua_gebaeudealter_baualter'); bl = np.zeros((W // 4, W // 4), np.int32); bt = [(0, 0)]
    for k in blocks.hit(*bx):
        bt.append((int(blocks.a[k, 0] or 0), DEC.get(blocks.a[k, 1], 0))); r = [np.round((q - org) * PX / 4).astype(np.int32) for q, o in blocks.rings(k) if len(q) > 2]
        if r: cv2.fillPoly(bl, r, len(bt) - 1)
    ids, gfk, aog, nam = alkis(); B = []; idr = np.zeros((W, W), np.int32)
    for a in range(e - 1, e + 2):
        for b in range(n - 1, n + 2):
            for bid, fn, rt, S in parts((a, b)):
                G = [r for t, r in S if t == 0]
                if not G: continue
                g0 = max((r[0] for r in G), key=len); lo, hi = g0.min(0), g0.max(0)
                if hi[0] < bx[0] or lo[0] > bx[2] or hi[2] < bx[1] or lo[2] > bx[3]: continue
                if GROUND and any(np.hypot(*((lo + hi)[[0, 2]] / 2 - q)) < 2.5 for q in GROUND['drop']): continue
                base = float(np.median(g0[:, 1])); k = np.searchsorted(ids, bid.rstrip(b'\0')); hit = k < len(ids) and ids[k] == bid.rstrip(b'\0')
                B.append(dict(id=bid, fn=int(gfk[k]) if hit and gfk[k] else fn, st=int(aog[k]) if hit else 0, nam=nam[k].decode('utf8', 'ignore') if hit else '', year=0, tag='', G=G, base=base, S=S, c=(lo + hi)[[0, 2]] / 2))
    # Names of the buildings from OSM with a part that hangs in the air are not needed: a street that runs underneath tells it (below).
    RD = [q for g, _ in road for q in flat_polys(g)]; tr = STRtree(RD) if RD else None
    for k, b in enumerate(B, 1):
        P = []; 
        for r in b['G']:
            try: q = Polygon(r[0][:, [0, 2]], [h[:, [0, 2]] for h in r[1:]]); q = q if q.is_valid else shapely.make_valid(q); P += flat_polys(q)
            except Exception: pass
        b['P'] = P; b['area'] = sum(q.area for q in P); roofs = [r[0][:, 1] - b['base'] for t, r in b['S'] if t == 1]; b['top'] = float(max((r.max() for r in roofs), default=0)); b['eave'] = float(np.median([r.min() for r in roofs])) if roofs else 0
        b['over'] = None
        if tr is not None and b['eave'] > 6.5 and b['area'] > 40:
            for q in P:
                w = tr.query(q, predicate='intersects')
                if len(w):
                    u = shapely.intersection(shapely.union_all([RD[x] for x in w]).buffer(2.2, quad_segs=2), q); u = [z for z in flat_polys(u) if z.area > 26 and z.buffer(-1.6).area > 5]
                    if u: b['over'] = MultiPolygon(u + flat_polys(b['over']) if b['over'] is not None else u)
        if b['top'] >= 2 and b['over'] is None:
            for q in P: fill(idr, [np.asarray(q.exterior.coords)] + [np.asarray(h.coords) for h in q.interiors], k)
        elif b['over'] is not None:
            for q in flat_polys(shapely.unary_union(P).difference(b['over'])): fill(idr, [np.asarray(q.exterior.coords)] + [np.asarray(h.coords) for h in q.interiors], k)
    eaves = np.array([0] + [b['eave'] for b in B], 'f4')
    if AMS is not None:
        for b in B:
            k = np.searchsorted(AMS['i'], b['id'].rstrip(b'\0'))
            if k < len(AMS['i']) and AMS['i'][k] == b['id'].rstrip(b'\0'): b['year'], b['st'] = int(AMS['y'][k]), int(AMS['a'][k])
        for g, tg in osm['builds']:
            for o, hs in g[:1]:
                q = Polygon(o, hs); q = q if q.is_valid else shapely.make_valid(q)
                if q.is_empty: continue
                p = q.representative_point(); k = look(idr, np.array([[p.x, p.y]]))[0]
                if k: B[k - 1]['tag'] = tg.get('building', '') or B[k - 1]['tag']
    dop = {}
    def ortho(p):
        """Median colour of the aerial photo at points."""
        out = []
        for x, z in p:
            a, b = int(392 + x // 1000), int(5820 - z // 1000 - 1); 
            if (a, b) not in dop: f = f'{DATA}/dop/{a}_{b}.jpg'; dop[a, b] = cv2.imread(f)[:, :, ::-1] if os.path.exists(f) else None
            d = dop[a, b]
            if d is not None: out.append(d[min(999, int(z % 1000)), min(999, int(x % 1000))])
        return np.median(out, 0) if out else np.array([112, 104, 98])
    TL = {(i, j): Tile(i, j) for i in (int(X0 // T), int(X0 // T) + 1) for j in (int(Z0 // T), int(Z0 // T) + 1)}
    BD = {k: dict(st=[], tint=[], roof=[], top=[], fl=[], ch=[], cb=[], cy=[], cv=[], ef=[], pn=[], pf=[], pb=[], pv=[]) for k in TL}; far = []; tall = []; wallseg = []; adoor = []
    for k, b in enumerate(B, 1):
        cx, cz = b['c']; tk = (int(cx // T), int(cz // T))
        if tk not in TL or b['top'] < 2 or not b['P']: continue
        t = TL[tk]; D = BD[tk]; typ, dec = bt[look_bl(bl, b['c'], org)]; seed = int(b['id'][-6:].hex(), 16) if b['id'][-6:].strip(b'\0') else k; sty = style(b['fn'], b['st'], typ, dec, b['eave'], b['area'], 0) if AMS is None else style_ams(b['year'], b['eave'], b['area'], b['st'], b['tag'], 0)
        roofs = [r for ty, r in b['S'] if ty == 1]; bi = len(D['st'])
        big = max(roofs, key=lambda r: len(r[0]) and np.ptp(r[0][:, 0]) * np.ptp(r[0][:, 2]))[0][:, [0, 2]]; m = big.mean(0); rc = ortho([m] + [m * .55 + v * .45 for v in big[:8]]).astype(float); lum = rc.mean()
        if lum < 62: rc = rc * (62 / max(lum, 8)); rc = rc * .5 + np.array([92, 86, 82]) * .5
        rc = np.clip(rc * (.92 if lum > 150 else 1.02), 30, 235).astype(int)
        D['st'].append(sty); D['tint'].append(seed & 255); D['roof'].append((rc[0] >> 3) << 11 | (rc[1] >> 2) << 5 | rc[2] >> 3); D['top'].append(int(min(65535, b['top'] * 20))); D['fl'].append(min(255, b['st']))
        def add_poly(p3, f):
            q = t.q(p3[:, [0, 2]]); y = np.round(p3[:, 1] * Q).astype(int); keep = np.r_[True, (np.abs(np.diff(np.c_[q, y], axis=0)).max(1) > 1)]; q, y = q[keep], y[keep]
            if len(q) < 3 or len(q) > 250: return
            D['pn'].append(len(q)); D['pf'].append(f); D['pb'].append(bi); D['pv'].append(np.c_[q, y])
        for r in roofs:
            a = r[0].copy(); a[:, 1] -= b['base']
            if len(r) > 1:                                                 # roof with a light well: cut it open to one ring
                try:
                    u = np.array([1.0, 0, 0]); pl = Polygon(a[:, [0, 2]], [h[:, [0, 2]] for h in r[1:]]); tri = [q for q in shapely.constrained_delaunay_triangles(pl).geoms] if hasattr(shapely, 'constrained_delaunay_triangles') else []
                    A_ = np.c_[a[:, 0], a[:, 2], np.ones(len(a))]; c_, *_ = np.linalg.lstsq(A_, a[:, 1], rcond=None)
                    if tri:
                        for q in tri: v = np.asarray(q.exterior.coords)[:3]; add_poly(np.c_[v[:, 0], v @ c_[:2] + c_[2], v[:, 1]], 0)
                        continue
                except Exception: pass
            add_poly(a, 0)
        # Walls: rectangle up to the lowest corner of the top (windows), the rest is a gable.
        W4 = []
        for ty, r in b['S']:
            if ty != 2: continue
            a = r[0]; y = a[:, 1] - b['base']; h = a[:, [0, 2]]; d = h - h[0]; k0 = int(np.argmax((d ** 2).sum(1))); u = d[k0]; ln = float(np.hypot(*u))
            if ln < .12: continue
            u = u / ln; s_ = d @ u; s0, s1 = s_.min(), s_.max(); ln = s1 - s0
            if ln < .12: continue
            y0 = float(y.min()); lo_ = lambda s: [yy for ss, yy in zip(s_, y) if abs(ss - s) < .05]; yt = min(max(lo_(s0), default=y0), max(lo_(s1), default=y0)); p0, p1 = h[0] + u * s0, h[0] + u * s1
            if y0 > .8: y0b = y0
            else: y0b = 0.0
            v_ = np.roll(a, -1, 0); W4.append([p0, p1, y0b, yt] + ([] if AMS is None else [(float(((a[:, 1] - v_[:, 1]) * (a[:, 2] + v_[:, 2])).sum()), float(((a[:, 0] - v_[:, 0]) * (a[:, 1] + v_[:, 1])).sum()))]))   # Amsterdam: which way the wall itself looks (Newell)
            if y.max() > yt + .15:                                          # gable part
                ab = []; Y = yt
                for i in range(len(y)):
                    p, q = a[i - 1], a[i]; yp, yq = p[1] - b['base'], q[1] - b['base']
                    if (yp > Y) != (yq > Y): f = (Y - yp) / (yq - yp); ab.append(p + (q - p) * f - [0, b['base'], 0])
                    if yq > Y: ab.append(q - [0, b['base'], 0])
                if len(ab) >= 3: add_poly(np.array(ab), 1)
        if b['over'] is not None:                                           # a street runs underneath: open that part, close it from below
            for q in flat_polys(b['over']):
                v = np.asarray(q.exterior.coords)[:-1]; v = v[::-1] if q.exterior.is_ccw else v; add_poly(np.c_[v[:, 0], np.full(len(v), 4.3), v[:, 1]], 2)
            nw = []
            for p0, p1, y0, y1, *n_ in W4:
                if y0 > 4.3 or y1 < 4.4: nw.append([p0, p1, y0, y1, *n_]); continue
                ls = shapely.LineString([p0, p1]); I = shapely.intersection(ls, b['over'].buffer(.05)); 
                if I.length < .4: nw.append([p0, p1, y0, y1, *n_]); continue
                u = (p1 - p0) / np.hypot(*(p1 - p0))
                for part, y in ((I, 4.3), (ls.difference(b['over'].buffer(.05)), y0)):
                    for z in getattr(part, 'geoms', [part]):
                        if z.length > .15: c = np.asarray(z.coords); s = (c - p0) @ u; nw.append([p0 + u * s.min(), p0 + u * s.max(), y, y1, *n_])
            for q in flat_polys(b['over']):                                 # side walls of the passage
                c = np.asarray(q.exterior.coords); edge = shapely.unary_union(b['P']).boundary.buffer(.2)
                for p0, p1 in zip(c[:-1], c[1:]):
                    if np.hypot(*(p1 - p0)) > .3 and not edge.covers(shapely.Point((p0 + p1) / 2)): nw.append([p0, p1, 0.0, 4.3])
            W4 = nw
        if not W4: continue
        P0, P1, Y0, Y1 = (np.array([w[i] for w in W4], float) for i in range(4)); d = P1 - P0; ln = np.hypot(*d.T); nrm = np.c_[-d[:, 1], d[:, 0]] / ln[:, None]; mid = (P0 + P1) / 2
        own = shapely.unary_union(b['P']); ins = shapely.contains_xy(own, *(mid + nrm * .12).T); nrm[ins] *= -1
        if AMS is not None:                                                 # walls between a high and a low part of the same house have the house on both sides: they look where the survey says. Its sign comes from the outer walls
            N3 = np.array([w[4] if len(w) > 4 else (0., 0.) for w in W4]); dot = (N3 * nrm).sum(1); both = ins & shapely.contains_xy(own, *(mid + nrm * .12).T); sg = 1. if (np.sign(dot[~both]) * ln[~both]).sum() >= 0 else -1.; fl_ = both & (dot * sg < 0); nrm[fl_] *= -1; ins = ins ^ fl_
        sw = ~ins                               # outward normal; order the ends so that outside is on the right hand of p0→p1
        P0[sw], P1[sw] = P1[sw].copy(), P0[sw].copy()
        near = look(idr, mid + nrm * .55); ey = eaves[np.clip(near, 0, len(eaves) - 1)]; ey = np.where((near > 0) & (near != k), ey, 0); q1, q2 = P0 * .85 + P1 * .15 + nrm * .55, P0 * .15 + P1 * .85 + nrm * .55
        for q in (q1, q2): nq = look(idr, q); ey = np.minimum(ey, np.where((nq > 0) & (nq != k), eaves[np.clip(nq, 0, len(eaves) - 1)], 0))
        flag = np.ones(len(W4), int); blank = ey > Y0 + 1.2; Y0 = np.where(blank, np.maximum(Y0, ey - .3), Y0); keep = (Y1 - Y0 > .12) & (ln > .12); st_ = np.zeros(len(W4), bool); blocked = np.zeros(len(W4), bool)
        for dist in (1.2, 2.5, 4, 6, 8.5, 11): q = mid + nrm * dist; blocked |= look(idr, q) > 0; st_ |= ~blocked & ((look(street, q) & 3) > 0)
        flag[st_] = 0; flag[blank] = 2
        # Long blind walls at the edge of the plot (Brandmauer): straight, deep and nothing drawn there: only for closed blocks.
        if sty in (0, 1, 2) and b['eave'] > 9:
            for dist in (2.0,): pass
        o = np.where(keep)[0]
        if not len(o): continue
        # Chains of walls that share corner and height.
        left = {}
        A0, A1 = t.q(P0), t.q(P1); y0i, y1i = np.round(Y0 * 20).astype(int), np.round(Y1 * 20).astype(int)
        for w in o: left.setdefault((*A0[w], y0i[w], y1i[w]), []).append(w)
        starts = {(*A1[w], y0i[w], y1i[w]) for w in o}; used = set()
        for w in sorted(o, key=lambda w: (*A0[w], y0i[w], y1i[w]) in starts):
            if w in used: continue
            ch = [w]; used.add(w)
            while len(ch) < 250:
                nx = [q for q in left.get((*A1[ch[-1]], y0i[w], y1i[w]), []) if q not in used]
                if not nx: break
                ch.append(nx[0]); used.add(nx[0])
            # straight on with the same kind of wall: one wall
            pts, fl = [A0[ch[0]]], []
            for q in ch:
                if fl and fl[-1] == flag[q] and len(pts) > 1:
                    u, v = pts[-1] - pts[-2], A1[q] - pts[-1]; cr = abs(u[0] * v[1] - u[1] * v[0]) / (np.hypot(*u) * np.hypot(*v) + 1e-9)
                    if cr < .012 and u @ v > 0: pts[-1] = A1[q]; continue
                pts.append(A1[q]); fl.append(flag[q])
            D['ch'].append(len(fl)); D['cb'].append(bi); D['cy'].append((max(0, y0i[w]), y1i[w])); D['cv'].append(np.array(pts)); D['ef'] += fl
        if AMS is not None and sty not in (9, 6):                            # a front door per house, on its longest wall along the street
            w = max((w for w in o if flag[w] == 0 and Y0[w] < .5 and ln[w] > 2.5), key=lambda w: ln[w], default=None)
            if w is not None: adoor.append(P0[w] + (P1[w] - P0[w]) * min(.5, 1.1 / ln[w]) + nrm[w] * .05)
        for w in o:
            if Y0[w] < 2.2: wallseg.append((P0[w], P1[w]))
        if b['top'] > 3.5 and b['area'] > 30:
            for q in b['P']: far.append((q, b['eave'] * .45 + b['top'] * .55, rc, sty))
        if b['top'] > 42: tall += [(q, b['top'], rc, sty) for q in b['P']]
    # ── Ground cover ──
    GW = 2000; gc = np.zeros((GW * 1, GW * 1, 4), np.uint8); gpx = lambda p: np.round((np.asarray(p, float) - [X0, Z0]) * 2 * 16 - 8).astype(np.int32)
    def cover(rings, ch, v=255):
        """Anti-aliased mask of a polygon and the window it lies in."""
        r = [gpx(q) for q in rings if len(q) > 2]
        if not r: return None
        a, b = np.clip(r[0].min(0) // 16 - 2, 0, GW), np.clip(r[0].max(0) // 16 + 3, 0, GW)
        if (b <= a).any(): return None
        m = np.zeros((b[1] - a[1], b[0] - a[0]), np.uint8); cv2.fillPoly(m, [q - (a * 16).astype(np.int32) for q in r], 255, cv2.LINE_AA, 4); return m, a
    def paint(m, ch):
        if m is None: return
        if not isinstance(m, tuple): m = (m, (0, 0))
        m, (a, b) = m; g = gc[b:b + m.shape[0], a:a + m.shape[1]]; k = 255 - m
        for c in range(4):
            v = cv2.multiply(g[:, :, c], k, scale=1 / 255); g[:, :, c] = cv2.add(v, m) if c == ch else v
    # yards: garden green in open estates, paving in closed blocks
    gt = np.zeros((GW, GW), np.uint8); sel = np.array([0] + [255 if t_ in (3, 9, 10, 11, 21, 22, 23, 24, 25, 27, 36, 37, 46, 47, 53, 54, 55, 56, 57, 59, 72, 73, 13, 12, 44, 45, 49) else 90 if t_ in (7, 8) else 0 for t_, _ in bt[1:]], np.uint8)
    big = cv2.resize(bl[M:M + 1000, M:M + 1000].astype(np.float32), (GW, GW), interpolation=cv2.INTER_NEAREST).astype(int); paint(sel[big], 0)
    ph = cv2.imread(f'{DATA}/dop/{e}_{n}.jpg')                          # what the aerial photo shows between the houses
    if ph is not None:
        for c, m_ in zip((0, 2), ground(ph)): m_ = cv2.resize(m_, (GW, GW), interpolation=cv2.INTER_LINEAR); gc[:, :, c] = np.maximum(gc[:, :, c], m_)
    AC = dict(grass=0, park=0, garden=0, meadow=0, village_green=0, cemetery=0, allotments=0, grassland=0, recreation_ground=0, golf_course=0, dog_park=0, flowerbed=0, greenfield=0, orchard=0, wood=0, forest=0, scrub=0, heath=0, wetland=0, farmland=2, playground=2, sand=2, beach=2, brownfield=2, construction=2, railway=2, pitch=0)
    A = [(g, lu, nm) for g, lu, nm in osm['areas']]; order = sorted(A, key=lambda x: (x[1] in ('water', 'bridge'), -sum(np.ptp(o[:, 0]) * np.ptp(o[:, 1]) for o, _ in x[0]))); woods = []; waters = []
    for g, lu, nm in order:
        for o, hs in g:
            if (o.max(0) < [X0, Z0]).any() or (o.min(0) > [X1, Z1]).any(): continue
            if lu == 'water': waters.append((o, hs)); paint(cover([o] + hs, 3), 3)
            elif lu == 'bridge': continue
            elif lu in AC: paint(cover([o] + hs, AC[lu]), AC[lu])
            if lu in ('wood', 'forest'): woods.append((o, hs))
    lay = [np.zeros((GW, GW), np.uint8) for _ in range(3)]                  # tracks · paved lanes · paths
    for p, t_, *_ in osm['rails']:
        if rail_y(t_) in (0, 2) and t_['railway'] != 'tram': cv2.polylines(lay[0], [gpx(p)], False, 255, 9, cv2.LINE_AA, 4)
    for p, t_, *_ in osm['roads']:
        w = SMALL.get(t_['highway'])
        if w is None or t_.get('tunnel') or t_.get('indoor') == 'yes' or t_.get('area') == 'yes' or t_.get('layer', '0').startswith('-') or t_.get('footway') == 'crossing': continue
        cv2.polylines(lay[1 if t_['highway'] == 'service' else 2], [gpx(p)], False, 255, max(2, round(w * 2)), cv2.LINE_AA, 4)
    paint(lay[0], 2); paint(lay[2], 1); paint(lay[1], None)
    # a paved rim along the houses
    bm = cv2.resize((idr[M * PX:-M * PX, M * PX:-M * PX] > 0).astype(np.uint8) * 255, (GW, GW), interpolation=cv2.INTER_AREA); rim = cv2.GaussianBlur(cv2.dilate(bm, np.ones((3, 3), np.uint8)), (0, 0), 1.2)
    for c in (0, 2): gc[:, :, c] = cv2.multiply(gc[:, :, c], 255 - rim, scale=1 / 255)
    # ── What you stand on (1 m): 0 yard · 1 road · 2 pavement · 3 building · 4 water · 5 green · 6 path ──
    s1 = street[M * PX + 2:-M * PX:4, M * PX + 2:-M * PX:4]; b1 = idr[M * PX + 2:-M * PX:4, M * PX + 2:-M * PX:4]; g1 = gc[::2, ::2]; nav = np.zeros((1000, 1000), np.uint8)
    nav[g1[..., 0] > 127] = 5; nav[g1[..., 1] > 127] = 6; nav[g1[..., 3] > 127] = 4; nav[(s1 & 4) > 0] = 5; nav[(s1 & 1) > 0] = 1; nav[(s1 & 2) > 0] = 2; nav[b1 > 0] = 3
    if GROUND: cv2.fillPoly(nav, [np.round(np.array(q) - [X0, Z0]).astype(np.int32) for q in GROUND['solid']], 3)
    # ── Per tile ──
    ptl = lambda t: (t.cx - 250, t.cz - 250, t.cx + 250, t.cz + 250)
    inside = lambda t, p: (p[:, 0] >= t.cx - 250) & (p[:, 0] < t.cx + 250) & (p[:, 1] >= t.cz - 250) & (p[:, 1] < t.cz + 250)
    roadu = {}
    for key, t in TL.items():
        r = ptl(t); tb = box(*r); byk = collections.defaultdict(list)
        for G in (road, park, extra, bike, walk, strip, tramb):
            for g, k in G:
                b = g.bounds
                if not b or b[2] < r[0] or b[0] > r[2] or b[3] < r[1] or b[1] > r[3]: continue
                if G is park and k < 4: k += 4
                byk[k].append(g)
        SN, SK, SR, SV = [], [], [], []; car = []
        for k in sorted(byk):
            try: u = shapely.union_all(byk[k], grid_size=.025)
            except Exception: u = shapely.unary_union([shapely.make_valid(g).buffer(0) for g in byk[k]])
            if k < 10: car.append(u)
            u = shapely.clip_by_rect(simp(u, .05), *r)
            for q in flat_polys(u):
                if q.area < .4: continue
                R_ = [np.asarray(q.exterior.coords)[:-1]] + [np.asarray(h.coords)[:-1] for h in q.interiors if Polygon(h).area > .3]
                if len(R_) > 250: R_ = R_[:250]
                SK.append(k); SN.append(len(R_)); SR += [len(x) for x in R_]; SV += [t.q(x) for x in R_]
        t.u8('sk', SK); t.u8('sn', SN); t.u16('sr', SR); t.d2('sv', np.concatenate(SV) if SV else np.zeros((0, 2)), 2)
        # Kerbs: the edge of everything cars drive on; pavement on the outside.
        KN, KV = [], []
        if car:
            cu = shapely.union_all(car, grid_size=.05).buffer(.12, quad_segs=1, join_style='mitre').buffer(-.12, quad_segs=1, join_style='mitre'); roadu[key] = cu
            for q in flat_polys(cu):
                for h in [q.exterior, *q.interiors]:
                    if h.length < 3: continue
                    c = np.asarray(shapely.simplify(shapely.LineString(h.coords), .06).coords); ccw = Polygon(h).exterior.is_ccw if h is q.exterior else not Polygon(h).exterior.is_ccw; c = c if ccw else c[::-1]   # road on the left
                    d = np.diff(c, axis=0); l = np.hypot(*d.T); nr = np.c_[d[:, 1], -d[:, 0]] / np.maximum(l, 1e-6)[:, None]; m = (c[:-1] + c[1:]) / 2; ok = ((look(street, m + nr * .5) & 6) > 0) & inside(t, m); i = 0
                    while i < len(ok):
                        if not ok[i]: i += 1; continue
                        j_ = i
                        while j_ < len(ok) and ok[j_] and j_ - i < 240: j_ += 1
                        KN.append(j_ - i + 1); KV.append(t.q(c[i:j_ + 1])); i = j_
        t.u8('kn', KN); t.d2('kv', np.concatenate(KV) if KV else np.zeros((0, 2)), 2)
        # Paint on the road
        l = L('be_fahrbahnmarkierunglinie'); LK, LN, LV = [], [], []
        for k in l.hit(*r):
            c = l.a[k, 0]; kind = {'5': 1, '1': 2, '9': 2, '3': 3, '8': 4}.get(c, 0)   # 0 line · 1 pedestrian crossing (short dashes) · 2 lane line (dashes) · 3 stop line · 4 edge of a cycle track
            for q, _ in l.rings(k):
                if len(q) < 2 or not inside(t, q.mean(0)[None])[0]: continue
                q = np.asarray(shapely.simplify(shapely.LineString(q), .05).coords)[:250]; LK.append(kind); LN.append(len(q)); LV.append(t.q(q))
        t.u8('lk', LK); t.u8('ln', LN); t.d2('lv', np.concatenate(LV) if LV else np.zeros((0, 2)), 2)
        l = L('bp_fahrbahnmarkierung_flaeche'); PN, PV = [], []
        for k in l.hit(*r):
            for q, o in l.rings(k):
                if o and 3 <= len(q) < 250 and inside(t, q.mean(0)[None])[0]: PN.append(len(q)); PV.append(t.q(q))
        t.u8('zn', PN); t.d2('zv', np.concatenate(PV) if PV else np.zeros((0, 2)), 2)
        # Buildings
        D = BD[key]; t.u8('bs', D['st']); t.u8('bt', D['tint']); t.u16('br', D['roof']); t.u16('bh', D['top']); t.u8('bf', D['fl']); t.u8('wn', D['ch']); t.u16('wb', D['cb']); t.u16('wy', np.array(D['cy']).reshape(-1, 2).T.ravel() if D['cy'] else []); t.d2('wv', np.concatenate(D['cv']) if D['cv'] else np.zeros((0, 2)), 2); t.u8('wf', D['ef'])
        t.u8('pn', D['pn']); t.u8('pf', D['pf']); t.u16('pb', D['pb']); t.d2('pv', np.concatenate(D['pv']) if D['pv'] else np.zeros((0, 3)), 3)
        # ── Things with a place ──
        OBJ = []   # kind, x, z, yaw (radians: rotation.y, front = +z)
        def pts(name): l = L(name); k = l.hit(*r); p = l.box[k][:, :2]; return p, l.a[k] if l.a.size else None
        rp = np.argwhere((street[::2, ::2] & 1) > 0) if 0 else None
        def toroad(p):
            """rotation.y with the front (+z) towards the nearest carriageway."""
            best = 0.0
            for d in (1, 2, 3, 4.5, 6, 8, 11):
                a = np.arange(16) * math.pi / 8; q = p + np.c_[np.sin(a), np.cos(a)] * d; h = (look(street, q) & 1) > 0
                if h.any() and not h.all(): v = np.c_[np.sin(a), np.cos(a)][h].mean(0); return math.atan2(v[0], v[1])
            return best
        p, a = pts('beleuchtung')
        for q, x in zip(p, a):
            if 'Betrieb' not in x[3] and 'Provi' not in x[3] or not x[1].isdigit(): continue
            s = int(x[1]); kd = {1005: 0, 1004: 0, 1003: 1, 1052: 2, 1053: 3, 1055: 2, 1054: 3, 1006: 4, 1007: 4, 1008: 4, 1009: 4, 1001: 1, 1010: 1, 1015: 1}.get(s)
            if kd is not None: OBJ.append((kd, *q, toroad(q)))
        for nm_, kd in (('ah_abfallbehaelter_muellbox', 5), ('ak_briefkasten', 6), ('ar1_kabelkasten', 7), ('at_mast_lsa', 8), ('ba_telefonzelle_telefonstele', 9), ('ag_werbesaeule', 10), ('ad_uhr', 12), ('af_wasserpumpen_brunnen', 13), ('as_mast', 18)):
            p, a = pts(nm_)
            for i_, q in enumerate(p): OBJ.append((kd if kd != 8 else 8 if (a is None or not a[i_, 1].strip().isdigit() or int(a[i_, 1]) < 400) else 19, *q, toroad(q)))
        p, a = pts('av_poller')
        for q in p: OBJ.append((11, *q, 0))
        def rects(name):
            l = L(name)
            for k in l.hit(*r):
                for q, o in l.rings(k):
                    if not o or not inside(t, q.mean(0)[None])[0]: continue
                    if len(q) == 2: c = q.mean(0); u = q[1] - q[0]; yield c, u, float(np.hypot(*u)), 0.5, l.a[k] if l.a.size else None; continue
                    if len(q) < 3: continue
                    (c, (w, h), an) = cv2.minAreaRect(q.astype('f4')); u = np.array([math.cos(math.radians(an)), math.sin(math.radians(an))]); 
                    if h > w: w, h = h, w; u = np.array([-u[1], u[0]])
                    yield np.array(c), u, w, h, l.a[k] if l.a.size else None
        def facing(c, u):
            nrm_ = np.array([-u[1], u[0]]) / (np.hypot(*u) + 1e-9); a = toroad(c); v = np.array([math.sin(a), math.cos(a)]); nrm_ = nrm_ if nrm_ @ v >= 0 else -nrm_; return math.atan2(nrm_[0], nrm_[1])
        for c, u, w, h, a in rects('bq_fahrradstaender'):
            u = u / (np.hypot(*u) + 1e-9); n_ = max(1, min(14, int(w / .95)))
            for i_ in range(n_): OBJ.append((14, *(c + u * (i_ - (n_ - 1) / 2) * .95), math.atan2(u[0], u[1])))
        for c, u, w, h, a in rects('bj_sitzbank'): OBJ.append((15, *c, facing(c, u)))
        for c, u, w, h, a in rects('br_fahrgastunterstand'): OBJ.append((16, *c, facing(c, u)))
        for c, u, w, h, a in rects('bu_recycling_container'): OBJ.append((17, *c, facing(c, u)))
        for p_, t_ in osm['stops']:
            if inside(t, p_[None])[0] and t_.get('highway') == 'bus_stop': OBJ.append((20, *p_, toroad(p_)))
        if GROUND: OBJ += [(k, x, z, toroad(np.array([x, z]))) for k, x, z in GROUND['objs'] if abs(x - t.cx) <= 250 and abs(z - t.cz) <= 250]
        O = np.array(OBJ, float).reshape(-1, 4); O = O[inside(t, O[:, 1:3])] if len(O) else O; O = O[np.lexsort((O[:, 2], O[:, 1], O[:, 0]))] if len(O) else O
        t.u8('ok', O[:, 0]); t.d2('ov', t.q(O[:, 1:3]), 2); t.u8('oy', np.round(O[:, 3] / (2 * math.pi) * 256).astype(int) & 255)
        # House doors (surveyed) with the direction of the wall
        p, _ = pts('ao_gebaeudeeingang'); p = p if AMS is None else np.array(adoor, float).reshape(-1, 2); t.d2('dv', t.q(p[inside(t, p)]), 2)
        # Trees: street trees, park trees, and what OpenStreetMap knows in the yards; woods are filled up.
        TR = []
        GEN = dict(Tilia=0, Acer=1, Quercus=2, Platanus=3, Aesculus=4, Betula=5, Pinus=6, Picea=6, Abies=6, Taxus=6, Larix=6, Pseudotsuga=6, Thuja=6, Chamaecyparis=6, Populus=7, Prunus=8, Robinia=1, Fraxinus=1, Ulmus=0, Fagus=2, Carpinus=0)
        for nm_ in ('strassenbaeume', 'anlagenbaeume'):
            p, a = pts(nm_)
            for q, x in zip(p, a):
                fl_ = lambda v: float(v) if v not in ('', 'None') else 0.0
                h, c, um = fl_(x[2]), fl_(x[1]), fl_(x[3]); h = h or min(22, 4 + um * .09) or 9; c = c or max(2.0, min(11, h * .5)); TR.append((*q, min(40, h), min(20, c), GEN.get(x[0], 0)))
        have = np.array([q[:2] for q in TR]).reshape(-1, 2); occ = {(int(x // 3), int(z // 3)) for x, z in have}
        for q in osm['trees']:
            if inside(t, q[None])[0] and not any((int(q[0] // 3) + a, int(q[1] // 3) + b) in occ for a in (-1, 0, 1) for b in (-1, 0, 1)): h = rng.uniform(7, 15); TR.append((*q, h, h * .55, 0)); occ.add((int(q[0] // 3), int(q[1] // 3)))
        for o, hs in woods:
            g = Polygon(o, hs); g = g if g.is_valid else shapely.make_valid(g); g = shapely.clip_by_rect(g, *r)
            if g.is_empty or g.area < 60: continue
            b = g.bounds; n_ = int(min(1800, (b[2] - b[0]) * (b[3] - b[1]) / 55)); q = np.c_[rng.uniform(b[0], b[2], n_), rng.uniform(b[1], b[3], n_)]; q = q[shapely.contains_xy(g, *q.T)]; s_ = look(street, q); q = q[(s_ == 0) & (look(idr, q) == 0)]
            for x in q:
                c = (int(x[0] // 3), int(x[1] // 3))
                if c in occ or any((c[0] + a, c[1] + b_) in occ for a in (-1, 0, 1) for b_ in (-1, 0, 1)): continue
                occ.add(c); h = rng.uniform(12, 22); TR.append((*x, h, rng.uniform(5, 8), 6 if rng.random() < .35 else 2))
        TA = np.array(TR, float).reshape(-1, 5); TA = TA[inside(t, TA[:, :2]) & (look(idr, TA[:, :2]) == 0)] if len(TA) else TA; TA = TA[np.lexsort((TA[:, 1], TA[:, 0] // 25))] if len(TA) else TA
        t.d2('tv', t.q(TA[:, :2]), 2); t.u8('th', np.round(TA[:, 2] * 5)); t.u8('tc', np.round(TA[:, 3] * 10)); t.u8('tg', TA[:, 4])
        # Parking places
        CP = []
        l = L('ck_parkflaeche')
        for c, u, w, h, a in rects('ck_parkflaeche'):
            pass
        for k in l.hit(*r):
            for q, o in l.rings(k):
                if not o or len(q) < 4: continue
                g = Polygon(q); g = g if g.is_valid else g.buffer(0)
                if g.is_empty or g.area < 9: continue
                e_ = np.diff(np.r_[q, q[:1]], axis=0); le = np.hypot(*e_.T); i_ = int(np.argmax(le)); u = e_[i_] / le[i_]; wd = 2 * g.area / g.length; perp = wd > 3.6 or l.a[k, 1] == '2' and wd > 3.2
                nn = np.array([-u[1], u[0]]); nn = nn if g.contains(shapely.Point(*(q[i_] + u * le[i_] / 2 + nn * .4))) else -nn; dp = min(5.0, wd * 1.05) / 2 if perp else min(wd * 1.05, 2.4) / 2; step = 2.55 if perp else 5.7
                # follow every long side
                for i2 in ([i_] if perp else [x for x in np.argsort(-le)[:1]]):
                    s = step / 2 + .2
                    while s < le[i2] - step / 2:
                        c = q[i2] + u * s + nn * dp; s += step
                        if g.buffer(.25).contains(shapely.Point(*c)): v = nn if perp else u * (1 if (street_side(c, u, look, street)) else -1); CP.append((*c, math.atan2(v[1], v[0])))
        if GROUND: CP += [c for c in GROUND['cars'] if abs(c[0] - t.cx) <= 250 and abs(c[1] - t.cz) <= 250]
        C_ = np.array(CP, float).reshape(-1, 3); C_ = C_[inside(t, C_[:, :2])] if len(C_) else C_
        t.d2('cv', t.q(C_[:, :2]), 2); t.u8('ca', np.round(C_[:, 2] / (2 * math.pi) * 256).astype(int) & 255)
        # Walls and fences
        BK, BN, BV = [], [], []
        def bar(kind, q):
            q = np.asarray(q, float)
            if len(q) < 2: return
            g = shapely.clip_by_rect(shapely.LineString(q), *r)
            for z in getattr(g, 'geoms', [g]):
                if z.geom_type == 'LineString' and z.length > .4: c = np.asarray(shapely.simplify(z, .1).coords)[:250]; BK.append(kind); BN.append(len(c)); BV.append(t.q(c))
        for p, k, h in osm['barriers']:
            if GROUND and np.hypot(*(np.asarray(p, float).mean(0) - (6545, 17380))) < 230: continue   # the ramps of the terminal: one level here
            bar({'fence': 0, 'wall': 1, 'city_wall': 1, 'retaining_wall': 1, 'hedge': 2, 'guard_rail': 3}[k], p)
        for nm_, kd in (('bf_gelaender', 3), ('bb_verkehrsschutzgitter', 3), ('bh_mauer', 1)):
            l = L(nm_)
            for k in l.hit(*r):
                for q, o in l.rings(k): bar(kd, q)
        t.u8('fk', BK); t.u8('fn', BN); t.d2('fv', np.concatenate(BV) if BV else np.zeros((0, 2)), 2)
        # Tracks above ground
        RK, RN, RV = [], [], []
        for p, t_, w_, ids_ in osm['rails']:
            y = rail_y(t_)
            if y is None or t_.get('service') == 'yard' and y == 0 and rng.random() < .0: continue
            g = shapely.clip_by_rect(shapely.LineString(p), *r)
            for z in getattr(g, 'geoms', [g]):
                if z.geom_type == 'LineString' and z.length > .5: c = np.asarray(shapely.simplify(z, .08).coords)[:250]; RK.append({'subway': 0, 'light_rail': 1, 'rail': 2, 'tram': 3}[t_['railway']] | y << 2); RN.append(len(c)); RV.append(t.q(c))
        t.u8('rk', RK); t.u8('rn', RN); t.d2('rv', np.concatenate(RV) if RV else np.zeros((0, 2)), 2)
        # Streets as a network (cars, names): class, lanes, one-way, the OSM node at each end
        GR = []; GN = []; GV = []; names = {}
        for p, t_, w_, ids_ in osm['roads']:
            cl = ['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street'].index(t_['highway']) if t_['highway'] in ('motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street') else 8 if t_['highway'].endswith('_link') else 9 if t_['highway'] == 'pedestrian' else None
            if cl is None or t_.get('tunnel') in ('yes',) or not inside(t, p[:1])[0] or len(p) < 2: continue
            try: ln_ = int(float(t_.get('lanes', 0) or 0))
            except ValueError: ln_ = 0
            nm_ = names.setdefault(t_.get('name', ''), len(names)); wd = 0; m = len(p) // 2; mm, dd = (p[m - 1] + p[m]) / 2, p[m] - p[m - 1]; nn = np.array([-dd[1], dd[0]]) / (np.hypot(*dd) + 1e-9)
            for sgn in (1, -1):
                for s in np.arange(.5, 14, .5):
                    if not (look(street, (mm + nn * s * sgn)[None])[0] & 1): break
                    wd += .5
            GR.append([cl, min(15, ln_), 1 if t_.get('oneway') in ('yes', '1') or t_.get('junction') == 'roundabout' else 2 if t_.get('oneway') == '-1' else 0, nm_, round(wd * 2)]); GN.append((len(p), ids_)); GV.append(p)
        t.meta['g'] = GR; t.meta['gi'] = [[x for x in i_] for _, i_ in GN]; t.meta['n'] = list(names); t.d2('gv', t.q(np.concatenate(GV)) if GV else np.zeros((0, 2)), 2)
        # Shops, cafés, sights: the name on the wall it belongs to
        t.meta['p'] = pois(t, osm['pois'], wallseg, inside, look, idr)
        t.meta['a'] = sorted({nm_ for _, lu, nm_ in A if nm_ and lu in ('park', 'water', 'cemetery', 'forest', 'wood')} )[:0]
        # Undersides of railway bridges, platforms
        PL = []
        for g, t_ in osm['platforms']:
            for o, hs in g:
                c = o.mean(0)
                if not inside(t, c[None])[0] or len(o) > 200: continue
                lay = t_.get('layer', '0'); up = lay.replace('.', '').lstrip('-').isdigit() and float(lay) > 0; un = lay.startswith('-') or t_.get('tunnel') == 'yes' or t_.get('location') == 'underground' or t_.get('level', '').startswith('-')
                if un: continue
                PL.append([1 if up else 0, 1 if t_.get('tram') == 'yes' or t_.get('bus') == 'yes' or t_.get('highway') == 'platform' else 0, t_.get('name', '')] + [int(v) for v in t.q(simpring(o)).ravel()])
        t.meta['pl'] = PL
        i0, j0 = int(t.cx - 250 - X0), int(t.cz - 250 - Z0); nv = nav[j0:j0 + 500, i0:i0 + 500]; t.u8('nav', nv)
        g = gc[j0 * 2:j0 * 2 + 1000, i0 * 2:i0 * 2 + 1000].copy()
        # under houses and streets nobody sees the ground: keep it simple so that it packs small
        hid = cv2.erode(cv2.resize((((s1 & 7) > 0) | (b1 > 0)).astype(np.uint8)[j0:j0 + 500, i0:i0 + 500], (1000, 1000), interpolation=cv2.INTER_NEAREST), np.ones((5, 5), np.uint8)) > 0; hid &= g[..., 3] == 0; g[hid] = 0
        g = (g // 36 * 36).astype(np.uint8); g[g > 230] = 255; bgr = g[:, :, [2, 1, 0]]; wat = g[..., 3]; t.meta['water'] = int((wat > 127).any()); bgr[wat > 127] = 0
        # water travels in its own file section as runs (1 m); the edge is drawn from polygons
        cv2.imwrite(f'{OUT}/{key[0]}_{key[1]}.webp', bgr, [cv2.IMWRITE_WEBP_QUALITY, 101])
        WN, WV = [], []
        for o, hs in waters:
            g_ = Polygon(o, hs); g_ = g_ if g_.is_valid else shapely.make_valid(g_)
            for q in flat_polys(shapely.clip_by_rect(simp(g_, .12), *r)):
                if q.area > 2:
                    R_ = [np.asarray(q.exterior.coords)[:-1]] + [np.asarray(h.coords)[:-1] for h in q.interiors][:200]; WN.append([len(x) for x in R_]); WV += [t.q(x) for x in R_]
        t.meta['wr'] = WN; t.d2('wav', np.concatenate(WV) if WV else np.zeros((0, 2)), 2)
        t.bytes = t.write()
    pickle.dump(dict(far=[(shapely.to_wkb(g), h, tuple(int(v) for v in c), s) for g, h, c, s in far], tall=[(shapely.to_wkb(g), h, tuple(int(v) for v in c), s) for g, h, c, s in tall]), open(f'{DATA}/far/{e}_{n}.pkl', 'wb'))
    return km, len(B), round(time.time() - t0, 1), [t.bytes for t in TL.values()], [os.path.getsize(f'{OUT}/{a}_{b}.webp') for a, b in TL]
def simpring(o): c = np.asarray(shapely.simplify(shapely.LineString(np.r_[o, o[:1]]), .1).coords)[:-1]; return c
def look_bl(bl, c, org): q = np.clip(((np.asarray(c) - org)).astype(int), 0, bl.shape[0] - 1); return bl[q[1], q[0]]
def street_side(c, u, look, street): n = np.array([-u[1], u[0]]); return (look(street, (c + n * 4)[None])[0] & 1) > 0       # drive on the right: the carriageway is on the left of a parked car
KIND = dict(restaurant='food', fast_food='food', cafe='cafe', bar='bar', pub='bar', nightclub='bar', biergarten='bar', convenience='spaeti', kiosk='spaeti', supermarket='super', bakery='bakery', pharmacy='pharmacy', library='culture', theatre='culture', cinema='culture', community_centre='culture', arts_centre='culture', events_venue='culture', museum='culture', gallery='culture', place_of_worship='church', hotel='hotel', hostel='hotel', bank='bank')
def pois(t, L_, ws, inside, look, idr):
    out = []; seen = set()
    if not ws: return out
    P0 = np.array([w[0] for w in ws]); P1 = np.array([w[1] for w in ws]); d = P1 - P0; l2 = (d ** 2).sum(1); ln = np.sqrt(l2)
    for p, tg in L_:
        if not inside(t, p[None])[0]: continue
        nm = tg.get('name'); k = next((tg[x] for x in ('shop', 'amenity', 'tourism', 'leisure', 'craft', 'office', 'historic') if x in tg), None)
        if not nm or not k or k in ('bench', 'waste_basket', 'bicycle_parking', 'vending_machine', 'parking_entrance', 'parking', 'atm', 'charging_station', 'post_box', 'clock', 'parking_space', 'recycling', 'toilets', 'telephone', 'bicycle_rental', 'car_sharing', 'taxi', 'artwork', 'information', 'playground', 'memorial', 'garden', 'park', 'pitch', 'company', 'stolperstein', 'grave_yard', 'fountain', 'nature_reserve', 'kindergarten', 'doctors', 'dentist', 'school'): continue
        if (nm, k) in seen: continue
        s = np.clip(((p - P0) * d).sum(1) / l2, 0, 1); q = P0 + d * s[:, None]; D = np.hypot(*(q - p).T) + (ln < 2.4) * 12; i = int(np.argmin(D))
        if D[i] > 14: continue
        m = min(1.6, ln[i] / 2) / ln[i]; s_ = float(np.clip(s[i], m, 1 - m)); c = P0[i] + d[i] * s_; n = np.array([-d[i][1], d[i][0]]) / ln[i]
        n = n if look(idr, (c + n * .5)[None])[0] == 0 else -n
        if look(idr, (c + n * 1.4)[None])[0]: continue
        seen.add((nm, k)); a = t.q(c)[0]; out.append([nm[:40], KIND.get(tg.get('amenity') or '', KIND.get(k, 'shop' if 'shop' in tg else 'other')), int(a[0]), int(a[1]), int(round(math.atan2(n[0], n[1]) / (2 * math.pi) * 256)) & 255, round(min(6.0, ln[i]) * 10)])
    return out
def safe(km):
    try: return km_job(km)
    except Exception: return km, 'ERR', traceback.format_exc()[-900:]
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); os.makedirs(f'{DATA}/far', exist_ok=True); alk = sorted(tuple(map(int, f[:-4].split('_'))) for f in os.listdir(f'{DATA}/bin') if f.endswith('.bin'))
    sel = sys.argv[3:]; J = alk if sel == ['all'] else [k for k in alk if 382 <= k[0] <= 397 and 5813 <= k[1] <= 5824] if sel == ['ring'] else [tuple(map(int, s.split('_'))) for s in sel]
    J = sorted((k for k in J if not os.path.exists(f'{DATA}/far/{k[0]}_{k[1]}.pkl') or sel not in (['all'], ['ring'])), key=lambda k: (k[0] - 390) ** 2 + (k[1] - 5819) ** 2)
    if len(J) < 3:
        for k in J: print(*safe(k), flush=True)
    else:
        from multiprocessing import get_context
        alkis(); [L(t) for t in ('cm_fahrbahn', 'cl_gehweg', 'by_gehwegueberfahrt', 'ck_parkflaeche', 'ch_radweg', 'cj_fussgaengerzone', 'ci_oeffentlicher_platz', 'cf_trennstreifen', 'ce_gruenflaeche', 'bz_gleiskoerper_strab', 'be_fahrbahnmarkierunglinie', 'bp_fahrbahnmarkierung_flaeche', 'av_poller', 'strassenbaeume', 'anlagenbaeume', 'beleuchtung', 'ao_gebaeudeeingang')]
        with get_context('fork').Pool(2, maxtasksperchild=40) as P:
            for i, r in enumerate(P.imap_unordered(safe, J)): print(i, *r, flush=True)
