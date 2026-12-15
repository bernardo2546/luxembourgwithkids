import numpy as np,gzip,struct,sys
g=np.load(sys.argv[1]);x,y,a,b,t,f=g['x'],g['y'],g['a'],g['b'],g['t'],g['f']
Q=float(sys.argv[2])
qx=np.round(x*Q).astype(np.int64);qy=np.round(y*Q).astype(np.int64)
# morton order
def part(v):
  v=v&0xFFFF;v=(v|(v<<8))&0x00FF00FF;v=(v|(v<<4))&0x0F0F0F0F;v=(v|(v<<2))&0x33333333;v=(v|(v<<1))&0x55555555;return v
cx=((x-4.7)/0.002).astype(np.int64);cy=((y-48.5)/0.002).astype(np.int64)
order=np.argsort(part(cx)|(part(cy)<<1),kind='stable')
inv=np.empty_like(order);inv[order]=np.arange(len(order))
qx=qx[order];qy=qy[order];a=inv[a];b=inv[b]
# make undirected two-way edges canonical a<b when f==0
sw=((f&1)==0)&(a>b);a2=np.where(sw,b,a);b2=np.where(sw,a,b);a,b=a2,b2
o=np.lexsort((b,a));a,b,t,f=a[o],b[o],t[o],f[o]
n=len(qx);e=len(a)
def zz(v):return ((v<<1)^(v>>63)).astype(np.uint64)
def varint(arr):
  out=bytearray()
  for v in arr.tolist():
    while v>=128: out.append((v&127)|128);v>>=7
    out.append(v)
  return bytes(out)
buf=struct.pack('<4sIIf',b'LWK2',n,e,Q)
buf+=varint(zz(np.diff(qx,prepend=0)))+varint(zz(np.diff(qy,prepend=0)))
buf+=varint(np.diff(a,prepend=0).astype(np.uint64))+varint(zz(b-a))+varint(t.astype(np.uint64))+bytes(f.astype(np.uint8))
gz=gzip.compress(buf,9);open(sys.argv[3],'wb').write(gz);print(n,e,'raw',len(buf),'gz',len(gz))
