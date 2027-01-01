# 高い空の うすい雲（すじ雲・うろこ雲・うすい幕）の絵。くりかえせる 1024 角。 R すじ雲, G うろこ雲, B まばらさ
import numpy as np, os
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter
from scipy.spatial import cKDTree
n=1024; rng=np.random.default_rng(11); fx=np.fft.fftfreq(n)*n; FY,FX=np.meshgrid(fx,fx,indexing='ij')
def nz(sx,sy,p,lo=1,hi=400,rot=0.):      # sx, sy：のび（大きいほど、その向きへ長い）
    a=np.cos(rot)*FX+np.sin(rot)*FY; b=-np.sin(rot)*FX+np.cos(rot)*FY; k=np.sqrt((a*sx)**2+(b*sy)**2); w=np.where((k>=lo)&(k<hi),np.maximum(k,1e-6)**-p,0); z=np.fft.ifft2(np.fft.fft2(rng.normal(size=(n,n)))*w).real; return z/z.std()
def yuga(a,dx,dy): y,x=np.meshgrid(np.arange(n),np.arange(n),indexing='ij'); return map_coordinates(a,[y+dy,x+dx],order=1,mode='grid-wrap')
S=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# すじ雲：長くのびた糸を、ゆるい渦でまげる。濃い頭から、糸がひく
w1,w2=nz(1,1,2.0,1,7),nz(1,1,2.0,1,7); w3,w4=nz(1,1,1.5,7,40),nz(1,1,1.5,7,40); f=nz(1.,16.,1.15,2,420,.0)*.7+nz(1.,7.,1.25,2,300,.12)*.5; h=nz(1.,3.2,1.6,2,60,.2); f=yuga(f,w1*30+w3*.9,w2*85+w4*1.5); h=yuga(h,w1*30,w2*85); ma=S(nz(1.3,1,2.1,1,9)+.45*h,-.35,1.8); ci=S(f*.50+h*.55,-.5,2.4)*ma; ci=np.clip(ci*1.5,0,1)
# うろこ雲：小さなかたまりが、波の列にならぶ
c=46; gy,gx=np.meshgrid(np.arange(c),np.arange(c),indexing='ij'); q=np.stack([(gy+rng.uniform(.1,.9,gy.shape))/c,(gx+rng.uniform(.1,.9,gx.shape))/c],-1).reshape(-1,2); g=(np.stack(np.meshgrid(np.arange(n),np.arange(n),indexing='ij'),-1).reshape(-1,2)+.5)/n; d=cKDTree(q%1,boxsize=1).query(g,workers=-1)[0].reshape(n,n)*c; cell=gaussian_filter(np.clip(1-(d/.66)**2,-.4,1),3.2,mode='wrap'); cell=yuga(cell,w3*4+w1*16,w4*4+w2*16); y=np.arange(n)[:,None]/n; nami=yuga(np.sin(2*np.pi*(y*17+0*FX))*np.ones((n,n)),w1*30,w2*30); m0=nz(1.6,1,2.1,1,12); ma2=S(m0,-.1,1.7); ac=S(cell*.8+nami*.14+nz(1,1,1.35,18,260)*.10+(ma2-.6)*.55,.02,1.05)*S(ma2,0,.35); ac=gaussian_filter(ac,.8,mode='wrap')
maku=S(nz(2.2,1,2.3,1,24),-.6,2.0)
I=np.stack([ci,ac,maku],-1); print('広さ',I.mean((0,1)).round(3)); Image.fromarray((np.clip(I,0,1)*255).astype(np.uint8)).save('pack/usugumo.jpg',quality=82,subsampling=0,optimize=True); print(os.path.getsize('pack/usugumo.jpg')//1024,'KB'); Image.fromarray((np.hstack([ci,ac,maku])*255).astype(np.uint8)).resize((1800,600)).save('/tmp/w/usu.jpg',quality=90)
