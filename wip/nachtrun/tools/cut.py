import osmium,pickle,numpy as np,os,glob
from pyproj import Transformer
T=Transformer.from_crs(4326,25833,always_xy=True)
KEY=('building','building:part','amenity','leisure','tourism','historic','man_made','natural','landuse','water','waterway','barrier','railway','highway','shop','attraction','memorial','artwork_type','bridge','aeroway','craft','office','sport','public_transport','military','place')
W=[];N=[0]; os.makedirs('chunks',exist_ok=True); [os.remove(f) for f in glob.glob('chunks/*')]
def flush():
    if not W: return
    lens=[len(P) for _,_,P in W]; a=np.array([p for _,_,P in W for p in P]); x,z=T.transform(a[:,0],a[:,1]); q=np.round(np.stack([x-392000,5820000-z],1),1).astype('f4'); o=0; out=[]
    for (k,t,_),n in zip(W,lens): out.append((k,t,q[o:o+n])); o+=n
    pickle.dump(out,open(f'chunks/{N[0]:03d}.pkl','wb'),-1); N[0]+=1; W.clear()
class H(osmium.SimpleHandler):
    def add(s,k,t,P): W.append((k,t,P)); len(W)>=60000 and flush()
    def node(s,n):
        t={x.k:x.v for x in n.tags}
        if t and any(k in t for k in KEY) and ('name' in t or not t.get('highway')) and t.get('natural')!='tree' and t.get('barrier') is None: s.add('n',t,[(n.location.lon,n.location.lat)])
    def way(s,w):
        t={x.k:x.v for x in w.tags}
        if not any(k in t for k in KEY): return
        if t.get('building') and len([k for k in t if not k.startswith('addr')])<2 and 'name' not in t: return
        try: s.add('w',t,[(q.lon,q.lat) for q in w.nodes])
        except osmium.InvalidLocationError: pass
    def area(s,a):
        if a.from_way(): return
        t={x.k:x.v for x in a.tags}
        if any(k in t for k in KEY):
            for r in a.outer_rings(): s.add('r',t,[(q.lon,q.lat) for q in r])
H().apply_file('berlin.osm.pbf',locations=True,idx='sparse_file_array,/home/claude/work/nodes.idx'); flush()
