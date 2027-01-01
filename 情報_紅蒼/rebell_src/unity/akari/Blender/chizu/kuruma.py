# 空中写真に写っている車と舟を見つける（明るい・色のある、車の大きさのかたまり。舗装の上だけ。家の上はのぞく）→ maps/kuruma.npz、pack/kuruma.bin
import sys; A_=sys.argv[1:]; sys.argv=['x']; sys.path.insert(0,'geo')
import numpy as np, math, os, struct, zlib, pickle, chika as C, mizu as Mz
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from concurrent.futures import ProcessPoolExecutor as PP
S=.5; M=512; N=1024; BX=None
def ie(x0,y0,pad):      # 家の形（北が上）
    global BX
    if BX is None: BX=np.load('maps/tate0.npz')['B']
    im=Image.new('L',(N,N)); d=ImageDraw.Draw(im); B=BX[(abs(BX[:,3]-x0-256)<330)&(abs(BX[:,4]-y0-256)<330)]
    for r in B:
        x,y,L,W,a=r[3:8]; u=np.array([math.cos(a),math.sin(a)]); w=np.array([-u[1],u[0]]); L=L/2+pad; W=W/2+pad; d.polygon([((x+u[0]*L*p+w[0]*W*q-x0)/S,N-(y+u[1]*L*p+w[1]*W*q-y0)/S) for p,q in((1,1),(1,-1),(-1,-1),(-1,1))],fill=1)
    return np.asarray(im)>0
MI=None
def michi(x0,y0):      # 道の中：向き（1〜180 度）。道でない所は 0
    global MI
    if MI is None:
        MI=[]
        for (k0,k1,k2,k3),c in pickle.load(open('maps/michi2.pkl','rb')): w={'3m未満':2.6,'3m-5.5m未満':4,'5.5m-13m未満':7,'13m-19.5m未満':14}.get(k2,6 if k2 else 4); MI.append((w,c,c.min(0),c.max(0)))
    im=Image.new('L',(N,N)); d=ImageDraw.Draw(im)
    for w,c,a,b in MI:
        if a[0]>x0+M or b[0]<x0 or a[1]>y0+M or b[1]<y0: continue
        for p,q in zip(c[:-1],c[1:]): d.line(((p[0]-x0)/S,N-(p[1]-y0)/S,(q[0]-x0)/S,N-(q[1]-y0)/S),fill=1+int(math.degrees(math.atan2(q[1]-p[1],q[0]-p[0]))%180),width=int((w*.8)/S))
    return np.asarray(im)
def sagasu(t):
    i,j=t; x0,y0=i*M,j*M; f=C.shashin(x0,y0,N,S); g=np.maximum(f-np.array([14.,25,30]),1); l=g@np.array([.33,.5,.17]); mx,mn=g.max(-1),g.min(-1); sa=(mx-mn)/(mx+8); o=[]
    k=np.asarray(Image.fromarray(l.astype(np.float32)).resize((N//2,N//2),Image.BOX)); bg=np.asarray(Image.fromarray(nd.percentile_filter(k,35,13)).resize((N,N),Image.BILINEAR)); sb=nd.gaussian_filter(sa,9); mid=nd.uniform_filter(((g[...,1]-g[...,0]>7)&(l<150))*1.,25); R_=michi(x0,y0)
    a0=np.clip(l-bg,0,None); H=ie(x0,y0,1.6); W=Mz.mizu(x0,y0,M)[0]; W=np.kron(W,np.ones((2,2)))>.5 if W.shape[0]==M else W>.5
    sb2=nd.gaussian_filter(np.where(a0>25,0,sa),8)/(nd.gaussian_filter((a0<=25)*1.,8)+.05); rb=nd.gaussian_filter(np.where(a0>25,0,g[...,0]-g[...,2]),8)/(nd.gaussian_filter((a0<=25)*1.,8)+.05); gr=nd.gaussian_filter(np.where(a0>25,0,g[...,1]-(g[...,0]+g[...,2])/2),8)/(nd.gaussian_filter((a0<=25)*1.,8)+.05); tsuyo=(sb2<.13)&(mid<.08)&(rb<19)&(gr<-.6); tsuyo=nd.binary_dilation(nd.binary_opening(tsuyo,iterations=4),iterations=7); hoso=(tsuyo|(R_>0))&(bg>40)&(bg<186)&~H&~nd.binary_dilation(W,iterations=16 if (mid>.05).mean()>.2 else 5)      # 舗装らしい所
    a=np.clip(l-bg,0,None); ir=nd.gaussian_filter(sa,1)-sb; c1=hoso&(((a>30)&(l>128)&(sa<.24))|((ir>.14)&(l>34)&((g[...,0]>g[...,1]*1.22)|(g[...,2]>g[...,0]*1.30)))); c2=W&~H&(l-nd.gaussian_filter(l,20)>40)&~nd.binary_dilation(R_>0,iterations=6); koi=nd.uniform_filter(c2*1.,41)
    for ma,sh in ((c1,0),(c2,1)):
        ma=nd.binary_opening(ma,np.ones((2,2))); lb,n=nd.label(ma); 
        if n==0: continue
        sl=nd.find_objects(lb)
        for q,s in enumerate(sl):
            yy,xx=np.nonzero(lb[s]==q+1); ar=len(yy)*S*S
            if ar<4.2 or ar>(160 if sh==0 else 110): continue
            p=np.stack([xx,-yy],1)*S; c0=p.mean(0); e=p-c0; w,v=np.linalg.eigh(e.T@e/len(e)+np.eye(2)*S*S/12); u=v[:,1]; la,lb_=4*math.sqrt(w[1])*.94,4*math.sqrt(w[0])*.94; fil=ar/max(la*lb_*.9,1); ang=math.atan2(u[1],u[0])%math.pi; X=x0+s[1].start*S+c0[0]+S/2; Y=y0+M-s[0].start*S+c0[1]-S/2; co=np.median(f[s][yy,xx],0)
            if sh==1:
                if la>4.5 and la<22 and la/lb_>1.7 and fil>.6 and koi[min(N-1,max(0,int(N-(Y-y0)/S))),min(N-1,max(0,int((X-x0)/S)))]<.42: o.append((X,Y,ang,1,min(la*1.1,18),*co))
                continue
            if fil<.66: continue
            th=R_[min(N-1,max(0,int(N-(Y-y0)/S))),min(N-1,max(0,int((X-x0)/S)))]
            if th:      # 道の中は、道の向きに 1 台ずつ
                df=abs((math.degrees(ang)-th+90)%180-90)
                if df<24 and 3.0<=la<=7.5 and 1.2<=lb_<=3.0: o.append((X,Y,math.radians(th),0,4.2,*co))
                continue
            iy,ix=min(N-1,max(0,int(N-(Y-y0)/S))),min(N-1,max(0,int((X-x0)/S))); tu=tsuyo[iy,ix]
            if 3.0<=la<=6.4 and 1.2<=lb_<=3.0 and la/lb_>1.35:
                if tu: o.append((X,Y,ang,0,4.2,*co))
            elif not tu: continue
            elif 3.3<=lb_<=6.2 and la>4.4:      # ならんで止まった車
                m=max(2,round(la/2.55)); d=(ang+math.pi/2)%math.pi
                for z in range(m): r=(z-(m-1)/2)*la/m; xx_,yy_=X+u[0]*r,Y+u[1]*r; co2=f[min(N-1,max(0,int(N-(yy_-y0)/S))),min(N-1,max(0,int((xx_-x0)/S)))]; o.append((xx_,yy_,d,0,4.2,*co2))
            elif 1.3<=lb_<=3.0 and la<=26:      # たてにならんだ車
                m=max(1,round(la/5.0)); 
                for z in range(m): r=(z-(m-1)/2)*la/m; o.append((X+u[0]*r,Y+u[1]*r,ang,0,4.2,*co))
    q=[]      # 重なった物は 1 つに（道の上は 8 m あける）
    for r in o:
        if all((r[0]-a[0])**2+(r[1]-a[1])**2>(max(r[4],a[4])*.25 if r[3] else 8 if R_[min(N-1,max(0,int(N-(r[1]-y0)/S))),min(N-1,max(0,int((r[0]-x0)/S)))] else 2.1)**2 for a in q if a[3]==r[3]): q.append(r)
    return q
if __name__=='__main__' and A_ and A_[0]=='t':
    for n,t in enumerate([tuple(map(int,a.split(','))) for a in A_[1:]]):
        o=sagasu(t); print(t,'車',sum(r[3]==0 for r in o),'舟',sum(r[3]==1 for r in o)); im=Image.fromarray(np.clip(C.shashin(t[0]*M,t[1]*M,N,S)*1.2,0,255).astype(np.uint8)); d=ImageDraw.Draw(im)
        for x,y,a,k,L,*c in o:
            W=.85 if k==0 else L*.15; u=np.array([math.cos(a),math.sin(a)]); w=np.array([-u[1],u[0]]); d.polygon([tuple(((x-t[0]*M+u[0]*L/2*p+w[0]*W*q)/S,N-(y-t[1]*M+u[1]*L/2*p+w[1]*W*q)/S)) for p,q in((1,1),(1,-1),(-1,-1),(-1,1))],outline=(255,0,0) if k==0 else (255,255,0))
        im.save(f'/tmp/w/kuruma{n}.png')
if __name__=='__main__' and A_ and A_[0]=='m':
    T=sorted(C.masu()[0]); 
    with PP(4) as ex: R=[r for o in ex.map(sagasu,T,chunksize=4) for r in o]
    R=np.array(R); np.savez('maps/kuruma.npz',R=R); print('車',(R[:,3]==0).sum(),'舟',(R[:,3]==1).sum())
