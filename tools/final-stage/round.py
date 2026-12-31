"""One round of the sweep, from the root of the project.
round.py sheets <folder>   writes solver.txt, examiner.txt, beginner.txt (what each has to read) and the sheets of these lessons into the folder
round.py record <folder> <commit> <solver|examiner|beginner> "<what was found>" [slug:step=medium ...]   records that whole list, with `good` for what is not named"""
import re,subprocess,collections,os,sys
what,D=sys.argv[1:3]
def run(*a): r=subprocess.run(['npm','run','-s',*a],capture_output=True,text=True); return r.stdout+r.stderr
if what=='sheets':
    by=collections.defaultdict(lambda:collections.defaultdict(list))
    for l in run('check:reviews').splitlines():
        m=re.match(r'([a-z0-9-]+), (?:step (\d+)|title)',l); r=re.search(r'(?:last|no) (solver|examiner|beginner)',l)
        if m and r: by[r[1]][m[1]].append(m[2] or 'page')
    order=[s for l in open('tools/final-stage/units.txt') for s in l.split()[1:]]
    os.makedirs(D,exist_ok=True)
    for r,v in by.items():
        open(f'{D}/{r}.txt','w').write(''.join(f"{s}: {', '.join(v[s])}\n" for s in order if s in v)); print(r,len(v),'lessons',sum(map(len,v.values())),'steps')
    run('gate','--','sheets',D,*sorted({s for v in by.values() for s in v},key=order.index))
else:
    commit,who,found=sys.argv[3:6]; res=dict(a.rsplit('=',1) for a in sys.argv[6:]); out=[]
    for l in open(f'{D}/{who}.txt'):
        s,steps=l.strip().split(': '); by={}
        for x in steps.split(', '): by.setdefault(res.pop(f'{s}:{x}','good'),[]).append(x)
        out+=[f"{s}:{','.join(v)}={r}" for r,v in by.items()]
    if res: sys.exit(f'not in the list: {res}')
    print(run('gate','--','record',commit,who,found,*out))
