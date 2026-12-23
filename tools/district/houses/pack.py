from gen import *; import shapely; from shapely.geometry import Polygon,MultiPolygon; from shapely.ops import unary_union
CL={}
for i,k in own.items(): CL.setdefault(H[k][0],[]).append((B[i]['x'],B[i]['z']))
O={k:(round(sum(p[0] for p in l)/len(l)),round(sum(p[1] for p in l)/len(l))) for k,l in CL.items()}
def simp(L):   # drop points on a straight line
    R=[L[0]]
    for i in range(1,len(L)-1):
        a,p,b=R[-1],L[i],L[i+1]; d=math.hypot(b[0]-a[0],b[1]-a[1])
        if math.hypot(p[0]-a[0],p[1]-a[1])<.12: continue
        if d>0 and abs((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]))/d<.06 and (p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1])>0: continue
        R.append(p)
    R.append(L[-1]); return R
ALLP=shapely.STRtree([Polygon([(v[0],v[1]) for v in p['v']]).buffer(0) for b in B if b['w'] for p in b['p'] if p['f']==0])
def opens(a,b_):   # a wall that looks out over at least 32 m of nothing is a street front, whatever the survey calls it
    L=math.dist(a,b_)
    if L<1.2: return False
    n=(-(b_[1]-a[1])/L,(b_[0]-a[0])/L); m=((a[0]+b_[0])/2,(a[1]+b_[1])/2); l=shapely.LineString([(m[0]+n[0]*.8,m[1]+n[1]*.8),(m[0]+n[0]*32,m[1]+n[1]*32)])
    return len(ALLP.query(l,predicate='intersects'))==0
D={};stats={}
for k in H:
    ids=[i for i in own if own[i]==k]; ox,oz=O[H[k][0]]; W=[];flat={};slope=[];gab=[]
    ST={}
    for i in ids:
        b=B[i]
        for w in b['w']:
            if w['y1']-w['y0']<.45: continue
            run=[w['l'][0]];f0=w['f'][0] if w['f'] else 1
            def put(run,f):
                r=simp(run)[::-1]
                if len(r)>1 and sum(math.dist(a,c_) for a,c_ in zip(r,r[1:]))>.3:
                    W.append((round(w['y0']*10),round(w['y1']*10),0 if f==0 else 1,r))
                    if f==0 and w['y0']<1: ST[round(w['y1']*2)/2]=ST.get(round(w['y1']*2)/2,0)+sum(math.dist(a,c_) for a,c_ in zip(r,r[1:]))
            fl=[0 if f==0 or opens(b_,a) else 1 for a,b_,f in zip(w['l'],w['l'][1:],w['f'])]; f0=fl[0]
            for q,f in zip(w['l'][1:],fl):
                if (f==0)!=(f0==0): put(run,f0); run=[run[-1]]; f0=f
                run.append(q)
            put(run,f0)
        for p in (b['p'] if b['w'] else []):
            V=p['v']; ys=[v[2] for v in V]
            if p['f']==1:
                if max(ys)-min(ys)>.6: gab.append(V)
                continue
            if p['f']==2: continue
            P=Polygon([(v[0],v[1]) for v in V]).buffer(0)
            if max(ys)-min(ys)<.35: flat.setdefault(round(sum(ys)/len(ys)*3)/3,[]).append(P)
            elif P.area>2: slope.append(V)
    F=[]
    for y,l in flat.items():
        u=unary_union([p.buffer(.03,join_style=2) for p in l]).simplify(.08)
        for g in (u.geoms if hasattr(u,'geoms') else [u]):
            if g.area<1.2: continue
            F.append((round(y*10),[list(g.exterior.coords)[:-1]]+[list(h.coords)[:-1] for h in g.interiors if Polygon(h).area>1]))
    D[k]=dict(W=W,F=F,S=slope,G=gab); top=max([f[0]/10 for f in F]+[v[2] for V in slope for v in V]+[0])
    stats[k]=(sorted(ST.items(),key=lambda q:-q[1])[:3],round(top,1),len(W),sum(len(w[3]) for w in W),sum(len(r) for f in F for r in f[1]),sum(len(v) for v in slope),sum(len(v) for v in gab))
if __name__=='__main__':
    for k,q in stats.items(): print(k,*q)
    print([sum(q[j] for q in stats.values()) for j in range(2,7)])
