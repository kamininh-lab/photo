# 道・街灯・灯りのにじみ・村の表（本物の道と家から）→ pack/michi.bin, tomo.bin, niji.jpg, basho.txt
import numpy as np, zlib, struct, pickle, math, os, re
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from PIL import Image
from shapely.geometry import LineString
def z(b,n): k=zlib.compressobj(9,zlib.DEFLATED,-15); o=k.compress(b)+k.flush(); open('pack/'+n,'wb').write(o); print(n,len(o)>>10,'KB')
H_=np.load('maps/blz.npy')[:4096,:4096]; ht=lambda a,b:nd.map_coordinates(H_,(np.atleast_1d(b)/16,np.atleast_1d(a)/16),order=1); rng=np.random.default_rng(3)
q=np.load('maps/tate.npz'); x,y,ok,V=q['x'],q['y'],q['ok'],q['V']; hx=np.stack([x[ok],y[ok]],1); T=cKDTree(hx)
# 道
S=pickle.load(open('maps/michi2.pkl','rb')); R=[]; L=[]; KT=lambda p:np.abs((p[:,0]-60275.5)*math.cos(math.radians(25.6))-(p[:,1]-50614.5)*math.sin(math.radians(25.6)))
for (vt,ctg,rnk,wd),p in S:
    if vt==2704: continue      # トンネル
    if len(p)<2 or p.min()<0 or p.max()>65530: continue
    w=np.clip((wd or 0)/100,0,30) or {'3m未満':2.6,'3m-5.5m未満':4.2,'5.5m-13m未満':7.5,'13m-19.5m未満':15,'19.5m以上':22}.get(rnk,4); w=min(w,24); hasi=vt==2703; g=LineString(p); s=g if hasi else g.simplify(.8); c=np.array(s.coords); ka={'国道':2,'都道府県道':1}.get(ctg,0); k0=0; d=np.r_[0,np.cumsum(np.hypot(*np.diff(c,axis=0).T))]
    while k0<len(c)-1:      # 長い線は、1 km ほどで分ける
        k1=len(c)-1 if hasi or d[-1]-d[k0]<1400 else max(k0+1,int(np.searchsorted(d,d[k0]+900))); R.append((w,hasi,c[k0:k1+1],ka)); k0=k1
    st={'国道':55,'都道府県道':60}.get(ctg,48)
    for d in np.arange(st*.4,g.length,st):
        u=np.array(g.interpolate(d).coords[0]); k=T.query(u)[0]
        if k<(170 if ctg!='市区町村道等' else 46): L.append(u+rng.uniform(-1,1,2)+0)
b=struct.pack('<I',len(R)); cs=[]
for w,h,c,ka in R: b+=struct.pack('<BH',int(round(w*10)),len(c)|(0x8000 if h else 0)|(ka<<13)); cs.append(np.round(c*4).astype(np.int32))      # 0.25 m ごと
dd=[np.diff(c,axis=0,prepend=0) for c in cs]; f=np.array([d[0] for d in dd]); r=np.concatenate([d[1:] for d in dd]) if dd else np.zeros((0,2)); zz=lambda v:((v<<1)^(v>>31)).astype(np.uint32)
a=zz(f); e=zz(r.astype(np.int32)); B=lambda v:np.stack([(v>>s)&255 for s in (0,8,16)],0).astype(np.uint8).tobytes(); z(b+B(a[:,0])+B(a[:,1])+B(e[:,0])+B(e[:,1]),'michi.bin'); L=np.array(L); print('道',len(R),'本',sum(map(len,cs)),'点',round(sum(LineString(c).length for _,_,c,_ in R)/1000),'km 橋',sum(h for _,h,_,_ in R),'街灯',len(L))
z(struct.pack('<I',len(L))+np.round(L[:,0]).astype('<u2').tobytes()+np.round(L[:,1]).astype('<u2').tobytes(),'tomo.bin')
# 灯りのにじみ（32 m）
G=np.zeros((2048,2048),np.float32); np.add.at(G,((y[ok]/32).astype(int),(x[ok]/32).astype(int)),np.clip(q['ar'][ok]/110,.5,4)); np.add.at(G,((L[:,1]/32).astype(int),(L[:,0]/32).astype(int)),.8); G=nd.gaussian_filter(G,1.0)*.8+nd.gaussian_filter(G,3.2)*1.1; print('にじみ',np.percentile(G[G>.05],[50,90,99])); Image.fromarray((np.clip(G/3.4,0,1)**.5*255).astype(np.uint8)[::-1]).save('pack/niji.jpg',quality=88)
# 村の名（前の表の名を、近い村へうつす。無い所は地名から）
old=[l.split() for l in open('pack/basho.txt').read().split('\n') if l]; om=[l for l in old if l[0]=='m']; O=[l for l in old if l[0] in 'ok']
import pyarrow.parquet as pq, shapely.wkb as Wk
from pyproj import Transformer
SOTO=('瀬戸内町','奄美市','龍郷町','大和村','宇検村')      # 町や村ぜんたいの名は、集落の名札にしない
Tr=Transformer.from_crs(4326,32652,always_xy=True); P=[]
for r in pq.read_table('ov/w_division.parquet').to_pylist():
    if r['subtype']=='county' or r['names']['primary'] in SOTO: continue
    g=Wk.loads(r['geometry']).centroid; a,c=Tr.transform(g.x,g.y); n=r['names']['primary']
    if n.endswith(('町','村','市')) and r['subtype']=='locality' and len(n)==3: continue
    P.append((re.sub('^(笠利町|住用町|名瀬(?=.))','',n),a-509500,c-(3160036-65536)))
used=set(); M=[]; named=[l for l in om if len(l)>6 and l[6]!='-' and l[6] not in SOTO]
for k,(vx,vy,vr,vn) in enumerate(V):
    c=sorted((math.hypot(float(l[1])-vx,float(l[2])-vy),l[6]) for l in named); n='-'
    for d,w in c[:3]:
        if w not in used and d<max(450,vr*.9): n=w; break
    if n=='-':
        for d,w in sorted((math.hypot(p[1]-vx,p[2]-vy),p[0]) for p in P)[:4]:
            if w not in used and d<max(700,vr*1.1): n=w; break
    used.add(n); M.append(['m',f'{vx:.1f}',f'{vy:.1f}',f'{float(ht(vx,vy)[0]):.1f}',f'{vr:.1f}',f'{vn:.1f}',n])
open('pack/basho.txt','w').write('\n'.join(' '.join(l) for l in O+M)+'\n'); print('村',len(M),[(l[6],int(float(l[5]))) for l in M[:40]]); print('消えた名',[l[6] for l in named if l[6] not in used])
