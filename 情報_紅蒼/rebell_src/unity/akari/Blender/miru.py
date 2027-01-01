import sys; sys.path.insert(0,'/home/user/amami/bl'); import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
import mono, math
c=bpy.data.collections.new('もの'); bpy.context.scene.collection.children.link(c); O=mono.make(c,'/home/user/amami/pack/mono.bin')
pos=dict(ki0=(0,0),ki1=(12,0),ki2=(24,0),yashi=(36,0),toudai=(52,0),takakura=(66,0),iwa0=(10,90),iwa1=(70,90),fune=(80,-4),ferry=(40,170),puro=(20,-26),eki=(-120,120),kikyu=(100,10),tetto=(118,0),tourou=(0,-30),kuko=(900,0),honoka=(44,-58))
for n,p in pos.items(): O[n].location=(*p,0)
s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=12; s.cycles.device='CPU'; w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.45,.6,.9,1); L=bpy.data.lights.new('s','SUN'); L.energy=3.5; lo=bpy.data.objects.new('s',L); lo.rotation_euler=(.9,.2,-.6); s.collection.objects.link(lo)
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); s.collection.objects.link(co); s.camera=co; cam.lens=32; cam.clip_end=5000; co.location=(45,-62,26); co.rotation_euler=(math.radians(76),0,0); s.render.resolution_x=1400; s.render.resolution_y=760; s.render.filepath='/home/user/amami/maps/mono.png'; bpy.ops.render.render(write_still=True)
