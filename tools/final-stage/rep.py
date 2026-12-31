"""rep.py <file.py>: the file fills R = {path or slug: [(old, new), ...]} with raw strings as a reader sees them. Each old text must occur exactly once (n times with a third value)."""
import json,glob,sys
P={p.split('/')[-1][:-5]:p for p in glob.glob('src/content/lessons/*/*.json')}
R={}; exec(open(sys.argv[1]).read()); bad=0; out={}
for k,rs in R.items():
    p=P.get(k) or 'src/content/'+k; t=open(p).read()
    for r in rs:
        a,b=(json.dumps(x,ensure_ascii=False)[1:-1] for x in r[:2]); n=t.count(a)
        if n!=(r[2] if len(r)>2 else 1): print(k,n,'times:',r[0][:90]); bad=1
        t=t.replace(a,b)
    json.loads(t); out[p]=t
if bad: sys.exit('nothing changed')
for p,t in out.items(): open(p,'w').write(t)
print(len(out),'files')
