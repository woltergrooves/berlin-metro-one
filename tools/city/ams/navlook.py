import sys,struct,json,gzip,numpy as np,cv2
D='/home/claude/ams/out/'
def nav(i,j):
    d=gzip.open(f'{D}{i}_{j}.bct').read(); k,=struct.unpack_from('<I',d); m=json.loads(d[4:4+k]); t,c,p,l=m['s']['nav']; return m,np.frombuffer(d[4+k:][p:p+l],'u1').reshape(500,500)
x,z,r=map(int,sys.argv[1:4]); C=np.array([[210,210,210],[90,90,90],[170,170,190],[40,60,140],[200,120,40],[80,170,80],[150,200,220],[0,255,255]],'u1')
im=np.zeros((2*r,2*r,3),'u1')
for v in range(2*r):
    for u in range(2*r):
        X,Z=x-r+u,z-r+v; key=(X//500,Z//500); G=nav.__dict__.setdefault('c',{}); 
        if key not in G:
            try: G[key]=nav(*key)[1]
            except FileNotFoundError: G[key]=None
        if G[key] is not None: im[v,u]=C[min(7,G[key][Z%500,X%500])]
cv2.circle(im,(r,r),3,(0,0,255),-1); cv2.imwrite('/home/claude/shots/nav.png',cv2.resize(im,None,fx=800/2/r,fy=800/2/r,interpolation=0))
