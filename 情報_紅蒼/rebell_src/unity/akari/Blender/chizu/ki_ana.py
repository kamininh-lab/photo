# 木の絵の、樹冠の中にあいた小さな穴（上から見ると、黒い点に見える）を、奥の葉でうめる。幹の見える下の方と、ふちの切れこみは、そのまま
# 元の絵（ki_matome.py が書いた ki_*.jpg）から作る。くり返しかけない： ki_ana.py 元のフォルダー
import numpy as np, sys
from PIL import Image
from scipy import ndimage as nd
M=sys.argv[1]; S=256; L=lambda k:np.array(Image.open(f'{M}/ki_{k}.jpg').convert('RGB')).astype(np.float32); I,R,F=L('i'),L('r'),L('f'); rng=np.random.default_rng(3); n0=n1=0
yy,xx=np.mgrid[-9:10,-9:10]; maru=xx*xx+yy*yy<=81
for v in range(8):
    if v in (5,7): continue      # アダンとヒカゲヘゴ（葉のすき間が、その木らしさ）
    for e in range(4):
        s=(slice(e*S,(e+1)*S),slice(v*S,(v+1)*S)); i,r,f=I[s],R[s],F[s]; a=i[...,2]>117; ha=a&(i[...,1]>=22); ha=nd.binary_opening(ha,iterations=1)
        c=nd.binary_closing(np.pad(ha,20),structure=maru)[20:-20,20:-20]; c=nd.binary_fill_holes(c); c&=nd.distance_transform_edt(c)>2.0; h=c&~(a&(i[...,1]>=22)); n0+=c.sum(); n1+=h.sum()
        if not h.any(): continue
        # いちばん近い葉の色を、少しずらして借りる（奥の葉：暗く、光は弱い）
        ok=ha&~nd.binary_dilation(h,iterations=1); d,(iy,ix)=nd.distance_transform_edt(~ok,return_indices=True); w=np.clip(d/5,0,1)[h][:,None]; jy=np.clip(iy+(nd.gaussian_filter(rng.standard_normal((S,S)),2)*26).astype(int),0,S-1); jx=np.clip(ix+(nd.gaussian_filter(rng.standard_normal((S,S)),2)*26).astype(int),0,S-1); g=ok[jy,jx]; jy=np.where(g,jy,iy); jx=np.where(g,jx,ix)
        i[h]=np.dstack([i[jy,jx,0]*.92,i[jy,jx,1],np.full((S,S),255.)])[h]; r[h]=r[jy,jx][h]*(.90-.26*w); f[h]=f[jy,jx][h]*(.90-.22*w)      # r f は平方根で入っている（0.64 で 光は 0.41）
        m=nd.gaussian_filter(h*1.,.8)[...,None]; m=np.clip(m*1.6,0,1)
        for q in (r,f): q[:]=q*(1-m)+nd.gaussian_filter(q,(.8,.8,0))*m
print('樹冠の中の穴 %.1f %%'%(100*n1/n0))
for k,x,q in (('i',I,90),('r',R,88),('f',F,88)): Image.fromarray((np.clip(x,0,255)+.5).astype(np.uint8)).save(f'pack/ki_{k}.jpg',quality=q,subsampling=0,optimize=True)
