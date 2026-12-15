import numpy as np,sys
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
g=np.load(sys.argv[1]);x,y,a,b,t,f=g['x'],g['y'],g['a'],g['b'],g['t'],g['f']
n=len(x)
tw=(f&1)==0
M=coo_matrix((np.ones(len(a)+tw.sum()),(np.concatenate([a,b[tw]]),np.concatenate([b,a[tw]]))),shape=(n,n))
nc,lab=connected_components(M,directed=True,connection='strong')
big=np.bincount(lab).argmax();keep=lab==big
print('components',nc,'kept',keep.sum(),'of',n)
deg=np.bincount(np.concatenate([a,b]),minlength=n)
PEN=float(sys.argv[3])
t=t+np.round(PEN*10/2*((deg[a]>=3).astype(int)+(deg[b]>=3).astype(int))).astype(t.dtype)
ek=keep[a]&keep[b]
idx=np.cumsum(keep)-1
np.savez(sys.argv[2],x=x[keep],y=y[keep],a=idx[a[ek]],b=idx[b[ek]],t=t[ek],f=f[ek])
