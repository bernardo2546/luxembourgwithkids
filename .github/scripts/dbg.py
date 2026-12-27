# temporary: contact sheet of the matched pairs
import sys,json,base64,io,runpy
sys.path.insert(0,'.github/scripts')
import dedupe_photos as D
from PIL import Image
pairs=[]
o=D.same
def s(p,q,f):
    r=o(p,q,f)
    if r and p!=q and (p,q) not in pairs: pairs.append((p,q))
    return r
D.same=s
sys.argv=['x','site','--check','--cache','/tmp/f.json']
try: D.main()
except SystemExit: pass
f=json.load(open('/tmp/f.json'))
im=Image.new('RGB',(12*102,96*((len(pairs)+11)//12)//1+4),'white')
for k,(p,q) in enumerate(pairs):
    x,y=k%12*102,k//12*50
    for j,u in enumerate((p,q)):
        if u in f: im.paste(Image.frombytes('RGB',(48,48),base64.b64decode(f[u][2])),(x+j*48,y))
    print('PAIR',k,[f[u][:2] if u in f else None for u in (p,q)],p[-40:],q[-40:])
b=io.BytesIO(); im.save(b,'JPEG',quality=80); t=base64.b64encode(b.getvalue()).decode()
for i in range(0,len(t),4000): print('B64',t[i:i+4000])
