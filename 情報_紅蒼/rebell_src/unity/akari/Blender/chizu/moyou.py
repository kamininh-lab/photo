# くりかえす模様：波・森のこずえ・雲
import numpy as np, sys
from scipy import ndimage as nd
from PIL import Image
rng=np.random.default_rng(12)
def sp(n,L,wind,lo,hi):
    k=np.fft.fftfreq(n,L/n)*2*np.pi; X,Y=np.meshgrid(k,k); K=np.hypot(X,Y)+1e-9; c=(X*wind[0]+Y*wind[1])/K; P=np.exp(-1/(K*lo)**2)/K**4*(c*c*.8+.2)*np.exp(-(K*hi)**2); F=(rng.normal(size=(n,n))+1j*rng.normal(size=(n,n)))*np.sqrt(P); gx=np.fft.ifft2(1j*X*F).real; gy=np.fft.ifft2(1j*Y*F).real; s=np.sqrt((gx**2+gy**2).mean()); return gx/s,gy/s
def nami():
    a,b=sp(512,220,(.8,.6),9,.35); c,d=sp(512,37,(.5,-.85),2.2,.06); o=np.stack([a,b,c],-1)*.28; Image.fromarray((np.clip(o*.5+.5,0,1)*255).astype(np.uint8)).save('pack/nami.png'); o=np.stack([c,d,d*0],-1)*.28; Image.fromarray((np.clip(o*.5+.5,0,1)*255).astype(np.uint8)).save('pack/nami2.png')
def mori():
    n=512; S=.25; H=np.zeros((n,n),np.float32); T=np.zeros((n,n),np.float32); yy,xx=np.mgrid[0:n,0:n]
    for i in range(1500):
        r=rng.choice([2.6,3.8,5.2,6.6],p=[.3,.35,.25,.1])*rng.uniform(.85,1.15)/S; x,y=rng.uniform(0,n,2); R=int(r)+1; ii=np.arange(int(y)-R,int(y)+R+1); jj=np.arange(int(x)-R,int(x)+R+1); I,J=np.meshgrid(ii,jj,indexing='ij'); d=np.hypot(I-y,J-x)/r; z=np.where(d<1,np.sqrt(np.clip(1-d*d,0,1))*r*S*.9+rng.uniform(0,2.6)+.35*r*S,0); I%=n;J%=n; q=z>H[I,J]; H[I[q],J[q]]=z[q]; T[I[q],J[q]]=rng.random()
    H+=nd.gaussian_filter(rng.normal(size=(n,n)),1.0,mode='wrap')*1.1; H=nd.gaussian_filter(H,.7,mode='wrap'); gy,gx=np.gradient(np.pad(H,1,mode='wrap'),S); gx,gy=gx[1:-1,1:-1],gy[1:-1,1:-1]; l=np.sqrt(gx**2+gy**2+1); ao=np.clip((H-nd.gaussian_filter(H,9,mode='wrap'))/3.2+.55,0,1); o=np.stack([-gx/l*.5+.5,gy/l*.5+.5,ao*.75+T*.25],-1); Image.fromarray((np.clip(o,0,1)*255).astype(np.uint8)).save('pack/mori.png')
def grf(n,b,seed):
    g=np.random.default_rng(seed); k=np.fft.fftfreq(n); K=np.sqrt(k[:,None,None]**2+k[None,:,None]**2+np.fft.rfftfreq(n)[None,None,:]**2)+1e-6; F=(g.normal(size=K.shape)+1j*g.normal(size=K.shape))*K**(-b/2)*(K>1.2/n); q=np.fft.irfftn(F,s=(n,n,n)); return q/q.std()
def kumo1(i):
    n=128; g=np.random.default_rng(i+50); z,y,x=np.meshgrid(*[np.linspace(-.78,.78,n)]*3,indexing='ij')   # z 上
    f=grf(n,3.6,i); w=.35*grf(n,4.2,i+90); D=np.full((n,n,n),-9.,np.float32); wide=i%4; m=[5,7,9,12][wide]
    for b in range(m):
        cx,cy=g.uniform(-.55,.55)*(1 if wide else .6),g.uniform(-.42,.42); r=g.uniform(.20,.36)*(1-.45*abs(cx)); cz=-.42+r*.55+g.uniform(0,.42)*(1-abs(cx)*1.3)*(1 if wide<2 else .55); D=np.maximum(D,1-np.sqrt((x-cx)**2+(y-cy)**2+((z-cz)*1.15)**2)/r)
    e=D+.34*(f*.55+w); e=np.where(z<-.46,e-(-.46-z)*9,e); d=np.clip(e*3.2,0,1)*np.clip((.78-np.abs(x))*9,0,1)*np.clip((.78-np.abs(z))*9,0,1)*np.clip((.78-np.abs(y))*9,0,1); sg=d*.16
    def lit(ax,rev):
        q=sg[::-1] if 0 else np.flip(sg,ax) if rev else sg; t=np.cumsum(q,ax)-q*.5; t=np.flip(t,ax) if rev else t; return np.exp(-t)*.72+np.exp(-t*.22)*.34
    # 見る向き = +y（手前が y=-1）
    T=np.cumsum(sg,1)-sg; tr=np.exp(-T)*(1-np.exp(-sg)); A=tr.sum(1); S=lambda L:(tr*L).sum(1)/np.maximum(A,1e-3); pw=1-np.exp(-sg*9)*.35; L=[S(lit(2,1)*pw),S(lit(0,1)*pw),S(lit(1,0)*pw),S(lit(2,0)*pw),S(lit(0,0)*pw),S(lit(1,1)*pw)]; return [nd.zoom(q[::-1],2,order=1) for q in L]+[nd.zoom(A[::-1],2,order=1)]
def kumo():
    from concurrent.futures import ProcessPoolExecutor as P
    with P(4) as ex: R=list(ex.map(kumo1,range(16)))
    A=np.zeros((7,1024,1024))
    for i,r in enumerate(R):
        for c in range(7): A[c,i//4*256:i//4*256+256,i%4*256:i%4*256+256]=r[c]
    print('光',[round(float(x),2) for x in np.percentile(A[:6][:,A[6]>.5],[2,50,98])]); Q=(np.clip(A,0,1)*255).astype(np.uint8); Image.fromarray(np.stack(Q[:3],-1)).save('pack/kumo_a.jpg',quality=86,subsampling=0); Image.fromarray(np.stack(Q[3:6],-1)).save('pack/kumo_b.jpg',quality=86,subsampling=0); Image.fromarray(Q[6]).save('pack/kumo_c.jpg',quality=88); Image.fromarray(np.hstack([Q[0],Q[1],Q[2],Q[6]])).resize((2000,500)).save('maps/v.jpg')
    # 雲のむら（影と、雲の置き場）
    n=512; k=np.fft.fftfreq(n); K=np.hypot(k[:,None],k[None])+1e-6; F=(rng.normal(size=(n,n))+1j*rng.normal(size=(n,n)))*K**-1.35*(K>6/n); q=np.fft.ifft2(F).real; q=(q-q.min())/(q.max()-q.min()); Image.fromarray((q*255).astype(np.uint8)).save('pack/mura.jpg',quality=90)
{'nami':nami,'mori':mori,'kumo':kumo}[sys.argv[1]]()
