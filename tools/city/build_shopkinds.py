"""Berlin Life - what kind of shop it is, where OpenStreetMap only says "shop" or "food": names compared with Overture Maps places (Meta, Foursquare, Microsoft; CDLA-Permissive-2.0 and Apache 2.0).
Needs overture.pkl (name, taxonomy, basic category, confidence, status, lon, lat, source) and pois.json (all shop signs of the tiles). Writes key s = [number of the sign, kind, ...] into p/<i>_<j>.json."""
import pickle,json,re,unicodedata,collections,difflib,os,sys
from pyproj import Transformer
T=Transformer.from_crs(4326,25833,always_xy=True); R=pickle.load(open('overture.pkl','rb')); P=json.load(open('pois.json'))
def norm(s): s=unicodedata.normalize('NFD',(s or '').lower().replace('ß','ss')); s=''.join(c for c in s if not unicodedata.combining(c)); return re.sub(r'[^a-z0-9 ]+',' ',s).strip()
STOP={'berlin','gmbh','the','und','cafe','restaurant','shop','store','am','im','an','der','die','das','bar','co','kg','e','k','inh'}
G=collections.defaultdict(list); X,Y=T.transform([r[5] for r in R],[r[6] for r in R])
for r,x,y in zip(R,X,Y):
    if r[4]=='permanently_closed' or not r[2] or not r[0]: continue
    x-=392000; z=5820000-y; G[(int(x//60),int(z//60))].append((norm(r[0]),r[2],r[1],r[3] or 0,x,z))
M={'fashion_and_apparel_store':'clothes','books_music_and_video_store':'books','casual_eatery':'imbiss','fast_food_restaurant':'imbiss','restaurant':'restaurant','cafe':'cafe','coffee_shop':'cafe','bar':'bar','bakery':'bakery','pharmacy_and_drug_store':'pharmacy','art_gallery':'culture','second_hand_store':'clothes','department_store':'mall','convenience_store':'spaeti','hotel':'hotel','bank_or_credit_union':'bank','dessert_shop':'cafe','ice_cream_shop':'cafe'}
C=collections.Counter(); out=collections.defaultdict(list); ex=[]; miss=collections.Counter()
for i,j,q,name,kind,x,z in P:
    if kind not in('other','shop','food'): continue
    if re.search(r'juwel|optik|brille|uhren|gold|friseur|frisor|coiff|nagel|nails|orthop|sanit|reinig|schneider',norm(name)): continue
    n=norm(name); w=set(n.split())-STOP; best=None
    for a in(-1,0,1):
        for b in(-1,0,1):
            for m,c,t,f,X1,Z1 in G.get((int(x//60)+a,int(z//60)+b),()):
                d=((X1-x)**2+(Z1-z)**2)**.5
                if d>55: continue
                v=set(m.split())-STOP; s=1 if m==n else max(difflib.SequenceMatcher(None,m,n).ratio() if abs(len(m)-len(n))<14 else 0,.9 if w and v and (w<=v or v<=w) and len(''.join(w&v))>4 else 0)
                if s>=.86 and (best is None or s-d/400>best[0]): best=(s-d/400,c,t,m,f)
    C['seen '+kind]+=1
    if not best: C['none '+kind]+=1; continue
    k=M.get(best[1]) or ('cafe' if best[2] and 'ice_cream' in best[2] else 'spaeti' if best[2] and 'convenience' in best[2] else None)
    if not k: miss[best[1]]+=1; continue
    if kind=='food' and k not in('imbiss','cafe','bar','bakery'): continue
    if kind in('shop',) and k in('restaurant','hotel','bank'): continue
    C[f'{kind}->{k}']+=1; out[(i,j)].append([q,k]); ex.append((name,kind,k,best[3]))
print(C.most_common(40)); print(miss.most_common(25)); print(ex[::max(1,len(ex)//25)]); pickle.dump(dict(out),open('shopkinds.pkl','wb'))

import os
B='/home/claude/repo/public/assets/city/p'; n=0
for (i,j),L in out.items():
    f=f'{B}/{i}_{j}.json'
    d=json.load(open(f)) if os.path.exists(f) else {}
    d['s']=[v for q in L for v in q]; json.dump(d,open(f,'w'),ensure_ascii=False,separators=(',',':')); n+=len(L)
print('written',n,'in',len(out))
