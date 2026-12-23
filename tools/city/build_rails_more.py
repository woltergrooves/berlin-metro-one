"""Berlin Life - tracks of the U-Bahn and S-Bahn that rails_0.bct misses (long ways without points in between fell through the tiles). Writes rails_1.json: [[kind, class, [x, z, height * 10, ...]], ...]
  python3 build_rails_more.py <osm_routes.pkl> <city folder>"""
import gzip, json, pickle, struct, sys, numpy as np
from pyproj import Transformer
from scipy.spatial import cKDTree
T = Transformer.from_crs(4326, 25833, always_xy=True); REL, WAY = pickle.load(open(sys.argv[1], 'rb')); D = sys.argv[2]
b = open(f'{D}/rails_0.bct', 'rb').read(); b = gzip.decompress(b) if b[0] == 0x1f else b; n = struct.unpack('<I', b[:4])[0]; m = json.loads(b[4:4 + n])['s']; B = b[4 + n:]
def d2(k):
    _, c, o, l = m[k]; h = l >> 1; a = np.zeros((c, 2))
    for w in range(2): d = np.frombuffer(B[o + w * c:o + w * c + c], np.uint8).astype(int) | np.frombuffer(B[o + h + w * c:o + h + w * c + c], np.uint8).astype(int) << 8; v = np.cumsum(d) & 0xffff; a[:, w] = np.where(v > 32767, v - 65536, v)
    return a
u1 = lambda k: np.frombuffer(B[m[k][2]:m[k][2] + m[k][3]], np.uint8); O, V, N = d2('o'), d2('v') / 40, u1('n').astype(int); S, o = [], 0
def dense(p, st=4.):
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; q = np.arange(0, s[-1] + st, st).clip(0, s[-1]); return np.c_[np.interp(q, s, p[:, 0]), np.interp(q, s, p[:, 1])]
for i, c in enumerate(N): S.append(dense(V[o:o + c] + O[i])); o += c
tree = cKDTree(np.concatenate(S)); L = json.load(open(f'{D}/lines.json')); hp, hh = [], []
for l in L:
    if l['k'] in 'ul' and l['h']: p = np.c_[np.cumsum(l['x']), np.cumsum(l['z'])] / 10.; h = np.array(l['h']) / 10.; s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; q = np.arange(0, s[-1], 8.); hp.append(np.c_[np.interp(q, s, p[:, 0]), np.interp(q, s, p[:, 1])]); hh.append(np.interp(q, s, h))
ht = cKDTree(np.concatenate(hp)); hh = np.concatenate(hh); out, km = [], 0
for w, (t, nd) in WAY.items():
    if t.get('railway') not in ('subway', 'light_rail') or t.get('tunnel') in ('yes', 'building_passage') or len(nd) < 2 or t.get('covered') == 'yes': continue
    e, nn = T.transform([a[1] for a in nd], [a[2] for a in nd]); p = np.c_[np.array(e) - 392000, 5820000 - np.array(nn)]
    if np.abs(p).max() > 24000: continue
    q = dense(p); d, _ = tree.query(q)
    if np.median(d) < 5 or len(q) < 3: continue
    c = 1 if t.get('bridge') else 2 if t.get('embankment') == 'yes' else 0; q = dense(p, 25.); d, i = ht.query(q); h = np.where(d < 12, hh[i], 5.6 if c == 1 else 0.)
    if h.max() < .35: continue
    for a in range(0, len(q) - 1, 8): z = np.c_[q[a:a + 9], h[a:a + 9]]; out.append([0 if t['railway'] == 'subway' else 1, c, np.round(z * 10).astype(int).ravel().tolist()]) if len(z) > 1 else 0
    km += len(q) * 25
json.dump(out, open(f'{D}/rails_1.json', 'w'), separators=(',', ':')); print(len(out), 'pieces', km, 'm')
