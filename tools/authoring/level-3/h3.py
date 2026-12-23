"""Shared by the scripts of level 3."""
import sys,pathlib; sys.path.insert(0,str(pathlib.Path(__file__).parents[1]/'level-2')); from h2 import *
import math
_nl=nl; WORD={2:'second',4:'fourth',8:'eighth',10:'tenth',20:'twentieth',40:'fortieth',80:'eightieth',200:'two hundredth',400:'four hundredth'}
def nl(alt,lo,hi,*m,tick=1,**k):
    """As nl, and says which marks have a number, by the rule of NumberLine in basics.tsx."""
    rough=(hi-lo)/10; power=10**math.floor(math.log10(rough)); step=next(f*power for f in (1,2,5,10) if f*power>=rough-1e-9)
    every=max(tick,step); widest=max(len(str(lo+i*tick)) for i in range(round((hi-lo)/tick)+1))*7
    while widest>every*260/(hi-lo)*.75: every*=2
    if tick>1: every=math.lcm(int(every),tick)  # only marks can have a number
    if tick>1 and every!=tick: alt=alt.replace(f'with a number at every {WORD[tick]} step',f'with a mark at every {WORD[tick]} step and a number at every {WORD[every]}')
    return _nl(alt,lo,hi,*m,tick=tick,**k)
U=Unit('chance','Chance')
def chart(alt,*o,move=False): return V('probability-chart',alt,move,outcomes=[{'label':l,'probability':p} for l,p in o])
def bell(alt,*fs,x=(-4,4),y=(0,0.6),area=None,move=False): return V('function-graph',alt,move,variable='x',x=R(*x),y=R(*y),functions=[{'expression':E(e),'label':l} for e,l in fs],**({'area':R(*area)} if area else {}))
def normal(m,s): return f'div(exp(-div((x-({m}))**2,2*{s}**2)),{s}*sqrt(2*pi))'
L01=nl('A line from 0 to 1 without any dots.',0,1)
def pos(c,*v): return {**chk(c),'positive':list(v)}
