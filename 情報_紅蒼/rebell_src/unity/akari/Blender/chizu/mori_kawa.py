# 川ぞいの森：森の場所の絵（kage の赤）は 1 点 32 m で、川の所が 0 になり、岸の 30〜40 m に木が立たなかった。川から 2 点（32 m）までは、いちばん近い、川から離れた所の値で埋める
# （水の上には立たない：木は、水ぎわからの遠さ sd・札の a を別に見ている）。 python3 geo/mori_kawa.py → pack/kage.jpg。続けて python3 geo/avif.py kage
import numpy as np, os, shutil
from PIL import Image
from scipy import ndimage as nd
a=np.load('maps/a.npz'); rv,sdf=a['river'],a['sdf']; fo=np.load('maps/col.npz')['fo'].astype(np.float32); kawa=rv>.5
d=nd.distance_transform_edt(~kawa); chi=(d<=2.3)&(sdf>-40); ix=nd.distance_transform_edt(chi,return_distances=False,return_indices=True); ume=fo[ix[0],ix[1]]; n=np.where(chi,np.maximum(fo,ume),fo); n=np.where(chi,nd.gaussian_filter(n,.7),n)
d2=lambda x:x.reshape(2048,2,2048,2).mean((1,3)); m,o=d2(n),d2(fo)
if __name__=='__main__':
    if not os.path.exists('maps/kage_moto.jpg'): shutil.copy2('pack/kage.jpg','maps/kage_moto.jpg')      # pack1.py の作った元。2 度走らせても、ふえない
    k=np.array(Image.open('maps/kage_moto.jpg').convert('RGB')).astype(np.float32); print('赤のずれ（前の絵と、計算し直した元）',np.abs(k[...,0]-o).mean().round(2),'変わる点',int((m-o>40).sum()),'/',int((o>128).sum()))
    k[...,0]=np.where(m-o>1,np.maximum(k[...,0],m),k[...,0]); Image.fromarray(np.clip(k+.5,0,255).astype(np.uint8)).save('pack/kage.jpg',quality=92,subsampling=0,optimize=True)
