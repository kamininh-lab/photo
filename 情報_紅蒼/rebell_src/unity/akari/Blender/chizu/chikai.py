# 近くの模様のための、細かい空中写真（国土地理院 seamlessphoto z18）を、世界の場所 x y と幅（m）でとる： chikai.py 名 x y 幅 [点]
import numpy as np, requests, io, pyproj, math, sys, os
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
from scipy import ndimage as nd
def toru(x,y,w,n,Z=18):
    tr=pyproj.Transformer.from_crs(32652,4326,always_xy=True); g=(np.arange(n)+.5)/n*w-w/2; X,Y=np.meshgrid(x+g,y-g); lo,la=tr.transform(X+509500,Y+3160036-65536); z=2**Z*256; u=(lo+180)/360*z-.5; v=(1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2*z-.5; x0,x1,y0,y1=[int(q//256) for q in (u.min(),u.max()+1,v.min(),v.max()+1)]; M=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256,3),np.uint8); s=requests.Session(); ng=[]
    def f(t):
        r=s.get(f'https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/{Z}/{t[0]}/{t[1]}.jpg',timeout=30)
        if r.ok: M[(t[1]-y0)*256:(t[1]-y0+1)*256,(t[0]-x0)*256:(t[0]-x0+1)*256]=np.array(Image.open(io.BytesIO(r.content)).convert('RGB'))
        else: ng.append(t)
    with ThreadPoolExecutor(6) as ex: list(ex.map(f,[(a,b) for a in range(x0,x1+1) for b in range(y0,y1+1)]))
    print('札',(x1-x0+1)*(y1-y0+1),'無い',len(ng)); return np.stack([nd.map_coordinates(M[...,c].astype(np.float32),(v-y0*256,u-x0*256),order=1) for c in range(3)],-1).clip(0,255).astype(np.uint8)
if __name__=='__main__':
    nm,x,y,w=sys.argv[1],*map(float,sys.argv[2:5]); n=int(sys.argv[5]) if len(sys.argv)>5 else 1024; Image.fromarray(toru(x,y,w,n)).save(f'/tmp/w/{nm}.png')
