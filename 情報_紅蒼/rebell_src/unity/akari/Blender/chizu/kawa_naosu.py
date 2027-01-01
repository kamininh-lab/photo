# 住用の河口の、地図の線が 1 か所で切れている川を、写真の水ぎわに合わせてつなぐ（1 点 1 m の札 7740 だけ。ie_kage.py の後に 1 回）。 python3 geo/kawa_naosu.py → pack/chika.bin
# 札の a は、水ぎわからの遠さ（176 = 水ぎわ、1 m で 3.3、水の中ほど小さい）
import sys,os,struct; sys.argv=['x']; sys.path.insert(0,'geo')
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
import ie_kage as I
K=7740; X0,Z1=30208,31744      # 下の点は、(X0, Z1) を左上にした 1 点 1 m の絵の上の場所
P=[(849,596),(886,596),(887,625),(882,655),(874,700),(862,760),(847,810),(836,836),(845,760),(840,700),(826,700),(835,670),(843,640),(849,614)]
def naosu(o):
    x0,z0=K%128*512,K//128*512; S=4; im=Image.new('L',(512*S,512*S)); ImageDraw.Draw(im).polygon([((X0+x-x0)*S,(z0+512-(Z1-y))*S) for x,y in P],fill=255)
    p=np.asarray(im.resize((512,512),Image.BOX))>127; w=o[...,3]<176; u=nd.binary_closing(w|p,iterations=2)|w|p; d=np.where(u,-(nd.distance_transform_edt(u)-.5),nd.distance_transform_edt(~u)-.5); a=np.clip(176+3.3*d,0,255)
    t=np.clip(1-(nd.distance_transform_edt(~p)-26)/8,0,1); o=o.copy(); o[...,3]=np.round(o[...,3]*(1-t)+np.where(u,np.minimum(a,175),np.maximum(a,177))*t).astype(np.uint8)
    nw=(o[...,3]<176)&~w; _,ix=nd.distance_transform_edt(~nd.binary_erosion(w,iterations=3),return_indices=True); c=o[...,:3][ix[0],ix[1]].astype(float); c=np.stack([nd.gaussian_filter(c[...,k],3) for k in range(3)],-1); o[...,:3][nw]=np.round(c[nw]).astype(np.uint8); return o
if __name__=='__main__':
    q=f'/tmp/chika/{K}.npy'; m=f'/tmp/chika/{K}_mae.npy'
    if not os.path.exists(m): np.save(m,np.load(q))
    o=naosu(np.load(m)); np.save(q,o); D=I.yomu('pack/chika.bin'); k,b=I.yaku(K); b=b or I.av(o[::-1],45); print('札',K,len(D[K]),'→',len(b),'B'); D[K]=b
    n=len(D); at=4+12*n; h=struct.pack('<I',n); B=b''
    for k in sorted(D): h+=struct.pack('<III',k,at+len(B),len(D[k])); B+=D[k]
    open('pack/chika.bin','wb').write(h+B); print('chika.bin',len(h+B),'B')
