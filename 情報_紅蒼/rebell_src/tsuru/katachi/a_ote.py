# 1 大手橋・御楼門・枡形
from siro import *
LOOK=dict(light=[-.35,.72,-.60],rim=[.42,.52,1.],rim2=[1.,.62,.28],glow=.5,threshold=.95,vignette=.2,saturation=1.04)
def goroumon(A,cx,z0,z1,h1=6.6,w=20.):
    """御楼門：一階は大扉、二階は海鼠壁と、影のうつる障子窓"""
    M=A.m(0); D=z1-z0; zm=(z0+z1)/2; hx=w/2; b=(.95,.88,.92)
    # 鏡柱と控え柱
    for x in (-hx+.5,-6.2,-2.95,2.95,6.2,hx-.5):
        big=abs(x)<3; post(M,cx+x,z0+.55,0,h1,.95 if big else .72,d=.8); post(M,cx+x,z1-.55,0,h1,.62)
        if big:
            for yy in (.35,2.6,4.9): M.box((cx+x,yy,z0+.55),(1.02,.34,.88),'tetsu')
        A.block(cx+x-.5,z0,cx+x+.5,z0+1.); A.block(cx+x-.36,z1-.9,cx+x+.36,z1-.2)
    # 脇の壁と脇戸
    for sg in (1,-1):
        for (xa,xb,k) in ((3.4,5.85,1),(6.55,hx-.85,0)):
            a,c=sorted((cx+sg*xa,cx+sg*xb)); 
            for zz,o in ((z0+.62,-1),(z0+.82,1)): wall(M,(a,zz),(c,zz),0,h1-.5,'tobira' if k else 'ita',2.6,3.4 if k else 2.,(0,o),1.6)
        A.block(*sorted((cx+sg*3.3,cx+sg*hx))[:1],z0,sorted((cx+sg*3.3,cx+sg*hx))[1],z0+1.1); wall(M,(cx+sg*(hx-.2),z0),(cx+sg*(hx-.2),z1),0,h1,'ita',2.6,2.,(-sg,0)); A.block(cx+sg*(hx-.4),z0,cx+sg*(hx+.4),z1)
        wall(M,(cx+sg*2.48,z0+.15),(cx+sg*2.48,z0+.95),0,h1-1.,'hashira',.9,2.2,(-sg,0))
    # 冠木と梁
    M.box((cx,h1-.55,z0+.5),(w,.95,.95),'keta',uvb=(0,0,1,1)); 
    for x in np.arange(-hx+.8,hx,1.55): M.box((cx+x,h1-.02,zm),(.34,.42,D+1.7),'keta',col=b)
    for x in (-2.95,2.95): beam(M,(cx+x,z0),(cx+x,z1),h1-.55,.42,.6)
    floor(M,cx-hx,z0-.8,cx+hx,z1+.8,h1+.2,'ita',2.4,1.6,rot=True); patch(M,lambda u,v:np.stack([cx-hx+u,np.full_like(u,h1+.18),z0-.8+v],-1),w,D+1.6,'ita',2.4,2.4,1.6,1.6,(0,0),(0,-1,0),True,col=(.7,.66,.7))
    # 二階
    y=h1+.2; y2=y+4.6; e=.75; X0,X1,Z0,Z1=cx-hx+.1,cx+hx-.1,z0-e,z1+e
    for (a,c,o) in (((X0,Z0),(X1,Z0),(0,-1)),((X1,Z1),(X0,Z1),(0,1)),((X0,Z1),(X0,Z0),(-1,0)),((X1,Z0),(X1,Z1),(1,0))):
        wall(M,a,c,y,y+1.7,'namako',1.36,1.7,o); L=abs(a[0]-c[0])+abs(a[1]-c[1]); d=V(np.sign(c[0]-a[0]),np.sign(c[1]-a[1])); oo=V(*o); wall(M,V(*a),V(*c),y+3.9,y2+.35,'kabe',2.4,None,o)
        n=int(L//2.86); m=(L-n*2.86)/2; k=0
        for i in range(n):
            s=m+i*2.86; p=V(*a)+d*s; q=p+d*2.86; r=p+d*.55; t=q-d*.55; wall(M,p,r,y+1.7,y+3.9,'kabe',2.4,None,o); wall(M,t,q,y+1.7,y+3.9,'kabe',2.4,None,o)
            rec=-oo*.14; M.grid(np.array([[V((r+rec)[0],y+1.8,(r+rec)[1]),V((t+rec)[0],y+1.8,(t+rec)[1])],[V((r+rec)[0],y+3.8,(r+rec)[1]),V((t+rec)[0],y+3.8,(t+rec)[1])]]),'shoji',1,vr=(.24,.98),out=(o[0],0,o[1]),ex=1,col=(1.15,.80,.46))
            for g in range(6): c_=r+(t-r)*(g+.5)/6; M.box((c_[0],y+2.8,c_[1]),(.10,2.1,.10),'urushi')
            beam(M,r,t,y+1.76,.26,.14,'urushi'); beam(M,r,t,y+3.86,.26,.14,'urushi')
        if m>.05: wall(M,V(*a),V(*a)+d*m,y+1.7,y+3.9,'kabe',2.4,None,o); wall(M,V(*c)-d*m,V(*c),y+1.7,y+3.9,'kabe',2.4,None,o)
        beam(M,a,c,y+.02,.5,.36); beam(M,a,c,y+1.72,.22,.18,'urushi')
    for i,x in enumerate((-7.1,-1.4,4.4)): kage(A,('kage1','kage0','kage1')[i],(cx+x,Z0+.10),1.15,2.0,(0,-1),y+1.8)
    roof(M,cx,zm,hx+1.5,D/2+e+1.5,y2+.45,5.0,orn='shachi',up=.75,ov=1.5)
def build():
    A=Area('ote',TI); M=A.m(0); F=A.m(1)
    # 船つき場
    floor(F,-11,-46,11,-30,0,'shiki',2.2,1.5); A.rect(-11,-46,11,-30); ishigaki(A,[(-11,-30),(-11,-46.6),(11,-46.6),(11,-30)],2.6,.2,y=-2.6,cap=0,block=False,out=-1); 
    for a,b in (((-11,-30.2),(-4.9,-30.2)),((4.9,-30.2),(11,-30.2))): wall(M,a,b,-2.6,0,'ishi',3.2,None,(0,1))
    # 土手の下の石段と舟
    for i in range(5): M.box((-7,-.2-i*.42,-47-i*.42),(3.4,.42,.46),'shiki')
    b=A.prop('fune','slide',0,pivot=(0,0,0),axis=(0,0,-1),amt=23,speed=.07); boat(b,-7.,-52.6,-2.47,0,6.6,1.6); b.tube([(-7.18,-1.78,-55.65),(-7.18,-0.78,-55.65)],.04,6,'hashira'); b.box((-7.18,-0.71,-55.65),(.26,.34,.26),'andon',ex=1); b.box((-7.18,-0.51,-55.65),(.34,.05,.34),'urushi'); b.box((-7.,-2.06,-50.25),(.50,.30,.34),'ita',col=(.9,.8,.8)); b.box((-7.,-1.74,-50.25),(.24,.32,.24),'andon',ex=1); b.box((-7.,-1.55,-50.25),(.33,.05,.33),'urushi')
    A.lamp((-7.18,-0.71,-55.65),(1.,.62,.28),5.2,1.25,bake=False,on='fune'); A.lamp((-7.,-1.57,-50.25),(1.,.62,.28),6.5,1.5,bake=False,on='fune'); oar(A,-6.62,-1.94,-54.6); A.lamp((-5.2,-1.1,-50.),(1.,.62,.28),7.,1.2); M.box((-4.6,-1.05,-50.05),(.26,.38,.26),'andon',ex=1); M.tube([(-4.6,-2.,-50.05),(-4.6,-.72,-50.05)],.03,5,'hashira')
    # 橋（まん中が少し高い石橋）
    zb=[-30,-23,-16,-9,-2]; yb=[0,.42,.58,.42,0]
    for i in range(4): slope(F,-4.5,zb[i],4.5,zb[i+1],yb[i],yb[i+1],'z','shiki',2.25,1.5); A.rect(-4.5,zb[i],4.5,zb[i+1],yb[i],yb[i+1],'z')
    for sg in (1,-1):
        for i in range(4):
            rail(M,(sg*4.38,zb[i]),(sg*4.38,zb[i+1]),yb[i],yb[i+1],h=1.,step=2.34)
            def S(u,v,i=i,sg=sg): t=u/7.; yt=yb[i]+(yb[i+1]-yb[i])*t; return np.stack([np.full_like(u,sg*4.62),-2.6+(yt+2.6)*v/2.8,zb[i]+u],-1)
            patch(M,S,7.,2.8,'ishi',3.2,3.2,1.6,1.4,(0,0),(sg,0,0))
        for z in (-26.5,-16,-5.5): M.box((sg*4.38,1.62+(.5 if z==-16 else .2),z),(.30,.46,.30),'andon',ex=1); M.box((sg*4.38,1.90+(.5 if z==-16 else .2),z),(.42,.08,.42),'urushi'); M.box((sg*4.38,1.36+(.5 if z==-16 else .2),z),(.36,.08,.36),'urushi'); A.lamp((sg*4.2,1.7+(.5 if z==-16 else .2),z),(1.,.62,.28),7.5,1.0)
    # 堀・はす
    water(A,-66,-74,66,-.2,-2.2,4.); water(A,-66,-128,66,-74,-2.2,9.); rg=np.random.default_rng(4); pts=[]
    while len(pts)<230:
        x,z=rg.uniform(-40,40),rg.uniform(-48,-2.5)
        if abs(x)<6 or (abs(x)<13 and z<-29) or np.sin(x*.21+1)*np.cos(z*.17)<-.12: continue
        pts.append((x,z))
    lotus(A,pts,-2.2,hana=.20)
    P2=[]
    while len(P2)<150:      # 南の水面：舟の通る筋だけ、はすが割れている
        x,z=rg.uniform(-30,22),rg.uniform(-96,-50)
        if abs(x+7)<2.3+abs(z+52)*.012 or np.sin(x*.27+2)*np.cos(z*.15)<-.25: continue
        P2.append((x,z))
    lotus(A,P2,-2.2,hana=.22)
    # 大手の石垣と塀
    H=7.
    for sg in (1,-1):
        ishigaki(A,[(sg*10,8.4),(sg*10,-.4),(sg*58,-.4)] ,H+2.4,.24,out=1 if sg<0 else -1,y=-2.4,thick=2.); hei(M,(sg*11.6,1.6),(sg*58,1.6),H,out=1)
        for x,s in ((20,3),(36,5)): pine(A,sg*x,5.2,H,6.2 if x==20 else 7.4,(sg*-.6,-.9),s+int(sg),9,False)
    A.rect(-10,-2,10,8.2); [ishigaki(A,[(sg*4.6,-2.05),(sg*10.4,-2.05)],2.6,.05,out=1 if sg<0 else -1,y=-2.6,cap=0,block=False) for sg in (1,-1)]; floor(F,-10,-2,10,8.2,0,'shiki',2.2,1.5)
    goroumon(A,0,.4,7.4)
    for sg in (1,-1): door(A,'mon',sg*2.48,.95,2.48,5.5,-sg,0,sg*86,speed=.55)
    A.bar('mon',-2.6,.9,2.6,.9,True); seal(A,'mon',(-2.6,-.75),(2.6,-.75),2.3)
    for sg in (1,-1): kagari(A,sg*7.4,-1.6,k=1.2); chochin(A,(sg*4.6,5.4,-.35),.34,.86,1.2)
    # 枡形
    W=13.5; N=34.; floor(F,-W,8.2,W,N,0,'jari',3.,1.4); A.rect(-W,8.2,W,N); floor(F,W,19.5,31,29.5,0,'shiki',2.2,1.5); A.rect(W,19.5,31,29.5)
    ishigaki(A,[(-10,8.4),(-W,8.4),(-W,N),(W,N),(W,29.5),(33,29.5)],H,.22,out=-1,thick=2.); ishigaki(A,[(10,8.4),(W,8.4),(W,19.5),(33,19.5)],H,.22,out=1,thick=2.)
    A.block(-W-3,8.2,-10,8.7); A.block(10,8.2,W+3,8.7)
    # 多聞櫓（北）：長い白い建物。窓に影
    y=H; z=N+2.6; x0,x1=-W-3,W+14
    wall(M,(x0,z),(x1,z),y,y+1.1,'ita',2.6,1.1,(0,-1)); n=int((x1-x0)/3.4)
    for i in range(n):
        a=x0+(x1-x0)*i/n; b=x0+(x1-x0)*(i+1)/n; c=(a+b)/2; wall(M,(a,z),(c-.95,z),y+1.1,y+3.2,'kabe',2.4,None,(0,-1)); wall(M,(c+.95,z),(b,z),y+1.1,y+3.2,'kabe',2.4,None,(0,-1)); lit=i%3!=1
        M.grid(np.array([[(c-.95,y+1.1,z+.12),(c+.95,y+1.1,z+.12)],[(c-.95,y+2.5,z+.12),(c+.95,y+2.5,z+.12)]],float),'shoji',1,vr=(.24,.98),out=(0,0,-1),ex=1 if lit else 0,col=(1.05,.72,.42) if lit else (.25,.25,.4)); wall(M,(c-.95,z),(c+.95,z),y+2.5,y+3.2,'kabe',2.4,None,(0,-1))
        for g in range(4): M.box((c-.95+1.9*(g+.5)/4,y+1.8,z+.02),(.09,1.4,.09),'urushi')
        if i in (2,5): kage(A,'kage0' if i==2 else 'kage1',(c+.2,z+.10),.8,1.35,(0,-1),y+1.1)
    roof(M,(x0+x1)/2,z+2.3,(x1-x0)/2+.8,3.6,y+3.3,2.5,irimoya=False,ov=1.,up=.0,g=.5)
    for a,b in (((-W-1.5,8.6),(-W-1.5,N+2)),((W+1.5,8.6),(W+1.5,18.)),((W+1.5,18.),(33,18.))): hei(M,a,b,H)
    pine(A,-W-3.6,15,H,6.6,(.9,.2),11,9,False); pine(A,W+4.2,13.,H,6.,(-.8,.4),12,8,False)
    # 出口：つぎの門（まだ閉じている）
    for zz in (19.9,29.1): post(M,31,zz,0,4.6,.7)
    M.box((31,4.7,24.5),(.8,.7,10.6),'keta'); 
    for sg in (1,-1):
        q=A.prop('deguchi','slide',0,pivot=(31,0,24.5+sg*2.2),axis=(0,0,sg),amt=4.2,speed=.6); 
        for i in range(2): 
            for j in range(2): q.box((31,1.1+j*2.2,24.5+sg*(1.1+i*2.2)),(.18,2.2,2.2),'tobira',uvb=(i/2,j/2,(i+1)/2,(j+1)/2))
    A.bar('deguchi',30.6,19.5,30.6,29.5,True); seal(A,'deguchi',(30.2,21.),(30.2,28.),2.2); wall(M,(33.4,19.5),(33.4,29.5),0,7,'kuro',4,4,(-1,0))
    for x,zz in ((-11.6,11.),(-11.6,31.6),(11.4,31.8),(11.8,10.4)): kagari(A,x,zz,k=1.1)
    for zz in (20.8,28.2): lantern(A,22,zz)
    maku(A,(-9,33.1),(9,33.1),4.2,1.9); 
    for i in range(5): chochin(A,(-8+i*4,5.6,32.6),.27,.68,.9)
    # 遠くの景色
    sky(A); farland(A,-2.5,70); farland(A,-2.5,50,70); board(A,'yama',96,250,300,60,-10); board(A,'ki',0,190,149.9,26,-3,bend=1,rep=8)      # 二つめの farland は、堀の水のはしと遠くの地面のあいだ（石垣の右はしの足もと）
    # 石垣の外と中身：壁を消して外から見た時に、まっ黒にならないように。切り口は、通路の角の 2 か所だけ（ほかの角に立てると、外へ回ったカメラの前をふさぐ）
    jimen(A,[(-58,.2,-13.3,90),(-13.3,1.6,13.3,8.4),(-13.3,.2,-10.5,1.6),(10.5,.2,13.3,1.6),(13.3,.2,58,19.7),(30.8,19.7,58,29.3),(13.3,29.3,58,90),(-13.3,33.8,13.3,90)])
    q=A.m(1,'far_f'); A.nocast.add('far_f')      # 御楼門の敷石と左右の石垣（下へ行くほど張り出す）のあいだと、橋の敷石と横の石垣のあいだ
    for sg in (1,-1): floor(q,min(sg*9.9,sg*10.8),-.4,max(sg*9.9,sg*10.8),8.4,-.004,'shiki',2.2,1.5); floor(q,min(sg*9.9,sg*10.4),-2.05,max(sg*9.9,sg*10.4),-.4,-.004,'shiki',2.2,1.5); wall(A.m(0,'far_j'),(sg*10.4,-2.05),(sg*10.4,-.3),-2.6,0,'ishi',3.2,3.2,(sg,0),1.6); [slope(q,min(sg*4.4,sg*4.63),zb[i],max(sg*4.4,sg*4.63),zb[i+1],yb[i]-.004,yb[i+1]-.004,'z','shiki',2.25,1.5) for i in range(4)]
    for sg in (1,-1): dote(A,(sg*10,-.4),(sg*58,-.4),(0,-1),H,6.8,batter=.24,H=H+2.4)
    dote(A,(-W,8.4),(-W,N),(1,0),H,6.); dote(A,(-W,N),(W,N),(0,-1),H,6.); dote(A,(-W,8.4),(-10,8.4),(0,1),H,2.2); dote(A,(10,8.4),(W,8.4),(0,1),H,2.2)
    dote(A,(W,8.4),(W,19.5),(-1,0),H,6.,ends=((10.25,1),)); dote(A,(W,29.5),(W,N),(-1,0),H,6.,ends=((.85,-1),)); dote(A,(W,19.5),(33,19.5),(0,1),H,6.,ends=((.85,-1),)); dote(A,(W,29.5),(33,29.5),(0,-1),H,6.,ends=((.85,-1),))
    A.lamp((0,3.6,-12),(.35,.45,.9),16,.5,dyn=False)
    A.spot('start',-4.5,-43,30,1); A.spot('fune',-7,-45,180,1); A.spot('hiroba',0,-37,0,3); A.spot('hashi',0,-17,0,2); A.spot('hashi_n',0,-6,180,2); A.spot('hashi_m',0,-12,180,2.5); A.spot('mon',0,-3.5,0,1.5); A.spot('mon_in',0,5,180,2); A.spot('masu',0,18,0,3); A.spot('masu_n',0,29,180,4); A.spot('masu_w',-10,21,90,2.5); A.spot('masu_e',9.6,13.5,-90,2); A.spot('masu_x',19,24.5,-90,3); A.spot('deguchi',27.5,24.5,90,1.5); A.spot('kado',11,24.5,90,2); A.spot('hidari',-8.5,-36,60,1.5); A.spot('migi',8,-36,-60,1.5)
    A.head=dict(aki=[[-66,-74,66,-1.0]],boat=dict(on='fune',x=-7.,z=-52.6,yaw=0,hw=.80,hl=3.3,top=-1.72),air='mist:1.6,fire:1.4',cam=dict(d=5.4,p=.26,f=52),fires=A.fires); A.grid(); A.bake()
    A.write(look=LOOK,fog=dict(c=[.075,.082,.190],low=[.20,.22,.42],k=.013,lowK=.06,lowY=-1.6,lowH=.9,**{'from':14}),sky=[1.,1.,1.])
    return A
if __name__=='__main__': build()
