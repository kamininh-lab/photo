# 森の模様：奄美の本物の森の空中写真（1 点 0.5 m）から、山の陰りをのぞき、日の向きを夕日（方角 288 度）に合わせて回し、つなぎ目なくくりかえす絵にする → pack/mori.jpg（128 = まわりと同じ明るさ）
import numpy as np, sys, os; sys.path.insert(0,'geo'); from chikai import toru
from PIL import Image
from scipy import ndimage as nd
W3=np.array([.3,.6,.1])
def hikari(l):      # 光の来る方角（度、北から時計回り）。こずえの影は、日の反対側で急に暗くなる
    l=l/nd.gaussian_filter(l,16); b=[]
    for a in range(0,360,10): t=np.radians(a); d=nd.shift(l,(-np.cos(t)*-3,np.sin(t)*-3),order=1,mode='nearest')-l; d=d[8:-8,8:-8]; b.append((d**3).mean()/(d**2).mean()**1.5)
    return b
def taira(f,s=30):
    l=f@W3; B=nd.gaussian_filter(f,(s,s,0)); sd=np.sqrt(nd.gaussian_filter((l/nd.gaussian_filter(l,s)-1)**2,s)); g=np.clip(.235/np.maximum(sd,.05),.7,2.6)[...,None]; r=f/np.maximum(B,4)-1; rl=(r@W3)[...,None]; return rl*g+(r-rl)*.8
if __name__=='__main__':
    # 中央の山の森。写真の日は東南東（約 118 度）から。180 度まわすと、夕日の向き（288 度）にそろう
    N=1024; B=192; n=N+B; f=toru(33885,32005,n*300/N,n).astype(np.float32); r=taira(f)[::-1,::-1]; w=np.clip((np.arange(B)+.5)/B,0,1); w=w*w*(3-2*w); q=np.sqrt(w*w+(1-w)**2)
    r=np.concatenate([(r[:B]*w[:,None,None]+r[N:N+B]*(1-w)[:,None,None])/q[:,None,None],r[B:N]],0); r=np.concatenate([(r[:,:B]*w[None,:,None]+r[:,N:N+B]*(1-w)[None,:,None])/q[None,:,None],r[:,B:N]],1)
    r-=r.mean((0,1)); o=np.clip(128*(1+r),4,255).astype(np.uint8); Image.fromarray(o).save('pack/mori.jpg',quality=76,subsampling=2,optimize=True); print(os.path.getsize('pack/mori.jpg')>>10,'KB 標準のずれ',(o@W3).std()/128); Image.fromarray(np.tile(o,(2,2,1))[300:1500,300:1500]).save('/tmp/w/mt.jpg',quality=90)
