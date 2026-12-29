import re,sys,collections,subprocess
from lib import S
units=sys.argv[1:]
sl=[s for l in open(S+'/units.txt') if l.split()[0] in units for s in l.split()[1:]]
out=subprocess.run(['npm','run','-s','check:reviews'],capture_output=True,text=True); t=out.stdout+out.stderr
by=collections.defaultdict(lambda:collections.defaultdict(list))
for l in t.splitlines():
    m=re.match(r'([a-z0-9-]+), (?:step (\d+)|title)',l)
    if not m or m[1] not in sl: continue
    r=re.search(r'(?:last|no) (solver|examiner|beginner)',l)
    by[r[1]][m[1]].append(m[2] or 'page')
for r in by:
    n=sum(map(len,by[r].values())); print(r,n)
    if r!='beginner' or '-v' in sys.argv: print(' '.join(f"{k}:{','.join(v)}" for k,v in by[r].items()))
print(t.strip().splitlines()[-1])
