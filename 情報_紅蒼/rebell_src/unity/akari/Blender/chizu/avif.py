# 絵を、上下を返した AVIF にする（読む側で返さずにすむ）→ pack/*.avif
import numpy as np, io, os, sys, glob
from PIL import Image
from concurrent.futures import ProcessPoolExecutor as PP
Image.MAX_IMAGE_PIXELS=None
def sv(n,a,q,sp=4,ss='4:2:0'): b=io.BytesIO(); Image.fromarray(a[::-1]).save(b,'AVIF',quality=q,speed=sp,subsampling=ss); open('pack/'+n+'.avif','wb').write(b.getvalue()); return n,len(b.getvalue())>>10
def riku():      # 陸の色と海の底の色を、1 枚に（遠くでだけ使う）
    r=np.array(Image.open('pack/riku.jpg').convert('RGB')).astype(np.float32); s=np.array(Image.open('pack/soko.jpg').convert('RGB').resize((4096,4096),Image.BICUBIC)).astype(np.float32); d=np.load('maps/a.npz')['sdf']; e=np.clip(d/12+.5,0,1)[...,None]; return (r*e+s*(1-e)+.5).astype(np.uint8)
Q=dict(asa=62,kage=70,ki_i=66,ki_r=62,ki_f=62,kumo_a=54,kumo_b=54,kumo_c=60,kumo_d=60,mori=58,mura=60,nami=62,nami2=62,niji=66,usugumo=52,kome=52,riku=46,nuno=70)
def f(n):
    a=riku() if n=='riku' else np.load('/tmp/w/kome.npy') if n=='kome' else np.array(Image.open('pack/nuno.png')) if n=='nuno' else np.array(Image.open(f'pack/{n}.jpg')); return sv(n,a,Q[n],5,'4:4:4' if n in('ki_i','ki_r','ki_f','kumo_a','kumo_b','kage','asa','nami','nami2','kome','nuno','usugumo') else '4:2:0')
if __name__=='__main__':
    L=sys.argv[1:] or sorted(Q,key=lambda n:n!='riku')
    with PP(4) as ex: R=list(ex.map(f,L))
    for n,k in R: o=[p for p in (f'pack/{n}.jpg',f'pack/{n}.png') if os.path.exists(p)]; print(n,k,'KB  前',[os.path.getsize(p)>>10 for p in o])
