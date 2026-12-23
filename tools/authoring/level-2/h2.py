"""Shared by the scripts of level 2."""
import sys,pathlib; sys.path.insert(0,str(pathlib.Path(__file__).parents[1]/'level-1')); from h import *
U=Unit('vectors','Vectors and matrices')
def arrows(alt,x,y,*vs,move=False,score=False): return V('vector-plane',alt,move,**({'score':True} if score else {}),x=R(*x),y=R(*y),vectors=[{'x':v[0],'y':v[1],'label':v[2],**({'from':{'x':v[3][0],'y':v[3][1]}} if len(v)>3 else {})} for v in vs])
def grid(alt,*ms,move=False,product=False,row=None,column=None):
    sel={k:v for k,v in (('row',row),('column',column)) if v}
    return V('matrix-grid',alt,move,matrices=[{'label':l,'rows':r} for l,r in ms],**({'product':True} if product else {}),**({'selected':sel} if sel else {}))
def lst(label,*xs): return (label,[list(xs)])
def col(label,*xs): return (label,[[x] for x in xs])
def p(*xs): return '+'.join(f'({x})*t**{k}' for k,x in enumerate(xs))  # a vector as one expression: entry k belongs to t^k
def m(*rows): return '+'.join(f'({x})*t**{i}*s**{j}' for i,r in enumerate(rows) for j,x in enumerate(r))
def tex(*rows): return '\\begin{bmatrix} '+' \\\\ '.join(' & '.join(map(str,r)) for r in rows)+' \\end{bmatrix}'
