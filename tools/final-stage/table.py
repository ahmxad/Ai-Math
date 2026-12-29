"""python3 table.py : writes the number of missing reviews of every unit into the table of docs/FINAL-PROGRESS.md"""
import collections,re,subprocess
from lib import S
of={s:l.split()[0] for l in open(S+'/units.txt') for s in l.split()[1:]}
out=subprocess.run(['npm','run','-s','check:reviews'],capture_output=True,text=True).stderr
n=collections.Counter()
for l in out.splitlines():
    m=re.match(r'([a-z0-9-]+), .*?(?:last|no|the) (solver|examiner|beginner)',l); n[of[m[1]],m[2]]+=1
p='docs/FINAL-PROGRESS.md'; t=open(p).read()
for u in dict.fromkeys(of.values()):
    t,k=re.subn(rf'(\| `{u}` \|.*\| )[^|]*( \|\n)',lambda m:m[1]+' / '.join(str(n[u,r]) for r in('solver','examiner','beginner'))+m[2],t,count=1); assert k,u
open(p,'w').write(t); print(sum(n.values()),'missing')
