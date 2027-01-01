# 家・道・明かり・集落 → maps/mono.npz（x 東 y 北 m、左下が原点）
import numpy as np, pyarrow.parquet as pq, shapely, pyproj, collections
from shapely import STRtree
from scipy import ndimage as nd
from PIL import Image
rng=np.random.default_rng(44); tr=pyproj.Transformer.from_crs(4326,32652,always_xy=True)
def load(n):
    t=pq.read_table(f'ov/w_{n}.parquet'); g=shapely.from_wkb(t['geometry'].to_numpy(zero_copy_only=False)); return t,shapely.transform(g,lambda c:np.stack(tr.transform(c[:,0],c[:,1]),1)-[509500,3160036-65536])
a=np.load('maps/a.npz'); h,sdf=a['h'],a['sdf']; S=np.load('maps/s2.npy')/10000.; b,gr,r,n=S; nv=(n-r)/(n+r+1e-4); riv=a['river']>127
ur=(nv<.42)&(sdf>30)&(h<150)&(r>.05)&~riv
def px(x,y): return (4095-(np.asarray(y)/16).astype(int)).clip(0,4095),(np.asarray(x)/16).astype(int).clip(0,4095)
def box(g):
    R=np.array([shapely.get_coordinates(shapely.minimum_rotated_rectangle(q))[:4] if shapely.area(q)>1 else np.zeros((4,2)) for q in g]); c=R.mean(1); e1=R[:,1]-R[:,0]; e2=R[:,2]-R[:,1]; l1=np.hypot(*e1.T); l2=np.hypot(*e2.T); s=l1>=l2; e=np.where(s[:,None],e1,e2); return c,np.maximum(l1,l2),np.minimum(l1,l2),np.arctan2(e[:,1],e[:,0])%np.pi
t,g=load('building'); c,L,W,A=box(g); cl=np.array([str(x) for x in t['class'].to_pylist()]); fl=np.array([x or 0 for x in t['num_floors'].to_pylist()]); ar=shapely.area(g); ok=(ar>14)&(L<220)&(c.min(1)>0)&(c.max(1)<65530); print(collections.Counter(cl).most_common(14))
fill=np.clip(ar/(L*W+1e-3),.5,1)**.5; H=[np.c_[c,L*fill,W*fill,A,np.where(fl>0,fl*3.1,np.where(ar>900,8,np.where(ar>350,7,np.where(ar>170,6,np.where(ar<35,2.8,4.2)))))][ok]]; kind=[np.where(np.isin(cl,['greenhouse']),2,np.where(ar>260,1,0))[ok]]
# ---- 道 ----
ts,gs=load('segment'); sc=np.array([str(x) for x in ts['class'].to_pylist()]); st=np.array([str(x) for x in ts['subtype'].to_pylist()]); print(collections.Counter(sc).most_common(16)); road=st=='road'
WD={'trunk':9.5,'primary':9,'secondary':8,'tertiary':7,'residential':5,'unclassified':5,'service':4,'living_street':4.5,'track':3}
# ---- 家が載っていない町を、道ぞいにうめる ----
D=np.zeros((4096,4096),np.float32); i,j=px(c[ok][:,0],c[ok][:,1]); np.add.at(D,(i,j),1); near=nd.uniform_filter(D,5)*25; want=ur&(near<2.5)&(nd.uniform_filter(ur.astype(np.float32),5)>.45)
occ=np.zeros((16384,16384),bool); oi,oj=(16383-(c[ok][:,1]/4).astype(int)).clip(0,16383),(c[ok][:,0]/4).astype(int).clip(0,16383)
for d1 in range(-2,3):
    for d2 in range(-2,3): occ[(oi+d1).clip(0,16383),(oj+d2).clip(0,16383)]=1
rp=np.zeros((16384,16384),bool)
SEG=[]
for q,k in zip(gs[road],sc[road]):
    if k not in WD or shapely.is_empty(q): continue
    for w in ([q] if q.geom_type=='LineString' else q.geoms):
        p=np.array(w.coords)[:,:2]; SEG.append((p,WD[k],k)); m=max(2,int(w.length/3)); s=shapely.get_coordinates(shapely.line_interpolate_point(w,np.linspace(0,w.length,m))); u,v=(16383-(s[:,1]/4).astype(int)).clip(0,16383),(s[:,0]/4).astype(int).clip(0,16383); rp[u,v]=1
rp=nd.binary_dilation(rp[...]) if False else rp
new=[]
for p,w,k in SEG:
    if k=='track': continue
    e=np.diff(p,axis=0); l=np.hypot(*e.T)
    for q0,d,ln in zip(p[:-1],e,l):
        if ln<4: continue
        d=d/ln; no=np.array([-d[1],d[0]]); s=rng.uniform(4,9)
        while s<ln:
            for sd in(-1,1):
                for row in(0,1):
                    big=rng.random()<(.16 if k in('primary','secondary','tertiary','trunk') else .05); L0=rng.uniform(14,24) if big else rng.uniform(8.5,13); W0=rng.uniform(9,14) if big else rng.uniform(6.5,9); z=q0+d*(s+rng.uniform(-1,1))+no*sd*(w/2+2+W0/2+row*(W0+5)+rng.uniform(0,1.5))
                    if not(0<z[0]<65500 and 0<z[1]<65500): continue
                    u,v=px(*z)
                    if not want[u,v]: continue
                    u,v=16383-int(z[1]/4),int(z[0]/4); K=slice(max(0,u-2),u+3),slice(max(0,v-2),v+3)
                    if occ[K].any() or rp[max(0,u-1):u+1,max(0,v-1):v+1].any(): continue
                    occ[K]=1; new.append([*z,L0,W0,np.arctan2(d[1],d[0])%np.pi,rng.choice([9.3,12.4,15.5,21],p=[.5,.3,.15,.05]) if big else rng.choice([4.2,6.3],p=[.55,.45]),1 if big else 0])
            s+=rng.uniform(11,15)
new=np.array(new); print('もとの家',ok.sum(),'うめた家',len(new)); H=np.r_[np.c_[H[0],kind[0]],new]
u,v=px(H[:,0],H[:,1]); H=H[sdf[u,v]>-10]
# ---- 集落（家のかたまり） ----
D=np.zeros((1024,1024),np.float32); i,j=(1023-(H[:,1]/64).astype(int)),(H[:,0]/64).astype(int); np.add.at(D,(i,j),1); lb,nl=nd.label(nd.gaussian_filter(D,1.6)>.22,np.ones((3,3))); vid=lb[i,j]; cnt=np.bincount(vid,minlength=nl+1); print('集落',(cnt[1:]>=25).sum(),sorted(cnt[1:])[::-1][:20])
np.savez('maps/mono.npz',H=H.astype(np.float32),vid=vid)
import pickle; pickle.dump(SEG,open('maps/seg.pkl','wb'))
ti,gi=load('infrastructure'); ci=np.array([str(x) for x in ti['class'].to_pylist()]); print(collections.Counter(ci).most_common(60))
for q,k in zip(gi,ci):
    if k in('runway','airport_gate','lighthouse','helipad'): print(k,[tuple(np.round(z).astype(int)) for z in shapely.get_coordinates(q)[:6]])
