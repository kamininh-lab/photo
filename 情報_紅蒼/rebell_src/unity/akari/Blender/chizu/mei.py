# 集落の名（Overture Maps の地名）を、家のかたまりへ結びつけて basho.txt に書く
import pyarrow.parquet as pq, shapely.wkb as W, re
from pyproj import Transformer
T=Transformer.from_crs(4326,32652,always_xy=True); P=[]
for r in pq.read_table('../ov/w_division.parquet').to_pylist():
    if r['subtype'] in('county',): continue
    g=W.loads(r['geometry']).centroid; x,y=T.transform(g.x,g.y); n=r['names']['primary']
    if n.endswith(('町','村','市')) and r['subtype']=='locality' and len(n)==3: continue
    P.append((re.sub('^(笠利町|住用町|名瀬(?=.))','',n),x-509500,y-(3160036-65536)))
L=[l.split() for l in open('../pack/basho.txt').read().split('\n') if l]; used=set(); k=0
FIX={0:'名瀬',1:'朝日町',2:'大勝',3:'節田',7:'古仁屋',19:'大和浜'}
for l in L:
    if l[0]!='m': continue
    x,y,r=float(l[1]),float(l[2]),float(l[4]); c=sorted((((p[1]-x)**2+(p[2]-y)**2)**.5,p[0]) for p in P); n=FIX.get(k)
    if n is None:
        for d,q in c[:4]:
            if q not in used and d<max(700,r*1.1): n=q; break
    l[6:]=[n or '-']; used.add(n); k+=1
open('../pack/basho.txt','w').write('\n'.join(' '.join(l) for l in L)+'\n'); print(k,[l[6] for l in L if l[0]=='m'])
