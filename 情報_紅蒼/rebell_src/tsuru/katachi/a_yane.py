# 5 大屋根と御角櫓：空のちかく
from siro import *
LOOK=dict(light=[.40,.72,-.56],rim=[.50,.58,1.],rim2=[1.,.62,.30],glow=.5,threshold=.95,vignette=.2,saturation=1.05)
def deck(A,F,M,x0,z0,x1,z1,y,rails=()):
    floor(F,x0,z0,x1,z1,y,'ita',2.2,1.3,gl=.35,rot=True); A.rect(x0,z0,x1,z1,y); 
    for a,b,o in (((x0,z0),(x1,z0),(0,-1)),((x1,z1),(x0,z1),(0,1)),((x0,z1),(x0,z0),(-1,0)),((x1,z0),(x1,z1),(1,0))): wall(M,a,b,y-.34,y,'keta',2.6,.34,o,2.)
    for a,b in rails: rail(M,a,b,y,h=.95,step=2.3)
def oti(M,a,b,y1,o,col=(.7,.68,.78),y0=-22.3,tile='kabe'):
    """屋根の下から、下の闇へおちていく壁（下へ行くほど、夜にとける）"""
    a,b=V(*a),V(*b); L=np.linalg.norm(b-a); ys=(y1,y1-3.2,y1-7.5,y1-12.,y0); ks=(1.,.50,.22,.11,.06); n=max(1,int(round(L/3.)))
    for i in range(n):
        p,q=a+(b-a)*i/n,a+(b-a)*(i+1)/n; G=np.array([[V(p[0],y,p[1]),V(q[0],y,q[1])] for y in ys]); M.grid(G,tile,1,out=(o[0],0,o[1]),col=np.array([[V(*col)*k*V(1,1,1+.25*(1-k))]*2 for k in ks]))
def big(A,cx,z0,z1,y,h,b,F,ridge=True,M=None):
    """歩ける大屋根（棟は北へ）。両がわへ下る"""
    M=A.m(0); L=z1-z0
    for sg in (1,-1):
        def S(u,v,sg=sg): return np.stack([cx+sg*(b-v),y+h*v/b,z0+u],-1)
        # かわらの列は、棟から軒へ
        A_=np.array([(p,q,c,d,r,s,e,f) for p,q,c,d in brk(L,1.6,1.7) for r,s,e,f in brk(b,1.6,1.7)]); u=A_[:,[0,1,1,0]].ravel(); v=A_[:,[4,4,5,5]].ravel(); P=S(u,v); N=np.repeat(nz(V(sg*h/b,1,0))[None],len(P),0); U=F.uv('kawara',A_[:,[2,3,3,2]].ravel(),A_[:,[6,6,7,7]].ravel()); k=np.arange(len(A_))*4; T=np.concatenate([np.stack([k,k+1,k+2],1),np.stack([k,k+2,k+3],1)]); g=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); bad=(g*N[T[:,0]]).sum(1)<0; T[bad]=T[bad][:,::-1]; F.raw(P,N,U,T,(1.25,1.25,1.3),sway=.25)
        e=cx+sg*b; wall(M,(e,z0),(e,z1),y-.30,y+.02,'noki',1.6,.32,(sg,0),2.); 
        # 屋根の下の白い壁（落ちる先は見えない）
        wall(M,(cx+sg*(b-1.5),z0+1),(cx+sg*(b-1.5),z1-1),y-3.2,y-.2,'kabe',3.,None,(sg,0),2.6,(.7,.68,.78)); oti(M,(cx+sg*(b-1.5),z0+1),(cx+sg*(b-1.5),z1-1),y-3.2,(sg,0)); patch(M,lambda u,v,sg=sg:np.stack([cx+sg*(b-1.6*v),np.full_like(u,y-.29),z0+u],-1),L,1.,'ita',2.4,1.,2.4,1.,(0,0),(0,-1,0),col=(.4,.38,.44))
        A.rect(min(cx,cx+sg*b)+(.25 if sg<0 else 0),z0,max(cx,cx+sg*b)-(.25 if sg>0 else 0),z1,y if sg<0 else y+h,y+h if sg<0 else y,'x')
    for zz,o in ((z0,-1),(z1,1)):   # 妻：狐格子・破風板・懸魚と、棟の端の鬼瓦
        tsuma(M,lambda d,yy,e,zz=zz,o=o:V(cx+d,yy,zz+o*(e-.30)),(0,0,o),lambda t:y+h*t,b,gap=.34,h0=-.05,cell=.8,fit=1.25,g=1.15,n=9); oni(M,(cx,y+h+.36,zz+o*.16),(0,0,o),1.12)
    for zz,o in ((z0+1,-1),(z1-1,1)): wall(M,(cx-b+1.5,zz),(cx+b-1.5,zz),y-3.2,y+.02,'kabe',3.,None,(0,o),2.6,(.62,.60,.72)); oti(M,(cx-b+1.5,zz),(cx+b-1.5,zz),y-3.2,(0,o),(.62,.60,.72))
    n=int(L/1.6)
    for i in range(n):
        s0,s1=z0+L*i/n,z0+L*(i+1)/n
        for sg in (1,-1): M.grid(np.array([[V(cx+sg*.22,y+h-.06,s0),V(cx+sg*.22,y+h-.06,s1)],[V(cx+sg*.15,y+h+.13,s0),V(cx+sg*.15,y+h+.13,s1)]]),'noki',1,out=(sg,0,0))
    M.tube([(cx,y+h+.13,z0-.1),(cx,y+h+.13,z1+.1)],.16,7,'urushi',col=(1.7,1.7,2.0))
def town(A,seed=3):
    """下の町：通りにそって並ぶ家と、窓の灯。東は海で、漁の火がいくつか"""
    M=A.m(0,'far_t'); A.nocast.add('far_t'); rg=np.random.default_rng(seed); y=-22
    def house(x,z,w,d,h,yaw,lit):
        R=ry(yaw); c=V(x,y+h/2,z); M.box(c,(w,h,d),'kabe',R=R,col=(.17,.18,.30),faces=[(0,-1),(0,1),(2,-1),(2,1)]); u,v=R@V(w*.58,0,0),R@V(0,0,d*.62); t=V(x,y+h,z); r=V(0,d*.40,0)
        for q in (1,-1): M.grid(np.array([[t-u+v*q,t+u+v*q],[t-u*.9+r,t+u*.9+r]]),'kawara',max(1,round(w/3)),out=v*q+V(0,1,0),col=(.40,.43,.66))
        if lit:
            f=-V(x,0,z)/max(1,np.hypot(x,z)); 
            for ax,s,ex in ((R@V(0,0,1),d,w),(R@V(1,0,0),w,d)):
                k=1 if ax@f>0 else -1; o=c+ax*k*(s/2+.06); q=np.cross((0,1,0),ax); n=max(1,int(ex/2.4))
                for i in range(n):
                    if rg.random()<.22: continue
                    m=o+q*((i+.5)/n-.5)*ex*.86+V(0,-h*.12,0); M.grid(np.array([[m-q*.55-V(0,.55,0),m+q*.55-V(0,.55,0)],[m-q*.55+V(0,.55,0),m+q*.55+V(0,.55,0)]]),'shoji',1,out=ax*k,ex=1,col=(1.35,.86,.44))
    # 城のまわりの通り（東の海へ下る道と、よこの道）
    for i in range(-8,8):
        for j in range(-8,10):
            x,z=j*15.+rg.normal(0,1.),i*19.+rg.normal(0,1.6); r=np.hypot(x,z)
            if r<56 or r>165 or x>108+8*np.sin(z*.05) or x<-96: continue
            for q in (0,1):
                if rg.random()<.86: house(x+q*7.2,z+(0 if q else 7.4)+rg.normal(0,.6),rg.uniform(4.4,6.6),rg.uniform(4,5.4),rg.uniform(2.6,3.6)*(1.7 if rg.random()<.07 else 1),rg.choice([0,np.pi/2])+rg.normal(0,.05),rg.random()<.8)
    # 海と、漁の火
    # 岸の線は、家なみのすぐ東を、南北に通る（x = 121 あたり）。北と南は、山のすそが海へ入る所まで
    S=A.m(0,'far_s'); A.nocast.add('far_s'); kishi=lambda z:121+8*np.sin(z*.05); a=np.radians(np.linspace(23.2,156.8,60)); r0=121/np.sin(a)
    for _ in range(30): r0=np.minimum(.5*r0+.5*kishi(r0*np.cos(a))/np.sin(a),304.)
    G=np.array([[V(np.sin(t)*r,-21.5,np.cos(t)*r) for t,r in zip(a,r0+(305-r0)*f)] for f in (0,.09,.24,.48,1.)]); Rr=np.hypot(G[...,0],G[...,2]); S.grid(G,'shiro',1,N=np.broadcast_to(V(0,1,0),G.shape).copy(),col=np.stack([np.interp(Rr,(112,128,160,205,305),c) for c in ((.17,.20,.27,.40,.62),(.21,.25,.30,.37,.48),(.42,.50,.58,.66,.74))],-1))
    for i in range(70):   # 波のすじ
        t=np.radians(rg.uniform(14,150)); r=rg.uniform(122,250); p=V(np.sin(t)*r,-21.42,np.cos(t)*r); e=np.cross((0,1,0),nz(V(p[0],0,p[2]))); L_=rg.uniform(3,9)*(r/150)
        if p[0]-abs(e[0])*L_<kishi(p[2])+3: continue
        d=nz(V(p[0],0,p[2]))*.35*(r/120); M.grid(np.array([[p-e*L_-d*.2,p-d,p+e*L_-d*.2],[p-e*L_,p+d,p+e*L_]]),'shiro',1,out=(0,1,0),col=(.62,.66,1.05))
    for i in range(13):
        t=np.radians(rg.uniform(34,118)); r=max(rg.uniform(135,215),150/np.sin(t)); p=V(np.sin(t)*r,-20.3,np.cos(t)*r); d=-nz(V(p[0],0,p[2])); e=np.cross((0,1,0),d); M.box(p,(1.1,.8,1.1),'andon',ex=1,col=(1.4,.86,.42)); M.box(p+V(0,-1.0,0),(4.4,.6,1.4),'koge',R=ry(np.arctan2(e[0],e[2])+1.57))
        M.grid(np.array([[p-e*.9-V(0,1.2,0),p+e*.9-V(0,1.2,0)],[p+d*15-e*.3-V(0,1.2,0),p+d*15+e*.3-V(0,1.2,0)]]),'shiro',1,out=(0,1,0),ex=1,col=(.42,.23,.10))
def build():
    A=Area('yane',TI); M=A.m(0); F=A.m(1)
    # 一の大屋根（北へ）
    big(A,0,-34,-8,0,3.0,8.5,F); 
    # 天窓（ここから出てくる）
    kemuri(A,M,5.2,-31.6,1.16); A.block(4.0,-32.6,6.4,-30.6)
    # 渡り板 → 二の大屋根（低い）→ 物見の台
    for sg in (1,-1):
        for z_ in (-7.7,-1.6):
            post(M,sg*2.1,z_,-5,1.0,.3); [M.box((sg*2.1,(p+q)/2,z_),(.3,q-p,.3),'hashira',col=(k,k,k*1.15),faces=[(0,-1),(0,1),(2,-1),(2,1)]) for p,q,k in ((-8,-5,.5),(-12,-8,.25),(-22.3,-12,.10))]
    slope(F,-2.3,-8.2,2.3,-1.2,2.2,.9,'z','ita',2.2,1.2,gl=.3); A.rect(-2.3,-8.2,2.3,-1.2,2.2,.9,'z'); 
    for sg in (1,-1): rail(M,(sg*2.25,-8.),(sg*2.25,-1.3),2.2,.9,h=.95,step=2.2)
    big(A,0,-1.4,20,-.6,2.4,11.5,F); 
    # 三：御角櫓の台（18×18、海と桜島が見える）
    Y=1.0; deck(A,F,M,-10.5,22.4,10.5,42.,Y,[((-10.3,22.6),(-10.3,41.8)),((-10.3,41.8),(10.3,41.8)),((10.3,41.8),(10.3,22.6)),((-10.3,22.6),(-2.6,22.6)),((2.6,22.6),(10.3,22.6))]); slope(F,-2.4,19.6,2.4,22.6,1.7,Y,'z','ita',2.2,1.2,gl=.3); A.rect(-2.4,19.6,2.4,22.6,1.7,Y,'z')
    for a,b,o in (((-9.6,23.4),(9.6,23.4),(0,-1)),((9.6,23.4),(9.6,41),(1,0)),((-9.6,41),(-9.6,23.4),(-1,0))): wall(M,a,b,-2.6,Y-.3,'kabe',3.,None,o,2.8,(.7,.68,.78)); oti(M,a,b,-2.6,o)
    # 御角櫓：北西のすみに立つ二階（中には入れない）
    q=(-13.8,36.5); 
    for a,b,o in (((q[0]-3.2,q[1]-4.6),(q[0]+3.2,q[1]-4.6),(0,-1)),((q[0]+3.2,q[1]-4.6),(q[0]+3.2,q[1]+4.6),(1,0)),((q[0]+3.2,q[1]+4.6),(q[0]-3.2,q[1]+4.6),(0,1)),((q[0]-3.2,q[1]+4.6),(q[0]-3.2,q[1]-4.6),(-1,0))): wall(M,a,b,-3,1.2,'namako',1.5,None,o,2.,(.9,.9,.95)); oti(M,a,b,-3,o,(.62,.60,.72)); wall(M,a,b,1.2,5.4,'kabe',2.6,None,o,2.)
    for z in (33.6,36.5,39.4): M.grid(np.array([[V(q[0]+3.24,2.2,z-.8),V(q[0]+3.24,2.2,z+.8)],[V(q[0]+3.24,3.9,z-.8),V(q[0]+3.24,3.9,z+.8)]]),'shoji',1,vr=(.24,.98),out=(1,0,0),ex=1,col=(1.05,.74,.42)); [M.box((q[0]+3.3,3.05,z-.8+1.6*(g+.5)/5),(.09,1.7,.09),'urushi') for g in range(5)]
    kage(A,'kage1',(q[0]+3.27,36.5),1.1,1.6,(1,0),2.2); roof(M,q[0],q[1],6.2,4.9,5.5,2.8,axis='z',up=.6,ov=1.6,orn='shachi')
    # 物干しのように、布がなびく（反物の霊のすみか）
    for x,z,l in ((-8.6,-28,5),(8.4,-20,6),(-10.6,6,6),(10.8,14,5)):
        for e in (0,l): post(M,x,z+e,-1.2,4.3,.16)
        beam(M,(x,z),(x,z+l),4.25,.12,.14); C=A.m(4,'nuno')
        for i in range(int(l/1.1)): z0=z+.5+i*1.1; G=np.array([[V(x+.05*np.sin(i),4.2-3.1*t,z0),V(x+.05*np.sin(i),4.2-3.1*t,z0+.85)] for t in np.linspace(1,0,5)]); C.grid(G,('maku','kamiL','shiroK','maku')[i%4],1,ur=(.02,.22),out=(np.sign(-x),0,0),sway=np.linspace(.12,0,5),col=(1.05,1.02,1.08))
    # 鬼瓦・しゃちほこ
    for z in (-34.1,-7.9,-1.5,20.1): A.disc(0,z,.55)
    shachi(M,(0,3.25,-33.6),(0,0,1),1.05); A.disc(0,-33.4,.7); shachi(M,(0,2.0,19.4),(0,0,-1),.95)
    for x,z,y in ((-9.4,41.,Y),(9.4,41.,Y),(9.4,23.6,Y),(-9.4,23.6,Y)): kagari(A,x,z,y,1.2,1.4)
    for z in (-7.2,-2.2): 
        for sg in (1,-1): chochin(A,(sg*2.25,(3.9 if z<-5 else 2.7),z),.2,.52,1.,R=7.5); post(M,sg*2.25,z,1.,(4.0 if z<-5 else 2.8),.10)
    for x,z,y in ((-5.8,-24,1.0),(5.8,-14,1.0),(-7.6,3,.25),(7.6,9,.25),(-6.4,16.5,.5),(6.2,-27.5,.9)): M.box((x,y+.22,z),(.30,.40,.30),'andon',ex=1); M.box((x,y+.45,z),(.42,.06,.42),'urushi'); A.lamp((x,y+.6,z),(1.,.62,.28),8.5,1.15); A.disc(x,z,.36)
    # まわりの景色
    sky(A,r=320,bot=-.35); q_=A.m(2).v[-2]; farland(A,-22.2,.4,230,(.20,.22,.38)); farland(A,-22.2,230,306,(.20,.22,.38)); town(A); 
    board(A,'yama',72,238,348,68,-22.5,col=(1.5,1.5,1.62)); 
    board(A,'ki',-90.5,150,124,46,-23,bend=1,rep=5,taper=5,col=(1.5,1.55,1.7)); board(A,'ki',-90,118,106,24,-23,bend=1,rep=4,taper=4,col=(1.1,1.1,1.25))      # 山のすそは、海の手前まで（町の地面のはしが、黒い段に見えないように）
    for x,z,l in ((-16,-22,(.4,.2)),(15.5,-26,(-.4,.3)),(17,2,(-.5,.1)),(16,30,(-.4,.2))): pine(A,x,z,-9,9.5,l,int(80+x),9,False,1.25)
    A.spot('start',1.7,-27.8,0,1); A.spot('mado',5.2,-30.1,0,.6); A.spot('y1',0,-20,0,3); A.spot('y1w',-5.5,-18,60,1.6); A.spot('y1e',5.5,-22,-60,1.6); A.spot('y1n',0,-11,180,2); A.spot('hashi',0,-4.6,0,1); A.spot('y2',0,7,0,3); A.spot('y2w',-7.5,9,70,1.8); A.spot('y2e',7.5,6,-70,1.8); A.spot('y2n',0,16.5,180,2); A.spot('dai',0,32,0,3); A.spot('dai_n',0,39,180,2.5); A.spot('dai_w',-7.5,33,90,2); A.spot('dai_e',7.5,33,-90,2); A.spot('dai_s',0,25,0,1.5); A.spot('miharashi',7.6,37.6,72,.8); A.spot('oku',-8.9,39.4,-45,.6)
    A.bar('hashi',-2.3,-8.,2.3,-8.,True); A.bar('dai',-2.4,19.8,2.4,19.8,True); seal(A,'hashi',(-2.1,-8.25),(2.1,-8.25),1.75,2.2); seal(A,'dai',(-2.3,19.45),(2.3,19.45),1.75,1.7)
    A.head=dict(aki=[[-80,-80,80,80]],air='wind:3.5,ember:.6',tall=[[3.4,-33.2,7.0,-30.0,3.75]],cam=dict(d=5.8,p=.35,f=54),fires=A.fires); A.grid(); A.bake(sky=(.70,.76,1.16),ground=(.12,.12,.22))
    A.write(look=LOOK,fog=dict(c=[.105,.102,.225],low=[.17,.19,.40],k=.0034,lowK=.012,lowY=-12,lowH=4.,**{'from':26}),sky=[1.,1.,1.])
if __name__=='__main__': build()
