import math,sys,os,io,concurrent.futures as cf,urllib.request,numpy as np
from PIL import Image
W,S,E,N=129.10,28.00,129.80,28.56
def xy(lo,la,z): return (lo+180)/360*2**z,(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*2**z
def get(k,z,x,y,ext):
    p=f'geo/t/{k}_{z}_{x}_{y}.{ext}'
    if os.path.exists(p): return p
    for i in range(4):
        try:
            d=urllib.request.urlopen(f'https://cyberjapandata.gsi.go.jp/xyz/{k}/{z}/{x}/{y}.{ext}',timeout=30).read(); open(p,'wb').write(d); return p
        except urllib.error.HTTPError as e:
            if e.code==404: open(p,'wb').close(); return p
        except OSError: pass
    return None
os.makedirs('geo/t',exist_ok=True)
def mosaic(k,z,ext,out):
    x0,y0=map(int,xy(W,N,z)); x1,y1=map(int,xy(E,S,z)); L=[(x,y) for x in range(x0,x1+1) for y in range(y0,y1+1)]
    with cf.ThreadPoolExecutor(16) as ex: P=list(ex.map(lambda q:get(k,z,q[0],q[1],ext),L))
    print(k,z,len(L),'fail',sum(p is None for p in P),'empty',sum(bool(p) and os.path.getsize(p)==0 for p in P),flush=True)
    M=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256,3),np.uint8)
    if k.startswith('dem'): M[...]=(128,0,0)
    for (x,y),p in zip(L,P):
        if p and os.path.getsize(p): M[(y-y0)*256:(y-y0+1)*256,(x-x0)*256:(x-x0+1)*256]=np.array(Image.open(p).convert('RGB'))
    np.savez(out,M=M,x0=x0,y0=y0,z=z)
mosaic('dem_png',14,'png','geo/dem14.npz')
mosaic('dem5a_png',15,'png','geo/dem5a.npz')
mosaic('seamlessphoto',15,'jpg','geo/photo15.npz')
