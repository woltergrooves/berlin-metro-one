"""Berlin Life — new land joins the networks of the navigation without touching what is there (30 Dec 2026): python3 tools/city/nav_more.py <old car.bin> <fresh car.bin> <x0 z0 x1 z1 in metres> <out car.bin>
All edges, corners and names of the old file keep their numbers. From the fresh one (build_nav.py car, with the new tiles in place) come the edges inside the box that the old one does not have, joined at corners that lie on the same spot,
with their forbidden turns, waters and parks. On foot: build_nav.py foot, then keep only the w2 files of the new squares."""
import sys, json, gzip, struct, numpy as np
def load(f):
    b = gzip.decompress(open(f, 'rb').read()); n, = struct.unpack_from('<I', b); j = json.loads(b[4:4 + n]); A = {}
    for k, (ty, c, o) in j['s'].items(): w = np.dtype(ty).itemsize; A[k] = np.frombuffer(b, 'u1', c * w, 4 + n + o).reshape(w, c).T.copy().view('<' + ty).ravel().astype(np.int64)
    return j['names'], A
def main():
    old, new, x0, z0, x1, z1, out = sys.argv[1], sys.argv[2], *map(float, sys.argv[3:7]), sys.argv[7]; N, O = load(old); M, F = load(new); names = list(N); nid = {n: i for i, n in enumerate(names)}
    spot = {}
    for i, q in enumerate(zip(O['nx'].tolist(), O['nz'].tolist())): spot.setdefault(q, i)
    key = lambda A, e: (A['nx'][A['ea'][e]], A['nz'][A['ea'][e]], A['nx'][A['eb'][e]], A['nz'][A['eb'][e]]); cum = np.r_[0, np.cumsum(F['en'])]; X = {k: O[k].tolist() for k in O}; no = {}; em = {}
    # the same edge may have been cut at another place meanwhile: a fresh edge whose both ends and middle lie on an old one is no new road
    have = {tuple(key(O, e)) for e in range(len(O['ea']))}; have |= {(c, d, a, b) for a, b, c, d in have}; same = {tuple(key(O, e)): e for e in range(len(O['ea']))}
    def node(i):
        q = (int(F['nx'][i]), int(F['nz'][i]))
        if q not in spot: spot[q] = len(X['nx']); X['nx'].append(q[0]); X['nz'].append(q[1])
        return spot[q]
    added = joined = 0; before = len(O['nx'])
    for e in range(len(F['ea'])):
        k = tuple(key(F, e))
        if k in have:
            if k in same: em[e] = same[k]
            continue
        if not (min(k[0], k[2]) / 4 < x1 and max(k[0], k[2]) / 4 > x0 and min(k[1], k[3]) / 4 < z1 and max(k[1], k[3]) / 4 > z0): continue
        a, b = node(F['ea'][e]), node(F['eb'][e]); joined += (a < before) + (b < before); em[e] = len(X['ea']); X['ea'].append(a); X['eb'].append(b); added += 1; nm = M[F['em'][e]]
        if nm not in nid: nid[nm] = len(names); names.append(nm)
        X['em'].append(nid[nm])
        for c in ('en', 'ek', 'ef', 'es', 'eo', 'el', 'eg'): X[c].append(int(F[c][e]))
        X['px'] += F['px'][cum[e]:cum[e + 1]].tolist(); X['pz'] += F['pz'][cum[e]:cum[e + 1]].tolist()
    T = set(zip(O['rf'].tolist(), O['rt'].tolist())); t0 = len(T); base = len(O['ea'])
    for a, b in zip(F['rf'].tolist(), F['rt'].tolist()):
        if a >> 1 in em and b >> 1 in em and (em[a >> 1] >= base or em[b >> 1] >= base): T.add((em[a >> 1] * 2 + (a & 1), em[b >> 1] * 2 + (b & 1)))
    T = sorted(T); X['rf'] = [a for a, _ in T]; X['rt'] = [b for _, b in T]; w = 0; cw = np.r_[0, np.cumsum(F['wn'])]; got = set(); co = np.r_[0, np.cumsum(O['wn'])]
    for i in range(len(O['wn'])): got.add((int(O['wx'][co[i]]), int(O['wz'][co[i]])))
    # steps run on through all rings? every ring starts from zero (build_nav.py)
    for i in range(len(F['wn'])):
        x, z = int(F['wx'][cw[i]]), int(F['wz'][cw[i]])
        if x0 < x < x1 and z0 < z < z1 and (x, z) not in got: X['wn'].append(int(F['wn'][i])); X['wk'].append(int(F['wk'][i])); X['wx'] += F['wx'][cw[i]:cw[i + 1]].tolist(); X['wz'] += F['wz'][cw[i]:cw[i + 1]].tolist(); w += 1
    ty = {'nx': 'i4', 'nz': 'i4', 'ea': 'i4', 'eb': 'i4', 'en': 'u2', 'ek': 'u1', 'ef': 'u1', 'es': 'u1', 'eo': 'u1', 'el': 'u1', 'eg': 'u1', 'em': 'u2', 'px': 'i2', 'pz': 'i2', 'rf': 'i4', 'rt': 'i4', 'wn': 'u2', 'wk': 'u1', 'wx': 'i4', 'wz': 'i4'}; body = b''; info = {}
    for k in ty: a = np.array(X[k], '<' + ty[k]); b = a.view('u1').reshape(-1, a.itemsize).T.tobytes(); info[k] = [ty[k], len(a), len(body)]; body += b
    j = json.dumps({'names': names, 's': info}, ensure_ascii=False, separators=(',', ':')).encode(); open(out, 'wb').write(gzip.compress(struct.pack('<I', len(j)) + j + body, 9)); print('edges', base, '+', added, 'ends on an old corner', joined, 'turns', t0, '->', len(T), 'areas +', w, 'names', len(N), '->', len(names))
main()
