# 晴れた日の重ね合わせ + 国土地理院の標高 → UTM 10 m の下地（raw）
import numpy as np, warnings; warnings.filterwarnings('ignore')
from scipy import ndimage as nd
from pyproj import Transformer
from PIL import Image
W,S,E,N=509000,3096000,579000,3160000; H,Wd=6400,7000
hh=np.load('geo/h10.npy'); ll=np.load('geo/l10.npy')
import multiprocessing as mp
def q(D,f):
    D=np.where(np.isfinite(D),D,np.inf); D=np.sort(D,0); n=np.isfinite(D[:,0]).sum(0); i=np.clip((n*f).astype(int),0,np.maximum(n-1,0)); r=np.take_along_axis(D,i[None,None].repeat(D.shape[1],1),0)[0]; return np.where(np.isfinite(r),r,np.nan).astype(np.float32)
def job(a):
    t,low,y=a; A=[np.load(f'geo/s2_{t}_{i}.npy',mmap_mode='r') for i in range(7)]; p0=max(0,y-8); s=slice(p0,min(H,y+408)); Q=np.stack([np.array(a[:,s]) for a in A]).astype(np.float32)
    bad=np.isin(Q[:,4],(0,1,3,8,9,10)); bad=np.stack([nd.binary_dilation(b,iterations=6) for b in bad])|(Q[:,0]==0); D=np.where(bad[:,None],np.nan,Q[:,:4])
    L=q(D,.5); w=q(D[low],.3); w=np.where(np.isfinite(w),w,L); r=np.where((ll[s]<.3)[None],w,L); return y,r[:,y-p0:y-p0+400]
def comp(t,low):
    out=np.zeros((4,H,Wd),np.float32)
    with mp.Pool(4) as P:
        for y,r in P.imap_unordered(job,[(t,low,y) for y in range(0,H,400)]): out[:,y:y+400]=r
    return out
a=comp('RES',[0,1,3,4]); b=comp('RER',[0,1,2,3,6])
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
