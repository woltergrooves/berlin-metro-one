"""Layers for build_tiles.py from the BGT, the trees of the city and OpenStreetMap. Made part of tools/city/build_ams.py."""
import sys, os, struct, math, json, glob, pickle, collections, numpy as np, pyogrio, shapely
D = '.'; OX, OZ = 182000., 488000.; BOX = (109700 - OX, OZ - 491300, 127300 - OX, OZ - 478700)
def arc(p0, p1, p2):
    """A circular arc through three points as short straight pieces."""
    (ax, ay), (bx, by), (cx, cy) = p0, p1, p2; d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by))
    if abs(d) < 1e-6: return [p1, p2]
    ux = ((ax * ax + ay * ay) * (by - cy) + (bx * bx + by * by) * (cy - ay) + (cx * cx + cy * cy) * (ay - by)) / d; uy = ((ax * ax + ay * ay) * (cx - bx) + (bx * bx + by * by) * (ax - cx) + (cx * cx + cy * cy) * (bx - ax)) / d; r = math.hypot(ax - ux, ay - uy); a0, a1, a2 = (math.atan2(q[1] - uy, q[0] - ux) for q in (p0, p1, p2)); T = 2 * math.pi; s = (a2 - a0) % T; m = (a1 - a0) % T
    if m > s: s -= T
    n = max(2, min(40, int(abs(s) / max(.12, 2 * math.acos(max(-1, 1 - .05 / max(r, .06))))) + 1)); return [(ux + r * math.cos(a0 + s * k / n), uy + r * math.sin(a0 + s * k / n)) for k in range(1, n)] + [p2]
class W:
    def __init__(s, b): s.b, s.o = b, 0
    def head(s): e = '<' if s.b[s.o] else '>'; t, = struct.unpack_from(e + 'I', s.b, s.o + 1); s.o += 5; z = t >= 1000 and t < 2000 or t & 0x80000000; s.dim = 3 if z else 2; return e, (t & 0xffff) % 1000
    def n(s, e): v, = struct.unpack_from(e + 'I', s.b, s.o); s.o += 4; return v
    def pts(s, e):
        n = s.n(e); a = np.frombuffer(s.b, e + 'f8', n * s.dim, s.o).reshape(-1, s.dim)[:, :2]; s.o += n * s.dim * 8; return [tuple(q) for q in a]
    def curve(s):
        e, t = s.head()
        if t == 2: return s.pts(e)
        if t == 8:
            p = s.pts(e); o = [p[0]]
            for i in range(0, len(p) - 2, 2): o += arc(p[i], p[i + 1], p[i + 2])
            return o
        if t == 9:
            o = []
            for _ in range(s.n(e)): c = s.curve(); o += c[1:] if o else c
            return o
        raise ValueError(t)
    def geom(s):
        """-> list of (kind, [rings])"""
        e, t = s.head()
        if t == 1: a = np.frombuffer(s.b, e + 'f8', s.dim, s.o); s.o += 8 * s.dim; return [('p', [[(a[0], a[1])]])]
        if t in (2, 8, 9): s.o -= 5; return [('l', [s.curve()])]
        if t == 3: return [('a', [s.pts(e) for _ in range(s.n(e))])]
        if t == 10: return [('a', [s.curve() for _ in range(s.n(e))])]
        if t in (4, 5, 6, 7, 11, 12, 15): return [q for _ in range(s.n(e)) for q in s.geom()]
        raise ValueError(t)
def bgt(t):
    m, _, g, d = pyogrio.raw.read(f'bgt/bgt_{t}.gml'); F = list(m['fields']); none = np.array([None] * len(g)); c = lambda n: d[F.index(n)] if n in F else none; live = np.isnat(np.asarray(c('eindRegistratie'), 'M8[ms]')) if 'eindRegistratie' in F else np.ones(len(g), bool)
    if 'objectEindTijd' in F: live &= np.isnat(np.asarray(c('objectEindTijd'), 'M8[D]'))
    seen = set(); n = 0
    for k in np.where(live)[0]:
        if g[k] is None: continue
        i = c('identificatie.lokaalID')[k]
        if i in seen: continue
        seen.add(i); n += 1
        try: G = W(bytes(g[k])).geom()
        except Exception as x: print(t, 'geometry', x); continue
        yield {'h': int(c('relatieveHoogteligging')[k] or 0), 'f': c('bgt-functie')[k], 'v': c('bgt-fysiekVoorkomen')[k], 'pv': c('plus-fysiekVoorkomen')[k], 't': c('plus-type')[k], 'bt': c('bgt-type')[k], 'txt': c('openbareRuimteNaam.tekst')[k]}, [(kd, [np.c_[np.array(r)[:, 0] - OX, OZ - np.array(r)[:, 1]].astype('f4') for r in R]) for kd, R in G]
    print(t, n, flush=True)
L = collections.defaultdict(list)                                          # layer -> [(rings, attributes)]
def add(layer, R, a=()): L[layer].append((R, [str(x) for x in a]))
def save(names):
    for n in names:
        q = L.get(n, [])
        if not q: np.savez(f'{D}/flat/{n}.npz', xy=np.zeros((1, 2)) + 1e8, ring=np.array([0, 1]), outer=np.array([1]), feat=np.array([0, 1]), box=np.full((1, 4), 1e8), a=np.full((1, 8), '0')); continue
        xy, ring, outer, feat = [], [0], [], [0]
        for R, _ in q:
            for i, r in enumerate(R): xy.append(r); ring.append(ring[-1] + len(r)); outer.append(i == 0)
            feat.append(len(ring) - 1)
        xy = np.concatenate(xy); ring, feat = np.array(ring), np.array(feat); s = ring[feat[:-1]]; box = np.c_[np.minimum.reduceat(xy, s), np.maximum.reduceat(xy, s)]; w = max(1, max(len(a) for _, a in q)); np.savez(f'{D}/flat/{n}.npz', xy=xy, ring=ring, outer=np.array(outer, bool), feat=feat, box=box, a=np.array([a + ['0'] * (w - len(a)) for _, a in q])); print(n, len(q), flush=True)
NAMES = 'cm_fahrbahn ck_parkflaeche ch_radweg cl_gehweg by_gehwegueberfahrt cj_fussgaengerzone ci_oeffentlicher_platz cf_trennstreifen ce_gruenflaeche bz_gleiskoerper_strab ua_gebaeudealter_baualter be_fahrbahnmarkierunglinie bp_fahrbahnmarkierung_flaeche beleuchtung ah_abfallbehaelter_muellbox ak_briefkasten ar1_kabelkasten at_mast_lsa ba_telefonzelle_telefonstele ag_werbesaeule ad_uhr af_wasserpumpen_brunnen as_mast av_poller bq_fahrradstaender bj_sitzbank br_fahrgastunterstand bu_recycling_container ao_gebaeudeeingang strassenbaeume anlagenbaeume bf_gelaender bb_verkehrsschutzgitter bh_mauer'.split()
poly = lambda G: [R for k, R in G if k == 'a']
BRICK = {'gebakken klinkers', 'betonstraatstenen', 'sierbestrating', 'grasklinkers', 'open verharding'}; SOFT = {'half verhard', 'onverhard'}
water, green, streets = [], [], []
for a, G in bgt('wegdeel'):
    if a['h'] < 0: continue
    f, v, p = a['f'] or '', a['v'], a['pv'] or ''; brick = p in BRICK or v == 'open verharding' and p != 'tegels'
    for R in poly(G):
        if f in ('spoorbaan', 'overweg') and f == 'spoorbaan': continue
        if f.startswith('rijbaan') or f in ('woonerf', 'overweg', 'baan voor vliegverkeer', 'transitie'): add('cm_fahrbahn', R, ['06' if brick else '02'])
        elif f == 'OV-baan': add('cm_fahrbahn', R, ['01'])
        elif f == 'parkeervlak': add('ck_parkflaeche', R, ['06', '0'])
        elif f == 'fietspad': add('ch_radweg', R, ['0'])
        elif f == 'inrit': add('by_gehwegueberfahrt', R, ['06'])
        else: add('cl_gehweg', R, ['14' if v in SOFT else '06' if p in ('gebakken klinkers', 'sierbestrating') else '15'])
for a, G in bgt('ondersteunendwegdeel'):
    if a['h'] < 0: continue
    for R in poly(G):
        if a['v'] in ('groenvoorziening', 'onverhard'): add('ce_gruenflaeche', R, ['0'])
        else: add('cl_gehweg', R, ['06' if (a['pv'] or '') in BRICK else '15'])
for a, G in bgt('onbegroeidterreindeel'):
    if a['h'] < 0 or a['v'] in ('erf', 'transitie'): continue
    for R in poly(G):
        if a['v'] in ('open verharding', 'gesloten verharding'): add('ci_oeffentlicher_platz', R, ['06' if (a['pv'] or '') in BRICK else '15'])
        elif a['v'] == 'zand' or a['pv'] == 'zand': green.append((R, 'sand'))
        elif a['v'] == 'half verhard': add('cl_gehweg', R, ['14'])
for a, G in bgt('begroeidterreindeel'):
    if a['h'] >= 0: green += [(R, 'wood' if (a['v'] or '').endswith('bos') or a['v'] == 'houtwal' else 'scrub' if a['pv'] in ('heesters', 'bosplantsoen', 'struikrozen') else 'grass') for R in poly(G)]
for t in ('waterdeel', 'ondersteunendwaterdeel'):
    for a, G in bgt(t):
        if t == 'waterdeel' and a['h'] <= 0 and a['bt'] != 'greppel, droge sloot': water += [(R, 'water') for R in poly(G)]
        elif t != 'waterdeel': green += [(R, 'grass') for R in poly(G)]
pt = lambda G: [R[0][0] for k, R in G if k == 'p']; two = lambda p, w: [np.array([[p[0] - w / 2, p[1]], [p[0] + w / 2, p[1]]], 'f4')]
for a, G in bgt('paal'):
    for p in pt(G):
        q = [p[None]]
        if a['t'] == 'lichtmast': add('beleuchtung', q, ['', '1003', '', 'in Betrieb', '0'])
        elif a['t'] == 'afsluitpaal': add('av_poller', q, ['0'])
        elif a['t'] == 'verkeersregelinstallatiepaal': add('at_mast_lsa', q, ['0', '0'])
        elif a['t'] in ('vlaggenmast', 'portaal'): add('as_mast', q, ['0'])
for a, G in bgt('straatmeubilair'):
    for p in pt(G):
        if a['t'] == 'abri': add('br_fahrgastunterstand', two(p, 4), ['0'])
        elif a['t'] == 'bank': add('bj_sitzbank', two(p, 1.8), ['0'])
        elif a['t'] == 'reclamezuil': add('ag_werbesaeule', [p[None]], ['0'])
        elif a['t'] == 'fietsenrek': add('bq_fahrradstaender', two(p, 6), ['0'])
        elif a['t'] == 'brievenbus': add('ak_briefkasten', [p[None]], ['0'])
for a, G in bgt('bak'):
    for p in pt(G):
        if a['t'] == 'afvalbak': add('ah_abfallbehaelter_muellbox', [p[None]], ['0'])
        elif a['t'] == 'afval apart plaats' and hash((round(float(p[0])), round(float(p[1])))) % 3 == 0: add('bu_recycling_container', two(p, 1.6), ['0'])
for a, G in bgt('kast'):
    for p in pt(G): add('ar1_kabelkasten', [p[None]], ['0'])
fences = [(R[0], 'fence') for a, G in bgt('scheiding') if a['h'] == 0 and a['bt'] == 'hek' for k, R in G if k == 'l' and len(R[0]) > 1]
labels = [(float(p[0]), float(p[1]), a['txt']) for a, G in bgt('openbareruimtelabel') for p in pt(G)]
# trees of the city
HK = {'a': 4, 'b': 7, 'c': 10, 'd': 13, 'e': 16.5, 'f': 20, 'g': 24}; n = 0
for f in glob.glob('trees/*.json'):
    for t in json.load(open(f))['_embedded']['stamgegevens']:
        g = t.get('geometrie')
        if not g: continue
        x, z = g['coordinates'][0] - OX, OZ - g['coordinates'][1]
        if not (BOX[0] < x < BOX[2] and BOX[1] < z < BOX[3]): continue
        h = HK.get((t.get('boomhoogteklasseActueel') or 'c')[0], 10); add('strassenbaeume', [np.array([[x, z]], 'f4')], [(t.get('soortnaamKort') or 'Ulmus').split(' ')[0], '', h, '']); n += 1
print('trees', n)
save(NAMES); np.savez(f'{D}/flat/alk.npz', i=np.zeros(0, 'S16'), g=np.zeros(0, int), a=np.zeros(0, int), n=np.zeros(0, 'S8'))
# water and green of the BGT take the place of those of OpenStreetMap
C, M = 2000, 90; S = collections.defaultdict(list); T = collections.defaultdict(list)
for A, Q in ((S, water + green), (T, None)):
    if Q is None: continue
    for R, lu in Q:
        lo, hi = R[0].min(0) - M, R[0].max(0) + M
        for i in range(int(lo[0] // C), int(hi[0] // C) + 1):
            for j in range(int(lo[1] // C), int(hi[1] // C) + 1): A[i, j].append(([(R[0], R[1:])], lu, None))
for p, k in fences:
    lo, hi = p.min(0) - M, p.max(0) + M
    for i in range(int(lo[0] // C), int(hi[0] // C) + 1):
        for j in range(int(lo[1] // C), int(hi[1] // C) + 1): T[i, j].append((p, k, None))
os.makedirs('osm0', exist_ok=True); GREENS = {'grass', 'park', 'garden', 'meadow', 'village_green', 'grassland', 'wood', 'forest', 'scrub', 'heath', 'wetland', 'flowerbed', 'greenfield', 'sand', 'beach', 'water'}
for f in glob.glob('osmc/*_*.pkl'):
    b = os.path.basename(f)
    if b[0] not in '-0123456789': continue
    src = f'osm0/{b}'
    if not os.path.exists(src): os.rename(f, src)
    o = pickle.load(open(src, 'rb')); k = tuple(map(int, b[:-4].split('_'))); keep = [q for q in o.get('areas', []) if q[1] not in GREENS or q[2] and q[1] in ('park',)]; o['areas'] = keep + S.pop(k, []); o['barriers'] = o.get('barriers', []) + T.pop(k, []); pickle.dump(o, open(f, 'wb'))
for k, v in S.items(): pickle.dump(dict(areas=v, barriers=T.get(k, [])), open(f'osmc/{k[0]}_{k[1]}.pkl', 'wb'))
pickle.dump(labels, open('labels.pkl', 'wb')); print('cells', len(os.listdir('osmc')))
