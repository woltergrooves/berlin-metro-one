# python3 round.py id id id : empty districts on fase-1 (local commit) and a worktree for each
import sys,os,subprocess as S
exec(open('/home/claude/work/areas.py').read()); R='/home/claude/berlin-metro-one'; ids=sys.argv[1:]
sh=lambda *a,cwd=R: S.run(a,cwd=cwd,check=True,capture_output=True,text=True).stdout
p=R+'/src/districts/index.js'; s=open(p).read()
for i in ids:
    n,x,z,r=A[i]; d=f'{R}/src/districts/{i}'; os.makedirs(d,exist_ok=True)
    if os.path.exists(d+'/index.js'): print('exists',i); continue
    open(d+'/index.js','w').write(f"// Berlin Life — district {n}.\nexport default {{ id: '{i}', name: '{n}', x: {x}, z: {z}, r: {r}, skip: [], marks: [], scenes: [], queued: {{}}, regulars: [], kiez: {{}}, sight: {{}}, lines: [], items: [] }};\n")
    s=s.replace("\n};\nconst got",f"\n  {i}: () => import('./{i}/index.js'),\n}};\nconst got",1)
open(p,'w').write(s); sh('node','tools/district/manifest.mjs'); sh('git','add','-A','src/districts'); print(sh('git','commit','-qm','Districts: empty folders for '+', '.join(ids)))
os.makedirs('/home/claude/work/wt',exist_ok=True)
for i in ids:
    w=f'/home/claude/work/wt/{i}'; sh('git','worktree','add','-b','d-'+i,w)
    os.symlink(R+'/node_modules',w+'/node_modules')
    for c in ('t2','f2','m'): os.symlink(f'{R}/public/assets/city/{c}',f'{w}/public/assets/city/{c}')
    print(i,sh('git','status','--short',cwd=w) or 'clean')
