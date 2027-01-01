# 空の色を、大気の中の光の散らばり（レイリー・ミー・オゾン・何度も散る光）から計算する → pack/sora.bin
# 日の高さごとに：空の絵（日からの方角 × 見上げる角）、日の光の色、影の中の光（上から・横と下から）
import numpy as np, zlib, struct, sys, os
from PIL import Image
RG,RT=6.360e6,6.460e6; BR=np.array([5.802,13.558,33.1])*1e-6; MS=3.996e-6*1.5; MA=4.40e-6*.9; BO=np.array([.72,1.66,.085])*1e-6; G=.76
def dens(h): h=np.maximum(h,0); return np.exp(-h/8000),np.exp(-h/1200),np.maximum(0,1-np.abs(h-25000)/15000)
def ext(h): r,m,o=dens(h); return r[...,None]*BR+(m*(MS+MA))[...,None]+o[...,None]*BO
def sca(h): r,m,o=dens(h); return r[...,None]*BR,(m*MS)[...,None]*np.ones(3)
def top(r,mu): return -r*mu+np.sqrt(np.maximum(r*r*(mu*mu-1)+RT*RT,0))
def gnd(r,mu): d=r*r*(mu*mu-1)+RG*RG; t=-r*mu-np.sqrt(np.maximum(d,0)); return np.where((d>=0)&(mu<0)&(t>0),t,np.inf)
# 通りぬける光の表（高さ × 向き）
NH,NM=96,384; hs=(np.linspace(0,1,NH)**2)*(RT-RG); ms=np.linspace(-1,1,NM); ms=np.sign(ms)*np.abs(ms)**2.0
def trans():
    r=(RG+hs)[:,None]; mu=ms[None,:]; L=top(r,mu); n=160; t=((np.arange(n)+.5)/n)**2; dt=2*((np.arange(n)+.5)/n)/n; o=np.zeros((NH,NM,3))
    for i in range(n): d=L*t[i]; h=np.sqrt(r*r+d*d+2*r*d*mu)-RG; o+=ext(h)*(L*dt[i])[...,None]
    T=np.exp(-o); hor=-np.sqrt(np.maximum(1-(RG/r)**2,0)); w=.0047; k=np.clip((mu-hor+w)/(2*w),0,1); k=k*k*(3-2*k); return T*k[...,None]
TT=trans()
def T(h,mu):
    a=np.sqrt(np.clip(h/(RT-RG),0,1))*(NH-1); m=np.sign(mu)*np.abs(mu)**.5; b=(m+1)/2*(NM-1); i=np.clip(a.astype(int),0,NH-2); j=np.clip(b.astype(int),0,NM-2); u=(a-i)[...,None]; v=(b-j)[...,None]; return (TT[i,j]*(1-v)+TT[i,j+1]*v)*(1-u)+(TT[i+1,j]*(1-v)+TT[i+1,j+1]*v)*u
# 何度も散る光の表
MH,MM=24,48; mh=(np.linspace(0,1,MH)**1.5)*(RT-RG)*.999; mm=np.linspace(-.5,1,MM)
def multi():
    n=96; k=np.arange(n)+.5; ph=np.arccos(1-2*k/n); th=np.pi*(1+5**.5)*k; D=np.stack([np.cos(th)*np.sin(ph),np.cos(ph),np.sin(th)*np.sin(ph)],1); H,Mu=np.meshgrid(mh,mm,indexing='ij'); H=H[...,None]; Mu=Mu[...,None]; S=np.stack([np.sqrt(np.maximum(1-Mu**2,0)),Mu],-1); r=RG+np.maximum(H,10); mu=D[:,1]; tg=gnd(r,mu); L=np.minimum(top(r,mu),tg); N=24; L2=0; F=0; Th=1; 
    for i in range(N):
        a,b=(i/N)**2,((i+1)/N)**2; d=L*(a+b)/2; ds=(L*(b-a))[...,None]; h=np.sqrt(r*r+d*d+2*r*d*mu)-RG; px=d*D[:,0]; py=r+d*mu; pz=d*D[:,2]; rr=np.sqrt(px*px+py*py+pz*pz); mus=(px*S[...,0]+py*S[...,1])/rr; e=ext(h); q=np.exp(-e*ds); sr,sm=sca(h); s=sr+sm; A=Th*(1-q)/np.maximum(e,1e-12); L2=L2+A*s*T(h,mus)/(4*np.pi); F=F+A*s/(4*np.pi)*1.0; Th=Th*q
    # 地面のはね返り
    px=L*D[:,0]; py=r+L*mu; pz=L*D[:,2]; rr=np.sqrt(px*px+py*py+pz*pz); mus=(px*S[...,0]+py*S[...,1])/rr; L2=L2+np.where(np.isfinite(tg)[...,None]*np.ones(3)>0,Th*T(np.zeros_like(mus),mus)*np.maximum(mus,0)[...,None]*.10/np.pi,0); dw=4*np.pi/n; A2=(L2*dw).sum(2); f=(F*dw).sum(2); return A2/(4*np.pi)*4*np.pi/(1-np.minimum(f,.98))/(4*np.pi)*1.0
MT=multi()
def M(h,mu): 
    a=np.clip(h/((RT-RG)*.999),0,1)**(1/1.5)*(MH-1); b=np.clip((mu+.5)/1.5,0,1)*(MM-1); i=np.clip(a.astype(int),0,MH-2); j=np.clip(b.astype(int),0,MM-2); u=(a-i)[...,None]; v=(b-j)[...,None]; return (MT[i,j]*(1-v)+MT[i,j+1]*v)*(1-u)+(MT[i+1,j]*(1-v)+MT[i+1,j+1]*v)*u
def sky(alt,D,h0=600.,N=72):
    a=np.radians(alt); S=np.array([0,np.sin(a),np.cos(a)]); r=RG+h0; mu=D[...,1]; L=np.minimum(top(r,mu),gnd(r,mu)); c=D@S; pr=3/(16*np.pi)*(1+c*c); g=G; pm=3/(8*np.pi)*(1-g*g)*(1+c*c)/((2+g*g)*(1+g*g-2*g*c)**1.5); O=0; Th=1
    for i in range(N):
        x,y=(i/N)**2.2,((i+1)/N)**2.2; d=L*(x+y)/2; ds=(L*(y-x))[...,None]; P=D*d[...,None]; P[...,1]+=r; rr=np.sqrt((P**2).sum(-1)); h=rr-RG; mus=(P@S)/rr; e=ext(h); q=np.exp(-e*ds); sr,sm=sca(h); J=(sr*pr[...,None]+sm*pm[...,None])*T(h,mus)+(sr+sm)*M(h,mus); O=O+Th*J*(1-q)/np.maximum(e,1e-12); Th=Th*q
    return shiage(O,alt,D)
MAE=False
def shiage(O,alt,D):
    # 写真の仕上げ。低い日の空は、赤が青と緑へ少しまわりこむ（橙一色にならず、桃色と灰青がのこる）
    Yof=lambda o:(o@[.2126,.7152,.0722])[...,None]
    if MAE: k=np.interp(alt,[-12,-5,0,5,12,20],[.5,.8,1,.85,.35,0]); R=O[...,0:1]; O=O+np.concatenate([R*0,R*.11*k,R*.19*k],-1); az=D[...,2:3]/np.maximum(np.sqrt(1-D[...,1:2]**2),1e-3); w=np.exp(-(D[...,1:2]/.34)**2)*np.interp(alt,[-9,-4,0,4,9,15],[0,.7,1,1,.45,0]); g=w*(.10-.055*az); O=O*np.concatenate([1+g*.35,1-g*.95,1+g*1.5],-1); s=np.interp(alt,[-12,-6,2,6,14],[1.25,1.30,1.20,1.12,1.06]); Y=Yof(O); return Y*(np.maximum(O,1e-9)/np.maximum(Y,1e-9))**s
    k=np.interp(alt,[-12,-5,0,5,12,20],[.5,.8,1,.85,.35,0]); R=O[...,0:1]; O=O+np.concatenate([R*0,R*.11*k,R*.19*k],-1); y=D[...,1:2]; az=D[...,2:3]/np.maximum(np.sqrt(1-y**2),1e-3); ura=.5-.5*az; st=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))      # ura：日の反対の側（0〜1）
    g=np.exp(-(y/.34)**2)*np.interp(alt,[-2,1,4,9,15],[0,.5,1,.45,0])*(.06-.03*az); O=O*np.concatenate([1+g*.35,1-g*.95,1+g*1.5],-1)
    # 日の入りのあと。赤・緑・青の 3 色だけで解くと、オゾンの吸う黄〜橙が合わず、空が赤むらさきになる。日の側の残照は計算のまま、ほかは測った薄明の色へ寄せる：
    # 上の空は青、日の反対の地平に地球のかげの灰青の帯、その上にあわい桃色の帯（ビーナスの帯）。日が沈むほど、かげの帯は高くなり、桃色は消えていく
    sg=np.interp(alt,[-12,-9,-.5,2,5],[.55,.9,1,.5,0]); yake=(1-st(.10,.84,ura))*np.exp(-(y/.50)**2); kg=np.interp(alt,[-6,-4,-2,0,2],[.34,.20,.10,.035,0]); kage=1/(1+np.exp((y-kg)/np.maximum(kg*.25,.008)))*np.interp(alt,[-8,-5,-1,1],[.6,1,1,0]); momo=(1-kage)*np.exp(-np.maximum(y-kg-.03,0)/.17)*st(.16,1.02,ura)*np.interp(alt,[-6.5,-4.5,-2,1,4],[0,.45,1,1,.3])
    ao,ka,mo=np.array([.66,1.0,1.93]),np.array([.74,1.0,1.70]),np.array([1.46,.85,1.12]); iro=ao*(1-kage-momo)+ka*kage+mo*momo; Y=Yof(O); O=O+(Y*iro/Yof(iro)-O)*(sg*(1-yake)*.86)
    s=np.interp(alt,[-12,-6,2,6,14],[1.10,1.12,1.14,1.12,1.06]); Y=Yof(O); O=Y*(np.maximum(O,1e-9)/np.maximum(Y,1e-9))**s
    return O
W,H=48,40; u=np.arange(W)/(W-1); v=np.arange(H)/(H-1); sy=v**2; cphi=1-2*u*u; sphi=np.sqrt(np.maximum(1-cphi**2,0)); Y=sy[:,None]*np.ones(W); cy=np.sqrt(1-Y*Y); D=np.stack([cy*sphi,Y,cy*cphi],-1)
# 半球の平均（影の中の光）
n=400; k=np.arange(n)+.5; yy=k/n; th=np.pi*(1+5**.5)*k; cc=np.sqrt(1-yy**2); HD=np.stack([cc*np.cos(th),yy,cc*np.sin(th)],1)
ALT=[22,18,14,11,8,6,4.5,3,2,1,0,-1,-2,-3,-4,-5,-6.5,-8,-10,-12]
# 写真機の明るさ合わせ：空の平均の明るさを、時刻ごとにこの値へ
TA=[22,14,8,4,2,0,-2,-4,-6,-8,-12][::-1]; TV=[.235,.230,.212,.182,.158,.126,.086,.056,.036,.020,.008][::-1]
if __name__=='__main__':
    out=[]; V=[]
    for a in ALT:
        L=sky(a,D); h=sky(a,HD)
        if a<2: q=np.concatenate([L[:,:0:-1],L,L[:,-2::-1]],1); g=np.exp(-.5*(np.arange(-9,10)/np.interp(a,[-6,-2,2],[2.6,2.6,.6]))**2); g/=g.sum(); L=sum(w*q[:,W-1+k:2*W-1+k] for k,w in zip(range(-9,10),g))
        up=(h*yy[:,None]).sum(0)/yy.sum(); si=h[yy<.35].mean(0); lum=up@[.2126,.7152,.0722]; k=np.interp(a,TA,TV)/lum; sun=T(np.array([600.]),np.array([np.sin(np.radians(a))]))[0]/np.pi
        L=L/(1+(L*k).max(-1,keepdims=True)*.085); sun=sun@np.array([[1,.05,.03],[0,1,.0],[0,0,1]]); out.append((a,sun*k,up*k,si*k,L*k)); print('%6.1f k %.3g 日'%(a,k),np.round(sun*k,3),'上',np.round(up*k,3),'横',np.round(si*k,3),'地平',np.round((L*k)[1,0],2),np.round((L*k)[1,-1],2),'天頂',np.round((L*k)[-1,0],3)); V.append(L*k)
    b=struct.pack('<III',len(ALT),W,H)
    for a,s,up,si,L in out: b+=struct.pack('<10f',a,*s,*up,*si)
    b+=np.stack([o[4] for o in out]).astype('<f2').tobytes(); k=zlib.compressobj(9,zlib.DEFLATED,-15); o=k.compress(b)+k.flush(); open('pack/sora.bin','wb').write(o); print('sora.bin',len(o)>>10,'KB')
    # 見本：日の側を向いた画（横 90 度 × 縦 50 度）と、反対側
    def view(a,L,az0):
        w,hh=320,180; x=(np.arange(w)+.5)/w*2-1; y=1-(np.arange(hh)+.5)/hh; d=np.stack(np.broadcast_arrays(x[None,:]*1.0,y[:,None]*.95,1.0),-1); d=d/np.linalg.norm(d,axis=-1,keepdims=True); c,s=np.cos(az0),np.sin(az0); q=np.stack([d[...,0]*c+d[...,2]*s,d[...,1],-d[...,0]*s+d[...,2]*c],-1); cp=q[...,2]/np.sqrt(q[...,0]**2+q[...,2]**2); U=np.sqrt(np.clip((1-cp)/2,0,1))*(W-1); VV=np.sqrt(q[...,1])*(H-1); i=np.clip(U.astype(int),0,W-2); j=np.clip(VV.astype(int),0,H-2); uu=(U-i)[...,None]; vv=(VV-j)[...,None]; return (L[j,i]*(1-uu)+L[j,i+1]*uu)*(1-vv)+(L[j+1,i]*(1-uu)+L[j+1,i+1]*uu)*vv
    f=lambda c:(np.clip(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0,1)**(1/2.2)*255).astype(np.uint8)
    R=[np.hstack([view(a,L,0),view(a,L,np.pi/2),view(a,L,np.pi)]) for a,L in zip(ALT,V)]; n=(len(R)+1)//2; Image.fromarray(f(np.hstack([np.vstack(R[:n]),np.vstack(R[n:])]))).save('/tmp/w/sora.jpg',quality=92)
