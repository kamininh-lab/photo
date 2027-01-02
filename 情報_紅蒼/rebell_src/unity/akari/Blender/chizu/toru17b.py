# 札（512 m）の足りない空中写真を足す
import sys; sys.argv=['toru17b']; sys.path.insert(0,'geo')
import numpy as np, os, toru17 as T, chika as C
S,_=C.masu(); g=np.linspace(-60,572,9); H=set()
for i,j in S:
    X,Y=np.meshgrid(i*512+g,j*512+g); a,b=T.tl(X.ravel(),Y.ravel(),17); H|=set(zip(a.tolist(),b.tolist()))
H={t for t in H if not os.path.exists('geo/p17/%d_%d.jpg'%t)}; print('足りない',len(H),flush=True)
T.toru('https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/17/%d/%d.jpg',"geo/p17/%d_%d.jpg",H)
