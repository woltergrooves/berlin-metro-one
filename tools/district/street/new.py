# new.py <street> "<Name>" : the folder of a new street, ready to be worked on: data.js and skips.js (build.py), houses.js (seed.py), and index, marks, extras, stories, live. Run facts.py first. Files that are there stay as they are.
import json,os,re,subprocess,sys,math
HERE=os.path.dirname(os.path.abspath(__file__)); REPO=os.environ.get('REPO') or os.path.abspath(HERE+'/../../..'); FACTS=os.environ.get('FACTS','/home/claude/work/facts'); id,name=sys.argv[1],sys.argv[2]; D=f'{REPO}/src/districts/{id}/'
for s in ('build.py','seed.py'): subprocess.run([sys.executable,'-W','ignore',f'{HERE}/{s}',id])
O=json.loads(re.sub(r'(g\d+):',r'"\1":',re.search(r'ORIGIN = (\{.*?\});',open(D+'data.js').read()).group(1))); X=[p[0] for p in O.values()]; Z=[p[1] for p in O.values()]; x,z=round((min(X)+max(X))/2),round((min(Z)+max(Z))/2); r=round(max(math.hypot(a-x,b-z) for a,b in O.values())+170)
def put(f,t):
    if not os.path.exists(D+f): open(D+f,'w').write(t)
put('index.js',f"""// Berlin Life — district {name}: the street house by house. How: docs/STREETS.md.
//   data.js, skips.js  outlines from the survey (script) · houses.js  how every house looks · extras.js  what is special about single houses · stories.js  plates, lines, scenes · live.js  reading
import {{ groups, named, sight }} from './marks.js';
import {{ SKIPS }} from './skips.js';
import {{ create }} from './live.js';
import {{ SCENES, LINES }} from './stories.js';
export default {{ id: '{id}', name: '{name}', x: {x}, z: {z}, r: {r}, skip: SKIPS, marks: [...groups, ...named], create, scenes: SCENES, queued: {{}}, regulars: [], kiez: {{}}, sight, lines: LINES, items: [] }};
""")
put('marks.js',f"""// Berlin Life — {id}/marks: the houses as buildings of the game, made by the common builder (../street.js). STYLES: fronts that only this street has.
import {{ street }} from '../street.js';
import * as DATA from './data.js';
import {{ LOOK, SIGHTS }} from './houses.js';
import {{ EXTRA }} from './extras.js';
import {{ PLATES }} from './stories.js';
const STYLES = {{}};
export const ST = street(DATA, {{ styles: STYLES }});
export const {{ groups, named, plates, sight }} = ST.marks({{ name: '{name}', LOOK, EXTRA, SIGHTS, PLATES }});
""")
put('extras.js',f"// Berlin Life — {id}/extras: what is special about single houses: corner towers, porches, names. c: docs/STREETS.md.\nexport const EXTRA = {{}};\n")
put('stories.js',f"// Berlin Life — {id}/stories: PLATES to read on the wall [house, x, z, title, text], LINES of passers-by, SCENES in the street.\nexport const PLATES = [];\nexport const LINES = [];\nexport const SCENES = [];\n")
put('live.js',f"""// Berlin Life — {id}/live: what is awake when you are here: the plates you can read.
import {{ plates }} from './marks.js';
export const create = ctx => ({{ update() {{}}, at(x, z) {{ for (const p of plates) if (Math.hypot(p.at[0] - x, p.at[1] - z) < 4) return {{ text: `Read: ${{p.title}}`, fn: () => ctx.title().show(p.title, p.text, 13000) }}; return null; }}, sleep() {{}}, status: () => `${{plates.length}} plates` }});
""")
p=REPO+'/src/districts/index.js'; s=open(p).read()
if f"  {id}: ()" not in s: s=s.replace("};\nconst got = new Map()",f"  {id}: () => import('./{id}/index.js'),\n}};\nconst got = new Map()",1); open(p,'w').write(s)
