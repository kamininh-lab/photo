# 地の色（陸）と、海の底の色・浅さ・海岸線を、1 枚ずつの絵にする → maps/col.npy (RGBA8), 見本
import numpy as np
from scipy import ndimage as nd
from PIL import Image
S=np.load('maps/s2.npy')/10000.; a=np.load('maps/a.npz'); h,sdf=a['h'],a['sdf']; b,g,r,n=S; land=sdf>0
# ---- 陸 ----
L=np.stack([r,g,b],-1); bl=nd.gaussian_filter(L,(1.2,1.2,0)); L=np.clip(L+(L-bl)*.9,0.002,.6)
lum=L.mean(-1,keepdims=True); ndvi=(n-r)/(n+r+1e-4); fo=np.clip((ndvi-.55)/.25,0,1)[...,None]
Y=lum/.17; D=np.clip(Y,0,1.25)**.80*.62                       # 明るさを、絵の中で使う所へ
ch=L/np.maximum(lum,1e-3); ch=1+(ch-1)*np.array([1.05,1.0,.95])
C=D*ch; C=C*(1-fo)+fo*(C*np.array([.92,1.06,.62])+np.array([.004,.012,0]))
C=np.clip(C,0,1)
# ---- 海 ----
gl=np.clip(n,0,.1); G=np.clip(g-gl*.95,0,1); B=np.clip(b-gl*.95,0,1); R=np.clip(r-gl*.95,0,1)
m=lambda x:nd.median_filter(x,3); G,B,R=m(G),m(B),m(R)
sh=np.clip((G-.016)/.070,0,1)**.75; far=np.clip((sdf+2600)/1400,0,1); sh=sh*far
ok=nd.gaussian_filter(sh,1.5); sh=np.where(ok<.06,0,sh)*np.clip((ok-.05)/.10,0,1)
# 浅い所の底の色：緑の強い青緑 → 砂の明るい色
k=np.clip(R/.05,0,1)[...,None]; t=sh[...,None]
reef=np.array([.02,.30,.38])*(1-k)+np.array([.50,.66,.52])*k; reef=reef*(1-.35*(1-np.clip(G/.09,0,1))[...,None])
W=reef
# 海岸線のすぐ外は、必ず浅い（港の中と岩場は衛星のまま弱く）
edge=np.clip(1+sdf/45,0,1); sh=np.maximum(sh,edge*.55)
C=np.where(land[...,None],C,W); A=np.where(land,1,sh)
# 陸の色が海へ、海の色が陸へにじまないよう、境の外へ 3 画素のばす
def spread(C,mask):
    i=nd.distance_transform_edt(~mask,return_distances=False,return_indices=True); return C[i[0],i[1]]
gm=lambda x:(np.clip(x,0,1)**(1/2.2)*255+.5).astype(np.uint8)
np.savez_compressed('maps/col.npz',land=gm(spread(C,land&(sdf>6))),sea=gm(W),sh=(np.where(land,1,sh)*255).astype(np.uint8),fo=(fo[...,0]*land*255).astype(np.uint8))
V=np.where(land[...,None],C,np.array([.006,.035,.10])*(1-t)+W*t)
def see(x0,y0,w): return np.array(Image.fromarray(gm(V[y0:y0+w,x0:x0+w])).resize((1000,1000),Image.LANCZOS))
Image.fromarray(np.hstack([see(3350,150,700),see(1100,2500,1100)])).save('maps/v.jpg',quality=90)
Image.fromarray(gm(V[::3,::3])).save('maps/vz.jpg',quality=88)
