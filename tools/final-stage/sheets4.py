import sys,glob
from PIL import Image
from lib import S
n=sys.argv[1]; fs=sorted(glob.glob(f'{S}/m/{n}/*.png'))
for k in range(0,len(fs),4):
    ims=[Image.open(f).convert('RGB') for f in fs[k:k+4]]
    ims=[i.crop((0,0,i.width,min(i.height,900))) for i in ims]
    ims=[i.resize((int(i.width*.62),int(i.height*.62)),Image.LANCZOS) for i in ims]
    o=Image.new('RGB',(max(i.width for i in ims),sum(i.height for i in ims)),'gray'); y=0
    for i in ims: o.paste(i,(0,y)); y+=i.height
    o.save(f'{S}/m/{n}{k//4}.png'); print(f'{n}{k//4}.png',o.size)
