"""python3 len.py slug … : words on each screen (a formula counts as one), and total against the last commit of main"""
import json,re,sys,glob,subprocess
def count(t): return len([w for w in re.sub(r'\$[^$]*\$','F',t).split() if re.search(r'\w',w)])
P={p.split('/')[-1][:-5]:p for p in glob.glob('src/content/lessons/**/*.json',recursive=True)}
def total(l):
    st=sum(count(s['prompt']+' '+' '.join(s.get('body',[]) if isinstance(s.get('body'),list) else [])) for s in l['steps'])
    fb=[]
    def walk(o):
        if isinstance(o,dict):
            for k,v in o.items():
                if k in('explanation','misconception','hint','whyCorrect') and isinstance(v,str): fb.append(count(v))
                else: walk(v)
        elif isinstance(o,list): [walk(x) for x in o]
    walk(l['steps']); return st,sum(fb)
for s in sys.argv[1:]:
    l=json.load(open(P[s])); old=json.loads(subprocess.run(['git','show','4f738b1:'+P[s]],capture_output=True,text=True).stdout)
    a,b=total(old),total(l); long=[(x['id'][5:],n) for x in l['steps'] if (n:=count(' '.join(x.get('body') or [])))>68]
    print(f'{s}: steps {a[0]} -> {b[0]} ({b[0]/a[0]-1:+.0%}), feedback {a[1]} -> {b[1]} ({b[1]/a[1]-1:+.0%})', 'long:' if long else '', long or '')
