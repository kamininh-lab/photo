# 海の絵：浅さ・波の当たりやすさ・岸にくだける波の所 → pack/asa.jpg（R 浅さ, G 外海への開け, B さんご礁のふち）、波の傾きと泡の模様 → pack/nami.png・nami2.png
import numpy as np, sys, os
from scipy import ndimage as nd
from PIL import Image
def asa():
    a=np.load('maps/a.npz'); sdf=a['sdf'].astype(np.float32); sh=np.array(Image.open('pack/asa.jpg').convert('L')).astype(np.float32)/255; 
    if os.path.exists('/home/user/amami/maps/asa0.png'): sh=np.array(Image.open('maps/asa0.png')).astype(np.float32)/255
    else: Image.fromarray((sh*255).astype(np.uint8)).save('maps/asa0.png')
    # 外海への開け：まわり 24 方向の、陸までの遠さ（8 km で頭打ち）。東と北西のうねりを重く
    L=(sdf.reshape(1024,4,1024,4).mean((1,3))>0); st=64.; o=np.zeros((1024,1024),np.float32); wt=0
    from concurrent.futures import ThreadPoolExecutor as T
    def one(az):
        t=np.radians(az); dx,dy=np.sin(t),-np.cos(t); alive=np.ones((1024,1024),bool); f=np.zeros((1024,1024),np.float32); p=0
        for d in np.geomspace(1.5,8000/st,26): s=nd.shift(L.astype(np.uint8),(-dy*d,-dx*d),order=0,mode='constant')>0; alive&=~s; f+=alive*(d-p); p=d
        return f/(8000/st)
    with T(4) as ex: F=list(ex.map(one,range(0,360,15)))
    for az,f in zip(range(0,360,15),F): w=.6+.4*max(np.cos(np.radians(az-100)),np.cos(np.radians(az-330)),0); o+=w*f*f; wt+=w
    o=o/wt; o=np.clip(o/.42,0,1); i=nd.distance_transform_edt(L,return_distances=False,return_indices=True); o=o[i[0],i[1]]; o=nd.zoom(nd.gaussian_filter(o,1.5),2,order=1)
    # さんご礁のふち：浅い所から、急に深くなる境
    g=nd.gaussian_filter(sh,1.0); gx,gy=np.gradient(g); e=np.hypot(gx,gy); sd=sdf.reshape(2048,2,2048,2).mean((1,3)); e=np.clip(e*9-.35,0,1)*(sd<-50)*np.clip(o*1.5-.25,0,1); e=nd.gaussian_filter(e,.8)
    Image.fromarray((np.clip(np.stack([sh,o,e],-1),0,1)*255).astype(np.uint8)).save('pack/asa.jpg',quality=86,subsampling=0,optimize=True); print('asa.jpg',os.path.getsize('pack/asa.jpg')>>10,'KB'); Image.fromarray((np.clip(np.stack([sh,o,e],-1),0,1)*255).astype(np.uint8)).resize((1000,1000)).save('/tmp/w/asa.jpg')
def sp(n,L,wind,U,hi,rng,spread=2.0):      # 風波の傾き（JONSWAP ふうの波の強さ）
    k=np.fft.fftfreq(n,L/n)*2*np.pi; X,Y=np.meshgrid(k,k); K=np.hypot(X,Y)+1e-9; c=(X*wind[0]+Y*wind[1])/K; kp=9.81/U**2*.72; P=np.exp(-1.25*(kp/K)**2)/K**4*(np.abs(c)**spread*.88+.12)*np.exp(-(K*hi)**2)*(K>2*np.pi/L*1.5); F=(rng.normal(size=(n,n))+1j*rng.normal(size=(n,n)))*np.sqrt(P); gx=np.fft.ifft2(1j*X*F).real; gy=np.fft.ifft2(1j*Y*F).real; h=np.fft.ifft2(F).real; s=np.sqrt((gx**2+gy**2).mean()); return gx/s,gy/s,h/h.std()
def awa(n,rng,cell):      # 泡：大小の玉のすきまに残る、網目のような白い筋
    o=np.zeros((n,n))
    for c,w in cell:
        m=int(n/c); P=rng.random((m,m,2)); y,x=np.mgrid[0:n,0:n]/c; iy,ix=y.astype(int),x.astype(int); d1=np.full((n,n),9.); d2=d1.copy()
        for a in(-1,0,1):
            for b in(-1,0,1): q=P[(iy+a)%m,(ix+b)%m]; d=np.hypot(iy+a+q[...,0]-y,ix+b+q[...,1]-x); d2=np.where(d<d1,d1,np.minimum(d2,d)); d1=np.minimum(d1,d)
        o+=w*np.exp(-((d2-d1)*6.5)**1.2)
    return o
def nami():
    rng=np.random.default_rng(12); a,b,h=sp(1024,400,(-.35,.94),6.2,.5,rng); 
    def grf(n,b): k=np.fft.fftfreq(n); K=np.hypot(k[:,None],k[None])+1e-6; F=(rng.normal(size=(n,n))+1j*rng.normal(size=(n,n)))*K**-b*(K>1.5/n); q=np.fft.ifft2(F).real; return q/q.std()
    w=np.clip(awa(1024,rng,[(128,.55),(51.2,.45),(20.48,.35)])*(1+.45*grf(1024,1.2)),0,1.2)/1.2; o=np.stack([np.clip(a*.20+.5,0,1),np.clip(b*.20+.5,0,1),w],-1); Image.fromarray((o*255).astype(np.uint8)).resize((1024,1024)).save('pack/nami.jpg',quality=88,subsampling=0,optimize=True)
    c,d,h=sp(512,52,(-.1,1.),3.0,.07,rng,1.2); w=np.clip(awa(512,rng,[(64,.5),(25.6,.5),(10.24,.4)])*(1+.4*grf(512,1.1)),0,1.2)/1.2; o=np.stack([np.clip(c*.20+.5,0,1),np.clip(d*.20+.5,0,1),w],-1); Image.fromarray((o*255).astype(np.uint8)).save('pack/nami2.jpg',quality=88,subsampling=0,optimize=True); print('nami',os.path.getsize('pack/nami.jpg')>>10,os.path.getsize('pack/nami2.jpg')>>10,'KB')
    A=np.array(Image.open('pack/nami.jpg')); Image.fromarray(np.hstack([A[:,:,0],A[:,:,2],np.array(Image.open('pack/nami2.jpg').resize((1024,1024)))[:,:,2]])).save('/tmp/w/nami.jpg')
if __name__=='__main__': {'asa':asa,'nami':nami}[sys.argv[1]]()
