"""Shared by the scripts of level 6. The numbers in the descriptions come from model.py, a second program for the same model."""
import sys,pathlib; sys.path.insert(0,str(pathlib.Path(__file__).parents[1]/'level-5')); from h5 import *
from model import run,M,T as VOCABULARY; import numpy as np
U=Unit('attention','Attention')
KEYS=dict(x='X',q1='Q1',k1='K1',v1='V1',s1='S1',d1='D1',a1='A1',z1='Z1',q2='Q2',k2='K2',v2='V2',s2='S2',d2='D2',a2='A2',z2='Z2',concat='H',o='O',added='R',normed='N',before='G',h='F',f='W',y='N2',scores='L',p='C',tokens='E'); KEYS['added-again']='R2'
WEIGHTS={'E':'E','P':'P','W-O':'O','W-1':'W1','b-1':'b1','W-2':'W2',**{f'W-{a}{n}':f'{a}{n}' for a in 'QKV' for n in '12'}}
SAID={'vocabulary':'the number of each token','numbers':'the number of each token in the text','similar':'E times E transposed','E':'E','P':'the vectors of the places','tokens':'the vectors of the tokens','places':'the vectors of the places',
 'x':'X','added':'X plus O','normed':'N','before':'N times W 1, plus b 1','h':'H','f':'H times W 2','added-again':'N plus F','y':'Y','scores':'Y times E transposed','p':'P','next':'the chances for the next token','loss':'the loss','concat':'Z 1 and Z 2 side by side','o':'both heads side by side, times W O','W-O':'W O','W-1':'W 1','b-1':'b 1','W-2':'W 2'}
def said(t,numbered):
    if t in SAID: return SAID[t]
    n=t[-1] if numbered or t[-1]=='2' else ''; a=t.replace('W-','')[0]; n=n and ' '+n
    if t.startswith('W-'): return f'W{n} {a}'
    return {'s':f'Q{n} times K{n} transposed','d':f'Q{n} times K{n} transposed, divided by the root of d k','m':f'the same scores, where later tokens are hidden'}.get(a,a.upper()+n)
def num2(v):
    if v==-np.inf: return 'minus infinity'
    s=f'{abs(round(float(v),2)):g}'; return ('minus ' if v<0 and s!='0' else '')+s
def values(t,text,unmasked=False):
    r=run(text,mask=not unmasked); n=len(text); tok=lambda w:[VOCABULARY.index(w)+1]
    if t in KEYS: return r[KEYS[t]]
    if t in WEIGHTS: return np.atleast_2d(M[WEIGHTS[t]])
    if t in('m1','m2'): return np.where(np.tri(n,dtype=bool),r['D'+t[1]],-np.inf)
    if t=='places': return M['P'][:n]
    if t=='similar': return M['E']@M['E'].T
    if t=='next': return r['C'][-1:].T
    if t=='loss': return np.array([[-np.log(r['C'][i,VOCABULARY.index(w)])] for i,w in enumerate((text+['.'])[1:])])
    return np.array([tok(w) for w in (VOCABULARY if t=='vocabulary' else text)])
def table(t,text,numbered=False,unmasked=False):
    v=values(t,text,unmasked); rounded=any(np.isfinite(x) and abs(x-round(float(x),2))>1e-9 for x in v.flat)
    names=VOCABULARY if t in('vocabulary','similar','E','next') else ['1','2','3'] if t=='P' else [str(k+1) for k in range(len(text))] if t=='places' else [f'Row {k+1}' for k in range(len(v))] if t in WEIGHTS else text
    names=[{'.':'Full stop'}.get(x,'Place '+x if x in '123' else x) for x in names]
    s=said(t,numbered); return f'{s[0].upper()+s[1:]}{", rounded" if rounded else ""}. '+' '.join(f'{a}: {", ".join(map(num2,row))}.' for a,row in zip(names,v))
def mini(tables,*texts,intro='',move=False,row=None,column=None,numbered=False,unmasked=False):
    """tables and texts are written with spaces. The description is made from the numbers of the model."""
    tables=tables.split(); texts=[t.split() for t in (texts or ['Mia calls Tom'])]
    if len(texts)>1: alt=' '.join(f'Text “{" ".join(t)}”. '+table('next',t) for t in texts)
    else: alt=f'The text is “{" ".join(texts[0])}”. '*(any(t not in WEIGHTS and t not in('vocabulary','similar') for t in tables))+' '.join(table(t,texts[0],numbered,unmasked) for t in tables)
    sel={k:v for k,v in (('row',row),('column',column)) if v}
    return V('mini-transformer',(intro+' '+alt).strip(),move,texts=texts,tables=tables,**({'unmasked':True} if unmasked else {}),**({'numbered':True} if numbered else {}),**({'selected':sel} if sel else {}))
MCT='Mia calls Tom'; THM='Tom helps Mia'
