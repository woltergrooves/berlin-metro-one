from gen import *; OUT='/home/claude/berlin-metro-one/src/districts/linden/'
T=set(own)
for i,b in enumerate(B):
    u,v=UV(b['x'],b['z'])
    if -1764<u<-1748 and 44<v<92: T.add(i)
    if -2107<u<-2075 and (100<v<117.2 and b['h']<14 or 149<v<167 and b['h']<14): T.add(i)
ch=[]   # x,z start, chain points, block
for i,b in enumerate(B):
    for w in b['w']: ch.append((i,np.array(w['l'])))
S=np.array([c_[1][0] for c_ in ch]); bi=np.array([c_[0] for c_ in ch]); isT=np.array([i in T for i in bi]); mx=max(len(c_[1]) for c_ in ch); PP=np.array([np.vstack([c_[1],np.repeat(c_[1][-1:],mx-len(c_[1]),0)]) for c_ in ch])
def hit(x,z,r):
    a=np.hypot(S[:,0]-x,S[:,1]-z)<r*1.7; I=np.where(a)[0]
    if not len(I): return I
    f=np.hypot(PP[I,:,0]-x,PP[I,:,1]-z).max(1); return I[f<r*1.8]
left=set(T); R=[]; cand=[]
xs=[(B[i]['x'],B[i]['z']) for i in T]; rs=[45,36,28,22,17,13,10,7,5,3.5]
for (x,z) in xs:
    for r in rs:
        h=hit(x,z,r)
        if len(h) and isT[h].all(): cand.append((x,z,r,frozenset(bi[h]))); break
while left and cand:
    c_=max(cand,key=lambda q:len(q[3]&left)); 
    if len(c_[3]&left)<1: break
    R.append(c_[:3]); left-=c_[3]
miss=[]
for i in list(left):
    ok=False
    for (j,l) in ch:
        if j!=i: continue
        m=(l.min(0)+l.max(0))/2
        for cx,cz in (m,l[0]):
            far=np.hypot(l[:,0]-cx,l[:,1]-cz).max(); r=max(far/1.8*1.01,np.hypot(*(l[0]-[cx,cz]))/1.7*1.01,.05)+.02; h=hit(cx,cz,r)
            if i in bi[h] and isT[h].all(): R.append((cx,cz,r)); left-=set(bi[h]); ok=True; break
        if ok: break
    if not ok and B[i]['a']>0: miss.append((own.get(i),round(B[i]['x']),round(B[i]['z']),round(B[i]['a'])))
print(len(R),'circles, not covered',miss)
js="// Berlin Life — linden/skips: the survey blocks where our own houses stand, found by a script: circles that hit nothing else. [x, z, radius, 1 = you can walk through]\nexport const SKIPS = [\n"+"".join('  '+', '.join(f'[{x:.2f},{z:.2f},{r:.2f},0]' for x,z,r in R[k:k+8])+',\n' for k in range(0,len(R),8))+"];\n"
open(OUT+'skips.js','w').write(js)
