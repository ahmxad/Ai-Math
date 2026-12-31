# writes the tables of docs/FINAL-REVIEW.md, from the root of the project: python3 tools/final-stage/review/side.py > side.md
import json,subprocess,re
OLD='4f738b1'
L=[('numbers/sharing',0,'its own words were finished before, so the change is in pictures and feedback'),('functions/machine',1,''),('vectors/rows-meet-columns',2,''),('chance/surprise',3,''),('change/chain-rule',4,''),('learning/downhill',5,''),('attention/scores-in-a-table',6,''),('papers/read-attention',7,'')]
def show(ref): return json.loads(subprocess.run(['git','show',ref],capture_output=True,text=True).stdout)
allold=[p for p in subprocess.run(['git','ls-tree','-r','--name-only',OLD,'src/content/lessons'],capture_output=True,text=True).stdout.split() if p.endswith('.json')]
def text(s):
    if not s: return '—'
    b=' '.join(s.get('body',[])) or s.get('prompt','')
    if s.get('title'): b=f"**{s['title']}** "+b
    if s.get('latex'): b+=f" $`{s['latex']}`$"
    if s.get('choices'): b+=' <br>'+' <br>'.join('· '+c['label'] for c in s['choices'])
    return b
def cell(x): return re.sub(r'(?<![`$])\$([^$`]+)\$',lambda m:'$`'+m[1]+'`$',x).replace('|','\\|').replace('\n',' ')
def pic(s):
    v=(s or {}).get('visual')
    if not v: return 'none'
    if v['kind']=='number-line' and not v.get('marks') and not v.get('walks') and not v.get('regions'): return 'an empty number line'
    return v['altText']
for slug,level,note in L:
    n=json.load(open(f'src/content/lessons/{slug}.json')); name=slug.split('/')[1]
    o=show(f"{OLD}:{next(p for p in allold if p.endswith('/'+name+'.json'))}")
    print(f"\n### Level {level}: {o['metadata']['title']} → {n['metadata']['title']}" if o['metadata']['title']!=n['metadata']['title'] else f"\n### Level {level}: {n['metadata']['title']}")
    print(f"\n`{name}`"+(f": {note}" if note else '')+'\n\n| Step | Before | Now |\n|---|---|---|')
    os={s['id']:s for s in o['steps']}; used=set()
    for i,s in enumerate(n['steps'],1):
        a=os.get(s['id']); used.add(s['id']); ta,tb=cell(text(a)) if a else 'new step',cell(text(s))
        pa,pb=cell(pic(a)) if a else '',cell(pic(s))
        same=ta==tb
        row=(ta,'the same words' if same else tb)
        if pa!=pb: row=(row[0]+(f"<br>*Picture: {pa}*" if a else ''),row[1]+f"<br>*Picture: {pb}*")
        print(f"| {i} | {row[0]} | {row[1]} |")
    for k,s in os.items():
        if k not in used: print(f"| – | {cell(text(s))} | taken out |")
