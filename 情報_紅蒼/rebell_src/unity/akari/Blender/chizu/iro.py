# 衛星の色 → 陸は影を抜いた地の色、海は浅さ。maps/iro.npz
import numpy as np
from scipy import ndimage as nd
from PIL import Image
S=np.load('maps/s2.npy')/10000.; a=np.load('maps/a.npz'); h,sdf=a['h'],a['sdf']; C=4096
b,g,r,n=S
# ---- 陸: 日なたと日かげの差を、地形の向きから抜く ----
gy,gx=np.gradient(nd.gaussian_filter(h,1.0),16.); nx,ny,nz=-gx,gy,1.; l=np.sqrt(nx*nx+ny*ny+1)   # x 東、y 北
land=sdf>24; best=None
for az in range(100,200,10):
    for el in (40,50,60):
        A,E=np.radians(az),np.radians(el); s=(np.sin(A)*np.cos(E),np.cos(A)*np.cos(E),np.sin(E)); nl=np.clip((nx*s[0]+ny*s[1]+nz*s[2])/l,0,1)
        q=land&(h>60); c=np.corrcoef(nl[q][::37],np.log(n[q][::37]+1e-4))[0,1]
        if best is None or c>best[0]: best=(c,az,el,nl,s)
c,az,el,nl,s=best; flat=s[2]; print('sun',az,el,'corr',round(c,3))
q=land&(h>60); out=[]
for x in (r,g,b,n):
    X=nl[q][::11]/flat; Y=x[q][::11]; k=np.polyfit(X,Y,1); cc=k[1]/k[0]; f=(1+cc)/(nl/flat+cc); out.append(x*np.clip(f,.6,1.8)); print('c',round(cc,2))
R,G,B,N=out; ndvi=(N-R)/(N+R+1e-4)
# ---- 海: 青と緑の比で浅さ ----
sea=sdf<8; deep=(sdf<-4000); print('deep b g r',[round(float(np.median(x[deep])),4) for x in (b,g,r)])
for d in (-20,-60,-150,-300,-600,-1200): z=(sdf<d+10)&(sdf>d-10); print(d,[[round(float(np.percentile(x[z],p)),3) for p in (10,50,90)] for x in (b,g,r)])
np.savez('maps/iro.npz',R=R.astype(np.float32),G=G.astype(np.float32),B=B.astype(np.float32),ndvi=ndvi.astype(np.float32),nl=nl.astype(np.float32))
def see(x0,y0,w,name):
    s=np.s_[y0:y0+w,x0:x0+w]; im=np.clip(np.stack([np.where(land,R,r)[s],np.where(land,G,g)[s],np.where(land,B,b)[s]],-1)/.17,0,1)**.5; Image.fromarray((im*255).astype(np.uint8)).resize((1000,1000),Image.LANCZOS).save(name)
see(3350,150,700,'maps/v1.png'); see(1600,900,900,'maps/v2.png')
Image.fromarray(np.hstack([np.array(Image.open('maps/v1.png')),np.array(Image.open('maps/v2.png'))])).save('maps/v.jpg')
