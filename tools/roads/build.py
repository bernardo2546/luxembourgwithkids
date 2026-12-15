import pyarrow.parquet as pq, shapely, numpy as np, math, gzip, struct, sys
from shapely import wkb
from shapely.ops import substring
DROP=set(sys.argv[1].split(',')) if len(sys.argv)>1 and sys.argv[1] else set()
SPD={'motorway':90,'trunk':85,'primary':65,'secondary':55,'tertiary':40,'unclassified':25,'residential':25,'living_street':10}
LINK={'motorway':45,'trunk':40,'primary':30,'secondary':25,'tertiary':20}
rows={}
for f in ['inner','outer','mid']:
  for r in pq.read_table(f'/tmp/ov/{f}.parquet').to_pylist():
    if r['class'] in DROP: continue
    rows[r['id']]=r
print('segments',len(rows))
cid={};X=[];Y=[]
def node_for_conn(c,x,y):
  if c not in cid: cid[c]=len(X);X.append(x);Y.append(y)
  return cid[c]
def new_node(x,y): X.append(x);Y.append(y);return len(X)-1
EA=[];EB=[];ET=[];EF=[]
def m(x1,y1,x2,y2):
  return math.hypot((x2-x1)*111320*math.cos(math.radians((y1+y2)/2)),(y2-y1)*110570)
nden=0
for r in rows.values():
  g=wkb.loads(r['geometry']) if isinstance(r['geometry'],(bytes,bytearray)) else r['geometry']
  ar=r['access_restrictions'] or []
  fwd=bwd=True;skip=False
  for a in ar:
    if a['access_type']!='denied':continue
    w=a['when'] or {}
    if w.get('during') or w.get('using') or w.get('recognized') or w.get('vehicle'):continue
    if a.get('between'):continue
    mode=w.get('mode')
    if mode and not any(x in mode for x in ['motor_vehicle','car','vehicle']):continue
    h=w.get('heading')
    if h=='backward':bwd=False
    elif h=='forward':fwd=False
    else: skip=True
  if skip or (not fwd and not bwd): nden+=1;continue
  sp=None
  for s in r['speed_limits'] or []:
    ms=s.get('max_speed')
    if not ms: continue
    w=s.get('when') or {}
    if w.get('during') or w.get('vehicle'):continue
    v=ms['value']*(1.609 if ms.get('unit')=='mph' else 1)
    sp=max(sp or 0,v)
  cls=r['class']
  base=LINK.get(cls,SPD[cls]) if r.get('subclass')=='link' else SPD[cls]
  v=sp*0.8 if sp else base
  if r.get('subclass')=='link': v=min(v,base)
  v=max(v,5)/3.6
  conns=sorted(r['connectors'] or [],key=lambda c:c['at'])
  if len(conns)<2: continue
  flag=(0 if fwd and bwd else 1)  # 1 = one-way a->b
  if not fwd: flag=1  # will swap
  for c0,c1 in zip(conns,conns[1:]):
    if c1['at']-c0['at']<=0: continue
    part=substring(g,c0['at'],c1['at'],normalized=True)
    part=shapely.simplify(part,0.0004)  # ~30-40 m
    cs=list(part.coords)
    if len(cs)<2: continue
    ids=[node_for_conn(c0['connector_id'],*cs[0][:2])]
    for p in cs[1:-1]: ids.append(new_node(*p[:2]))
    ids.append(node_for_conn(c1['connector_id'],*cs[-1][:2]))
    if not fwd: ids=ids[::-1]
    for a,b in zip(ids,ids[1:]):
      d=m(X[a],Y[a],X[b],Y[b])
      t=d/v
      while t>6000: t=6000
      EA.append(a);EB.append(b);ET.append(max(1,round(t*10)));EF.append(flag|(2 if cls=='motorway' and r.get('subclass')!='link' else 0))
print('denied',nden,'nodes',len(X),'edges',len(EA))
X=np.array(X);Y=np.array(Y)
qx=np.round(X*1e5).astype(np.int32);qy=np.round(Y*1e5).astype(np.int32)
np.savez('/tmp/iso/graph.npz',x=X,y=Y,a=np.array(EA),b=np.array(EB),t=np.array(ET),f=np.array(EF))
# binary: magic, n, e ; then int32 x[n], int32 y[n], uint32 a[e], uint32 b[e], uint16 t[e], uint8 f[e]
n=len(X);e=len(EA)
# delta-encode for compression
buf=struct.pack('<4sII',b'LWK1',n,e)+np.diff(qx,prepend=0).astype(np.int32).tobytes()+np.diff(qy,prepend=0).astype(np.int32).tobytes()
A=np.array(EA,dtype=np.int64);B=np.array(EB,dtype=np.int64)
buf+=np.diff(A,prepend=0).astype(np.int32).tobytes()+(B-A).astype(np.int32).tobytes()+np.array(ET,dtype=np.uint16).tobytes()+np.array(EF,dtype=np.uint8).tobytes()
open('/tmp/iso/roads.bin','wb').write(buf)
gz=gzip.compress(buf,9);open('/tmp/iso/roads.bin.gz','wb').write(gz)
print('raw',len(buf),'gz',len(gz))
