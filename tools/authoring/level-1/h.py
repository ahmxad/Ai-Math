"""Shared by the scripts of level 1."""
import sys,pathlib; sys.path.insert(0,str(pathlib.Path(__file__).parents[1])); from lib import *
U=Unit('functions','Functions')
N=nl('A number line from 0 to 10 without any dots.',0,10)
N20=nl('A number line from 0 to 20, with a number at every second step. There are no dots.',0,20,tick=2)
W0=nl('A number line from minus 5 to 5 without any dots.',-5,5)
W10=nl('A number line from minus 10 to 10, with a mark at every second step and a number at every fourth. There are no dots.',-10,10,tick=2)
W=lambda alt,*m,**k: nl('A number line from minus 5 to 5. '+alt,-5,5,*m,**k)
L=lambda alt,*m,**k: nl('A number line from 0 to 10. '+alt,0,10,*m,**k)
def g(alt,x,y,*fs,move=False,var='x'): return V('function-graph',alt,move,variable=var,x=R(*x),y=R(*y),functions=[{'expression':E(e),'label':l} for e,l in fs])
def plane(alt,x,y,*pts,move=False,joined=False): return V('coordinate-plane',alt,move,x=R(*x),y=R(*y),points=[{'x':p[0],'y':p[1],**({'label':p[2]} if len(p)>2 else {})} for p in pts],**({'joined':True} if joined else {}))
def machine(alt,n,*ms,move=False): return V('function-machine',alt,move,variable='x',input=n,machines=[{'label':l,'expression':E(e)} for l,e in ms])
def balance(alt,l,r,move=False): return V('equation-balance',alt,move,left=E(l),right=E(r),variable='x')
def triangle(alt,e,at,x,y,move=False,var='x'): return V('derivative-tangent',alt,move,expression=E(e),variable=var,at=at,x=R(*x),y=R(*y))
def put(e,x,to): return {'kind':'substitution','expression':E(e),'at':{'x':E(x)},'expected':E(to)}
def solve(l,r,*s): return {'kind':'equation','left':E(l),'right':E(r),'variable':'x','solutions':[E(a) for a in s]}
dec=lambda *a,**k: fill(*a,notation='decimal',**k)
def par(id_,label,lo,hi,init,step=1): return {'id':id_,'label':label,'min':E(lo),'max':E(hi),'step':E(step),'initial':E(init)}
def lab(i,p,v,pars,targets=None,mistakes=(),fallback=None,why=None):
    goal=None
    if targets: goal={'targets':[{'parameterId':k,'target':E(t),'check':chk(c)} for k,t,c in targets],'mistakes':[{'values':{k:E(a) for k,a in m.items()},'feedback':F(f)} for m,f in mistakes],'fallbackFeedback':F(fallback),'whyCorrect':why}
    return {**base(i,'slider-lab',p,v),'parameters':pars,'goal':goal}
short=lambda title,*t: (title,[text(x) for x in t])
