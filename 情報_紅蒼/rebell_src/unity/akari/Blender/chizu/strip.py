import rasterio,numpy as np,os,concurrent.futures as cf
from rasterio.windows import from_bounds
from scipy import ndimage as nd
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR')
I=['S2A_52RER_20220928_0_L2A','S2A_52RER_20211003_0_L2A','S2B_52RER_20201003_0_L2A','S2B_52RER_20210730_0_L2A','S2B_52RER_20240624_0_L2A']
B='https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/52/R/ER/%s/%s/%s/%s.tif'
def one(a):
    i,b=a; d=i.split('_')[2]
    with rasterio.open(B%(d[:4],int(d[4:6]),i,b)) as r: return r.read(1,window=from_bounds(509000,3088000,579000,3102000,r.transform),out_shape=(1400,7000),boundless=True,fill_value=0)
J=[(i,b) for i in I for b in ('B02','B03','B04','B08','SCL')]
with cf.ThreadPoolExecutor(12) as ex: R=np.stack(list(ex.map(one,J))).reshape(5,5,1400,7000).astype(np.float32)
bad=np.stack([nd.binary_dilation(np.isin(x,(0,1,3,8,9,10)),iterations=6) for x in R[:,4]])|(R[:,0]==0)
D=np.where(bad[:,None],np.inf,R[:,:4]); D=np.sort(D,0); n=(~bad).sum(0); i=np.clip(n//2,0,4); o=np.take_along_axis(D,i[None,None].repeat(4,1),0)[0]; o[~np.isfinite(o)]=0; np.save('geo/strip.npy',o); print((o[0]>0).mean(0).mean(), [(o[0,r]>0).mean() for r in (0,100,199,205,700,1390)])
