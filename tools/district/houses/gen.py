import json,math,re,sys; sys.path.insert(0,'.'); from houses import H
import numpy as np,cv2
A=math.radians(-4.6);c,s=math.cos(A),math.sin(A); UV=lambda x,z:(x*c+z*s,-x*s+z*c); XZ=lambda u,v:(u*c-v*s,u*s+v*c)
B=json.load(open('/tmp/blocks.json')); own={}
for i,b in enumerate(B):
    u,v=UV(b['x'],b['z'])
    for k,(cl,bx) in H.items():
        if any(q[0]<=u<q[2] and q[1]<=v<q[3] for q in bx): own[i]=k; break
if __name__=='__main__':
    import random
    def draw(u0,v0,u1,v1,S,out):
        I=np.full((int((v1-v0)*S),int((u1-u0)*S),3),255,'uint8'); P=lambda x,z:(lambda q:(int((q[0]-u0)*S),int((q[1]-v0)*S)))(UV(x,z)); pos={}
        for i,b in enumerate(B):
            k=own.get(i); random.seed(k); col=tuple(random.randint(120,245) for _ in range(3)) if k else (90,90,90)
            for p in b['p']:
                if p['f']==0: cv2.fillPoly(I,[np.array([P(v[0],v[1]) for v in p['v']])],col)
            if k: pos.setdefault(k,[]).append((b['a'],b['x'],b['z']))
        for i,b in enumerate(B):
            for w in b['w']:
                for a,d,f in zip(w['l'],w['l'][1:],w['f']): cv2.line(I,P(*a),P(*d),(0,0,0),2 if f==0 and w['y0']<1 else 1,cv2.LINE_AA) if own.get(i) else None
        for k,l in pos.items():
            a,x,z=max(l); q=P(x,z); cv2.putText(I,k,(q[0]-14,q[1]+4),0,0.45,(0,0,180),1,cv2.LINE_AA)
        cv2.imwrite(out,I)
    draw(-2125,-10,-1545,310,2.7,'/tmp/c1.png'); draw(-1550,-80,-1030,380,3,'/tmp/c2.png'); draw(-1480,280,-970,780,3,'/tmp/c3.png')
    st={}
    for i,k in own.items():
        q=st.setdefault(k,[0,0,0,0]); q[0]+=1; q[1]+=sum(len(w['l'])-1 for w in B[i]['w']); q[2]+=sum(len(p['v']) for p in B[i]['p']); 
    print(len(H),'houses',[k for k in H if k not in st],'blocks',len(own),'walls',sum(q[1] for q in st.values()),'roof pts',sum(q[2] for q in st.values()))
