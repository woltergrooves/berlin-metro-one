# build.py <street> : turns the houses of facts.py into src/districts/<street>/data.js (outlines, packed) and skips.js (survey blocks that go). Run facts.py first (or use the files that are there).
# Wishes per street stand in <street>.json beside this file: { "leave": [ids that stay the city's standard house], "join": { "id": ["id", …] one front for several houses }, "own": { "id": [[x0,z0,x1,z1], …] blocks with their middle in these boxes belong to this house }, "eaves": { "id": metres when the survey is wrong } }
# Prints what it did, and draws a map with the ids: $FACTS/<street>_map_<n>.png (north up, 400 m a sheet).
import json,math,os,sys,base64,subprocess
import numpy as np,cv2,shapely
from shapely.geometry import Polygon,LineString
from shapely.ops import unary_union
HERE=os.path.dirname(os.path.abspath(__file__)); REPO=os.environ.get('REPO') or os.path.abspath(HERE+'/../../..'); FACTS=os.environ.get('FACTS','/home/claude/work/facts'); id=sys.argv[1]; OUT=f'{REPO}/src/districts/{id}/'; os.makedirs(OUT,exist_ok=True)
F0=json.load(open(f'{FACTS}/{id}.json')); B=json.load(open(f'{FACTS}/{id}_blocks.json')); W0=json.load(open(f'{HERE}/{id}.json')) if os.path.exists(f'{HERE}/{id}.json') else {}
taken=json.loads(subprocess.run(['node',HERE+'/taken.mjs',f'{FACTS}/{id}_blocks.json'],check=True,capture_output=True,text=True,env={**os.environ,'SELF':id}).stdout)
mid=LineString(F0['axis']); info={h['id']:h for h in F0['houses']}; H={}
for k,h in info.items():
    free=[i for i in h['blocks'] if not taken[i]]
    if k in W0.get('leave',[]) or len(free)<len(h['blocks'])*.5 or not free: continue
    H[k]=free
for k,bx in W0.get('own',{}).items():
    H[k]=[i for i,b in enumerate(B) if not taken[i] and any(q[0]<=b['x']<=q[2] and q[1]<=b['z']<=q[3] for q in bx)]
    for o in list(H):
        if o!=k: H[o]=[i for i in H[o] if i not in H[k]]
for k,l in W0.get('join',{}).items():
    for o in l: H.setdefault(k,[]).extend(H.pop(o,[]))
H={k:l for k,l in H.items() if l}; own={i:k for k,l in H.items() for i in l}
pos={k:(np.mean([B[i]['x'] for i in l]),np.mean([B[i]['z'] for i in l])) for k,l in H.items()}; sm={k:mid.project(shapely.Point(p)) for k,p in pos.items()}
STEP=150; n=max(1,round(mid.length/STEP)); grp={k:f"g{min(n-1,int(sm[k]/mid.length*n))}" for k in H}; names=sorted(set(grp.values()),key=lambda g:int(g[1:])); O={g:[round(np.mean([pos[k][c] for k in H if grp[k]==g])) for c in(0,1)] for g in names}
def simp(L):
    R=[L[0]]
    for i in range(1,len(L)-1):
        a,p,b=R[-1],L[i],L[i+1]; d=math.dist(a,b)
        if math.dist(p,a)<.12: continue
        if d>0 and abs((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]))/d<.06 and (p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1])>0: continue
        R.append(p)
    R.append(L[-1]); return R
ALLP=shapely.STRtree([Polygon([(v[0],v[1]) for v in p['v']]).buffer(0) for b in B if b['w'] for p in b['p'] if p['f']==0 and len(p['v'])>2])
def opens(a,b_):   # a wall that looks out over at least 32 m of nothing is a street front, whatever the survey calls it
    L=math.dist(a,b_)
    if L<1.2: return False
    n=(-(b_[1]-a[1])/L,(b_[0]-a[0])/L); m=((a[0]+b_[0])/2,(a[1]+b_[1])/2); return len(ALLP.query(LineString([(m[0]+n[0]*.8,m[1]+n[1]*.8),(m[0]+n[0]*32,m[1]+n[1]*32)]),predicate='intersects'))==0
D={}
for k,ids in H.items():
    W=[];flat={};slope=[];gab=[]
    for i in ids:
        b=B[i]
        for w in b['w']:
            y1=W0.get('eaves',{}).get(k,w['y1']) if w['y0']<1 else w['y1']
            if y1-w['y0']<.45: continue
            run=[w['l'][0]]
            def put(run,f):
                r=simp(run)[::-1]
                if len(r)>1 and sum(math.dist(a,c) for a,c in zip(r,r[1:]))>.3: W.append((round(w['y0']*10),round(y1*10),f,r))
            fl=[0 if f==0 or opens(b_,a) else 2 if f==2 else 1 for a,b_,f in zip(w['l'],w['l'][1:],w['f'])]
            if not fl: continue
            f0=fl[0]
            for q,f in zip(w['l'][1:],fl):
                if f!=f0: put(run,f0); run=[run[-1]]; f0=f
                run.append(q)
            put(run,f0)
        for p in (b['p'] if b['w'] else []):
            V=p['v']; ys=[v[2] for v in V]
            if len(V)<3 or p['f']==2: continue
            if p['f']==1:
                if max(ys)-min(ys)>.6: gab.append(V)
                continue
            P=Polygon([(v[0],v[1]) for v in V]).buffer(0)
            if max(ys)-min(ys)<.35: flat.setdefault(round(sum(ys)/len(ys)*3)/3,[]).append(P)
            elif P.area>2: slope.append(V)
    F=[]
    for y,l in flat.items():
        u=unary_union([p.buffer(.03,join_style=2) for p in l]).simplify(.08)
        for g in (u.geoms if hasattr(u,'geoms') else [u]):
            if g.area>1.2: F.append((round(y*10),[list(g.exterior.coords)[:-1]]+[list(h.coords)[:-1] for h in g.interiors if Polygon(h).area>1]))
    D[k]=dict(W=W,F=F,S=slope,G=gab)
buf=bytearray()
def vi(n):
    n=int(n); n=(-n<<1)-1 if n<0 else n<<1
    while n>127: buf.append(n&127|128); n>>=7
    buf.append(n)
def tri_area(V):
    n=np.zeros(3)
    for a,b_ in zip(V,V[1:]+V[:1]): n+=np.cross([a[0]-V[0][0],a[1]-V[0][1],a[2]],[b_[0]-V[0][0],b_[1]-V[0][1],b_[2]])
    return np.linalg.norm(n)/2
idx={}; order=sorted(H,key=lambda k:(int(grp[k][1:]),sm[k]))
for k in order:
    ox,oz=O[grp[k]]; idx[k]=len(buf); d=D[k]; st=[0,0,0]
    def pt(x,z,y=None):
        a,b_=round((x-ox)*10),round((z-oz)*10); vi(a-st[0]); vi(b_-st[1]); st[0],st[1]=a,b_
        if y is not None: e=round(y*10); vi(e-st[2]); st[2]=e
    W=[w for w in d['W'] if w[2]==0 or w[1]-w[0]>=9]; vi(len(W))
    for y0,y1,f,r in W: vi(y0); vi(y1); vi(f); vi(len(r)); [pt(*p[:2]) for p in r]
    vi(len(d['F']))
    for y,rs in d['F']: vi(y); vi(len(rs)); [(vi(len(r)),[pt(*p) for p in r]) for r in rs]
    for key,m in (('S',2.2),('G',2.5)):
        L=[V for V in d[key] if tri_area([tuple(v) for v in V])>m]; vi(len(L)); [(vi(len(V)),[pt(v[0],v[1],v[2]) for v in V]) for V in L]
key=lambda k:k if k.isidentifier() else "'"+k+"'"
js=f"// Berlin Life — {id}/data: the houses of {F0['street']}: walls, flat roofs, sloping roofs and gables from the official survey (LoD2 Berlin), made by tools/district/street/build.py. Do not edit by hand.\n// PACK: numbers of 7 bits a byte (zigzag, differences), decimetres from the middle of the group; src/districts/street.js reads it. AXIS: the middle of the road. AT: house → [group, place in PACK].\n"
js+="export const ORIGIN = {"+','.join(f'{g}:[{O[g][0]},{O[g][1]}]' for g in names)+"};\nexport const AXIS = "+json.dumps([[round(a),round(b)] for a,b in F0['axis']]).replace(' ','')+";\nexport const AT = {"+','.join(f"{key(k)}:['{grp[k]}',{idx[k]}]" for k in order)+"};\nexport const PACK = '"+base64.b64encode(bytes(buf)).decode()+"';\n"
open(OUT+'data.js','w').write(js); print(len(H),'houses in',len(names),'groups,',len(js)//1024,'KB data')
# ── skips ── every block by a point on one of its walls: exact, no neighbour can go along (CityWorker: radius 0)
pt3=lambda w:(w['l'][0][0]*.7+w['l'][1][0]*.3,w['l'][0][1]*.7+w['l'][1][1]*.3); GRID={}
for i,b in enumerate(B):
    for w in b['w']:
        if len(w['l'])>1: x,z=pt3(w); [GRID.setdefault((round(x*10)+a,round(z*10)+c),[]).append((i,x,z)) for a in(-1,0,1) for c in(-1,0,1)]
R=[]; bad=[]
for i in sorted(own):
    ok=None
    for w in B[i]['w']:
        if len(w['l'])<2: continue
        x,z=pt3(w); 
        if all(j in own for j,a,c in GRID[(round(x*10),round(z*10))] if abs(a-x)<.05 and abs(c-z)<.05): ok=(x,z); break
    if ok: R.append(ok)
    elif B[i]['w']: bad.append((own[i],round(B[i]['x']),round(B[i]['z']),round(B[i]['a'])))
R=sorted(set((round(x,2),round(z,2)) for x,z in R)); 
if bad: print('blocks that cannot be named on their own (they stay in our house):',bad)
feet={k:unary_union([Polygon([(v[0],v[1]) for v in p['v']]).buffer(.1) for i in l for p in B[i]['p'] if p['f']==0 and len(p['v'])>2]) for k,l in H.items()}
tall=[q for q in json.loads(subprocess.run(['node',HERE+'/tall.mjs'],check=True,capture_output=True,text=True).stdout) if any(f.distance(shapely.Point(q[2],q[3]))<2 for f in feet.values())]; R+=[(q[0],q[1]) for q in tall]
open(OUT+'skips.js','w').write(f"// Berlin Life — {id}/skips: the survey blocks where our own houses stand, made by tools/district/street/build.py. Radius 0 = exactly the block with a wall that has this point on its first piece (the last {len(tall)} are for the layer of tall houses seen from far). [x, z, 0, 0 = the walls stay solid]\nexport const SKIPS = [\n"+"".join('  '+', '.join(f'[{x:.2f},{z:.2f},0,0]' for x,z in R[k:k+10])+',\n' for k in range(0,len(R),10))+"];\n")
print(len(R),'survey blocks go, of which',len(tall),'in the layer of tall houses')
# ── map ──
x0,z0,x1,z1=[f(v) for f,v in ((min,[p[0] for p in pos.values()]),(min,[p[1] for p in pos.values()]),(max,[p[0] for p in pos.values()]),(max,[p[1] for p in pos.values()]))]; hor=x1-x0>z1-z0; q=0
for a in np.arange((x0 if hor else z0)-40,(x1 if hor else z1)+40,400):
    c=[p for p in pos.values() if a-20<=(p[0] if hor else p[1])<=a+420]
    if not c: continue
    o=[(min(p[1-(not hor)] for p in c) if hor else min(p[0] for p in c))-60]; e=(max(p[1] for p in c) if hor else max(p[0] for p in c))+60; u0,v0,u1,v1=(a,o[0],a+400,e) if hor else (o[0],a,e,a+400); s=3.6; I=np.full((int((v1-v0)*s),int((u1-u0)*s),3),255,'uint8'); P=lambda x,z:(int((x-u0)*s),int((z-v0)*s))
    for i,b in enumerate(B):
        if not(u0-60<b['x']<u1+60 and v0-60<b['z']<v1+60): continue
        k=own.get(i); rng=np.random.RandomState(abs(hash(k))%9999); col=tuple(int(v) for v in rng.randint(170,250,3)) if k else ((150,150,150) if taken[i] else (215,215,215))
        for p in b['p']:
            if p['f']==0 and len(p['v'])>2: cv2.fillPoly(I,[np.array([P(v[0],v[1]) for v in p['v']])],col)
        for w in b['w']:
            if k and w['y0']<1:
                for m,n_ in zip(w['l'],w['l'][1:]): cv2.line(I,P(*m),P(*n_),(90,90,90),1,cv2.LINE_AA)
    for m,n_ in zip(F0['axis'],F0['axis'][1:]): cv2.line(I,P(*m),P(*n_),(0,160,255),1,cv2.LINE_AA)
    for k,p in pos.items():
        t=P(*p); cv2.putText(I,k,(t[0]-16,t[1]+4),0,.42,(0,0,190),1,cv2.LINE_AA)
    cv2.imwrite(f'{FACTS}/{id}_map_{q}.png',I); q+=1
print(q,'maps: coloured = ours, dark grey = by hand in another district, light grey = standard')
