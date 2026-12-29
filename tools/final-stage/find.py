import json,glob,sys
def walk(o,p):
    if isinstance(o,str): yield p,o
    elif isinstance(o,dict):
        for k,v in o.items(): yield from walk(v,p+'.'+k)
    elif isinstance(o,list):
        for i,v in enumerate(o): yield from walk(v,p+'.'+(v.get('id','') if isinstance(v,dict) and v.get('id') else str(i)))
for f in sorted(glob.glob('src/content/lessons/*/*.json')+glob.glob('src/content/glossary/*.json')+glob.glob('src/content/book/*.json')):
    for p,t in walk(json.load(open(f)),''):
        if any(q in t for q in sys.argv[1:]): print(f.split('content/')[1],p,'|',t[:600])
