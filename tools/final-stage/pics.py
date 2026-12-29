"""python3 pics.py file ... : one picture per line, written into the lesson files.
slug:step none
slug:step line -10 10 2 [frac] [; -8=$x - 6$ ; 3=] :: alt text
slug:step balance 2x+1 = 7 :: alt
slug:step graph x 0 5 0 10 ; x^2 "$x^2$" ; points 1,2 3,4 ; area 0 2 :: alt      (first letter: variable)
slug:step plane 0 5 0 5 ; A=1,2 ; =3,4 ; joined :: alt
slug:step vectors -5 5 -5 5 ; $u$=1,2 ; $v$=3,1@1,2 ; score :: alt
slug:step matrix $A$=1,2/3,4 ; $B$=5/6 ; product ; select 1,2 :: alt
slug:step matrix =6,4/1,9 ; rows clouds, clear ; columns rain, dry :: alt         (names for the rows and columns of the matrix before them)
slug:step bars rain=0.3 ; sun=? :: alt
slug:step tangent x 2 -1 5 0 10 ; x^2 :: alt                                     (variable, place, axes)
slug:step descent x 3 0.1 4 -1 5 ; x^2 :: alt                                    (variable, start, rate, steps, axis)
slug:step machine x 3 ; 2x "$2x$" ; x+1 "$x + 1$" :: alt
slug:step network $x_1$,$x_2$ | $h$ | $y$ ; w 1,2/3,4 ; w 1,2 :: alt
slug:step groups multiply 3 3 3 [; perRow 6] :: alt                                 (count add subtract multiply divide)
slug:step fraction =2/7 ; label=4/7 :: alt
slug:step eq \\latex // second line ; letter \\alpha=meaning :: alt
slug:step mini Mia calls Tom ; x W-Q1 q1 ; unmasked ; numbered ; select 2,1 :: alt
A leading ! makes it movable: slug:step !graph ...   `alt :: text` changes only the description. `keep` checks that a picture is there.
"""
import json, re, sys, glob
from fractions import Fraction
paths={p.split('/')[-1][:-5]:p for p in glob.glob('src/content/lessons/**/*.json',recursive=True)}
FUN={'sqrt','abs','exp','sin','cos','tan','tanh','log','max','min'}
def rat(t):
    f=Fraction(t); return {'op':'rat','num':f.numerator,'den':f.denominator}
def expr(text):
    toks=re.findall(r'\d+\.?\d*|sqrt|abs|exp|sin|cos|tanh|tan|log|max|min|pi|[a-zA-Z]|[-+*/^(),]',text.replace(' ','')); pos=0
    def peek(): return toks[pos] if pos<len(toks) else None
    def take(t=None):
        nonlocal pos
        x=toks[pos]; assert t is None or x==t,(text,x,t); pos+=1; return x
    def add():
        left=mul()
        while peek() in('+','-'):
            o=take(); r=mul()
            left=({'op':'add','args':[left,r]} if o=='+' and left['op']!='add' else {'op':'add','args':left['args']+[r]}) if o=='+' else {'op':'sub','left':left,'right':r}
        return left
    def mul():
        left=unary()
        while peek() is not None and (peek() in('*','/') or peek()=='(' or re.match(r'[a-zA-Z\d]',peek())):
            if peek()=='/': take(); left={'op':'div','left':left,'right':unary()}
            else:
                if peek()=='*': take()
                r=unary(); left={'op':'mul','args':(left['args'] if left['op']=='mul' else [left])+[r]}
        return left
    def unary():
        if peek()=='-':
            take(); a=power()
            return rat(-Fraction(a['num'],a['den'])) if a['op']=='rat' else {'op':'neg','arg':a}
        return power()
    def power():
        b=atom()
        if peek()=='^': take(); return {'op':'pow','base':b,'exponent':unary()}
        return b
    def atom():
        t=take()
        if t=='(': e=add(); take(')'); return e
        if t in FUN:
            take('('); a=[add()]
            while peek()==',': take(); a.append(add())
            take(')')
            return {'op':t,'args':a} if t in('max','min') else {'op':t,'arg':a[0]}
        if t=='pi': return {'op':'const','name':'pi'}
        if t=='e': return {'op':'const','name':'e'}
        if re.match(r'\d',t): return rat(t)
        return {'op':'var','name':t}
    e=add(); assert pos==len(toks),(text,toks[pos:]); return e
def num(t):
    f=float(t); return int(f) if f==int(f) else f
def rng(a,b): return {'min':num(a),'max':num(b)}
def rows(t): return [[num(x) for x in r.split(',')] for r in t.strip().split('/')]
def cell(k):
    a=[num(x) for x in k.split(',')]
    return {**({'row':a[0]} if a[0] else {}),**({'column':a[1]} if len(a)>1 and a[1] else {})}
def picture(spec):
    body,_,alt=spec.partition('::'); body=body.strip(); alt=alt.strip()
    move=body.startswith('!'); body=body.lstrip('!')
    kind,_,rest=body.partition(' ')
    part=[p.strip() for p in re.split(r'(?:^|\s);(?:\s|$)',rest)] if kind!='eq' else [p.strip() for p in rest.split(' ; ')]
    base={'altText':alt,'interactive':move}; assert alt,spec
    if kind=='line':
        a=part[0].split(); v={'kind':'number-line',**base,'range':rng(a[0],a[1]),'tick':num(a[2]),'marks':[]}
        if 'frac' in a: v['numbers']='fractions'
        for m in part[1:]:
            x,_,l=m.partition('='); v['marks'].append({'value':num(x),**({'label':l} if l else {})})
    elif kind=='balance':
        l,r=part[0].split('='); names=set(re.findall(r'[a-z]',part[0])); v={'kind':'equation-balance',**base,'left':expr(l),'right':expr(r),'variable':names.pop() if len(names)==1 else 'x'}
    elif kind=='graph':
        a=part[0].split(); v={'kind':'function-graph',**base,'functions':[],'variable':a[0],'x':rng(a[1],a[2]),'y':rng(a[3],a[4])}
        for p in part[1:]:
            if p.startswith('points '): v['points']=[dict(zip('xy',map(num,q.split(',')))) for q in p.split()[1:]]
            elif p.startswith('area '): v['area']=rng(*p.split()[1:])
            else:
                m=re.match(r'(.+?)\s*"(.*)"$',p); v['functions'].append({'expression':expr(m[1]),'label':m[2]})
    elif kind=='plane':
        a=part[0].split(); v={'kind':'coordinate-plane',**base,'x':rng(a[0],a[1]),'y':rng(a[2],a[3]),'points':[]}
        for p in part[1:]:
            if p=='joined': v['joined']=True; continue
            l,_,q=p.rpartition('='); x,y=q.split(','); v['points'].append({'x':num(x),'y':num(y),**({'label':l} if l else {})})
    elif kind=='vectors':
        a=part[0].split(); v={'kind':'vector-plane',**base,'x':rng(a[0],a[1]),'y':rng(a[2],a[3]),'vectors':[]}
        for p in part[1:]:
            if p=='score': v['score']=True; continue
            l,_,q=p.rpartition('='); q,_,f=q.partition('@'); x,y=q.split(',')
            v['vectors'].append({'x':num(x),'y':num(y),'label':l,**({'from':dict(zip('xy',map(num,f.split(','))))} if f else {})})
    elif kind=='matrix':
        v={'kind':'matrix-grid',**base,'matrices':[]}
        for p in part:
            if p=='product': v['product']=True
            elif p.startswith('select '): v['selected']=cell(p[7:])
            elif p.startswith(('rows ','columns ')): k,_,n=p.partition(' '); v['matrices'][-1]['rowNames' if k=='rows' else 'columnNames']=[x.strip() for x in n.split(',')]
            else: l,_,q=p.rpartition('='); v['matrices'].append({'label':l,'rows':rows(q)})
    elif kind=='bars':
        v={'kind':'probability-chart',**base,'outcomes':[{'label':p.rpartition('=')[0],'probability':None if p.endswith('?') else num(p.rpartition('=')[2])} for p in part]}
    elif kind=='tangent':
        a=part[0].split(); v={'kind':'derivative-tangent',**base,'expression':expr(part[1]),'variable':a[0],'at':num(a[1]),'x':rng(a[2],a[3]),'y':rng(a[4],a[5])}
    elif kind=='descent':
        a=part[0].split(); v={'kind':'gradient-descent',**base,'expression':expr(part[1]),'variable':a[0],'start':num(a[1]),'learningRate':num(a[2]),'steps':num(a[3]),'x':rng(a[4],a[5])}
    elif kind=='machine':
        a=part[0].split(); v={'kind':'function-machine',**base,'variable':a[0],'input':num(a[1]),'machines':[]}
        for p in part[1:]: m=re.match(r'(.+?)\s*"(.*)"$',p); v['machines'].append({'label':m[2],'expression':expr(m[1])})
    elif kind=='network':
        v={'kind':'neural-network',**base,'layers':[[n.strip() for n in l.split(',')] for l in part[0].split('|')]}
        w=[rows(p[2:]) for p in part[1:]]
        if w: v['weights']=w
    elif kind=='eq':
        letters=[p[7:] for p in part if p.startswith('letter ')]
        v={'kind':'equation',**base,'lines':[{'latex':l.strip()} for l in part[0].split('//')]}
        if letters: v['letters']=[{'latex':l.rpartition('=')[0].strip(),'meaning':l.rpartition('=')[2].strip()} for l in letters]
    elif kind=='mini':
        texts=[t.split() for t in part[0].split('|')]
        v={'kind':'mini-transformer',**base,'texts':texts,'tables':part[1].split()}
        for p in part[2:]:
            if p.startswith('select '): v['selected']=cell(p[7:])
            else: v[p]=True
    elif kind=='groups':
        a=part[0].split(); v={'kind':'arithmetic-groups',**base,'operation':a[0],'groups':[num(x) for x in a[1:]]}
        for p in part[1:]: v['perRow']=num(p.split()[1])
    elif kind=='fraction':
        v={'kind':'fraction',**base,'bars':[]}
        for p in part: l,_,q=p.rpartition('='); n,d=q.split('/'); v['bars'].append({'numerator':num(n),'denominator':num(d),**({'label':l} if l else {})})
    else: raise SystemExit('unknown kind '+spec)
    return v
data={}; count=0
for file in sys.argv[1:]:
    for line in open(file):
        line=line.rstrip('\n')
        if not line.strip() or line.startswith('#'): continue
        where,_,spec=line.partition(' '); slug,step=where.split(':')
        l=data.setdefault(slug,json.load(open(paths[slug])))
        s=next((s for s in l['steps'] if s['id']=='step.'+step),None); assert s,where
        if spec=='none': s.pop('visual',None)
        elif spec=='keep': assert 'visual' in s
        elif spec.startswith('alt ::'): s['visual']['altText']=spec[6:].strip()
        else:
            v=picture(spec)
            if 'visual' in s: s['visual']=v
            else:
                items=list(s.items()); i=[k for k,_ in items].index('prompt')+1; items.insert(i,('visual',v)); s.clear(); s.update(items)
        count+=1
for slug,l in data.items(): open(paths[slug],'w').write(json.dumps(l,ensure_ascii=False,indent=2)+'\n')
print(count,'pictures in',len(data),'lessons')
