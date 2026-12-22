"""Reads public/assets/city/rails_0.bct (build_rails.py) -> (kind 0 U-Bahn 1 S-Bahn 2 railway 3 tram, points in city metres, height above the street)."""
import json, struct, gzip, numpy as np
def tracks(pub):
    b = open(pub + '/rails_0.bct', 'rb').read(); b = gzip.decompress(b) if b[:2] == b'\x1f\x8b' else b
    n = struct.unpack('<I', b[:4])[0]; M = json.loads(b[4:4 + n])['s']; B = b[4 + n:]; u8 = lambda k: np.frombuffer(B, np.uint8, M[k][3], M[k][2]).astype(int); w = lambda a: ((np.cumsum(a) + 32768) % 65536) - 32768
    def d2(k): _, c, o, l = M[k]; h = l >> 1; v = np.frombuffer(B, np.uint8, h, o).astype(np.int64) | np.frombuffer(B, np.uint8, h, o + h).astype(np.int64) << 8; return np.stack([w(v[:c]), w(v[c:2 * c])], 1)
    K, N, H, O, V = u8('k'), u8('n'), u8('h'), d2('o'), d2('v'); o = 0
    for k in range(len(K)): yield K[k] & 3, V[o:o + N[k]] / 40 + O[k], H[o:o + N[k]] / 20; o += N[k]
