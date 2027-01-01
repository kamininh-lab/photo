#!/usr/bin/env python3
# crowd.py : 霊 9 種と折り鶴の形・動きを作り、packs/crowd.tpk に書く。動きは 15 コマ/秒で焼き、GPU があいだをつなぐ
import sys, json, numpy as np
import tpk; from kit import *
T=json.load(open(tpk.RAW+'ctiles.json')); FPS=15; A3=np.array
CL=['idle','move','wind','act','rest','hurt','hurt2','air','down','up','call','guard','rise','bow']; LEN=dict(idle=2.4,move=.96,wind=1.,act=.5,rest=.9,hurt=.4,hurt2=1.4,air=.5,down=.7,up=.5,call=2.4,guard=1.6,rise=.6,bow=1.6); LOOP={'idle','move','air','guard'}
# 骨：0 すそ 1 中 2 腰 3 胸 4 頭 5 右うで 6 右ひじ先 7 左うで 8 左ひじ先 9 武器 10 右そで 11 左そで 12 背中（髪・ひも） 13 予備
HEM,MID,HIP,CHE,HEA,RU,RF,LU,LF,WEP,RS,LS,BAK,EXT=range(14); NB=14
class Sk:
    def __init__(s,k=1.,wide=1.): s.k=k; s.hip=.95*k; s.nk=1.45*k; s.sh=A3([.175*wide,1.335,0])*k; s.a=.265*k; s.b=.25*k
def ease(t): return t*t*(3-2*t)
def track(keys,t,loop=None):
    """keys = [(時刻, 値の辞書)]。書かなかった物は前の値のまま。あいだは なめらかに"""
    K=[]; cur={}
    for q,d in keys: cur={**cur,**d}; K.append((q,dict(cur)))
    if loop: K=K+[(loop,K[0][1])]
    if t<=K[0][0]: return {k:A3(v,float) for k,v in K[0][1].items()}
    for (a,x),(b,y) in zip(K,K[1:]):
        if t<=b: u=ease((t-a)/max(b-a,1e-6)); return {k:(A3(x.get(k,y[k]),float)*(1-u)+A3(y[k],float)*u) for k in y}
    return {k:A3(v,float) for k,v in K[-1][1].items()}
def fr(z,up):
    z=nz(z); x=np.cross(up,z); x=nz(x) if np.linalg.norm(x)>1e-4 else nz(np.cross([0,0,1.],z)+[1e-3,0,0]); return np.stack([x,np.cross(z,x),z],1)
def arm(S,p,q,a,b,pole):
    d=q-p; l=np.linalg.norm(d); l2=np.clip(l,.12*S.k,(a+b)*.995); d=d/max(l,1e-6); c=(a*a+l2*l2-b*b)/(2*a*l2); h=np.sqrt(max(a*a-(a*c)**2,0)); pole=pole-d*(pole*d).sum(); pole=nz(pole) if np.linalg.norm(pole)>1e-4 else A3([0,-1.,0]); e=p+d*(a*c)+pole*h; return e,p+d*l2
BASE=dict(rx=0,ry=0,rz=0,cx=0,py=0,pz=0,hx=0,hy=0,hz=0,rh=(.30,.98,.20),lh=(-.30,.98,.20),wp=(0,-5,0),wd=(0,1,0),wu=(0,0,1),hem=0,hx2=0,bk=0,grip=0)
def pose(S,P):
    """姿の辞書 → 骨ごとの 3×4 行列（休みの形の点 → 姿の点）"""
    P={**{k:A3(v,float) for k,v in BASE.items()},**P}; k=S.k; M=np.zeros((NB,3,4)); base=A3([0,float(P['py'])*k,float(P['pz'])*k]); L=lambda f: rz(-float(P['rz'])*D*f)@rx(float(P['rx'])*D*f)
    def put(b,R,rest,at): M[b,:,:3]=R; M[b,:,3]=at-R@rest
    hem=float(P['hem'])*k; side=float(P['hx2'])*k
    put(HEM,L(.25),A3([0,0,0]),base+A3([side,0,-hem])); put(MID,L(.62),A3([0,0,0]),base+A3([side*.55,0,-hem*.5])); RH=L(1); put(HIP,RH,A3([0,0,0]),base); hip=base+RH@A3([0,S.hip,0])
    RC=RH@ry(float(P['ry'])*D)@rx(float(P['cx'])*D); put(CHE,RC,A3([0,S.hip,0]),hip); at=lambda p: hip+RC@(A3(p,float)*1.-A3([0,S.hip,0]))
    RN=RC@rx(-float(P['cx'])*D*.5)@ry(float(P['hy'])*D)@rx(float(P['hx'])*D)@rz(float(P['hz'])*D); nk=at([0,S.nk,0]); put(HEA,RN,A3([0,S.nk,0]),nk)
    # 手の場所は、足もとからの長さ（体の大きさ 1 のとき）で書く。からだの傾きには ついてくる
    fl=lambda q: base+RH@(A3(q,float)*k)
    for sg,U,F,SL,key in ((1,RU,RF,RS,'rh'),(-1,LU,LF,LS,'lh')):
        s0=S.sh*A3([sg,1,1]); p=at(s0); q=fl(P[key]); e,w=arm(S,p,q,S.a,S.b,RC@A3([sg*.75,-.75,-.45])); X=nz(e-p)*sg; up=nz(np.cross(nz(np.cross(X,A3([0,1.,0]))+1e-6),X)); Z=np.cross(X,up); put(U,np.stack([X,up,Z],1),s0,p)
        el=s0+A3([sg*S.a,0,0]); X2=nz(w-e)*sg; up2=nz(np.cross(nz(np.cross(X2,A3([0,1.,0]))+1e-6),X2)); Z2=np.cross(X2,up2); put(F,np.stack([X2,up2,Z2],1),el,e)
        dn=A3([0,1.,.0])+A3([0,0,-.35*hem]); X3=X2; zz=np.cross(X3,dn); zz=nz(zz) if np.linalg.norm(zz)>.05 else Z2; put(SL,np.stack([X3,np.cross(zz,X3),zz],1),el,e)
    g=fl(P['wp']); wd=RH@nz(P['wd']); M[WEP,:,:3]=fr(wd,RH@nz(P['wu'])); M[WEP,:,3]=g
    bk=float(P['bk']); R=RC@rx(-bk*D); put(BAK,R,A3([0,S.nk,-.06*k]),at([0,S.nk,-.06*k])); M[EXT]=M[CHE]; return M
def bake(S,fn):
    """fn(動きの名, 時刻) → 姿の辞書か、行列そのもの"""
    rows=[]; clips=[]; r0=0
    for c in CL:
        n=int(round(LEN[c]*FPS)); m=n+1
        for i in range(m):
            q=fn(c,i/FPS if c!='wind' else i/n); q=pose(S,q) if isinstance(q,dict) else q; rows.append(q)
        clips.append([r0,n,round(n/LEN[c],4),1 if c in LOOP else 0]); r0+=m
    return A3(rows),clips
# ---------- 人の形の部品 ----------
def robe(m,S,q,tile,rep=2,obi='obi',mist=True,pleat=.03,hem=1.,col=(1,1,1)):
    k=S.k; n=[14,9,6][q]; H=A3([.02,.16,.34,.55,.76,.93,1.0,1.13,1.27,1.355,1.41,1.455]); X=A3([.43*hem,.40*hem,.355*hem,.30,.245,.195,.188,.205,.222,.205,.13,.062]); Z=A3([.40*hem,.365*hem,.32*hem,.265,.205,.150,.142,.148,.146,.118,.088,.06]); B=[HEM,HEM,HEM,MID,MID,HIP,HIP,CHE,CHE,CHE,CHE,CHE]; ms=A3([1,.80,.42,.12,0,0,0,0,0,0,0,0])*(1 if mist else 0); sw=A3([1,.7,.45,.2,.05,0,0,0,0,0,0,0])*.75
    if q==2: I=[0,2,4,5,8,9,11]
    elif q==1: I=[0,1,2,3,4,5,7,8,9,10,11]
    else: I=list(range(12))
    a=np.arange(n)/n*2*np.pi; G=[]
    for i in I:
        p=pleat*max(0,1-H[i]/.95)*np.cos(a*n/2+.6); G.append(np.stack([np.sin(a)*(X[i]+p),np.full(n,H[i]),np.cos(a)*(Z[i]+p)-.02*(H[i]>1.1)],-1)*k)
    c=np.clip(A3([.62,.74,.84,.92,1,1,1,1,1,1,1,1])[I],0,1)[:,None]*A3(col); m.grid(G,tile,rep,A3([0,.10,.21,.34,.47,.58,.62,.71,.82,.9,.95,1.])[I],closed=True,bone=A3(B)[I],mist=ms[I],sway=sw[I],col=c,out=1,lb=.5)
    if obi and q<2:
        a=np.arange(n)/n*2*np.pi; G=[np.stack([np.sin(a)*x,np.full(n,y),np.cos(a)*z],-1)*k for y,x,z in ((.93,.206,.160),(1.045,.203,.157))]; m.grid(G,obi,2,closed=True,bone=HIP,out=1)
def neckface(m,S,q,men,hat=None,hair='kami2',top=True,veil=1.,wide=1.):
    k=S.k; h=S.nk/k; sw=lambda v:v
    m.ball(A3([0,h+.125,.0])*k,A3([.088,.115,.100])*k,[10,8,5][q],[6,4,3][q],'hada',bone=HEA,lb=.35)
    if hair: m.ball(A3([0,h+.140,-.012])*k,A3([.099,.118,.112])*k,[10,8,5][q],[4,3,2][q],hair,lat=(.42,1),bone=HEA)
    if top and q<2: m.tube(A3([[0,h+.245,-.07],[0,h+.282,-.03],[0,h+.268,.035],[0,h+.252,.05]])*k,A3([.018,.022,.019,.012])*k,5,hair or 'kami2',bone=HEA)
    # 面の布：ひたいから下がる紙。まん中がすこし前へふくらむ
    r=[6,4,2][q]; c=[5,3,3][q]; v=np.linspace(0,1,r); u=np.linspace(-1,1,c); G=np.zeros((r,c,3)); W=.098*wide*(1+.10*v); G[...,0]=u[None]*W[:,None]; G[...,1]=(h+.215-.30*veil*v)[:,None]; G[...,2]=.118+.026*v[:,None]-.040*u[None]**2+.012*np.sin(v*5)[:,None]; m.grid(G*k,men,1,(1,0),bone=HEA,sway=v*.55,out=(0,0,1),lb=.62)
    if q<2: m.tube(np.stack([np.sin(np.linspace(-2.6,2.6,9))*.106,np.full(9,h+.205),np.cos(np.linspace(-2.6,2.6,9))*.112],1)*k,.0075*k,4,'nawa',bone=HEA,caps=False)
def sleeves(m,S,q,tile,drop=.30,w=.075,hands=True,col=(1,1,1),bare=None):
    k=S.k; n=[10,7,5][q]; a=np.arange(n)/n*2*np.pi
    for sg,U,F,SL in ((1,RU,RF,RS),(-1,LU,LF,LS)):
        if bare==sg:
            m.tube(A3([[sg*(S.sh[0]/k),1.335,0],[sg*(S.sh[0]/k+.13),1.335,0],[sg*(S.sh[0]/k+.265),1.335,0],[sg*(S.sh[0]/k+.40),1.335,0],[sg*(S.sh[0]/k+.52),1.335,0]])*k,A3([.05,.047,.040,.036,.028])*k,n,'hada',bone=A3([U,U,F,F,F]),lb=.45)
        else:
            x0=S.sh[0]/k; R=[(x0-.075,.085,.10,CHE,0),(x0+.05,.082,.10,U,0),(x0+.20,.078,.115,U,0),(x0+.285,.074,.15,F,0),(x0+.37,.066,.13,F,.6),(x0+.47,.060,.12,F,1)]; R=R if q<2 else [R[0],R[2],R[3],R[5]]; G=[]
            for x,rz_,ry_,b,dn in R: 
                y=np.cos(a)*ry_; y=np.where(y<0,y*(1+drop*dn/.12),y); G.append(np.stack([np.full(n,sg*x),1.335+y,np.sin(a)*rz_],-1)*k)
            bone=A3([r[3] for r in R]); bone[-1]=SL; bone[-2]=SL if q<2 else bone[-2]; m.grid(G,tile,1,(1,.35),closed=True,bone=bone,sway=A3([r[4] for r in R])*.5,col=col,out=1,lb=.5)
        if hands:
            x=S.sh[0]/k+.50; m.ball(A3([sg*(x+.015),1.335,0])*k,A3([.050,.022,.038])*k,[6,5,4][q],[3,3,2][q],'hada',bone=F)
            if q==0:
                for z in (-.024,-.008,.009,.025): m.tube(A3([[sg*(x+.045),1.335,z],[sg*(x+.085),1.332,z*1.2],[sg*(x+.108),1.316,z*1.3]])*k,A3([.0095,.008,.003])*k,4,'hada',bone=F,caps=False)
def katana(m,b,L=.72,tile='tetsu',hilt=.26,k=1.,wide=.030,q=0):
    n=[6,4,3][q]; z=np.linspace(0,1,n); G=[]
    for t in z: c=.055*t*t; w=wide*(1-.35*t)*(1 if t<.98 else .1); G.append(A3([[0,-w/2-c,.09+L*t],[.006,-c,.09+L*t],[0,w/2-c,.09+L*t],[-.006,-c,.09+L*t]])*k)
    m.grid(G,tile,1,closed=True,bone=b,out=1); m.tube(A3([[0,.004,-hilt+.07],[0,0,.08]])*k,.0165*k,[6,5,4][q],'zaneA',bone=b); m.tube(A3([[0,0,.080],[0,0,.092]])*k,.042*k,[8,6,4][q],'kin',bone=b)
def spear(m,b,L0=-1.0,L1=1.55,k=1.,q=0,head=.26,shu=True):
    m.tube(A3([[0,0,L0],[0,0,L1]])*k,.0155*k,[6,4,3][q],'shu' if shu else 'ki',bone=b); G=[A3([[w,0,z],[0,h,z],[-w,0,z],[0,-h,z]])*k for z,w,h in ((L1,.010,.010),(L1+.05,.030,.010),(L1+head,.001,.001))]; m.grid(G,'tetsu',1,closed=True,bone=b,out=1); m.tube(A3([[0,0,L1-.05],[0,0,L1]])*k,.022*k,[6,4,3][q],'kin',bone=b)
def yumi(m,b,k=1.,q=0):
    n=[14,8,5][q]; t=np.linspace(-1,1,n); y=np.where(t<0,t*.72,t*1.36); z=-.02-.20*(1-np.abs(t))**0*np.cos(t*np.pi/2)*1.; z=.16*np.cos(t*np.pi/2)-.03*np.cos(t*np.pi*1.5); P=np.stack([0*t,y,z-.13],1)*k; m.tube(P,.0145*k,[5,4,3][q],'kuro',bone=b); m.tube(A3([P[0],P[-1]]),.0035*k,3,'shiro',bone=b,caps=False)
# ---------- 動き（人の形） ----------
def wob(t,f,a,ph=0): return a*np.sin(2*np.pi*f*t+ph)
def human(style,S):
    """武器ごとの構えと打ちこみ"""
    K=dict(
     yari=dict(idle=dict(rh=(.24,.98,-.02),lh=(-.05,1.06,.38),wp=(.24,.98,-.02),wd=(-.18,.10,1),wu=(0,1,0),ry=28,hy=-24,rx=4), wind=[(0,{}),(.45,dict(rh=(.34,1.12,-.42),wp=(.34,1.12,-.42),lh=(-.02,1.12,.10),wd=(-.16,.02,1),ry=48,hy=-42,rx=-6,pz=-.10)),(1,dict(rh=(.35,1.14,-.48),wp=(.35,1.14,-.48),pz=-.14,rx=-8))], act=[(0,dict(rh=(.35,1.14,-.48),wp=(.35,1.14,-.48),lh=(-.02,1.12,.10),wd=(-.16,.02,1),ry=48,hy=-42,rx=-8,pz=-.14)),(.13,dict(rh=(.10,1.10,.52),wp=(.10,1.10,.52),lh=(-.10,1.12,.62),wd=(-.05,-.02,1),ry=-22,hy=16,rx=22,pz=.30,hem=.12)),(.5,dict(pz=.32,rx=24))], rest=[(0,dict(rh=(.10,1.10,.52),wp=(.10,1.10,.52),lh=(-.10,1.12,.62),wd=(-.05,-.02,1),ry=-22,hy=16,rx=24,pz=.32)),(.45,dict(rx=26,pz=.30,rh=(.12,1.0,.46),wp=(.12,1.0,.46))),(.9,dict(rx=6,pz=.05))]),
     kata=dict(idle=dict(rh=(.13,1.00,.30),lh=(.06,.93,.22),wp=(.12,.99,.29),wd=(-.10,.95,.55),wu=(0,-.5,1),ry=6,rx=3), wind=[(0,{}),(.5,dict(rh=(.17,1.62,.02),lh=(.08,1.55,.00),wp=(.16,1.62,.02),wd=(.10,.62,-.85),ry=20,hy=-14,rx=-7,cx=-6,pz=-.08)),(1,dict(rh=(.18,1.66,-.02),lh=(.09,1.58,-.04),wp=(.17,1.66,-.02),wd=(.10,.45,-1),rx=-9,pz=-.10))], act=[(0,dict(rh=(.18,1.66,-.02),lh=(.09,1.58,-.04),wp=(.17,1.66,-.02),wd=(.10,.45,-1),wu=(0,-.5,1),ry=20,hy=-14,rx=-9,cx=-6,pz=-.10)),(.07,dict(rh=(.10,1.38,.50),lh=(.02,1.32,.44),wp=(.09,1.38,.50),wd=(-.05,.45,1),ry=-4,rx=10,pz=.16)),(.14,dict(rh=(-.04,.86,.50),lh=(-.08,.86,.40),wp=(-.04,.86,.50),wd=(-.35,-.42,1),ry=-24,hy=20,rx=22,cx=10,pz=.28,hem=.12)),(.5,dict(pz=.30))], rest=[(0,dict(rh=(-.04,.86,.50),lh=(-.08,.86,.40),wp=(-.04,.86,.50),wd=(-.35,-.42,1),wu=(0,-.5,1),ry=-24,hy=20,rx=22,cx=10,pz=.30)),(.4,dict(rx=24)),(.9,dict(rx=5,cx=0,pz=.04,ry=0,hy=0,rh=(.10,.95,.32),lh=(.04,.90,.25),wp=(.09,.95,.31),wd=(-.1,.7,.7)))]),
     yumi=dict(idle=dict(lh=(-.20,1.0,.36),rh=(.20,.96,.22),wp=(-.20,1.0,.36),wd=(0,0,1),wu=(.15,1,.1),ry=16,hy=-12), wind=[(0,{}),(.35,dict(lh=(-.16,1.42,.42),rh=(-.08,1.42,.36),wp=(-.16,1.42,.42),wu=(.05,1,0),ry=46,hy=-44,rx=-3)),(.85,dict(lh=(-.13,1.40,.52),rh=(.20,1.42,-.14),wp=(-.13,1.40,.52),ry=62,hy=-60)),(1,dict(rh=(.21,1.42,-.17)))], act=[(0,dict(lh=(-.13,1.40,.52),rh=(.21,1.42,-.17),wp=(-.13,1.40,.52),wd=(0,0,1),wu=(.05,1,0),ry=62,hy=-60,rx=-3)),(.05,dict(rh=(.42,1.38,-.30),lh=(-.13,1.39,.55),wp=(-.13,1.39,.55),rx=-6)),(.5,dict(rh=(.44,1.30,-.28),rx=-3))], rest=[(0,dict(rh=(.44,1.30,-.28),lh=(-.13,1.39,.55),wp=(-.13,1.39,.55),wd=(0,0,1),wu=(.05,1,0),ry=62,hy=-60,rx=-3)),(.9,dict(rh=(.20,.96,.22),lh=(-.20,1.0,.36),wp=(-.20,1.0,.36),wu=(.15,1,.1),ry=16,hy=-12))]),
     te=dict(idle=dict(rh=(.13,1.02,.24),lh=(-.13,1.02,.24),rx=5,hx=8), wind=[(0,{}),(.5,dict(rh=(.34,1.46,-.06),lh=(-.34,1.46,-.06),rx=-6,hx=-12)),(1,dict(rh=(.38,1.54,-.10),lh=(-.38,1.54,-.10),rx=-9))], act=[(0,dict(rh=(.38,1.54,-.10),lh=(-.38,1.54,-.10),rx=-9,hx=-12)),(.12,dict(rh=(.06,1.12,.58),lh=(-.06,1.18,.56),rx=22,hx=-4,pz=.26,hem=.14)),(.5,dict(pz=.30))], rest=[(0,dict(rh=(.06,1.12,.58),lh=(-.06,1.18,.56),rx=22,hx=-4,pz=.30)),(.5,dict(rx=18)),(.9,dict(rh=(.13,1.02,.24),lh=(-.13,1.02,.24),rx=6,hx=8,pz=.04))]),
     nagi=dict(idle=dict(rh=(.34,1.02,.10),lh=(.02,1.12,.42),wp=(.34,1.02,.10),wd=(-.42,.62,.75),wu=(0,-1,.4),ry=18,hy=-14,rx=5), wind=[(0,{}),(.5,dict(rh=(.42,1.30,-.24),lh=(.18,1.38,.14),wp=(.42,1.30,-.24),wd=(.75,.55,-.45),ry=52,hy=-44,rx=-5,pz=-.06)),(1,dict(rh=(.42,1.34,-.32),lh=(.22,1.42,.04),wp=(.42,1.34,-.32),wd=(.85,.42,-.62),ry=62,hy=-52,rx=-7,pz=-.10))], act=[(0,dict(rh=(.42,1.34,-.32),lh=(.22,1.42,.04),wp=(.42,1.34,-.32),wd=(.85,.42,-.62),wu=(0,-1,.4),ry=62,hy=-52,rx=-7,pz=-.10)),(.09,dict(rh=(.26,1.12,.32),lh=(-.02,1.10,.46),wp=(.26,1.12,.32),wd=(.10,-.10,1),ry=10,hy=-6,rx=12,pz=.10)),(.2,dict(rh=(-.02,1.02,.34),lh=(-.30,1.00,.30),wp=(-.02,1.02,.34),wd=(-1,-.16,.25),ry=-46,hy=38,rx=14,pz=.18,hem=.10)),(.5,dict(pz=.2))], rest=[(0,dict(rh=(-.02,1.02,.34),lh=(-.30,1.00,.30),wp=(-.02,1.02,.34),wd=(-1,-.16,.25),wu=(0,-1,.4),ry=-46,hy=38,rx=14,pz=.2)),(.5,dict(rx=17)),(.9,dict(ry=6,hy=-4,rx=6,pz=.03,rh=(.30,1.0,.14),lh=(0,1.1,.42),wp=(.30,1.0,.14),wd=(-.42,.55,.8)))]),
    )[style]; I={**BASE,**K['idle']}; two=style in('yari','nagi')
    def hold(P,t=0):   # 武器が手からずれないように、左手を柄の上へ
        P={**{k:A3(v,float) for k,v in BASE.items()},**{k:A3(v,float) for k,v in P.items()}}
        if two: d=nz(P['wd']); P['lh']=P['wp']+d*(.44 if style=='yari' else .46)
        return P
    def f(c,t):
        if c=='idle': P=track([(0,I)],0); s=np.sin(2*np.pi*t/2.4); P=hold(P); P['py']=P['py']+.018*s; P['rx']=P['rx']+1.4*s; P['hz']=A3(4.*np.sin(2*np.pi*t/2.4+1)); P['hx2']=A3(.02*np.sin(2*np.pi*t/2.4+.5)); return P
        if c=='move': P=track([(0,I)],0); s=np.sin(2*np.pi*t/.96); c2=np.cos(4*np.pi*t/.96); P['rx']=P['rx']+15; P['hx']=P.get('hx',0)-8.; P['py']=A3(.030*c2); P['hem']=A3(.20+.03*s); P['hx2']=A3(.05*s); P['rz']=A3(3.5*s); P['ry']=P['ry']+5*s; P['bk']=A3(26.+6*s); P=hold(P); P['rh']=P['rh']+A3([0,.02*c2,0]); return P
        if c in('wind','act','rest'):
            keys=K[c]; keys=[(keys[0][0],{**I,**keys[0][1]})]+keys[1:]; P=hold(track(keys,t)); 
            if c=='wind' and t>.6: P['rh']=P['rh']+A3([np.sin(t*90)*.004,np.cos(t*77)*.004,0])   # ふるえて、来る事を知らせる
            return P
        lim=dict(wp=(.42,.62,.10),wd=(.5,-.2,1),lh=(-.34,.9,.1),rh=(.40,.72,.10))
        if c=='hurt': return track([(0,I),(.07,dict(rx=-20,cx=-10,hx=-18,py=.02,pz=-.10,rh=(.42,1.25,.22),lh=(-.42,1.22,.24),wp=(.42,1.25,.22),wd=(.4,.7,.6),ry=-14)),(.4,{**I})],t)
        if c=='hurt2': P=track([(0,I),(.08,dict(rx=-24,cx=-14,hx=-22,hz=12,pz=-.14,rh=(.48,1.18,.0),lh=(-.48,1.12,.04),wp=(.48,1.18,0),wd=(.7,.4,.5),ry=18)),(.35,dict(rx=16,cx=20,hx=24,hz=-10,pz=-.05,py=-.10,rh=(.24,.72,.34),lh=(-.22,.72,.34),wp=(.24,.72,.34),wd=(.2,-.2,1),ry=-8)),(1.1,dict(rx=20,hz=12)),(1.4,{**I})],t); P['rz']=A3(5*np.sin(t*7)); return P
        if c=='air': s=np.sin(2*np.pi*t/.5); return dict(rx=-14,cx=-18,hx=-24,rh=(.52,1.52,.02+.05*s),lh=(-.52,1.50,-.05*s),wp=(.52,1.52,.02),wd=(.8,.5,.2),hem=-.10+.08*s,hx2=.06*s,bk=-30)
        if c=='down': return track([(0,dict(rx=30,cx=24,hx=20,py=-.10,pz=.05,rh=(.36,.55,.42),lh=(-.36,.55,.42),wp=(.36,.55,.42),wd=(.6,0,.8))),(.12,dict(rx=50,cx=30,py=-.24,hx=26)),(.7,dict(rx=48,py=-.20))],t)
        if c=='up': return track([(0,dict(rx=48,cx=30,hx=26,py=-.20,pz=.05,rh=(.36,.55,.42),lh=(-.36,.55,.42),wp=(.36,.55,.42),wd=(.6,0,.8))),(.5,{**BASE,**I})],t)
        if c=='call':
            if style=='te': P=track([(0,I),(.4,dict(rx=-4,hx=-6,rh=(.10,1.40,.22),lh=(-.44,1.30,.40))),(1.2,dict(lh=(-.34,1.44,.46),rx=2)),(2.4,dict(lh=(-.46,1.28,.42)))],t); P['hz']=A3(10*np.sin(t*2.2)); return P
            P=track([(0,I),(.3,dict(rx=-8,hx=-12,rh=(.34,1.70,.10),wp=(.34,1.70,.10),wd=(-.2,1,.2))),(2.4,{})],t); return P
        if c=='guard': P=track([(0,I)],0); s=np.sin(2*np.pi*t/1.6); P.update({k:A3(v,float) for k,v in dict(rh=(.36,1.10,.34),lh=(-.30,1.36,.40),wp=(.36,1.10,.34),wd=(-.78,.36,.12),wu=(0,0,1),rx=9,cx=4,ry=8,hy=-6,hx=6).items()}); P['py']=A3(-.03+.010*s); return P
        if c=='rise': return track([(0,{**BASE,**I,**dict(rx=32,cx=30,hx=40,py=-.30,rh=(.18,.62,.24),lh=(-.18,.62,.24),wp=(.18,.62,.24))}),(.35,dict(rx=6,cx=4,hx=-10,py=.03)),(.6,{**BASE,**I})],t)
        if c=='bow': return track([(0,{**BASE,**I}),(.35,dict(rh=(.10,.98,.24),lh=(-.10,.98,.24),wp=(.30,.4,.1),wd=(.2,-.3,1),rx=0,ry=0,hy=0)),(.95,dict(rx=16,cx=44,hx=16,rh=(.12,.80,.38),lh=(-.12,.80,.38),wp=(.3,.2,.1))),(1.6,dict(cx=46))],t)
    return f
# ---------- 9 種 ----------
def ashi(q):
    m=Mesh(T); S=Sk(); robe(m,S,q,'nuno1',2,obi='nawa'); sleeves(m,S,q,'nuno1',.16); neckface(m,S,q,'men0',hair='kami2',top=False); h=S.nk; n=[14,10,6][q]; a=np.arange(n)/n*2*np.pi
    G=[np.stack([np.sin(a)*r,np.full(n,h+y),np.cos(a)*r+.008],-1) for r,y in ((.262,.170),(.205,.212),(.11,.285),(.02,.335))]; m.grid(G,'kuro',2,(.1,1),closed=True,bone=HEA,out=1); m.grid([G[0],G[0]*A3([.55,1,.55])+A3([0,.05,0])],'yami',1,closed=True,bone=HEA,flip=False,out=-1,lb=.1)
    # 胴丸
    a=np.arange(n)/n*2*np.pi; G=[np.stack([np.sin(a)*x,np.full(n,y),np.cos(a)*z-.012],-1) for y,x,z in ((.95,.222,.176),(1.10,.222,.170),(1.24,.225,.168),(1.335,.175,.150))]; m.grid(G,'zaneA',2,(0,1),closed=True,bone=CHE,out=1)
    if q<2:
        for i in range(5): t=(i-2)*.62; m.box([np.sin(t)*.235,.86,np.cos(t)*.19],[.125,.17,.014],'zaneA',ry(t)@rx(-.16),bone=HIP,uvb=(0,.0,.5,.5))
    spear(m,WEP,q=q); return m,S,human('yari',S),False
def ban(q):
    m=Mesh(T); S=Sk(); robe(m,S,q,'nuno3',2); sleeves(m,S,q,'nuno3',.26); neckface(m,S,q,'men1')
    # 肩衣：ぴんと張った肩
    for sg in (1,-1):
        r=[4,3,2][q]; t=np.linspace(0,1,r); G=np.zeros((r,5,3)) if q<2 else np.zeros((r,3,3)); c=G.shape[1]; w=np.linspace(0,1,c)
        for i in range(r): G[i]=np.stack([sg*(.035+w*(.06+.30*t[i])),1.02+t[i]*.375+.030*t[i]*np.sin(w*np.pi)*0+w*.028*t[i],.165-.035*t[i]-.02*w-.10*t[i]*w*.4],-1)
        B=G.copy(); B[...,2]=-.150+.02*w; m.grid(G,'kami',1,(0,1),bone=CHE,out=(0,0,1)); m.grid(B,'kami',1,(0,1),bone=CHE,out=(0,0,-1)); m.grid(np.stack([G[-1],B[-1]]),'kami',1,(.8,1),bone=CHE,out=(0,1,0)); m.grid(np.stack([G[:,-1],B[:,-1]],0),'kami',1,(.4,1),bone=CHE,out=(sg,0,0))
    katana(m,WEP,q=q)
    if q<2: m.tube([[-.17,.98,.14],[-.24,.96,-.10],[-.30,.90,-.52]],[.020,.019,.014],5,'kuro',bone=HIP)
    return m,S,human('kata',S),False
def yumiya(q):
    m=Mesh(T); S=Sk(); robe(m,S,q,'nuno2',2); sleeves(m,S,q,'nuno2',.20,bare=-1); neckface(m,S,q,'men2',top=False); h=S.nk
    m.tube([[0,h+.225,-.02],[0,h+.30,-.035],[0,h+.365,-.085]],[.092,.070,.03],[8,6,4][q],'kuro',sq=.8,up=(0,0,1),bone=HEA)      # 侍烏帽子
    m.box([.02,1.20,-.175],[.13,.42,.075],'shu',rz(.35),bone=CHE)
    if q<2:
        for i in range(5): m.tube([[-.05+i*.022,1.36,-.175],[-.145+i*.026,1.62,-.19]],[.005,.005],3,'ki',bone=CHE,caps=False); m.box([-.137+i*.026,1.60,-.19],[.020,.09,.004],'shiro',rz(.35),bone=CHE)
    yumi(m,WEP,q=q); return m,S,human('yumi',S),False
def koshi(q):
    m=Mesh(T); S=Sk(.96,.92); robe(m,S,q,'nuno0',2,col=(.95,.86,1)); k=S.k
    # 打掛：前が開いた、すそを引く上着
    n=[13,9,6][q]; a=np.linspace(.62,2*np.pi-.62,n); H=[(.015,.60,.62),(.20,.50,.50),(.45,.37,.36),(.72,.285,.27),(.95,.235,.215),(1.15,.232,.190),(1.30,.232,.165),(1.385,.165,.125)]; H=H if q<2 else H[::2]+[H[-1]]; G=[np.stack([np.sin(a)*x,np.full(n,y),np.cos(a)*z-.045-.13*max(0,.5-y)*(np.cos(a)<0)],-1)*k for y,x,z in H]; B=[HEM if y<.4 else MID if y<.8 else HIP if y<1.0 else CHE for y,_,_ in H]; m.grid(G,'uchi',1,(0,1),bone=A3(B),mist=A3([max(0,1-y/.42) for y,_,_ in H]),sway=A3([max(0,1-y/.8)*.8 for y,_,_ in H]),out=(0,0,-1)); sleeves(m,S,q,'uchi',.62)
    neckface(m,S,q,'men3',top=False,veil=1.10); h=S.nk/k
    # 長い髪
    r=[7,5,3][q]; c=[7,5,3][q]; t=np.linspace(0,1,r); u=np.linspace(-1,1,c); G=np.zeros((r,c,3)); G[...,0]=u[None]*(.095+.055*np.sin(t*2.4))[:,None]; G[...,1]=(h+.19-1.02*t)[:,None]; G[...,2]=(-.095-.055*np.sin(t*2)-.05*t)[:,None]+.045*u[None]**2; m.grid(G*k,'kami2',2 if q<2 else 1,(1,0),bone=np.where(t<.18,HEA,BAK),sway=t*.8,out=(0,0,-1))
    for sg in (1,-1):
        G=np.zeros((r,3,3)); w=A3([-1,0,1])*.020; G[...,0]=sg*(.098+.022*np.sin(t*3))[:,None]+w[None]*.5; G[...,1]=(h+.15-.60*t)[:,None]; G[...,2]=(.045+.03*np.sin(t*2.2))[:,None]+w[None]; m.grid(G*k,'kami2',1,(1,0),bone=HEA,sway=t*.6,out=(sg,0,0))
    return m,S,human('te',S),False
def armour(q,S,lace,wid=1.,jin=False):
    m=Mesh(T); k=S.k; robe(m,S,q,'yami',1,obi=None,hem=.82,pleat=.02); n=[16,10,7][q]; a=np.arange(n)/n*2*np.pi; el=lambda y,x,z,o=0: np.stack([np.sin(a)*x,np.full(n,y),np.cos(a)*z+o],-1)*k
    m.grid([el(.94,.245,.20),el(1.05,.262,.215),el(1.20,.275,.215),el(1.32,.235,.180),el(1.40,.140,.115)],lace,2,(0,1),closed=True,bone=CHE,out=1); m.box(A3([0,1.21,.205])*k,A3([.20,.17,.03])*k,'kin' if jin else 'kuro',bone=CHE,taper=(.8,1))
    # 草摺（くさずり）
    for i in range([8,6,4][q]):
        c=[8,6,4][q]; t=(i+.5)/c*2*np.pi; R=ry(t)@rx(-.30); m.box(A3([np.sin(t)*.30,.755,np.cos(t)*.255])*k,A3([.215,.34,.020])*k,lace,R,bone=HIP,uvb=(0,0,1,1)); 
        if q==0: m.box(A3([np.sin(t)*.352,.592,np.cos(t)*.307])*k,A3([.218,.020,.028])*k,'kin',R,bone=HIP)
    # 大袖
    for sg,U in ((1,RU),(-1,LU)):
        x=S.sh[0]/k; m.box(A3([sg*(x+.135),1.305,0])*k,A3([.045,.33,.32])*k,lace,rz(sg*.20),bone=U,uvb=(0,0,1,1)); 
        if q==0: m.box(A3([sg*(x+.115),1.475,0])*k,A3([.050,.03,.33])*k,'kin',rz(sg*.20),bone=U)
        m.tube(A3([[sg*(x+.04),1.335,0],[sg*(x+.265),1.335,0],[sg*(x+.40),1.335,0],[sg*(x+.51),1.335,0]])*k,A3([.075,.066,.062,.050])*k,[7,5,4][q],'kuro',bone=A3([U,U,RF if sg>0 else LF,RF if sg>0 else LF])); m.box(A3([sg*(x+.40),1.345,0])*k,A3([.20,.10,.125])*k,'kon' if lace!='zaneS' else 'shu',bone=RF if sg>0 else LF); m.ball(A3([sg*(x+.545),1.335,0])*k,A3([.060,.045,.052])*k,[6,5,4][q],[3,3,2][q],'kuro',bone=RF if sg>0 else LF)
    return m
def kabuto(m,S,q,face,maedate='kuwa',lace='zaneA'):
    k=S.k; h=S.nk/k; n=[12,9,6][q]; m.ball(A3([0,h+.205,-.005])*k,A3([.142,.150,.158])*k,n,[4,3,2][q],'kuro',lat=(.5,1),bone=HEA); m.tube(A3([[0,h+.350,-.01],[0,h+.375,-.01]])*k,A3([.028,.016])*k,6,'kin',bone=HEA)
    a=np.linspace(-1.05,1.05,[7,5,3][q]); m.grid([np.stack([np.sin(a)*r,np.full(len(a),h+y),np.cos(a)*r2],-1)*k for r,r2,y in ((.140,.155,.212),(.190,.235,.180))],'kuro',1,bone=HEA,out=(0,1,0))
    a=np.linspace(1.15,2*np.pi-1.15,[11,7,4][q])                              # しころ
    m.grid([np.stack([np.sin(a)*r,np.full(len(a),h+y),np.cos(a)*r2-.01],-1)*k for r,r2,y in ((.145,.160,.215),(.205,.215,.115),(.265,.270,.020))],lace,2,(1,.2),bone=HEA,out=(0,.3,-1))
    for sg in (1,-1): m.box(A3([sg*.205,h+.205,.095])*k,A3([.09,.105,.016])*k,'shu',ry(sg*.65),bone=HEA)     # 吹返し
    if maedate=='kuwa':
        for sg in (1,-1): t=np.linspace(0,1,[6,4,3][q]); m.tube(np.stack([sg*(.025+.125*np.sin(t*1.5)),h+.225+.33*t,.165+.02*t-.05*t*t],1)*k,(.024*(1-t*.55))*k,4,'kin',sq=.35,up=(0,0,1),bone=HEA)
        m.box(A3([0,h+.235,.165])*k,A3([.075,.055,.016])*k,'kin',bone=HEA)
    else:      # 組頭：欠けた扇の前立て
        G=np.zeros((2,[9,6,4][q],3)); t=np.linspace(-.95,.95,G.shape[1]); 
        for i,r in enumerate((.05,.25)): G[i]=np.stack([np.sin(t)*r,h+.235+np.cos(t)*r,np.full(len(t),.168-.02*i)],-1)*k
        m.grid(G,'kin',1,bone=HEA,out=(0,0,1))
    if face is None:      # 中は、から。奥に、うすい光が二つ
        m.ball(A3([0,h+.125,.01])*k,A3([.112,.125,.118])*k,[8,6,4][q],[4,3,2][q],'yami',bone=HEA,lb=.0)
        for sg in (1,-1): m.ball(A3([sg*.040,h+.150,.112])*k,A3([.0165,.0075,.008])*k,6,2,'hi',(.7,1),bone=HEA,lb=1.)
        m.grid(np.stack([np.stack([np.sin(t:=np.linspace(-.9,.9,5))*.128,np.full(5,h+y),np.cos(t)*z],-1)*k for y,z in ((.105,.130),(.045,.140),(.005,.105))]),'shu',1,bone=HEA,out=(0,0,1))      # 面頬
    else: neckface(m,S,q,face,hair=None,top=False,wide=1.15)
def yoroi(q):
    S=Sk(1.24,1.12); m=armour(q,S,'zaneA'); kabuto(m,S,q,None); k=S.k; m.tube(A3([[0,0,-.95],[0,0,1.15]])*k,.019*k,[6,5,4][q],'kuro',bone=WEP); z=np.linspace(0,1,[6,4,3][q]); G=[A3([[0,-.045*(1-t*.6)+.20*t*t,1.15+.62*t],[.008,.20*t*t,1.15+.62*t],[0,.045*(1-t)*.9+.22*t*t,1.15+.62*t],[-.008,.20*t*t,1.15+.62*t]])*k*A3([1,-1,1]) for t in z]; m.grid(G,'tetsu',1,closed=True,bone=WEP,out=1); m.tube(A3([[0,0,1.12],[0,0,1.16]])*k,.05*k,8,'kin',bone=WEP); return m,S,human('nagi',S),False
def taisho(q):
    S=Sk(1.36,1.12); m=armour(q,S,'zaneS',jin=True); kabuto(m,S,q,'menT','ogi','zaneS'); k=S.k
    # 陣羽織
    n=[11,8,5][q]; a=np.linspace(.75,2*np.pi-.75,n); H=[(.36,.44,.42),(.70,.36,.34),(1.0,.305,.265),(1.25,.300,.235),(1.415,.20,.15)]; m.grid([np.stack([np.sin(a)*x,np.full(n,y),np.cos(a)*z-.02-.10*max(0,.9-y)*(np.cos(a)<0)],-1)*k for y,x,z in H],'jin',2,(0,1),bone=A3([MID,MID,HIP,CHE,CHE]),sway=A3([.8,.4,.1,0,0]),out=(0,0,-1)); spear(m,WEP,-1.0,1.45,k,q,.34,False)
    G=[A3([[w,0,1.52-.0],[0,.008,1.52+.03],[-w,0,1.52],[0,-.008,1.52-.03]])*k for w in (.17,.002)]; m.box(A3([0,0,1.53])*k,A3([.30,.012,.035])*k,'tetsu',bone=WEP); return m,S,human('nagi',S),False
def rigid(fn,nb=NB):
    """体の無い物（火の玉・提灯・反物・折り鶴）：骨ごとの（回し, 休みの点, 今の点）を返す関数から"""
    def f(c,t):
        M=np.zeros((NB,3,4)); M[:,:,:3]=np.eye(3)
        for b,(R,rest,at) in fn(c,t).items(): M[b,:,:3]=R; M[b,:,3]=A3(at,float)-R@A3(rest,float)
        return M
    return f
def hi(q):
    """火の玉：燃える面の布。炎そのものは Fx が重ねる"""
    m=Mesh(T); r=[7,5,3][q]; c=[5,3,3][q]; v=np.linspace(0,1,r); u=np.linspace(-1,1,c); G=np.zeros((r,c,3)); G[...,0]=u[None]*.135*(1-.15*v[:,None]); G[...,1]=(.47-.36*v)[:,None]; G[...,2]=.105+.03*np.sin(v*4)[:,None]-.05*u[None]**2; m.grid(G,'men4',1,(1,0),bone=0,sway=v*1.,out=(0,0,1),lb=1.,col=np.clip(1-.45*np.abs(v-.35)[:,None],0,1)*A3([1,.98,.95])); m.ball([0,.28,0],[.125,.15,.12],[8,6,4][q],[5,4,3][q],'hi',bone=1,lb=1.)
    def fn(c,t):
        s=np.sin(2*np.pi*t/2.4); y=.03*s if c in('idle','rest','guard','call') else 0; k=1.; tilt=0; z=0; sp=0
        if c=='move': tilt=.45; y=.04*np.sin(2*np.pi*t/.96)
        if c=='wind': k=1+.35*ease(t)+.05*np.sin(t*60); y=.12*ease(t); tilt=-.35*ease(t)
        if c=='act': k=.8; z=.25*min(1,t/.12); tilt=.6
        if c in('hurt','hurt2','air'): tilt=-.9+.6*np.sin(t*20); k=.85
        if c=='down': y=-.12; k=.8
        if c=='rise': k=.2+.8*min(1,t/.6)
        if c=='bow': k=max(.25,1-.4*t); y=.1*t
        R=rx(tilt)*k; return {b:(R,[0,.28,0],[0,.28+y,z]) for b in range(NB)}
    return m,None,rigid(fn),False
def cho(q):
    m=Mesh(T); n=[14,10,7][q]; r=[11,7,4][q]; a=np.arange(n)/n*2*np.pi; t=np.linspace(0,1,r); G=[]
    for i,v in enumerate(t): R=.10+.155*np.sin(np.pi*(.12+.76*v))**.8+(.008 if i%2 else -.006)*(q==0); G.append(np.stack([np.sin(a)*R,np.full(n,.13+.50*v),np.cos(a)*R],-1))
    m.grid(G,'cho',1,(0,1),closed=True,bone=0,out=1,lb=1.,col=np.clip(A3([.70+.30*np.sin(np.pi*v) for v in t]),0,1)[:,None]*A3([1,1,1]))
    for y,r0 in ((.11,.135),(.63,.120)): m.tube([[0,y-.022,0],[0,y+.022,0]],[r0,r0],n,'kuro',bone=0)
    m.tube([[0,.65,0],[0,.80,0]],.009,4,'nawa',bone=0); 
    if q<2:
        for i in range(5): m.box([(i-2)*.045,.030,0],[.012,.13,.012],'shu',bone=1,sway=.6)
    # 裂けた口から出る、紙の舌
    G=np.zeros((4,3,3)); v=np.linspace(0,1,4); G[...,0]=A3([-1,0,1])[None]*.052*(1-.3*v[:,None]); G[...,1]=(.30-.20*v)[:,None]; G[...,2]=(.245+.07*np.sin(v*2.4))[:,None]; m.grid(G,'men5',1,(1,.2),bone=0,sway=v,out=(0,0,1),lb=.8)
    def fn(c,t):
        s=np.sin(2*np.pi*t/2.4); R=rz(.10*s); y=.02*s; k=1.
        if c=='move': R=rx(.38)@rz(.16*np.sin(2*np.pi*t/.96)); y=.03*np.sin(4*np.pi*t/.96)
        if c=='wind': k=1+.42*ease(t)+.03*np.sin(t*70)*t; R=rz(.12*np.sin(t*50)*t); y=.10*t
        if c in('act','rest'): k=1.5
        if c in('hurt','hurt2','air'): R=rx(-.7)@rz(.6*np.sin(t*18))
        if c=='down': R=rx(1.2); y=-.25
        if c=='rise': k=.3+.7*min(1,t/.6)
        if c=='bow': R=rx(.8*min(1,t)); y=-.1*t
        o={0:(R*k,[0,.72,0],[0,.72+y,0])}; o[1]=(R@rx(.3*np.sin(t*5))*k,[0,.10,0],A3([0,.72+y,0])+R@A3([0,-.62*k,0])); return o
    return m,None,rigid(fn),False
def tan(q):
    """反物の霊：骨 12 本の、長い布。前のはしに面"""
    m=Mesh(T); L=3.0; seg=[24,15,11][q]; c=[4,3,2][q]; z=np.linspace(.30,.30-L,seg+1); u=np.linspace(-1,1,c); b=np.clip(np.round((.30-z)/L*11),0,11); G=np.zeros((seg+1,c,3)); G[...,0]=u[None]*(.27-.10*np.linspace(0,1,seg+1)[:,None]**2); G[...,1]=.55+.012*u[None]**2; G[...,2]=z[:,None]; per=seg//3
    for k in range(3):
        i0=k*per; i1=(k+1)*per if k<2 else seg; g=G[i0:i1+1]; W=s_uv=None; n=i1-i0+1; vv=np.linspace(0,1,n); Q=np.transpose(g,(1,0,2)); m.grid(Q,'tan',1,(0,1),bone=np.broadcast_to(b[i0:i1+1][None],(c,n)),sway=np.broadcast_to((np.linspace(i0,i1,n)/seg*.7)[None],(c,n)),out=(0,1,0),mist=np.broadcast_to(np.clip((np.linspace(i0,i1,n)/seg-.80)/.2,0,1)[None],(c,n)))
    v=np.linspace(0,1,4); G=np.zeros((4,3,3)); G[...,0]=A3([-1,0,1])[None]*.15; G[...,1]=(.62-.40*v)[:,None]; G[...,2]=.335+.02*v[:,None]; m.grid(G,'men5',1,(1,0),bone=0,sway=v*.4,out=(0,0,1),lb=.62); m.tube([[-.27,.56,.30],[.27,.56,.30]],.040,[7,5,4][q],'tan',vr=(0,.2),bone=0)
    B=A3([.30-i/11*L for i in range(12)])
    def fn(c,t):
        amp=.17; f=1/1.2; sp=0; rise=0; curl=0; ph=2*np.pi*t*f
        if c=='idle': ph=2*np.pi*t/1.2; amp=.20
        if c=='move': ph=2*np.pi*t/.48; amp=.13
        if c in('wind',): curl=ease(min(1,t/.7)); amp=.10; ph=t*9
        if c=='act': amp=.03; ph=t*20
        if c=='rest': amp=.16*min(1,t); ph=t*6
        if c in('hurt','hurt2','air'): amp=.30; ph=t*16
        if c=='down': amp=.05; rise=-.45
        if c=='up': rise=-.45*(1-t/.5)
        if c=='rise': curl=1-min(1,t/.6)
        o={}; p=A3([0,.55+rise,.30-(.45*curl)]); th=0
        for i in range(12):
            a=amp*np.cos(ph-i*.62)*(.45+.55*i/11)*3.2+curl*(1.9 if i else 0)*(i*.36)*(1 if i<9 else 1); a2=.22*np.sin(ph*.5-i*.4)*(.3+.7*i/11)*(1-curl); d=A3([np.sin(a2)*np.cos(a),np.sin(a),-np.cos(a)*np.cos(a2)]); 
            if i: p=p+dprev*(L/11)
            zz=-d; x=nz(np.cross(A3([0,1.,0]) if abs(d[1])<.98 else A3([0,0,1.]),zz)); x=A3([1.,0,0])-zz*zz[0]; x=nz(x); R=np.stack([x,np.cross(zz,x),zz],1)@rz((.75*np.sin(ph*.5-i*.55)+.45)*min(1,i/3)*(1-curl)); o[i]=(R,[0,.55,B[i]],p.copy()); dprev=d
        if c=='bow': pass
        return o
    return m,None,rigid(fn),False
def crane(q):
    """折り鶴。面 1 枚 = 骨 1 本。広げた 1 枚の紙（正方形）から、行列だけで折り上がる"""
    H=.5; V=dict(b=(0,.0,-.02),n=(0,.10,.20),hd=(0,.40,.34),bk=(0,.31,.47),t=(0,.36,-.42),r=(0,.17,0),wL=(-.62,.30,.02),wR=(.62,.30,.02),fl=(-.055,.05,.17),fr=(.055,.05,.17),gl=(-.055,.05,-.20),gr=(.055,.05,-.20))
    S1=dict(b=(0,0),n=(0,.25),hd=(0,.42),bk=(0,.5),t=(0,-.5),r=(0,0),wL=(-.5,0),wR=(.5,0),fl=(-.25,.25),fr=(.25,.25),gl=(-.25,-.25),gr=(.25,-.25))
    f=[('r','wL','fl'),('r','gl','wL'),('r','wR','fr'),('r','gr','wR'),('r','fl','gl'),('r','fr','gr'),('b','fl','fr'),('b','gl','gr'),('fl','fr','hd'),('gl','gr','t'),('hd','bk','n')]
    m=Mesh(T); FL=[]; ST=dict(r=(0,0))
    for i,(a,b,c) in enumerate(f):
        P=A3([V[a],V[b],V[c]],float); N=nz(np.cross(P[1]-P[0],P[2]-P[0])); uv=m.uv('washi',A3([S1[a][0],S1[b][0],S1[c][0]])+.5,A3([S1[a][1],S1[b][1],S1[c][1]])+.5); m.raw(P,np.repeat(N[None],3,0),uv,[[0,1,2]],(1,1,1),.5,i); Q=A3([[S1[a][0],0,S1[a][1]],[S1[b][0],0,S1[b][1]],[S1[c][0],0,S1[c][1]]],float); FL.append((P,N,Q))
    def aff(P,N,Q,M):   # 3 点と法線を、別の 3 点と法線へ移す行列
        A=np.stack([P[1]-P[0],P[2]-P[0],N],1); n2=np.cross(Q[1]-Q[0],Q[2]-Q[0]); l=np.linalg.norm(n2); n2=n2/l if l>1e-9 else N; B=np.stack([Q[1]-Q[0],Q[2]-Q[0],n2],1); R=B@np.linalg.inv(A); return R,Q[0]-R@P[0]
    def fold(e):
        """e = 0 広げた紙 … 1 できあがり"""
        o=[]
        for P,N,Q in FL:
            w=Q*(1-e)+P*e; bump=np.sin(np.pi*e); w=w.copy(); w[:,1]+=bump*.22*np.abs(w[:,0])+bump*.10*np.abs(w[:,2]); w=w@rx(-1.35*(1-e)).T; o.append(aff(P,N,w,None))
        return o
    def flap(t):
        a=.62*np.sin(2*np.pi*t/.8); o=[]; 
        for P,N,Q in FL:
            w=P.copy()
            for j in range(3):
                if abs(w[j,0])>.3: s=np.sign(w[j,0]); r=A3([abs(w[j,0]),w[j,1]-.17]); c_,s_=np.cos(a),np.sin(a); w[j,0]=s*(r[0]*c_-r[1]*s_); w[j,1]=.17+r[0]*s_+r[1]*c_
                w[j,1]-=.05*np.sin(2*np.pi*t/.8+.6)*(1 if abs(P[j,0])<.3 else 0)
            o.append(aff(P,N,w,None))
        return o
    rows=[]; n0=9
    for i in range(n0+1):
        M=np.zeros((NB,3,4)); 
        for b,(R,t) in enumerate(fold(ease(i/n0))): M[b,:,:3]=R; M[b,:,3]=t
        rows.append(M)
    n1=12
    for i in range(n1+1):
        M=np.zeros((NB,3,4))
        for b,(R,t) in enumerate(flap(i/n1*.8)): M[b,:,:3]=R; M[b,:,3]=t
        rows.append(M)
    return m,None,(A3(rows),[[0,n0,n0/.6,0],[n0+1,n1,n1/.8,1]]),True
KINDS=[('ashi',ashi),('ban',ban),('yumi',yumiya),('koshi',koshi),('yoroi',yoroi),('hi',hi),('cho',cho),('tan',tan),('taisho',taisho),('crane',crane)]
FAR=dict(yoroi=(8,17),taisho=(9,19),tan=(8,18),crane=(7,99),hi=(6,14),cho=(7,15)); COP=[8,24,40]
if __name__=='__main__':
    P=tpk.Pack(); V=[]; F=[]; nv=ni=0; K=[]; an={}
    for i,(name,fn) in enumerate(KINDS):
        L=[]; far=FAR.get(name,(7,15))
        for q in range(3 if name!='crane' else 1):
            m,S,mo,paper=fn(q); A,f=m.done(); L.append(dict(v=[nv,len(A)],i=[ni,f.size],copies=COP[q] if not paper else 40,hull=q==0 or (q==1),far=float(far[q]) if q<2 else 999.)); V.append(A); F.append(f+nv); nv+=len(A); ni+=f.size
            if q==0: rows,cl=(bake(S,mo) if not isinstance(mo,tuple) else mo); an[i]=rows
        used=int(max(v[:,12].max() for v in V[-(3 if name!='crane' else 1):]))+1; an[i]=an[i][:,:used]; K.append(dict(id=name,paper=paper,bones=used,clips=cl,lods=L)); print(name,'bones',used,'tri',[l['i'][1]//3 for l in L],'v',[l['v'][1] for l in L],'rows',len(an[i]))
    V=np.concatenate(V); F=np.concatenate(F); P.h['kinds']=K; P.quant('cp',V[:,0:3],'i16'); N=nz(V[:,3:6])*127; P.add('cn',np.concatenate([np.round(N),np.zeros((len(V),1))],1),'i8'); P.add('cc',np.round(np.clip(V[:,6:10],0,1)*255),'u8'); P.quant('cu',V[:,10:12],'u16'); P.add('cb',np.stack([V[:,12],np.round(np.clip(V[:,13],0,1)*255),np.round(np.clip(V[:,14],0,1)*255),0*V[:,0]],1),'u8'); P.add('ci',F,'u32')
    for i in an: P.add('an%d'%i,an[i].reshape(len(an[i]),-1),'f16')
    n=P.write(tpk.PACKS+'crowd.tpk'); import gzip; print('crowd.tpk',n,'gz',len(gzip.compress(open(tpk.PACKS+'crowd.tpk','rb').read(),6)))
