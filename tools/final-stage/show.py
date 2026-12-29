"""python3 tools/final-stage/show.py slug ... : all texts of lessons with short names, then the pictures, for the editor. expand.py turns the short names back.
Run every script of this folder from the root of the project."""
import json,re,subprocess,sys,tempfile
from lib import P
with tempfile.NamedTemporaryFile('r',suffix='.txt') as f:
    subprocess.run(['npm','run','-s','texts','--','export',f.name,*sys.argv[1:]],check=True,capture_output=True)
    for line in f.read().split('\n'):
        m=re.match(r'@ src/content/lessons/[^/]+/([\w-]+)\.json',line)
        if m: print('@@@ '+m[1]); continue
        if '.misconception\t' in line: continue
        k,t,v=line.partition('\t')
        if t:
            k=re.sub(r'^steps\.','',k); k=re.sub(r'\.mistakes\.(\d+)\.feedback\.',r'.m\1.',k); k=k.replace('.fallbackFeedback.','.other.').replace('.visual.altText','.ALT')
            k=re.sub(r'\.(choices|lines)\.([\w-]+)\.feedback\.',r'.\1.\2.',k); k=re.sub(r'\.explanation$','.expl',k); line=k+'\t'+v
        print(line)
for s in sys.argv[1:]:
    l=json.load(open(P[s])); print('== pictures',s,l.get('usesSymbolIds'))
    for n,x in enumerate(l['steps'],1):
        v={k:w for k,w in x.get('visual',{}).items() if k!='altText'}
        print(n,x['id'],'|',x.get('latex'),'|',json.dumps(v,ensure_ascii=False)[:400] if v else None)
