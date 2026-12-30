"""3D BAG (LoD 2.2, CityJSON) -> bin/<e>_<n>.bin as lod2bin.cpp writes them, and flat/alk.npz + years.npz. City metres: x = X_rd - 182000, z = 488000 - Y_rd; written as east = X + 210000, north = Y + 5332000."""
import gzip, json, glob, struct, collections, numpy as np, sys
from multiprocessing import Pool
from squares import SQ
KM = {(x + 210, y + 5332) for x, y in SQ}; KM = KM | {(e + a, n + b) for e, n in KM for a in (-1, 0, 1) for b in (-1, 0, 1)}
def job(f):
    j = json.load(gzip.open(f)); V = np.array(j['vertices'], float) * j['transform']['scale'] + j['transform']['translate']; V[:, 0] += 210000; V[:, 1] += 5332000; C = j['CityObjects']; out = collections.defaultdict(list); meta = []
    for k, o in C.items():
        if o['type'] != 'Building' or not o.get('children'): continue
        a = o['attributes']; bid = k.split('.')[-1].encode()[:16]; S = []
        if a.get('status') in ('Pand gesloopt', 'Bouwvergunning verleend', 'Niet gerealiseerd pand'): continue
        for c in o['children']:
            for g in C[c]['geometry']:
                if str(g.get('lod')) != '2.2': continue
                sem = g['semantics']; T = [{'GroundSurface': 0, 'RoofSurface': 1, 'WallSurface': 2}.get(s['type'], 2) for s in sem['surfaces']]; ex = [bool(s.get('on_footprint_edge', True)) for s in sem['surfaces']]
                for q, v in zip(g['boundaries'][0], sem['values'][0]): 
                    if v is None: continue
                    S.append((T[v], q))
        G = [q for t, q in S if t == 0]
        if not G: continue
        p = V[G[0][0]]; m = (p.min(0) + p.max(0)) / 2; km = (int(m[0] // 1000), int(m[1] // 1000))
        if km not in KM: continue
        b = bid.ljust(16, b'\0') + struct.pack('<HHH', 1000, 0, min(65535, len(S)))
        for t, q in S[:65535]:
            q = q[:255]; b += struct.pack('BB', t, len(q))
            for r in q: b += struct.pack('<H', len(r)) + V[r].astype('<f8').tobytes()
        out[km].append(b); meta.append((bid, int(a.get('b3_bouwlagen') or 0), int(a.get('oorspronkelijkbouwjaar') or 0), {'slanted': 1, 'horizontal': 2, 'multiple horizontal': 3}.get(a.get('b3_dak_type'), 0)))
    return {k: b''.join(v) for k, v in out.items()}, meta
if __name__ == '__main__':
    F = collections.defaultdict(list); M = {}
    with Pool(2) as P:
        for o, m in P.imap_unordered(job, sorted(glob.glob('bag/*.gz'))):
            for k, v in o.items(): F[k].append(v)
            M.update({q[0]: q for q in m})
    for k, v in F.items(): open(f'bin/{k[0]}_{k[1]}.bin', 'wb').write(b''.join(v))
    L = sorted(M.values()); np.savez('years.npz', i=np.array([q[0] for q in L], 'S16'), a=np.array([q[1] for q in L]), y=np.array([q[2] for q in L]), d=np.array([q[3] for q in L])); print('buildings', len(L), 'km', len(F))
