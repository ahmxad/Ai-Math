"""Authoring helper: readable lessons in, contract JSON out."""
import sys,re,json,glob,os
sys.path.insert(0,os.path.dirname(__file__)); from mk import *
def chk(s):
    if isinstance(s,dict): return s
    l,r=s.split('=='); c=sym(l.strip(),r.strip()) if re.search(r'(?<![a-z])[a-z](?![a-z(])',re.sub(r'\b(pi|e)\b','',l+r)) else num(l.strip(),r.strip())
    return c
F=lambda t: fb(*t)
R=lambda a,b:{'min':a,'max':b}
def V(kind,alt,move=False,**k): return {'kind':kind,'altText':alt,'interactive':move,**k}
def nl(alt,lo,hi,*marks,move=False,tick=1,frac=False):
    ms=[{'value':m} if not isinstance(m,tuple) else {'value':m[0],'label':m[1]} for m in marks]
    return V('number-line',alt,move,range=R(lo,hi),tick=tick,marks=ms,**({'numbers':'fractions'} if frac else {}))
def groups(alt,op,*g,move=False): return V('arithmetic-groups',alt,move,operation=op,groups=list(g))
def bars(alt,*b,move=False): return V('fraction',alt,move,bars=[{'numerator':x[0],'denominator':x[1],**({'label':x[2]} if len(x)>2 else {})} for x in b])
def base(i,t,p,v): return {'id':'step.'+i,'type':t,'prompt':p,'visual':v}
def story(i,p,v,body,latex=None): return {**base(i,'story',p,v),'body':body,**({'latex':latex} if latex else {})}
def mcq(i,p,v,choices,check,why):
    ver={'kind':'conceptual','rationale':check[1:]} if isinstance(check,str) and check.startswith('!') else {'kind':'machine','check':chk(check)}
    cs=[]
    for c in choices:
        id_,label,value=c[:3]; d={'id':id_,'label':label}
        if value is not None: d['value']=E(value)
        d['correct']=len(c)==3
        if len(c)>3: d['feedback']=F(c[3])
        cs.append(d)
    return {**base(i,'mcq',p,v),'choices':cs,'verification':ver,'whyCorrect':why}
def fill(i,p,v,answer,mistakes,fallback,check,why,**k):
    return {**base(i,'fill-number',p,v),'answer':E(answer),**k,'mistakes':[{'value':E(a),'feedback':F(f)} for a,f in mistakes],'fallbackFeedback':F(fallback),'check':chk(check),'whyCorrect':why}
def slider(i,p,v,label,lo,hi,init,target,mistakes,fallback,check,why,step=1,pid='value'):
    return {**base(i,'slider-lab',p,v),'parameters':[{'id':pid,'label':label,'min':E(lo),'max':E(hi),'step':E(step),'initial':E(init)}],
      'goal':{'targets':[{'parameterId':pid,'target':E(target),'check':chk(check)}],'mistakes':[{'values':{pid:E(a)},'feedback':F(f)} for a,f in mistakes],'fallbackFeedback':F(fallback),'whyCorrect':why}}
def explore(i,p,v,label,lo,hi,init,step=1,pid='value'): return {**base(i,'slider-lab',p,v),'parameters':[{'id':pid,'label':label,'min':E(lo),'max':E(hi),'step':E(step),'initial':E(init)}],'goal':None}
def tap(i,p,v,tokens,answers,mistakes,fallback,check,why):
    ver={'kind':'conceptual','rationale':check[1:]} if isinstance(check,str) and check.startswith('!') else {'kind':'machine','check':chk(check)}
    ms=[{'order':o.split(),'feedback':F(f),**({} if ver['kind']=='conceptual' else {'check':chk(c) if c else None})} for o,c,f in mistakes]
    return {**base(i,'tap-build',p,v),'tokens':[{'id':a,'label':b} for a,b in tokens],'answers':[a.split() for a in answers],'mistakes':ms,'fallbackFeedback':F(fallback),'verification':ver,'whyCorrect':why}
def match(i,p,v,pairs,mistakes,fallback,why,concept=None):
    ps=[{'id':a[0],'left':a[1],'right':a[2],**({'leftValue':E(a[3]),'rightValue':E(a[4])} if len(a)>3 else {})} for a in pairs]
    return {**base(i,'match-pairs',p,v),'pairs':ps,'mistakes':[{'leftPairId':l,'rightPairId':r,'feedback':F(f)} for l,r,f in mistakes],'fallbackFeedback':F(fallback),
      'verification':{'kind':'conceptual','rationale':concept} if concept else {'kind':'pairs'},'whyCorrect':why}
def spot(i,p,v,lines,why):
    out=[]
    for l in lines:
        id_,latex,c,f=l; d={'id':id_,'latex':latex,'check':chk(c)}
        if f[0]=='fix': d.update(isError=True,corrected={'latex':f[1],'check':chk(f[2])})
        else: d.update(isError=False,feedback=F(f))
        out.append(d)
    return {**base(i,'spot-error',p,v),'lines':out,'verification':{'kind':'lines'},'whyCorrect':why}
def ai(title,explanation,example): return {'title':title,'explanation':explanation,'example':example}
def text(t): return {'kind':'text','text':t}
def formula(l,m): return {'kind':'formula','latex':l,'plainMeaning':m}
def example(title,lines,check=None): return {'kind':'example','title':title,'lines':lines,**({'check':chk(check)} if check else {})}
def rule(latex,check,positive=None):
    c=chk(check)
    if positive: c['positive']=positive
    return {'latex':latex,'check':c}
def symbol(slug,latex,name,spoken,meaning,ex,usage,related=(),found=None):
    d={'id':'symbol.'+slug,'latex':latex,**({'foundIn':found} if found else {}),'name':name,'spokenAs':spoken,'plainMeaning':meaning,'example':{'latex':ex[0],'explanation':ex[1]},'aiUsage':usage,'relatedSymbolIds':['symbol.'+r for r in related]}
    save(f'src/content/glossary/{slug}.json',d)
TOKEN=re.compile(r'\\(?:begin|end)\{\w+\}|\\[a-zA-Z]+|\S')  # as tokens in src/services/text.ts
TS=open('src/services/text.ts').read()  # the rules of the app are read from there, so both always agree
def regex(s): return re.compile(s.replace(r'\/','/'))
WHOLE=[(regex(a),b.replace('\\\\','\\')) for a,b in re.findall(r"^  \[/(.+)/g, '(.+)'\],$",TS[TS.index('const WHOLE'):TS.index('const tokens')],re.M)]
def tokens(f):
    for r,b in WHOLE: f=r.sub(lambda m,b=b:re.sub(r'\$1',lambda _:m[1],b),f)
    return TOKEN.findall(f)
def shown(o,key=''):
    if isinstance(o,str):
        if key=='latex': return [o]
        return re.split(r'(?<!\\)\$',o)[1::2]
    if isinstance(o,dict): return [x for k,v in o.items() for x in shown(v,k)]
    if isinstance(o,list): return [x for v in o for x in shown(v,key)]
    return []
SUMS=re.compile(r'(\\(?:sum|prod)_(?:\{[^{}]*\}|\S)|\\mathbb\{R\})\^|\^(?=\{?\\top|[A-Z])')  # as NO_POWER, whose look back Python cannot do
EVENTS=re.compile(r'P\([^()]*\)'); BRACKET=re.compile(r'(\\mathbb\{E\}(?:_\{(?:[^{}]|\{[^{}]*\})*\})?|\\mathbb\{D\}_\{\\mathrm\{KL\}\})\[')  # as NO_SYMBOL
TURNED=re.compile(r'(?<=[A-Z])\^(?:T(?![a-zA-Z])|\{T\})')  # as RAISED_T
def clean(f):
    f=TURNED.sub(r'^{\\top}',f); f=EVENTS.sub(lambda m:re.sub('[AB]',' ',m[0]),f); f=BRACKET.sub(r'\1 ',re.sub(r'\\text\{[^{}]*\}',' ',f))
    return SUMS.sub(lambda m:(m[1] or '')+' ',f)+' '
PIECES={}
def pieces():  # read once for each state of the glossary
    paths=sorted(glob.glob('src/content/glossary/*.json')); key=tuple((p,os.stat(p).st_mtime_ns) for p in paths)
    if key not in PIECES:
        PIECES.clear(); gs=[json.load(open(p)) for p in paths]
        PIECES[key]=[(g['id'],[' '+' '.join(tokens(x))+' ' for x in g.get('foundIn',[g['latex']])]) for g in gs]
    return PIECES[key]
def used_symbols(o):
    text='\n'.join(' '+' '.join(tokens(clean(f)))+' ' for f in dict.fromkeys(shown(o)))
    return [i for i,ps in pieces() if any(x in text for x in ps)]
class Unit:
    """Collects the lessons of a level, in order, and writes lessons and book chapter."""
    def __init__(s,unit,chapter): s.unit=unit; s.chapter=chapter
    def lesson(s,slug,title,summary,minutes,introduces,objectives,steps,apps,section,rules=None):
        L={'id':'lesson.'+slug,'unitId':'unit.'+s.unit,'nodeId':'node.'+slug,'metadata':{'title':title,'summary':summary,'estimatedMinutes':minutes},'prerequisiteLessonIds':[],
         'objectives':[{'id':f'objective.{slug}-{k+1}','statement':o} for k,o in enumerate(objectives)],'introducesSymbolId':introduces and 'symbol.'+introduces,'usesSymbolIds':[],
         'aiApplications':apps,'bookSectionIds':['section.'+slug],**({'rules':rules} if rules else {}),'steps':steps}
        L['usesSymbolIds']=[x for x in used_symbols(L) if x!=L['introducesSymbolId']]
        os.makedirs(f'src/content/lessons/{s.unit}',exist_ok=True)
        save(f'src/content/lessons/{s.unit}/{slug}.json',L)
        p=f'src/content/book/{s.unit}.json'
        ch=json.load(open(p)) if os.path.exists(p) else {'id':f'chapter.{s.unit}','unitId':'unit.'+s.unit,'title':s.chapter,'sections':[]}
        sec={'id':'section.'+slug,'title':section[0],'lessonIds':['lesson.'+slug],'symbolIds':[L['introducesSymbolId']] if introduces else [],'blocks':section[1]}
        ch['sections']=[x for x in ch['sections'] if x['id']!=sec['id']]+[sec]
        save(p,ch)
def order(units):
    """Rebuilds the map as one path through the lessons of CURRICULUM.md that exist."""
    t=open('docs/CURRICULUM.md').read(); have={}
    for p in glob.glob('src/content/lessons/**/*.json',recursive=True):
        d=json.load(open(p)); have[d['id'][7:]]=(p,d)
    slugs=[x for x in re.findall(r'^\| `([^`]+)`',t,re.M) if x in have]
    m=json.load(open('src/content/manifest.json')); nodes=[]; prev=None
    for x in slugs:
        p,d=have[x]; pre=['lesson.'+prev] if prev else []
        used=[x for x in used_symbols(d) if x!=d['introducesSymbolId']]
        if (d['prerequisiteLessonIds'],d['usesSymbolIds'])!=(pre,used): d['prerequisiteLessonIds']=pre; d['usesSymbolIds']=used; save(p,d)
        nodes.append({'id':'node.'+x,'unitId':d['unitId'],'content':{'kind':'lesson','lessonId':'lesson.'+x},'prerequisites':['node.'+prev] if prev else [],'branchId':None}); prev=x
    m['nodes']=nodes; m['rootNodeIds']=['node.'+slugs[0]]; save('src/content/manifest.json',m)
    for p in glob.glob('src/content/book/*.json'):
        c=json.load(open(p)); pos={('section.'+x):k for k,x in enumerate(slugs)}
        c['sections'].sort(key=lambda s:pos.get(s['id'],999)); save(p,c)

if __name__=='__main__': order(None)
