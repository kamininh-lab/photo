import numpy as np, zlib, io, os
from scipy import ndimage as nd
from PIL import Image
a=np.load('maps/a.npz'); print({k:(a[k].shape,a[k].dtype,float(a[k].min()),float(a[k].max())) for k in a}); h,sdf,rv=a['h'],a['sdf'],a['river']; c=np.load('maps/col.npz')
S2=np.load('maps/s2.npy')/10000.
# 2048 の陰り
H=h.reshape(2048,2,2048,2).mean((1,3)).astype(np.float32); st=32.
def hor(az,dmax,n):
    A=np.radians(az); dx,dy=np.sin(A),-np.cos(A); o=np.zeros_like(H)
    for d in np.geomspace(40,dmax,n):
        x,y=dx*d/st,dy*d/st; s=nd.shift(H,(-y,-x),order=1,mode='constant',prefilter=False); o=np.maximum(o,(s-H-d*d/1.4e7)/d)
    return o
from concurrent.futures import ThreadPoolExecutor as T
with T(4) as ex:
    hz=list(ex.map(lambda q:hor(q,16000,46),(282,288,294))); sv=list(ex.map(lambda q:hor(q,1800,11),range(0,360,30)))
hz=np.mean(hz,0); sky=1-np.mean([np.sin(np.arctan(x))for x in sv],0); print('hz',np.percentile(hz[H>0],[50,90,99]),'sky',np.percentile(sky[H>0],[1,10,50]))
np.savez('maps/kage.npz',hz=hz,sky=sky)
fo=c['fo'].reshape(2048,2,2048,2).mean((1,3))
aux=np.stack([fo,np.clip((sky-.5)/.5,0,1)*255,np.clip(hz/.6,0,1)**.5*255],-1).astype(np.uint8)
def jpg(x,n,q,ss=0): Image.fromarray(x).save('pack/'+n,quality=q,subsampling=ss,optimize=True); print(n,os.path.getsize('pack/'+n)>>10,'KB')
land=c['land'].copy()
far=sdf<-60; land[far]=(80,110,80); jpg(land,'riku.jpg',80,2)
# 海の底の色（2048）と浅さ
b,g,r,n=S2; gl=np.clip(n,0,.1); m=lambda x:nd.gaussian_filter(nd.median_filter(np.clip(x-gl*.95,0,1),3),.7); G,R=m(g),m(r); sh=c['sh']/255.; sh[sdf>0]=0
sand=np.clip((R-.006)/.06,0,1)[...,None]; gg=np.clip(G/.10,0,1)[...,None]
W=(np.array([.012,.30,.36])*(1-sand)+np.array([.36,.70,.60])*sand)*(.45+.55*gg)
i=nd.distance_transform_edt(sdf>-2,return_distances=False,return_indices=True); W=W[i[0],i[1]]; sh=sh[i[0],i[1]]
d2=lambda x:x.reshape(2048,2,2048,2,-1).mean((1,3)).squeeze()
jpg((d2(W)**(1/2.2)*255).astype(np.uint8),'soko.jpg',86,0); aux2=np.stack([aux[...,0],aux[...,1],aux[...,2]],-1); jpg(aux2,'kage.jpg',86,0)
Image.fromarray((d2(sh)*255).astype(np.uint8)).save('pack/asa.jpg',quality=88); print('asa',os.path.getsize('pack/asa.jpg')>>10)
sd=sdf.copy(); riv=rv>0.5; rs=nd.distance_transform_edt(riv)*16; sd=np.where(riv,np.minimum(sd,-np.maximum(rs,6)),sd)
s8=np.clip(np.round(128+sd/4),0,255).astype(np.uint8)
def pk(x,n):
    q=x.astype(np.int32); p=np.zeros_like(q); p[1:,1:]=q[:-1,1:]+q[1:,:-1]-q[:-1,:-1]; p[0,1:]=q[0,:-1]; p[1:,0]=q[:-1,0]; e=q-p; z=((e<<1)^(e>>31)); b=(z&255).astype(np.uint8).tobytes()+((z>>8)&255).astype(np.uint8).tobytes() if x.dtype!=np.uint8 else z.astype(np.uint8).tobytes()
    k=zlib.compressobj(9,zlib.DEFLATED,-15); o=k.compress(b)+k.flush(); open('pack/'+n,'wb').write(o); print(n,len(o)>>10,'KB')
land0=h*(sdf>0); pk(np.round(land0*2).astype(np.int16),'taka.bin'); pk(s8,'kishi.bin')
