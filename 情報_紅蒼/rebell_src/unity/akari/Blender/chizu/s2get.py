# Sentinel-2 の晴れた日を重ねて、雲の無い 1 枚を作る（UTM52、10 m）
import rasterio,numpy as np,concurrent.futures as cf,os
from rasterio.windows import from_bounds
os.environ.update(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',GDAL_HTTP_MAX_RETRY='4',GDAL_HTTP_RETRY_DELAY='1',CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif')
W,S,E,N=509000,3096000,579000,3160000
IDS={'RES':['S2A_52RES_20210923_0_L2A','S2B_52RES_20261101_0_L2A','S2B_52RES_20261201_0_L2A','S2B_52RES_20201003_0_L2A','S2B_52RES_20210829_0_L2A','S2C_52RES_20260530_0_L2A','S2A_52RES_20260721_0_L2A'],
'RER':['S2B_52RER_20240624_0_L2A','S2A_52RER_20220928_0_L2A','S2A_52RER_20211003_0_L2A','S2B_52RER_20210730_0_L2A','S2B_52RER_20260704_0_L2A','S2A_52RER_20200730_0_L2A','S2B_52RER_20201003_0_L2A']}
B='https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/52/R/%s/%s/%d/%s/%s.tif'
def one(a):
    t,i,b=a; d=i.split('_')[2]; u=B%(t[1:],d[:4],int(d[4:6]),i,b)
    with rasterio.open(u) as r:
        b0=r.bounds; h=6400; w=7000
        win=from_bounds(W,S,E,N,r.transform)
        res=10
        A=r.read(1,window=win,out_shape=(h,w),boundless=True,fill_value=0)
        return A
for t in IDS:
    jobs=[(t,i,b) for i in IDS[t] for b in ('B02','B03','B04','B08','SCL')]
    with cf.ThreadPoolExecutor(10) as ex: R=list(ex.map(one,jobs))
    for k,i in enumerate(IDS[t]): np.save(f'geo/s2_{t}_{k}.npy',np.stack(R[k*5:k*5+5]).astype(np.uint16)); print(t,i,[int(np.median(x[x>0])) if (x>0).any() else 0 for x in R[k*5:k*5+5]],flush=True)
