"""sub.py <file>: lines `path<TAB>old<TAB>new`. Replaces text inside JSON strings; each old text must occur exactly once. Path is relative to src/content."""
import sys,json
todo={}
for l in open(sys.argv[1]):
    l=l.rstrip('\n')
    if not l.strip() or l.startswith('#'): continue
    p,a,b=l.split('\t'); todo.setdefault(p,[]).append((a,b))
out={}
for p,rs in todo.items():
    t=open('src/content/'+p).read()
    for a,b in rs:
        A,B=(json.dumps(x,ensure_ascii=False)[1:-1] for x in (a,b))
        n=t.count(A)
        if n!=1: sys.exit(f'{p}: {n} times: {a[:80]}')
        t=t.replace(A,B)
    json.loads(t); out[p]=t
for p,t in out.items(): open('src/content/'+p,'w').write(t)
print(len(out),'files')
