# facts.py <street> : everything that is officially known about every house along one street, in one file. Open data only: addresses, houses (ALKIS), monuments and age of the blocks (Geoportal Berlin, dl-de/zero), OpenStreetMap (ODbL).
# The list of streets stands in STREETS. Output: $FACTS/<id>.json and <id>.txt (one line per house, to read), <id>_monuments.txt (what the monument office says: read for facts, never copy sentences). City metres: x east, z south.
import json,os,re,sys,html,math,subprocess,urllib.request,urllib.parse,time
from concurrent.futures import ThreadPoolExecutor
import numpy as np, shapely
from shapely.geometry import shape,Point,LineString,Polygon,box
from shapely.ops import unary_union,linemerge,transform as warp
from pyproj import Transformer
HERE=os.path.dirname(os.path.abspath(__file__)); REPO=os.path.abspath(HERE+'/../../..'); OUT=os.environ.get('FACTS','/home/claude/work/facts'); os.makedirs(OUT+'/cache',exist_ok=True)
# id: (name, districts of the address register, box x0 z0 x1 z1, how far a front may stand from the middle of the road)
STREETS={'torstrasse':('Torstraße',['Mitte','Pankow'],(-1480,-1300,560,-820),30),
 'friedrichstrasse':('Friedrichstraße',['Mitte','Friedrichshain-Kreuzberg'],(-1500,-960,-1100,2200),30),
 'kudamm':('Kurfürstendamm',['Charlottenburg-Wilmersdorf'],(-8800,1350,-4850,2750),46),
 'kmallee':('Karl-Marx-Allee',['Mitte','Friedrichshain-Kreuzberg'],(560,-420,3120,480),85),
 # the swarm (claude/PLAN-zwerm.md): long streets have their best-known piece first
 'oranienstrasse':('Oranienstraße',['Friedrichshain-Kreuzberg'],(-700,1350,1190,2260),26),
 'kottbusserdamm':('Kottbusser Damm',['Neukölln','Friedrichshain-Kreuzberg'],(740,2620,1110,3530),32),
 'sonnenallee':('Sonnenallee',['Neukölln'],(1080,3510,2450,4650),30),
 'karlmarx':('Karl-Marx-Straße',['Neukölln'],(1010,3680,1900,5230),28),
 'schoenhauser':('Schönhauser Allee',['Pankow'],(90,-3420,560,-1060),42),
 'kastanienallee':('Kastanienallee',['Mitte','Pankow'],(-250,-2380,300,-1530),26),
 'warschauer':('Warschauer Straße',['Friedrichshain-Kreuzberg'],(2570,540,3120,1850),44),
 'frankfurter':('Frankfurter Allee',['Friedrichshain-Kreuzberg'],(3150,400,4530,840),48),
 'kantstrasse':('Kantstraße',['Charlottenburg-Wilmersdorf'],(-6900,1160,-5110,1510),30),
 'tauentzien':('Tauentzienstraße',['Charlottenburg-Wilmersdorf','Tempelhof-Schöneberg'],(-4960,1560,-4520,1860),44),
 'potsdamer':('Potsdamer Straße',['Mitte','Tempelhof-Schöneberg'],(-3390,1560,-2780,3090),32),
 'bergmannstrasse':('Bergmannstraße',['Friedrichshain-Kreuzberg'],(-1510,3200,-290,3430),26),
 'muellerstrasse':('Müllerstraße',['Mitte'],(-4300,-3950,-2440,-2210),36),
 'turmstrasse':('Turmstraße',['Mitte'],(-5370,-1050,-3600,-780),34),
 'brunnenstrasse':('Brunnenstraße',['Mitte'],(-1250,-3210,-430,-1170),32),
 'danziger':('Danziger Straße',['Pankow'],(330,-2420,1750,-1200),32),
 'schlossstrasse':('Schloßstraße',['Steglitz-Zehlendorf'],(-6660,5950,-5540,7230),34),
 'carlschurz':('Carl-Schurz-Straße',['Spandau'],(-14110,-2570,-13670,-2010),22),
 'breitespandau':('Breite Straße',['Spandau'],(-13890,-2490,-13560,-2080),22),
 'altkoepenick':('Alt-Köpenick',['Treptow-Köpenick'],(11040,8170,11220,8630),24),
 'gruenstrasse':('Grünstraße',['Treptow-Köpenick'],(11090,8470,11310,8570),20),
 'berliner':('Berliner Straße',['Pankow'],(230,-5720,570,-3890),34)}
FW=Transformer.from_crs(25833,4326,always_xy=True); BK=Transformer.from_crs(4326,25833,always_xy=True)
def city(g): return warp(lambda x,y,z=None:(np.asarray(x)-392000,5820000-np.asarray(y)),g)
def get(url,name,tries=4):
    f=f'{OUT}/cache/{name}'
    if os.path.exists(f): return open(f,'rb').read()
    for k in range(tries):
        try: d=urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'berlin-life-map-tool'}),timeout=120).read(); open(f,'wb').write(d); return d
        except Exception as e: err=e; time.sleep(2+3*k)
    print('! no answer',name,err); return b''
def wfs(service,layer,name,**kw): 
    q=dict(service='WFS',version='2.0.0',request='GetFeature',typeNames=f'{service}:{layer}',outputFormat='application/json',**kw); d=get(f'https://gdi.berlin.de/services/wfs/{service}?'+urllib.parse.urlencode(q),name); return json.loads(d)['features'] if d else []
def main(id):
    street,bez,(x0,z0,x1,z1),reach=STREETS[id]; bb=f'{x0-60+392000},{5820000-z1-60},{x1+60+392000},{5820000-z0+60},EPSG:25833'
    adr=[(f['properties'],city(shape(f['geometry']))) for f in wfs('adressen_berlin','adressen_berlin',id+'_adr.json',bbox=bb)]
    alk=[(f['properties'],city(shape(f['geometry'])).buffer(0)) for f in wfs('alkis_gebaeude','gebaeude',id+'_alkis.json',bbox=bb)]
    den=[(f['properties'],city(shape(f['geometry'])).buffer(0)) for f in wfs('denkmale','denkmale',id+'_denk.json',bbox=bb)]
    age=[(f['properties'],city(shape(f['geometry'])).buffer(0)) for f in wfs('ua_gebaeudealter','ua_gebaeudealter_baualter',id+'_age.json',bbox=bb)]
    print(len(adr),'addresses',len(alk),'houses and parts',len(den),'monuments',len(age),'blocks with an age')
    # OpenStreetMap in pieces of 400 m along the street
    mine=[(p,g) for p,g in adr if p['str_name']==street and p['bez_name'] in bez and x0<g.x<x1 and z0<g.y<z1]; cells={(math.floor(g.x/400),math.floor(g.y/400)) for _,g in mine}; cells|={(math.floor((g.x+a)/400),math.floor((g.y+b)/400)) for _,g in mine for a in(-reach,reach) for b in(-reach,reach)}
    def osm(c):
        lo=[FW.transform(392000+c[0]*400+a*400,5820000-c[1]*400-b*400) for a in(0,1) for b in(0,1)]; q=f"{min(p[0] for p in lo):.6f},{min(p[1] for p in lo):.6f},{max(p[0] for p in lo):.6f},{max(p[1] for p in lo):.6f}"; d=get('https://api.openstreetmap.org/api/0.6/map.json?bbox='+q,f'osm_{c[0]}_{c[1]}.json'); return json.loads(d)['elements'] if d else []
    with ThreadPoolExecutor(2) as ex: E={(e['type'],e['id']):e for l in ex.map(osm,sorted(cells)) for e in l}
    XY={}; 
    for (t,i),e in E.items():
        if t=='node': x,y=BK.transform(e['lon'],e['lat']); XY[i]=(x-392000,5820000-y)
    ways=[(e.get('tags',{}),[XY[n] for n in e['nodes'] if n in XY]) for (t,i),e in E.items() if t=='way']; wid={i:[XY[n] for n in e['nodes'] if n in XY] for (t,i),e in E.items() if t=='way'}
    B=[(t,Polygon(p).buffer(0)) for t,p in ways if (t.get('building') or t.get('building:part')) and len(p)>3]
    for (t,i),e in E.items():
        g=e.get('tags',{})
        if t=='relation' and (g.get('building') or g.get('building:part')):
            L=[LineString(wid[m['ref']]) for m in e['members'] if m['type']=='way' and m['role']!='inner' and len(wid.get(m['ref'],[]))>1]
            if L: B+= [(g,p) for p in shapely.polygonize(L).geoms] if L else []
    axl=lambda no:[LineString(p) for t,p in ways if t.get('name')==street and t.get('highway') and t['highway'] not in no and t.get('area')!='yes' and len(p)>1]; ax=axl(('footway','cycleway','path','steps','pedestrian','platform')); ax=ax if sum(l.length for l in ax)>120 else axl(('cycleway','path','steps','platform')); ax=[l.intersection(box(x0,z0,x1,z1)) for l in ax]; axis=unary_union([l for l in ax if not l.is_empty]); 
    POI=[(e['tags'],Point(XY[i])) for (t,i),e in E.items() if t=='node' and e.get('tags') and any(k in e['tags'] for k in('shop','amenity','office','tourism','craft','leisure','memorial','historic','entrance')) and e['tags'].get('name')]
    # main course of the street: middle line through its ways, west to east or north to south
    pts=np.array([l.interpolate(s).coords[0] for g in (axis.geoms if hasattr(axis,'geoms') else [axis]) for l in [g] for s in np.arange(0,max(l.length,1),6)]); hor=np.ptp(pts[:,0])>np.ptp(pts[:,1]); k=0 if hor else 1; line=[]
    for a in np.arange(pts[:,k].min(),pts[:,k].max()+40,40):
        q=pts[abs(pts[:,k]-a)<30]
        if len(q): line.append(((a,(q[:,1].min()+q[:,1].max())/2) if hor else ((q[:,0].min()+q[:,0].max())/2,a)))
    mid=LineString(line)
    # survey blocks, straight out of the tiles of the game
    bj=f'{OUT}/{id}_blocks.json'; subprocess.run(['node',HERE+'/../houses/extract.mjs',*[str(v) for v in(x0-60,z0-60,x1+60,z1+60)],bj],check=True,stdout=subprocess.DEVNULL); BL=json.load(open(bj))
    taken=json.loads(subprocess.run(['node',HERE+'/taken.mjs',bj],check=True,capture_output=True,text=True).stdout)
    def foot(b): return unary_union([Polygon([(v[0],v[1]) for v in p['v']]).buffer(.02,join_style=2) for p in b['p'] if p['f']==0 and len(p['v'])>2])
    FT=[foot(b) for b in BL]
    main_=[(p,g) for p,g in alk if p['bezeich']=='AX_Gebaeude' and g.area>25]; tree=shapely.STRtree([g for _,g in main_]); own={}
    for i,f in enumerate(FT):
        if f.is_empty: continue
        best=max(((main_[j][1].intersection(f).area,j) for j in tree.query(f)),default=(0,-1)); 
        if best[0]>.3*f.area: own.setdefault(best[1],[]).append(i)
    allf=unary_union([g for _,g in main_]); H=[]
    for j,(p,g) in enumerate(main_):
        d=g.distance(mid)
        if j not in own or d>reach: continue
        a=shapely.shortest_line(g,mid); a0,a1=a.coords[0],a.coords[-1]; L=math.dist(a0,a1); 
        if L>.5:
            t=1.2/L; s=LineString([(a0[0]+(a1[0]-a0[0])*t,a0[1]+(a1[1]-a0[1])*t),a1]); others=allf.difference(g.buffer(.3)); 
            if s.intersection(others).length>1.5: continue
        c=mid.interpolate(mid.project(g.centroid)); e=mid.interpolate(min(mid.length,mid.project(g.centroid)+1)); e0=mid.interpolate(max(0,mid.project(g.centroid)-1)); side='R' if (e.x-e0.x)*(g.centroid.y-c.y)-(e.y-e0.y)*(g.centroid.x-c.x)>0 else 'L'
        nr=[(q['str_name'],f"{q['hnr']}{q['hnr_zusatz'] or ''}") for q,pt in adr if g.buffer(.8).contains(pt)]; here=[n for s_,n in nr if s_==street]; other=[f'{s_} {n}' for s_,n in nr if s_!=street]
        lag=p.get('namlag') or ''; here=here or re.findall(re.escape(street)+r' (\d+[A-Za-z]?)',lag)
        tag={}; 
        for t,q in B:
            if q.is_valid and q.area>0 and q.intersection(g).area>.5*min(q.area,g.area): tag.update({k:v for k,v in t.items() if k.startswith(('building','roof','height','start_date','architect','name','heritage','old_name','wikipedia','amenity','tourism','shop','office','material')) and (k not in tag or len(v)>len(tag[k]))})
        shops=[' '.join(filter(None,[t.get('name'),'('+(t.get('shop') or t.get('amenity') or t.get('office') or t.get('tourism') or t.get('craft') or t.get('leisure') or '?')+')'])) for t,pt in POI if g.buffer(2.5).contains(pt)]
        mon=[q for q,m in den if q['typ']!='Bodendenkmal' and m.intersection(g).area>.35*g.area]; ag=[q for q,m in age if m.contains(g.representative_point())]
        ids=own[j]; top=max(BL[i]['h'] for i in ids); eave=max(((sum(math.dist(w['l'][q],w['l'][q+1]) for q in range(len(w['l'])-1) if w['f'][q]==0),w['y1']) for i in ids for w in BL[i]['w']),default=(0,0))[1]
        cs=[tuple(round(v,1) for v in q) for q in (g.minimum_rotated_rectangle.exterior.coords[:-1])]; near=[q for q in g.exterior.coords if Point(q).distance(mid)<d+3]; front=max((math.dist(u,v) for u in near for v in near),default=0)
        H.append(dict(nr=here,other=other,side=side,s=round(mid.project(g.centroid),1),x=round(g.centroid.x,1),z=round(g.centroid.y,1),area=round(g.area),front=round(front,1),dist=round(d,1),storeys=p.get('aog'),use=p.get('bezgfk'),eaves=round(eave,1),top=round(top,1),blocks=ids,taken=sum(taken[i] for i in ids)/len(ids),osm=tag,shops=shops,mon=[q['id'] for q in mon],age=(ag[0]['ueberw_dekade_woh_neu'],ag[0]['typklar']) if ag else None,alkis=p['uuid']))
    H.sort(key=lambda h:h['s']); seen={}
    for h in H:
        n=(h['nr'][0] if h['nr'] else 'x').lower(); k=id[0]+n; seen[k]=seen.get(k,0)+1; h['id']=k+('' if seen[k]==1 and h['nr'] else '_'+str(seen[k]))
    ms={m for h in H for m in h['mon']}
    def monument(m):
        s=get(f'https://denkmaldatenbank.berlin.de/daobj.php?obj_dok_nr={m}',f'mon_{m}.html').decode('utf8','ignore'); t=re.sub(r'<(script|style).*?</\1>','',s,flags=re.S); t=html.unescape(re.sub(r'<[^>]+>','|',t)); t=re.sub(r'[\s|]*\|[\s|]*','|',t); i=t.find('|Denkmaldatenbank|',t.find('Kontaktinformation')); t=t[i+18:]; e=re.search(r'\|(Literatur|Rubrik|Kontakt|Verwendete Literatur|_{3,})',t); return t[:e.start() if e else 4000][:5000]
    with ThreadPoolExecutor(3) as ex: MT=dict(zip(sorted(ms),ex.map(monument,sorted(ms))))
    json.dump(dict(street=street,axis=[[round(v,1) for v in p] for p in mid.simplify(.5).coords],houses=H),open(f'{OUT}/{id}.json','w'),ensure_ascii=False)
    with open(f'{OUT}/{id}.txt','w') as f:
        f.write(f'# {street}: {len(H)} houses. id | side (L/R of the direction of s) s | x,z | front m | storeys eaves/top | also | use | taken by another district (0-1) | block age | monument ids | OpenStreetMap | shops\n')
        for h in H: f.write(f"{h['id']} | {h['side']} {h['s']:.0f} | {h['x']:.0f},{h['z']:.0f} | {h['front']:.0f} | {h['storeys']}st {h['eaves']}/{h['top']} | {'+'.join(h['nr'][1:])} {', '.join(h['other'][:3])} | {h['use']} | {h['taken']:.1f} | {(h['age'] or ('?',''))[0]} | {' '.join(h['mon'])} | {'; '.join(k.replace('building:','b:')+'='+v for k,v in h['osm'].items())} | {', '.join(h['shops'][:8])}\n")
    open(f'{OUT}/{id}_monuments.txt','w').write('\n\n'.join(f'## {m} ({", ".join(h["id"] for h in H if m in h["mon"])})\n{t}' for m,t in MT.items()))
    print(id,len(H),'houses',sum(h['taken']>.5 for h in H),'already by hand',len(ms),'monuments','front total',round(sum(h['front'] for h in H)))
if __name__=='__main__':
    for i in sys.argv[1:]: main(i)
