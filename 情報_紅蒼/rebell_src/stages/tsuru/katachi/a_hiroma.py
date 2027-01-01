# 4 大広間（麒麟之間）と敷舞台：いちばん大きな群れと、先代との一騎打ち
from siro import *
LOOK=dict(light=[-.35,.74,-.57],rim=[1.,.72,.38],rim2=[.45,.50,1.],glow=.6,threshold=.92,vignette=.22,saturation=1.06,rimK=.6)
def build():
    A=Area('hiroma',TI); M=A.m(0); F=A.m(1); X,Z0,Z1,H=17.5,-20.,22.,6.4
    tatami(F,-X,Z0,X,Z1,gl=.16); A.rect(-X,Z0,X,Z1); soto(F,-X,Z0,X,Z1,'SEWN'); ceil_(M,-X-.2,Z0-.2,X+.2,Z1+.2,H,'ten',2.9,2.9,(.95,.88,.84))
    for x in np.arange(-X,X+.1,5.0): beam(M,(x,Z0),(x,Z1),H-.12,.30,.34,step=3)
    for z in np.arange(Z0,Z1+.1,6.): beam(M,(-X,z),(X,z),H-.16,.34,.40,step=3)
    # 敷舞台（北。床の高さは同じ。板ばり）と老松
    floor(F,-6.5,9.5,6.5,21.6,.012,'ita',2.4,1.2,gl=.95,rot=True); beam(M,(-6.5,9.5),(6.5,9.5),.02,.18,.05,'urushi'); 
    for sg in (1,-1): beam(M,(sg*6.5,9.5),(sg*6.5,21.6),.02,.18,.05,'urushi')
    h1=3.0; lay=dict(H=H,h1=h1,pw=.30,step=5.)
    zb=Z1-.05; wall(M,(-7.5,zb),(7.5,zb),0,4.9,'kinR',2.4,None,(0,-1),1.3); beam(M,(-7.5,zb),(7.5,zb),4.9,.34,.4); wall(M,(-7.5,zb),(7.5,zb),5.1,H,'kabe',2.6,None,(0,-1)); L=A.m(4,'matsu')
    tr=[(1.6,.0,zb-.1),(.5,1.0,zb-.1),(1.2,2.0,zb-.1),(-.6,2.8,zb-.1),(-2.6,3.3,zb-.1)]; M.tube(tr,[.46,.40,.32,.22,.09],8,'miki',sq=1); M.tube([tr[2],(3.0,2.9,zb-.1),(4.8,3.2,zb-.1)],[.24,.16,.06],7,'miki'); M.tube([tr[1],(-1.2,1.3,zb-.1),(-3.,1.6,zb-.1)],[.2,.12,.05],7,'miki')
    for x,y_,w in ((-3.6,3.3,1.7),(-1.6,3.9,1.8),(.6,3.3,1.6),(2.8,3.7,1.8),(5.0,3.2,1.6),(-4.4,1.8,1.4),(-2.4,1.9,1.2),(5.6,2.0,1.2),(3.4,2.2,1.1)): L.grid(np.array([[(x-w,y_-w*.62,zb-.16),(x+w,y_-w*.62,zb-.16)],[(x-w,y_+w*.9,zb-.16),(x+w,y_+w*.9,zb-.16)]],float),'matsu',1,out=(0,0,-1),col=(1.15,1.12,1.02))
    A.block(-X-1,Z1-.3,X+1,Z1+2)
    for sg in (1,-1): post(M,sg*7.6,Z1-.2,0,H,.5); iwall(A,(sg*7.6,Z1),(sg*X,Z1),(0,-1),kind='fusA',**lay)
    # 東西の壁：西は金の襖、東は障子（庭の灯に、霊の影）
    for a,b in ((-20.,-9.2),(-5.2,5.2),(9.2,22.)): iwall(A,(-X,a),(-X,b),(1,0),kind='fusA',**lay)
    iwall(A,(X,Z0),(X,-9.2),(-1,0),kind='shoji',lit=True,kages=[(.3,'kage1',2.6,3.1),(.62,'kage0',2.4,2.9)],**lay); iwall(A,(X,-5.2),(X,5.2),(-1,0),kind='shoji',lit=True,kages=[(.16,'kage0',2.4,2.8),(.5,'kage1',3.2,3.3),(.84,'kage1',2.2,2.6)],**lay); iwall(A,(X,9.2),(X,Z1),(-1,0),kind='shoji',lit=True,kages=[(.3,'kage1',2.6,3.),(.7,'kage0',2.3,2.8)],**lay)
    from a_roka import fus
    def hole(id,x,z,o,tile):
        a,b=(x,z-2),(x,z+2); d=4.; x0,x1=sorted((x,x-o*d)); A.rect(x0-.1,z-2,x1+.1,z+2); floor(M,x0,z-2,x1,z+2,0,'tatami',1.92,1.3,col=(.35,.34,.48)); ceil_(M,x0,z-2,x1,z+2,3.2,'kuro')
        for p,q,oo in (((x0,z-2),(x1,z-2),(0,1)),((x0,z+2),(x1,z+2),(0,-1)),((x-o*d,z-2),(x-o*d,z+2),(o,0))): wall(M,p,q,0,3.2,'kabe',2.4,None,oo,1.8,(.22,.20,.34))
        fus(A,id,a,b,(o,0),tile,h1); A.bar(id,x+o*.05,z-2,x+o*.05,z+2,True); beam(M,(x+o*.05,z-2),(x+o*.05,z+2),h1+.08,.24,.2); wall(M,(x,z-2),(x,z+2),h1+.16,H,'kabe',2.6,None,(o,0)); post(M,x,z-2,0,H,.3); post(M,x,z+2,0,H,.3); A.spot(id,x-o*2.2,z,90*o,1.4)
    hole('w1',-X,-7.2,1,'fusA'); hole('w2',-X,7.2,1,'fusA'); hole('e1',X,-7.2,-1,'fusB'); hole('e2',X,7.2,-1,'fusB')
    # 南：入って来た大襖
    for sg in (1,-1): iwall(A,(sg*2.7,Z0),(sg*X,Z0),(0,1),kind='fusA',**lay)
    for sg in (1,-1): q=A.prop('oobusuma','slide',0,pivot=(sg*1.35,0,Z0),axis=(sg,0,0),amt=2.5,speed=1.6,start=1); fusuma(q,(0,Z0-.03),(sg*2.7,Z0-.03),.04,h1,(0,1),'fusA')
    wall(M,(-2.7,Z0),(2.7,Z0),h1+.1,H,'kabe',2.6,None,(0,1)); beam(M,(-2.7,Z0),(2.7,Z0),h1+.08,.24,.2); A.block(-X-1,Z0-2,X+1,Z0+.15); wall(M,(-2.7,Z0-1),(2.7,Z0-1),0,3.2,'kuro',3,3,(0,1))
    # 柱（中は広く）
    for x in (-11.5,11.5):
        for z in (-12.,-3.,6.,): post(M,x,z,0,H,.52); A.disc(x,z,.42); M.box((x,.14,z),(.66,.28,.66),'tetsu')
    # 灯：大きな行灯と、つり灯籠
    for x in (-11.5,11.5):
        for z in (-16.4,-7.5,1.5,11.): andon(A,x*1.22,z,k=1.5,h=1.25,w=.5)
    for x,z in ((-7.3,20.2),(7.3,20.2),(-7.3,10.),(7.3,10.)): kagari(A,x,z,k=1.0,h=1.3) if z>15 else andon(A,x,z,k=1.4,h=1.1,w=.44)
    for x in (-5.5,5.5):
        for z in (-14,-5,4): M.box((x,4.55,z),(.62,.76,.62),'andon',ex=1); M.box((x,4.98,z),(.80,.09,.80),'kin',ex=.1); M.box((x,4.12,z),(.72,.08,.72),'kin',ex=.1); M.box((x,5.7,z),(.04,1.4,.04),'urushi'); A.lamp((x,4.3,z),(1.,.68,.34),11.5,1.35)
    for z in (-14,0,14): A.lamp((X-1.2,1.8,z),(1.,.72,.44),8.,1.,dyn=False)
    A.spot('start',0,-18.2,0,1); A.spot('mae',0,-13,0,2); A.spot('naka',0,-3,0,4); A.spot('kita',0,8,180,4); A.spot('minami',0,-14,0,4); A.spot('nishi',-9.5,0,90,3.5); A.spot('higashi',9.5,0,-90,3.5); A.spot('butai',0,15.5,180,1.); A.spot('matsu',0,20,180,1.); A.spot('nw',-9,12,140,2.5); A.spot('ne',9,12,-140,2.5); A.spot('sw',-9,-14,40,2.5); A.spot('se',9,-14,-40,2.5); A.spot('deguchi',13.5,18.8,45,1.2)
    A.head=dict(air='ash:6',ceil=5.7,cam=dict(d=5.8,p=.27,f=54),fires=A.fires); A.grid(); A.bake(sky=(.46,.46,.74),ground=(.20,.17,.24),lampK=2.0)
    A.write(look=LOOK,fog=dict(c=[.070,.055,.105],low=[.20,.17,.30],k=.010,lowK=.05,lowY=0,lowH=.45,**{'from':16}),sky=[1.,1.,1.])
if __name__=='__main__': build()
