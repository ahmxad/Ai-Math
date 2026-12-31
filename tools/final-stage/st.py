"""Prints whole steps as readable text: st.py slug:3,8,last ..."""
import json,glob,sys
P={p.split('/')[-1][:-5]:p for p in glob.glob('src/content/lessons/*/*.json')}
def walk(o,k=''):
    if isinstance(o,dict):
        for a,b in o.items():
            if a in('id','type','usesSymbolIds','namesSymbolIds','objectiveIds','difficulty','reviewTags','kind','color','answer','expr','value'): continue
            walk(b,(k+'.'+a).strip('.'))
    elif isinstance(o,list):
        for i,b in enumerate(o): walk(b,f'{k}.{i}')
    elif isinstance(o,str) and len(o)>1: print('  ',k,'|',o)
for a in sys.argv[1:]:
    s,_,n=a.partition(':'); d=json.load(open(P[s]))
    for x in n.split(','):
        if x=='last':
            print('##',s,'last'); [print('  ',k,'|',json.dumps(d['metadata'].get(k),ensure_ascii=False)) for k in('title','summary')]; walk(d.get('aiApplications')); walk(d['objectives'],'obj'); continue
        st=d['steps'][int(x)-1]; print('##',s,x,st['id'],st['type']); walk(st)
