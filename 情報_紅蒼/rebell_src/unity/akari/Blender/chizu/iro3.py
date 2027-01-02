# 地の色を、衛星がはかった光の返りのまま（暗い森は暗いまま）にする → pack/riku.jpg
import numpy as np, os
from scipy import ndimage as nd
from PIL import Image
S=np.load('maps/s2.npy')/10000.; a=np.load('maps/a.npz'); sdf=a['sdf']; b,g,r,n=S; land=sdf>0
L=np.stack([r,g,b],-1).astype(np.float32); bl=nd.gaussian_filter(L,(1.2,1.2,0)); L=np.clip(L+(L-bl)*.6,.004,.5)
v=np.clip(((n-r)/(n+r+1e-4)-.45)/.30,0,1)[...,None]
o=L*(1-v)*np.array([1.30,1.24,1.18])+v*np.stack([L[...,0]*1.45+.006,L[...,1]*1.30,L[...,2]*.72+.001],-1)*1.18
m=land&(sdf>6); i=nd.distance_transform_edt(~m,return_distances=False,return_indices=True); far=nd.distance_transform_edt(~m)>5; o=o[i[0],i[1]]; o[far]=(.03,.05,.03)
q=(np.clip(o,0,1)**(1/2.2)*255+.5).astype(np.uint8); Image.fromarray(q).save('pack/riku.jpg',quality=82,subsampling=2,optimize=True); print(os.path.getsize('pack/riku.jpg')>>10,'KB',q[land].mean(0))
