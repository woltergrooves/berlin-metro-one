import pickle,numpy as np,cv2,heapq,json,shapely
x0,z0,x1,z1=-61700,-300,-60200,1900; R=2; W,H=(x1-x0)//R,(z1-z0)//R; im=np.zeros((H,W),'u1')
import glob
seen=0
for f in glob.glob('osmc/*_*.pkl'):
    n=f.split('/')[-1][:-4].split('_')
    try: i,j=map(int,n)
    except: continue
    if not(-31<=i<=-30 or i in(-32,)) or not -1<=j<=1: pass
    S=pickle.load(open(f,'rb'))
    for a in S.get('areas',[]):
        if a[1]!='water': continue
        for o,hs in a[0]:
            o=np.asarray(o)
            if o[:,0].max()<x0 or o[:,0].min()>x1 or o[:,1].max()<z0 or o[:,1].min()>z1: continue
            m=np.zeros_like(im); cv2.fillPoly(m,[np.round((o-[x0,z0])/R*8).astype(int)],1,8,3)
            for h in hs: cv2.fillPoly(m,[np.round((np.asarray(h)-[x0,z0])/R*8).astype(int)],0,8,3)
            im|=m; seen+=1
print(seen, im.mean()); im=cv2.morphologyEx(im,cv2.MORPH_CLOSE,np.ones((3,3),'u1')); dt=cv2.distanceTransform(im,cv2.DIST_L2,5)*R
P=[(-61322,440),(-61230,300),(-61060,-20),(-60940,-150),(-60730,-30),(-60985,410),(-61120,375),(-61230,325),(-61322,440)]
def snap(p):
    c=np.array([(p[0]-x0)/R,(p[1]-z0)/R]).astype(int); ys,xs=np.where(dt>5); k=np.argmin((xs-c[0])**2+(ys-c[1])**2); return int(ys[k]),int(xs[k])
def path(a,b):
    a,b=snap(a),snap(b); D={a:0}; F={}; Q=[(0,a)]
    while Q:
        d,u=heapq.heappop(Q)
        if u==b: break
        if d>D[u]: continue
        for dy in(-1,0,1):
            for dx in(-1,0,1):
                v=(u[0]+dy,u[1]+dx)
                if v==u or not(0<=v[0]<H and 0<=v[1]<W): continue
                w=dt[v]; c=np.hypot(dx,dy)*(1+ (0 if w>8 else (8-w)*.6) + (60 if w<=0 else 0)); n=d+c
                if n<D.get(v,1e18): D[v]=n; F[v]=u; heapq.heappush(Q,(n,v))
    o=[b]
    while o[-1]!=a: o.append(F[o[-1]])
    return o[::-1]
A=[]
for a,b in zip(P,P[1:]): A+=path(a,b)
A=np.array([[x*R+x0+1,y*R+z0+1] for y,x in A],float); dry=sum(dt[int((p[1]-z0)/R),int((p[0]-x0)/R)]<=0 for p in A)
k=np.ones(15)/15; B=np.c_[np.convolve(np.pad(A[:,0],7,'edge'),k,'valid'),np.convolve(np.pad(A[:,1],7,'edge'),k,'valid')]; g=shapely.simplify(shapely.LineString(B),1.2); C=np.round(np.asarray(g.coords)).astype(int); print('length',round(g.length),'points',len(C),'dry',dry); json.dump(C.tolist(),open('boat.json','w')); print(C.tolist())
v=np.dstack([im*200]*3); cv2.polylines(v,[((C-[x0,z0])/R).astype(int)],False,(0,0,255),2); cv2.imwrite('/home/claude/shots/boat.png',v)
