# siro.py : 城の部品。どの部品も Area に足す。長さは m。z+ が北（奥）、y 上
import numpy as np, json, tpk
from area import Area; from kit import *
TI=json.load(open(tpk.RAW+'ktiles.json')); GOLD=(1.15,.95,.62); DARK=(.62,.60,.72)
def V(*a): return np.array(a,float)
def brk(L,t,c,off=0.):
    """0〜L を、絵の切れ目（t ごと）と、細かさ c で区切る → [(a,b,絵の中の始まり,終わり)]"""
    e=[0.]; k=np.floor(off/t)+1
    while k*t-off<L-1e-6: e.append(k*t-off); k+=1
    e.append(L); R=[]
    for a,b in zip(e[:-1],e[1:]):
        if b-a<1e-6: continue
        n=max(1,int(np.ceil((b-a)/c-1e-6)))
        for i in range(n): p,q=a+(b-a)*i/n,a+(b-a)*(i+1)/n; f=np.floor((a+b)/2/t+off/t); R.append((p,q,(p+off)/t-f,(q+off)/t-f))
    return R
def patch(M,S,W,H,tile,tw,th,cu=1.6,cv=1.6,off=(0,0),out=None,rot=False,ur=(0,1),vr=(0,1),col=(1,1,1),ex=0,gl=0,keep=None,colf=None):
    """S(u m, v m) → 点。W×H m の面に、tw×th m の絵をくり返して貼る。out = 表の向き"""
    A=np.array([(a,b,c,d,p,q,r,s) for a,b,c,d in brk(W,tw,cu,off[0]) for p,q,r,s in brk(H,th,cv,off[1])]); 
    if keep is not None: A=A[keep((A[:,0]+A[:,1])/2,(A[:,4]+A[:,5])/2)]
    if not len(A): return
    u=A[:,[0,1,1,0]].ravel(); v=A[:,[4,4,5,5]].ravel(); tu=A[:,[2,3,3,2]].ravel(); tv=A[:,[6,6,7,7]].ravel(); P=np.asarray(S(u,v)); e=.02; du=np.asarray(S(u+e,v))-np.asarray(S(u-e,v)); dv=np.asarray(S(u,v+e))-np.asarray(S(u,v-e)); N=nz(np.cross(du,dv)); 
    if out is not None: o=np.asarray(out,float); sg=np.sign((N*o).sum(-1)); N=N*np.where(sg==0,1,sg)[:,None]
    if rot: tu,tv=tv,tu
    U=M.uv(tile,ur[0]+(ur[1]-ur[0])*tu,vr[0]+(vr[1]-vr[0])*tv); k=np.arange(len(A))*4; F=np.concatenate([np.stack([k,k+1,k+2],1),np.stack([k,k+2,k+3],1)]); g=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); w=(g*N[F[:,0]]).sum(1)<0; F[w]=F[w][:,::-1]; F=F[np.linalg.norm(g,axis=1)>1e-7]
    c=np.asarray(col,float); 
    if colf is not None: c=c*colf(P,N)
    M.raw(P,N,U,F,c,sway=gl,ex=ex)
def floor(M,x0,z0,x1,z1,y=0,tile='jari',t=2.6,cell=1.4,gl=0,col=(1,1,1),keep=None,rot=False,th=None,off=None):
    o=off or (x0%t,z0%(th or t)); patch(M,lambda u,v:np.stack([x0+u,np.full_like(u,y),z0+v],-1),x1-x0,z1-z0,tile,t,th or t,cell,cell,o,(0,1,0),rot,col=col,gl=gl,keep=keep)
def soto(M,x0,z0,x1,z1,sides='SEW',w=9.,y=-.03,k=.62):
    """部屋の外の入側（いりがわ）の床。壁を消して外から見るときに、まっ黒にならないように。外へ行くほど闇にしずむ"""
    n=5; e=[w*i/n for i in range(n+1)]
    for i in range(n):
        a,b=e[i],e[i+1]; c=k*(1-i/n)**1.5; col=(c,c*.94,c*1.05); r=[]
        if 'S' in sides: r.append((x0-(b if 'W' in sides else 0),z0-b,x1+(b if 'E' in sides else 0),z0-a))
        if 'N' in sides: r.append((x0-(b if 'W' in sides else 0),z1+a,x1+(b if 'E' in sides else 0),z1+b))
        if 'W' in sides: r.append((x0-b,z0-(a if 'S' in sides else 0),x0-a,z1+(a if 'N' in sides else 0)))
        if 'E' in sides: r.append((x1+a,z0-(a if 'S' in sides else 0),x1+b,z1+(a if 'N' in sides else 0)))
        for q in r: floor(M,*q,y,'ita',2.4,2.4,gl=.3*(1-i/n),col=col,th=1.2)
def slope(M,x0,z0,x1,z1,y0,y1,ax,tile='shiki',t=2.,cell=1.4,col=(1,1,1),gl=0):
    f=lambda u,v:np.stack([x0+u,y0+(y1-y0)*(u/(x1-x0) if ax=='x' else v/(z1-z0)),z0+v],-1); patch(M,f,x1-x0,z1-z0,tile,t,t,cell,cell,(0,0),(0,1,0),col=col,gl=gl)
def wall(M,a,b,y0,y1,tile='kabe',tw=2.,th=None,out=None,cell=1.6,col=(1,1,1),ex=0,off=(0,0),cv=None,gl=0,**k):
    """a=(x,z) から b へ。表は進む向きの左（out で決めてもよい）"""
    a,b=V(*a),V(*b); L=np.linalg.norm(b-a); d=(b-a)/L; o=V(-d[1],0,d[0]) if out is None else V(out[0],0,out[1]); patch(M,lambda u,v:np.stack([a[0]+d[0]*u,y0+v,a[1]+d[1]*u],-1),L,y1-y0,tile,tw,th or tw,cell,cv or cell,off,o,col=col,ex=ex,gl=gl,**k); return L
def post(M,x,z,y0,y1,w=.3,tile='hashira',col=(1,1,1),d=None):
    h=y1-y0; n=max(1,int(round(h/2.2))); 
    for i in range(n): M.box((x,y0+h*(i+.5)/n,z),(w,h/n,d or w),tile,col=col,faces=[(0,-1),(0,1),(2,-1),(2,1)]+([(1,1)] if i==n-1 else []),uvb=(0,0,1,min(1,h/n/2.6)))
def beam(M,a,b,y,w=.24,h=.3,tile='keta',col=(1,1,1),step=2.4,ex=0):
    a,b=V(*a),V(*b); L=np.linalg.norm(b-a); d=(b-a)/L; R=ry(np.arctan2(-d[1],d[0])); n=max(1,int(round(L/step)))
    for i in range(n): c=a+(b-a)*(i+.5)/n; M.box((c[0],y,c[1]),(L/n+.002,h,w),tile,R=R,col=col,ex=ex,faces=[(1,-1),(1,1),(2,-1),(2,1)]+([(0,-1)] if i==0 else [])+([(0,1)] if i==n-1 else []))
def ishigaki(A,pts,h,batter=.32,out=1,closed=False,y=0,cap=.7,M=None,block=True,tile=3.2,thick=1.6,capside=None):
    """石垣。pts = 足もとの線（表は進む向きの左、out=-1 で右）。上へ行くほど反り返る（武者返し）"""
    M=M or A.m(0); P=[V(*p) for p in pts]; n=len(P); seg=[(P[i],P[(i+1)%n]) for i in range(n if closed else n-1)]; dirs=[nz(b-a) for a,b in seg]; nor=[V(-d[1],d[0])*out for d in dirs]
    def corner(i,k):  # i 番の点での、内がわへ下がる向き（角は二つの面の合わせ目）
        a=nor[(i-1)%len(nor)] if (closed or i>0) else None; b=nor[i%len(nor)] if (closed or i<len(nor)) else None
        if a is None: return -b
        if b is None: return -a
        m=nz(a+b); return -m/max(.3,(m*a).sum())
    prof=lambda v:(1-(1-np.clip(v,0,1))**1.75)*batter*h*.62
    for i,(a,b) in enumerate(seg):
        ca,cb=corner(i,0),corner((i+1)%n if closed else i+1,0); L=np.linalg.norm(b-a); 
        def S(u,v,a=a,b=b,ca=ca,cb=cb,L=L): t=(u/L)[:,None]; q=prof(v/h)[:,None]; xz=(a+ca*q)*(1-t)+(b+cb*q)*t; return np.stack([xz[:,0],y+v,xz[:,1]],-1)
        patch(M,S,L,h,'ishi',tile,tile,1.6,1.3,((i*.77)%tile,0),(nor[i][0],0.15,nor[i][1]))
        if cap:
            q=prof(np.array([1.]))[0]; a2,b2=a+ca*q,b+cb*q
            def T(u,v,a2=a2,b2=b2,ca=ca,cb=cb,L=L): t=(u/L)[:,None]; xz=(a2+ca*v[:,None])*(1-t)+(b2+cb*v[:,None])*t; return np.stack([xz[:,0],np.full(len(u),y+h),xz[:,1]],-1)
            patch(M,T,L,cap,'shiki',2.,2.,1.6,2,(0,0),(0,1,0))
        if block: q=-nor[i]; A.poly([a+nor[i]*.0,b+nor[i]*.0,b+cb*(thick+.6),a+ca*(thick+.6)])
    # 角の算木積み
    for i in range(n):
        if not closed and i in (0,n-1): continue
        a,b=nor[(i-1)%len(nor)],nor[i%len(nor)]; 
        if abs(a[0]*b[1]-a[1]*b[0])<.2: continue
        cv=(dirs[(i-1)%len(dirs)][0]*dirs[i%len(dirs)][1]-dirs[(i-1)%len(dirs)][1]*dirs[i%len(dirs)][0])*out
        if cv>0: continue   # 入りすみ
        c=corner(i,0); k=max(3,int(h/.62)); da,db=-dirs[(i-1)%len(dirs)],dirs[i%len(dirs)]
        for j in range(k):
            v=(j+.5)/k; q=prof(v); o=P[i]+c*q; la,lb=(1.25,.62) if j%2 else (.62,1.25); ctr=o+da*la/2+db*lb/2-c*.05; R=ry(np.arctan2(-db[1],db[0])); sh=.94+.12*((j*7+i*3)%5)/4
            M.box((ctr[0],y+h*v,ctr[1]),(lb+.1,h/k*.97,la+.1),'ishi',R=R,col=(1.14*sh,1.12*sh,1.10*sh),uvb=((j%3)*.31+.02,.03,(j%3)*.31+.30,.15))
def lantern(A,x,z,y=0,k=1.,h=1.9,on=True):
    """石灯籠"""
    M=A.m(0); s=h/1.9; M.box((x,y+.12*s,z),(.72*s,.24*s,.72*s),'iwa'); M.tube([(x,y+.2*s,z),(x,y+1.*s,z)],[.17*s,.14*s],8,'iwa',caps=False); M.box((x,y+1.08*s,z),(.56*s,.16*s,.56*s),'iwa',taper=(1.15,1.15)); 
    for a in (0,1,2,3): R=ry(a*np.pi/2); M.box(V(x,y+1.32*s,z)+R@V(0,0,.17*s),(.30*s,.30*s,.03*s),'andon',R=R,ex=1 if on else 0,col=(1.1,1.0,.86)); M.box(V(x,y+1.32*s,z)+R@V(.18*s,0,.18*s),(.07*s,.34*s,.07*s),'iwa',R=R)
    M.tube([(x,y+1.48*s,z),(x,y+1.62*s,z),(x,y+1.78*s,z)],[.50*s,.26*s,.09*s],6,'iwa'); M.ball((x,y+1.84*s,z),.09*s,6,4,'iwa'); A.disc(x,z,.42*s)
    if on: A.lamp((x,y+1.32*s,z),(1.,.62,.26),8.*s,1.15*k)
def kagari(A,x,z,y=0,k=1.,h=1.55):
    """篝火：三本足の鉄かごと、まき。炎は Fx が描く（spots 'fire*'）"""
    M=A.m(0)
    for a in range(3): t=a/3*2*np.pi+.4; M.tube([(x+np.cos(t)*.42,y,z+np.sin(t)*.42),(x-np.cos(t)*.10,y+h*.80,z-np.sin(t)*.10)],.028,5,'tetsu',caps=False)
    M.tube([(x,y+h*.72,z),(x,y+h*.80,z),(x,y+h,z)],[.12,.26,.36],8,'tetsu',caps=False); M.ball((x,y+h*.92,z),(.30,.16,.30),8,4,'koge',ex=.8)
    for a in range(4): t=a*1.7; M.box((x+np.cos(t)*.07,y+h*1.02,z+np.sin(t)*.07),(.08,.08,.52),'koge',R=ry(t)@rx(.5),ex=.5)
    A.lamp((x,y+h+.45,z),(1.05,.56,.20),14.,1.6*k); A.disc(x,z,.5); A.fires=getattr(A,'fires',[]); A.fires.append((round(x,2),round(y+h+.05,2),round(z,2),1.))
def andon(A,x,z,y=0,k=1.,h=.9,w=.34):
    M=A.m(0); M.box((x,y+.04,z),(w*1.3,.08,w*1.3),'urushi'); M.box((x,y+.08+h/2,z),(w,h,w),'andon',ex=1,col=(1.08,1.,.9),faces=[(0,-1),(0,1),(2,-1),(2,1)]); M.box((x,y+h+.1,z),(w*1.16,.06,w*1.16),'urushi'); A.lamp((x,y+h*.7,z),(1.,.66,.32),8.,1.1*k); A.disc(x,z,w*.7)
def chochin(A,p,r=.24,h=.62,k=1.,R=8.5,sway=2.2,id='cho'):
    """つり提灯（ゆれる）"""
    p=V(*p); M=A.prop(id,'',0,pivot=p,axis=(.7,0,.7),sway=sway); c=p-V(0,.22+h/2,0); M.tube([c-V(0,h/2,0),c-V(0,h*.32,0),c,c+V(0,h*.32,0),c+V(0,h/2,0)],[r*.62,r*.96,r,r*.96,r*.62],12,'chochin',ex=1,caps=False,col=(1.1,1.,.92)); M.box(c+V(0,h/2+.03,0),(r*1.4,.07,r*1.4),'urushi'); M.box(c-V(0,h/2+.03,0),(r*1.4,.07,r*1.4),'urushi'); M.box(p-V(0,.10,0),(.02,.22,.02),'urushi'); A.lamp(c,(1.,.60,.26),R,1.05*k)
def maku(A,a,b,y,h=1.7,sag=.16,out=None):
    """幔幕。紋は折り鶴"""
    a,b=V(*a),V(*b); L=np.linalg.norm(b-a); d=(b-a)/L; nn=V(-d[1],d[0]); M=A.m(4,'maku')
    def S(u,v): t=u/L; s=np.sin(t*np.pi*max(2,round(L/1.7))); w=1-v/h; return np.stack([a[0]+d[0]*u+nn[0]*s*.13*w,y-h+v-sag*np.abs(np.sin(t*np.pi*max(1,round(L/3.4))))*(v/h*.5+.5)+.0*u,a[1]+d[1]*u+nn[1]*s*.13*w],-1)
    A_=[]; n0=M.n; patch(M,S,L,h,'maku',3.4,h,.45,h/4,(0,0),(nn[0],0,nn[1]),col=(1,1,1)); 
    q=M.v[-1]; q[:,13]=np.clip((y-q[:,1])/h,0,1)*.10
def sky(A,tile='sora',r=300,col=(1.25,1.25,1.25),top=.62,ship=True,yama=None,ki=True,y=0,bot=-.06):
    M=A.m(2); n=48; R=[]; 
    for j,(e,v) in enumerate(((bot,0),(.02,.06),(.10,.24),(.22,.46),(.40,.72),(.70,.93),(1.15,1.))):
        a=np.arange(n)/n*2*np.pi; R.append(np.stack([np.sin(a)*np.cos(e)*r,np.full(n,np.sin(e)*r+y),np.cos(a)*np.cos(e)*r],-1))
    G=np.array(R); M.grid(G,tile,rep=4,vr=np.array([0,.06,.24,.46,.72,.93,1.]),closed=True,out=-1,col=col); q=M.v[-1]; q[:,3:6]=nz(q[:,:3]-V(0,y,0)); M.fan(G[-1],(0,np.sin(1.35)*r+y,0),tile,col=tuple(V(*col)*.94),uvr=.0); q=M.v[-1]; q[:,10:12]=M.uv(tile,np.full(len(q),.5),np.full(len(q),.995)); q[:,3:6]=V(0,1,0); f=M.f[-1]; M.f[-1]=f[:,::-1] if True else f
def farland(A,y=-2.7,r0=60,r1=200,col=(.34,.36,.50),tile='koke'):
    M=A.m(0,'far0'); A.nocast.add('far0'); a=np.arange(36)/36*2*np.pi; G=np.array([np.stack([np.sin(a)*r,np.full(36,y),np.cos(a)*r],-1) for r in (r0,(r0+r1)/2,r1)]); M.grid(G,tile,36,closed=True,N=np.broadcast_to(V(0,1,0),(3,36,3)).copy(),col=col)
def jimen(A,R,y=-.03,tile='koke',t=6.,cell=6.,col=(.50,.54,.74),key='far_j'):
    """塀や石垣の外の地面。壁を消して外から見た時や、角のすきまから、何も無い所や空の底が見えないように敷く。R = [x0,z0,x1,z1] のならび。
    光の焼きつけの、かげのもとには数えない（場所の中の明るさは変わらない）"""
    M=A.m(0,key); A.nocast.add(key)
    for q in R: floor(M,*q,y,tile,t,cell,col=col)
    return M
def dote(A,a,b,out,h,w,y=-.1,batter=.22,H=None,ends=(),col=(.80,.80,.94),key='far_j'):
    """石垣のうしろの、石のかたまり（上の面と、うしろの面）。a→b = 足もとの線、out = 石垣の表の向き、h = てっぺんの高さ、w = 厚み、batter・H = 石垣のそり（ishigaki と同じ数）。
    ends = 線の上の所（m）。そこに切り口の面を立てる。壁を消して外から見た時に、石垣が紙のように薄く見えないようにする（ふだんは石垣の中で、見えない）"""
    M=A.m(0,key); A.nocast.add(key); a,b,o=V(*a),V(*b),nz(V(*out)); L=np.linalg.norm(b-a); d=(b-a)/L; H=H or h-y; prof=lambda v:(1-(1-np.clip(v,0,1))**1.75)*batter*H*.62; top=prof(1.)+.04
    wall(M,a-o*w,b-o*w,y,h,'ishi',3.2,3.2,-o,4.,col); patch(M,lambda u,v:np.stack([a[0]+d[0]*u-o[0]*(top+v),np.full_like(u,h-.02),a[1]+d[1]*u-o[1]*(top+v)],-1),L,w-top,'koke',6.,6.,6.,6.,(0,0),(0,1,0),col=(.5,.54,.74))
    for s,sg in ends:
        c=a+d*s; S=lambda u,v: (lambda q: np.stack([c[0]-o[0]*q,y+v,c[1]-o[1]*q],-1))((prof((y+v-(h-H))/H)+.03)*(1-u/w)+u); patch(M,S,w,h-y,'ishi',3.2,3.2,1.6,1.3,(0,0),(d[0]*sg,0,d[1]*sg),col=col)
def fuchi(A,x0,z0,x1,z1,keep,t,cell,h,y=0,tile='iwa',col=(.86,.88,1.12),key='far_j'):
    """床の穴（池）のふちの、立ち上がり。floor(…, t, cell, keep=…) と同じ数を渡すと、残した床と穴のさかいに、穴へ向いた面を立てる（床の下が見えないように）"""
    M=A.m(0,key); A.nocast.add(key); U=[q[:2] for q in brk(x1-x0,t,cell,x0%t)]; W=[q[:2] for q in brk(z1-z0,t,cell,z0%t)]; K=np.array([[bool(np.all(keep(np.array([(a+b)/2]),np.array([(p+q)/2])))) for p,q in W] for a,b in U])
    for i,(a,b) in enumerate(U):
        for j,(p,q) in enumerate(W):
            for d,e in ((1,0),(-1,0),(0,1),(0,-1)):
                if K[i,j] or not (0<=i+d<len(U) and 0<=j+e<len(W)) or not K[i+d,j+e]: continue
                A0,B0=((x0+(b if d>0 else a),z0+p),(x0+(b if d>0 else a),z0+q)) if d else ((x0+a,z0+(q if e>0 else p)),(x0+b,z0+(q if e>0 else p))); wall(M,A0,B0,y-h,y,tile,3.,1.2,(-d,-e),cell,col)
def board(A,tile,az,dist,w,h,y,col=(1,1,1),bend=0,rep=1,mode=4,key='far',taper=0):
    """遠くの切りぬき絵（桜島・城山の木）。az = 方角（度、0 = 北, 90 = 東）"""
    if bend and not taper and abs(w*rep/(2*np.pi*dist)-1)<.03: w=2*np.pi*dist/rep      # ぐるりと一周する時は、つぎ目がぴたりと合う幅に
    M=A.m(mode,key); n=max(1,int(w/(15 if taper else 40))); a0=az*D
    for k in range(rep):
        G=[]; 
        for j in (0,1):
            r=[]
            for i in range(n+1): s=(k+i/n)*w-w*rep/2; a=a0+s/dist if bend else a0; q=(k+i/n)/rep*2-1; hh=h*(1-abs(q)**taper*.97) if taper else h; r.append((np.sin(a)*dist+(0 if bend else np.cos(a0)*s),y+j*hh,np.cos(a)*dist-(0 if bend else np.sin(a0)*s)))
            G.append(r)
        M.grid(np.array(G,float),tile,1,out=V(-np.sin(a0),0,-np.cos(a0)),col=col,sway=0)
# ==================== 屋根 ====================
def roof(M,cx,cz,a,b,y,h,axis='x',g=.55,up=.55,curve=.45,tile=1.5,ov=1.3,ridge=True,orn=None,gable='ita',under=True,cell=1.7,col=(1,1,1),thick=.26,irimoya=True,Mc=None):
    """入母屋の本瓦の屋根。a,b = 軒先までの半分の長さ（棟の向き・その横）。y = 軒の高さ, h = 棟までの高さ。g = 妻が始まる割合"""
    if axis=='x': W=lambda s,Y,d: np.stack([cx+s,Y,cz+d],-1)
    else: W=lambda s,Y,d: np.stack([cx+d,Y,cz-s],-1)
    vec=lambda s,Y,d:(np.array(W(np.float64(s),np.float64(Y),np.float64(d)))-V(cx,0,cz))
    Yt=lambda t:h*((1-curve)*t+curve*t*t); lift=lambda q,t:up*np.clip((np.abs(q)-.45)/.55,0,1)**2.2*(1-t)**1.6; Ls=np.hypot(b,h)*1.02
    if not irimoya: g=1e-6
    xe=lambda t:np.where(t<=g+1e-9,a-b*t,a-b*g+.38 if irimoya else a)
    def side(xf,S,L,t1,sgn,t0=0.):
        """xf(t) = 半分の幅。S(s,t)"""
        A=[(p,q,c,d,r,s,u,v) for p,q,c,d in brk(2*L,tile,cell) for r,s,u,v in brk(Ls*(t1-t0),tile,cell,(Ls*t0)%tile)]; A=np.array(A); s=A[:,[0,1,1,0]]-L; t=A[:,[4,4,5,5]]/Ls+t0; e=xf(np.clip(t,t0+(1e-6 if t0>0 else 0),t1)); s2=np.clip(s,-e,e); w=np.abs(s2[:,1]-s2[:,0])+np.abs(s2[:,2]-s2[:,3])>1e-4; A,s,t,s2=A[w],s[w],t[w],s2[w]; tu=(s2-(A[:,0]-L)[:,None])/tile+A[:,2][:,None]; tv=A[:,[6,6,7,7]]; s2r,tr=s2.ravel(),t.ravel(); P=S(s2r,tr); E=.03; dx=S(s2r+E,tr)-S(s2r-E,tr); dy=S(s2r,np.minimum(tr+E,1))-S(s2r,np.maximum(tr-E,0)); N=nz(np.cross(dx,dy)); N*=np.where(N[:,1]<0,-1,1)[:,None]; U=M.uv('kawara',tu.ravel(),1-tv.ravel()); k=np.arange(len(A))*4; F=np.concatenate([np.stack([k,k+1,k+2],1),np.stack([k,k+2,k+3],1)]); G=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); bad=(G*N[F[:,0]]).sum(1)<0; F[bad]=F[bad][:,::-1]; F=F[np.linalg.norm(G,axis=1)>1e-5]; M.raw(P,N,U,F,col)
    fr=lambda sg:(lambda s,t:W(s,y+Yt(t)+lift(s/a,t),sg*b*(1-t))); en=lambda sg:(lambda d,t:W(sg*(a-b*t),y+Yt(t)+lift(d/b,t),d))
    for sg in (1,-1):
        if irimoya: side(lambda t:a-b*t,fr(sg),a,g,sg); side(lambda t:np.full_like(t,a-b*g+.38),fr(sg),a,1.,sg,g); side(lambda t:b*(1-t),en(sg),b,g,sg)
        else: side(lambda t:np.full_like(t,a),fr(sg),a,1.,sg)
    # 軒先のかわら・軒うら
    n1=max(2,int(a/1.1)*2); n2=max(2,int(b/1.1)*2)
    for sg in (1,-1):
        for (L,n,Sf,oN) in ((a,n1,fr(sg),vec(0,0,sg)),(b,n2,en(sg),vec(sg,0,0))) if irimoya else ((a,n1,fr(sg),vec(0,0,sg)),):
            for i in range(n):
                s=np.array([-L+2*L*i/n,-L+2*L*(i+1)/n]); P=Sf(s,np.zeros(2)); Q=P-V(0,thick,0); M.grid(np.array([Q,P]),'noki',1,out=oN,col=col)
                if under:
                    inn=np.clip(s/L,-1,1)*(L-ov*1.0); R_=Sf(s,np.zeros(2)); base=np.array([(W(inn[j],y-thick*.2+.30,sg*(b-ov)) if L is a and np.allclose(oN,vec(0,0,sg)) else W(sg*(a-ov),y-thick*.2+.30,inn[j])) for j in (0,1)]); M.grid(np.array([Q,base]),'ita',1,out=V(0,-1,0),col=(.62,.58,.62))
    if under and irimoya: c0,c1=W(-(a-ov),0,-(b-ov)),W(a-ov,0,b-ov); lo,hi=np.minimum(c0,c1),np.maximum(c0,c1); ceil_(M,lo[0],lo[2],hi[0],hi[2],y-thick*.2+.30,'ita',2.4,2.4,(.55,.50,.54))
    if irimoya:
        for sg in (1,-1):   # 妻
            xs=sg*(a-b*g-.18); big_=b*(1-g); tsuma(M,lambda d,yy,e,xs=xs,sg=sg:np.array(W(xs+sg*e,yy,d),float),tuple(vec(sg,0,0)),lambda t:y+Yt(g+(1-g)*t),big_,gap=.54,h0=.05,cell=.5 if big_<4 else .7,fit=1. if big_>2.4 else .8,g=min(1.,.32*h*(1-g)+.34),n=6)
        for sg in (1,-1):   # 隅棟
            for dd in (1,-1): T=np.linspace(0,g,6); p=np.array([W(sg*(a-b*t),y+Yt(t)+lift(1,t)+.12,dd*b*(1-t)) for t in T]); p[0]+=vec(sg*.10,.10,dd*.10); M.tube(p,[.20]+[.15]*5,6,'urushi',col=(1.6,1.6,1.9)); M.ball(p[0]+V(0,.10,0),.22,6,4,'urushi',col=(1.7,1.7,2.0))
    if ridge:
        R0=(a-b*g+.44 if irimoya else a); n=max(1,int(2*R0/1.5)); top=y+h
        for i in range(n):
            s0,s1=-R0+2*R0*i/n,-R0+2*R0*(i+1)/n
            for sg in (1,-1): lo=np.array([W(s,top-.12,sg*.24) for s in (s0,s1)]); hi=np.array([W(s,top+.52,sg*.16) for s in (s0,s1)]); M.grid(np.array([lo,hi]),'noki',1,out=vec(0,0,sg),col=col)
        M.tube([W(-R0,top+.56,0),W(0,top+.50,0),W(R0,top+.56,0)],.19,8,'urushi',col=(1.7,1.7,2.0))
        for sg in (1,-1):
            oni(M,W(sg*(R0+.02),top+.34,0),vec(sg,0,0),1.0 if h>1.6 else .72); 
            if orn=='shachi': shachi(M,W(sg*(R0-.45),top+.62,0),vec(-sg,0,0))
def loft(M,P,rw,rh,side,tile,n=10,rep=2,vr=(1,0),arc=None,**k):
    """よこの向き side が変わらない、だ円の筒。P = 中心の道, rw = 横の半分, rh = たての半分。arc = (始め,終わり) 角度（0 = 横, 90 = 背）"""
    P=np.asarray(P,float); T=nz(np.gradient(P,axis=0)); s=nz(side); U=nz(np.cross(T,s)); U*=np.sign((U*np.array(k.pop('up',(0,1,0)))).sum(1).mean() or 1); rw=np.broadcast_to(rw,(len(P),)); rh=np.broadcast_to(rh,(len(P),)); a=np.arange(n)/n*2*np.pi if arc is None else np.radians(np.linspace(arc[0],arc[1],n)); G=P[:,None]+s*np.cos(a)[None,:,None]*rw[:,None,None]+U[:,None]*np.sin(a)[None,:,None]*rh[:,None,None]
    N=nz(s*(np.cos(a)[None,:,None]/np.maximum(rw,1e-3)[:,None,None])+U[:,None]*(np.sin(a)[None,:,None]/np.maximum(rh,1e-3)[:,None,None])); M.grid(G,tile,rep,vr,closed=arc is None,N=N,**k); return G,U
def blade(M,root,tip,w0,w1,face,tile='hire',bend=(0,0,0),n=4,ur=(0,1),thick=.0,**k):
    """ひれ・角のうすい板。表とうら"""
    root,tip=V(*root),V(*tip); d=tip-root; q=nz(np.cross(d,face)); t=np.linspace(0,1,n+1)[:,None]; c=root+d*t+V(*bend)*(t*(1-t)*4); w=(w0*(1-t)+w1*t)/2+(np.sin(np.pi*t)*w0*.12); G=np.stack([c-q*w,c+q*w],1)
    for sg in (1,-1): M.grid(G+nz(face)*sg*.006,tile,1,ur=ur,out=np.asarray(face,float)*sg,**k)
def shachi(M,p,d,k=1.):
    """鯱（金と青銅）。虎のような頭を棟の上に伏せ、尾を天へはね上げる。d = 頭の向き"""
    d=nz(d); s=nz(np.cross(V(0,1,0),d)); o=V(*p); W=lambda x,y,z=0: o+(d*x+V(0,1,0)*y+s*z)*k; kw=dict(ex=.13,col=(1.18,1.04,.86)); X=np.array
    # 胴：頭のうしろから尾の付け根まで。うろこの尖りは、尾のほう
    C=X([[.10,.34],[-.12,.50],[-.24,.76],[-.22,1.04],[-.08,1.30],[.10,1.50],[.24,1.66]]); rh=X([.32,.33,.30,.25,.19,.13,.09])*k; rw=X([.28,.29,.25,.21,.16,.11,.07])*k; P=X([W(*c) for c in C]); up=-d*.8+V(0,1,0)*.4
    for a,b in ((0,2),(2,4),(4,6)): loft(M,P[a:b+1],rw[a:b+1],rh[a:b+1],s,'uroko',10,2,(1,0),arc=(-52,232),up=up,**kw)
    loft(M,P,rw*.96,rh*.96,s,'hire',5,1,(0,1),arc=(232,308),up=up,**{**kw,'col':(1.05,.92,.74)})      # 腹
    # 頭：上あご・下あご・口の中・牙
    loft(M,[W(.02,.36),W(.20,.44),W(.40,.44),W(.58,.42),W(.70,.46),W(.76,.50)],X([.27,.29,.24,.17,.13,.05])*k,X([.28,.25,.16,.10,.09,.04])*k,s,'kin',10,1,(0,1),**kw)
    loft(M,[W(.02,.20),W(.24,.10),W(.44,.05),W(.62,.06),W(.68,.10)],X([.24,.24,.18,.12,.04])*k,X([.18,.10,.07,.05,.03])*k,s,'kin',9,1,(1,0),**{**kw,'col':(.96,.84,.70)})
    M.grid(X([[W(.10,.24,-.20),W(.10,.24,.20)],[W(.60,.10,-.10),W(.60,.10,.10)]]),'shu',1,out=(0,1,0)); M.grid(X([[W(.10,.24,-.20),W(.10,.24,.20)],[W(.60,.36,-.13),W(.60,.36,.13)]]),'shu',1,out=(0,-1,0),col=(.6,.6,.6)); loft(M,[W(.16,.20),W(.40,.17),W(.62,.20),W(.70,.27)],X([.10,.10,.07,.02])*k,X([.03,.03,.025,.01])*k,s,'shu',6,1,col=(1.5,1.2,1.2))
    for sg in (1,-1):
        for x,y0,l,w in ((.60,.35,-.17,.045),(.46,.33,-.10,.035),(.34,.32,-.09,.035),(.58,.11,.13,.04),(.44,.12,.08,.03)): z=.115 if x>.5 else .19; M.tube([W(x,y0,sg*z),W(x+.02,y0+l*.6,sg*z*1.03),W(x+.05,y0+l,sg*z*.95)],X([w,w*.7,.004])*k,5,'shiro',col=(.98,.94,.82),ex=.25,caps=False)
        # 目と、炎の眉
        M.ball(W(.36,.56,sg*.185),.075*k,8,6,'shiro',col=(1.05,.95,.62),ex=.75); M.ball(W(.395,.565,sg*.235),.036*k,6,4,'kuro')
        M.tube([W(.52,.55,sg*.12),W(.42,.66,sg*.21),W(.24,.72,sg*.27),W(.02,.80,sg*.36)],X([.03,.055,.055,.008])*k,6,'kin',**kw)
        for q in range(3): blade(M,W(.10-.05*q,.60-.13*q,sg*.23),W(-.16-.06*q,.82-.20*q,sg*(.52+.04*q)),.15*k,.03*k,nz(s*sg*.5+d*.8),n=3,**kw)      # えらの、たてがみ
        M.tube([W(.68,.44,sg*.09),W(.80,.40,sg*.22),W(.86,.52,sg*.34),W(.78,.70,sg*.40)],X([.028,.022,.016,.004])*k,5,'kin',caps=False,**kw)       # ひげ
        # 胸びれ：四本の筋の扇
        for q in range(4): a=(-.15+.42*q); blade(M,W(-.10,.42+.03*q,sg*.24),W(-.10-np.sin(a)*.44,.42+np.cos(a)*.26+.02*q,sg*(.24+.50*np.cos(a*.6))),.13*k,.05*k,nz(d*.9+V(0,1,0)*.35),n=3,**kw)
    M.ball(W(.74,.53),(.10*k,.075*k,.08*k),8,5,'kin',**kw)      # 鼻
    # 背びれ：頭から尾へ、小さくなる剣のならび
    q=np.linspace(0,1,9); L=X([np.interp(q,np.linspace(0,1,7),C[:,i]) for i in (0,1)]).T; r=np.interp(q,np.linspace(0,1,7),rh/k)
    for i in range(1,9): t=nz(X([L[min(i+1,8)][0]-L[i-1][0],L[min(i+1,8)][1]-L[i-1][1]])); n=X([-t[1],t[0]]); n=n if n@X([-.8,.4])>0 else -n; b=L[i]+n*r[i]*.86; e=b+n*(.26-.015*i)+t*.13; blade(M,W(*b),W(*e),.20*k,.02*k,s,n=2,ur=(.1,.9),**kw)
    # 尾：天へ開く、五枚の炎
    for a,l in ((-1.05,.50),(-.55,.68),(-.05,.80),(.45,.70),(.95,.50)): v=V(0,1,0)*np.cos(a)+d*np.sin(a); r0=W(.22,1.62); blade(M,r0,r0+v*l*k,.17*k,.03*k,s,bend=tuple(d*.07*np.sign(a+.01)*k),n=5,**kw)
    for sg in (1,-1): blade(M,W(.20,1.60,sg*.03),W(.10,2.02,sg*.34),.15*k,.03*k,nz(d+V(0,.2,0)),n=4,**kw)
def omote(M,c,o,wd,ht,R,tile,rel=None,n=28,m=5,col=(1,1,1),uvw=None,ex=0,back=True):
    """正面の形 R(θ)（1 = 絵の半分）で切った、うき彫りの板。c = まん中, o = 正面の向き, rel(x,y) = 出っぱり"""
    o=nz(o); u=nz(np.cross(o,V(0,1,0))); a=np.arange(n)/n*2*np.pi; q=np.linspace(0,1,m+1)[1:]; XY=np.concatenate([[[0,0]]]+[np.stack([np.sin(a)*R(a)*t,np.cos(a)*R(a)*t],1) for t in q]); rel=rel or (lambda x,y:.12*(1-np.clip(np.hypot(x,y),0,1)**2)); H=lambda x,y:rel(x,y); e=.02; h=H(XY[:,0],XY[:,1]); gx=(H(XY[:,0]+e,XY[:,1])-H(XY[:,0]-e,XY[:,1]))/(2*e)/(wd/2); gy=(H(XY[:,0],XY[:,1]+e)-H(XY[:,0],XY[:,1]-e))/(2*e)/(ht/2)
    P=V(*c)+u*(XY[:,0]*wd/2)[:,None]+V(0,1,0)*(XY[:,1]*ht/2)[:,None]+o*h[:,None]; N=nz(o-u*gx[:,None]-V(0,1,0)*gy[:,None]); F=[]
    for j in range(n): F.append((0,1+j,1+(j+1)%n))
    for i in range(m-1):
        for j in range(n): a0,a1,b0,b1=1+i*n+j,1+i*n+(j+1)%n,1+(i+1)*n+j,1+(i+1)*n+(j+1)%n; F+= [(a0,b0,b1),(a0,b1,a1)]
    F=np.array(F); g=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); w=(g*N[F[:,0]]).sum(1)<0; F[w]=F[w][:,::-1]; uvw=uvw or (0,0,1,1); M.raw(P,N,M.uv(tile,uvw[0]+(uvw[2]-uvw[0])*(XY[:,0]+1)/2,uvw[1]+(uvw[3]-uvw[1])*(XY[:,1]+1)/2),F,col,ex=ex)
    E=P[-n:]; M.grid(np.array([E-o*.16,E]),'urushi',1,closed=True,col=(1.5,1.5,1.8))
    if back: M.fan(E-o*.16,(E-o*.16).mean(0),'urushi',up=-o,col=(1.4,1.4,1.7))
def oni(M,c,o,k=1.):
    """鬼瓦（いぶし銀の鬼の面）。c = 面のまん中, o = 正面"""
    def R(a):
        x=np.abs(np.angle(np.exp(1j*a))); d_=np.degrees(x); return np.interp(d_,[0,14,24,31,38,48,62,82,100,118,135,150,165,180],[.70,.68,.80,1.10,1.02,.84,.86,.92,.96,1.02,1.10,1.06,.98,.96])
    G=lambda x,y,a,b,sx,sy:np.exp(-((x-a)/sx)**2-((y-b)/sy)**2)
    def rel(x,y): r=np.hypot(x,y); return k*(.16*(1-np.clip(r,0,1.1)**2)+.13*G(x,y,0,-.28,.16,.16)+.07*G(x,y,0,.40,.13,.13)+.09*(G(x,y,.40,.20,.30,.10)+G(x,y,-.40,.20,.30,.10))+.06*(G(x,y,.33,-.06,.13,.10)+G(x,y,-.33,-.06,.13,.10))-.12*G(x,y,0,-.72,.34,.14)+.05*(G(x,y,.62,-.35,.16,.3)+G(x,y,-.62,-.35,.16,.3))+.10*(G(x,y,.55,.80,.16,.22)+G(x,y,-.55,.80,.16,.22)))
    omote(M,c,o,1.02*k,1.02*k,R,'oni',rel,n=40,m=7,col=(1.12,1.12,1.18),ex=.03); u=nz(np.cross(nz(o),V(0,1,0)))
    for sg in (1,-1):      # 足もとの、波のかざり
        q=V(*c)-V(0,.42*k,0)+u*sg*.52*k; M.tube([q-u*sg*.12*k,q+u*sg*.16*k+V(0,.02,0),q+u*sg*.34*k+V(0,.14*k,0),q+u*sg*.30*k+V(0,.28*k,0),q+u*sg*.18*k+V(0,.24*k,0)],np.array([.14,.13,.10,.07,.03])*k,7,'urushi',col=(1.7,1.7,2.1))
def gegyo(M,c,o,k=1.):
    """懸魚"""
    R=lambda a: (lambda d_: np.interp(d_,[0,20,45,70,95,115,140,160,180],[.98,.94,.92,.98,.86,.94,.92,.90,1.06]))(np.degrees(np.abs(np.angle(np.exp(1j*a))))); omote(M,c,o,.92*k,1.0*k,R,'gegyo',lambda x,y:.07*k*np.exp(-(x/.42)**2-((y-.34)/.42)**2)+.03*k*(1-np.clip(np.hypot(x,y),0,1)**2),n=24,m=3,col=(1.15,1.1,1.05),ex=.05)
def tsuma(M,W,o,Y,B,gap=.30,h0=0.,cell=.5,koshi='kitsune',n=7,fit=1.,g=1.,cap=True):
    """妻（三角のかべ）のかざり。W(d,y,out) = よこ d・高さ y・前への出 out の点。Y(t) = 屋根の高さ（t: 0 軒 1 棟）, B = 軒までの半分の幅"""
    hw=lambda y:np.interp(y,[Y(t) for t in np.linspace(0,1,17)],[B*(1-t) for t in np.linspace(0,1,17)]); y0,y1=Y(0)+h0,Y(1); rows=max(2,int((y1-y0)/cell+.5)); V_=np.linspace(y0,y1-.02,rows+1)
    for i in range(rows):      # 狐格子
        a,b=V_[i],V_[i+1]; wa,wb=hw(a),hw(b); m=max(1,int(np.ceil(wa/cell))); xs=np.linspace(-m*cell,m*cell,2*m+1)
        for x0,x1 in zip(xs[:-1],xs[1:]):
            A0,A1,B0,B1=np.clip([x0,x1],-wa,wa).tolist()+np.clip([x0,x1],-wb,wb).tolist()
            if A1-A0<1e-3 and B1-B0<1e-3: continue
            P=np.array([W(A0,a,0),W(A1,a,0),W(B1,b,0),W(B0,b,0)]); u=[(q-x0)/cell for q in (A0,A1,B1,B0)]; F=np.array([[0,1,2],[0,2,3]]); g_=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); w=(g_@V(*o))<0; F[w]=F[w][:,::-1]; F=F[np.linalg.norm(g_,axis=1)>1e-6]; M.raw(P,np.repeat(V(*o)[None],4,0),M.uv(koshi,u,[0,0,1,1]),F,(1.0,.95,.95),ex=.05)
    M.grid(np.array([[W(-hw(y0)*.99,y0-.16,.10),W(hw(y0)*.99,y0-.16,.10)],[W(-hw(y0)*.99,y0+.14,.10),W(hw(y0)*.99,y0+.14,.10)]]),'keta',max(1,round(hw(y0)/1.3)),out=o,col=(1.05,.98,.95))      # 下の梁
    T=np.linspace(-.05,1,n)
    for dd in (1,-1):      # 破風板（金のかざり金具つき）と、その上のけらばのかわら
        up_=np.array([W(dd*B*(1-t),Y(max(t,0))-(.0 if t>=0 else .04),gap) for t in T]); H_=np.interp(T,[0,.7,1],[.34,.42,.56])[:,None]*V(0,1,0)*fit; L_=np.linalg.norm(np.diff(up_,axis=0),axis=1).sum(); seg=max(1,round(L_/1.9)); k=max(1,(n-1)//seg)
        for i in range(0,n-1,k): e=min(n-1,i+k); M.grid(np.array([(up_-H_)[i:e+1],up_[i:e+1]]),'hafu',1,ur=(0,1),out=o,col=(1.1,1.05,1.05),ex=.03)
        M.grid(np.array([up_-H_-V(*o)*.12,up_-H_]),'keta',2,out=(0,-1,0),col=(.6,.56,.58)); 
        if cap: M.tube(up_+V(0,.09,0)-V(*o)*.10,.14,6,'urushi',col=(1.7,1.7,2.0))
        for t in np.linspace(.06,.90,max(4,int(L_/.62))): q=W(dd*B*(1-t),Y(t)-.13,0); M.box(q+V(*o)*(gap*.5),(.13 if abs(o[2])>.5 else gap*1.02,.12,gap*1.02 if abs(o[2])>.5 else .13),'keta',col=(.8,.72,.7))      # 母屋のはし
    gegyo(M,W(0,Y(1)-.60*g,gap+.05),o,g)
def kemuri(A,M,x,z,y,w=1.15,l=1.9,h=1.35,o=1):
    """煙出しの小屋根：戸があいて、下の御殿の灯がもれる。o = 開いているほう（z の向き）"""
    hl=l/2
    for sg in (1,-1): wall(M,(x+sg*w,z-hl),(x+sg*w,z+hl),y-1.2,y+h,'kabe',2.4,None,(sg,0),1.2); wall(M,(x+sg*(w+.03),z-hl),(x+sg*(w+.03),z+hl),y+h*.42,y+h*.92,'kitsune',.5,.5,(sg,0),.6,(1.3,1.1,1.0))
    wall(M,(x-w,z-o*hl),(x+w,z-o*hl),y-1.2,y+h,'kabe',2.4,None,(0,-o),1.2)
    zf=z+o*hl
    for sg in (1,-1): M.box((x+sg*(w-.07),y+h/2-.3,zf),(.16,h+.6,.16),'keta'); G=np.array([[V(x+sg*(w-.02),y-.05,zf+o*.05),V(x+sg*(w+.62),y-.05,zf+o*.62)],[V(x+sg*(w-.02),y+h-.12,zf+o*.05),V(x+sg*(w+.62),y+h-.12,zf+o*.62)]]); M.grid(G,'tobira',1,ur=(0,.5),out=(-sg*.6,0,o)); M.grid(G-V(0,0,o*.05),'tobira',1,ur=(.5,1),out=(sg*.6,0,-o),col=(.8,.8,.8))      # 開いた戸
    M.box((x,y-.10,zf),(2*w,.14,.22),'keta'); M.box((x,y+h-.03,zf),(2*w+.1,.16,.20),'keta')
    M.grid(np.array([[V(x-w,y-.9,zf-o*.5),V(x+w,y-.9,zf-o*.5)],[V(x-w,y+h,zf-o*.5),V(x+w,y+h,zf-o*.5)]]),'andon',1,ur=(.2,.45),vr=(.2,.45),out=(0,0,o),ex=1,col=(1.0,.60,.28)); M.grid(np.array([[V(x-w,y-.05,zf-o*.5),V(x+w,y-.05,zf-o*.5)],[V(x-w,y-.05,zf),V(x+w,y-.05,zf)]]),'andon',1,ur=(.2,.45),vr=(.2,.45),out=(0,1,0),ex=1,col=(.8,.44,.20))
    b=w+.55; r=.95; yb=y+h; Y=lambda t:yb-.10+r*(.72*t+.28*t*t); za,zb=z-hl-.45,z+hl+.45
    for sg in (1,-1):
        T=np.linspace(0,1,4); m=max(1,int((zb-za)/1.3)); 
        for i in range(m): z0,z1=za+(zb-za)*i/m,za+(zb-za)*(i+1)/m; M.grid(np.array([[V(x+sg*b*(1-t),Y(t),z0),V(x+sg*b*(1-t),Y(t),z1)] for t in T]),'kawara',1,vr=(0,1),out=(sg,1.2,0),col=(1.2,1.2,1.25)); M.grid(np.array([[V(x+sg*b,yb-.30,z0),V(x+sg*b,yb-.30,z1)],[V(x+sg*b,yb-.08,z0),V(x+sg*b,yb-.08,z1)]]),'noki',1,out=(sg,0,0)); M.grid(np.array([[V(x+sg*b,yb-.30,z0),V(x+sg*b,yb-.30,z1)],[V(x+sg*(w-.1),yb-.02,z0),V(x+sg*(w-.1),yb-.02,z1)]]),'ita',1,out=(0,-1,0),col=(.6,.55,.58))
    M.tube([(x,Y(1)+.10,za-.05),(x,Y(1)+.06,z),(x,Y(1)+.10,zb+.05)],.15,7,'urushi',col=(1.7,1.7,2.0))
    for q in (1,-1): tsuma(M,lambda d,yy,e,q=q:V(x+d,yy,z+q*(hl+.12+e)),(0,0,q),Y,b,gap=.30,h0=.12,cell=.4,fit=.62,g=.52,n=5); oni(M,V(x,Y(1)+.16,(zb if q>0 else za)+q*.02),(0,0,q),.46)
    A.lamp((x,y+.5,zf+o*.7),(1.,.60,.28),7.5,1.5)
def hei(M,a,b,y,h=1.9,out=1,w=.32,sama=True,cell=2.0):
    """白い土塀と小さな屋根"""
    a,b=V(*a),V(*b); L=np.linalg.norm(b-a); d=(b-a)/L; nn=V(-d[1],d[0])
    for sg in (1,-1): o=nn*sg; p,q=a+o*w/2,b+o*w/2; wall(M,p,q,y,y+.55,'ita',2.2,.55,o,cell,(.72,.68,.72)); wall(M,p,q,y+.55,y+h,'kabe',2.6,None,o,cell)
    for sg in (1,-1):
        def S(u,v): return np.stack([a[0]+d[0]*u+nn[0]*sg*(.62-v*.62),y+h+.02+v*.42,a[1]+d[1]*u+nn[1]*sg*(.62-v*.62)],-1)
        patch(M,S,L,1.,'kawara',1.5,1.,cell,1.,(0,0),(nn[0]*sg,1.4,nn[1]*sg)); o=nn*sg*.62; wall(M,a+o,b+o,y+h-.14,y+h+.03,'noki',1.5,.17,nn*sg,cell)
        def U(u,v): return np.stack([a[0]+d[0]*u+nn[0]*sg*(.62-v*.46),np.full_like(u,y+h-.13),a[1]+d[1]*u+nn[1]*sg*(.62-v*.46)],-1)
        patch(M,U,L,1.,'ita',2.2,1.,cell,1.,(0,0),(0,-1,0),col=(.5,.46,.5))
    n=max(1,int(L/2.4)); M.tube([(a[0]+(b[0]-a[0])*i/n,y+h+.50,a[1]+(b[1]-a[1])*i/n) for i in range(n+1)],.12,6,'urushi',col=(1.6,1.6,1.9))
    if sama:
        for i in range(int(L/3.4)):
            c=a+d*(1.7+i*3.4)
            for sg in (1,-1): R=ry(np.arctan2(-d[1],d[0])); q=c+nn*sg*(w/2+.005); M.box((q[0],y+1.18,q[1]),(.24 if i%2 else .30,.36 if i%2 else .30,.03),'kuro',R=R)
# ==================== 木・水・橋・舟 ====================
def pine(A,x,z,y=0,h=6.,lean=(1.,.3),seed=1,n=9,disc=True,k=1.):
    rg=np.random.default_rng(seed); M=A.m(0); L=A.m(4,'leaf'); P=[V(x,y-.2,z)]; d=nz(V(lean[0]*.25,1,lean[1]*.25)); m=6
    for i in range(m): d=nz(d+V(lean[0]*.30*np.cos(i*2.1),.15,lean[1]*.30*np.sin(i*1.7+1))+rg.normal(0,.16,3)*[1,.2,1]); P.append(P[-1]+d*h/m)
    P=np.array(P); r=np.linspace(.30,.09,m+1)*h/6; r[0]*=1.35; M.tube(P,r,8,'miki',vr=(0,1),rep=2); tips=[]
    for i in range(n):
        t=.36+.64*(i+.5)/n; j=min(m-1,int(t*m)); o=P[j]+(P[j+1]-P[j])*(t*m-j); a=i*2.4+rg.uniform(-.4,.4); l=(1.05-t*.62)*h*.42*rg.uniform(.8,1.15); e=o+V(np.cos(a)*l,l*.16,np.sin(a)*l); M.tube([o,(o+e)/2+V(0,-.10*l,0),e],[r[j]*.55,r[j]*.36,.03],5,'miki',caps=False); tips.append((e,l))
    tips.append((P[-1]+V(0,.1,0),h*.22))
    for c,l in tips:
        w=max(.95,l*.85)*k*rg.uniform(.9,1.15)
        for q in range(4):
            a=q*np.pi/4+rg.uniform(-.3,.3); u=V(np.cos(a),0,np.sin(a)); cc=c+rg.normal(0,.14,3)*w; G=np.array([[cc-u*w-V(0,.34*w,0),cc+u*w-V(0,.34*w,0)],[cc-u*w+V(0,.66*w,0),cc+u*w+V(0,.66*w,0)]]); sh=.86+.3*rg.random(); L.grid(G,'matsu',1,N=np.repeat(np.repeat(nz(V(u[2]*.3,1,-u[0]*.3))[None,None],2,0),2,1),col=(sh,sh,sh),sway=np.array([.02,.05]))
        t=w*.95; G=np.array([[c+V(-t,.05,-t),c+V(t,.05,-t)],[c+V(-t,.12,t),c+V(t,.12,t)]]); L.grid(G,'matsu',1,N=np.repeat(np.repeat(V(0,1,0)[None,None],2,0),2,1),col=(.9,.9,.9),sway=.03)
    if disc: A.disc(x,z,.42*h/6)
def water(A,x0,z0,x1,z1,y,cell=3.): floor(A.m(3),x0,z0,x1,z1,y,'mizu',cell,cell,off=(0,0))
def hasubana(L,M,c,w,a,rg):
    """近くで見るはすの花。花びらを 1 枚ずつ、花の絵のまん中の花びらから作る（交わる 2 枚の板だと、寄った時に、真横の板が黒い筋に見える）"""
    c=np.asarray(c,float); S=np.array([0.,.22,.55,.80,1.]); wd=np.array([.40,.92,1.,1.04,1.10])
    for n,e0,e1,l,b,r0,sh in ((8,76,42,.90,.300,.10,.94),(7,48,14,1.02,.300,.07,1.06),(5,26,-16,.88,.260,.04,1.16)):          # 外、中、内の輪（枚数、根もとと先のひらき、長さ、幅、根の半径、明るさ）
        ph=a+n*.37
        for q in range(n):
            t=ph+q*2*np.pi/n+rg.normal(0,.05); k=1+rg.normal(0,.05); o=V(np.cos(t),0,np.sin(t)); u=V(-np.sin(t),0,np.cos(t)); P=c+o*r0*w; G=[]; N=[]
            for i,sq in enumerate(S):
                e=np.radians(e0+(e1-e0)*sq+(6 if n==8 else 0)*rg.normal(0,.3)); d=o*np.sin(e)+V(0,np.cos(e),0); f=o*np.cos(e)-V(0,np.sin(e),0)          # d = 花びらの伸びる向き、f = 外がわ
                if i: P=P+d*(S[i]-S[i-1])*l*w*k
                h=b*wd[i]*w*k; G.append([P-u*h-f*h*.34,P+f*h*.10,P+u*h-f*h*.34]); N.append([nz(V(0,.8,0)+o*.35-u*.35),nz(V(0,.8,0)+o*.5),nz(V(0,.8,0)+o*.35+u*.35)])
            g=sh*(.90+.16*S)[:,None]*np.ones(3); L.grid(np.array(G),'hana',1,vr=.478+.390*S,ur=(.392,.608),N=np.array(N),col=g,sway=.04)
    M.tube([c+V(0,.02*w,0),c+V(0,.26*w,0),c+V(0,.36*w,0)],[.08*w,.15*w,.17*w],7,'shiro',col=(.98,.80,.34))
def lotus(A,pts,y,seed=2,hana=.25,k=1.,rittai=None,neru=None):
    """はす。rittai(x,z) = 花を立体で作る所（カメラの近く）、neru(x,z) = 葉を水面へ寝かせ、花を出さない所（カメラの通り道）"""
    rg=np.random.default_rng(seed); rh=np.random.default_rng(seed+100); L=A.m(4,'leaf'); M=A.m(0); kz=[0,0,0]
    for x,z in pts:
        r=rg.uniform(.42,.92)*k; a=rg.uniform(0,6.28); ne=neru is not None and neru(x,z); up=rg.random()<.45; yy=y+(rg.uniform(.25,.85) if up else .03); t=rg.normal(0,.22 if up else .02,2)
        if ne and up: up=False; yy=y+.03; t=t*.09; kz[2]+=1
        R=ry(a)@rx(t[0])@rz(t[1]); q=np.linspace(-1,1,4 if up else 2); X,Z=np.meshgrid(q,q); Y=np.minimum(X*X+Z*Z,1.35)*.30-.10 if up else X*0; G=np.stack([X,Y,Z],-1)*r@R.T+V(x,yy,z); sh=rg.uniform(.8,1.15); L.grid(G,'hasu',1,N=nz(np.stack([-.38*X*up,X*0+1.,-.38*Z*up],-1))@R.T,col=(sh,sh,sh*1.02),sway=.04 if up else .01)      # 立ち葉は、浅い器の形（平らな板だと、真横から見て線になる）
        if up: M.tube([(x,y-.2,z),(x,yy-.10*r-.01,z)],.018,4,'koke',caps=False)
        if rg.random()<hana:
            hx,hz=x+rg.uniform(-.7,.7),z+rg.uniform(-.7,.7); hy=y+rg.uniform(.5,1.15); w=rg.uniform(.24,.36)*k
            if neru is not None and neru(hx,hz): continue
            if rittai is not None and rittai(hx,hz): hasubana(L,M,(hx,hy,hz),w,a,rh); kz[0]+=1
            else:
                for q in (0,1): u=V(np.cos(a+q*1.57),0,np.sin(a+q*1.57)); G=np.array([[V(hx,hy,hz)-u*w-V(0,.3*w,0),V(hx,hy,hz)+u*w-V(0,.3*w,0)],[V(hx,hy,hz)-u*w+V(0,1.7*w,0),V(hx,hy,hz)+u*w+V(0,1.7*w,0)]]); L.grid(G,'hana',1,N=np.repeat(np.repeat(V(0,1,0)[None,None],2,0),2,1),col=(1.1,1.1,1.1),sway=.04)
                kz[1]+=1
            M.tube([(hx,y-.2,hz),(hx,hy,hz)],.02,4,'koke',caps=False)
    if kz[0] or kz[2]: print('はす: 立体の花',kz[0],' 板の花',kz[1],' 寝かせた葉',kz[2])
def grass(A,x,z,y=0,w=.5,tile='kusa',seed=0,col=(1,1,1)):
    rg=np.random.default_rng(int(abs(x*31+z*17)*10)+seed); L=A.m(4,'leaf'); a=rg.uniform(0,3)
    for q in (0,1): u=V(np.cos(a+q*1.57),0,np.sin(a+q*1.57)); c=V(x,y,z); G=np.array([[c-u*w,c+u*w],[c-u*w+V(0,2*w,0),c+u*w+V(0,2*w,0)]]); L.grid(G,tile,1,N=np.repeat(np.repeat(V(0,1,0)[None,None],2,0),2,1),col=col,sway=np.array([0,.08]))
def boat(M,x,z,y,yaw=0,L=6.4,B=1.5,R=None,seats=(-.45,.35),E=2.6):
    """渡し舟"""
    R=ry(yaw); n=9; G=[]; Gi=[]
    for i in range(n):
        t=i/(n-1)*2-1; w=B/2*(1-abs(t)**E*(.92 if t>0 else .55)); rise=.42*abs(t)**2.4*(1.3 if t>0 else .8); zc=t*L/2; row=[(-w,.52+rise),(-w*.84,.10+rise*.46),(0,rise*.24),(w*.84,.10+rise*.46),(w,.52+rise)]; G.append([V(a,b,zc) for a,b in row]); Gi.append([V(a*.93,b+.05,zc) for a,b in row])
    f=lambda g:(np.array(g)@R.T+V(x,y,z)).transpose(1,0,2); Go=[[V(g[0][0]*.955,g[0][1]+.075,g[0][2]),*g,V(g[4][0]*.955,g[4][1]+.075,g[4][2])] for g in G]      # 外の板は、ふちの丸太の中まで立ちあげる（すきまから、舟の中の人が見えない）
    M.grid(f(Go),'ita',3,out=V(0,-1,0),col=(.8,.74,.74)); M.grid(f(Gi),'ita',3,out=V(0,1,0),col=(1.,.94,.9))
    for sd in (0,4): e=np.array([(np.array(G[i][sd])+np.array(Gi[i][sd]))/2+V(0,.03,0) for i in range(n)])@R.T+V(x,y,z); M.tube(e,.045,5,'hashira')
    for t in seats: M.box(R@V(0,.42,t*L/2)+V(x,y,z),(B*.86,.05,.30),'ita',R=R)
    T=lambda q:np.array(q,float)@R.T+V(x,y,z); h=L/2
    ts=np.linspace(-.80,.76,8); wf=lambda t:B/2*(1-abs(t)**E*(.92 if t>0 else .55))*.90; M.grid(np.array([[T((sx*wf(t),.33,t*h)) for t in ts] for sx in (-1,0,1)]),'ita',3,out=V(0,1,0),col=(1.05,.97,.92))      # 敷板。水の面より上（舟の中に水が見えない）
    M.tube([T((0,.02,h-.30)),T((0,.30,h-.10)),T((0,.80,h+.06)),T((0,1.20,h+.12))],[.070,.085,.080,.062],6,'hashira',col=(1.05,.95,.95))      # 水押（みよし）：へさきの柱
    w,top=B/2*.45,.856; pr=[(-w,top),(-w*.84,.10+.336*.46),(0,.336*.24),(w*.84,.10+.336*.46),(w,top)]          # 戸立（とだて）：ともの板
    for sg,dz in ((-1,-.02),(1,.05)): M.grid(np.array([[T((a,top,-h+dz)) for a,b in pr],[T((a,b,-h+dz)) for a,b in pr]]),'ita',2,out=R@V(0,0,sg),col=(.85,.78,.78))
    M.box(T((0,top+.02,-h+.01)),(w*2+.16,.07,.13),'hashira',R=R)
def oar(A,x,y,z):
    """櫂：左手のにぎりが原点、+z が水のほう。置いてあるときは、舟の中に +z 向きに寝ている（手に持つと、台本が動かす）"""
    M=A.prop('kai','hold',0,pivot=(x,y,z)); M.tube([(x,y,z-.42),(x,y,z-.36),(x,y,z+.4),(x,y,z+1.9)],[.018,.024,.022,.021],7,'hashira',rep=1,col=(1.25,1.1,1.)); M.box((x,y,z-.43),(.20,.040,.040),'hashira',col=(1.2,1.05,1.)); M.tube([(x,y,z+.02),(x,y,z+.10)],.028,7,'nawa',caps=False); M.tube([(x,y,z+.62),(x,y,z+.72)],.028,7,'nawa',caps=False)
    for sg in (1,-1): P=[(0.,1.85,.022),(.05,2.05,.017),(.082,2.45,.013),(.088,2.85,.010),(.07,3.02,.008)]; M.grid(np.array([[V(x-w,y+sg*t,z+l) for w,l,t in P],[V(x,y+sg*t*1.5,z+l) for w,l,t in P],[V(x+w,y+sg*t,z+l) for w,l,t in P]]),'hashira',1,out=(0,sg,0),col=(1.3,1.12,1.02))
def seal(A,id,a,b,h=1.75,y=0,sag=.26,n=None):
    """結界：しめ縄と紙垂。通れるようになると、ほどけて消える。a,b = 左右の端 (x,z)"""
    a,b=V(*a),V(*b); L=np.linalg.norm(b-a); d=(b-a)/L; ax=(d[0],0,d[1]); pv=((a[0]+b[0])/2,y+h+.05,(a[1]+b[1])/2); n=n or max(3,int(round(L/.62))); R=A.prop('bar_'+id,'hang',0,pivot=pv,axis=ax,sway=1.6); S=A.prop('bar_'+id,'hang',4,pivot=pv,axis=ax,sway=3.2); f=lambda t:V(a[0]+(b-a)[0]*t,y+h-sag*4*t*(1-t),a[1]+(b-a)[1]*t)
    P=[f(t) for t in np.linspace(0,1,15)]; r=.05+.028*np.sin(np.linspace(0,np.pi,15)); R.tube(P,r,8,'nawa',rep=max(2,L/.5),ex=.16,col=(1.25,1.18,1.0))
    for t in (0,1): R.tube([f(t)+V(0,.09,0),f(t)-V(0,.13,0)],.075,8,'nawa',ex=.16,col=(1.25,1.18,1.0))
    for i in range(n):
        t=(i+.5)/n; p=f(t)-V(0,.03,0); u=V(d[0],0,d[1])*.125; q=V(-d[1],0,d[0])*(.03*(-1)**i); S.grid(np.array([[p-u+q-V(0,.50,0),p+u+q-V(0,.50,0)],[p-u,p+u]]),'shide',1,out=(-d[1],0,d[0]),ex=.55,col=(1.1,1.08,1.12))
        if i<n-1: t=(i+1)/n; p=f(t); R.tube([p-V(0,.04,0),p-V(0,.20,0),p-V(0,.34,0)],[.012,.03,.045],5,'nawa',ex=.16,col=(1.3,1.2,.95))
def rail(M,a,b,y0,y1=None,h=1.0,step=2.4,gibo=True,col=(1,1,1)):
    """欄干と擬宝珠"""
    y1=y0 if y1 is None else y1; a,b=V(*a),V(*b); L=np.linalg.norm(b-a); n=max(1,int(round(L/step))); P=[(a+(b-a)*i/n,y0+(y1-y0)*i/n) for i in range(n+1)]
    for (p,yy) in P: M.box((p[0],yy+h/2,p[1]),(.17,h,.17),'shu',col=col); 
    for (p,yy) in P[::2] if gibo else []: M.tube([(p[0],yy+h,p[1]),(p[0],yy+h+.10,p[1]),(p[0],yy+h+.22,p[1]),(p[0],yy+h+.40,p[1])],[.09,.075,.12,.012],7,'kin',ex=.12)
    for q,w in ((.92,.12),(.58,.07),(.26,.07)): M.tube([(p[0],yy+h*q,p[1]) for p,yy in P],w*.62,6,'shu',col=col,caps=True)
def door(A,id,x,z,w,h,sgn,y=0,yaw=90.,tile='tobira',kind='turn',speed=.5,t=.16):
    """開き戸 1 枚。蝶つがいは x。sgn = 戸がのびる向き（+1 = 東へ）"""
    M=A.prop(id,kind,0,pivot=(x,y,z),axis=(0,1,0),amt=yaw,speed=speed); n=2; 
    for i in range(n):
        for j in range(2): M.box((x+sgn*w*(i+.5)/n,y+h*(j+.5)/2,z),(w/n,h/2,t),tile,uvb=(i/n,j/2,(i+1)/n,(j+1)/2))
    return M
def shoji(M,a,b,y0,y1,out,ex=.75,n=None,kage=None,Mk=None,both=False,col=(1,.93,.8),w=1.0):
    """あかりのついた障子（1 枚 w m）。kage = 影の絵の名のならび（無い所は None）"""
    a,b=V(*a),V(*b); L=np.linalg.norm(b-a); n=n or max(1,int(round(L/w))); o=V(out[0],0,out[1])
    for i in range(n):
        p,q=a+(b-a)*i/n,a+(b-a)*(i+1)/n; M.grid(np.array([[V(p[0],y0,p[1]),V(q[0],y0,q[1])],[V(p[0],y1,p[1]),V(q[0],y1,q[1])]]),'shoji',1,out=o,ex=ex,col=col)
        if both: M.grid(np.array([[V(p[0],y0,p[1]),V(q[0],y0,q[1])],[V(p[0],y1,p[1]),V(q[0],y1,q[1])]])-o*.05,'shoji',1,out=-o,ex=ex,col=col)
def kage(A,tile,c,w,h,out,y0,key='kage'):
    """障子に大きくうつる影。c=(x,z) まん中"""
    L=A.m(4,key); A.nocast.add(key); o=V(out[0],0,out[1]); u=V(-out[1],0,out[0]); c=V(c[0],0,c[1])+o*.03; L.grid(np.array([[c-u*w/2+V(0,y0,0),c+u*w/2+V(0,y0,0)],[c-u*w/2+V(0,y0+h,0),c+u*w/2+V(0,y0+h,0)]]),tile,1,out=o,ex=.0,col=(.5,.4,.6))
# ==================== 座敷 ====================
def fusuma(M,a,b,y0,y1,out,tile='fusA',col=(1,1,1),off=0,ex=0):
    """襖 4 枚で 1 組の絵"""
    a,b=V(*a),V(*b); L=np.linalg.norm(b-a); w=(y1-y0)*2.11; n=max(1,int(round(L/w))); o=V(out[0],0,out[1]); fl=(b-a)[0]*out[1]-(b-a)[1]*out[0]<0
    for i in range(n):
        p,q=a+(b-a)*i/n,a+(b-a)*(i+1)/n; m=4
        for k in range(m):
            r,t=p+(q-p)*k/m,p+(q-p)*(k+1)/m; u0,u1=k/m,(k+1)/m
            if fl: u0,u1=1-u0,1-u1
            for j in range(2): M.grid(np.array([[V(r[0],y0+(y1-y0)*j/2,r[1]),V(t[0],y0+(y1-y0)*j/2,t[1])],[V(r[0],y0+(y1-y0)*(j+1)/2,r[1]),V(t[0],y0+(y1-y0)*(j+1)/2,t[1])]]),tile,1,ur=(u0,u1),vr=(j/2,(j+1)/2),out=o,col=col,ex=ex)
def iwall(A,a,b,out,H=3.6,kind='fusA',h1=2.3,ran=True,lit=False,pw=.20,step=None,kages=None,col=(1,1,1),M=None,block=.5,ex=.95):
    """座敷の壁：下から 敷居・襖（障子）・長押・欄間・小壁。kages = [(線の上の割合, 絵, 幅, 高さ)]"""
    M=M or A.m(0); a,b=V(*a),V(*b); L=np.linalg.norm(b-a); d=(b-a)/L; o=V(*out); r=.62 if ran else 0
    if kind in('fusA','fusB'): fusuma(M,a-o*.02,b-o*.02,.04,h1,out,kind,col)
    elif kind=='shoji': shoji(M,a,b,.04,h1,out,ex=ex if lit else 0,col=(1.05,.86,.62) if lit else (.55,.58,.80))
    elif kind=='kabe': wall(M,a,b,.0,h1,'kabe',2.6,None,out,1.4,(.92,.86,.80)); wall(M,a+o*.02,b+o*.02,0,.5,'ita',2.4,.5,out,1.6,(.7,.64,.66))
    elif kind=='ita': wall(M,a,b,0,h1,'ita',2.4,1.2,out,1.4)
    elif kind=='kin': wall(M,a,b,0,h1,'kinR',2.2,None,out,1.4)
    beam(M,a+o*.03,b+o*.03,.03,.14,.07,'urushi'); beam(M,a+o*.05,b+o*.05,h1+.08,.20,.17,'keta'); 
    if ran: 
        n=max(1,int(round(L/2.5))); 
        for i in range(n): p,q=a+(b-a)*i/n,a+(b-a)*(i+1)/n; A.m(4,'ranma').grid(np.array([[V(p[0],h1+.16,p[1]),V(q[0],h1+.16,q[1])],[V(p[0],h1+.16+r,p[1]),V(q[0],h1+.16+r,q[1])]]),'ranma',1,out=V(o[0],0,o[1])); A.m(0).grid(np.array([[V(p[0],h1+.16,p[1])-V(o[0],0,o[1])*.12,V(q[0],h1+.16,q[1])-V(o[0],0,o[1])*.12],[V(p[0],h1+.16+r,p[1])-V(o[0],0,o[1])*.12,V(q[0],h1+.16+r,q[1])-V(o[0],0,o[1])*.12]]),'kuro',1,out=V(o[0],0,o[1]))
        beam(M,a+o*.04,b+o*.04,h1+.16+r+.05,.16,.10,'keta')
    if H>h1+.16+r+.1: wall(M,a,b,h1+.16+r,H,'kabe',2.6,None,out,1.6,(.90,.84,.80))
    n=max(1,int(round(L/(step or 3.6))))
    for i in range(n+1): p=a+(b-a)*i/n; post(M,p[0]+o[0]*.02,p[1]+o[1]*.02,0,H,pw)
    if block: q=-o*block; A.poly([a,b,b+q,a+q])
    for t,tl,w,h in (kages or []): c=a+(b-a)*t; kage(A,tl,(c[0]+o[0]*.012,c[1]+o[1]*.012),w,h,out,.62)
def ceil_(M,x0,z0,x1,z1,y,tile='ten',t=2.4,cell=2.4,col=(.85,.80,.82)): patch(M,lambda u,v:np.stack([x0+u,np.full_like(u,y),z0+v],-1),x1-x0,z1-z0,tile,t,t,cell,cell,(0,0),(0,-1,0),col=col)
def tatami(M,x0,z0,x1,z1,y=0,gl=.12):
    """たたみを、たがいちがいに敷く（1 枚 1.92×0.96）"""
    w=.96; nx=int(np.ceil((x1-x0)/w-1e-6)); nz_=int(np.ceil((z1-z0)/w-1e-6)); done=set()
    def q(ax,az,bx,bz,rot):
        X0,Z0,X1,Z1=x0+ax*w,z0+az*w,min(x1,x0+bx*w),min(z1,z0+bz*w); P=np.array([(X0,y,Z0),(X1,y,Z0),(X1,y,Z1),(X0,y,Z1)]); uv=np.array([(0,0),(1,0),(1,1),(0,1)],float); uv=uv if not rot else np.array([(0,0),(0,1),(1,1),(1,0)],float); sh=1.+.10*(((ax*5+az*3)%7)/6-.5); M.raw(P,(0,1,0),M.uv('tatami',uv[:,0],uv[:,1]),[(0,2,1),(0,3,2)],(sh,sh,sh),sway=gl)
    for J in range(0,nz_,2):
        for I in range(0,nx,2):
            if ((I//2)+(J//2))%2==0:
                for k in (0,1):
                    if J+k<nz_: q(I,J+k,min(I+2,nx),J+k+1,True)
            else:
                for k in (0,1):
                    if I+k<nx: q(I+k,J,I+k+1,min(J+2,nz_),False)
def rock(M,x,z,y,r,seed=0,A=None,tile='iwa'):
    rg=np.random.default_rng(seed); M.ball((x,y+r*.35,z),(r*rg.uniform(.8,1.2),r*rg.uniform(.6,1.1),r*rg.uniform(.7,1.1)),9,6,tile,R=ry(rg.uniform(0,3)),rep=2); q=M.v[-1]; n=nz(q[:,:3]-V(x,y+r*.35,z)); k=1+.18*np.sin(n[:,0]*5+seed)+.14*np.sin(n[:,1]*7+seed*2)+.12*np.sin(n[:,2]*6-seed); q[:,:3]=V(x,y+r*.35,z)+(q[:,:3]-V(x,y+r*.35,z))*k[:,None]
    if A is not None: A.disc(x,z,r*.95)

def stones(A,pts,y=0,r=.42,gap=.95,seed=1,col=(1.15,1.12,1.18)):
    """飛び石"""
    M=A.m(0); P=np.array(pts,float); D_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; rg=np.random.default_rng(seed)
    for t in np.arange(0,D_[-1],gap):
        x,z=np.interp(t,D_,P[:,0])+rg.normal(0,.10),np.interp(t,D_,P[:,1])+rg.normal(0,.10); n=9; a=np.arange(n)/n*2*np.pi; q=r*(1+.16*np.sin(a*2+rg.uniform(0,6))+.08*np.sin(a*3+rg.uniform(0,6))); T=np.stack([x+np.cos(a)*q,np.full(n,y+.055),z+np.sin(a)*q],1); B=T.copy(); B[:,1]=y-.02; B[:,0]=x+(B[:,0]-x)*1.10; B[:,2]=z+(B[:,2]-z)*1.10; M.grid(np.array([B,T]),'iwa',1,closed=True,col=col); M.fan(T,(x,y+.065,z),'iwa',up=V(0,1,0),col=col,uvr=.42)
def moss(A,x,z,r,y=.012,seed=0,col=(1.1,1.1,1.1),tile='koke'):
    """苔の島"""
    M=A.m(0); rg=np.random.default_rng(int(abs(x*13+z*7)*10)+seed); n=22; a=np.arange(n)/n*2*np.pi; f=[rg.uniform(0,6) for _ in range(3)]; q=r*(1+.20*np.sin(a*2+f[0])+.12*np.sin(a*3+f[1])+.06*np.sin(a*5+f[2])); R0=[np.stack([x+np.cos(a)*q*k,np.full(n,y+h),z+np.sin(a)*q*k],1) for k,h in ((1,0),(.92,.05),(.55,.11))]; M.grid(np.array(R0),tile,6,closed=True,out=1,N=np.broadcast_to(V(0,1,0),(3,n,3)).copy(),col=col); M.fan(R0[-1],(x,y+.13,z),tile,up=V(0,1,0),col=col)
