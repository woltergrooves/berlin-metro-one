"""Berlin Life — runway lamps and yellow lines of the airport for src/districts/ber/fielddata.js (30 Dec 2026): python3 tools/district/ber_field.py <data> (ground.pkl of build_ber.py, Berlin.osm.pbf)
© OpenStreetMap contributors, ODbL. Lamps: [x z ...] in whole metres per kind, sorted, as steps. Lines: half metres, the first point whole, then steps."""
import sys, json, pickle, os, numpy as np, osmium, shapely
from pyproj import Transformer
D = sys.argv[1]; T = Transformer.from_crs(4326, 25833, always_xy=True); L = pickle.load(open(f'{D}/ground.pkl', 'rb'))['lights']; G = {}
for x, z, t in L:
    n = t.get('navigationaid'); c = t.get('light:colour', ''); k = {'txe': 'blue', 'txc': 'green', 'rwc': 'white', 'tdz': 'white', 'rwe': 'edge', 'als': 'red' if 'red' in c else 'far', 'rwt': 'red' if 'red' in c else 'green2'}.get(n)
    if k and 2000 < x < 12000 and 13500 < z < 21000: G.setdefault(k, set()).add((round(x), round(z)))
lamps = {}
for k, s in G.items(): a = np.array(sorted(s)); lamps[k] = np.diff(a, axis=0, prepend=[[0, 0]]).ravel().tolist()
W = []
class H(osmium.SimpleHandler):
    def way(s, w):
        if w.tags.get('aeroway') in ('taxiway', 'taxilane', 'parking_position'):
            try: p = [(n.lon, n.lat) for n in w.nodes]
            except osmium.InvalidLocationError: return
            if 13.36 < p[0][0] < 13.62 and 52.33 < p[0][1] < 52.42: x, y = T.transform(*np.array(p).T); W.append(np.c_[x - 392000, 5820000 - y])
H().apply_file(f'{D}/Berlin.osm.pbf', locations=True, idx='flex_mem'); lines = []
for p in W: q = np.round(np.asarray(shapely.simplify(shapely.LineString(p), .35).coords) * 2).astype(int); lines.append(np.diff(q, axis=0, prepend=[[0, 0]]).ravel().tolist())
f = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../src/districts/ber/fielddata.js'); open(f, 'w').write('// Berlin Life — lamps and yellow lines of the airport, made by tools/district/ber_field.py, do not edit. © OpenStreetMap contributors, ODbL.\nexport const LAMPS = ' + json.dumps(lamps, separators=(',', ':')) + ', LINES = ' + json.dumps(lines, separators=(',', ':')) + ';\n'); print({k: len(v) // 2 for k, v in lamps.items()}, len(lines), 'lines', os.path.getsize(f) // 1024, 'KB')
