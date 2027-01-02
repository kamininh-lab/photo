# 町の近くの写真（1 点 2 m、幅 4,096 m）を、jimen.py と同じ色あわせで作る： yori2.py → pack/yori_*.jpg
import sys; A=sys.argv[1:]; sys.argv=['x']; sys.path.insert(0,'geo')
import numpy as np, os, jimen as J
from chikai import toru
from PIL import Image
from scipy import ndimage as nd
def tsukuru(nm,cx,cy,w=4096,n=2048,q=70,Z=17):
    P=64; m=n+2*P; W=w*m/n; s=W/m; f=toru(cx,cy,W,m,Z).astype(np.float32); z=W/J.S; k=int(np.ceil(z)); x0,y0=cx-k*J.S/2,cy-k*J.S/2; g=(np.arange(m)+.5)*s/J.S-.5+(k-z)/2; G=np.meshgrid(g,g,indexing='ij'); U=lambda a:nd.map_coordinates(a,G,order=1,mode='nearest') if a.ndim==2 else np.stack([nd.map_coordinates(a[...,c],G,order=1,mode='nearest') for c in range(3)],-1)
    sd,ash,fo=U(J.up(J.SD,x0,y0,k)),U(J.up(J.AS,x0,y0,k)),U(J.up(J.FO,x0,y0,k)); ri=J.up(J.RI,x0,y0,k); sl=(J.up(J.SD,x0,y0,k)>0)*1.; wl=nd.gaussian_filter(sl,7)+1e-3; ri=U(np.stack([nd.gaussian_filter(ri[...,c]*sl,7)/wl for c in range(3)],-1)); so=U(J.up(J.SO,x0,y0,k)); land=sd>0; sg=52/s; nai=f.sum(-1)<12
    r,c,S,lb=J.detail(f,(land&~nai).astype(np.float32),sg); kk=np.clip((fo-.25)/.4,0,1); fr=np.clip(r/np.maximum(S,.03),-3.2,3.2)*.17; tr_=np.clip(r*np.clip(.22/np.maximum(S,.05),.75,1.4),-.85,1.3); r2=fr*kk+tr_*(1-kk); o=ri*(1+r2[...,None])+c*(1.15*(1-kk)+.5*kk)[...,None]
    ms=(~land)&~nai; rs,cs,ss,_=J.detail(f,ms.astype(np.float32),sg*1.2); ks=np.clip((ash-.10)/.25,0,1)*ms*np.clip(-sd/14,0,1); u=so*(1+np.clip(rs*1.25,-.55,.9)[...,None]*ks[...,None])+cs*.7*ks[...,None]; e=np.clip(sd/5+.5,0,1)[...,None]; o=np.clip(o*e+u*(1-e),0,255).astype(np.uint8)[P:-P,P:-P]; p=f'pack/yori_{nm}.jpg'; Image.fromarray(o).save(p,quality=q,subsampling=2,optimize=True); print(nm,os.path.getsize(p)>>10,'KB'); Image.fromarray(o).resize((900,900),Image.LANCZOS).save(f'/tmp/w/y_{nm}.jpg')
T={'kuko':(60150,50650),'naze':(39400,45600),'koniya':(20900,19600)}
if __name__=='__main__':
    for a in A or T: tsukuru(a,*T[a])
