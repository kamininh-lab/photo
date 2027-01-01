# 7 夜明けの堀：城は消えて、石垣だけ。舟で、先代を渡す
from siro import *
LOOK=dict(light=[.34,.42,.84],rim=[1.,.80,.56],rim2=[1.,.72,.60],glow=.55,threshold=.96,vignette=.14,saturation=1.05)
class Moved:
    """岸：まとめて動く物（舟がこぎ出すと、岸のほうが遠ざかる）"""
    def __init__(s,A,id,axis,amt,speed): s.A=A; s.k={}; s.a=(id,axis,amt,speed)
    def m(s,mode,key=0):
        if mode not in s.k: i,ax,am,sp=s.a; s.k[mode]=s.A.prop(f'{i}{mode}','slide',mode,pivot=(0,0,0),axis=ax,amt=am,speed=sp)
        return s.k[mode]
    def __getattr__(s,n): return getattr(s.A,n)
def build():
    A=Area('hori',TI); M=A.m(0); W=-.47; B=Moved(A,'kishi',(0,0,-1),64,.016); K=B.m(0)
    # 岸の道（土と砂利）と、足もとの石垣
    floor(K,-26,-19,26,-4,0,'jari',3.4,2.); floor(K,-86,-19,-26,-4,0,'jari',3.4,8.); floor(K,26,-19,86,-4,0,'jari',3.4,8.); A.rect(-14,-15.5,14,-4); ishigaki(B,[(1.8,-4),(86,-4)],.95,.18,1,y=W-.05,cap=.6,block=False); ishigaki(B,[(-86,-4),(-1.8,-4)],.95,.18,1,y=W-.05,cap=.6,block=False)
    # 城の石垣：門のあとは、あいたまま。礎石と、草だけ
    ishigaki(B,[(-86,-16.5),(-5,-16.5),(-5,-46)],5.6,.26,1,cap=1.6,block=False); ishigaki(B,[(5,-46),(5,-16.5),(86,-16.5)],5.6,.26,1,cap=1.6,block=False)
    for i in range(6): slope(K,-5,-17.2-.9*i,5,-16.3-.9*i,.16*i,.16*i,'z','ishi',3.2,1.6) if False else K.box((0,.08+.16*i,-17.0-.8*i),(10.7,.17,.86),'ishi',col=(1.05,1.,1.))
    floor(K,-5.4,-46,5.4,-21,.98,'koke',4,3); floor(K,-90,-150,90,-46,.96,'koke',5,12.); floor(K,-86,-47,86,-18.9,-.02,'koke',5,12.,col=(.7,.7,.75)); floor(K,-60,-46,-7,-18.4,5.55,'koke',5,8.); floor(K,7,-46,60,-18.4,5.55,'koke',5,8.); 
    for x in (-3.6,0,3.6):
        for z in (-24,-27.6,-31.2): K.tube([(x,.95,z),(x,1.10,z),(x,1.14,z)],[.62,.58,.40],9,'iwa',col=(1.2,1.15,1.15))      # 柱のあとの礎石
    rg=np.random.default_rng(5)
    for i in range(80): x,z=rg.uniform(-14,14),rg.uniform(-15.8,-4.5); (abs(x)>2.6 or z<-12) and grass(B,x,z,0,rg.uniform(.28,.55),col=(1.5,1.4,1.0))
    for i in range(40): grass(B,rg.uniform(-4.4,4.4),rg.uniform(-40,-22),.98,rg.uniform(.3,.7),col=(1.4,1.4,1.05))
    for i in range(16): grass(B,rg.uniform(-20,20),-15.6+rg.uniform(-.2,.4),0,rg.uniform(.6,.95),'susuki',col=(1.5,1.35,1.15))
    pine(B,-10.5,-13.2,0,6.6,(1.,.5),31,9,False,1.1); pine(B,12.,-12.4,0,5.6,(-1.,.6),44,8,False,1.); A.disc(-10.5,-13.2,.6); A.disc(12,-12.4,.6)
    for i in range(46): x=rg.uniform(7,40)*rg.choice([-1,1]); grass(B,x,-18.2+rg.uniform(-3,.6),5.5,rg.uniform(.4,.9),'susuki' if rg.random()<.4 else 'kusa',col=(1.5,1.4,1.15))
    pine(B,-15,-22,5.5,6.2,(.8,.7),71,8,False,1.15); pine(B,21,-21,5.5,5.4,(-.7,.8),75,8,False,1.1)
    # 桟橋
    floor(K,-1.75,-4.4,1.75,6.2,.02,'ita',2.2,1.1,gl=.25); A.rect(-1.7,-4.4,1.7,6.1); K.box((0,-.10,.9),(3.6,.18,10.8),'hashira',col=(.8,.75,.8))
    for z in (-3.,.1,3.,5.9):
        for sg in (1,-1): K.tube([(sg*1.72,-2.2,z),(sg*1.72,.62,z)],.14,8,'hashira',col=(.95,.88,.88)); K.tube([(sg*1.72,.42,z),(sg*1.72,.52,z)],.17,8,'nawa',caps=False)
    chochin(B,(1.72,1.62,5.9),.17,.42,.75,R=4.5); K.tube([(1.72,.6,5.9),(1.72,2.1,5.9)],.05,6,'hashira')
    # 舟（動かない。岸のほうが動く）
    b=A.m(0,'fune'); boat(b,0,9.4,-.74,0,6.8,1.76,seats=(-.45,),E=3.6); A.rect(-.7,6.4,.7,12.2,-.40)
    oar(A,.46,-.16,6.9); b.box((0,-.39,11.25),(.84,.045,.66),'tatami',col=(1.,.98,.9))      # 先代のすわる敷物
    for t in (-1,1): b.tube([(.62*t,-.18,7.0),(.62*t,.10,6.9)],.05,6,'hashira')
    b.tube([(-.18,-.05,6.35),(-.18,.95,6.35)],.04,6,'hashira'); b.box((-.18,1.02,6.35),(.26,.34,.26),'andon',ex=.7); b.box((-.18,1.22,6.35),(.34,.05,.34),'urushi')
    # 水とはす
    water(A,-84,-4,84,150,W,8.); floor(A.m(3,'far_w'),-84,-92,84,-4,W,'mizu',8.,8.,off=(0,0))      # 二つめは、岸（動く）の下。岸が遠ざかった後も、舟のうしろまで水がつづくように
    P=[(x,z) for x,z in zip(rg.uniform(-19,19,190),rg.uniform(-3,24,190)) if (abs(x)>2.5+max(0,z-7)*.05)]; lotus(B,P,W,7,.40,1.15,rittai=lambda x,z:abs(x)<10,neru=lambda x,z:-5.4<x<-2.2)
    Q=[(x,z) for x,z in zip(rg.uniform(-34,34,90),rg.uniform(24,60,90)) if abs(x)>4]; lotus(B,Q,W,9,.40,1.3)
    # 空・桜島・のぼる日
    sky(A,tile='asa',r=330,col=(.96,.92,.93),bot=-.3); farland(A,-1.6,150,235,(.95,.78,.80),'shiro'); farland(A,-1.6,70,150,(.95,.78,.80),'shiro'); 
    # のぼる日：花札「松に鶴」の、赤い日
    az=np.radians(35); c=V(np.sin(az)*300,-26.,np.cos(az)*300); e=V(np.cos(az),0,-np.sin(az)); q=np.arange(48)/48*2*np.pi; H=A.prop('hinode','slide',2,pivot=(0,0,0),axis=(0,1,0),amt=62,speed=.02)
    H.grid(np.array([np.stack([c+e*np.cos(t)*r+V(0,np.sin(t)*r,0) for t in q]) for r in (.01,21.)]),'shiro',1,closed=True,out=-V(c[0],0,c[2]),col=(1.62,.40,.22),ex=1.)
    # 手前の松の枝：さいごの一枚だけに出す（横に長い画面でも切り口が見えないように、左の外まで伸ばす）
    E=V(-2.6,1.3,5.6); T=V(4.6,2.1,20); f=nz(T-E); r_=nz(np.cross((0,1,0),f)); u=np.cross(f,r_); o=E+f*3.3; pt=lambda x,y,z=0:o+r_*x+u*y+f*z
    b0=A.prop('eda0','fall',0,pivot=(0,0,0)); b4=A.prop('eda4','fall',4,pivot=(0,0,0)); P_=[pt(-4.3,.06),pt(-3.6,.33,.06),pt(-2.9,.62),pt(-2.1,.98,.1),pt(-1.35,1.02,.25),pt(-.7,1.20,.1),pt(-.05,1.13,.2)]; b0.tube(P_,[.22,.20,.17,.14,.105,.075,.03],8,'miki',rep=2,col=(.62,.5,.6)); b0.tube([P_[3],pt(-1.75,.58,.1),pt(-1.25,.34,.2)],[.075,.05,.02],6,'miki',col=(.62,.5,.6)); b0.tube([P_[4],pt(-1.0,1.42,.3),pt(-.55,1.62,.35)],[.06,.04,.02],6,'miki',col=(.62,.5,.6))
    for x,y,z,w in ((-2.35,.95,.05,.62),(-1.72,1.16,.15,.60),(-1.1,1.20,.2,.56),(-.52,1.34,.12,.52),(-.02,1.22,.2,.46),(-1.62,.62,.12,.5),(-1.2,.44,.2,.46),(-.62,1.72,.35,.44),(-2.7,.7,.1,.5),(-3.15,.80,.08,.56),(-3.75,.52,.10,.60)):
        for g_,k_ in ((0,1.),(.10,.8)): p=pt(x+g_*.6,y+g_*.4,z+g_); b4.grid(np.array([[p-r_*w*k_-u*w*.45*k_,p+r_*w*k_-u*w*.45*k_],[p-r_*w*k_+u*w*.75*k_,p+r_*w*k_+u*w*.75*k_]]),'matsu',1,out=-f,N=np.broadcast_to(V(0,1,0),(2,2,3)).copy(),col=(.62+.3*g_,.66,.72),sway=np.array([0,.03]))
    board(A,'yama',12,242,352,66,-3,col=(2.6,2.1,2.35)); board(A,'ki',-100,170,140,26,-3,bend=1,rep=3,taper=5,col=(4.,3.4,3.7)); board(A,'ki',112,170,140,22,-3,bend=1,rep=2,taper=5,col=(4.,3.4,3.7))
    A.spot('start',0,-11.5,0,1); A.spot('michi',0,-7,0,1.5); A.spot('hashi',0,-2,0,1); A.spot('saki',0,5.2,0,.9); A.spot('tomo',0,7.3,0,.5); A.spot('omote',0,11.3,180,.5); A.spot('naka',0,9.4,0,.4); A.spot('mukai',0,10.41,0,.4); A.spot('kyaku',0,11.25,180,.4); A.spot('mon',0,-15,0,2)
    A.bar('kishi',-1.8,-4.2,1.8,-4.2,False)
    A.head=dict(aki=[[-84,-4,84,150]],boat=dict(x=0,z=9.4,yaw=0,hw=.88,hl=3.4,top=.02),sun=dict(on='hinode',p=[round(float(q),2) for q in c],r=21,c=[1.04,.40,.22]),air='mote:5,mist:.8,petal:.6',cam=dict(d=5.0,p=.20,f=50),fires=[],
        dawn=dict(fog=[.17,.17,.36],low=[.24,.27,.50],sky=[.40,.44,.86],tint=[.50,.52,.94],hero=[.62,.66,1.],rim=[.50,.58,1.])); A.grid(.25,1.); A.bake(sky=(.86,.80,1.04),ground=(.46,.36,.38),sun=((.32,.30,.90),(.92,.62,.36)),lampK=1.2,low=.16)
    A.write(look=LOOK,fog=dict(c=[.90,.72,.70],low=[1.,.84,.78],k=.0052,lowK=.05,lowY=-.9,lowH=.5,**{'from':22}),sky=[1.,1.,1.])
if __name__=='__main__': build()
