# 海・川・池の形（国土地理院ベクトルタイル z16 の水域）を、札（512 m、1 m ごと）の上に描く
import sys,os,math,numpy as np; sys.path.insert(0,'geo')
from bv import layers,rings
from PIL import Image,ImageDraw
from functools import lru_cache
import pyproj
T1=pyproj.Transformer.from_crs(32652,4326,always_xy=True); T2=pyproj.Transformer.from_crs(4326,32652,always_xy=True)
@lru_cache(64)
def wa(tx,ty):
    p=f'geo/bv/16_{tx}_{ty}'
    if not os.path.exists(p): return None
    b=open(p,'rb').read(); L=layers(b) if b else {}; O=[]
    for t,a,g in L.get('WA',(4096,[]))[1]:
        R=[]
        for r in rings(g): q=np.array(r,float)/L['WA'][0]; lo=(tx+q[:,0])/65536*360-180; la=np.degrees(np.arctan(np.sinh(math.pi*(1-2*(ty+q[:,1])/65536)))); x,y=T2.transform(lo,la); R.append((sum(r[i-1][0]*r[i][1]-r[i][0]*r[i-1][1] for i in range(len(r)))>0,np.stack([x-509500,y-(3160036-65536)],1)))
        O.append((a.get('vt_code'),R))
    return O
def mizu(x0,y0,n,s=1.):      # 水 = 1。札が無い所は -1
    k=2; im=np.zeros((n,n),np.int8); X=np.array([x0,x0+n*s,x0,x0+n*s]); Y=np.array([y0,y0,y0+n*s,y0+n*s]); lo,la=T1.transform(X+509500,Y+3160036-65536); u=(lo+180)/360*65536; v=(1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2*65536; I=Image.new('L',(n*k,n*k),0); d=ImageDraw.Draw(I); nai=Image.new('L',(n*k,n*k),0); e=ImageDraw.Draw(nai); C=[]
    for tx in range(int(u.min()),int(u.max())+1):
        for ty in range(int(v.min()),int(v.max())+1):
            w=wa(tx,ty)
            if w is None:
                lo_=np.array([tx,tx+1,tx+1,tx])/65536*360-180; la_=np.degrees(np.arctan(np.sinh(math.pi*(1-2*np.array([ty,ty,ty+1,ty+1])/65536)))); x,y=T2.transform(lo_,la_); e.polygon([((a-509500-x0)/s*k,(n-(b-(3160036-65536)-y0)/s)*k) for a,b in zip(x,y)],fill=255); continue
            for c,R in w:
                C.append(c)
                for so,q in R: d.polygon([tuple(z) for z in np.stack([(q[:,0]-x0)/s*k,(n-(q[:,1]-y0)/s)*k],1)],fill=255 if so else 0)
    return np.asarray(I.resize((n,n),Image.BOX)).astype(np.float32)/255,np.asarray(nai.resize((n,n),Image.BOX))>100,C
if __name__=='__main__':
    import collections; A=[]
    for x0,y0 in ((20900,18500),(59400,49900),(39000,46000)): m,n,C=mizu(x0,y0,900); A.append((m*200+n*55).astype(np.uint8)); print(collections.Counter(C),m.mean(),n.mean())
    Image.fromarray(np.hstack(A)).resize((1500,500)).save('/tmp/w/mizu.png')
