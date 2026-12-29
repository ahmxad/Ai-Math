"""python3 strip.py <folder in m> [height] : all pictures next to each other -> m/<folder>all.png"""
import sys,glob; from PIL import Image
from lib import S; S+='/m/'; d=sys.argv[1]; H=int(sys.argv[2]) if len(sys.argv)>2 else 700
ims=[Image.open(p).convert('RGB') for p in sorted(glob.glob(S+d+'/*.png'))]
ims=[i.crop((x,0,min(x+330,i.width),min(H,i.height))) for i in ims for x in range(0,i.width,330)]
n=6; rows=-(-len(ims)//n); o=Image.new('RGB',(330*min(n,len(ims)),H*rows),'grey')
for k,i in enumerate(ims): o.paste(i,(330*(k%n),H*(k//n)))
o.save(S+d+'all.png'); print(o.size)
