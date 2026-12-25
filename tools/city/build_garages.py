# Every real car workshop of Berlin from OpenStreetMap (ODbL) → a list for tools/city/build_garages.mjs, which looks for a free spot at the road and writes src/data/repair.js
#   python3 -I tools/city/build_garages.py Berlin.osm.pbf raw.json      (pip: osmium, pyproj; file: download.bbbike.org/osm/bbbike/Berlin)
import json, sys, osmium
from pyproj import Transformer
T = Transformer.from_crs(4326, 25833, always_xy=True); out = []
class H(osmium.SimpleHandler):
    def do(s, t, lon, lat):
        if t.get('shop') != 'car_repair' and t.get('service:vehicle:car_repair') != 'yes' and t.get('craft') != 'car_repair': return
        if t.get('shop') in ('car', 'car_parts') or t.get('motorcycle') == 'only' or any(k.startswith('disused') for k in dict(t)): return
        x, y = T.transform(lon, lat); out.append(dict(x=round(x - 392000, 1), z=round(5820000 - y, 1), s=t.get('addr:street', ''), h=t.get('addr:housenumber', ''), o=t.get('opening_hours', '')))
    def node(s, n):
        if len(n.tags): s.do(n.tags, n.location.lon, n.location.lat)
    def way(s, w):
        if not len(w.tags): return
        P = [(q.lon, q.lat) for q in w.nodes if q.location.valid()]
        if P: s.do(w.tags, (min(p[0] for p in P) + max(p[0] for p in P)) / 2, (min(p[1] for p in P) + max(p[1] for p in P)) / 2)
H().apply_file(sys.argv[1], locations=True); json.dump(out, open(sys.argv[2], 'w'), ensure_ascii=False); print(len(out))
