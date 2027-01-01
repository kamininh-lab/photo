import numpy as np, requests, io, pyproj, math
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
from scipy import ndimage as nd
CX,CY,HALF,N=60150,50650,2048,2048; Z=17; tr=pyproj.Transformer.from_crs(32652,4326,always_xy=True)
g=(np.arange(N)+.5)/N*2*HALF-HALF; X,Y=np.meshgrid(CX+g,CY-g); lo,la=tr.transform(X+509500,Y+3160036-65536); n=2**Z; u=(lo+180)/360*n*256; v=(1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2*n*256
x0,x1,y0,y1=int(u.min()//256),int(u.max()//256),int(v.min()//256),int(v.max()//256); M=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256,3),np.uint8); s=requests.Session()
def f(t):
    x,y=t; r=s.get(f'https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/{Z}/{x}/{y}.jpg',timeout=30)
    if r.ok: M[(y-y0)*256:(y-y0+1)*256,(x-x0)*256:(x-x0+1)*256]=np.array(Image.open(io.BytesIO(r.content)).convert('RGB'))
    return r.status_code
import collections; 
with ThreadPoolExecutor(6) as ex: print(collections.Counter(ex.map(f,[(x,y) for x in range(x0,x1+1) for y in range(y0,y1+1)])))
B=nd.gaussian_filter(M.astype(np.float32),(.8,.8,0)); im=np.stack([nd.map_coordinates(B[...,c],(v-y0*256-.5,u-x0*256-.5),order=1) for c in range(3)],-1).clip(0,255).astype(np.uint8); Image.fromarray(im).save('maps/kuko.png'); Image.fromarray(im).resize((1400,1400),Image.LANCZOS).save('maps/v.jpg',quality=88)
