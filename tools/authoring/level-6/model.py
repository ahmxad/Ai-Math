import numpy as np
T=['Mia','Tom','calls','helps','.']
M=dict(E=[[2,0,1,0],[2,0,-1,0],[0,2,1,0],[0,2,-1,0],[0,0,0,2]],P=[[0,0,0,-1],[0,0,0,0],[0,0,0,1]],
Q1=[[0,1,0,0],[1,0,0,-1],[0,0,0,0],[0,0,0,0]],K1=[[1,0,0,0],[0,1,0,0],[0,0,0,0],[0,0,0,1]],V1=[[0,0],[1,0],[0,1],[0,0]],
Q2=[[1,0,0,0],[1,0,0,0],[0,0,0,0],[0,0,0,0]],K2=[[0,0,0,0],[0,0,0,0],[0,0,0,0],[-2,0,0,0]],V2=[[1,0],[0,0],[0,1],[0,0]],
O=[[-2,0,0,2],[0,0,-1,0],[1,0,0,0],[0,0,-1,0]],W1=[[0,2],[1,-1],[0,0],[0,0]],b1=[2,0],W2=[[0,-1,0,0],[-1,2,0,-1]])
M={k:np.array(v,float) for k,v in M.items()}
def soft(s): e=np.exp(s); return e/e.sum(-1,keepdims=True)
def ln(x): m=x.mean(-1,keepdims=True); return (x-m)/np.sqrt(((x-m)**2).mean(-1,keepdims=True)+1e-5)
def run(text,mask=True,m=M,noP=False,norm=True,res=True):
    r={}; t=[T.index(w) for w in text]; n=len(t)
    r['E']=m['E'][t]; r['X']=X=r['E']+(0 if noP else m['P'][:n])
    for h in '12':
        r['Q'+h],r['K'+h],r['V'+h]=(X@m[c+h] for c in 'QKV'); r['S'+h]=r['Q'+h]@r['K'+h].T; r['D'+h]=r['S'+h]/2
        r['A'+h]=soft(np.where(np.tri(n,dtype=bool)|(not mask),r['D'+h],-np.inf)); r['Z'+h]=r['A'+h]@r['V'+h]
    r['H']=np.concatenate([r['Z1'],r['Z2']],-1); r['O']=r['H']@m['O']; f=ln if norm else (lambda x:x)
    r['R']=X*res+r['O']; r['N']=f(r['R']); r['G']=r['N']@m['W1']+m['b1']; r['F']=np.maximum(0,r['G']); r['W']=r['F']@m['W2']; r['R2']=r['N']*res+r['W']; r['N2']=f(r['R2'])
    r['L']=r['N2']@m['E'].T; r['C']=soft(r['L']); return r
if __name__=='__main__':
    np.set_printoptions(precision=2,suppress=True)
    for s in (['Mia','calls','Tom'],['Tom','helps','Mia']):
        print(s); r=run(s)
        for k,v in r.items(): print(k,np.round(v,2).tolist())
    ok=lambda **k:[np.round([-np.log(run([a,v,b],**k)['C'][i,T.index(w)]) for i,w in enumerate((v,b,'.'))],2).tolist() for a,b in (('Mia','Tom'),('Tom','Mia')) for v in ('calls','helps')]
    print('all',ok()); print('noP',ok(noP=True)); print('nonorm',ok(norm=False)); print('nores',ok(res=False)); print('nomask',ok(mask=False))
    for part in (['O'],['W2'],['V1'],['V2']): print('without',part,ok(m={**M,**{p:M[p]*0 for p in part}}))
