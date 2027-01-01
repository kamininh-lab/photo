# 6 奥御書院：鬼門の隅欠。留守居と、名札の壁
from siro import *
LOOK=dict(light=[-.32,.74,-.60],rim=[.50,.54,1.],rim2=[1.,.56,.24],glow=.62,threshold=.92,vignette=.26,saturation=1.05)
def rusui(A,z=13.2,y=.9):
    """留守居：裃を着て、ひざをついた大きな影。南（−z）を向く。体の軸 = (0,y,z)"""
    piv=(0,y,z); B=A.prop('b_body','',0,pivot=piv); O=V(*piv); nn=26; a=np.arange(nn)/nn*2*np.pi
    # はかまの山 → 胴。行ごとに（高さ, 横, 前後, まん中のずれ）
    def lathe(M,rows,tile,rep,col=(1,1,1),fold=.0,k=9,vr=None):
        G=[]; 
        for h,rx_,rz_,dz in rows: f=1+fold*np.sin(a*k+.6)*np.clip(1-h/3.2,0,1); G.append(np.stack([np.sin(a)*rx_*f,np.full(nn,h),np.cos(a)*rz_*f+dz],1)+O)
        G=np.array(G); M.grid(G,tile,rep,vr=(0,1) if vr is None else vr,closed=True,out=1,col=col); return G
    lathe(B,[(-.9,5.3,3.7,-.8),(0,5.4,3.8,-.9),(.55,5.0,3.4,-.8),(1.2,3.9,2.6,-.4),(1.75,2.5,1.75,0),(2.15,1.95,1.35,.05)],'kamiL',5,(.80,.82,.95),.07,11)
    lathe(B,[(2.05,2.0,1.42,.05),(2.8,2.25,1.45,.05),(3.6,2.55,1.4,.08),(4.3,2.5,1.15,.12),(4.75,1.6,.85,.15),(5.05,.75,.62,.12)],'shiroK',5,(.86,.84,.96))
    # 帯と、合わせ
    B.tube([O+V(np.sin(t)*2.06,2.12+.0*t,-np.cos(t)*1.46+.05) for t in np.linspace(0,2*np.pi,23)],.24,5,'urushi',caps=False,sq=1.3,col=(1.6,1.4,1.6))
    for sg in (1,-1):   # 肩衣：横へ大きく張る、前で重なる
        G=[]
        for t in np.linspace(0,1,7):
            r=[]
            for u in np.linspace(0,1,6): x=sg*(.35+u*(3.75-1.15*(1-t)**1.0)); yy=2.2+t*2.75+ .55*np.sin(u*np.pi)*t-.30*u*t; zz=-1.52-.18*np.sin(u*2.2)+u*u*1.35+(.40*t); r.append(O+V(x*(.42+.58*t),yy,zz))
            G.append(r)
        B.grid(np.array(G),'kamiL',2,out=(0,.2,-1),col=(1.05,1.08,1.25)); G2=np.array(G)+V(0,.0,.16); B.grid(G2,'kamiL',2,out=(0,-.2,1),col=(.45,.46,.6))
        e=np.array([G[k][5] for k in range(7)]); B.tube(e,.07,5,'kin',ex=.05); top=np.array(G[6]); B.tube(top,.08,5,'kin',ex=.05)
        # 背
        H=[[O+V(sg*u*(2.0+1.5*t),2.2+t*2.6-.2*u*t,1.45-.1*u+.05*t) for u in np.linspace(0,1,4)] for t in np.linspace(0,1,4)]; B.grid(np.array(H),'kamiL',2,out=(0,0,1),col=(.7,.72,.86)); T_=[[G[6][k],H[3][min(3,k*3//5)]] for k in range(6)]; B.grid(np.array(T_).transpose(1,0,2),'kamiL',1,out=(0,1,0),col=(.95,.98,1.15))
        c=np.array(G[4][2])+V(0,-.02,-.06); q=np.arange(20)/20*2*np.pi; t1=np.array([np.stack([c[0]+np.cos(q)*r,c[1]+np.sin(q)*r,np.full(20,c[2]-.03)],1) for r in (.35,.41)]); B.grid(t1,'kin',4,closed=True,out=(0,0,-1),col=(.62,.60,.72))   # 紋は、輪だけのこって、中がぬぐわれている
        # えり
        B.tube([O+V(sg*.62,5.15,-.25),O+V(sg*.42,4.5,-1.12),O+V(-sg*.10,3.2,-1.62),O+V(-sg*.3,2.3,-1.60)],[.20,.22,.20,.14],6,'shiroK',sq=1,col=(1.15,1.12,1.18))
    # 胸の札：城の主の名が、ぬぐわれている
    B.box(O+V(0,3.15,-1.92),(1.05,2.3,.15),'fuda0',R=rx(.05),col=(1.25,1.2,1.1),ex=.05); B.tube([O+V(-1.0,5.05,-.9),O+V(-.3,4.45,-1.78),O+V(.3,4.45,-1.78),O+V(1.0,5.05,-.9)],.055,5,'nawa')
    h=(0,y+5.15,z-.05); C=A.prop('b_head','',0,pivot=h); P=V(*h); C.tube([P+V(0,-.35,.1),P+V(0,.45,.05)],[.62,.58],10,'hadaL',caps=False); HC=P+V(0,1.62,.10); C.ball(HC,(1.32,1.58,1.36),18,13,'hadaL',rep=2,col=(.95,.95,1.05))
    # 髪：月代を残して、横（びん）が外へ張る
    G=[]
    for t in np.linspace(0,1,9):
        r=[]
        for q in np.linspace(-2.06,2.06,17): s_=np.sin(t*2.25+.52); k=1+.20*np.exp(-((abs(q)-1.45)/.42)**2)*np.exp(-((t-.42)/.28)**2); r.append(HC+V(np.sin(q)*1.42*s_*k,np.cos(t*2.25+.52)*1.66,np.cos(q)*1.48*s_*k))
        G.append(r)
    C.grid(np.array(G),'urushi',2,out=(0,.4,1),col=(1.0,.92,1.2)); G2=HC+(np.array(G)-HC)*.985; C.grid(G2,'urushi',2,out=(0,-.4,-1),col=(.6,.55,.75))
    rg=np.random.default_rng(7)     # 髷はほどけて、長く垂れている（待ちつづけた年月）
    def lock(q,l,w,fw,seed,dark=1.):
        s0=np.sin(1.35); p=HC+V(np.sin(q)*1.46*s0,.42,np.cos(q)*1.50*s0); r2=np.random.default_rng(seed); x=np.sign(np.sin(q)) or 1; P_=[HC+V(np.sin(q)*1.30,1.02,np.cos(q)*1.34),p]
        for k in range(1,7): u=k/6; P_.append(p+V(x*(.13*np.sin(u*2.6+seed)+.16*u),-l*u,-fw*np.sin(min(1,u*1.5)*np.pi/2)+.07*np.sin(u*5+seed)))
        W=[.6*w,w,w*1.06,w,w*.88,w*.66,w*.40,.02]; C.tube(P_,W,6,'urushi',up=(0,0,1),col=(1.05*dark,.95*dark,1.30*dark),sq=.62)
    for sg in (1,-1):
        for i,(q,l,w,fw) in enumerate(((2.06,3.9,.17,1.45),(1.92,4.9,.21,1.75),(1.76,4.3,.23,1.95),(1.55,5.2,.25,2.05),(1.30,3.6,.28,1.35),(1.08,4.2,.28,.60),(.86,4.9,.30,.25),(.52,4.6,.30,.0),(.18,5.0,.30,-.05))): lock(sg*q,l,w,fw,i*3+(5 if sg>0 else 0),.85+.25*rg.random())
        for i in range(4): lock(sg*rg.uniform(1.6,2.1),rg.uniform(3.6,5.8),.065,rg.uniform(1.6,2.2),40+i*7+(3 if sg>0 else 0),1.3)
    # 面布（大きな白い紙。名が、よこにこすられて消えている）
    W_=lambda v:1.02+.10*v
    G=[[HC+V(u*W_(v),1.18-v*3.35+.05*np.cos(u*3),-1.40-.20*np.cos(u*1.3)-.10*np.exp(-((v-.42)/.14)**2-(u/.22)**2)+.09*np.sin(v*7+u*2.4)*v+u**4*.30) for u in np.linspace(-1,1,11)] for v in np.linspace(1,0,12)]; C.grid(np.array(G),'menL',1,out=(0,0,-1),col=(1.12,1.10,1.06),ex=.07); G2=np.array(G)+V(0,0,.05); C.grid(G2,'shiroK',1,out=(0,0,1),col=(.6,.6,.75)); C.tube([HC+V(-1.42,1.02,-.45),HC+V(-1.05,1.20,-1.28),HC+V(-.5,1.24,-1.60),HC+V(.5,1.24,-1.60),HC+V(1.05,1.20,-1.28),HC+V(1.42,1.02,-.45)],.075,5,'nawa')
    # 手：てのひらを下に。まん中 = 原点。指は南（−z）へ
    for sd,nm in ((-1,'L'),(1,'R')):
        M=A.prop('b_hand'+nm,'',0,pivot=(sd*5.2,3.,10.)); c=V(sd*5.2,3.,10.); th=-sd   # 親指は内がわ
        M.ball(c+V(0,.36,.35),(1.12,.40,1.18),14,8,'hadaL',rep=2); 
        for i,(x,l,r) in enumerate(((-.86,1.45,.235),(-.30,1.85,.265),(.30,1.75,.26),(.86,1.25,.225))):
            x*= -th; b=c+V(x*.95,.42,-.55); p1=b+V(x*.10,.42,-l*.42); p2=b+V(x*.16,.16,-l*.80); p3=b+V(x*.18,-.24,-l*1.06); M.tube([b+V(0,-.05,.5),b,p1,p2,p3],[r*.9,r*1.05,r,r*.92,r*.55],8,'hadaL',up=(0,1,0)); M.ball(p1+V(0,.06,0),r*1.08,7,5,'hadaL',col=(.9,.9,1.05)); p4=p3+(p3-p2)*.42; M.tube([p2+(p3-p2)*.30,p2+(p3-p2)*.62,p3+(p3-p2)*.06,p4],[r*.84,r*.74,r*.50,.02],8,'kuro',up=(0,1,0),col=(1.5,1.3,1.9))
        b=c+V(th*.85,.36,.35); M.tube([b,b+V(th*.62,.24,-.35),b+V(th*.92,.02,-.92),b+V(th*.95,-.28,-1.28)],[.36,.34,.28,.15],8,'hadaL'); M.tube([c+V(0,.44,.9),c+V(0,.52,1.7)],[.62,.66],10,'hadaL',caps=False,sq=.8)
        # そで（+z へ 6 m。長さは、その場で合わせる）
        S=A.prop('b_arm'+nm,'',0,pivot=(0,0,0)); g=[]; q=np.arange(18)/18*2*np.pi
        for zz,rr,dr in ((-.92,.03,0),(-.84,.52,0),(-.56,.90,0),(-.24,1.09,0),(0,1.15,0),(1.5,1.25,-.10),(3.2,1.35,-.35),(4.8,1.55,-.75),(6.0,1.75,-1.15)): g.append(np.stack([np.sin(q)*rr*(.92+.05*np.sin(q*5)),np.cos(q)*rr*np.where(np.cos(q)<0,1.0+.55*max(0,zz)/6,.9)+dr*.35,np.full(18,zz)],1))
        S.grid(np.array(g),'shiroK',4,closed=True,out=1,col=(.90,.88,1.0)); g2=np.array(g[-2:])*[.93,.93,1]; g2[0]*=[.8,.8,1]; S.grid(g2,'kuro',4,closed=True,out=-1); S.tube([tuple(p) for p in np.r_[g[-1],g[-1][:1]]],.09,5,'kamiL',caps=False,col=(1.1,1.1,1.3))
    # まわりに浮かぶ、集めた名の札 12 枚
    for i in range(12): t=(i/11*2-1)*1.62; c=V(np.sin(t)*6.4,y+4.2+np.cos(t)*4.1,z+1.3+.35*(i%2)); M=A.prop(f'b_plate{i}','',0,pivot=tuple(c)); M.box(c-V(0,.95,0),(.86,2.0,.12),f'fuda{i%4}',R=rz(-t*.10),col=(1.3,1.2,1.05),ex=.12); M.tube([c+V(0,.05,0),c+V(0,.6,0)],.035,5,'nawa'); M.box(c+V(0,.02,-.09),(.18,.14,.05),'shu')
def build():
    A=Area('oku',TI); M=A.m(0); F=A.m(1); X,Z0,Z1=12.5,-15.,9.6
    tatami(F,-X,Z0,X,Z1,gl=.14); A.rect(-X,Z0,X,Z1); soto(F,-X,Z0,X,22.,'SEW'); U=A.m(1,'soto_n'); A.nocast.add('soto_n'); floor(U,-X,Z1-2.5,X,22.,-.03,'ita',2.4,2.4,gl=.2,col=(.34,.32,.36),th=1.2); soto(U,-X,Z0,X,22.,'N',k=.34)      # 上段の下と北（上段を消して見る時に、まっ黒にならないように）
    # 上段（主の座。留守居のいる所）
    floor(F,-X-2,Z1,X+2,22,.9,'ita',2.4,1.5,gl=.5); wall(M,(-X-2,Z1),(X+2,Z1),0,.9,'urushi',2.4,.9,(0,-1),1.4); beam(M,(-X-2,Z1),(X+2,Z1),.86,.26,.16,'kin',ex=.1)
    for i in range(3): M.box((0,.15+.3*i,Z1-.9+.3*i),(5.,.3,.34),'urushi')
    A.block(-3,Z1-1.1,3,Z1+1)
    # 名札の壁（東と西）
    rg=np.random.default_rng(12); 
    for sg in (1,-1):
        wall(M,(sg*X,Z0),(sg*X,22),0,10.4,'ita',2.6,1.3,(-sg,0),2.,(.42,.38,.44)); A.block(sg*X if sg>0 else -X-2,Z0-1,X+2 if sg>0 else -X,Z1+2)
        for j in range(9):
            y=.75+j*1.10; beam(M,(sg*(X-.05),Z0),(sg*(X-.05),21.8),y+1.08,.10,.09,'urushi',step=4); n=60
            for i in range(n):
                z=Z0+.35+i*.61+rg.normal(0,.02); 
                if rg.random()<(.05+.018*j) or z>21.6: continue
                k=rg.integers(0,4); w,h=.44,rg.uniform(.88,1.0); t=rg.normal(0,.045); sh=rg.uniform(.62,1.08); c=V(sg*(X-.10-.02*(i%2)),y+.52,z); u=V(0,np.sin(t),np.cos(t)); v=V(0,np.cos(t),-np.sin(t)); M.grid(np.array([[c-u*w/2-v*h/2,c+u*w/2-v*h/2],[c-u*w/2+v*h/2,c+u*w/2+v*h/2]]),f'fuda{k}',1,out=(-sg,0,0),col=(sh*1.1,sh,sh*.92))
        for z in np.arange(Z0,22.1,5.2): post(M,sg*(X+.05),z,0,10.6,.62); beam(M,(sg*X,z),(sg*(X-2.6-1.4*((z*3)%2)),z+.0),10.2,.44,.5)
        # くずれた天井の梁：焼けて、空が見える
        for z in (-9.5,-1.,7.5): M.box((sg*(X-2.2),9.9,z),(5.2,.42,.40),'koge',R=rz(-sg*.10),ex=.12)
    # 南：入って来た所
    for sg in (1,-1): iwall(A,(sg*2.7,Z0),(sg*X,Z0),(0,1),H=5.2,kind='fusB',h1=3.0,pw=.30,step=5.)
    for sg in (1,-1): q=A.prop('oobusuma','slide',0,pivot=(sg*1.35,0,Z0),axis=(sg,0,0),amt=2.5,speed=1.6,start=1); fusuma(q,(0,Z0-.03),(sg*2.7,Z0-.03),.04,3.0,(0,1),'fusB')
    wall(M,(-2.7,Z0),(2.7,Z0),3.1,5.2,'kabe',2.6,None,(0,1)); beam(M,(-X,Z0),(X,Z0),5.3,.5,.5); beam(M,(-2.7,Z0),(2.7,Z0),3.08,.24,.2); A.block(-X-1,Z0-2,X+1,Z0+.15); wall(M,(-2.7,Z0-1),(2.7,Z0-1),0,3.2,'kuro',3,3,(0,1))
    # 北：大きな芒に月の屏風（月だけが、はがれている）と、鬼門の欠け
    for i in range(6):
        x0=-9.+i*3.; s=(1 if i%2 else -1)*.55; p,q=V(x0,20.6+s*.5),V(x0+3.,20.6-s*.5); M.grid(np.array([[V(p[0],.9,p[1]),V(q[0],.9,q[1])],[V(p[0],8.2,p[1]),V(q[0],8.2,q[1])]]),'fusB',1,ur=(i/6+.01,(i+1)/6-.01),vr=(.03,.97),out=(0,0,-1),col=(.95,.95,1.08)); beam(M,p,q,8.25,.16,.18,'kin',ex=.08); M.box((p[0],4.55,p[1]),(.14,7.4,.14),'urushi')
    # しめ縄が、広間をわたる
    for z,s in ((-6.,.9),(3.,1.1)):
        P=[V(x,8.6-s*(1-(x/X)**2)*1.6,z+.4*np.sin(x*.4)) for x in np.linspace(-X,X,17)]; M.tube(P,.17,7,'nawa',rep=1); L=A.m(4,'shide'); 
        for i in range(2,15,2): c=P[i]; L.grid(np.array([[c+V(-.24,-1.15,0),c+V(.24,-1.15,0)],[c+V(-.24,-.1,0),c+V(.24,-.1,0)]]),'shide',1,out=(0,0,-1),sway=np.array([.10,0]),col=(1.1,1.08,1.05))
    # 灯：燭台の列
    for sg in (1,-1):
        for z in (-12.5,-6.5,-.5,5.5): x=sg*(X-1.25); M.tube([(x,0,z),(x,1.35,z)],[.09,.04],7,'tetsu'); M.tube([(x,0,z),(x,.08,z)],[.34,.30],9,'tetsu'); M.box((x,1.62,z),(.34,.5,.34),'andon',ex=1); M.box((x,1.90,z),(.44,.06,.44),'urushi'); A.lamp((x,1.7,z),(1.,.60,.26),8.5,1.2); A.disc(x,z,.34)
        kagari(A,sg*9.4,Z1+1.6,.9,1.5,1.8); kagari(A,sg*5.8,19.3,.9,1.2,1.6)
    A.lamp((0,7.5,8.),(.40,.50,1.),20.,.9,dyn=False)
    rusui(A)
    sky(A); farland(A,-6,40); board(A,'ki',0,120,94.3,24,-3,bend=1,rep=8)
    A.spot('start',0,-13.4,0,1); A.spot('mae',0,-9,0,2); A.spot('naka',0,-3,0,3); A.spot('ku',0,0,0,0); A.spot('kita',0,5.5,180,2); A.spot('nishi',-8,-2,90,2.5); A.spot('higashi',8,-2,-90,2.5); A.spot('mune',0,7.2,0,1.); A.spot('sw',-8,-10,40,2); A.spot('se',8,-10,-40,2); A.spot('kimon',9.8,7.6,45,.8)
    A.head=dict(air='ink:4,ash:5',cam=dict(d=6.6,p=.24,f=56),fires=A.fires); A.grid(); A.bake(sky=(.56,.60,1.02),ground=(.18,.16,.28),lampK=2.1)
    A.write(look=LOOK,fog=dict(c=[.070,.070,.165],low=[.18,.18,.36],k=.011,lowK=.07,lowY=0,lowH=.5,**{'from':16}),sky=[1.,1.,1.])
if __name__=='__main__': build()
