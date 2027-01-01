# 空港の草（刈った芝、穂の出た草、葉の広い草）を、葉の一枚ずつから Blender で組んで描く。 kusa.py → /tmp/kusa/*.png → pack/kusa.avif（横 4 × 縦 2。赤 = 明るさ、緑 = 空の光の入り方、青 = 形）
import bpy, numpy as np, math, sys, io
PX,PY,W,H=320,160,.60,.30; OUT='/tmp/kusa/'
def unit(v): return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def kusa(V):
    g=np.random.default_rng(40+V); P=[];F=[];C=[];nv=0
    def ha(o,d,L,w,dr,tone,tw,seg=6):      # 細い葉：根もとから、たわんで立つ帯
        nonlocal nv
        n=len(o); k=np.linspace(0,1,seg+1); up=np.array([0,0,1.]); d=unit(d); pos=o[:,None]+d[:,None]*(L[:,None]*(dr[:,None]*k**1.7))[...,None]+up*(L[:,None]*(k-(dr[:,None]**1.6)*.62*k**2.3))[...,None]
        s=unit(np.cross(d,up)+d*tw[:,None]); ww=(w[:,None]*np.clip(1.08-k**2.2,.04,1)*np.minimum(1,.55+k*2))[...,None]; a=pos-s[:,None]*ww*.5; b=pos+s[:,None]*ww*.5; v=np.stack([a,b],2).reshape(n,-1,3); q=np.arange(seg)*2; f=np.concatenate([np.stack([q,q+1,q+3],1),np.stack([q,q+3,q+2],1)]); P.append(v.reshape(-1,3)); F.append((f[None]+np.arange(n)[:,None,None]*(seg+1)*2+nv).reshape(-1,3)); t=np.clip(tone[:,None]+(k-.5)*.22,0,1); t=np.repeat(t,2,1); C.append(np.stack([t.ravel()]*3,1)); nv+=n*(seg+1)*2
    def maku(n,x=.25,y=.09): return np.stack([np.clip(g.normal(0,x*.52,n),-x,x),g.uniform(-y,y,n),np.full(n,-.012)],1)
    def muki(n): a=g.uniform(0,2*np.pi,n); return np.stack([np.cos(a),np.sin(a),np.zeros(n)],1)
    kare=lambda n,r:np.where(g.random(n)<r,g.uniform(.72,1.0,n),np.clip(g.normal(.40,.11,n),.12,.66))      # 枯れた葉は、明るい
    if V<5: n=[520,470,560,430,500][V]; L=g.uniform(.05,[.13,.17,.11,.20,.15][V],n)*(1-.35*np.abs(maku(n)[:,0]/.25)); ha(maku(n),muki(n),L,g.uniform(.0030,.0052,n),g.uniform(.10,.85,n),kare(n,[.10,.22,.05,.16,.30][V]),g.uniform(-.5,.5,n))
    elif V==5 or V==6:      # 穂の出た草
        n=240; ha(maku(n,.20),muki(n),g.uniform(.07,.19,n),g.uniform(.0035,.006,n),g.uniform(.2,.8,n),kare(n,.25),g.uniform(-.5,.5,n)); m=16 if V==5 else 10; o=maku(m,.15); d=muki(m); L=g.uniform(.17,.27,m); dr=g.uniform(.08,.42,m); ha(o,d,L,np.full(m,.0026),dr,np.full(m,.62),np.zeros(m),8)
        for i in range(m):
            for j in range(34): u=.68+.32*j/34; c=o[i]+d[i]*L[i]*dr[i]*u**1.7+np.array([0,0,L[i]*(u-dr[i]**1.6*.62*u**2.3)]); e=muki(1)[0]; ha(c[None],e[None],np.array([.011]),np.array([.0036]),np.array([.55]),np.array([g.uniform(.75,1)]),np.array([0.]),2)
    else:      # 葉の広い草（つめくさ、おおばこ）
        n=300; ha(maku(n,.24),muki(n),g.uniform(.05,.12,n),g.uniform(.003,.005,n),g.uniform(.2,.9,n),kare(n,.12),g.uniform(-.5,.5,n)); n=150; ha(maku(n,.24),muki(n),g.uniform(.035,.085,n),g.uniform(.012,.022,n),g.uniform(.6,1.0,n),np.clip(g.normal(.42,.10,n),.2,.7),g.uniform(-.3,.3,n))
    return np.concatenate(P),np.concatenate(F),np.concatenate(C)
def kaku(V):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; P,F,C=kusa(V); me=bpy.data.meshes.new('kusa'); me.vertices.add(len(P)); me.vertices.foreach_set('co',P.astype(np.float32).ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index',F.astype(np.int32).ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',np.arange(0,F.size,3,dtype=np.int32)); at=me.attributes.new('iro','FLOAT_COLOR','POINT'); at.data.foreach_set('color',np.concatenate([C,np.ones((len(C),1))],1).astype(np.float32).ravel()); me.update(calc_edges=True); o=bpy.data.objects.new('kusa',me); sc.collection.objects.link(o)
    def mat(n): m=bpy.data.materials.new(n); m.use_nodes=True; m.node_tree.nodes.clear(); return m,m.node_tree
    mL,T=mat('hikari'); ou=T.nodes.new('ShaderNodeOutputMaterial'); df=T.nodes.new('ShaderNodeBsdfDiffuse'); tl=T.nodes.new('ShaderNodeBsdfTranslucent'); mx=T.nodes.new('ShaderNodeMixShader'); df.inputs[0].default_value=tl.inputs[0].default_value=(.35,.35,.35,1); mx.inputs[0].default_value=.35; T.links.new(df.outputs[0],mx.inputs[1]); T.links.new(tl.outputs[0],mx.inputs[2]); T.links.new(mx.outputs[0],ou.inputs[0])
    mC,T=mat('iro'); ou=T.nodes.new('ShaderNodeOutputMaterial'); em=T.nodes.new('ShaderNodeEmission'); av=T.nodes.new('ShaderNodeAttribute'); av.attribute_name='iro'; T.links.new(av.outputs[0],em.inputs[0]); T.links.new(em.outputs[0],ou.inputs[0]); me.materials.append(mC)
    cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=W; cam.clip_end=20; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; a=math.radians(12); co.location=(0,-5*math.cos(a),H*.5-.012+5*math.sin(a)); co.rotation_euler=(math.pi/2-a,0,0); wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; bg=wd.node_tree.nodes['Background']
    r=sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'; r.threads_mode='FIXED'; r.threads=4; r.resolution_x=PX; r.resolution_y=PY; r.film_transparent=True; sc.cycles.use_denoising=False; sc.cycles.max_bounces=5; sc.view_settings.view_transform='Raw'; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; r.image_settings.color_depth='16'
    def shot(n,spp): sc.cycles.samples=spp; r.filepath=OUT+n; bpy.ops.render.render(write_still=True); im=bpy.data.images.load(OUT+n+'.png'); im.colorspace_settings.name='Non-Color'; im.alpha_mode='STRAIGHT'; b=np.empty(PX*PY*4,np.float32); im.pixels.foreach_get(b); bpy.data.images.remove(im); return b.reshape(PY,PX,4)[::-1]
    bg.inputs[1].default_value=0; c=shot(f'{V}c',64); me.materials[0]=mL; me.update(); bg.inputs[0].default_value=(1,1,1,1); bg.inputs[1].default_value=1; l=shot(f'{V}a',64); return c,l
if __name__=='__main__':
    from PIL import Image; from scipy.ndimage import gaussian_filter as gf
    A=np.zeros((PY*2,PX*4,3),np.float32)
    for V in range(8):
        c,l=kaku(V); a=c[...,3].copy(); a[:2]=0; a[:,:3]=a[:,-3:]=0

        def umeru(x):
            r=x*a; w=a.copy()
            for s in (1,2,4,8,16,32): g=gf(x*a,s); q=gf(a,s); m=w<.05; r=np.where(m,g,r); w=np.where(m,q,w)
            return r/np.maximum(w,1e-6)
        y=slice((1-V//4)*PY,(2-V//4)*PY); x=slice(V%4*PX,(V%4+1)*PX); A[y,x,0]=umeru(c[...,0]); A[y,x,1]=umeru(l[...,:3].mean(-1)/.35); A[y,x,2]=a; print(V,'広さ %.2f 明るさ %.2f 空の光 %.2f'%((a>.5).mean(),(A[y,x,0]*a).sum()/a.sum(),(A[y,x,1]*a).sum()/a.sum()))
    o=(np.clip(A,0,1)*255+.5).astype(np.uint8); Image.fromarray(o).save('/tmp/kusa/matome.png'); b=io.BytesIO(); Image.fromarray(o[::-1]).save(b,'AVIF',quality=64,speed=4,subsampling='4:4:4'); open('/home/user/amami/pack/kusa.avif','wb').write(b.getvalue()); print('kusa.avif',len(b.getvalue())>>10,'KB')
    k=A[...,0:1]; x=(np.array([.05,.085,.022])*(1-k)+np.array([.26,.23,.11])*k)*(.35+.9*A[...,1:2])*3.2; s=np.array([.10,.09,.05]); x=np.where(A[...,2:]>.45,x,s); Image.fromarray((np.clip(x,0,1)**(1/2.2)*255).astype(np.uint8)).save('/tmp/kusa/miru.jpg',quality=92)
