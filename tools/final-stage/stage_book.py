"""stage_book.py <book.json> <slug…>: stages only these sections of a book file, and leaves the working copy as it is"""
import sys,json,subprocess
p,*slugs=sys.argv[1:]
new=open(p).read(); N=json.loads(new); O=json.loads(subprocess.check_output(['git','show',f':{p}'],text=True))
want={f'section.{s}' for s in slugs}; by={s['id']:s for s in N['sections']}
O['sections']=[by[s['id']] if s['id'] in want else s for s in O['sections']]
t=json.dumps(O,ensure_ascii=False,indent=2)+'\n'
h=subprocess.run(['git','hash-object','-w','--stdin'],input=t,text=True,capture_output=True,check=True).stdout.strip()
subprocess.run(['git','update-index','--cacheinfo',f'100644,{h},{p}'],check=True)
