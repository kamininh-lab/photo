# 雲の絵の 1 つめの形から、右へ離れた小さなかたまり（内がわの輪郭が、まっすぐ縦に切れて見える）を取り、残る張り出しの下を丸くほぐす（kumo_c = 濃さ だけを直す。下からと横からの絵）。 kumo_maru.py 元の絵
import sys,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
im=Image.open(sys.argv[1]).convert('L'); A=np.asarray(im).astype(np.float32)/255; H,W=A.shape; ch,cw=H//6,W//4; rng=np.random.default_rng(4)
N=sum(gaussian_filter(rng.normal(size=(ch,cw)),s)*s*k for s,k in((16,1.),(7,.85),(3,.7),(1.3,.35))); N/=N.std()
y,x=np.mgrid[0:ch,0:cw].astype(np.float32); x=x/cw; y=y/ch
for r,(x0,y0,ka) in {0:(.240,.500,.62),2:(.240,.490,.95)}.items():
    t=y0+ka*(x-x0)+.055*np.sin((x-.20)*26)-y+.020*N; m=np.clip(t/.055+.5,0,1); m=m*m*(3-2*m); k=np.clip((.366+.010*N-x)/.030,0,1); c=A[r*ch:(r+1)*ch,0:cw]; A[r*ch:(r+1)*ch,0:cw]=c*(1-k+k*m)
Image.fromarray((np.clip(A,0,1)*255+.5).astype(np.uint8)).save('/home/user/amami/pack/kumo_c.jpg',quality=92,optimize=True)
