"""python3 strip.py <folder in m> [height] [name part ...] : its pictures next to each other -> m/<folder>all.png, or only those whose file name has one of the parts. Seven in a row"""
import sys,glob; from PIL import Image
from lib import S; S+='/m/'; d=sys.argv[1]; H=int(sys.argv[2]) if len(sys.argv)>2 else 700; W=330 if '-320-' in glob.glob(S+d+'/*.png')[0] else 400
ims=[Image.open(p).convert('RGB') for p in sorted(glob.glob(S+d+'/*.png'),key=lambda p:(p.rsplit('-',1)[0],int(p.rsplit('-',1)[1][:-4]))) if len(sys.argv)<4 or any(q in p.split('/')[-1] for q in sys.argv[3:])]
ims=[i.crop((x,0,min(x+W,i.width),min(H,i.height))) for i in ims for x in range(0,i.width,W)]
n=7; rows=-(-len(ims)//n); o=Image.new('RGB',(W*min(n,len(ims)),H*rows),'grey')
for k,i in enumerate(ims): o.paste(i,(W*(k%n),H*(k//n)))
o.save(S+d+'all.png'); print(o.size)
