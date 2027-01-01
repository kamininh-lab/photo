# 足もとの細かい模様（5 m 四方、くりかえし）：R 草、G 土と砂利、B 舗装（アスファルト・コンクリート）→ pack/kome（明るさの比。0.5 が元のまま）
import numpy as np, math, os
from PIL import Image, ImageDraw
from scipy import ndimage as nd
rng=np.random.default_rng(12); S=2048; N=1024
def noise(s,seed):
    r=np.random.default_rng(seed).standard_normal((N,N)); f=nd.gaussian_filter(r,s,mode='wrap'); return f/f.std()
def wrapdraw(fn,items):
    im=Image.new('L',(S,S),70); d=ImageDraw.Draw(im)
    for it in items: fn(d,it)
    return np.asarray(im.resize((N,N),Image.BOX)).astype(np.float32)/255
# 草：葉の一本ずつ。株ごとに向きと明るさをそろえる
n=62000; kx,ky=rng.random(2600)*S,rng.random(2600)*S; kb=rng.normal(0,.10,2600); k=rng.integers(0,2600,n); x=(kx[k]+rng.normal(0,62,n))%S; y=(ky[k]+rng.normal(0,62,n))%S; a=np.arctan2(y-ky[k],x-kx[k])+rng.normal(0,.9,n); l=rng.uniform(26,105,n); z=np.linspace(0,1,n); br=np.clip(.16+.52*z**1.2+kb[k]+rng.normal(0,.09,n),.05,1)
def ha(d,i):
    dx,dy=math.cos(a[i])*l[i],math.sin(a[i])*l[i]; w=3 if l[i]<70 else 4; c=int(br[i]*255)
    for ox in (0,-S,S):
        for oy in (0,-S,S):
            X,Y=x[i]+ox,y[i]+oy
            if -110<X<S+110 and -110<Y<S+110: d.line((X,Y,X+dx*.5,Y+dy*.5),fill=int(c*.72),width=w); d.line((X+dx*.5,Y+dy*.5,X+dx,Y+dy+4),fill=c,width=max(1,w-1))
# 大きさのちがう、むら（株の丸み：|むら| の谷が、株と株のすきまになる）。どの遠さで見ても、のっぺりしないように
def kabu(ss,sd,k=.8):
    o=0.
    for q,w_,e in ss: b=np.abs(noise(q,sd+q))**k; o=o+w_*(b-b.mean())/b.std() if e else o+w_*noise(q,sd+q)
    return o
g=wrapdraw(ha,range(n)); g=g/g.mean(); g=(.55*g+.45)*np.exp(kabu([(4,.10,0),(9,.13,1),(20,.17,1),(44,.15,1),(90,.11,0)],100)); g=np.clip(g,0,2.6); g=g/g.mean()
# 土と砂利
m=26000; X,Y,R=rng.random(m)*S,rng.random(m)*S,np.exp(rng.normal(1.75,.55,m)); B=np.clip(rng.normal(.50,.16,m),.1,1)
def isi(d,i):
    r=min(R[i],26); e=rng.uniform(.6,1); c=int(B[i]*255)
    for ox in (0,-S,S):
        for oy in (0,-S,S):
            p,q=X[i]+ox,Y[i]+oy
            if -30<p<S+30 and -30<q<S+30: d.ellipse((p-r+2,q-r*e+2,p+r+2,q+r*e+2),fill=int(c*.45)); d.ellipse((p-r,q-r*e,p+r,q+r*e),fill=c); d.ellipse((p-r*.7,q-r*e*.75,p+r*.35,q+r*e*.25),fill=min(255,int(c*1.18)))
J_=np.argsort(R)[::-1]; t=wrapdraw(isi,J_); B0=B.copy(); B[:]=1; mk=wrapdraw(lambda d,i:[d.ellipse((X[i]+ox-min(R[i],26),Y[i]+oy-min(R[i],26)*.8,X[i]+ox+min(R[i],26)+2,Y[i]+oy+min(R[i],26)*.8+2),fill=255) for ox in (0,-S,S) for oy in (0,-S,S)],J_); mk=np.clip((mk-.3)/.5,0,1); ma=mk*np.clip(.42+.55*noise(26,2),0,1); so=.52*(1+.10*noise(1.1,3)+.13*noise(5,4)+.10*noise(20,5)); t=(so*(1-ma)+t*ma)*np.exp(kabu([(3,.07,0),(8,.09,0),(18,.11,1),(40,.11,0),(85,.10,0)],300,1.)); t=np.clip(t/t.mean(),0,2.4); t=t/t.mean()
# 舗装：細かな骨材、しみ、ひび
p=1+.115*np.random.default_rng(6).standard_normal((N,N))+.085*noise(1.0,7)+.05*noise(9,8)+.055*noise(45,9); im=Image.new('L',(S,S),0); d=ImageDraw.Draw(im)
for _ in range(5):
    q=np.array([rng.random()*S,rng.random()*S]); h=rng.random()*6.28
    for _ in range(150):
        h+=rng.normal(0,.35); e=q+np.array([math.cos(h),math.sin(h)])*13
        for ox in (0,-S,S):
            for oy in (0,-S,S): d.line((q[0]+ox,q[1]+oy,e[0]+ox,e[1]+oy),fill=int(rng.uniform(110,255)),width=3)
        q=e%S if ((e>=0)&(e<S)).all() else e%S
p=p*(1-.34*np.asarray(im.resize((N,N),Image.BOX)).astype(np.float32)/255); p=p/p.mean()
o=np.stack([np.clip(g*.5,0,1),np.clip(t*.5,0,1),np.clip(p*.5,0,1)],-1); print(o.mean((0,1)),o.std((0,1)),o.max((0,1))); np.save('/tmp/w/kome.npy',(o*255+.5).astype(np.uint8)); Image.fromarray(np.hstack([(o[...,c]*255).astype(np.uint8)[:600,:600] for c in range(3)])).save('/tmp/w/kome.jpg')
