# 木の絵（bl/ki.py が描いた 8 本 × 見おろす角 4 つ × 光 6 つ）を、3 枚の絵にまとめる。 ki_i.jpg = 明るさの番地・色の番地・形、 ki_r.jpg = 右・左・上の光、 ki_f.jpg = 手前・奥・空ぜんたいの光（どれも平方根で入れる）
import numpy as np, sys, os, bpy
from PIL import Image
from scipy.ndimage import gaussian_filter
MO=sys.argv[1] if len(sys.argv)>1 else '/tmp/ki'; S=256; AL=.30; K=1.02; A=np.zeros((4*S,8*S),np.float32); I=np.zeros((4*S,8*S,3),np.float32); R=I.copy(); F=I.copy()
def yomu(v,e,n):
    im=bpy.data.images.load(f'{MO}/{v}_{e}_{n}.png'); im.colorspace_settings.name='Non-Color'; im.alpha_mode='STRAIGHT'; b=np.empty(S*S*4,np.float32); im.pixels.foreach_get(b); bpy.data.images.remove(im); a=b.reshape(S,S,4)[::-1]; return a[...,:3],a[...,3]
def bo(x,s): return gaussian_filter(x,(s,s,0) if x.ndim==3 else s)
def umeru(c,a):      # すける所へ、近くの色をひろげる（ちぢめた時に、ふちが黒くならないように）
    a=np.clip(a,0,1); o=c*a[...,None]; w=a.copy(); out=c.copy(); done=(a>.5).astype(np.float32); acc=o.copy(); aw=w.copy()
    r=o.copy(); rw=w.copy()
    for s in (1,2,4,8,16,32,64): g=bo(o,s); gw=bo(w,s); m=rw<.02; r=np.where(m[...,None],g,r); rw=np.where(m,gw,rw)
    return r/np.maximum(rw,1e-6)[...,None]
for v in range(8):
    for e in range(4):
        c,a=yomu(v,e,'c'); sl=(slice((3-e)*S,(4-e)*S),slice(v*S,(v+1)*S)); L={n:yomu(v,e,n)[0].mean(-1)/AL for n in 'rlufba'}
        a[:3]=a[-3:]=0; a[:,:3]=a[:,-3:]=0; A[sl]=a; q=umeru(c,a); I[sl]=np.stack([q[...,0],np.where(q[...,2]>.5,0,.12+.88*q[...,1]),a],-1)
        R[sl]=umeru(np.stack([L['r'],L['l'],L['u']],-1),a); F[sl]=umeru(np.stack([L['f'],L['b'],L['a']],-1),a)
        if e in(0,2): print(v,e,'広さ %.2f'%(a>.5).mean(),{n:round(float((x*a).sum()/a.sum()),3) for n,x in L.items()})
def kaku(n,x,q): Image.fromarray((np.clip(x,0,1)*255+.5).astype(np.uint8)).save('pack/'+n,quality=q,subsampling=0,optimize=True); print(n,os.path.getsize('pack/'+n)//1024,'KB')
kaku('ki_i.jpg',I,86); kaku('ki_r.jpg',np.sqrt(np.clip(R*.8,0,1)),84); kaku('ki_f.jpg',np.sqrt(np.clip(F*.8,0,1)),84)
# 目で見る絵：日を右上・奥から当てた時
sun=np.array([1.0,.86,.62])*2.6; sky=np.array([.30,.42,.62])*.9; lf=np.array([.055,.085,.022]); tr=np.array([.16,.13,.10])
t=I[...,0:1]; h=I[...,1:2]; col=np.where(h<.06,tr,lf*(.45+1.3*t)*(1+(h-.5)*np.array([.5,.22,-.1]))); k=(R[...,0:1]*.45+F[...,0:1]*.35+R[...,2:3]*.20); x=col*(sun*k+sky*F[...,2:3])*2.2; x=x/(x+.7)*1.35; bg=np.array([.40,.50,.60]); x=np.where(A[...,None]>.5,x,bg); Image.fromarray((np.clip(x,0,1)**(1/2.2)*255).astype(np.uint8)).save('/tmp/w/ki.jpg',quality=92)
