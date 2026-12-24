"""Sheets for the teacher of the gate, without ids that give the answer away, and the way back.

  teacher.py ask <folder> <slug ...>    writes <folder>/<slug>.md and the key <folder>/key.json (never show the key)
  teacher.py take <folder> <slug ...>   turns <folder>/<slug>.json into gate/wrong-methods/<slug>.json
"""
import sys,json,glob,os,string,random
cmd,out,slugs=sys.argv[1],sys.argv[2],sys.argv[3:]
def load(slug): return json.load(open(glob.glob(f'src/content/lessons/**/{slug}.json',recursive=True)[0]))
def questions(d): return [s for s in d['steps'] if s['type']!='story' and not (s['type']=='slider-lab' and s.get('goal') is None)]
if cmd=='ask':
    os.makedirs(out,exist_ok=True); kp=f'{out}/key.json'; key=json.load(open(kp)) if os.path.exists(kp) else {}
    for slug in slugs:
        d=load(slug); t=[f'# {slug}\n']
        for s in questions(d):
            r=random.Random(s['id']+slug); k={}
            t.append(f"## {s['id']} ({s['type']})\n\n{s['prompt']}\n\nPicture: {s['visual']['altText']}\n")
            def letters(items,names,mix=True):
                items=list(items); mix and r.shuffle(items)
                for n,(i,label) in zip(names,items): k[n]=i; t.append(f'- {n}: {label}')
            if s['type']=='mcq': letters([(c['id'],c['label']) for c in s['choices']],string.ascii_uppercase)
            if s['type']=='spot-error': letters([(l['id'],f"${l['latex']}$") for l in s['lines']],'1234567',False)
            if s['type']=='tap-build': letters([(c['id'],c['label']) for c in s['tokens']],string.ascii_uppercase)
            if s['type']=='match-pairs':
                letters([(q['id'],q['left']) for q in s['pairs']],[f'L{n}' for n in range(1,8)],False); t.append(''); letters([(q['id'],q['right']) for q in s['pairs']],string.ascii_uppercase)
            if s['type']=='slider-lab': t.append('Set: '+', '.join(f"`{q['id']}` ({q['label']})" for q in s['parameters']))
            key[f"{slug}/{s['id']}"]=k; t.append('')
        open(f'{out}/{slug}.md','w').write('\n'.join(t))
    json.dump(key,open(kp,'w'))
else:
    key=json.load(open(f'{out}/key.json'))
    for slug in slugs:
        g=json.load(open(f'{out}/{slug}.json')); res={}
        def back(a,k):
            if a is None: return None
            if isinstance(a,list): return [k.get(str(x),x) for x in a]
            if isinstance(a,dict): return {k[str(i)]:k[str(j)] for i,j in a.items()} if k else a
            return k[str(a)] if k else str(a)
        for s in questions(load(slug)):
            if s['id'] not in g: print('missing',slug,s['id']); continue
            res[s['id']]={'methods':[{'method':m['method'],'answer':back(m['answer'],key[f"{slug}/{s['id']}"]),**({'reason':m['reason']} if 'reason' in m else {})} for m in g[s['id']]]}
        json.dump(res,open(f'gate/wrong-methods/{slug}.json','w'),ensure_ascii=False,indent=2); open(f'gate/wrong-methods/{slug}.json','a').write('\n')
