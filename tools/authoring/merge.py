"""merge.py <folder>: put the teacher's lists for single questions into gate/wrong-methods; drop lists of questions that no longer exist"""
import json,sys,glob
out=sys.argv[1]; key=json.load(open(f'{out}/key.json'))
def back(a,k):
    if a is None: return None
    if isinstance(a,list): return [k.get(str(x),x) for x in a]
    if isinstance(a,dict): return {k[str(i)]:k[str(j)] for i,j in a.items()} if k else a
    return k[str(a)] if k else str(a)
for f in sorted(glob.glob(f'{out}/*.json')):
    slug=f.split('/')[-1][:-5]
    if slug=='key': continue
    ids=[s['id'] for s in json.load(open(glob.glob(f'src/content/lessons/**/{slug}.json',recursive=True)[0]))['steps']]
    p=f'gate/wrong-methods/{slug}.json'; g=json.load(open(p))
    for sid,ms in json.load(open(f)).items(): g[sid]={'methods':[{'method':m['method'],'answer':back(m['answer'],key[f'{slug}/{sid}'])} for m in ms]}
    g={i:g[i] for i in ids if i in g}
    json.dump(g,open(p,'w'),ensure_ascii=False,indent=2); open(p,'a').write('\n')
