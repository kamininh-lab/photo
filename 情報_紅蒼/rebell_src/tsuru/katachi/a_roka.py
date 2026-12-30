# 3 御殿の廊下：くらやみが追ってくる
from siro import *
LOOK=dict(light=[-.30,.74,-.60],rim=[.46,.50,.95],rim2=[1.,.60,.26],glow=.55,threshold=.92,vignette=.26,saturation=1.05)
H=3.7
def fus(A,id,a,b,out,tile='fusB',h=2.3):
    """たおれてくる襖（2 枚）。奥の暗い間から、霊があふれる"""
    a,b=V(*a),V(*b); o=V(out[0],0,out[1]); m=(a+b)/2
    for k in range(2):
        p,q=a+(b-a)*k/2,a+(b-a)*(k+1)/2; c=(p+q)/2; ax=np.cross(V(0,1,0),o); M=A.prop(id,'fall',0,pivot=(c[0],.05,c[1]),axis=ax,amt=88+k*1.5,speed=2.6-k*.5,cast=False); u=(k/2,(k+1)/2)
        for i in range(2):
            r,t=p+(q-p)*i/2,p+(q-p)*(i+1)/2; un=(u[0]+(u[1]-u[0])*i/2,u[0]+(u[1]-u[0])*(i+1)/2); fl=(b-a)[0]*out[1]-(b-a)[1]*out[0]<0; un=(1-un[0],1-un[1]) if fl else un
            for s,oo in ((.03,o),(-.03,-o)): M.grid(np.array([[V(r[0],.05,r[1]),V(t[0],.05,t[1])],[V(r[0],h,r[1]),V(t[0],h,t[1])]])+o*s,tile,1,ur=un,out=oo)
def seg(A,x0,z0,x1,z1,mode='ita'):
    F=A.m(1); M=A.m(0); A.rect(x0,z0,x1,z1)
    if mode=='ita': floor(F,x0,z0,x1,z1,0,'ita',2.2,1.2,gl=.85,rot=(z1-z0)>(x1-x0)); 
    else: tatami(F,x0,z0,x1,z1)
    ceil_(M,x0-.3,z0-.3,x1+.3,z1+.3,H,'ten' if mode!='ita' else 'ita',2.4,2.4,(.72,.66,.70) if mode!='ita' else (.55,.48,.52))
def niche(A,id,cx,cz,out,w=3.4,d=3.2,tile='fusB',on=True):
    """襖のうらの暗い間。襖がたおれると、通れる"""
    M=A.m(0); ox,oz=out; 
    if ox: x0,x1=sorted((cx,cx-ox*d)); z0,z1=cz-w/2,cz+w/2; a,b=(cx,z0),(cx,z1)
    else: z0,z1=sorted((cz,cz-oz*d)); x0,x1=cx-w/2,cx+w/2; a,b=(x0,cz),(x1,cz)
    A.rect(x0-.05,z0-.05,x1+.05,z1+.05); floor(M,x0,z0,x1,z1,0,'tatami',1.92,1.2,col=(.35,.34,.48)); ceil_(M,x0,z0,x1,z1,2.6,'kuro')
    for p,q,o in (((x0,z0),(x1,z0),(0,1)),((x0,z1),(x1,z1),(0,-1)),((x0,z0),(x0,z1),(1,0)),((x1,z0),(x1,z1),(-1,0))):
        if o==(-ox,-oz): continue
        wall(M,p,q,0,2.6,'kabe',2.4,None,o,1.6,(.22,.20,.34))
    fus(A,id,a,b,out,tile); A.bar(id,a[0]+ox*.02,a[1]+oz*.02,b[0]+ox*.02,b[1]+oz*.02,on); m=V(cx,cz)-V(*out)*d*.5; A.spot(id,m[0],m[1],np.degrees(np.arctan2(ox,oz)),1.0); return a,b
def run(A,a,b,out,holes,kind,**k):
    """壁を、襖のあなをよけて作る。holes = [(まん中 m, 幅)]"""
    a,b=V(*a),V(*b); L=np.linalg.norm(b-a); d=(b-a)/L; s=0; M=A.m(0); ks=k.pop('kages',None) or []
    for c,w in sorted(holes)+[(None,0)]:
        e=L if c is None else c-w/2
        if e-s>.05: iwall(A,a+d*s,a+d*e,out,H,kind,kages=[((t-s)/(e-s),x,y,z) for t,x,y,z in ks if s+.4<t<e-.4],**k)
        if c is not None: p,q=a+d*(c-w/2),a+d*(c+w/2); o=V(*out); beam(M,p+o*.05,q+o*.05,2.38,.20,.17); wall(M,p,q,2.46,H,'kabe',2.4,None,out,1.6,(.90,.84,.80)); s=c+w/2
def build():
    A=Area('roka',TI); M=A.m(0); w=2.6
    # 一の廊下（北へ 28 m）
    seg(A,-w,-4,w,24); hl=[('f1',4.,1),('f2',11.,-1),('f3',18.,1)]
    for sg in (1,-1): 
        hs=[(z+4,3.4) for id,z,s in hl if s==sg]; run(A,(sg*w,-4),(sg*w,24),(-sg,0),hs,'fusA' if sg>0 else 'shoji',lit=sg<0,step=3.5,kages=[(3.2,'kage1',1.5,2.1),(23.4,'kage0',1.4,2.),(26.,'kage1',1.2,1.7)] if sg<0 else None)
    for id,z,s in hl: niche(A,id,s*w,z,(-s,0),tile='fusB')
    iwall(A,(-w,-4),(w,-4),(0,1),H,'kabe',ran=False)
    # 一の間（12×11、ふすま絵）
    X0,X1,Z0,Z1=-6.5,6.5,24.,36.; seg(A,X0,Z0,X1,Z1,'tata'); iwall(A,(X0,Z0),(-w,Z0),(0,1),H,'fusA'); iwall(A,(w,Z0),(X1,Z0),(0,1),H,'fusA'); wall(M,(-w,Z0),(w,Z0),2.7,H,'kabe',2.4,None,(0,1)); wall(M,(-w,Z0),(w,Z0),2.7,H,'kabe',2.4,None,(0,-1)); beam(M,(-w,Z0),(w,Z0),2.7,.3,.26)
    run(A,(X0,Z0),(X0,Z1),(1,0),[(6,3.4)],'fusA'); niche(A,'f4',X0,30,(1,0)); run(A,(X0,Z1),(X1,Z1),(0,-1),[(3.3,3.4),(9.7,3.4)],'fusA'); niche(A,'f5',X0+3.3,Z1,(0,-1)); niche(A,'f6',X0+9.7,Z1,(0,-1))
    iwall(A,(X1,Z0),(X1,27.4),(-1,0),H,'fusA'); iwall(A,(X1,32.6),(X1,Z1),(-1,0),H,'fusA'); 
    # 二の廊下（東へ 24 m）：障子に、追ってくる大きな影
    a0,a1=6.5,31.; seg(A,a0,27.4,a1,32.6); wall(M,(a0,27.4),(a0,32.6),2.7,H,'kabe',2.4,None,(-1,0)); wall(M,(a0,27.4),(a0,32.6),2.7,H,'kabe',2.4,None,(1,0)); beam(M,(a0,27.4),(a0,32.6),2.7,.3,.26)
    run(A,(a0,32.6),(a1,32.6),(0,-1),[(9.,3.4),(18.,3.4)],'shoji',lit=True,step=3.5,kages=[(3.6,'kage0',2.0,2.3),(6.,'kage1',1.6,2.2),(13.4,'kage1',2.2,2.4),(15.,'kage0',1.3,1.8),(22.6,'kage1',2.,2.3)]); niche(A,'f7',a0+9,32.6,(0,-1)); niche(A,'f8',a0+18,32.6,(0,-1)); run(A,(a0,27.4),(a1,27.4),(0,1),[(13.5,3.4)],'fusB',step=3.5); niche(A,'f9',a0+13.5,27.4,(0,1))
    # 二の間（うす暗い、芒の間）
    B0,B1,C0,C1=31.,44.,23.5,36.5; seg(A,B0,C0,B1,C1,'tata'); iwall(A,(B0,C0),(B0,27.4),(1,0),H,'fusB'); iwall(A,(B0,32.6),(B0,C1),(1,0),H,'fusB'); wall(M,(B0,27.4),(B0,32.6),2.7,H,'kabe',2.4,None,(1,0)); wall(M,(B0,27.4),(B0,32.6),2.7,H,'kabe',2.4,None,(-1,0)); beam(M,(B0,27.4),(B0,32.6),2.7,.3,.26)
    run(A,(B0,C0),(B1,C0),(0,1),[(6.5,3.4)],'fusB'); niche(A,'f10',37.5,C0,(0,1)); run(A,(B1,C0),(B1,C1),(-1,0),[(3.6,3.4),(9.6,3.4)],'fusB'); niche(A,'f11',B1,C0+3.6,(-1,0)); niche(A,'f12',B1,C0+9.6,(-1,0)); xm=37.5
    iwall(A,(B0,C1),(xm-w,C1),(0,-1),H,'fusB'); iwall(A,(xm+w,C1),(B1,C1),(0,-1),H,'fusB'); 
    for k in range(3): c=(32.2+k*.9,C1-.06); M.box((c[0],1.35,c[1]),(.62,1.9,.03),'jiku')
    # 三の廊下（北へ 58 m）：うしろから、灯が消えていく
    D0,D1=C1,95.; seg(A,xm-w,D0,xm+w,D1); wall(M,(xm-w,D0),(xm+w,D0),2.7,H,'kabe',2.4,None,(0,-1)); wall(M,(xm-w,D0),(xm+w,D0),2.7,H,'kabe',2.4,None,(0,1)); beam(M,(xm-w,D0),(xm+w,D0),2.7,.3,.26)
    hz=[('g1',44.,-1),('g2',50.,1),('g3',57.,-1),('g4',63.,1),('g5',70.,-1),('g6',76.,1),('g7',83.,-1)]
    for sg in (1,-1): run(A,(xm+sg*w,D0),(xm+sg*w,D1),(-sg,0),[(z-D0,3.4) for id,z,s in hz if s==sg],'fusB' if sg>0 else 'shoji',lit=sg<0,step=3.5,kages=[(3.4,'kage1',1.6,2.2),(15.4,'kage0',1.6,2.2),(27.6,'kage1',2.,2.3),(41.,'kage0',1.8,2.2),(52.,'kage1',1.6,2.1),(55.,'kage1',2.2,2.3)] if sg<0 else None)
    for id,z,s in hz: niche(A,id,xm+s*w,z,(-s,0),tile='fusA' if s<0 else 'fusB')
    # 突きあたり：金の大襖
    for sg in (1,-1):
        q=A.prop('oobusuma','slide',0,pivot=(xm+sg*w/2,0,D1),axis=(sg,0,0),amt=2.4,speed=1.1); fusuma(q,(xm,D1-.05),(xm+sg*w,D1-.05),.04,2.6,(0,-1),'fusA'); 
    wall(M,(xm-w,D1),(xm+w,D1),2.6,H,'kinR',2.2,None,(0,-1)); beam(M,(xm-w,D1-.05),(xm+w,D1-.05),2.66,.2,.17); A.bar('oobusuma',xm-w,D1-.3,xm+w,D1-.3,True); seal(A,'oobusuma',(xm-w+.12,D1-.42),(xm+w-.12,D1-.42),1.85); A.rect(xm-w,D1,xm+w,D1+3); floor(M,xm-w,D1,xm+w,D1+3,0,'ita',2.2,1.2,rot=True); wall(M,(xm-w,D1+3),(xm+w,D1+3),0,H,'kuro',3,3,(0,-1)); 
    for sg in (1,-1): wall(M,(xm+sg*w,D1),(xm+sg*w,D1+3),0,H,'kuro',3,3,(-sg,0))
    # 灯：廊下は つり行灯、間は 行灯
    def tsuri(x,z,k=1.): M.box((x,2.86,z),(.34,.44,.34),'andon',ex=1); M.box((x,3.12,z),(.44,.06,.44),'urushi'); M.box((x,2.60,z),(.40,.05,.40),'urushi'); M.box((x,3.42,z),(.03,.6,.03),'urushi'); A.lamp((x,2.75,z),(1.,.64,.30),7.6,1.05*k)
    for z in (0,7,14,21): tsuri(0,z)
    for x in (10,17,24): tsuri(x,30)
    for z in np.arange(40,95,6.): tsuri(xm,z)
    for x,z in ((-5.2,25.4),(5.2,25.4),(5.2,34.6),(-5.2,34.8)): andon(A,x,z,k=1.2)
    for x,z in ((32.3,24.8),(42.7,35.2),(42.7,24.8)): andon(A,x,z,k=.9)
    for x,z in ((-1.7,-2.8),(1.7,-2.8)): andon(A,x,z,k=.8)
    for x0_,z0_,z1_ in ((-w,-4,24),(xm-w,D0,D1)):
        for z in np.arange(z0_+3,z1_,7): A.lamp((x0_+.7,1.3,z),(1.,.70,.42),4.2,.7,dyn=False)
    for x in np.arange(a0+3,a1,6): A.lamp((x,1.3,31.9),(1.,.70,.42),4.2,.7,dyn=False)
    A.spot('start',0,-2.2,0,.8); A.spot('r1',0,8,0,1.2); A.spot('r1b',0,16,180,1.3); A.spot('r1n',0,22,180,1.5); A.spot('ma1',0,30,0,2.5); A.spot('ma1n',0,34,180,2.); A.spot('ma1e',5.,30,-90,1.); A.spot('r2',12,30,90,1.2); A.spot('r2b',22,30,-90,1.4); A.spot('r2e',29,30,-90,1.2); A.spot('ma2',37.5,30,0,2.6); A.spot('ma2w',33,30,90,1.); A.spot('ma2n',37.5,35,180,1.); A.spot('r3',xm,40,0,1.); A.spot('r3a',xm,53,180,1.2); A.spot('r3b',xm,66,180,1.2); A.spot('r3c',xm,79,180,1.2); A.spot('r3z',xm,91.5,0,1.); A.spot('ushiro',xm,34,0,1)
    A.head=dict(air='ash:6',ceil=3.35,cam=dict(d=4.1,p=.20,f=58)); A.grid(.2,1.); A.bake(sky=(.44,.46,.80),ground=(.16,.15,.28),lampK=2.0,vs=.2)
    A.write(look=LOOK,fog=dict(c=[.040,.038,.095],low=[.14,.14,.30],k=.026,lowK=.10,lowY=0,lowH=.45,**{'from':10}),sky=[1.,1.,1.])
if __name__=='__main__': build()
