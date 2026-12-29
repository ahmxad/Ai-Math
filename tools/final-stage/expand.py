"""python3 expand.py in.short out.txt folder : short names of read.sh back to the export format, and every misconception of these lessons empty."""
import sys,re,json
src,out,folder=sys.argv[1:4]; res=[]; seen=[]
for line in open(src):
    line=line.rstrip('\n')
    if not line or line.startswith('#'): continue
    if line.startswith('@@@ '): slug=line[4:]; res.append(f'@ src/content/lessons/{folder}/{slug}.json'); seen.append(slug); sym=False; continue
    if line.startswith('@ '): res.append(line); sym=True; continue
    k,v=line.split('\t',1)
    k=re.sub(r'\.expl$','.explanation',k)
    if sym or re.match(r'(metadata|objectives|aiApplications)\.',k): res.append(f'{k}\t{v}'); continue
    k=re.sub(r'\.ALT$','.visual.altText',k); k=re.sub(r'^([\w-]+(?:\.goal)?)\.m(\d+)\.',r'\1.mistakes.\2.feedback.',k); k=re.sub(r'^([\w-]+(?:\.goal)?)\.other\.',r'\1.fallbackFeedback.',k)
    k=re.sub(r'\.(choices|lines)\.([\w-]+)\.(explanation|hint)$',r'.\1.\2.feedback.\3',k)
    res.append(f'steps.{k}\t{v}')
open(out,'w').write('\n'.join(res)+'\n')
for slug in seen:
    p=f'src/content/lessons/{folder}/{slug}.json'; l=json.load(open(p))
    def walk(o):
        if isinstance(o,dict):
            o.pop('misconception',None)
            for x in o.values(): walk(x)
        elif isinstance(o,list):
            for x in o: walk(x)
    walk(l); open(p,'w').write(json.dumps(l,ensure_ascii=False,indent=2)+'\n')
