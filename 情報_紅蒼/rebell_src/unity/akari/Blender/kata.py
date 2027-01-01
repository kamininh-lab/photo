# Blender の中で形を組む道具。面ごとに色を持ち、平らな陰（セル）向けに点を分ける
import bpy, numpy as np, math
V=np.array
class K:
    def __init__(s): s.p=[];s.f=[];s.c=[];s.a=[]
    def add(s,P,F,c,a=0.0):
        o=len(s.p); s.p+= [tuple(map(float,q)) for q in P]
        for i,f in enumerate(F): s.f.append([o+j for j in f]); s.c.append(tuple(c[i]) if isinstance(c[0],(list,tuple,np.ndarray)) else tuple(c)); s.a.append(a)
    def box(s,c,d,col,a=0,rot=0,top=None,skip=()):
        x,y,z=V(d)/2.; P=V([(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)]); r=math.radians(rot); R=V([[math.cos(r),-math.sin(r),0],[math.sin(r),math.cos(r),0],[0,0,1]]); P=P@R.T+V(c)
        F=[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]; C=[col]*6
        if top is not None: C[1]=top
        k=[i for i in range(6) if i not in skip]; s.add(P,[F[i] for i in k],[C[i] for i in k],a)
    def rev(s,prof,n,col,a=0,c=(0,0,0),sx=1,sy=1,cap=True,wob=None,colf=None):
        P=[];m=len(prof)
        for i,(r,z) in enumerate(prof):
            for j in range(n):
                t=2*math.pi*(j+.5*(i%2)*0)/n; w=wob(i,j) if wob else 1; P.append((c[0]+math.cos(t)*r*sx*w,c[1]+math.sin(t)*r*sy*w,c[2]+z))
        F=[];C=[]
        for i in range(m-1):
            for j in range(n): k=(j+1)%n; F.append((i*n+j,i*n+k,(i+1)*n+k,(i+1)*n+j)); C.append(colf(i,j) if colf else col)
        if cap: F+= [tuple(range(n))[::-1],tuple((m-1)*n+j for j in range(n))]; C+=[C[0],C[-1]]
        s.add(P,F,C,a)
    def tube(s,A,B,r,col,n=5,a=0,r2=None):
        A,B=V(A,float),V(B,float); d=B-A; l=np.linalg.norm(d)+1e-9; d=d/l; u=np.cross(d,(0,0,1) if abs(d[2])<.9 else (1,0,0)); u/=np.linalg.norm(u); v=np.cross(d,u); r2=r if r2 is None else r2
        P=[A+(u*math.cos(2*math.pi*j/n)+v*math.sin(2*math.pi*j/n))*r for j in range(n)]+[B+(u*math.cos(2*math.pi*j/n)+v*math.sin(2*math.pi*j/n))*r2 for j in range(n)]
        s.add(P,[(j,(j+1)%n,(j+1)%n+n,j+n) for j in range(n)]+[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))],col,a)
    def prism(s,poly,z0,z1,col,a=0,top=None):
        n=len(poly); P=[(x,y,z0) for x,y in poly]+[(x,y,z1) for x,y in poly]; s.add(P,[(j,(j+1)%n,(j+1)%n+n,j+n) for j in range(n)]+[tuple(range(n,2*n))],[col]*n+[top or col],a)
    def quad(s,P,col,a=0): s.add(P,[(0,1,2,3)],col,a)
    def join(s,o,at=(0,0,0),rot=0,sc=1):
        r=math.radians(rot); R=V([[math.cos(r),-math.sin(r),0],[math.sin(r),math.cos(r),0],[0,0,1]])*sc; P=V(o.p)@R.T+V(at); b=len(s.p); s.p+=[tuple(q) for q in P]; s.f+=[[b+i for i in f] for f in o.f]; s.c+=o.c; s.a+=o.a
def mat(name,rough=.8,emit=0):
    m=bpy.data.materials.get(name)
    if m: return m
    m=bpy.data.materials.new(name); m.use_nodes=True; N=m.node_tree; b=N.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=rough; v=N.nodes.new('ShaderNodeVertexColor'); v.layer_name='Col'; N.links.new(v.outputs['Color'],b.inputs['Base Color'])
    return m
def obj(k,name,col,smooth=0):
    me=bpy.data.meshes.new(name); me.from_pydata(k.p,[],k.f); me.update(); at=me.color_attributes.new('Col','BYTE_COLOR','CORNER'); q=[]
    for f,c,a in zip(k.f,k.c,k.a): q+= [x for _ in f for x in (*[min(1,max(0,t))**2.2 for t in c[:3]],a)]
    at.data.foreach_set('color',q); me.materials.append(mat('いろ'))
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); 
    o=bpy.data.objects.new(name,me); col.objects.link(o)
    if smooth:
        try: me.set_sharp_from_angle(angle=math.radians(smooth))
        except Exception as e: print('sharp',e)
    return o
def dasu(o,mirror=True):
    """Blender の物 → ゲームの点の並び。(x,y,z) 右手 z 上 → (x,z,y) 左手 y 上。軸を入れかえると面が裏返るので、点の順を逆にして、外向きを Unity の表にする"""
    dg=bpy.context.evaluated_depsgraph_get(); e=o.evaluated_get(dg); me=e.to_mesh(); me.calc_loop_triangles(); n=len(me.loops); vi=np.empty(n,np.int32); me.loops.foreach_get('vertex_index',vi); co=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',co); co=co.reshape(-1,3)[vi]; no=np.empty(n*3,np.float32); me.corner_normals.foreach_get('vector',no); no=no.reshape(-1,3); cl=np.empty(n*4,np.float32); me.color_attributes['Col'].data.foreach_get('color',cl); cl=cl.reshape(-1,4); cl[:,:3]=np.clip(cl[:,:3],0,1)**(1/2.2)
    t=np.empty(len(me.loop_triangles)*3,np.int32); me.loop_triangles.foreach_get('loops',t); M=np.array(o.matrix_world); co=co@M[:3,:3].T+M[:3,3]; no=no@M[:3,:3].T; no/=np.linalg.norm(no,axis=1,keepdims=True)+1e-9
    q=np.c_[np.round(co*1000),np.round(no*127),np.round(cl*255)].astype(np.int64); u,ix,inv=np.unique(q,axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); e.to_mesh_clear()
    return co[ix][:,[0,2,1]].astype(np.float32),no[ix][:,[0,2,1]],cl[ix],inv[t].reshape(-1,3)[:,::-1]
