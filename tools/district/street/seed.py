# seed.py <street> : a first houses.js out of the facts (material and colour from OpenStreetMap where known, storeys from the register), one line per house with what is known behind it. Only once: afterwards houses.js is written by hand.
import json,sys,os,re
HERE=os.path.dirname(os.path.abspath(__file__)); REPO=os.environ.get('REPO') or os.path.abspath(HERE+'/../../..'); FACTS=os.environ.get('FACTS','/home/claude/work/facts'); id=sys.argv[1]; J=json.load(open(f'{FACTS}/{id}.json')); at=set(re.findall(r"[{,]'?([\w-]+)'?:\['g",open(f'{REPO}/src/districts/{id}/data.js').read())); p=f'{REPO}/src/districts/{id}/houses.js'
if os.path.exists(p): sys.exit('houses.js is there already')
NAMED={'white':'#e4e1d8','grey':'#b3b1aa','gray':'#b3b1aa','yellow':'#dcc88e','beige':'#d9cdb2','red':'#a85a48','brown':'#8f7560','orange':'#cf9a6c','pink':'#d8b3a4','blue':'#9fb2bf','green':'#a9b79c','black':'#4a4a48','lightgrey':'#c9c7c0'}
L=[]
for h in J['houses']:
    k=h['id']
    if k not in at: continue
    t=h['osm']; age=(h['age'] or ['?'])[0]; st=h['storeys'] or 0; new=int(re.search(r'\d{4}',t.get('start_date','') or '0000').group() if re.search(r'\d{4}',t.get('start_date','')) else 0); old=(new and new<1920) or (not new and age in('bis 1900','1901-1910','1911-1920') and h['mon'])
    c=t.get('building:colour','') or t.get('building:color',''); c=NAMED.get(c.lower(),c if re.fullmatch(r'#[0-9a-fA-F]{6}',c) else None); rc=t.get('roof:colour',''); rc=NAMED.get(rc.lower(),rc if re.fullmatch(r'#[0-9a-fA-F]{6}',rc) else None)
    if t.get('building:material')=='brick': c=c or '#a2624c'
    body='stucco' if old or age in('bis 1900','1901-1910') and not new else 'brickold' if t.get('building:material')=='brick' else 'slab' if '1961'<=age<='1990' and not new and st>6 else 'fifties' if '1951'<=age<='1961' and not new else 'modern' if new>1990 or age>='1991' and age!='bis 1900' else 'punch'
    o=[f"body: '{body}'",f"col: '{c or '#cfc6b2'}'","base: 'shop'" if h['shops'] and body!='stucco' else f"base: '{body}'"]
    if st>1 and h['eaves']>7: o.append(f"h0: 4.6, st: {max(2.7,min(4.6,(h['eaves']-4.6)/(st-1))):.2f}")
    if body=='stucco': o.append('sill: 2')
    if rc: o.append(f"roof: '{rc}'")
    known=[f"{'+'.join(h['nr']) or ', '.join(h['other'][:2]) or '?'} ({h['side']})",f"{st or '?'} storeys, {h['eaves']:.0f}/{h['top']:.0f} m",str(new) if new else 'block: '+age]+[t[x] for x in('name','architect','building:architecture') if x in t]+(['colour '+c+' (OSM)'] if c and ('building:colour' in t or 'building:color' in t) else [])+(['monument '+' '.join(sorted(set(h['mon'])))] if h['mon'] else [])
    key=k if k.isidentifier() else f"'{k}'"; L.append(f"  // {' · '.join(known)}\n  {key}: {{ {', '.join(o)} }},")
open(p,'w').write(f"// Berlin Life — {id}/houses: how every house of {J['street']} looks, from one end to the other. The line above a house says what is known for certain. How to describe a house: docs/STREETS.md.\nexport const LOOK = {{\n"+'\n'.join(L)+"\n};\n/** Houses that get a name on the map: id: [name, shown within so many metres, one short line]. */\nexport const SIGHTS = {};\n"); print(len(L),'houses')
