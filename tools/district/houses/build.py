# writes src/districts/linden/data.js (packed shapes) and prints the skips
import base64; import pack; from pack import *; from shapely.geometry import box
OUT='/home/claude/berlin-metro-one/src/districts/linden/'; import os; os.makedirs(OUT,exist_ok=True)
def uvpoly(P): return [XZ(*p) for p in P]
def custom(poly,eave,top,ins,name):
    """poly in uv with holes: walls up to eave, a steep roof set back by ins, a flat roof on top"""
    W=[];F=[];S=[]; inn=poly.buffer(-ins,join_style=2)
    def ring(r,ccw): r=list(r.coords)[:-1]; a=sum(p[0]*q[1]-q[0]*p[1] for p,q in zip(r,r[1:]+r[:1])); return r if (a>0)==ccw else r[::-1]
    for rs,kind in [(poly.exterior,0)]+[(h,1) for h in poly.interiors]:
        r=ring(rs,kind==1); r=uvpoly(r); W.append((0,round(eave*10),kind,r+[r[0]]))
    if ins:
        for rs in [poly.exterior]+list(poly.interiors):
            r=list(rs.coords)[:-1]; best=min([inn.exterior]+list(inn.interiors),key=lambda q:q.distance(rs) if len(q.coords)-1==len(r) else 1e9); q=list(best.coords)[:-1]
            q=[min(q,key=lambda w:math.dist(w,p)) for p in r]
            for i in range(len(r)):
                j=(i+1)%len(r); a,b=uvpoly([r[i],r[j]]); c_,d=uvpoly([q[j],q[i]]); S.append([(*a,eave),(*b,eave),(*c_,top),(*d,top)])
    g=inn if ins else poly; F.append((round(top*10),[uvpoly(list(g.exterior.coords)[:-1])]+[uvpoly(list(h.coords)[:-1]) for h in g.interiors]))
    return dict(W=W,F=F,S=S,G=[])
# Adlon: the survey gives 12 m for the whole of it, the aerial view shows seven storeys under a copper roof round two yards
ad=[i for i in own if own[i]=='adlon'][0]; P=max((Polygon([UV(v[0],v[1]) for v in p['v']]).buffer(.02) for p in B[ad]['p']),key=lambda p:p.area)
P=unary_union([Polygon([UV(v[0],v[1]) for v in p['v']]).buffer(.02,join_style=2) for p in B[ad]['p'] if p['f']==0]).buffer(1.2,join_style=2).buffer(-1.2,join_style=2)
P=(P if P.geom_type=='Polygon' else max(P.geoms,key=lambda g:g.area)); P=Polygon(P.exterior).simplify(.6)
D['adlon']=custom(P.difference(unary_union([box(-1947,176,-1911,188),box(-1938,212,-1928,234),box(-1938,246,-1928,266)])),21.8,28.6,2.6,'adlon'); print('adlon',[tuple(round(v) for v in p) for p in P.exterior.coords])
H['l70']=('nw',[]); n=box(-1819.2,58,-1750.5,101.9).difference(box(-1801,70,-1770,89)); D['l70']=custom(n,25.4,25.4,0,'l70'); up=n.buffer(-3,join_style=2); q=custom(up,29,29,0,'x'); D['l70']['W']+=[(254,290,w[2],w[3]) for w in q['W']]; D['l70']['F']=q['F']+[(254,[uvpoly(list(n.exterior.coords)[:-1])]+[uvpoly(list(h.coords)[:-1]) for h in n.interiors])]
# Quartier 206: the survey cuts its folded front into odd pieces: one plain body, the zigzag comes from extras.js
q=box(-1332.6,489.8,-1266.4,567.2); D['q206']=custom(q.difference(box(-1312,512,-1290,545)),23.2,23.2,0,'q'); q2=custom(q.buffer(-3.2,join_style=2).difference(box(-1312,512,-1290,545)),27.4,27.4,0,'q'); D['q206']['W']+=[(232,274,w[2],w[3]) for w in q2['W']]; D['q206']['F']=q2['F']+[(232,[uvpoly(list(q.exterior.coords)[:-1])]+[uvpoly(list(box(-1312,512,-1290,545).exterior.coords)[:-1])]),(180,[uvpoly([(-1312,512),(-1290,512),(-1290,545),(-1312,545)])])]
order=sorted(H,key=lambda k:H[k][0]); buf=bytearray()
def vi(n):
    n=int(n); n=(n<<1)^(n>>63) if n<0 else n<<1; n&=(1<<40)-1
    while n>127: buf.append(n&127|128); n>>=7
    buf.append(n)
def tri_area(V): 
    n=np.zeros(3)
    for a,b_ in zip(V,V[1:]+V[:1]): n+=np.cross([a[0]-V[0][0],a[1]-V[0][1],a[2]],[b_[0]-V[0][0],b_[1]-V[0][1],b_[2]])
    return np.linalg.norm(n)/2
idx={}
for k in order:
    ox,oz=O[H[k][0]]; idx[k]=len(buf); d=D[k]; st=[0,0,0]
    def pt(x,z,y=None):
        a,b_=round((x-ox)*10),round((z-oz)*10); vi(a-st[0]); vi(b_-st[1]); st[0],st[1]=a,b_
        if y is not None: e=round(y*10); vi(e-st[2]); st[2]=e
    W=[w for w in d['W'] if w[2]==0 or w[1]-w[0]>=9]; vi(len(W))
    for y0,y1,f,r in W: vi(y0); vi(y1); vi(f); vi(len(r)); [pt(*p[:2]) for p in r]
    vi(len(d['F']))
    for y,rs in d['F']: vi(y); vi(len(rs)); [(vi(len(r)),[pt(*p) for p in r]) for r in rs]
    for key,m in (('S',2.2),('G',2.5)):
        L=[V for V in d[key] if tri_area([tuple(v) for v in V])>m]; vi(len(L)); [(vi(len(V)),[pt(v[0],v[1],v[2]) for v in V]) for V in L]
b64=base64.b64encode(bytes(buf)).decode()
js="// Berlin Life — linden/data: the houses of Unter den Linden, Friedrichstraße and Gendarmenmarkt: walls, flat roofs, sloping roofs and gables from the official survey (LoD2), made by a script.\n// PACK: numbers of 7 bits a byte (zigzag, differences), decimetres from the middle of the group; lib.js unpack() reads it. Hotel Adlon and Unter den Linden 70 are not right in the survey: outline from the aerial view 2025.\n"
js+="export const ORIGIN = "+json.dumps(O).replace('"','').replace(' ','')+";\nexport const AT = "+json.dumps({k:[H[k][0],idx[k]] for k in order}).replace('"',"'").replace(' ','')+";\nexport const PACK = '"+b64+"';\n"
open(OUT+'data.js','w').write(js); print(len(js)//1024,'KB data',O)
