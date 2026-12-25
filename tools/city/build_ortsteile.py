# Berlin Life — data/ortsteile.js from the official borders (Geoportal Berlin, dl-de/zero-2-0). First, in this folder:
#   curl gdi.berlin.de/services/wfs/alkis_ortsteile (TYPENAMES alkis_ortsteile:ortsteile, EPSG:25833, json) > o.json and gewaesserkarte (e_gew_gewaesser_fl) > w.json
#   npx mapshaper o.json -clean -simplify visvalingam 2.2% keep-shapes -o s.json · npx mapshaper w.json -dissolve2 -explode -filter "this.area>150000" -simplify visvalingam 9% keep-shapes -o ws.json
import json
B={'01':'Mitte','02':'Friedrichshain-Kreuzberg','03':'Pankow','04':'Charlottenburg-Wilmersdorf','05':'Spandau','06':'Steglitz-Zehlendorf','07':'Tempelhof-Schöneberg','08':'Neukölln','09':'Treptow-Köpenick','10':'Marzahn-Hellersdorf','11':'Lichtenberg','12':'Reinickendorf'}
def pts(r):
  o=[]
  for x,y in r:
    p=(round((x-392000)/10),round((5820000-y)/10))
    if not o or o[-1]!=p:o.append(p)
  if o[0]==o[-1]:o.pop()
  return o
def enc(r):
  P=pts(r); s=[]; a=b=0
  for x,y in P: s.append(f'{x-a} {y-b}'); a,b=x,y
  return ','.join(s) if len(P)>2 else ''
def polys(g): return g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
def area(r): return abs(sum(r[i-1][0]*r[i][1]-r[i][0]*r[i-1][1] for i in range(len(r))))/2
L=[]
for f in json.load(open('s.json'))['features']:
  p=f['properties']; R=[r for q in polys(f['geometry']) for r in q if area(r)>20000]; R.sort(key=area,reverse=True)
  L.append((p['sch'][-4:-2],p['nam'],'|'.join(filter(None,map(enc,R[:4])))))
L.sort()
W=[]
d=json.load(open('ws.json')); G=d.get('geometries') or [f['geometry'] for f in d['features']]
for g in G:
  for q in polys(g):
    for r in q:
      if area(r)>25000: W.append(enc(r))
print(len(L),len(W),sorted({l[0] for l in L}))
out="// Berlin Life — data/ortsteile: the 97 neighbourhoods of Berlin with their real borders, and the big waters (made by tools/city/build_ortsteile.py, do not edit).\n// Source: Geoportal Berlin, ALKIS Berlin Ortsteile and Gewässerkarte, licence dl-de/zero-2-0, simplified. Points in steps of ten metres in city coordinates, each one as the way from the one before.\nexport const BEZIRKE = "+json.dumps([B[k] for k in sorted(B)],ensure_ascii=False)+";\n/** [Bezirk 0 … 11, name, outlines] */\nexport const ORTSTEILE = [\n"+''.join(f"  [{int(b)-1}, {json.dumps(n,ensure_ascii=False)}, '{p}'],\n" for b,n,p in L)+"];\nexport const WATER = '"+'|'.join(filter(None,W))+"';\n"
open('src/data/ortsteile.js','w').write(out); print(len(out))
