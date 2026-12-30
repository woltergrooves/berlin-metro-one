import json,sys,numpy as np; sys.argv=['x','0','0','1']; src=open(__import__('os').path.join(__import__('os').path.dirname(__file__), 'navlook.py')).read().split("x,z,r=")[0]; exec(src)
P=np.array(json.load(open('boat.json')),float); s=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; C={}
def nv(x,z):
    k=(int(x//500),int(z//500)); 
    if k not in C: C[k]=nav(*k)[1]
    return C[k][int(z%500),int(x%500)]
q=np.arange(0,s[-1],1.); X=np.interp(q,s,P[:,0]); Z=np.interp(q,s,P[:,1]); d=[nv(a,b)!=4 for a,b in zip(X,Z)]; I=[]; i=0
while i<len(d):
    if d[i]:
        j=i
        while j<len(d) and any(d[j:j+4]): j+=1
        if j-i>=3: I.append([i,j])
        i=j
    i+=1
print(round(s[-1]),I)
