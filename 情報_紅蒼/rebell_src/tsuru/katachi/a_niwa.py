# 2 本丸の庭・能舞台・橋掛り
from siro import *
LOOK=dict(light=[-.40,.70,-.58],rim=[.42,.52,1.],rim2=[1.,.60,.26],glow=.55,threshold=.93,vignette=.22,saturation=1.05)
def noh(A,cx,cz,yaw=0):
    """能舞台：三間四方、うしろに老松。橋掛りは、左うしろへ"""
    M=A.m(0); F=A.m(1); h=.95; s=3.1
    floor(F,cx-s-.15,cz-s-.15,cx+s+.15,cz+s+1.7,h,'ita',2.4,1.2,gl=.75,rot=True); 
    for a,b,o in (((cx-s-.15,cz-s-.15),(cx+s+.15,cz-s-.15),(0,-1)),((cx+s+.15,cz-s-.15),(cx+s+.15,cz+s+1.7),(1,0)),((cx-s-.15,cz+s+1.7),(cx-s-.15,cz-s-.15),(-1,0))): wall(M,a,b,0,h,'ita',2.4,h,o,1.2,(.8,.74,.76)); beam(M,a,b,h-.06,.26,.18)
    A.block(cx-s-.2,cz-s-.2,cx+s+.2,cz+s+1.8)
    for x in (-s,s):
        for z in (-s,s): post(M,cx+x,cz+z,h,h+3.5,.26)
    post(M,cx-s,cz+s+1.6,h,h+3.5,.22); post(M,cx+s,cz+s+1.6,h,h+3.5,.22)
    for a,b in (((cx-s,cz-s),(cx+s,cz-s)),((cx-s,cz+s),(cx+s,cz+s)),((cx-s,cz-s),(cx-s,cz+s+1.6)),((cx+s,cz-s),(cx+s,cz+s+1.6))): beam(M,a,b,h+3.35,.24,.34); beam(M,a,b,h+2.75,.14,.16)
    # 鏡板の老松
    zb=cz+s+1.62; wall(M,(cx-s,zb),(cx+s,zb),h,h+3.1,'kinR',2.0,None,(0,-1),1.1,(.95,.85,.72)); L=A.m(4,'matsu'); 
    trunk=[(cx+.7,h+.1,zb-.05),(cx+.25,h+.7,zb-.05),(cx+.55,h+1.25,zb-.05),(cx-.25,h+1.7,zb-.05),(cx-1.1,h+2.0,zb-.05)]; M.tube(trunk,[.24,.20,.16,.12,.06],7,'miki',sq=1); M.tube([trunk[2],(cx+1.4,h+1.75,zb-.05),(cx+2.2,h+1.9,zb-.05)],[.13,.09,.04],6,'miki')
    for x,y_,w in ((-1.7,1.9,.95),(-.7,2.25,1.0),(.4,1.95,.9),(1.5,2.1,1.0),(2.2,1.7,.8),(-.1,1.35,.7),(-2.1,1.3,.7)): L.grid(np.array([[(cx+x-w,h+y_-w*.62,zb-.10),(cx+x+w,h+y_-w*.62,zb-.10)],[(cx+x-w,h+y_+w*.9,zb-.10),(cx+x+w,h+y_+w*.9,zb-.10)]],float),'matsu',1,out=(0,0,-1),col=(1.15,1.15,1.1))
    wall(M,(cx+s,cz-.2),(cx+s,zb),h,h+2.6,'ita',2.4,1.3,(-1,0),1.2,(.9,.82,.8)); wall(M,(cx+s,cz-.2),(cx+s,zb),h,h+2.6,'ita',2.4,1.3,(1,0),1.2,(.8,.74,.76))
    roof(M,cx,cz+.55,5.2,5.3,h+3.55,3.3,axis='z',up=.6,ov=1.35,g=.5)
    # きざはし・白州の松
    for i in range(3): M.box((cx,h-.16-i*.30,cz-s-.42-i*.34),(1.1,.30,.36),'ita')
def build():
    A=Area('niwa',TI); M=A.m(0); F=A.m(1); X0,X1,Z0,Z1=-26,26,-22,24
    nokosu=lambda u,v:~((u+X0<-14)&(np.abs(v+Z0-3)<10)&(((u+X0+20)/7.)**2+((v+Z0-3)/10.)**2<1.02)); floor(F,X0,Z0,X1,Z1,0,'jari',3.,1.5,keep=nokosu); A.rect(X0,Z0,X1,Z1)
    cx,cz=3.,14.; noh(A,cx,cz)
    # 橋掛り（左うしろへ 9.5 m）と鏡の間
    p,q=V(cx-3.1,cz+2.6),V(cx-12.4,cz+5.2); d=nz(q-p); nn=V(-d[1],d[0]); L=np.linalg.norm(q-p); h=.95
    patch(F,lambda u,v:np.stack([p[0]+d[0]*u+nn[0]*(v-.95),np.full_like(u,h),p[1]+d[1]*u+nn[1]*(v-.95)],-1),L,1.9,'ita',2.4,1.2,1.2,1.,(0,0),(0,1,0),gl=.7)
    for sg in (1,-1): a,b=p+nn*sg*.95,q+nn*sg*.95; wall(M,a,b,0,h,'ita',2.4,h,nn*sg,1.2,(.8,.74,.76)); rail(M,a,b,h,h=.72,step=2.33,gibo=False)
    for i in range(5):
        for sg in (1,-1): c=p+d*L*i/4+nn*sg*.95; post(M,c[0],c[1],h,h+2.7,.15)
    c=(p+q)/2; R=ry(np.arctan2(-d[1],d[0]))
    for sg in (1,-1): patch(M,lambda u,v,sg=sg:np.stack([p[0]+d[0]*(u-.3)+nn[0]*sg*(1.6-v*1.6),h+2.7+v*1.0,p[1]+d[1]*(u-.3)+nn[1]*sg*(1.6-v*1.6)],-1),L+.6,1.,'kawara',1.5,1.2,1.5,1.,(0,0),(nn[0]*sg,1,nn[1]*sg)); beam(M,p+nn*sg*.95,q+nn*sg*.95,h+2.66,.16,.20)
    A.poly([p+nn*1.05,q+nn*1.05,q-nn*1.05,p-nn*1.05]); K=q+d*1.7; 
    for i,(u,v_,o) in enumerate(((-1.7,0,-1),(1.7,0,1))): pass
    M.box((K[0],h+1.45,K[1]),(3.4,2.9+h*0,3.6),'kabe',R=R,col=(.85,.80,.85)); M.box((K[0],h/2,K[1]),(3.5,h,3.7),'ita',R=R,col=(.7,.66,.7)); k0=q-d*.02; M.box((k0[0],h+1.15,k0[1]),(.10,2.3,1.5),'maku',R=R,uvb=(.0,0,.45,1)); roof(M,K[0],K[1],2.7,2.8,h+2.95,1.9,up=.4,ov=.8,g=.5); A.disc(K[0],K[1],2.6)
    for i in range(3): c=p+d*L*(.2+.3*i)-nn*2.3; pine(A,c[0],c[1],0,1.9+.2*i,(.2,-.1),40+i,5)
    # 池とはす
    ang=np.arange(28)/28*2*np.pi; E=np.stack([-20+np.cos(ang)*6.9,3+np.sin(ang)*9.7],1); A.poly(E); water(A,-27.5,-7.5,-12.5,13.5,-.30,3.); floor(M,-28,-8,-12,14,-.9,'iwa',3.,3.,col=(.4,.42,.6)); rg=np.random.default_rng(8)
    for i,(x,z) in enumerate(E): rock(M,x+rg.normal(0,.1),z+rg.normal(0,.1),-.35,rg.uniform(.55,1.0),i)
    pts=[]
    while len(pts)<42:
        a,r=rg.uniform(0,6.28),rg.uniform(0,.86)**.6
        if .1<(a%2.1)<1.5: pts.append((-20+np.cos(a)*6.2*r,3+np.sin(a)*8.8*r))
    lotus(A,pts,-.30,5,hana=.35,k=.9,rittai=lambda x,z:True); rock(M,-21,5.5,-.5,1.5,77); pine(A,-21,5.8,.3,3.2,(.8,-.3),21,7,False)
    # 書院（南）：障子に、見物人の大きな影
    y=.75; zf=Z0+.4; xa,xb=X0,9.
    floor(F,xa,zf-3.,xb,zf+1.3,y,'ita',2.4,1.4,gl=.6); wall(M,(xa,zf+1.3),(xb,zf+1.3),0,y,'ita',2.4,.75,(0,1),1.5,(.6,.55,.6)); beam(M,(xa,zf+1.3),(xb,zf+1.3),y-.05,.24,.16); A.block(xa,Z0-1,-10.4,zf+1.5); A.block(-5.6,Z0-1,xb+.3,zf+1.5)
    A.rect(-10.4,Z0-2.2,-5.6,zf+1.3,y); A.rect(-10.4,zf+1.3,-5.6,zf+3.0,y,0.,'z'); 
    for i in range(4): M.box((-8,y-.09-i*.19,zf+1.5+i*.42),(4.8,.19,.44),'shiki')
    n=int((xb-xa)/2.33); 
    for i in range(n+1): post(M,xa+(xb-xa)*i/n,zf+1.05,y,y+3.1,.17)
    for a,b in ((xa,-10.4),(-5.6,xb)): shoji(M,(a,zf-.1),(b,zf-.1),y,y+2.35,(0,1),ex=1,col=(1.12,.84,.52),w=1.2)
    for sg in (1,-1): shoji(A.prop('shoin','slide',0,pivot=(-8,0,zf-.12),axis=(sg,0,0),amt=2.3,speed=.7),(-8,zf-.12),(-8+sg*2.4,zf-.12),y,y+2.35,(0,1),ex=1,col=(1.12,.84,.52),w=1.2)
    wall(M,(xa,zf-.1),(xb,zf-.1),y+2.35,y+3.2,'kabe',2.4,None,(0,1)); beam(M,(xa,zf-.05),(xb,zf-.05),y+2.42,.2,.18); beam(M,(xa,zf+1.05),(xb,zf+1.05),y+3.05,.2,.24)
    wall(M,(-11,zf-3),(-5,zf-3),y,y+3,'kuro',3,3,(0,1)); A.bar('shoin',-10.4,zf+.2,-5.6,zf+.2,True); seal(A,'shoin',(-10.2,zf+.55),(-5.8,zf+.55),1.9,y)
    for i,x in enumerate(np.arange(-24.6,8,1.72)):
        if -11.6<x<-4.4: continue
        k=('kage1','kage0','kage1','kage1')[i%4]; w=1.35+.35*((i*7)%5)/4; kage(A,k,(x,zf-.09),w,w*1.55,(0,1),y+.25+(-.35 if i%3 else 0))
    roof(M,(xa+xb)/2-2,zf-2.2,(xb-xa)/2+3.6,5.2,y+3.3,3.6,up=.5,ov=1.6,g=.5)
    # 塀と門（南東）
    H=2.5
    for a,b in (((X0-.4,Z0+2),(X0-.4,Z1+.4)),((X0-.4,Z1+.4),(X1+.4,Z1+.4)),((X1+.4,Z1+.4),(X1+.4,Z0-.4)),((X1+.4,Z0-.4),(21,Z0-.4)),((13,Z0-.4),(xb+.6,Z0-.4))): hei(M,a,b,0,H,w=.36)
    for x in (13,21): post(M,x,Z0-.4,0,4.4,.62); A.disc(x,Z0-.4,.6)
    M.box((17,4.4,Z0-.4),(9.6,.62,.62),'keta',uvb=(0,0,1,1)); roof(M,17,Z0-.4,6.,1.9,4.8,1.5,irimoya=False,ov=.8); 
    for sg in (1,-1): door(A,'kuguri',17+sg*3.7,Z0-.4,3.7,4.0,-sg,0,sg*80)
    A.block(X0,Z0-1.5,X1,Z0+.15) if False else A.block(9,Z0-1.5,X1,Z0+.1)
    for x,z,s,l in ((-24.4,-9.5,1,(.7,.3)),(-24,20.4,2,(.6,-.7)),(-12.5,21.6,3,(.3,-.9)),(23.6,20.8,4,(-.8,-.5)),(24,2,5,(-.9,.1)),(13.6,22,6,(-.2,-.9))): pine(A,x,z,0,5.8+s*.25,l,30+s,9)
    for i,(x,z) in enumerate(((-31,-6),(-31,12),(-8,31),(10,31),(31,12),(31,-8))): pine(A,x,z,0,8.,(.2,.2),50+i,8,False,1.3)
    stones(A,[(17,-20),(15,-12),(8,-3),(3.2,5.5)],r=.46); stones(A,[(-8,-18.6),(-7,-10),(-1,-3),(3,4)],r=.44,seed=5); stones(A,[(21,-3),(16,3),(8.6,6)],r=.4,seed=7)
    for x,z,r in ((-24,-10,3.4),(-23.5,19.6,3.2),(-12.4,20.8,3.),(23.2,20.,3.6),(23.8,2.,2.8),(13.4,21.4,2.8),(12.6,-12,1.6),(-12.6,-8.8,1.5),(21.8,10.6,1.6),(-10.8,16.8,1.6)):
        moss(A,x,z,r); rg2=np.random.default_rng(int(abs(x*z)))
        for k in range(int(r*3)): a=rg2.uniform(0,6.28); q=r*rg2.uniform(.4,1.); (grass(A,x+np.cos(a)*q,z+np.sin(a)*q,.05,rg2.uniform(.22,.42)) if k%4 else grass(A,x+np.cos(a)*q,z+np.sin(a)*q,.05,rg2.uniform(.6,.85),'susuki'))
        rock(M,x+r*.6,z-r*.3,0,.45+.1*(r%1),int(r*10),A)
    # 灯
    for x,z in ((cx-5.2,cz-5.4),(cx+5.2,cz-5.4),(-10.6,6.8),(12.2,17.)): kagari(A,x,z,k=1.25)
    for x,z in ((-12.4,-8.6),(12.5,-12.),(21.6,-4),(21.8,11)): lantern(A,x,z,h=2.1)
    for i in range(6): chochin(A,(xa+3+i*5.4,y+2.7,zf+1.15),.22,.58,.9)
    for x in (-20,-14.5,-2.5,3.5): A.lamp((x,1.9,zf+.9),(1.,.66,.34),8.5,1.1,dyn=False)
    A.lamp((cx,3.2,cz-.5),(1.,.72,.40),8.,1.0)
    for x in (13.7,20.3): chochin(A,(x+(.9 if x<17 else -.9),3.95,Z0+.2),.26,.68,1.)
    maku(A,(13.5,Z1+.05),(25,Z1+.05),2.35,1.7,out=1); maku(A,(-25,Z1+.05),(-13.6,Z1+.05),2.35,1.7)
    sky(A); farland(A,-.6,45); board(A,'yama',75,250,300,60,-8); board(A,'ki',0,120,94.3,22,-1,bend=1,rep=8)
    jimen(A,[(-60,-60,-25.9,60),(25.9,-60,60,60),(-25.9,23.9,25.9,60),(-25.9,-60,25.9,-21.9)])      # 塀の外の地面（塀を消して外から見た時と、外の松の足もとのため）
    fuchi(A,X0,Z0,X1,Z1,nokosu,3.,1.5,.40)      # 池のふち（石と石のあいだから、砂利の下が見えないように）
    A.spot('start',17,-19.2,-35,1); A.spot('iri',15,-15,-35,2); A.spot('niwa',2,-4,0,4); A.spot('niwa_w',-10,-3,90,3); A.spot('niwa_e',15,2,-90,4); A.spot('niwa_n',3,7.2,180,2.5); A.spot('butai',cx,cz-1.2,180,.5); A.spot('mae',cx,cz-6,180,1.5); A.spot('kagami',K[0],K[1],110,.5); A.spot('hashi',(p+q)[0]/2,(p+q)[1]/2,110,.5); A.spot('shoin',-8,-18.2,180,1.5); A.spot('shoin_in',-8,-21.5,180,1); A.spot('ike',-11.8,3,-90,1.5); A.spot('higashi',22,14,-135,2); A.spot('minami',3,-15,0,3)
    A.head=dict(aki=[[-27.5,-7.5,-12.5,13.5]],air='fire:3,mist:1',cam=dict(d=5.6,p=.28,f=52),fires=A.fires); A.grid(); A.bake()
    A.write(look=LOOK,fog=dict(c=[.075,.080,.185],low=[.20,.22,.42],k=.016,lowK=.05,lowY=-.2,lowH=.7,**{'from':13}),sky=[1.,1.,1.])
if __name__=='__main__': build()
