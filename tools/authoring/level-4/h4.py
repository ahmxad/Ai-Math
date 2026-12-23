"""Shared by the scripts of level 4."""
import sys,pathlib; sys.path.insert(0,str(pathlib.Path(__file__).parents[1]/'level-3')); from h3 import *
U=Unit('change','Change')
def D(expr,expected,at=None,var='x',positive=None):
    return {'kind':'derivative','expression':E(expr),'variable':var,**({} if at is None else {'at':E(at)}),'expected':E(expected),**({'positive':positive} if positive else {})}
def sub(expr,expected,**at): return {'kind':'substitution','expression':E(expr),'at':{k:E(v) for k,v in at.items()},'expected':E(expected)}
def eq(var,l,r,*s): return {'kind':'equation','left':E(l),'right':E(r),'variable':var,'solutions':[E(a) for a in s]}
tan=triangle
def chain(alt,n,*ms,var='x',move=False): return V('function-machine',alt,move,variable=var,input=n,machines=[{'label':l,'expression':E(e)} for l,e in ms])
SQ='x**2'
sq=lambda alt,**k: g(alt,(-3,3),(0,9),(SQ,'$y = x^2$'),**k)
NLX=nl('A number line from 0 to 20, with a number at every second step. There are no dots.',0,20,tick=2)
N0=nl('A number line from minus 40 to 40, with a number at every tenth step. There are no dots.',-40,40,tick=10)
NO='A number line from minus 5 to 5 without any dots.'
VAL=lambda alt,at=1,move=False: tan(alt,SQ,at,(-3,3),(-1,9),move)
W20=nl('A number line from minus 20 to 20, with a number at every tenth step. There are no dots.',-20,20,tick=10)
N60=nl('A number line from 0 to 60, with a number at every tenth step. There are no dots.',0,60,tick=10)
CUB='div(x**3-12*x,8)'
