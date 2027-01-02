# 奄美の森の木（椎の仲間 6 本・琉球松・ヒカゲヘゴ）を、葉の一枚ずつから Blender で組み、4 つの見おろす角 × 6 つの光で描く。 ki2.py 何番目 → /tmp/ki2/*.png（環境変数 E = 角の番号、SPP = 光の数）。5・6 番は ki.py の絵のまま。まとめは ki_matome.py /tmp/ki2
import bpy, numpy as np, math, sys, os
V=int(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else int(sys.argv[1]); OUT='/tmp/ki2/'; PX=256; W=12.4; CZ=5.3; EL=[4,28,54,82]
rng=np.random.default_rng(100+V); bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
def unit(v): return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
NO=rng.random((24,24,24))
def noise(p,f): q=(p*f)%24; i=q.astype(int); u=q-i; u=u*u*(3-2*u); j=(i+1)%24; r=0; 
def vn(p,f):
    q=(p*f)%24; i=np.floor(q).astype(int)%24; u=q-np.floor(q); u=u*u*(3-2*u); j=(i+1)%24; r=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1): r=r+NO[np.where(a,j[:,0],i[:,0]),np.where(b,j[:,1],i[:,1]),np.where(c,j[:,2],i[:,2])]*np.abs(1-a-u[:,0])*np.abs(1-b-u[:,1])*np.abs(1-c-u[:,2])
    return r
P=[];F=[];C=[];nv=0
def leaf(o,n,t,L,w,c):      # 葉：まん中で折れた、先のとがる 4 角（2 枚の三角 × 2）
    global nv
    b=unit(np.cross(n,t)); L=L[:,None]; w=w[:,None]; A=o-t*L*.5; B=o+b*w*.5+n*w*.12; D=o-b*w*.5+n*w*.12; E=o+t*L*.5-n*L*.10; v=np.stack([A,B,E,D],1).reshape(-1,3); k=np.arange(len(o))*4+nv; P.append(v); F.append(np.stack([np.stack([k,k+1,k+2],1),np.stack([k,k+2,k+3],1)],1).reshape(-1,3)); C.append(np.repeat(c,4,0)); nv+=len(v)
def tube(a,b,ra,rb,n=7,c=.0):
    global nv
    a,b=np.array(a,float),np.array(b,float); d=unit(b-a); x=unit(np.cross(d,[.3,.5,.8])); y=np.cross(d,x); th=np.arange(n)*2*np.pi/n; r=np.cos(th)[:,None]*x+np.sin(th)[:,None]*y; v=np.concatenate([a+r*ra,b+r*rb]); i=np.arange(n); j=(i+1)%n; P.append(v); F.append(np.concatenate([np.stack([i,j,j+n],1),np.stack([i,j+n,i+n],1)])+nv); C.append(np.tile([c,0.,1.],(2*n,1))); nv+=2*n
def hiroba(H,R,sq,nb,sp,sz,hue):      # こんもりした木。大枝の先の いびつな半玉（大小・高さはばらばら）の面に、葉の束（枝先で放射に開いた葉）を、すきまをあけて付ける。すきまの奥には、暗い葉と小枝
    k=np.arange(nb)+.5; ph=np.arccos(1-1.50*k/nb); th=np.pi*(1+5**.5)*k+rng.uniform(0,6); D=np.stack([np.cos(th)*np.sin(ph),np.sin(th)*np.sin(ph),np.cos(ph)],1); D=unit(D+rng.normal(0,.20,D.shape)); D[:,2]=np.maximum(D[:,2],-.30)
    rr=R*(.22+.20*rng.random(nb)**1.2+.05*np.clip(D[:,2],0,1)); cen=D*((R*rng.uniform(.70,1.20,nb)-rr*.52)[:,None])*np.array([1,1,sq])+[0,0,H]; tone=rng.normal(0,1,nb); hv=rng.normal(0,1,nb); FL=np.array([1,1,.74])
    def men(a,d):      # 大枝 a の、向き d の面までの遠さ：大きなゆがみと、1 m ほどのこぶ
        p0=d*rr[a][:,None]+cen[a]; return rr[a]*(.60+.36*vn(p0+3,.50)+.44*vn(p0+11,1.20)+.16*vn(p0+5,2.8))
    Cn=[];Nn=[];Ia=[]
    for a in range(nb):
        m=int(2*np.pi*rr[a]**2*(1.16 if D[a,2]>.15 else 1.5)/(sp*sp)); j=np.arange(m)+.5; z=1-(1.12 if D[a,2]>.15 else 1.45)*j/m; t=np.pi*(1+5**.5)*j; d=np.stack([np.sqrt(1-z*z)*np.cos(t),np.sqrt(1-z*z)*np.sin(t),z],1); d=unit(d+rng.normal(0,.30*sp/rr[a],d.shape)); ia=np.full(m,a); q=men(ia,d)+rng.normal(0,.07,m)+np.where(rng.random(m)<.07,rng.uniform(.10,.34,m),0); Cn.append(cen[a]+d*q[:,None]*FL); Nn.append(d); Ia.append(ia)
    c=np.concatenate(Cn); d=np.concatenate(Nn); ia=np.concatenate(Ia); ok=rng.random(len(c))>.03
    for a in range(nb): u=(c-cen[a])/FL; l=np.linalg.norm(u,axis=1); ok&=(l>men(np.full(len(c),a),u/np.maximum(l,1e-6)[:,None])*.93)|(ia==a)
    ok&=vn(c+11,1.20)+.35*vn(c+5,2.8)>.44; c,d,ia=c[ok],d[ok],ia[ok]; m=len(c); ax=unit(d*.62+[0,0,.60]+rng.normal(0,.20,(m,3))); X_=unit(np.cross(ax,rng.normal(size=(m,3)))); Y_=np.cross(ax,X_); tr=rng.normal(0,1,m); rs=rng.uniform(.80,1.25,m); K=19; az=rng.uniform(0,6.28,m)
    for j in range(K):
        el=np.radians(78-80*(j/(K-1))**.8+rng.normal(0,9,m)); t0=az+j*2.39996+rng.normal(0,.12,m); rd=np.cos(t0)[:,None]*X_+np.sin(t0)[:,None]*Y_; t=rd*np.cos(el)[:,None]+ax*np.sin(el)[:,None]; L=sz*rs*rng.uniform(.80,1.15,m)*(.72+.28*j/(K-1)); nn=unit(ax-t*(ax*t).sum(1)[:,None]+rng.normal(0,.16,(m,3)))
        v=np.clip(.50+.12*tone[ia]+.085*tr+rng.normal(0,.055,m)+.10*(1-j/(K-1)),0,1); leaf(c+t*(L*.5+.03)[:,None],nn,t,L,L*.46,np.stack([v,np.clip(hue+.09*hv[ia]+.05*tr,0,1),np.zeros(m)],1))
    # 奥の、暗い葉
    m=int(len(c)*9); ia=rng.choice(nb,m,p=rr**2/(rr**2).sum()); d=unit(rng.normal(size=(m,3))); d[:,2]=np.where(d[:,2]<-.5,-d[:,2],d[:,2]); q=men(ia,d)*rng.uniform(.50,.93,m)**.6; p=cen[ia]+d*q[:,None]*FL; nn=unit(d*.6+rng.normal(0,.6,(m,3))); t=unit(np.cross(nn,rng.normal(size=(m,3)))); L=sz*rng.uniform(1.0,1.6,m); leaf(p,nn,t,L,L*.55,np.stack([np.clip(.26+.06*tone[ia]+rng.normal(0,.05,m),0,1),np.full(m,hue),np.zeros(m)],1))
    m=int(len(c)*4); d=unit(rng.normal(size=(m,3))); d[:,2]=np.where(d[:,2]<-.35,-d[:,2],d[:,2]); p=d*(R*.66*rng.uniform(.55,1,m)**.5)[:,None]*np.array([1,1,sq])+[0,0,H]; nn=unit(d*.6+rng.normal(0,.6,(m,3))); t=unit(np.cross(nn,rng.normal(size=(m,3)))); L=sz*rng.uniform(1.2,1.9,m); leaf(p,nn,t,L,L*.60,np.stack([np.clip(.20+rng.normal(0,.05,m),0,1),np.full(m,hue),np.zeros(m)],1)); print('葉の束',len(c))
    tube([0,0,-1],[0,0,H*.75],.20,.14)
    for a in range(nb): tube([0,0,H*.45],cen[a]*.9+np.array([0,0,H*.08]),.09,.03,5)
if V<5: H,R,sq,nb,sp,sz,hue=[(5.0,4.5,.80,17,.37,.24,.45),(5.3,4.2,.95,14,.36,.22,.35),(4.7,4.8,.68,21,.38,.24,.55),(5.5,3.8,1.06,12,.35,.22,.30),(4.9,4.7,.76,27,.34,.19,.65)][V]; hiroba(H,R,sq,nb,sp,sz,hue)
elif V==6:      # 琉球松：横へひらいた枝の段。枝先ごとに、針の葉の玉
    H=9.2; lean=rng.normal(0,.06,2); tube([0,0,-1],[lean[0]*H,lean[1]*H,H*.97],.24,.08)
    for a in range(30):
        z=3.6+5.7*(a/29)**.8; th=a*2.4+rng.uniform(-.4,.4); r=(4.5*(1-((z-3.4)/7.0)**2.2)+.7)*rng.uniform(.70,1.06); c0=np.array([lean[0]*z,lean[1]*z,z-.35]); q=c0+np.array([np.cos(th)*r,np.sin(th)*r,.55+r*.10]); tube(c0,q,.07,.02,5); tone=rng.normal(0,.10)
        for b in range(int(9+r*4)):
            k=rng.uniform(.32,1.04)**.7; c=c0+(q-c0)*k+np.array([-np.sin(th),np.cos(th),0])*rng.normal(0,.30+.26*k*r*.5)+[0,0,rng.uniform(.0,.34)]; m=150; d=rng.normal(size=(m,3)); d[:,2]=np.abs(d[:,2])*.9+.25; d=unit(d); L=rng.uniform(.24,.40,m); pr=c+d*(L*.5)[:,None]; nn=unit(np.cross(d,rng.normal(size=(m,3)))); leaf(pr,nn,d,L,np.full(m,.060),np.stack([np.clip(.44+tone+rng.normal(0,.10,m)+.05*(z-6),0,1),np.full(m,.10),np.zeros(m)],1))
elif V==5:      # 浜のヤシ：羽のような葉
    H=7.4; x0=0
    for a in range(8): x1=.9*((a+1)/8)**2; tube([x0,0,H*a/8-(a==0)],[x1,0,H*(a+1)/8],.17-.006*a,.165-.006*a); x0=x1
    nf=26
    for a in range(nf):
        th=a*2.399+rng.uniform(-.15,.15); L=rng.uniform(3.1,3.9); up=1.25-1.75*(a/nf)+rng.uniform(-.12,.12); k=np.linspace(0,1,74); dx=np.array([np.cos(th),np.sin(th),0]); sx=np.array([-np.sin(th),np.cos(th),0]); ho=np.cos(np.clip(up,-1.2,1.2)*.9); x=L*k*(ho*.92+.10)*(1-.16*k*k); z=L*k*np.sin(up*.85)-1.55*k**2*(.7+.5*ho); c=np.array([.9,0,H])+dx*x[:,None]+np.array([0,0,1.])*z[:,None]; tg=unit(np.gradient(c,axis=0)); wl=.80*np.sin(np.pi*np.clip(k*.86+.11,0,1))**.6
        for i in range(0,70,7): tube(c[i],c[i+3],.030*(1-i/80),.028*(1-i/80),4,.5)
        for s in(-1,1): t=unit(sx*s*.84+tg*.55+np.array([0,0,-1.])*rng.uniform(.18,.5,(74,1))); nn=unit(np.cross(tg,t)*s+rng.normal(0,.10,(74,3))); nn*=np.sign(nn[:,2:3]+1e-6); leaf(c+t*(wl*.5)[:,None],nn,t,wl,np.full(74,.085),np.stack([np.clip(.55+rng.normal(0,.08,74)-.30*(a/nf),0,1),np.full(74,.75),np.zeros(74)],1))
else:      # ヒカゲヘゴ：高い幹の上に、傘のように広がる大きなシダの葉
    H=6.6; tube([0,0,-1],[.25,.1,H],.15,.11); nf=23; NP=34
    for a in range(nf):      # 外へ弓なりにたれる葉。羽片を 1 本ずつ、すきまをあけて（上から見て、花びらの板に見えないように）
        th=a*2.399+rng.uniform(-.16,.16); u0=a/nf; L=rng.uniform(3.9,5.0)*(1-.10*u0); up=1.05-1.15*u0+rng.uniform(-.10,.10); k=np.linspace(.06,1,NP); dx=np.array([np.cos(th),np.sin(th),0]); sx=np.array([-np.sin(th),np.cos(th),0]); x=L*(k-.12*k**3)*(.80+.16*u0); z=up*1.55*k*1.15-2.7*k**2.3*(.60+.5*(1-np.clip(up,0,1))); c=np.array([.25,.1,H])+dx*x[:,None]+np.array([0,0,1.])*z[:,None]+sx*(rng.normal(0,.22)*k**2)[:,None]; tg=unit(np.gradient(c,axis=0)); ton=.52+rng.normal(0,.07)-.24*u0
        for i in range(0,NP-4,4): tube(c[i],c[i+4],.030*(1-i/NP)+.006,.026*(1-i/NP)+.006,4,.35)
        for s in(-1,1):
            wl=.60*np.sin(np.pi*np.clip(k*.90+.07,0,1))**.62*rng.uniform(.86,1.10,NP); ta=rng.uniform(.22,.42,NP)
            for e in range(6): u=(e+.5)/6; o=c+sx*s*(wl*u)[:,None]+tg*(wl*u*ta)[:,None]+np.array([0,0,-1.])*(wl*u*u*.34)[:,None]; t=unit(sx*s+tg*ta[:,None]-np.array([0,0,1.])*.34*u); nn=np.cross(tg,sx); nn=unit(nn*np.sign(nn[:,2:3]+1e-6)+rng.normal(0,.13,nn.shape)); leaf(o,nn,t*np.ones_like(o),wl/6*1.25+.01,L/NP*(.86-.58*u)+np.zeros(NP),np.stack([np.clip(ton+rng.normal(0,.06,NP)+.10*u,0,1),np.full(NP,.80),np.zeros(NP)],1))
    for a in range(9):      # 下に残る枯れ葉
        th=a*2.399+1.1; c0=np.array([.25,.1,H-.1]); d=np.array([np.cos(th),np.sin(th),0]); m=60; k=rng.uniform(.1,1,m); p=c0+d*(k*1.0)[:,None]-np.array([0,0,1.])*(k**1.6*2.3)[:,None]+rng.normal(0,.10,(m,3)); t=unit(d*.4-np.array([0,0,1.])+rng.normal(0,.3,(m,3))); leaf(p,unit(np.cross(t,rng.normal(size=(m,3)))),t,np.full(m,.34),np.full(m,.10),np.stack([np.full(m,.10),np.full(m,.05),np.zeros(m)],1))
P=np.concatenate(P); F=np.concatenate(F); C=np.concatenate(C)
if V<5: kk=min(1,5.9/np.percentile(np.abs(P[:,:2]),99.98)); P[:,:2]*=kk; print('ちぢめ %.2f'%kk)      # 絵のますから、はみ出さないように
me=bpy.data.meshes.new('ki'); me.vertices.add(len(P)); me.vertices.foreach_set('co',P.astype(np.float32).ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index',F.astype(np.int32).ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',np.arange(0,F.size,3,dtype=np.int32)); at=me.attributes.new('iro','FLOAT_COLOR','POINT'); at.data.foreach_set('color',np.concatenate([C,np.ones((len(C),1))],1).astype(np.float32).ravel()); me.update(calc_edges=True); o=bpy.data.objects.new('ki',me); sc.collection.objects.link(o); print(V,'葉の面',len(F))
# 塗り：光を見る白い葉（表ではね返り、裏へ少し透ける）と、色の番地を見る塗り
AL=.30
def mat(n): m=bpy.data.materials.new(n); m.use_nodes=True; m.node_tree.nodes.clear(); return m,m.node_tree
mL,T=mat('hikari'); ou=T.nodes.new('ShaderNodeOutputMaterial'); df=T.nodes.new('ShaderNodeBsdfDiffuse'); tl=T.nodes.new('ShaderNodeBsdfTranslucent'); mx=T.nodes.new('ShaderNodeMixShader'); df.inputs[0].default_value=(AL,)*3+(1,); tl.inputs[0].default_value=(AL,)*3+(1,); mx.inputs[0].default_value=.30; T.links.new(df.outputs[0],mx.inputs[1]); T.links.new(tl.outputs[0],mx.inputs[2]); T.links.new(mx.outputs[0],ou.inputs[0])
mC,T=mat('iro'); ou=T.nodes.new('ShaderNodeOutputMaterial'); em=T.nodes.new('ShaderNodeEmission'); av=T.nodes.new('ShaderNodeAttribute'); av.attribute_name='iro'; T.links.new(av.outputs[0],em.inputs[0]); T.links.new(em.outputs[0],ou.inputs[0])
me.materials.append(mL)
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=W; cam.clip_end=200; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
su=bpy.data.lights.new('s','SUN'); su.energy=math.pi; su.angle=.03; so=bpy.data.objects.new('s',su); sc.collection.objects.link(so); wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; bg=wd.node_tree.nodes['Background']
r=sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'; r.threads_mode='FIXED'; r.threads=1; r.resolution_x=r.resolution_y=PX; r.film_transparent=True; r.use_persistent_data=True; sc.cycles.use_denoising=False; sc.cycles.max_bounces=5; sc.cycles.diffuse_bounces=3; sc.view_settings.view_transform='Raw'; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; r.image_settings.color_depth='16'
from mathutils import Vector, Matrix
def shot(n,spp): sc.cycles.samples=int(os.environ.get('SPP',spp)); r.filepath=OUT+n; bpy.ops.render.render(write_still=True)
for e,el in enumerate(EL):
    if str(e) not in os.environ.get('E','0123'): continue
    a=math.radians(el); d=Vector((0,-math.cos(a),math.sin(a))); co.location=Vector((0,0,CZ))+d*60; q=(-d).to_track_quat('-Z','Y'); M=(-d).to_track_quat('-Z','Y').to_matrix(); co.rotation_euler=M.to_euler(); X=M@Vector((1,0,0)); Y=M@Vector((0,1,0)); Z=M@Vector((0,0,1))
    me.materials[0]=mC; su.energy=0; bg.inputs[1].default_value=0; shot(f'{V}_{e}_c',48); me.materials[0]=mL
    su.energy=math.pi; UP=Vector((0,0,1))
    # 光は六つ：絵の右・左・上・手前・奥（日は低いので、水平に近い向き）と、空ぜんたい
    H_=Vector((0,-1,0)); 
    for n,L in (('r',X),('l',-X),('u',UP),('f',(H_+UP*.12).normalized()),('b',(-H_+UP*.12).normalized())): so.rotation_euler=L.to_track_quat('Z','Y').to_euler(); shot(f'{V}_{e}_{n}',40)
    su.energy=0; bg.inputs[0].default_value=(1,1,1,1); bg.inputs[1].default_value=1; shot(f'{V}_{e}_a',40); bg.inputs[1].default_value=0
print(V,'済')
