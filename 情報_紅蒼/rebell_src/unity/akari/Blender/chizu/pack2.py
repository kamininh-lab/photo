import numpy as np, zlib, struct, pickle, json, math, os
from scipy import ndimage as nd
from PIL import Image
def z(b,n): k=zlib.compressobj(9,zlib.DEFLATED,-15); o=k.compress(b)+k.flush(); open('pack/'+n,'wb').write(o); print(n,len(o)>>10,'KB')
def pred(x):
    q=x.astype(np.int32); p=np.zeros_like(q); p[1:,1:]=q[:-1,1:]+q[1:,:-1]-q[:-1,:-1]; p[0,1:]=q[0,:-1]; p[1:,0]=q[:-1,0]; e=q-p; return (e<<1)^(e>>31)
H=np.load('maps/blz.npy')[:4096,:4096]; a=np.load('maps/a.npz'); sdf,rv=a['sdf'][::-1],a['river'][::-1]>127     # どちらも南が先
# 点の場所（16 m ごと）での海岸線
sv=(sdf+np.roll(sdf,1,0)+np.roll(sdf,1,1)+np.roll(np.roll(sdf,1,0),1,1))/4
land=np.where(sv>-4,np.maximum(H,0),0); q=np.round(land*2).astype(np.int32); e=pred(q); z((e&255).astype(np.uint8).tobytes()+(e>>8).astype(np.uint8).tobytes(),'taka.bin')
rs=nd.distance_transform_edt(rv)*16; sd=np.where(rv&(sdf>0),np.minimum(sdf,-np.maximum(rs,6)),sdf); s8=np.clip(np.round(128+sd/4),0,255).astype(np.uint8); q=s8.astype(np.int32); p=np.zeros_like(q); p[1:,1:]=q[:-1,1:]+q[1:,:-1]-q[:-1,:-1]; p[0,1:]=q[0,:-1]; p[1:,0]=q[:-1,0]; e=(q-p+128&255)-128; z(((e<<1)^(e>>31)).astype(np.uint8).tobytes(),'kishi.bin')   # 画素のまん中
def ht(x,y): r=nd.map_coordinates(H,(np.atleast_1d(y)/16,np.atleast_1d(x)/16),order=1); return r if np.ndim(x) else r[0]
# ---- 家 ----
D=np.load('maps/mono.npz'); h,vid=D['H'],D['vid']; rng=np.random.default_rng(3); t=math.radians(25.6); rx=(h[:,0]-60275.5)*math.cos(t)-(h[:,1]-50614.5)*math.sin(t); ry=(h[:,0]-60275.5)*math.sin(t)+(h[:,1]-50614.5)*math.cos(t); ok=~((rx>-470)&(rx<160)&(np.abs(ry)<300)|(np.abs(rx)<220)&(np.abs(ry)<1150)); h,vid=h[ok],vid[ok]
o=np.lexsort(((h[:,0]//2048),(h[:,1]//2048))); h,vid=h[o],vid[o]; n=len(h); y0=ht(h[:,0],h[:,1]); C=lambda v,m:np.clip(np.round(v),0,m)
cnt=np.bincount(vid); big=np.argsort(-cnt); big=[v for v in big if v>0 and cnt[v]>=12]; mp=np.full(len(cnt),255); 
for i,v in enumerate(big[:250]): mp[v]=i
col=np.stack([C(h[:,0],65535).astype('<u2')&255,C(h[:,0],65535).astype('<u2')>>8,C(h[:,1],65535).astype('<u2')&255,C(h[:,1],65535).astype('<u2')>>8,C(h[:,2]*2,255) if False else C(h[:,2],255),C(h[:,3]*2,255),C(h[:,4]/math.pi*255,255),C(h[:,5]*6,255),h[:,6],mp[vid]],0).astype(np.uint8); z(struct.pack('<I',n)+col.tobytes(),'ie.bin')
V=[]; 
for i,v in enumerate(big[:250]): q=h[vid==v]; c=q[:,:2].mean(0); V.append((c[0],c[1],float(ht(*c)),np.sqrt(((q[:,:2]-c)**2).sum(1)).mean()*1.6+80,len(q)))
print('集落',len(V),V[:3]); 
# ---- 道と街灯 ----
from shapely.geometry import LineString
SEG=pickle.load(open('maps/seg.pkl','rb')); R=[];L=[]
for p,w,k in SEG:
    if k=='track' or k=='service' and len(p)<4: continue
    q=np.array(LineString(p).simplify(2.5).coords)
    if q.min()<0 or q.max()>65530: continue
    R.append((w,q)); g=LineString(p); st={'trunk':60,'primary':60,'secondary':70,'tertiary':80}.get(k,55)
    for s in np.arange(st*.4,g.length,st):
        x,y=g.interpolate(s).coords[0]
        if np.hypot(h[:,0]-x,h[:,1]-y).min()<(90 if k not in('trunk','primary') else 260): L.append((x+rng.uniform(-3,3),y+rng.uniform(-3,3)))
b=struct.pack('<I',len(R)); cs=[]; 
for w,q in R: b+=struct.pack('<BH',int(w*10),len(q)); cs.append(np.round(q).astype(np.int32))
d=b''.join(np.diff(c,axis=0,prepend=0).astype('<i4').tobytes() for c in cs); z(b+d,'michi.bin'); L=np.array(L); print('道',len(R),sum(map(len,cs)),'街灯',len(L)); z(struct.pack('<I',len(L))+np.round(L[:,0]).astype('<u2').tobytes()+np.round(L[:,1]).astype('<u2').tobytes(),'tomo.bin')
# ---- 家の明かりが地面ににじむ所（32 m） ----
G=np.zeros((2048,2048),np.float32); np.add.at(G,((h[:,1]/32).astype(int),(h[:,0]/32).astype(int)),np.clip(h[:,2]*h[:,3]/90,.6,4)); np.add.at(G,((L[:,1]/32).astype(int),(L[:,0]/32).astype(int)),.9); G=nd.gaussian_filter(G,1.0)*1.0+nd.gaussian_filter(G,3.2)*1.3; Image.fromarray((np.clip(G/3.2,0,1)**.5*255).astype(np.uint8)[::-1]).save('pack/niji.jpg',quality=88)
P=json.load(open('maps/oku.json')); P=[[n,round(x,1),round(float(ht(x,y)) if zz is None else zz,1),round(y,1),-r,s] for n,x,y,zz,r,s in P]
json.dump(dict(oku=P,mura=[[round(float(q),1) for q in v] for v in V]),open('pack/basho.json','w'),separators=(',',':'))
