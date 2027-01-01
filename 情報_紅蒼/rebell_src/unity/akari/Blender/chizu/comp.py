# 晴れた日の重ね合わせ + 国土地理院の標高 → UTM 10 m の下地（raw）
import numpy as np, warnings; warnings.filterwarnings('ignore')
from scipy import ndimage as nd
from pyproj import Transformer
from PIL import Image
W,S,E,N=509000,3096000,579000,3160000; H,Wd=6400,7000
# ---- 標高 ----
z=np.load('geo/dem14.npz'); M=z['M'].astype(np.int64); v=M[...,0]*65536+M[...,1]*256+M[...,2]; h=np.where(v==2**23,np.nan,np.where(v<2**23,v,v-2**24)*.01); x0,y0=int(z['x0']),int(z['y0'])
T=Transformer.from_crs(32652,3857,always_xy=True)
X,Y=np.meshgrid(W+5+10*np.arange(Wd),N-5-10*np.arange(H)); mx,my=T.transform(X,Y); R=20037508.342789244; k=256*2**14/(2*R)
px=(mx+R)*k-x0*256-.5; py=(R-my)*k-y0*256-.5
land=np.isfinite(h); h0=np.where(land,h,0).astype(np.float32)
hh=nd.map_coordinates(h0,[py,px],order=1,cval=0).astype(np.float32); ll=nd.map_coordinates(land.astype(np.float32),[py,px],order=1,cval=0).astype(np.float32)
np.save('geo/h10.npy',hh); np.save('geo/l10.npy',ll); print('h max',hh.max(),'land km2',(ll>.5).sum()/1e4)
# ---- 衛星 ----
def comp(t,low):
    A=[np.load(f'geo/s2_{t}_{i}.npy',mmap_mode='r') for i in range(7)]
    out=np.zeros((4,H,Wd),np.float32); cnt=np.zeros((H,Wd),np.uint8)
    for y in range(0,H,400):
        s=slice(y,y+400); Q=np.stack([np.array(a[:,s]) for a in A]).astype(np.float32); scl=Q[:,4]; bad=np.isin(scl,(0,1,3,8,9,10))
        bad=np.stack([nd.binary_dilation(b,iterations=6) for b in bad])|(Q[:,0]==0)
        D=np.where(bad[:,None],np.nan,Q[:,:4]); L=np.nanmedian(D,0)
        Dw=D[low]; w=np.nanmin(np.where(np.isfinite(Dw),Dw,np.nan),0) if len(low)<3 else np.nanpercentile(Dw,40,axis=0)
        sea=(ll[s]<.3); r=np.where(sea[None],np.where(np.isfinite(w),w,L),L); out[:,s]=r; cnt[s]=(~bad).sum(0)
    return out,cnt
a,ca=comp('RES',[0,1,3,4]); b,cb=comp('RER',[0,1,2,3,6])
print('cover',np.isfinite(a[0]).mean(),np.isfinite(b[0]).mean())
# 2 枚のつなぎ目（N 3100020〜3109800 の重なり）をなじませる
yy=N-5-10*np.arange(H); wa=np.clip((yy-3101000)/7500,0,1)[:,None].astype(np.float32); fa=np.isfinite(a[0]); fb=np.isfinite(b[0])
ov=fa&fb&(yy[:,None]>3101000)&(yy[:,None]<3109000); sea=ll<.3
for c in range(4):
    for m in (sea,~sea):
        q=ov&m; r=np.median(a[c][q])/max(1,np.median(b[c][q])); b[c][m]*=r; print(c,'ratio',r)
o=np.where(fa&fb,a*wa+b*(1-wa),np.where(fa,a,b)); np.save('geo/s2comp.npy',o)
g=np.clip(o[[2,1,0]]/1800,0,1)**(1/2.0); Image.fromarray((np.nan_to_num(g).transpose(1,2,0)*255).astype(np.uint8)).resize((1750,1600),Image.LANCZOS).save('geo/see_s2.jpg',quality=88)
Image.fromarray((np.clip(hh/694,0,1)**.5*255).astype(np.uint8)).resize((1750,1600)).save('geo/see_h.jpg')
