"""helpers: L(slug) loads a lesson, step(l,id), save(l). JSON style is kept: indent 2, one final newline."""
import json,glob
def path(slug): return glob.glob(f'src/content/lessons/*/{slug}.json')[0]
def L(slug): return json.load(open(path(slug)))
def save(l): 
    p=path(l['id'].replace('lesson.','')); t=json.dumps(l,ensure_ascii=False,indent=2)+'\n'; open(p,'w').write(t)
def step(l,i): return next(s for s in l['steps'] if s['id']=='step.'+i)
def rat(n,d=1): return {'op':'rat','num':n,'den':d}
def rep(o,k,a,b):
    assert o[k].count(a)==1,(k,a,o[k]); o[k]=o[k].replace(a,b)
def G(name): return json.load(open(f'src/content/glossary/{name}.json'))
def saveG(name,g): open(f'src/content/glossary/{name}.json','w').write(json.dumps(g,ensure_ascii=False,indent=2)+'\n')
