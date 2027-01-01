# 家の足もとのかげ（壁のきわの、空の光がとどかない暗がり）を、1 点 1 m の写真の札に焼く。 python3 geo/ie_kage.py [試しに見る札の番号…] → pack/chika.bin
# 元は /tmp/chika/*.npy（chika.py・chika_tasu.py の出す札）。家の無い札は、今の pack の物をそのまま使う
import sys,os,struct,math,zlib,time,io; A_=sys.argv[1:]; sys.argv=['x']; sys.path.insert(0,'geo')
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from concurrent.futures import ProcessPoolExecutor as PP
M=512; P=16; S=2
def ie():      # pack/ie.bin → x, z, 長さ, 幅, 向き, 高さ（Shiryo.cs と同じ読み方）
    b=zlib.decompress(open('pack/ie.bin','rb').read(),-15); n=struct.unpack('<I',b[:4])[0]; B=np.frombuffer(b[4:],np.uint8).reshape(-1,n).astype(np.int64); N=lambda v:np.where(v<192,v*.25,48+(v-192)*2.75)
    return np.stack([(B[0]|B[1]<<8|B[2]<<16)*.25,(B[3]|B[4]<<8|B[5]<<16)*.25,N(B[6]),N(B[7]),B[8]*math.pi/256,B[9]/6.],1)
H=None
def kage(k):      # 札 k の、かげの濃さ（北が上、1 = かげなし）
    global H
    if H is None: H=ie()
    i,j=k%128,k//128; x0,y0=i*M-P,j*M-P; n=M+2*P; q=H[(abs(H[:,0]-x0-n/2)<n/2+50)&(abs(H[:,1]-y0-n/2)<n/2+50)]
    if not len(q): return None
    im=Image.new('F',(n*S,n*S)); d=ImageDraw.Draw(im)
    for x,y,L,W,a,h in q:
        u=(math.cos(a),math.sin(a)); w=(-u[1],u[0]); d.polygon([((x+u[0]*L/2*p+w[0]*W/2*r-x0)*S,(n-(y+u[1]*L/2*p+w[1]*W/2*r-y0))*S) for p,r in((1,1),(1,-1),(-1,-1),(-1,1))],fill=float(max(h,2.2)))
    h=np.asarray(im); D,I=nd.distance_transform_edt(h<=0,return_indices=True); D=D/S; h=h[I[0],I[1]]; s=np.clip(h/5,.7,2.2); ao=1-.54*np.exp(-np.maximum(D-.15,0)/(1.15*s)); ao=ao.reshape(n,S,n,S).mean((1,3))[P:-P,P:-P]; return ao if ao.min()<.97 else None
def av(o,q,sp=5): b=io.BytesIO(); Image.fromarray(o if o[...,3].min()<255 else o[...,:3]).save(b,'AVIF',quality=q,speed=sp); return b.getvalue()
def yaku(k):
    ao=kage(k); p=f'/tmp/chika/{k}.npy'
    if ao is None or not os.path.exists(p): return k,None
    o=np.load(p); g=o[...,:3].astype(int); mori=((g[...,1]-g[...,0]>5)&(g[...,1]<110)).mean(); umi=(o[...,3]<176).mean(); ao=np.where(o[...,3]<176,1,ao); o=o.copy(); o[...,:3]=np.clip(o[...,:3]*(ao**(1/2.2))[...,None]+.5,0,255).astype(np.uint8); return k,av(o[::-1],45 if mori+umi<.75 else 39)
def yomu(p):
    b=open(p,'rb').read(); n=struct.unpack('<I',b[:4])[0]; D={}
    for i in range(n): k,a,l=struct.unpack('<III',b[4+i*12:16+i*12]); D[k]=b[a:a+l]
    return D
if __name__=='__main__':
    D=yomu('pack/chika.bin'); t0=time.time()
    if A_:
        for k in map(int,A_):
            a=np.asarray(Image.open(io.BytesIO(D[k])).convert('RGBA')).astype(int)[::-1]; o=np.load(f'/tmp/chika/{k}.npy').astype(int); print(k,'今の札と元のちがい',abs(a-o)[...,:3].mean().round(2),'大きさ',len(D[k])); r=yaku(k); print('  焼いた後',r[1] and len(r[1])); Image.open(io.BytesIO(r[1])).convert('RGB').transpose(Image.FLIP_TOP_BOTTOM).save(f'/tmp/w/iekage_{k}.png')
    else:
        with PP(4) as ex: R=list(ex.map(yaku,sorted(D),chunksize=8))
        m=0
        for k,b in R:
            if b: D[k]=b; m+=1
        h=struct.pack('<I',len(D)); o=4+len(D)*12; L=sorted(D.items())
        for k,b in L: h+=struct.pack('<III',k,o,len(b)); o+=len(b)
        open('pack/chika.bin','wb').write(h+b''.join(b for _,b in L)); print('札',len(D),'焼いた',m,os.path.getsize('pack/chika.bin'),'バイト',round(time.time()-t0),'秒')
