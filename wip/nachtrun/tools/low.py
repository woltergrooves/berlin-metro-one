import json,pickle,glob,math,numpy as np,collections
L=json.load(open('low.json'))
C=[q for q in L if q[5]<.6*q[2] and q[2]>1.6*math.sqrt(q[3]*q[4]) and q[2]>10.5]
print(len(C),'candidates')
# OSM objects near
cell=collections.defaultdict(list)
for i,q in enumerate(C): cell[(int(q[0]//50),int(q[1]//50))].append(i)
tags=[[] for _ in C]
KEEP=('man_made','historic','tower:type','tower','building:part','bridge','barrier')
for f in glob.glob('chunks/*.pkl'):
    for k,t,P in pickle.load(open(f,'rb')):
        if not (t.get('building') or t.get('man_made') or t.get('historic') or t.get('building:part') or t.get('amenity')=='place_of_worship' or t.get('landuse') in('industrial','allotments','residential') or t.get('place')=='island'): continue
        lo,hi=P.min(0),P.max(0)
        if t.get('landuse') and not t.get('building'):
            continue
        if (hi-lo).max()>400: continue
        for cx in range(int((lo[0]-8)//50),int((hi[0]+8)//50)+1):
            for cz in range(int((lo[1]-8)//50),int((hi[1]+8)//50)+1):
                for i in cell.get((cx,cz),()):
                    q=C[i]
                    if lo[0]-3<q[0]<hi[0]+3 and lo[1]-3<q[1]<hi[1]+3: tags[i].append({a:b for a,b in t.items() if a in('building','building:levels','height','man_made','historic','amenity','name','building:part','tower:type')})
K=collections.Counter()
R=[]
for q,t in zip(C,tags):
    b=[x.get('building') for x in t if x.get('building')]; lev=[float(x['building:levels']) for x in t if x.get('building:levels','').replace('.','').isdigit()]
    special=any(x.get('man_made') or x.get('historic') or x.get('amenity')=='place_of_worship' or x.get('building') in('church','chapel','tower','cathedral','water_tower','industrial','silo','storage_tank','castle','public','mosque','temple','government','civic','fire_station','commercial','office','service','transformer_tower','apartments','university','school','hospital','monastery') or x.get('building:part') or 'urm' in x.get('name','') for x in t)
    kind='special' if special else 'levels' if lev else (b[0] if b else 'none'); K[kind]+=1; R.append((q,kind,max(lev) if lev else None))
print(K.most_common(30)); json.dump(R,open('low2.json','w'))
import random; random.seed(3)
for kind in ('levels','yes','none','house','special'):
    S=[r for r in R if r[1]==kind]; print(kind,len(S)); [print('  ',r[0][:9],r[2]) for r in random.sample(S,min(7,len(S)))]
