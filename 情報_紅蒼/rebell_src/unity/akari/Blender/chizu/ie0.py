import numpy as np, pyarrow.parquet as pq, shapely, pyproj
from scipy import ndimage as nd
from PIL import Image
E0,N1=509500,3160036; tr=pyproj.Transformer.from_crs(4326,32652,always_xy=True)
def xy(g): 
    return shapely.transform(g,lambda c:np.stack(tr.transform(c[:,0],c[:,1]),1)-[E0,N1-65536])   # x 東, y 北 (m, 左下が原点)
t=pq.read_table('ov/w_building.parquet'); print(t.schema.names); g=shapely.from_wkb(t['geometry'].to_numpy(zero_copy_only=False)); g=xy(g)
c=shapely.centroid(g); P=np.stack([shapely.get_x(c),shapely.get_y(c)],1); A=shapely.area(g); print(len(P),np.percentile(A,[5,25,50,75,95,99]))
np.save('maps/iep.npy',np.c_[P,A])
k=np.load('maps/col.npz'); a=np.load('maps/a.npz'); D=np.zeros((4096,4096),np.float32); i=(4095-(P[:,1]/16).astype(int)).clip(0,4095); j=(P[:,0]/16).astype(int).clip(0,4095); np.add.at(D,(i,j),1)
S=np.load('maps/s2.npy')/10000.; b,gr,r,n=S; nd_=(n-r)/(n+r+1e-4); ur=(nd_<.42)&(a['sdf']>40)&(a['h']<120)&(r>.05); ur=nd.binary_opening(ur,iterations=1)
im=np.stack([ur*255,nd.maximum_filter(D,3)*255,(a['sdf']>0)*70],-1).clip(0,255).astype(np.uint8)
Image.fromarray(np.hstack([im[200:1200,3000:4000],im[1000:2000,2000:3000],im[2500:3500,1000:2000]])).save('maps/v.jpg',quality=85); 
near=nd.uniform_filter(D,7)*49; print('urban px',ur.sum(),'without bldg',(ur&(near<1)).sum())
