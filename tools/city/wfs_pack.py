#!/usr/bin/env python3
"""Berlin Life — city layers (Geoportal Berlin WFS, dl-de/zero-2-0) from paged GeoJSON to flat arrays per layer.
  python3 wfs_pack.py <wfs folder> <out folder> [layer …]
Per layer: <layer>.npz with xy (f32, metres east/south of the city origin), ring (offsets into xy), feat (offsets into ring; for polygons ring 0 of a part = outside, `outer` marks it), box, a (attribute columns)."""
import sys, json, gzip, glob, os, numpy as np
from concurrent.futures import ProcessPoolExecutor
E0, N0 = 392000.0, 5820000.0
ATTR = dict(cm_fahrbahn=['material'], ck_parkflaeche=['material', 'art_p'], ch_radweg=['material'], cl_gehweg=['material'], by_gehwegueberfahrt=['material'], ci_oeffentlicher_platz=['material'], cj_fussgaengerzone=['material'], bp_fahrbahnmarkierung_flaeche=['fbf'],
  be_fahrbahnmarkierunglinie=['fbl'], bm_zugangsbauwerk=['zugang', 'abg'], bq_fahrradstaender=['frs_anzahl'], at_mast_lsa=['mas', 'hmas'], av_poller=['pot'], ao_gebaeudeeingang=['egt'], aa_verkehrszeichen=['vkz_zeiche'], an_fahrbahnmarkierung_piktogramm=['pikt_nr'],
  beleuchtung=['leuchtentyp', 'symbolnr', 'betriebsart', 'status', 'rotation'], ua_gebaeudealter_baualter=['typ', 'ueberw_dekade_woh_neu'], gebaeude=['uuid', 'gfk', 'aog', 'nam', 'namlag', 'ofl', 'baw'], strassenbaeume=['gattung', 'kronedurch', 'baumhoehe', 'stammumfg', 'art_gruppe'], anlagenbaeume=['gattung', 'kronedurch', 'baumhoehe', 'stammumfg', 'art_gruppe'])
SRC, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
def one(t):
    xy, ring, outer, feat, A = [], [0], [], [0], []; n = 0
    for f in sorted(glob.glob(f'{SRC}/{t}.*.json.gz')):
        for x in json.load(gzip.open(f))['features']:
            g = x['geometry']
            if not g: continue
            k, c = g['type'], g['coordinates']
            rs = [(c, 1)] if k == 'Point' else [(q, 1) for q in c] if k == 'MultiPoint' else [(c, 1)] if k == 'LineString' else [(q, 1) for q in c] if k == 'MultiLineString' else [(q, i == 0) for i, q in enumerate(c)] if k == 'Polygon' else [(q, i == 0) for p in c for i, q in enumerate(p)]
            if t == 'gebaeude': k = 'Point'; rs = [(np.mean(np.array(rs[0][0], float)[:, :2], 0), 1)]   # only what the building is; the shape comes from LoD2
            for r, o in rs:
                a = np.array(r, float).reshape(-1, len(r) if 'Point' in k else len(r[0]))[:, :2]
                if 'Polygon' in k: a = a[:-1]
                xy.append(np.c_[a[:, 0] - E0, N0 - a[:, 1]].astype('f4')); n += len(a); ring.append(n); outer.append(o)
            feat.append(len(ring) - 1); p = x['properties']; A.append([str(p.get(q) if p.get(q) is not None else '') for q in ATTR.get(t, [])])
    if not A: return t, 0
    xy = np.concatenate(xy); ring = np.array(ring); feat = np.array(feat); s = ring[feat[:-1]]
    box = np.c_[np.minimum.reduceat(xy, s), np.maximum.reduceat(xy, s)]
    np.savez(f'{OUT}/{t}.npz', xy=xy, ring=ring, outer=np.array(outer, bool), feat=feat, box=box, a=np.array(A) if ATTR.get(t) else np.zeros((len(A), 0), 'U1')); return t, len(A), len(xy)
if __name__ == '__main__':
    L = sys.argv[3:] or sorted({os.path.basename(f).split('.')[0] for f in glob.glob(SRC + '/*.json.gz')}); L = [t for t in L if not os.path.exists(f'{OUT}/{t}.npz')]
    with ProcessPoolExecutor(2) as p:
        for r in p.map(one, L): print(*r, flush=True)
