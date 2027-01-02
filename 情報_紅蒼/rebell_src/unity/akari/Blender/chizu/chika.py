# 村と空港の近くの地面：空中写真 z17 を 1 点 1 m・512 m ごとの札に。色あいは島ぜんたいの絵（jimen）にそろえる → /tmp/chika/*.npy → pack/chika.bin
import sys,os,math,io,struct,numpy as np
A_=sys.argv[1:]; sys.argv=['x']; sys.path.insert(0,'geo')
import jimen as J
from PIL import Image
from scipy import ndimage as nd
from concurrent.futures import ProcessPoolExecutor as PP
M=512; P=232; Z=2**17*256; SOUJI=1
def shashin(x0,y0,n,s=1.):      # 世界の (x0,y0) を南西の角とする n 点（s m）。北が上。無い所は 0
    k=9; g=np.linspace(0,n,k); X,Y=np.meshgrid(x0+g*s,y0+(n-g)*s); lo,la=J.tr.transform(X+509500,Y+3160036-65536); u=(lo+180)/360*Z-.5; v=(1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2*Z-.5
    t=(np.arange(n)+.5)/n*(k-1); G=np.meshgrid(t,t,indexing='ij'); U=nd.map_coordinates(u,G,order=1); V=nd.map_coordinates(v,G,order=1); a,b,c,d=int(U.min())//256,int(U.max()+1)//256,int(V.min())//256,int(V.max()+1)//256; B=np.zeros(((d-c+1)*256,(b-a+1)*256,3),np.uint8)
    for i in range(a,b+1):
        for j in range(c,d+1):
            p=f'geo/p17/{i}_{j}.jpg'
            if os.path.exists(p) and os.path.getsize(p): B[(j-c)*256:(j-c+1)*256,(i-a)*256:(i-a+1)*256]=np.array(Image.open(p).convert('RGB'))
    return J.KU.naosu(np.stack([nd.map_coordinates(B[...,q].astype(np.float32),(V-c*256,U-a*256),order=1,mode='nearest') for q in range(3)],-1),(U+.5)/4-J.PX*256,(V+.5)/4-J.PY*256,U4(J.SD,x0,y0,n,s))
def U4(a,x0,y0,n,s=1.):      # 16 m の絵から
    k=int(math.ceil(n*s/J.S)); b=J.up(a,x0,y0+n*s-k*J.S,k); g=(np.arange(n)+.5)*s/J.S-.5; G=np.meshgrid(g,g,indexing='ij'); return nd.map_coordinates(b,G,order=1,mode='nearest') if b.ndim==2 else np.stack([nd.map_coordinates(b[...,c],G,order=1,mode='nearest') for c in range(3)],-1)
def gb(x,s):      # 大きなぼかしは、8 分の 1 の絵で
    if s<12: return nd.gaussian_filter(x,s)
    n=x.shape[0]; k=8; y=x.astype(np.float32).reshape(n//k,k,n//k,k).mean((1,3)); return np.asarray(Image.fromarray(nd.gaussian_filter(y,s/k)).resize((n,n),Image.BICUBIC))
def detail(f,m,sg):
    w=gb(m,sg)+1e-3; B=np.stack([gb(f[...,c]*m,sg)/w for c in range(3)],-1); l=f@J.W3; lb=B@J.W3; r=l/np.maximum(lb,8)-1; c=(f-B)-(l-lb)[...,None]; s=np.sqrt(np.maximum(gb(r*r*m,sg*1.6)/(gb(m,sg*1.6)+1e-3),0)); return r,c,s,lb
import mizu as Mz
# 写真に写った飛行機を消す（3D の飛行機と二重にならないように）：x, y, 半径, 写しもとへのずれ
KESU=[(59913,50615,19,-26,-34),(59934,50674,22,30,-36),(60040,50182,18,20,-34)]
LN=lambda q:(np.clip(q,0,255)/255.)**2.2
# そうじ：3D で置く物の、写真に残った跡を消す。舗装の上の車とその影、家のまわりへずれて写った屋根と、家の影。まわりの地面の色で、うめる
TB=None
def ie_(x0,y0,n,pad):
    global TB
    if TB is None: TB=np.load('maps/tate0.npz')['B']
    from PIL import ImageDraw
    im=Image.new('L',(n,n)); d=ImageDraw.Draw(im)
    for r in TB[(abs(TB[:,3]-x0-n/2)<n/2+60)&(abs(TB[:,4]-y0-n/2)<n/2+60)]:
        x,y,L,W,a=r[3:8]; u=(math.cos(a),math.sin(a)); w=(-u[1],u[0]); L=L/2+pad; W=W/2+pad; d.polygon([(x+u[0]*L*p+w[0]*W*q-x0,n-(y+u[1]*L*p+w[1]*W*q-y0)) for p,q in((1,1),(1,-1),(-1,-1),(-1,1))],fill=1)
    return np.asarray(im)>0
def umeru(o,ng,ok,sg=(3.5,9,26)):      # ng の所を、ok の所の色で（近くから先に）
    N=np.zeros_like(o); W=np.zeros(o.shape[:2])
    for s in sg: m=gb(ok*1.,s); k=np.clip(m/.10,0,1)*(1-W); N+=np.stack([gb(o[...,c]*ok,s) for c in range(3)],-1)/(m+1e-4)[...,None]*k[...,None]; W+=k
    N=N/np.maximum(W,1e-3)[...,None]; k=(nd.gaussian_filter(ng*1.,.7)*np.clip(W*4,0,1))[...,None]; return o*(1-k)+N*k
def souji_umi(f,sd1):      # 水の上の、舟・船・白波の跡
    W=sd1<1.5
    if not W.any(): return f
    l=f@np.array([.33,.5,.17]); k=np.asarray(Image.fromarray(np.where(W,l,np.nan_to_num(np.median(l[W]))).astype(np.float32)).resize((f.shape[0]//4,)*2,Image.BOX)); bg=np.asarray(Image.fromarray(nd.percentile_filter(k,30,15)).resize((f.shape[0],)*2,Image.BILINEAR)); ng=W&(l-bg>24)&(l>104)&(f[...,0]>f[...,2]*.66); ng=nd.binary_dilation(ng,iterations=2)&W
    ok=(sd1<-.5)&~nd.binary_dilation(ng,iterations=1); return umeru(f,ng,ok)
def souji(o,f,x0,y0,n,land):
    g=np.maximum(f-np.array([14.,25,30]),1); l=g@np.array([.33,.5,.17]); mx,mn=g.max(-1),g.min(-1); sa=(mx-mn)/(mx+8); k=np.asarray(Image.fromarray(l.astype(np.float32)).resize((n//2,n//2),Image.BOX)); bg=np.asarray(Image.fromarray(nd.percentile_filter(k,38,13)).resize((n,n),Image.BILINEAR)); a0=l-bg; H=ie_(x0,y0,n,.3); H7=nd.binary_dilation(H,iterations=8)
    w=(np.abs(a0)<26)&~H; M=lambda v:nd.gaussian_filter(np.where(w,v,0),4)/(nd.gaussian_filter(w*1.,4)+.05); sb,rb,gr=M(sa),M(g[...,0]-g[...,2]),M(g[...,1]-(g[...,0]+g[...,2])/2); mid=(g[...,1]-g[...,0]>7)&(l<150); mi=nd.uniform_filter(mid*1.,13); ho=(sb<.135)&(mi<.10)&(rb<19)&(gr<-.5)&land; ho=nd.binary_dilation(nd.binary_opening(ho,iterations=2),iterations=4)&~H
    mono=(g[...,2]>g[...,0]*1.22)|(g[...,0]>g[...,1]*1.25); ng1=ho&((a0>.13*bg+6)|(a0<-.16*bg-5)|(sa>.25)); ng1=nd.binary_dilation(ng1,iterations=1)&ho      # 車と影
    ng2=H7&~H&land&~mid&((a0>.20*bg+8)|(a0<-.30*bg-4)|mono); ng2=nd.binary_dilation(ng2,iterations=1)&~H&land&~mid; ok=land&~H&~nd.binary_dilation(ng1|ng2,iterations=1)&~mid&(l>34)&(l<172); return umeru(o,(ng1|ng2)&land,ok),ho,ng1|ng2
def fuda(t):      # 色と、水ぎわからの遠さ（a：176 が水ぎわ、1 m で 3.3、陸が大きい）
    i,j=t; n=M+2*P; x0,y0=i*M-P,j*M-P; f=shashin(x0,y0,n); nai=nd.binary_dilation(f.sum(-1)<12,iterations=3)|(nd.uniform_filter((np.abs(f-np.array([40,66,91])).max(-1)<2)*1.,9)>.8); ash=U4(J.AS,x0,y0,n); q=(slice(P,-P),)*2
    X=x0+np.arange(n)+.5; Y=y0+n-np.arange(n)-.5
    for x,y,r,dx,dy in KESU:
        if x0<x<x0+n and y0<y<y0+n: k=np.clip((r-np.hypot(X[None]-x,Y[:,None]-y))/3,0,1)[...,None]; f=f*(1-k)+np.roll(f,(dy,-dx),(0,1))*k
    sd,fo=U4(J.SD,x0,y0,n),U4(J.FO,x0,y0,n); mz,mn,_=Mz.mizu(x0,y0,n); mz=np.where(mn,sd<0,mz)*1.; w_=mz>.5; dl=nd.distance_transform_edt(~w_) if w_.any() else np.full((n,n),99.); dw=nd.distance_transform_edt(w_) if (~w_).any() else np.full((n,n),99.); sd1=np.where(w_,-dw+.5,dl-.5); land=sd1>0
    ri=U4(J.RI,x0,y0,n); ok=(land&~nai)*1.; ml=ok*(sd>4); sg=100; w=gb(ok,sg)+1e-3; w3=gb(ml,sg)+1e-3
    # 陸：広い所のならしの色は衛星、その中のちがい（砂・屋根・道・畑・木）は写真のまま。森は、しわの強さをそろえる
    q0=np.maximum((f-np.array([14.,25,30]))*np.array([1,1.062,1.103]),2); l0=q0@J.W3; rl_=ri@J.W3; LL=(gb(rl_*ml,sg)+.01*90)/(w3+.01); l_=(gb(l0*ok,sg)+.01*76)/(w+.01); mi=np.clip((f[...,1]-f[...,0])/np.maximum(f[...,1],20)/.15,0,1); mi=(mi*mi*(3-2*mi))[...,None]
    o1=(LL*np.clip(l0/l_,.05,6)**.94)[...,None]*(q0/l0[...,None])*(np.array([1.03,1.0,.92])*(1-mi)+np.array([.99,1.05,.66])*mi)
    r,c,S,lb=detail(f,ok.astype(np.float32),52); kk=np.clip((fo-.25)/.4,0,1)*np.maximum(np.clip((f[...,1]-f[...,0]-4)/10,0,1)*np.clip((150-f[...,1])/30,0,1),J.KU.K*.85*np.clip((170-f[...,1])/30,0,1)); fr=np.clip(r/np.maximum(S,.03),-3.2,3.2)*.17; rl=np.stack([gb(ri[...,c]*ml,28)+.004*(118,108,84)[c] for c in range(3)],-1)/(gb(ml,28)+1e-3+.004)[...,None]; o2=rl*(1+fr[...,None])+c*.5
    kk=nd.gaussian_filter(kk,1.5)[...,None]; o=np.where(nai[...,None],rl,o1*(1-kk)+o2*kk); na=np.clip(nd.distance_transform_edt(~nai)/80,0,1)[...,None] if nai.any() else 1.
    if SOUJI: f=souji_umi(f,sd1)
    d=LN((f-np.array([48,64,82]))*1.25); kw=np.clip((f[...,0]-120)/70,0,1)[...,None]; u=np.clip(d*(np.array([1.4,3.,5.5])*(1-kw)+1.3*kw),np.array([.0026,.0132,.030]),np.array([.55,.72,.66]))**(1/2.2)*255; kd=np.maximum(np.clip((ash-.05)/.2,0,1),np.clip(1-(dw-40)/80,0,1))[...,None]*(na if nai.any() else 1.); u=u*kd+np.array([17.,35,52])*(1-kd)
    if SOUJI: o=souji(o,f,x0,y0,n,land&~nai)[0]
    e=np.clip(sd1+.5,0,1)[...,None]; al=np.clip(176+sd1*3.3,96,255)
    o=np.dstack([np.clip(o*e+u*(1-e),0,255),al]).astype(np.uint8)[q]; return j*128+i,o,(~nai[q]).mean()
def wp(o,q): b=io.BytesIO(); Image.fromarray(o).save(b,'WEBP',quality=q,method=6); return b.getvalue()
def jp(o,q): b=io.BytesIO(); Image.fromarray(o).save(b,'JPEG',quality=q,subsampling=2,optimize=True); return b.getvalue()
def av(o,q,sp=5): b=io.BytesIO(); Image.fromarray(o if o.shape[2]==3 or o[...,3].min()<255 else o[...,:3]).save(b,'AVIF',quality=q,speed=sp); return b.getvalue()
if __name__=='__main__' and A_ and A_[0]=='t':
    T=[(41,36),(116,98),(117,98),(76,90)]; 
    with PP(4) as ex: R=list(ex.map(fuda,T))
    o=Image.new('RGB',(1536,1024)); [o.paste(Image.fromarray(r[1][...,:3]),(k%2*512,k//2*512)) for k,r in enumerate(R)]; [o.paste(Image.fromarray(r[1][...,3]).resize((256,256)),(1024+k%2*256,k//2*256)) for k,r in enumerate(R)]; o.save('/tmp/w/chika.png')
    for k,r in enumerate(R): print(T[k],round(r[2],2),'avif',[(q,len(av(r[1],q))>>10) for q in (40,45,50)],len(av(r[1][...,:3],45))>>10)
def masu():      # 札にするます：家が 3 つより多います、村のふち、空港、見晴らしの場所
    B=np.load('maps/tate0.npz')['B']; x,y=B[:,3],B[:,4]; c={}
    for a,b in zip((x//M).astype(int).tolist(),(y//M).astype(int).tolist()): c[(a,b)]=c.get((a,b),0)+1
    S={k for k in c if c[k]>=3}
    for a,b in zip(x,y):
        if c[(int(a//M),int(b//M))]<6: continue
        for dx in(-40,0,40):
            for dy in(-40,0,40): S.add((int((a+dx)//M),int((b+dy)//M)))
    t=math.radians(25.6)
    for i in range(128):
        for j in range(128):
            X,Y=(i+.5)*M-60275.5,(j+.5)*M-50614.5; u=X*math.cos(t)-Y*math.sin(t); v=X*math.sin(t)+Y*math.cos(t)
            if abs(u)<1000 and abs(v)<2600: S.add((i,j))
    for l in open('pack/basho.txt'):
        q=l.split()
        if q and q[0]=='o' and q[1] in('keshiki','miharashi'): S.add((int(float(q[2])//M),int(float(q[4])//M)))
    # 畑と浜：笠利の平らな所と、空港のまわりは、低く飛ぶので、すきまなく。村のとなりの、森でない所も
    z=np.load('maps/masu2.npz'); hi,ri,sh=[z[k][::-1] for k in ('hi','ri','sh')]; S0=set(S)
    for j in range(128):
        for i in range(128):
            if (i,j) in S0 or ri[j,i]<=0 and sh[j,i]<.3: continue
            ap=math.hypot((i+.5)*M-60275,(j+.5)*M-50614); near=any((i+a,j+b) in S0 for a in(-1,0,1) for b in(-1,0,1))
            if i*M>49000 and j*M>45500 and hi[j,i]>.10 or near and hi[j,i]>.16 or ap<4200 and ri[j,i]>.03 or ap<3000 and sh[j,i]>.3: S.add((i,j))
    return S,set(c)
def suru(t):
    k,o,ok=fuda(t); np.save(f'/tmp/chika/{k}.npy',o); return k,ok
if __name__=='__main__' and A_ and A_[0] in('m','n'):
    S,C=masu(); T=sorted(S|C); print('札',len(S),'家のあるます',len(C),'合わせて',len(T))
    if A_[0]=='m':
        T=[t for t in T if not os.path.exists(f'/tmp/chika/{t[1]*128+t[0]}.npy')]
        with PP(4) as ex: R=list(ex.map(suru,T,chunksize=4))
        np.save('/tmp/chika/ok.npy',np.array(R)); print('写真の足りない札',sum(r[1]<.9 for r in R))
def nuru(t):
    k,q=t; o=np.load(f'/tmp/chika/{k}.npy'); g=o[...,:3].astype(int); mori=((g[...,1]-g[...,0]>5)&(g[...,1]<110)).mean(); umi=(o[...,3]<176).mean(); return k,av(o[::-1],q if mori+umi<.75 else q-6)
if __name__=='__main__' and A_ and A_[0]=='p':      # pack/chika.bin（上下を返した AVIF。返しておくと、読む側で返さずにすむ）
    S,C=masu(); q=int(A_[1]) if len(A_)>1 else 45
    with PP(4) as ex: R=sorted(ex.map(nuru,[(j*128+i,q) for i,j in sorted(S)],chunksize=6))
    h=struct.pack('<I',len(R)); o=4+len(R)*12
    for k,b in R: h+=struct.pack('<III',k,o,len(b)); o+=len(b)
    open('pack/chika.bin','wb').write(h+b''.join(b for _,b in R)); print('札',len(R),os.path.getsize('pack/chika.bin')>>10,'KB')
