# 雲を、立体の濃さから描く（numpy の中で、光が通る量を 6 つの向きに足しこむ）。 kumo2.py n（かたまりの種の絵）／ kumo2.py 形の番号 → /tmp/kumo/形.npy ／ kumo2.py m → pack/kumo_a|b|c|d.jpg
import numpy as np, sys, os
from scipy.ndimage import map_coordinates, affine_transform, gaussian_filter
from scipy.spatial import cKDTree
os.makedirs('/tmp/kumo',exist_ok=True); X,Y,Z=416,232,232; DX=2.0/X; VIEW=[-34,0,34]
if sys.argv[1]=='n':      # くりかえせる、もこもこの種（128^3）
    rng=np.random.default_rng(5); n=128; g=(np.stack(np.meshgrid(*[np.arange(n)]*3,indexing='ij'),-1).reshape(-1,3)+.5)/n
    def w(c): q=(np.stack(np.meshgrid(*[np.arange(c)]*3,indexing='ij'),-1).reshape(-1,3)+rng.uniform(0,1,(c**3,3)))/c; d=cKDTree(q%1,boxsize=1).query(g,workers=-1)[0]*c; return np.clip(1-d,0,1).reshape(n,n,n).astype(np.float32)
    a=w(6)*.62+w(12)*.26+w(24)*.12; a=(a-a.min())/(a.max()-a.min()); np.save('/tmp/kumo/n.npy',a); print('種',a.mean(),a.std()); sys.exit()
if sys.argv[1]!='m':
    s=int(sys.argv[1]); rng=np.random.default_rng(99 if s==3 else 40+s*7); N=np.load('/tmp/kumo/n.npy'); kind=[0,0,0,0,1,1,2,2][s]
    # 形：大きい玉の上に小さい玉を重ねる（底は平ら、上はもこもこ）
    B=[]; 
    if kind==0:
        for k in range(9+s*2): x=rng.normal(0,.34); z=rng.normal(0,.16); r=rng.uniform(.17,.29)*(1-.45*min(abs(x)/.8,1)); e=.88-1.6*r if s==3 else .72; B.append((np.clip(x,-e,e),r*rng.uniform(.25,.62),z,r,0))
    elif kind==1:
        for k in range(15): u=k/14; x=rng.normal(0,.27*(1-.55*u)); z=rng.normal(0,.14); r=rng.uniform(.17,.25)*(1-.28*u); B.append((x+.10*u*(1 if s==4 else -1),.09+u*.46,z,r,0))
        for k in range(6): x=rng.choice([-1,1])*rng.uniform(.25,.66); r=rng.uniform(.10,.17); B.append((x,r*.5,rng.normal(0,.12),r,0))
    else:
        for k in range(12): x=rng.uniform(-.72,.72); r=rng.uniform(.06,.15)*(1-.4*abs(x)); B.append((x,.27+rng.normal(0,.06),rng.normal(0,.10),r,0))
    for gen in (1,2):
        for (x,y,z,r,q) in [b for b in B if b[4]==gen-1]:
            for k in range(4 if gen==1 else 2): d=rng.normal(size=3); d[1]=abs(d[1])*1.1+.15; d/=np.linalg.norm(d); rr=r*rng.uniform(.38,.62); B.append((x+d[0]*r*.86,y+d[1]*r*.86,z+d[2]*r*.86,rr,gen))
    ax=(np.arange(X)+.5)*DX-1; ay=(np.arange(Y)+.5)*DX-.258; az=(np.arange(Z)+.5)*DX-Z*DX/2; F=np.full((Y,Z,X),-.20,np.float32)      # 絵のまん中 = 底から .30 の高さ
    for (x,y,z,r,q) in B:
        R=r+.20; i=[np.searchsorted(a,(c-R,c+R)) for a,c in((ay,y),(az,z),(ax,x))]; sl=tuple(slice(*k) for k in i); d=np.sqrt(((ay[sl[0]]-y)**2)[:,None,None]+((az[sl[1]]-z)**2)[None,:,None]+((ax[sl[2]]-x)**2)[None,None,:]); F[sl]=np.maximum(F[sl],(r-d).astype(np.float32))
    G=np.stack(np.broadcast_arrays(ay[:,None,None],az[None,:,None],ax[None,None,:])).astype(np.float32); m=(F>-.17)&(G[0]>-.03); P=G[:,m]; f=F[m]; o=np.array([.31*s,.17,.53])[:,None].astype(np.float32)
    def n(q,k): return map_coordinates(N,(q*k+o*k)*128,order=1,mode='grid-wrap')-.45
    w1=n(P,.62); w2=n(P[[1,2,0]],.80); Q=P+np.stack([w1*.10,w2*.22,w1*.22]); up=np.clip(P[0]/.22,0,1)      # 流れで、かたまりをゆがめる
    # 種の絵は、ますとますの境が平らな面になる。そのままだと、かたまりの端が、まっすぐ切れて見える所ができるので、なめらかな流れ（大・中・小）で、境を曲げる
    g3=np.random.default_rng(77); S3=[gaussian_filter(g3.normal(size=(96,)*3),4,mode='wrap').astype(np.float32) for _ in range(3)]; S3=[a/a.std() for a in S3]
    def sn(i,k,o3): return map_coordinates(S3[i],(P*k+o3)*96,order=1,mode='grid-wrap')
    for k3,h3 in ((.34,.052),(.85,.026),(2.1,.011)): Q=Q+np.stack([sn(0,k3,.13*s+k3),sn(1,k3,.41*s+k3),sn(2,k3,.29*s+k3)])*h3
    if kind<2:      # 5 番は、端が四角い箱に見えたので、端へ行くほど背を低くする（f=f-(…) の所）
        a1,a2,a3,a4=n(Q,1.1),n(Q,2.5),n(Q,5.6),n(Q,12.5); sg=.35+.65*up; fl=.17*a1+.105*a2+(.058*a3+.030*a4)*sg-(1-up)*.030*np.abs(a3)*2; f=f+fl; f=f-(np.clip((np.abs(P[2]+.05*w1)-.44)/.36,0,1)**1.5*np.clip((P[0]+.03)/.20,0,1.3)*.34 if s==5 else 0); k=.030+.055*(1-up)+.05*np.clip(w2*3,0,1); rho=np.clip(f/k,0,1); rho=rho*rho*(3-2*rho)*(.45+.55*up); rho*=np.clip((P[0]+.02+.05*a2)/.06,0,1)
    else:
        Q2=Q*np.array([1.9,1.0,.50])[:,None].astype(np.float32); f=f*.9+.34*n(Q2,1.2)+.20*n(Q2,2.7)+.11*n(Q2,6.1)+.06*n(Q2,13.); rho=np.clip((f+.015)/.15,0,1)**1.5*.16
    D=np.zeros_like(F); D[m]=rho; ed=np.minimum(np.clip((1-np.abs(ax))/.06,0,1)[None,None],np.minimum(np.clip((ay[-1]-ay)/.05,0,1)[:,None,None],np.clip((az[-1]-np.abs(az))/.05,0,1)[None,:,None])); D*=ed.astype(np.float32)
    out=[]; SG=34.; ce=.5*(np.array(D.shape)-1)
    for v in VIEW:
        if v: a=np.radians(-v); M=np.array([[np.cos(a),np.sin(a),0],[-np.sin(a),np.cos(a),0],[0,0,1]]); q=affine_transform(D,M,offset=ce-M@ce,order=1,output=np.float32)
        else: q=D
        t=q*SG*DX
        def hikari(ax_,rev):      # 何度もはね返る光を、うすい膜の重ねで近づける
            c=np.flip(np.cumsum(np.flip(t,ax_),ax_),ax_) if rev else np.cumsum(t,ax_); c=c-t*.5; return (np.exp(-c)+.72*np.exp(-c*.30)+.52*np.exp(-c*.085)+.30*np.exp(-c*.022))/2.54
        cz=np.cumsum(t,1); w=np.exp(-(cz-t))*(1-np.exp(-t)); al=1-np.exp(-cz[:,-1]); wl=[w]; im=[]
        for axn,rev in ((2,1),(0,1),(1,0),(2,0),(0,0),(1,1)): im.append((w*hikari(axn,rev)).sum(1)/np.maximum(al,1e-4))      # 右・上・手前・左・下・奥 から来る光
        out.append(np.stack(im+[al],-1)[::-1].astype(np.float32))
    np.save(f'/tmp/kumo/{s}.npy',np.stack(out)); print(s,'済',[round(float(o[...,6].mean()),2) for o in out],[round(float((o[...,i]*o[...,6]).sum()/o[...,6].sum()),2) for o in out[1:2] for i in range(6)]); sys.exit()
from PIL import Image
W,H=512,288; A=np.zeros((6*H,4*W,7),np.float32)
def umeru(c,a):
    o=c*a[...,None]; r=o.copy(); rw=a.copy()
    for s in (2,4,8,16,32,64,128): g=gaussian_filter(o,(s,s,0)); gw=gaussian_filter(a,s); m=rw<.03; r=np.where(m[...,None],g,r); rw=np.where(m,gw,rw)
    return r/np.maximum(rw,1e-7)[...,None]
for s in range(8):
    q=np.load(f'/tmp/kumo/{s}.npy')
    for e in range(3):
        im=q[e].copy(); hh,ww=im.shape[:2]; fy=np.clip(np.minimum(np.arange(hh)+.5,hh-np.arange(hh)-.5)/(hh*.10),0,1); fx=np.clip(np.minimum(np.arange(ww)+.5,ww-np.arange(ww)-.5)/(ww*.04),0,1); im[...,6]*=(fy*fy*(3-2*fy))[:,None]*(fx*fx*(3-2*fx))[None] if (s,e)==(5,0) else 1; al=im[...,6]; c=umeru(im[...,:6],al); z=np.concatenate([c,al[...,None]],-1); z=np.stack([np.asarray(Image.fromarray(z[...,i]).resize((W-8,H-8),3)) for i in range(7)],-1); r=(5-(e*2+s//4))*H; A[r+4:r+H-4,s%4*W+4:s%4*W+W-4]=z
def kaku(n,x,q): Image.fromarray((np.clip(x,0,1)*255+.5).astype(np.uint8)).save('pack/'+n,quality=q,subsampling=0,optimize=True); print(n,os.path.getsize('pack/'+n)//1024,'KB')
kaku('kumo_a.jpg',A[...,[0,1,2]],84); kaku('kumo_b.jpg',A[...,[3,4,5]],84); kaku('kumo_c.jpg',A[...,6],86)
N=np.load('/tmp/kumo/n.npy'); i=np.arange(512)/4; yy,xx=np.meshgrid(i,i,indexing='ij'); d=sum(a*map_coordinates(N,[np.full(yy.shape,z),yy*f,xx*f],order=1,mode='grid-wrap') for f,a,z in((1,.5,10),(2,.3,40),(4,.2,77))); d=(d-d.min())/(d.max()-d.min()); kaku('kumo_d.jpg',d,80)
sun=np.array([1.,.80,.58])*2.3; sky=np.array([.34,.46,.66]); a=A[...,6:7]; L=(A[...,0:1]*.55+A[...,1:2]*.18+A[...,2:3]*.27)*sun+(A[...,1:2]*.6+A[...,4:5]*.4)*sky*.7; bg=np.array([.24,.38,.60]); x=L*a+bg*(1-a); x=x/(x+.9)*1.6; Image.fromarray((np.clip(x,0,1)**(1/2.2)*255).astype(np.uint8)).save('/tmp/w/kumo.jpg',quality=92)
