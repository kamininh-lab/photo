# 道の線（国土地理院ベクトルタイル z14）→ maps/michi2.pkl：(種類, 幅, 点の列)。札のふちで切れた線は、つなぐ
import sys,os,glob,math,pickle,collections,numpy as np,pyproj; sys.path.insert(0,'geo')
from bv import layers,pk
import shapely
from shapely.ops import linemerge
T2=pyproj.Transformer.from_crs(4326,32652,always_xy=True)
def lines(ge):
    i=x=y=0; R=[]; P=[]
    while i<len(ge):
        c=ge[i]; i+=1; op,n=c&7,c>>3
        if op==7: continue
        for _ in range(n):
            x+=(ge[i]>>1)^-(ge[i]&1); y+=(ge[i+1]>>1)^-(ge[i+1]&1); i+=2
            if op==1:
                if len(P)>1: R.append(P)
                P=[(x,y)]
            else: P.append((x,y))
    if len(P)>1: R.append(P)
    return R
G=collections.defaultdict(list); C=collections.Counter()
for p in glob.glob('geo/bv/14_*'):
    b=open(p,'rb').read()
    if not b: continue
    tx,ty=map(int,os.path.basename(p).split('_')[1:]); ex,F=layers(b).get('RdCL',(4096,[])); box=shapely.box(0,0,ex,ex)
    for t,a,g in F:
        k=(a.get('vt_code'),a.get('vt_rdctg'),a.get('vt_rnkwidth'),a.get('vt_width'))
        for l in lines(g):
            q=shapely.LineString(l).intersection(box)
            for s in ([q] if q.geom_type=='LineString' else [u for u in getattr(q,'geoms',[]) if u.geom_type=='LineString']):
                if s.is_empty or s.length<1: continue
                c=np.array(s.coords); lo=(tx+c[:,0]/ex)/16384*360-180; la=np.degrees(np.arctan(np.sinh(math.pi*(1-2*(ty+c[:,1]/ex)/16384)))); x,y=T2.transform(lo,la); G[k].append(np.round(np.stack([x-509500,y-(3160036-65536)],1),1)); C[k[:3]]+=s.length*.52
O=[]
for k,L in G.items():
    m=linemerge([shapely.LineString(q) for q in L]); 
    for s in (m.geoms if hasattr(m,'geoms') else [m]): O.append((k,np.array(s.coords)))
print(len(O),'本',sum(len(c) for _,c in O),'点'); [print(k,round(v/1000),'km') for k,v in C.most_common(30)]; print(collections.Counter(k[3] for k in G).most_common(5)); pickle.dump(O,open('maps/michi2.pkl','wb'))
