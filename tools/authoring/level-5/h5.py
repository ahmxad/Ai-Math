"""Shared by the scripts of level 5."""
import sys,pathlib; sys.path.insert(0,str(pathlib.Path(__file__).parents[1]/'level-4')); from h4 import *
U=Unit('learning','Learning')
def dots(alt,x,y,pts,*fs,var='x',move=False): return {**g(alt,x,y,*fs,var=var,move=move),'points':[{'x':a,'y':b} for a,b in pts]}
def desc(alt,e,start,rate,steps,x,var='w',move=False): return V('gradient-descent',alt,move,expression=E(e),variable=var,start=start,learningRate=rate,steps=steps,x=R(*x))
def net(alt,layers,*weights): return V('neural-network',alt,False,layers=[list(map(str,l)) for l in layers],**({'weights':[list(map(list,w)) for w in weights]} if weights else {}))
N400=nl('A number line from 0 to 400, with a number at every hundredth step. There are no dots.',0,400,tick=100)
N100=nl('A number line from 0 to 100, with a number at every tenth step. There are no dots.',0,100,tick=10)
