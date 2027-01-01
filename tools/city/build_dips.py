"""Berlin Life - the motorways go under the streets (30 Dec 2026, roadmap 44; since 31 Dec, B4, not only the A100 but also the A103, A111, A113, A114 and A115). Where a street, a path or
another motorway crosses one without a corner, the motorway lies 5.4 m lower there, and comes back up over about 65 m on either side. Beside water it stays up: it is a bridge there. Ramps that end on a street stay level with it; between them and the sunken road stands a wall.
  python3 tools/city/build_dips.py      (needs numpy, scipy and the tiles of scripts/fetch-city.mjs; reads nav/car.bin and w2/, about 1 minute)
Writes public/assets/city/h/dips.bin (deflate): Uint32 length, JSON { t: { "i_j": number }, g: [[x, z] …] = no wall here, l: [[lanes, x, z, x, z …] …] = the road in the Britz tunnel }, then per tile 250 x 250 bytes depth (3 cm, one per 2 m) and 250 x 250 bytes: 1 = sunken road, 2 = a deck lies over it.
Read by src/city/Dips.js. Run it again after build_nav.py. Prints what is too low or too steep.
The A100 comes first and goes under the others; those are laid beside it in squares of 8 km. What only driving finds (LEVEL, DECKS, GATES) stands below for the A100 and in dips_hand.json for
the others: `node tools/street/dips.mjs` drives every road through it, and with --write adds what it found to that file; then run this again, until it finds nothing."""
import zlib
import gzip,json,struct,numpy as np
import os as _o
R=_o.path.join(_o.path.dirname(_o.path.abspath(__file__)),'../../public/assets/city/')
def load():
    u=open(R+'nav/car.bin','rb').read(); u=gzip.decompress(u) if u[:2]==b'\x1f\x8b' else u
    n,=struct.unpack_from('<I',u); j=json.loads(u[4:4+n]); b=u[4+n:]; A={'names':j['names']}
    for k,(t,c,o) in j['s'].items():
        w=int(t[1]); a=np.zeros(c,'u4')
        for q in range(w): a|=np.frombuffer(b,'u1',c,o+q*c).astype('u4')<<(8*q)
        A[k]=a.astype({'i4':'i4','u2':'u2','i2':'i2','u1':'u1','i1':'i1'}.get(t,'u4')) if t[0]!='i' or w!=2 else a.astype('u2').astype('i2')
    A['at']=np.r_[0,np.cumsum(A['en'].astype(int))]
    return A
def shape(A,e):
    x=int(A['nx'][A['ea'][e]]);z=int(A['nz'][A['ea'][e]]);P=[(x/4,z/4)]
    for i in range(A['at'][e],A['at'][e+1]): x+=int(A['px'][i]);z+=int(A['pz'][i]);P.append((x/4,z/4))
    P.append((A['nx'][A['eb'][e]]/4,A['nz'][A['eb'][e]]/4));return P
def tile(i,j,c={}):
    if (i,j) in c:return c[i,j]
    try:b=open(f'{R}t2/{i}_{j}.bct','rb').read()
    except: c[i,j]=np.full((500,500),255,'u1');return c[i,j]
    b=gzip.decompress(b) if b[:2]==b'\x1f\x8b' else b;n,=struct.unpack_from('<I',b);m=json.loads(b[4:4+n]);_,cc,o,l=m['s']['nav'];a=np.frombuffer(b,'u1',l,4+n+o).reshape(500,500)
    if m['v']==2:a=np.bitwise_xor.accumulate(a,axis=0)
    c[i,j]=a;return a
import sys,types,math,heapq,collections,time
from scipy import ndimage as ndi
G=2.0; DEEP=5.4; SLOPE=0.085
A=load();E=len(A['ea']);ek=A['ek'];S=[None]*E
def sh(e):
    if S[e] is None:S[e]=shape(A,e)
    return S[e]
name=lambda e:A['names'][A['em'][e]]
britz=lambda e:any(300<p[0]<2300 and 6250<p[1]<6650 for p in sh(e))          # one of the two sides of the tunnel has no name on the map
def nearby(mx):
    """Is a road within 300 m of these points?"""
    N={(int(x//100)+a,int(z//100)+b) for x,z in mx for a in range(-3,4) for b in range(-3,4)}
    return N,lambda P:any((int(x//100),int(z//100)) in N for x,z in P)
def stroke(M,P,hw):
    w=WIN
    for i in range(1,len(P)):
        a,b=P[i-1],P[i];x0=int((min(a[0],b[0])-hw-w.X0)/G);x1=int((max(a[0],b[0])+hw-w.X0)/G)+1;z0=int((min(a[1],b[1])-hw-w.Z0)/G);z1=int((max(a[1],b[1])+hw-w.Z0)/G)+1
        x0=max(x0,0);z0=max(z0,0);x1=min(x1,w.W);z1=min(z1,w.HH)
        if x1<=x0 or z1<=z0:continue
        gx,gz=np.meshgrid((np.arange(x0,x1)+.5)*G+w.X0,(np.arange(z0,z1)+.5)*G+w.Z0);dx,dz=b[0]-a[0],b[1]-a[1];l=dx*dx+dz*dz or 1e-9;t=np.clip(((gx-a[0])*dx+(gz-a[1])*dz)/l,0,1);M[z0:z1,x0:x1]|=np.hypot(gx-a[0]-dx*t,gz-a[1]-dz*t)<=hw
sys.path.insert(0,_o.path.dirname(_o.path.abspath(__file__)))
from cutlib import tracks
_c=zlib.decompress(open(R+'h/cuts.bin','rb').read());_n,=struct.unpack_from('<I',_c);_t=json.loads(_c[4:4+_n])['t']
def cutting(x,z):
    k=_t.get(f'{math.floor(x/500)}_{math.floor(z/500)}')
    return k is not None and _c[4+_n+k*127*127+int((z%500+2)/4)*127+int((x%500+2)/4)]&127>5
RAILS=[];BELOW=[];HIGH=[]
for _k,_p,_h in tracks(R):
    if _k==3:continue
    for _i in range(1,len(_p)):
        _a,_b=_p[_i-1],_p[_i];_m=max(1,int(math.dist(_a,_b)//40)+1)
        for _q in range(_m):
            _u,_v=_a+(_b-_a)*_q/_m,_a+(_b-_a)*(_q+1)/_m;_w=(_u+_v)/2
            _y=_h[_i-1]+(_h[_i]-_h[_i-1])*(_q+.5)/_m
            if _y>=2:HIGH.append((tuple(_u),tuple(_v),_y))
            if _y<2:(BELOW if cutting(*_w) else RAILS).append((tuple(_u),tuple(_v)))
def lay(main,first,HAND):
    """main = the edges that go down. first: this is the A100. → { (i, j): [depth, bits] }"""
    global WIN,near,isnear
    near,isnear=nearby([p for e in main for p in sh(e)])
    mx=[p for e in main for p in sh(e)];X0=int(min(p[0] for p in mx)//500-1)*500;Z0=int(min(p[1] for p in mx)//500-1)*500;X1=int(max(p[0] for p in mx)//500+2)*500;Z1=int(max(p[1] for p in mx)//500+2)*500
    links=[e for e in range(E) if ek[e]&7==0 and e not in set(main) and (first or e not in A100) and isnear(sh(e))]
    others=[e for e in range(E) if ek[e]&7 and isnear(sh(e))]
    nodes=collections.Counter()
    for e in main+links:nodes[A['ea'][e]]|=1;nodes[A['eb'][e]]|=1
    street_nodes={n for e in others for n in (A['ea'][e],A['eb'][e])}
    HWI=[6,6,6.5,5.8,5,4.5,3.5,3]
    # crossings of the main carriageway with anything that shares no corner
    def segs(es):
        for e in es:
            P=sh(e)
            for i in range(1,len(P)):yield e,P[i-1],P[i]
    ms=collections.defaultdict(list)
    for e,a,b in segs(main):
        for cx in range(int(min(a[0],b[0])//50),int(max(a[0],b[0])//50)+1):
            for cz in range(int(min(a[1],b[1])//50),int(max(a[1],b[1])//50)+1):ms[cx,cz].append((e,a,b))
    def cross(a,b,c,d):
        rx,rz=b[0]-a[0],b[1]-a[1];sx,sz=d[0]-c[0],d[1]-c[1];D=rx*sz-rz*sx
        if abs(D)<1e-9:return None
        t=((c[0]-a[0])*sz-(c[1]-a[1])*sx)/D;u=((c[0]-a[0])*rz-(c[1]-a[1])*rx)/D
        return (a[0]+rx*t,a[1]+rz*t) if 0<=t<=1 and 0<=u<=1 else None
    hits=[]
    def look(lab,items,hw):
        for e,c,d in items:
            seen=set()
            for cx in range(int(min(c[0],d[0])//50),int(max(c[0],d[0])//50)+1):
                for cz in range(int(min(c[1],d[1])//50),int(max(c[1],d[1])//50)+1):
                    for m,a,b in ms.get((cx,cz),()):
                        if lab!='foot' and {A['ea'][m],A['eb'][m]}&{A['ea'][e],A['eb'][e]}:continue
                        p=cross(a,b,c,d)
                        if p:hits.append((p[0],p[1],lab,name(e) if lab!='foot' else '',hw(e),(c,d)))
    look('street',segs(others),lambda e:HWI[ek[e]&7])
    look('ramp',segs(links),lambda e:4.5 if ek[e]&8 else 8)
    import glob,os
    foot=[]
    for f in glob.glob(R+'w2/*.bin'):
        i,j=map(int,os.path.basename(f)[:-4].split('_'))
        if (i+1)*2000<X0 or i*2000>X1 or (j+1)*2000<Z0 or j*2000>Z1:continue
        u=open(f,'rb').read();u=gzip.decompress(u) if u[:2]==b'\x1f\x8b' else u;D=np.frombuffer(u,'<i2').astype(int);p=0
        while p<len(D):
            k,n=D[p],D[p+1];q=np.cumsum(D[p+2:p+2+2*n].reshape(-1,2),axis=0)/4;p+=2+2*n
            if k&6:continue                        # streets for cars were looked at already
            P=[(i*2000+a,j*2000+b) for a,b in q]
            for t in range(1,len(P)):foot.append((k,P[t-1],P[t]))
    under=[];cuts=[p for c,d in BELOW if isnear((c,d)) for cx in range(int(min(c[0],d[0])//50),int(max(c[0],d[0])//50)+1) for cz in range(int(min(c[1],d[1])//50),int(max(c[1],d[1])//50)+1) for m,a,b in ms.get((cx,cz),()) for p in [cross(a,b,c,d)] if p]
    if not first:   # and where it is the bridge over the A100
        for e,c,d in segs(a100):
            for m,a,b in {q for cx in range(int(min(c[0],d[0])//50),int(max(c[0],d[0])//50)+1) for cz in range(int(min(c[1],d[1])//50),int(max(c[1],d[1])//50)+1) for q in ms.get((cx,cz),())}:
                p=None if {A['ea'][m],A['eb'][m]}&{A['ea'][e],A['eb'][e]} else cross(a,b,c,d)
                if p:under.append(p)
    # railways that cross at the height of the street get a bridge as well (their tracks are not in the network); one in a cutting lies below, one on a bank above
    for a,b in RAILS:
        if isnear((a,b)):foot.append((0,a,b))
    look('foot',foot,lambda e:2.5)
    nm=len(hits);keep=ms;ms=collections.defaultdict(list)
    for e,a,b in segs(links):
        for cx in range(int(min(a[0],b[0])//50),int(max(a[0],b[0])//50)+1):
            for cz in range(int(min(a[1],b[1])//50),int(max(a[1],b[1])//50)+1):ms[cx,cz].append((e,a,b))
    look('street',segs(others),lambda e:HWI[ek[e]&7]);look('foot',foot,lambda e:2.5)
    ms=keep;print(collections.Counter(h[2] for h in hits),nm)
    # a ramp lies open to the main carriageway only where it leaves or joins it; further on, beside it, there is a wall between them
    mainpts=collections.defaultdict(list)
    for e,a,b in segs(main):
        n=max(1,int(math.dist(a,b)//4))
        for q in range(n+1):
            x=a[0]+(b[0]-a[0])*q/n;z=a[1]+(b[1]-a[1])*q/n;mainpts[int(x//20),int(z//20)].append((x,z,max(6.5,int(A['el'][e])*1.8+1.6)))
    def tomain(x,z):
        b=99
        for i in range(-1,2):
            for j in range(-1,2):
                for u,v,h in mainpts.get((int(x//20)+i,int(z//20)+j),()):b=min(b,math.hypot(u-x,v-z)-h)
        return b
    mainnodes={n for e in main for n in (A['ea'][e],A['eb'][e])};inc=collections.defaultdict(list)
    for e in links:inc[A['ea'][e]].append(e);inc[A['eb'][e]].append(e)
    allhits=hits;nmain=hits[:nm];res={}
    BIG=10**6 if first else 8000;wins=[(a,b,min(a+BIG,X1),min(b+BIG,Z1)) for a in range(X0,X1,BIG) for b in range(Z0,Z1,BIG)]
    for wx0,wz0,wx1,wz1 in wins:
        if not any(wx0-1000<=x<wx1+1000 and wz0-1000<=z<wz1+1000 for x,z in mx):continue
        X0,Z0,X1,Z1=(wx0,wz0,wx1,wz1) if first else (wx0-1000,wz0-1000,wx1+1000,wz1+1000);W=int((X1-X0)/G);HH=int((Z1-Z0)/G);print('grid',W,HH,X0,Z0);WIN=types.SimpleNamespace(X0=X0,Z0=Z0,W=W,HH=HH)
        inw=lambda x,z:X0+60<x<X1-60 and Z0+60<z<Z1-60;hits=[h for h in allhits if inw(h[0],h[1])];nmh=[h for h in nmain if inw(h[0],h[1])]
        nav=np.full((HH,W),255,'u1')
        for i in range(int(X0//500),int(X1//500)):
            for j in range(int(Z0//500),int(Z1//500)):
                if any((i*5+a,j*5+b) in near for a in range(6) for b in range(6)):
                    t=tile(i,j);a=int((j*500-Z0)/G);b=int((i*500-X0)/G);nav[a:a+250,b:b+250]=t[1::2,1::2]
        C=np.zeros((HH,W),bool);Lk=C.copy();St=C.copy();Core=C.copy()
        for e in main:stroke(C,sh(e),max(6.5,int(A['el'][e])*1.8+1.6));stroke(Core,sh(e),3.0)
        deck=np.zeros((HH,W),bool);deckall=deck.copy()
        near_st=np.zeros((HH,W),bool)
        for h in hits:
            (c,d)=h[5];stroke(deck,[c,d],h[4]);stroke(near_st,[c,d],h[4]+8)
        # whole streets, not only the crossing segment
        hot=np.zeros((HH,W),bool)
        for h in hits:
            x,z=int((h[0]-X0)/G),int((h[1]-Z0)/G);hot[max(0,z-20):z+20,max(0,x-20):x+20]=1
        full=np.zeros((HH,W),bool);wide=full.copy()
        for e in others:
            if any(0<=int((z-Z0)/G)<HH and 0<=int((x-X0)/G)<W for x,z in sh(e)):
                stroke(full,sh(e),HWI[ek[e]&7]);stroke(wide,sh(e),HWI[ek[e]&7]+8)
        fd=np.zeros((HH,W),bool)
        for h in hits:
            if h[2]=='foot':stroke(fd,list(h[5]),2.5)
            if h[2]=='ramp':stroke(fd,list(h[5]),h[4])
        deck=(full|(wide&(nav==2)))&hot|fd
        deck=ndi.binary_closing(deck,ndi.generate_binary_structure(2,1),iterations=3)|deck
        for e in links:stroke(Lk,sh(e),3.4+int(A['el'][e])*1.0 if ek[e]&8 else 8)
        C=ndi.binary_closing(C,np.ones((3,3)),iterations=3)
        # a house right across the carriageway is the mouth of a tunnel, and grass over all of it is the tunnel itself (Britz): the road goes on below
        # The Britz tunnel (1.7 km): everything over it is a deck. The network of the tiles leaves tunnels out, so the lines on its road are written along
        bx=(np.arange(W)+.5)*G+X0;brit=np.zeros((HH,W),bool)
        if first:brit[int((6300-Z0)/G):int((6600-Z0)/G)]=((bx>440)&(bx<2085))[None,:]
        hl,hn=ndi.label(C&((nav==3)|brit));mouth=np.isin(hl,np.setdiff1d(np.unique(hl[Core]),[0]));print('mouths',mouth.sum()*G*G,'m2')
        nav[mouth]=1
        C&=(nav!=3)&(nav!=4);region=C|(Lk&(nav!=3)&(nav!=4))
        # where a ramp is a street: at corners with streets, and where it runs into a street
        surf=np.zeros((HH,W),bool)
        ls=collections.defaultdict(list)
        for e in links:
            for n in (A['ea'][e],A['eb'][e]):
                if n in street_nodes:stroke(surf,[(A['nx'][n]/4,A['nz'][n]/4)]*2,8)
        over=np.zeros((HH,W),bool)
        for h in nmh:
            if h[2]=='ramp':x,z=int((h[0]-X0)/G),int((h[1]-Z0)/G);over[max(0,z-12):z+12,max(0,x-12):x+12]=1
        lkw=np.zeros((HH,W),bool)
        for h in nmh:
            if h[2]=='ramp':stroke(lkw,list(h[5]),h[4]+2)
        surf|=lkw&over&~C
        region&=~(surf&~C)
        joined=np.zeros((HH,W),bool)
        todo=[(n,e) for n in mainnodes for e in inc[n]];done=set()
        while todo:
            n,e=todo.pop()
            if (n,e) in done:continue
            done.add((n,e));P=sh(e);P=P if A['ea'][e]==n else P[::-1];go=True
            for i in range(1,len(P)):
                a,b=P[i-1],P[i];k=max(1,int(math.dist(a,b)//4));last=a
                for q in range(1,k+1):
                    p=(a[0]+(b[0]-a[0])*q/k,a[1]+(b[1]-a[1])*q/k);stroke(joined,[last,p],6.5);last=p
                    if tomain(*p)>2.8:go=False;break
                if not go:break
            if go:
                m=A['eb'][e] if A['ea'][e]==n else A['ea'][e];todo+=[(m,f) for f in inc[m]]
        for e in links:
            if britz(e):stroke(joined,[p for p in sh(e) if 440<p[0]<1400] or [(0,0)],6.5)
        region&=~(ndi.binary_dilation(C,np.ones((3,3)))&~C&~joined)
        print('deck on main',(deck&C).sum()*G*G,'m2')
        st=np.zeros((HH,W),bool)
        for hw,*q in HAND.get('stay',[]):stroke(st,list(zip(q[::2],q[1::2])),hw)
        region&=~(st&~C)
        def geo(seed,lim,own=None):
            D=np.full((HH,W),1e9,'f4');q=[]
            for z,x in zip(*np.nonzero(seed)):D[z,x]=0;q.append((0.0,int(z),int(x)))
            heapq.heapify(q);N=[(a,b,math.hypot(a,b)*G) for a in range(-2,3) for b in range(-2,3) if math.gcd(a,b)==1]
            while q:
                d,z,x=heapq.heappop(q)
                if d>D[z,x] or d>lim:continue
                for a,b,l in N:
                    u,v=z+a,x+b
                    if 0<=u<HH and 0<=v<W and region[u,v] and d+l<D[u,v] and (not(a and b) or (region[z+int(a/2),x+int(b/2)] and region[u-int(a/2),v-int(b/2)] if abs(a)+abs(b)>2 else region[z,v] and region[u,x])):
                        D[u,v]=d+l
                        if own is not None:own[u,v]=own[z,x]
                        heapq.heappush(q,(d+l,u,v))
            return D
        t=time.time();st8=np.ones((3,3))
        seed=(deck|mouth)&region&~(ndi.binary_dilation(surf,st8,iterations=4)&~C)
        # Places where a road leaves the sunken part sideways or comes in there: level with the street, so that nobody drops down a step
        lv=np.zeros((HH,W),bool)
        for x,z in HAND["level"]:stroke(lv,[(x,z)]*2,5)
        U=geo(ndi.binary_dilation(surf&~C,st8)&region&~C|lv&region,90)
        # over water, and over a railway in its cutting, a motorway is a bridge: it stays up
        # (only a motorway that goes down has to mind those; one that goes up minds the A100 alone)
        wet=np.zeros((HH,W),bool);dry=wet.copy()
        if not first:
            for p in under:stroke(dry,[p,p],9)
            for p in under+cuts:stroke(wet,[p,p],9)
            wet=(wet|ndi.binary_dilation(nav==4,st8,iterations=5))&C;dry&=C
        far=np.full((HH,W),1e9,'f4');UwD=geo(wet,90) if wet.any() else far;UwU=geo(dry,90) if dry.any() else far;ft=set()
        other=np.zeros((HH,W),'f4')                # what the A100 does here already (signed), for the others
        if BEFORE:
            for i in range(int(X0//500),int(X1//500)):
                for j in range(int(Z0//500),int(Z1//500)):
                    if (i,j) in BEFORE:a=int((j*500-Z0)/G);b=int((i*500-X0)/G);d,m=BEFORE[i,j];other[a:a+250,b:b+250]=np.where(m&1,np.where(m&4,-1.0,1.0)*d*0.03,0)
        fl=np.zeros((HH,W),bool)
        for x,z,r in HAND.get('flat',[]):stroke(fl,[(x,z)]*2,r)
        seed&=~fl
        lab,nl=ndi.label(ndi.binary_dilation(seed,st8,iterations=3));drop=0;tight=[]
        # Up or down? Measured in the surface model for every crossing (dips_side.json). Where two neighbours want something else and there is no room between them, the most votes decide
        vote=np.zeros(nl+1)
        for x,z,lab_,nm_,hw_,sg_ in hits:
            k=lab[int((z-Z0)/G),int((x-X0)/G)];v=SIDE.get((round(x),round(z)),0)
            if k:vote[k]+=v
        vote[0]=0;hard=np.unique(lab[(mouth|brit)&region]);vote[hard]=-1e6;own=lab.copy();D=geo(seed,DEEP/SLOPE+4,own);grp=np.arange(nl+1)
        rail=np.full((HH,W),99,'f4')
        for a,b,y in HIGH:
            if isnear((a,b)):M=np.zeros((HH,W),bool);stroke(M,[a,b],3);rail[M]=np.minimum(rail[M],y)
        for turn in range(400):
            side=np.where(np.array([vote[grp==grp[k]].sum() for k in range(nl+1)])>0,-1,1);sg=side[own];Uw=np.where(sg<0,UwU,UwD)
            dep=np.minimum(np.minimum(np.clip(DEEP-SLOPE*D,0,None),U*0.12),Uw*0.12);dep[~region]=0
            hitrail=np.unique(own[(sg<0)&(dep>0.3)&(rail<dep+4.6)])
            if len(hitrail):vote[hitrail]=-1e6;continue
            bad=collections.Counter()
            for A_,B_ in (((slice(None),slice(None,-1)),(slice(None),slice(1,None))),((slice(None,-1),slice(None)),(slice(1,None),slice(None)))):
                m=(dep[A_]>0.12)&(dep[B_]>0.12)&(sg[A_]!=sg[B_])
                for a,b,d in zip(own[A_][m],own[B_][m],dep[A_][m]):bad[min(a,b),max(a,b)]=max(bad[min(a,b),max(a,b)],d)
            if not bad:break
            (a,b),_d=bad.most_common(1)[0];grp[grp==grp[b]]=grp[a]
        sg=side[own];print('clusters up',int((side[1:]<0).sum()),'down',int((side[1:]>0).sum()),'turns',turn)
        for i,sl in enumerate(ndi.find_objects(lab),1):
            m=(lab[sl]==i)&seed[sl]
            if not m.any():continue
            u=U[sl][m].min();Uw=UwU if side[i]<0 else UwD
            if Uw[sl][m].min()*0.085<4.6:zz,xx=np.nonzero(m);cx,cz=(xx.mean()+sl[1].start)*G+X0,(zz.mean()+sl[0].start)*G+Z0;ft.add((round(cx),round(cz),round(float(Uw[sl][m].min())),'/'.join(sorted({f'{h[2]} {h[3]}'.strip() for h in hits if math.hypot(h[0]-cx,h[1]-cz)<30}))));seed[sl]&=~m;continue
            if (m&C[sl]).sum()<4:
                if u*0.12<4.6 or m.sum()<6:seed[sl]&=~m;drop+=1
            elif u*0.12<4.6:zz,xx=np.nonzero(m);tight.append((round(float(u)),round((xx.mean()+sl[1].start)*G+X0),round((zz.mean()+sl[0].start)*G+Z0)))
        print('clusters',nl,'ramps left level',drop,'tight',tight)
        own=lab.copy();D=geo(seed,DEEP/SLOPE+4,own);sg=side[own];Uw=np.where(sg<0,UwU,UwD);dep=np.clip(DEEP-SLOPE*D,0,None);dep=np.minimum(np.minimum(dep,U*0.12),Uw*0.12);dep[~region]=0
        clash=(other*sg<0)&(dep>0.03)
        if clash.any():     # the A100 goes the other way here: level where they meet
            V=geo(ndi.binary_dilation(clash,st8)&region,90);dep=np.minimum(dep,V*0.12);print('meets the A100 the other way',int(clash.sum()))
        low=seed&C&(dep<4.4);print('too low under a deck on the main road',low.sum()*G*G)
        zz,xx=np.nonzero(low);print(sorted({(int(x*G+X0)//60*60,int(z*G+Z0)//60*60) for x,z in zip(xx,zz)}))
        deck=(deck|mouth)&(seed|~region)
        print('beside water or over a railway, stays up',sorted(ft));print('dug m2',(dep>0.04).sum()*G*G,time.time()-t)

        # Roads that stay up and still have no deck under them (found by driving every one of them through Dips.level): begin, middle, end, half width
        for x0,z0,x1,z1,x2,z2,hw in HAND["decks"]:
            M=np.zeros((HH,W),bool);stroke(M,[(x0,z0),(x1,z1),(x2,z2)],hw);seed|=M&region
        seed|=region&brit&(dep>4.4)
        # the depth goes on a little under the walls, so that the edge is not soft
        on=region&((dep>0.03)|lv);ext=np.where(on,dep*sg,0);w=on.astype('f4');cur=ext.copy();have=on.copy()
        for _ in range(4):
            s=ndi.convolve(np.where(have,cur,0),st8,mode='constant');n=ndi.convolve(have.astype('f4'),st8,mode='constant');new=(~have)&(n>0);cur[new]=s[new]/n[new];have|=new
        bits=on.astype('u1')|((seed&on).astype('u1')<<1);
        for i in range(int(wx0//500),int(wx1//500)):
            for j in range(int(wz0//500),int(wz1//500)):
                a=int((j*500-Z0)/G);b=int((i*500-X0)/G);m=bits[a:a+250,b:b+250]
                if not m.any() and not have[a:a+250,b:b+250].any():continue
                res[i,j]=[np.clip(np.round(np.abs(cur[a:a+250,b:b+250])/0.03),0,255).astype('u1'),m|np.where(cur[a:a+250,b:b+250]<0,4,0).astype('u1')]
    return res,set(links)

LEVEL=[(-7070,3801),(-6022,4482),(-4531,5225),(-4235,5282),(-4458,5183),(-8617,-711),(-6982,3760),(-8440,937),(-8461,931),(-8462,942),(-8465,948),(-9111,1910),(-9123,1947)]
DECKS=[[-8617,-736,-8617,-727,-8617,-719,6.5],[-8500,-96,-8492,-96,-8484,-96,7],[-8033,-1707,-8033,-1707,-8033,-1707,4.5],[-8489,-110,-8498,-110,-8506,-110,7],[-7610,-2424,-7611,-2424,-7612,-2424,5],[-7633,-2426,-7634,-2426,-7634,-2426,5],[-7635,-2426,-7636,-2427,-7636,-2427,5],[-7899,-1739,-7898,-1739,-7897,-1740,6.5],[-7413,-1786,-7412,-1786,-7411,-1786,4.5],[-7382,3361,-7382,3361,-7382,3361,4.5],[-7405,3372,-7405,3373,-7405,3373,4.5],[-6250,4424,-6237,4418,-6216,4404,4.5],[-6053,4479,-6048,4480,-6043,4480,6.5],[-6042,4480,-6035,4481,-6028,4482,6.5],[-4495,5210,-4495,5210,-4495,5210,6.5],[-4014,4937,-4014,4937,-4014,4937,4.5],[-4407,4507,-4400,4514,-4392,4522,4.5],[-4469,5190,-4465,5188,-4463,5186,6.5],[-4255,5334,-4260,5333,-4250,5336,5],[-4495,5209,-4482,5200,-4469,5191,6.5],[-4249,5336,-4247,5337,-4245,5337,5],[-4267,5331,-4266,5331,-4264,5332,5],[-4264,5333,-4265,5336,-4265,5338,7],[-4251,5342,-4251,5338,-4250,5336,7],[-4250,5335,-4243,5306,-4237,5287,4.5],[122,6501,122,6501,122,6501,4.5],[2928,6269,2933,6272,2938,6275,6.5],[2902,6253,2920,6249,2952,6242,6.5]]
GATES=[[-8380,931],[-8375,931],[-8361,931],[-8436,931],[-8473,931],[-8489,931],[-8576,2291],[-8573,2296],[-8595,-931],[-7434,3337],[-7073,3796],[-7075,3800],[-7074,3804],[-6943,3692],[-6507,4266],[-6581,4237],[-6576,4241],[-6065,4486],[-5842,-2315],[-5839,-2314],[-5526,4411],[-2939,5240],[-2936,5239],[-1669,5500],[2345,6358],[2337,6345],[2343,6344],[2552,6317],[2573,6311],[2938,6275],[-8617,-706],[-8445,940],[-8456,931],[-7617,-2490],[-7382,3361],[-7415,3319],[-7416,3316],[-6981,3764],[-5511,4453],[-5513,4602],[-4129,4850],[-4126,4853],[-4391,4523],[-4387,4528],[-3672,5023],[-2748,5338],[-2487,5378],[123,6503],[2966,6300],[2873,6245],[2954,6289],[2958,6292],[-8445,934],[-6026,4485],[-6020,4486],[-7433,3340],[-6980,3674],[-7668,-2341],[-7669,-2335],[-8594,-915],[-8620,-716],[-6949,3711],[-8376,2550],[-8464,944],[-8467,950]]
_s=json.load(open(_o.path.join(_o.path.dirname(_o.path.abspath(__file__)),'dips_side.json')));SIDE={tuple(p):v for k,v in (('up',1),('down',-1)) for p in _s[k]};BEFORE={}
HAND=json.load(open(_o.path.join(_o.path.dirname(_o.path.abspath(__file__)),'dips_hand.json')))
a100=[e for e in range(E) if ek[e]==0 and (name(e)=='A 100' or britz(e))]
A100=set(a100)
T1,_=lay(a100,True,{'level':LEVEL+HAND['level'],'decks':DECKS+HAND['decks']})
rest=[e for e in range(E) if ek[e]==0 and name(e) in ('A 103','A 111','A 113','A 114','A 115','A 117') and e not in set(a100)]
if 'A100' in _o.environ:T2={}
else:BEFORE=T1;T2,_=lay(rest,False,HAND)
for k,(d,m) in T2.items():
    if k in T1:o=T1[k];deck=((o[1]|m)&2);deeper=d>o[0];o[0]=np.where(deeper,d,o[0]);o[1]=(o[1]|m)&1|deck|np.where(deeper,m,o[1])&4
    else:T1[k]=[d,m]
TUN=[[int(A['el'][e])]+[round(v,1) for p in sh(e) for v in p] for e in a100 if any(440<p[0]<2085 and 6300<p[1]<6600 for p in sh(e))]
t={};out=[]
for (i,j),(d,m) in sorted(T1.items()):t[f'{i}_{j}']=len(out);out.append(d.tobytes()+m.tobytes())
h=json.dumps({'t':t,'g':GATES+HAND['gates'],'l':TUN},separators=(',',':')).encode();f=zlib.compress(struct.pack('<I',len(h))+h+b''.join(out),9);open(R+'h/dips.bin','wb').write(f);print(len(t),'tiles',len(f)//1024,'KB')
