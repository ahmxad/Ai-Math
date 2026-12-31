"""uses.py : adds every symbol that validate:content misses in usesSymbolIds"""
import json,re,subprocess
o=subprocess.run(['npm','run','-s','validate:content'],capture_output=True,text=True); n=0
for f,s in re.findall(r'error (lessons/\S+?)#/usesSymbolIds: shows "(\S+?)" but does not list it',o.stdout+o.stderr):
    p='src/content/'+f; t=open(p).read(); ids=json.loads(t)['usesSymbolIds']; new=sorted({*ids,s}) if ids==sorted(ids) else [*ids,s]
    t2=re.sub(r'"usesSymbolIds": \[[^\]]*\]',lambda m:'"usesSymbolIds": '+json.dumps(new,indent=2).replace('\n','\n  '),t,count=1); json.loads(t2); open(p,'w').write(t2); n+=1
print(n,'added')
