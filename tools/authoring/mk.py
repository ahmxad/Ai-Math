"""Turns readable maths into the contract's expression trees, and saves content files."""
import ast, json
def rat(n,d=1): return {'op':'rat','num':n,'den':d}
def _int(n):
    if isinstance(n,ast.Constant) and isinstance(n.value,int): return n.value
    if isinstance(n,ast.UnaryOp) and isinstance(n.op,ast.USub): 
        v=_int(n.operand); return None if v is None else -v
def tree(n):
    if isinstance(n,ast.Constant) and isinstance(n.value,float):
        from fractions import Fraction
        f=Fraction(repr(n.value)); return rat(f.numerator,f.denominator)
    if isinstance(n,ast.UnaryOp) and isinstance(n.op,ast.USub) and isinstance(n.operand,ast.Constant) and isinstance(n.operand.value,float):
        r=tree(n.operand); return rat(-r['num'],r['den'])
    v=_int(n)
    if v is not None: return rat(v)
    if isinstance(n,ast.Name): return {'op':'const','name':n.id} if n.id in('pi','e') else {'op':'var','name':n.id}
    if isinstance(n,ast.UnaryOp): return {'op':'neg','arg':tree(n.operand)}
    if isinstance(n,ast.BinOp):
        l,r=n.left,n.right
        if isinstance(n.op,ast.Div):
            a,b=_int(l),_int(r)
            return rat(a,b) if a is not None and b else {'op':'div','left':tree(l),'right':tree(r)}
        if isinstance(n.op,ast.Sub): return {'op':'sub','left':tree(l),'right':tree(r)}
        if isinstance(n.op,ast.Pow): return {'op':'pow','base':tree(l),'exponent':tree(r)}
        op={ast.Add:'add',ast.Mult:'mul'}[type(n.op)]; L,R=tree(l),tree(r)
        return {'op':op,'args':(L['args'] if L['op']==op else [L])+[R]}
    if isinstance(n,ast.Call):
        f=n.func.id; a=[tree(x) for x in n.args]
        if f in('max','min'): return {'op':f,'args':a}
        if f=='div': return {'op':'div','left':a[0],'right':a[1]}
        if f=='log': return {'op':'log','arg':a[0],**({'base':a[1]} if len(a)>1 else {})}
        return {'op':f,'arg':a[0]}
    raise ValueError(ast.dump(n))
def E(s): return s if isinstance(s,dict) else tree(ast.parse(str(s),mode='eval').body)
def num(expr,expected): return {'kind':'numeric','expression':E(expr),'expected':E(expected)}
def sym(expr,expected): return {'kind':'symbolic','expression':E(expr),'expected':E(expected)}
def fb(explanation,misconception,hint): return dict(explanation=explanation,misconception=misconception,hint=hint)
def save(path,d): open(path,'w').write(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
