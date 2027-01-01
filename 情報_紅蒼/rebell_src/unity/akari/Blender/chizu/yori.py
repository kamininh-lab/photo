import numpy as np, requests, io, pyproj, math
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
from scipy import ndimage as nd
import sys; NM,CX,CY,HALF,N=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),2048,2048; Z=17; tr=pyproj.Transformer.from_crs(32652,4326,always_xy=True)
g=(np.arange(N)+.5)/N*2*HALF-HALF; X,Y=np.meshgrid(CX+g,CY-g); lo,la=tr.transform(X+509500,Y+3160036-65536); n=2**Z; u=(lo+180)/360*n*256; v=(1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2*n*256
x0,x1,y0,y1=int(u.min()//256),int(u.max()//256),int(v.min()//256),int(v.max()//256); M=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256,3),np.uint8); s=requests.Session()
def f(t):
    x,y=t; r=s.get(f'https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/{Z}/{x}/{y}.jpg',timeout=30)
    if r.ok: M[(y-y0)*256:(y-y0+1)*256,(x-x0)*256:(x-x0+1)*256]=np.array(Image.open(io.BytesIO(r.content)).convert('RGB'))
    return r.status_code
import collections; 
with ThreadPoolExecutor(6) as ex: print(collections.Counter(ex.map(f,[(x,y) for x in range(x0,x1+1) for y in range(y0,y1+1)])))
B=nd.gaussian_filter(M.astype(np.float32),(.8,.8,0)); im=np.stack([nd.map_coordinates(B[...,c],(v-y0*256-.5,u-x0*256-.5),order=1) for c in range(3)],-1).clip(0,255).astype(np.uint8); 
# 全体の絵（16 m）と色あいをそろえる
L=Image.open('pack/riku.jpg'); px=lambda q:q/16; box=(px(CX-HALF),4096-px(CY+HALF),px(CX+HALF),4096-px(CY-HALF)); lo_=np.array(L.crop(tuple(int(round(b)) for b in box)).resize((N,N),Image.BICUBIC)).astype(np.float32); a=np.load('maps/a.npz')['sdf']; sd=np.array(Image.fromarray(a).crop(tuple(int(round(b)) for b in box)).resize((N,N))); q=sd>20
f0=im.astype(np.float32); w=nd.gaussian_filter(q.astype(np.float32),60)+1e-3; G=lambda x:np.stack([nd.gaussian_filter(x[...,c]*q,60)/w for c in range(3)],-1); A_,B_=G(f0),G(lo_); g0=f0.mean(-1)[q].mean(); o=(f0-A_)*.92+B_*.72+.28*B_[q].mean(0); o=np.where(w[...,None]>.02,o,f0); o=o.clip(0,255).astype(np.uint8)
Image.fromarray(o).save('pack/yori_'+NM+'.jpg',quality=80,subsampling=2,optimize=True); import os; print(NM,os.path.getsize('pack/yori_'+NM+'.jpg')>>10,'KB'); Image.fromarray(o).resize((700,700),Image.LANCZOS).save('maps/y_'+NM+'.png')
