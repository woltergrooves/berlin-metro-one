#!/usr/bin/env python3
"""Berlin Life — the land around the airport BER: 52 km² of Brandenburg south of the city, as tiles like all the others (30 Dec 2026, roadmap 30).
  python3 build_ber.py prepare <data>        after osm_extract.py + osm_shard.py; makes the empty layers of the city street map, runways, aprons, pavements, lamps, parked cars
  python3 build_ber.py heights <data> <city> hills: the terrain model of Brandenburg goes into public/assets/city/h where Berlin has no data of its own
  python3 build_ber.py index   <city>        index.json: the new tiles
  python3 build_ber.py places  <data> <city> p/<i>_<j>.json: kind of block per 50 m, from the land use of OpenStreetMap
  python3 build_ber.py pictures <data> <out of build_tiles.py> <city>   the map (m/, map0, names) and the ground from the air (air/, air0)
Sources: buildings LoD2, terrain DGM1, aerial photo DOP20c: © GeoBasis-DE/LGB, dl-de/by-2-0 (data changed) · streets, runways, lamps: © OpenStreetMap contributors, ODbL.
  https://data.geobasis-bb.de/geobasis/daten/{3d_gebaeude/lod2_gml/lod2_33<e>-<n>.zip, dgm/xyz/dgm_33<e>-<n>.zip}, WMS https://isk.geobasis-bb.de/mapproxy/dop20c/service/wms (layer bebb_dop20c)
<data>: bin/ (lod2bin), dg/<e>_<n>.f4 (terrain, 2 m means), dop/, osmc/, Berlin.osm.pbf. Then build_tiles.py <data> <out> <km ids>, build_far.py, pack_tiles.py. The whole order: docs/OPEN-WORLD.md, The airport."""
import sys, os, json, glob, math, pickle, collections, numpy as np, shapely
E0, E1, N0, N1 = 393, 402, 5800, 5806                                          # km squares, both ends included
T = 500
def have(city): return set(json.load(open(f'{city}/index.json'))['t'])
def squares(city=None):
    """The km squares that Berlin has no tile of. A square with only some tiles counts as Berlin."""
    old = {(int(a) // 2, int(b) // 2) for k in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ber_old.json'))) for a, b in [k.split('_')]}
    return [(e, n) for e in range(E0, E1 + 1) for n in range(N0, N1 + 1) if (e - 392, 5820 - n - 1) not in old]
GARAGES = [(6538.1, 17685, 87.9, 56.8, -20), (6511.4, 17611.7, 88.4, 75.9, -20), (6708.9, 17624.5, 213.3, 54, -20), (6721.3, 17495.4, 143.6, 50.8, -20), (6774.2, 17117.1, 162.3, 50.8, -20), (6618.2, 17173.9, 169.7, 50.8, -20)]   # middle, size, degrees
BOX = ((E0 - 392) * 1000 - 200, (5820 - N1 - 1) * 1000 - 200, (E1 - 391) * 1000 + 200, (5820 - N0) * 1000 + 200)
CAR = dict(motorway=12, trunk=11, primary=11, secondary=9, tertiary=7.5, motorway_link=5, trunk_link=5, primary_link=5, secondary_link=5, tertiary_link=5, unclassified=6, residential=5.5, living_street=5)

def prepare(D):
    import osmium
    from pyproj import Transformer
    tr = Transformer.from_crs(4326, 25833, always_xy=True)
    def xy(L): x, y = tr.transform(*np.array(L, float).reshape(-1, 2).T); return np.c_[x - 392000, 5820000 - y]
    os.makedirs(f'{D}/flat', exist_ok=True); os.makedirs(f'{D}/far', exist_ok=True)
    names = 'cm_fahrbahn ck_parkflaeche ch_radweg cl_gehweg by_gehwegueberfahrt cj_fussgaengerzone ci_oeffentlicher_platz cf_trennstreifen ce_gruenflaeche bz_gleiskoerper_strab ua_gebaeudealter_baualter be_fahrbahnmarkierunglinie bp_fahrbahnmarkierung_flaeche beleuchtung ah_abfallbehaelter_muellbox ak_briefkasten ar1_kabelkasten at_mast_lsa ba_telefonzelle_telefonstele ag_werbesaeule ad_uhr af_wasserpumpen_brunnen as_mast av_poller bq_fahrradstaender bj_sitzbank br_fahrgastunterstand bu_recycling_container ao_gebaeudeeingang strassenbaeume anlagenbaeume bf_gelaender bb_verkehrsschutzgitter bh_mauer'.split()
    for n in names: np.savez(f'{D}/flat/{n}.npz', xy=np.zeros((1, 2)) + 1e8, ring=np.array([0, 1]), outer=np.array([1]), feat=np.array([0, 1]), box=np.full((1, 4), 1e8), a=np.full((1, 8), '0'))
    np.savez(f'{D}/flat/alk.npz', i=np.zeros(0, 'S16'), g=np.zeros(0, int), a=np.zeros(0, int), n=np.zeros(0, 'S8'))
    roads, pave, objs, cars, land = [], [], [], [], []; way = []; d = lambda t: {x.k: x.v for x in t}; lights = []
    inbox = lambda p: BOX[0] < p[0] < BOX[2] and BOX[1] < p[1] < BOX[3]; lonlat = (13.36, 52.33, 13.62, 52.42)
    class H(osmium.SimpleHandler):
        def node(s, n):
            if not len(n.tags) or not (lonlat[0] < n.location.lon < lonlat[2] and lonlat[1] < n.location.lat < lonlat[3]): return
            t = d(n.tags); k = None
            if t.get('highway') == 'street_lamp': k = 1
            elif t.get('amenity') == 'waste_basket': k = 5
            elif t.get('amenity') == 'post_box': k = 6
            elif t.get('amenity') == 'bench': k = 15
            elif t.get('amenity') == 'bicycle_parking': k = 14
            elif t.get('highway') == 'traffic_signals': k = None
            if k is not None:
                p = xy([(n.location.lon, n.location.lat)])[0]
                if inbox(p): objs.append((k, *p))
            if t.get('aeroway') == 'navigationaid':
                p = xy([(n.location.lon, n.location.lat)])[0]; lights.append((*np.round(p, 1).tolist(), {k: t[k] for k in t if k.startswith(('airmark', 'navigationaid', 'colour', 'light'))}))
        def way(s, w):
            t = d(w.tags)
            if t.get('aeroway') in ('runway', 'taxiway', 'taxilane', 'stopway') or t.get('highway') in CAR:
                try: p = [(n.lon, n.lat) for n in w.nodes]
                except osmium.InvalidLocationError: return
                if any(lonlat[0] < a < lonlat[2] and lonlat[1] < b < lonlat[3] for a, b in p): way.append((t, xy(p)))
        def area(s, a):
            t = d(a.tags); k = 'apron' if t.get('aeroway') == 'apron' else 'helipad' if t.get('aeroway') == 'helipad' else 'parking' if t.get('amenity') == 'parking' and t.get('parking') in (None, 'surface') and 'building' not in t else 'square' if t.get('highway') in ('pedestrian', 'footway') and (t.get('area') == 'yes' or True) else 'land' if t.get('landuse') or t.get('leisure') == 'park' else 'aero' if t.get('aeroway') == 'aerodrome' else None
            if k is None: return
            try: R = [(xy([(n.lon, n.lat) for n in o]), [xy([(n.lon, n.lat) for n in i]) for i in a.inner_rings(o)]) for o in a.outer_rings()]
            except osmium.InvalidLocationError: return
            for o, hs in R:
                if (o.max(0) < BOX[:2]).any() or (o.min(0) > BOX[2:]).any(): continue
                g = shapely.Polygon(o, hs); g = g if g.is_valid else g.buffer(0); land.append((k, t, g))
    H().apply_file(f'{D}/Berlin.osm.pbf', locations=True, idx='flex_mem')
    for t, p in way:
        g = shapely.LineString(p); a = t.get('aeroway')
        if a == 'runway' or a == 'stopway': w = float(t.get('width', 45)); roads.append((g.buffer(w / 2 + 3.5, cap_style='flat'), 1 if t.get('surface') == 'concrete' else 0))
        elif a: roads.append((g.buffer(12 if a == 'taxiway' else 9, cap_style='flat', join_style='round', quad_segs=3), 1))
    town = [g for t, p in way if t.get('highway') in ('residential', 'tertiary', 'secondary', 'living_street') and t.get('tunnel') != 'yes' for g in [(shapely.LineString(p), CAR[t['highway']])]]
    wide = shapely.union_all([g.buffer(w / 2 + 2.1, quad_segs=2) for g, w in town]); inner = shapely.union_all([shapely.LineString(p).buffer(CAR[t['highway']] / 2, quad_segs=2) for t, p in way if t.get('highway') in CAR])
    sq = [g for k, t, g in land if k == 'square']; pave = [(q, 10) for g in getattr(wide.difference(inner.buffer(.02)), 'geoms', []) for q in [g] if q.area > 6]; pave += [(q, 12) for g in sq for h in [g.difference(inner).difference(wide)] for q in getattr(h, 'geoms', [h]) if q.geom_type == 'Polygon' and q.area > 6]
    field = shapely.union_all([g for k, t, g in land if k == 'apron'] + [g for g, _ in [(shapely.LineString(p).buffer(12), 0) for t, p in way if t.get('aeroway') in ('taxiway', 'taxilane')]]); hall = field.buffer(34, quad_segs=2).buffer(-34, quad_segs=2)
    for q in getattr(hall, 'geoms', [hall]): roads.append((shapely.Polygon(q.exterior, [h for h in q.interiors if shapely.Polygon(h).area > 9000]), 1))   # between the stands the concrete goes on
    for k, t, g in land:
        if k in ('apron', 'helipad'): roads += [(q, 1) for q in getattr(g, 'geoms', [g])]
        if k == 'parking' and g.area > 350 and t.get('access') not in ('private',):
            roads.append((g, 0)); r = np.array(g.minimum_rotated_rectangle.exterior.coords); a, b = r[1] - r[0], r[2] - r[1]; o = r[0]; la, lb = np.hypot(*a), np.hypot(*b)
            if la < lb: o, a, b, la, lb = r[1], b, -a, lb, la
            u, v = a / la, b / lb; rng = np.random.default_rng(int(abs(o[0] * 7 + o[1] * 13))); inn = g.buffer(-1.2)
            for row in np.arange(2.8, lb - 2, 16.4):
                for side in (0, 5.2):
                    for s in np.arange(2, la - 2, 2.62):
                        p = o + u * s + v * (row + side)
                        if rng.random() < (.5 if np.hypot(p[0] - 6535, p[1] - 17383) > 150 else .12) and inn.contains(shapely.Point(p)): d_ = v if side else -v; cars.append((*p, math.atan2(d_[1], d_[0])))
    # What is made by hand (src/districts/ber): the survey block goes (its middle), its ground stays closed. to(X, Z): the axes of the terminal, X along the pier to the north, Z towards the forecourt
    c, q = math.cos(math.radians(110)), math.sin(math.radians(110)); to = lambda X, Z: (6456 + X * c + Z * q, 17412 - X * q + Z * c); rect = lambda x0, x1, z0, z1: [to(x0, z0), to(x1, z0), to(x1, z1), to(x0, z1)]
    slab = lambda x, z, w, d, a: [(x + u * w / 2 * math.cos(math.radians(a)) - v * d / 2 * math.sin(math.radians(a)), z + u * w / 2 * math.sin(math.radians(a)) + v * d / 2 * math.cos(math.radians(a))) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    drop = [(6367, 17452), (6477, 17544), (6387, 17298), (6538, 17684), (6511, 17612), (6711, 17625), (6721, 17495), (6774, 17117), (6617, 17176)] + [(5837.8, 17567.6), (5838.4, 17567.5), (5829.2, 17570.8), (5842.3, 17578.5), (5835.7, 17560.2), (5825.7, 17579.4)]
    solid = [rect(-357, 357, -114, -78), rect(-106, 106, -79, 40), rect(106, 142, -71, 22), rect(-142, -106, -71, 22)] + [slab(*g) for g in GARAGES] + [slab(5836, 17569, 24, 16, 160)]
    pickle.dump(dict(drop=drop, solid=solid, roads=[(shapely.to_wkb(g), k) for g, k in roads], pave=[(shapely.to_wkb(g), k) for g, k in pave], objs=objs, cars=cars, land=[(k, {x: t[x] for x in t if x in ('landuse', 'leisure', 'residential')}, shapely.to_wkb(g)) for k, t, g in land if k in ('land', 'aero')], lights=lights), open(f'{D}/ground.pkl', 'wb'))
    print('roads', len(roads), 'pavements', len(pave), 'things', len(objs), 'cars', len(cars), 'lights', len(lights), collections.Counter(str(sorted(l[2].items())) for l in lights).most_common(14))

def heights(D, city):
    import zlib, cv2
    old = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ber_old.json'))); x0, z0, x1, z1 = -4000, 8000, 12000, 24000; W, H = (x1 - x0) // 4, (z1 - z0) // 4
    A = np.full((H, W), np.nan, 'f4'); O = np.zeros((H, W), 'u1')                                  # 4 m cells
    for f in glob.glob(f'{D}/dg/*.f4'):
        e, n = map(int, os.path.basename(f)[:-3].split('_')); a = np.fromfile(f, '<f4').reshape(500, 500)
        if a.max() < 0: continue
        a[a < -100] = np.nan; X, Z = (e - 392) * 1000, (5820 - n - 1) * 1000; r, c = (Z - z0) // 4, (X - x0) // 4
        with np.errstate(all='ignore'): a = np.nanmean(a.reshape(250, 2, 250, 2), axis=(1, 3))
        if 0 <= r <= H - 250 and 0 <= c <= W - 250: A[r:r + 250, c:c + 250] = a
    for k in old:
        i, j = map(int, k.split('_')); r, c = (j * 500 - z0) // 4, (i * 500 - x0) // 4
        if 0 <= r < H and 0 <= c < W: O[r:r + 125, c:c + 125] = 1
    m = np.isfinite(A); B = np.where(m, A, 0).astype('f4'); w = m.astype('f4'); s = (0, 0); B = cv2.GaussianBlur(B, s, 9) / np.maximum(cv2.GaussianBlur(w, s, 9), 1e-3)          # 36 m: no ditches, no banks of a road that crosses on a bridge
    gx, gz = np.meshgrid(x0 + np.arange(W) * 4 + 2., z0 + np.arange(H) * 4 + 2.); w0 = np.clip((640 - np.hypot(gx - 6470, gz - 17420)) / 290, 0, 1); w0 = w0 * w0 * (3 - 2 * w0); B = B * (1 - w0) + 43.2 * w0          # the terminal, its forecourt and the first aircraft stands lie level
    far = cv2.distanceTransform(1 - O, cv2.DIST_L2, 5) * 4; k = np.clip((far - 40) / 420, 0, 1); k = (k * k * (3 - 2 * k)) * cv2.GaussianBlur(cv2.erode(w, np.ones((61, 61), 'u1')), s, 25)            # Berlin keeps its own heights, 460 m further everything is Brandenburg
    files = 0
    for i in range(x0 // 4000, x1 // 4000):
        for j in range(z0 // 4000, z1 // 4000):
            f = f'{city}/h/{i}_{j}.bin'; q = np.frombuffer(zlib.decompress(open(f, 'rb').read()), '<i2').reshape(251, 251).astype(np.int32); row = ((np.cumsum(q, 0) + 32768) % 65536) - 32768; h = np.cumsum(row, 1) / 100
            gx, gz = np.meshgrid(i * 4000 + np.arange(251) * 16., j * 4000 + np.arange(251) * 16.); mp = lambda a: cv2.remap(a, ((gx - x0) / 4 - .5).astype('f4'), ((gz - z0) / 4 - .5).astype('f4'), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
            K = mp(k.astype('f4'))
            if K.max() < .001: continue
            n = np.round((h * (1 - K) + mp(B) * K) * 100).astype(np.int32); d = n.copy(); d[:, 1:] -= n[:, :-1]; q = d.copy(); q[1:, :] -= d[:-1, :]; open(f, 'wb').write(zlib.compress(q.astype('<i2').tobytes(), 9)); files += 1; print(f'{i}_{j}', 'was', h.min().round(1), h.max().round(1), 'is', n.min() / 100, n.max() / 100, 'largest change', round(float(np.abs(n / 100 - h).max()), 1))
    print(files, 'files')

def index(city):
    j = json.load(open(f'{city}/index.json')); t = sorted(f[:-4] for f in os.listdir(f'{city}/t2') if f.endswith('.bct')); f = sorted(f[:-4] for f in os.listdir(f'{city}/f2') if f.startswith('k')); print('tiles', len(j['t']), '->', len(t), 'skyline', len(j['f']), '->', len(f)); json.dump(dict(j, t=t, f=f), open(f'{city}/index.json', 'w'), separators=(',', ':'))

def places(D, city):
    G = pickle.load(open(f'{D}/ground.pkl', 'rb'))['land']; LET = dict(residential='G', allotments='L', industrial='I', commercial='I', retail='M', garages='I', railway='R', farmland='Y', farmyard='I', meadow='Y', grass='P', forest='W', cemetery='P', orchard='L', recreation_ground='O', village_green='P', construction='Z', brownfield='Z', greenfield='Z', park='P')
    L = []
    for k, t, g in G: g = shapely.from_wkb(g); c = 'S' if k == 'aero' else LET.get(t.get('landuse') or t.get('leisure')); c and L.append((g.area, c, g))
    L.sort(key=lambda q: -q[0]); new = {f'{i}_{j}' for e, m in squares() for i in (2 * (e - 392), 2 * (e - 392) + 1) for j in (2 * (5819 - m), 2 * (5819 - m) + 1)}; n = 0; tr = shapely.STRtree([q[2] for q in L])
    for k in have(city) & new:
        i, j = map(int, k.split('_')); s = ''
        for b in range(10):
            for a in range(10): h = tr.query(shapely.Point(i * 500 + a * 50 + 25, j * 500 + b * 50 + 25), predicate='intersects'); s += L[max(h)][1] if len(h) else '-'
        f = f'{city}/p/{k}.json'; o = json.load(open(f)) if os.path.exists(f) else {}; o['k'] = s; json.dump(o, open(f, 'w'), separators=(',', ':'), ensure_ascii=False); n += 1
    print('places', n)

def air(D, city):
    import cv2
    here = os.path.dirname(os.path.abspath(__file__)); m = json.load(open(f'{city}/map.json'))
    # from the air: 3.1 m a pixel per 4 km, and one picture of everything
    big = cv2.imread(f'{city}/air0.webp').astype('f4'); s0 = 2000 / (m['w'] * 16); N = 1280
    def look(a): f = a.astype('f4') / 255; l = (f @ np.float32([.11, .59, .3]))[..., None]; f = l + (f - l) * 1.06; f = np.clip((f - .045) * 1.05, 0, 1); l = (f @ np.float32([.11, .59, .3]))[..., None]; c = f.max(-1, keepdims=True) - f.min(-1, keepdims=True); k = np.clip((l - .42) / .2, 0, 1) * np.clip((.16 - c) / .08, 0, 1); return f * (1 - k + k * (.42 + (l - .42) * .22) / np.maximum(l, .01)) * 255   # new concrete is white from the air: greyer, like the ground close by
    old = {(int(a) // 2, int(b) // 2) for k in json.load(open(f'{here}/ber_old.json')) for a, b in [k.split('_')]}; four = collections.defaultdict(list)
    for f in os.listdir(f'{D}/dop'):
        e, n = map(int, f[:-4].split('_')); i, j = e - 392, 5819 - n
        if (i, j) not in old: four[i // 4, j // 4].append((i, j, look(cv2.imread(f'{D}/dop/{f}'))))
    for (i, j), L in four.items():
        f = f'{city}/air/{i}_{j}.webp'; px, py, n = (i * 4000 - m['o'][0]) * s0, (j * 4000 - m['o'][1]) * s0, 4000 * s0
        if os.path.exists(f): a = cv2.imread(f).astype('f4')
        else: a = cv2.resize(big[round(py):round(py + n), round(px):round(px + n)], (N, N), interpolation=cv2.INTER_CUBIC)
        for x, z, im in L: a[(z % 4) * 320:(z % 4) * 320 + 320, (x % 4) * 320:(x % 4) * 320 + 320] = cv2.resize(im, (320, 320), interpolation=cv2.INTER_AREA)
        cv2.imwrite(f, np.clip(a, 0, 255).astype('u1'), [cv2.IMWRITE_WEBP_QUALITY, 58])
        for x, z, im in L: X, Y = round((x * 1000 - m['o'][0]) * s0), round((z * 1000 - m['o'][1]) * s0); X1, Y1 = round(((x + 1) * 1000 - m['o'][0]) * s0), round(((z + 1) * 1000 - m['o'][1]) * s0); q = big[Y:Y1, X:X1]; q[:] = cv2.resize(im, (X1 - X, Y1 - Y), interpolation=cv2.INTER_AREA)[:q.shape[0], :q.shape[1]]
    cv2.imwrite(f'{city}/air0.webp', np.clip(big, 0, 255).astype('u1'), [cv2.IMWRITE_WEBP_QUALITY, 74])
    return four

def pictures(D, out, city):
    import cv2
    here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here); keep = sys.argv; sys.argv = ['x', D, out, city]; import build_map as bm; sys.argv = keep
    m = json.load(open(f'{city}/map.json')); names = json.load(open(f'{city}/map_names.json')); sq = squares(); KM = [(e - 392, 5819 - n) for e, n in sq]; new = set(KM); LAND = bm.LAND; B, W = {}, {}
    for k in KM:
        (i, j), im, w, _ = bm.job(k); b = (i // 4, j // 4); y, x = (j % 4) * 250, (i % 4) * 250
        if b not in B:
            f = f'{city}/m/b{b[0]}_{b[1]}.webp'; B[b] = cv2.imread(f) if os.path.exists(f) else np.full((1000, 1000, 3), LAND, 'u1'); f = f'{city}/m/r{b[0]}_{b[1]}.webp'; W[b] = cv2.imread(f)[..., 0] if os.path.exists(f) else np.zeros((1000, 1000), 'u1')
        B[b][y:y + 250, x:x + 250] = im; W[b][y:y + 250, x:x + 250] = w
    A = cv2.imread(f'{city}/map0.webp')
    for (i, j), im in B.items():
        cv2.imwrite(f'{city}/m/b{i}_{j}.webp', im, [cv2.IMWRITE_WEBP_QUALITY, 80]); cv2.imwrite(f'{city}/m/r{i}_{j}.webp', cv2.cvtColor(W[i, j], cv2.COLOR_GRAY2BGR), [cv2.IMWRITE_WEBP_QUALITY, 101]); s = cv2.resize(im, (250, 250), interpolation=cv2.INTER_AREA); X, Y = (i * 4000 - m['o'][0]) // 16, (j * 4000 - m['o'][1]) // 16
        for a, b in KM:
            if (a // 4, b // 4) == (i, j): r, c = (b % 4) * 1000 // 16, (a % 4) * 1000 // 16; r1, c1 = -(-(b % 4 + 1) * 1000 // 16), -(-(a % 4 + 1) * 1000 // 16); A[Y + r:Y + r1, X + c:X + c1] = s[r:r1, c:c1]
    cv2.imwrite(f'{city}/map0.webp', A, [cv2.IMWRITE_WEBP_QUALITY, 82]); m['a'] = m['a'] + sorted({f'{i}_{j}' for i, j in KM} - set(m['a']))
    # names of streets, places and parks
    RANK = dict(primary=0, trunk=0, secondary=0, tertiary=1, residential=2, unclassified=2, living_street=2, pedestrian=2); best, ways, parks = {}, set(), {}; inn = lambda x, z: (int(x // 1000), int(z // 1000)) in new
    for f in {(i // 2, j // 2) for i, j in KM}:
        S = pickle.load(open(f'{D}/osmc/{f[0]}_{f[1]}.pkl', 'rb'))
        for p, t, wid, *_ in S.get('roads', []):
            if wid in ways or 'name' not in t or t['highway'] not in RANK or len(p) < 2: continue
            ways.add(wid); L = np.hypot(*np.diff(p, axis=0).T); q = int(L.argmax()); c = (p[q] + p[q + 1]) / 2; d = p[q + 1] - p[q]; key = (t['name'], int(c[0] // 700), int(c[1] // 700))
            if inn(*c) and L.sum() > 40 and (key not in best or L[q] > best[key][0]): best[key] = (float(L[q]), c, float(np.arctan2(d[1], d[0])), RANK[t['highway']])
        for x in S.get('areas', []):
            if len(x) < 3 or not x[2] or x[1] not in ('park', 'water', 'forest', 'wood', 'cemetery'): continue
            o = max((o for o, _ in x[0]), key=cv2.contourArea); a = float(cv2.contourArea(o)); c = o.mean(0)
            if a > 15000 and inn(*c): parks[x[2], x[1]] = (*c, a)
    ix = {n: i for i, n in enumerate(names['names'])}; seen = {(q[1], q[2]) for q in names['s']}
    for (n, *_), (l, c, a, r) in sorted(best.items()):
        if n not in ix: ix[n] = len(names['names']); names['names'].append(n)
        if (round(float(c[0])), round(float(c[1]))) not in seen: names['s'].append([r, round(float(c[0])), round(float(c[1])), round(a, 2), ix[n]])
    names['s'].sort(key=lambda q: q[0]); have_ = {q[3] for q in m['d']}
    import osmium
    from pyproj import Transformer
    tr = Transformer.from_crs(4326, 25833, always_xy=True); P = []
    class H(osmium.SimpleHandler):
        def node(s, n):
            if n.tags.get('place') in ('suburb', 'village', 'quarter', 'neighbourhood', 'town', 'hamlet') and 'name' in n.tags: P.append((n.location.lon, n.location.lat, n.tags['place'], n.tags['name']))
    H().apply_file(f'{D}/Berlin.osm.pbf')
    for lon, lat, k, n in P:
        x, y = tr.transform(lon, lat); x -= 392000; z = 5820000 - y
        if inn(x, z) and n not in have_: m['d'].append([round(x), round(z), dict(town=0, village=0, suburb=0, quarter=1)[k] if k in ('town', 'village', 'suburb', 'quarter') else 2, n]); print('place', n)
    m['d'].sort(key=lambda q: q[2]); m['p'] += [[round(x), round(z), 1 if lu == 'water' else 0, round(a / 1e4), n] for (n, lu), (x, z, a) in parks.items() if not any(q[4] == n for q in m['p'])]
    four = air(D, city)
    m['b'] = sorted(set(m['b']) | {f'{i}_{j}' for i, j in [*B, *four]})
    for i, j in four:
        if not os.path.exists(f'{city}/m/b{i}_{j}.webp'): cv2.imwrite(f'{city}/m/b{i}_{j}.webp', np.full((1000, 1000, 3), LAND, 'u1'), [cv2.IMWRITE_WEBP_QUALITY, 80]); cv2.imwrite(f'{city}/m/r{i}_{j}.webp', np.zeros((1000, 1000, 3), 'u1'), [cv2.IMWRITE_WEBP_QUALITY, 101])
    json.dump(names, open(f'{city}/map_names.json', 'w'), separators=(',', ':'), ensure_ascii=False); json.dump(m, open(f'{city}/map.json', 'w'), separators=(',', ':'), ensure_ascii=False); print('km', len(KM), 'streets', len(best), 'parks', len(parks), 'air', len(four))

if __name__ == '__main__': {'pictures': pictures, 'air': air, 'prepare': prepare, 'heights': heights, 'index': index, 'places': places}[sys.argv[1]](*sys.argv[2:])
