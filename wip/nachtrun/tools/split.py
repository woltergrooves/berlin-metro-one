import pickle,glob,math,numpy as np
exec(open('areas.py').read()); import os
A={k:v for k,v in A.items() if not os.path.exists(f'osm_{k}.pkl')}; O={k:[] for k in A}
for f in sorted(glob.glob('chunks/*.pkl')):
    for k,t,P in pickle.load(open(f,'rb')):
        m=P.mean(0) if len(P)<400 else (P.min(0)+P.max(0))/2; rad=float(np.ptp(P,axis=0).max())/2
        for a,(n,x,z,r) in A.items():
            if math.hypot(m[0]-x,m[1]-z)<r+400 and rad<4000: O[a].append((k,t,[(float(q[0]),float(q[1])) for q in P]))
for a in O: pickle.dump(O[a],open(f'osm_{a}.pkl','wb'),-1); print(a,len(O[a]))
