# 16 m の方眼（4096²、65.536 km 四方）に、標高・陸のふち・浅瀬・色・道・田畑をそろえる
import numpy as np, pyarrow.parquet as pq, shapely, shapely.ops, json, time
from scipy import ndimage as nd
from pyproj import Transformer
from PIL import Image, ImageDraw
Image.MAX_IMAGE_PIXELS=None
E0,N1,C,G=509500.,3160036.,4096,16.   # 左上のかど
t0=time.time(); P=lambda *a:print(round(time.time()-t0),*a,flush=True)
T=Transformer.from_crs(4326,32652,always_xy=True)
def grid(n,g): return E0+g*(np.arange(n)+.5), N1-g*(np.arange(n)+.5)
def samp(A,W,N,res,n=C,g=G,order=1):
    e,nn=grid(n,g); y=(N-nn)/res-.5; x=(e-W)/res-.5; B=nd.gaussian_filter(A,max(0,(g/res-1)*.45)) if g>res else A
    return nd.map_coordinates(B,np.meshgrid(y,x,indexing='ij'),order=order,mode='constant',cval=0).astype(np.float32)
h10=np.load('geo/h10.npy'); h=samp(h10,509000,3160000,10); P('h',h.max())
def geoms(k,f=None):
    t=pq.read_table(f'ov/w_{k}.parquet').to_pylist(); o=[]
    for r in t:
        if f and not f(r): continue
        g=shapely.from_wkb(r['geometry']); o.append((r,shapely.transform(g,lambda a:np.column_stack(T.transform(a[:,0],a[:,1])))))
    return o
def polys(g): return [g] if g.geom_type=='Polygon' else [p for q in getattr(g,'geoms',[]) for p in polys(q)]
def raster(gs,n,g,val=None,mode='L'):
    im=Image.new(mode,(n,n),0); d=ImageDraw.Draw(im); q=lambda c:[((x-E0)/g-.5,(N1-y)/g-.5) for x,y in np.asarray(c)[:,:2]]
    for i,x in enumerate(gs):
        for p in polys(x):
            d.polygon(q(p.exterior.coords),fill=255 if val is None else val[i])
            for r in p.interiors: d.polygon(q(r.coords),fill=0)
    return np.array(im)
# ---- 陸のふち ----
L=[g for r,g in geoms('land',lambda r:r['subtype']=='land')]; m=raster(L,8192,8.)>0; P('land polys',len(L),m.mean()*8192**2*64/1e6,'km2')
d=nd.distance_transform_edt(m)*8; d-=nd.distance_transform_edt(~m)*8; d=nd.gaussian_filter(d.astype(np.float32),1.0); sdf=(d[::2,::2]+d[1::2,::2]+d[::2,1::2]+d[1::2,1::2])/4; P('sdf')
# 川と湖・池
W=raster([g for r,g in geoms('water',lambda r:r['subtype'] in('river','reservoir','water','pond','stream') and 'Polygon' in shapely.from_wkb(r['geometry']).geom_type)],C,G)
h=np.where(sdf>0,np.maximum(h,.6+np.minimum(sdf,60)*.02),0).astype(np.float32)
np.savez('maps/a.npz',h=h,sdf=sdf,river=W)
# ---- 衛星の色 ----
o=np.load('geo/s2comp.npy'); st=np.load('geo/strip.npy'); r0=(3160000-3100020)//10; k=6400-r0; o[:,r0:]=st[:,200:200+k]*(np.nanmedian(o[:,r0-60:r0-5],axis=(1,2))/np.median(st[:,200:255],axis=(1,2)))[:,None,None]
o=np.nan_to_num(o); S=np.stack([samp(x,509000,3160000,10) for x in o]); np.save('maps/s2.npy',S.astype(np.float32)); P('s2')
Image.fromarray((np.clip(S[[2,1,0]]/1800,0,1)**.5*255).astype(np.uint8).transpose(1,2,0)).resize((1400,1400),Image.LANCZOS).save('maps/see.jpg')
Image.fromarray((np.clip(sdf/600+.5,0,1)*255).astype(np.uint8)).resize((1400,1400)).save('maps/see_sdf.jpg')
