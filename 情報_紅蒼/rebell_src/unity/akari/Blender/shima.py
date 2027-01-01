# 本物の標高から、Blender で奄美大島を組む → shima.blend（主君に渡す物）と pack/taka.bin（ゲームの高さ。Blender が形にした面から読みもどす）
import sys,zlib,math,os; sys.path.insert(0,'/home/user/amami/bl'); import bpy,numpy as np
from scipy import ndimage as nd
bpy.ops.wm.read_factory_settings(use_empty=True); import mono
R='/home/user/amami/'; a=np.load(R+'maps/a.npz'); h,sdf=a['h'],a['sdf']; col=np.load(R+'maps/col.npz'); land=sdf>0
# 海の底：浅瀬（さんご礁）は 1〜3 m、外で急に深くなる
sh=nd.gaussian_filter(col['sh']/255.*(~land),1.0); dep=-(1.0+(1-np.clip(sh*1.6,0,1))*np.clip(-sdf/12,0,1)*(6+np.clip(-sdf,0,1500)*.05)); base=np.where(land,np.maximum(h,.4+np.clip(sdf/30,0,1)*.8),dep).astype(np.float32); base=np.where(np.abs(sdf)<24,nd.gaussian_filter(base,.6),base)
# 滑走路のまわりは平らに（4 m）
yy,xx=np.mgrid[0:4096,0:4096]; X,Y=xx*16.+8-60275.5,(4095-yy)*16.+8-50614.5; t=math.radians(25.6); rx,ry=X*math.cos(t)-Y*math.sin(t),X*math.sin(t)+Y*math.cos(t); d=np.maximum(np.maximum(-rx-200,rx-130),np.abs(ry)-1110); d2=np.maximum(np.maximum(-rx-460,rx-130),np.abs(ry+60)-230); d=np.minimum(d,d2); w=np.clip(1-d/60,0,1); base=np.where(d<60,base*(1-w)+4*w,base); base=np.where(d<=8,4,base).astype(np.float32); np.save(R+'maps/taira.npy',d<=24)
sc=bpy.context.scene; sc.name='奄美大島'; sc.unit_settings.system='METRIC'
def img(n,arr,f=False,cs='Non-Color'):
    H,W=arr.shape[:2]; im=bpy.data.images.new(n,W,H,alpha=False,float_buffer=f); im.colorspace_settings.name=cs; q=np.ones((H,W,4),np.float32); q[...,:3]=arr if arr.ndim==3 else arr[...,None]; im.pixels.foreach_set(q[::-1].ravel()); im.update(); im.pack(); return im
# Displace に渡す絵：高さ（m）/800 + 0.25。画素のまん中が点の場所に合うよう、点は 16 m ごとに置く
HI=img('標高（国土地理院）',base/800+.25,True)
tx=bpy.data.textures.new('標高','IMAGE'); tx.image=HI; tx.use_interpolation=True; tx.extension='EXTEND'; tx.use_clamp=False
Cl=bpy.data.collections.new('地形'); sc.collection.children.link(Cl); Cm=bpy.data.collections.new('建物と目じるし'); sc.collection.children.link(Cm)
def tile(i,j,n,name):
    L=16384.; xs=np.linspace(0,L,n+1); X,Y=np.meshgrid(xs,xs); P=np.zeros(((n+1)**2,3),np.float32); P[:,0]=X.ravel();P[:,1]=Y.ravel(); k=np.arange(n*(n+1)).reshape(n,n+1)[:,:n].ravel(); F=np.stack([k,k+1,k+n+2,k+n+1],1).astype(np.int32)
    me=bpy.data.meshes.new(name); me.vertices.add(len(P)); me.vertices.foreach_set('co',P.ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index',F.ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',np.arange(0,F.size,4,dtype=np.int32)); uv=me.uv_layers.new(name='UV'); U=(P[F.ravel()][:,:2]+[i*L,j*L])/65536; uv.data.foreach_set('uv',U.astype(np.float32).ravel()); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth',[True]*len(F))
    o=bpy.data.objects.new(name,me); o.location=(i*L,j*L,0); Cl.objects.link(o); return o
def hyou(o):
    d=o.modifiers.new('本物の標高','DISPLACE'); d.texture=tx; d.texture_coords='UV'; d.uv_layer='UV'; d.strength=800; d.mid_level=.25; d.direction='Z'
# 1) ゲーム用：16 m ごとの細かい面を 1 枚ずつ組んで、形を読みもどす
out=np.zeros((4097,4097),np.float32)
for j in range(4):
    for i in range(4):
        o=tile(i,j,1024,'_t'); hyou(o); e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); v=np.empty(1025*1025*3,np.float32); e.data.vertices.foreach_get('co',v); z=v.reshape(1025,1025,3)[...,2]; out[j*1024:j*1024+1025,i*1024:i*1024+1025]=z; me=o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(me)
np.save(R+'maps/blz.npy',out); print('Blender の面',out.min(),out.max()); c=(out[:-1,:-1]+out[1:,1:]+out[1:,:-1]+out[:-1,1:])[::-1]/4; print('もととの差 m',np.abs(c-base)[land].mean(),np.percentile(np.abs(c-base)[land],99))
# 2) 渡す .blend：32 m の面 + 材質 + 海 + 家
m=bpy.data.materials.new('島の地面'); m.use_nodes=True; N=m.node_tree; b=N.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.95; b.inputs['Specular IOR Level'].default_value=.1
ci=bpy.data.images.load(R+'pack/riku.jpg'); ci.name='地の色（Sentinel-2）'; ci.pack(); si=bpy.data.images.load(R+'pack/soko.jpg'); si.name='海の底の色'; si.pack(); t1=N.nodes.new('ShaderNodeTexImage'); t1.image=ci; t2=N.nodes.new('ShaderNodeTexImage'); t2.image=si; g=N.nodes.new('ShaderNodeNewGeometry'); s=N.nodes.new('ShaderNodeSeparateXYZ'); q=N.nodes.new('ShaderNodeMath'); q.operation='GREATER_THAN'; q.inputs[1].default_value=.1; mx=N.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; K=N.links.new; K(g.outputs['Position'],s.inputs[0]); K(s.outputs['Z'],q.inputs[0]); K(q.outputs[0],mx.inputs[0]); K(t2.outputs[0],mx.inputs[6]); K(t1.outputs[0],mx.inputs[7]); K(mx.outputs[2],b.inputs['Base Color'])
for j in range(4):
    for i in range(4): o=tile(i,j,256,f'島_{i}_{j}'); x=o.modifiers.new('細かく割る','SUBSURF'); x.subdivision_type='SIMPLE'; x.levels=1; x.render_levels=2; hyou(o); o.data.materials.append(m)
w=bpy.data.materials.new('海'); w.use_nodes=True; b=w.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(.01,.07,.14,1); b.inputs['Roughness'].default_value=.12; b.inputs['Alpha'].default_value=.55
me=bpy.data.meshes.new('海'); me.from_pydata([(-40000,-40000,0),(105536,-40000,0),(105536,105536,0),(-40000,105536,0)],[],[(0,1,2,3)]); me.materials.append(w); o=bpy.data.objects.new('海',me); sc.collection.objects.link(o)
# 家：場所と大きさは Overture/OpenStreetMap
D=np.load(R+'maps/mono.npz'); H=D['H']; x,y=H[:,0],H[:,1]; z=out[(y/16).astype(int),(x/16).astype(int)]; c,s=np.cos(H[:,4]),np.sin(H[:,4]); P=[]; 
for sx,sy,sz in((-1,-1,0),(1,-1,0),(1,1,0),(-1,1,0),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)): u,v=sx*H[:,2]/2,sy*H[:,3]/2; P.append(np.stack([x+u*c-v*s,y+u*s+v*c,z-2+sz*(H[:,5]+2)],1))
P=np.stack(P,1).reshape(-1,3); F=(np.arange(len(H))[:,None,None]*8+np.array([(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])).reshape(-1,4); me=bpy.data.meshes.new('家'); me.from_pydata(P.tolist(),[],F.tolist()); mm=bpy.data.materials.new('家'); mm.use_nodes=True; mm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.72,.66,.60,1); me.materials.append(mm); o=bpy.data.objects.new(f'家 {len(H)} 軒',me); Cm.objects.link(o)
O=mono.make(Cm,R+'pack/mono.bin'); import json; PL=json.load(open(R+'maps/oku.json')) if os.path.exists(R+'maps/oku.json') else []
for n,X,Y,Z,rot,scl in PL:
    Z=float(out[int(round(Y/16)),int(round(X/16))]) if Z is None else Z
    o=O[n] if O[n].location.length<1 else O[n].copy(); 
    if o is not O[n]: Cm.objects.link(o)
    o.location=(X,Y,Z); o.rotation_euler=(0,0,math.radians(rot)); o.scale=(scl,)*3
L=bpy.data.lights.new('夕日','SUN'); L.energy=4; L.color=(1,.72,.45); L.angle=.02; o=bpy.data.objects.new('夕日',L); o.rotation_euler=(math.radians(78),0,math.radians(70)); sc.collection.objects.link(o)
W=bpy.data.worlds.new('空'); sc.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[0].default_value=(.30,.42,.66,1); W.node_tree.nodes['Background'].inputs[1].default_value=.9
cam=bpy.data.cameras.new('空から'); cam.lens=26; cam.clip_start=10; cam.clip_end=200000; co=bpy.data.objects.new('空から',cam); sc.collection.objects.link(co); sc.camera=co; co.location=(14000,-3000,9000); from mathutils import Vector; co.rotation_euler=(Vector((36000,34000,0))-co.location).to_track_quat('-Z','Y').to_euler()
sc.render.engine='CYCLES'; sc.cycles.samples=24; sc.render.resolution_x=1600; sc.render.resolution_y=900; sc.render.filepath=R+'maps/shima.png'
bpy.ops.wm.save_as_mainfile(filepath=R+'shima.blend',compress=True); print('blend',os.path.getsize(R+'shima.blend')>>20,'MB')
if 'e' in sys.argv: bpy.ops.render.render(write_still=True)
