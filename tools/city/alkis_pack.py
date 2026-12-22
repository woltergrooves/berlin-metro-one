"""Berlin Life — ALKIS buildings (wfs_pack.py) as one compact table: use, storeys, name. Run inside the data folder: python3 alkis_pack.py"""
import json,gzip,glob,numpy as np
I=[];G=[];A=[];N=[]
for f in sorted(glob.glob('wfs/gebaeude.*.gz')):
    for x in json.load(gzip.open(f))['features']:
        p=x['properties']; I.append((p['uuid'] or '')[:16]); G.append(int(p['gfk'] or 0) if str(p['gfk'] or '0').isdigit() else 0); A.append(int(p['aog'] or 0)); N.append((p['nam'] or '')[:40].encode())
I=np.array(I,'S16'); o=np.argsort(I); np.savez('flat/alk.npz',i=I[o],g=np.array(G,'u2')[o],a=np.clip(np.array(A),0,255).astype('u1')[o],n=np.array(N,'S40')[o])
