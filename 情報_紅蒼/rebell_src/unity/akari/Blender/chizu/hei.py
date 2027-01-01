# 家のまわりの、ブロック塀と生け垣の場所を決める（建物・道・水をよけ、写真の緑の所は生け垣に）。 python3 geo/hei.py [試しに見る区画の番号…] → pack/hei.bin
# 元は pack/ie.bin・michi.bin（家と道）と /tmp/chika/*.npy（1 点 1 m の写真の札）。本物の塀の記録ではなく、村のたたずまいとして置く物
import sys,os,math,struct,zlib,time
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from concurrent.futures import ProcessPoolExecutor as PP
M=1024; P=48; S=.5; N=int((M+2*P)/S); K=64
def toku(n): return zlib.decompress(open('pack/'+n,'rb').read(),-15)
def ie():
    b=toku('ie.bin'); n=struct.unpack('<I',b[:4])[0]; B=np.frombuffer(b[4:],np.uint8).reshape(-1,n).astype(np.int64); L=lambda v:np.where(v<192,v*.25,48+(v-192)*2.75); om=np.where(B[10]&128,0,np.arange(n)); om=np.maximum.accumulate(om)
    return np.stack([(B[0]|B[1]<<8|B[2]<<16)*.25,(B[3]|B[4]<<8|B[5]<<16)*.25,L(B[6]),L(B[7]),B[8]*math.pi/256,B[10]&3,om],1)
def michi():
    b=np.frombuffer(toku('michi.bin'),np.uint8); n=int.from_bytes(b[:4].tobytes(),'little'); h=b[4:4+3*n].reshape(n,3).astype(np.int64); m=(h[:,1]|h[:,2]<<8)&0x1fff; o=4+3*n; r=int(m.sum()-n)
    def D(at,l): v=b[at:at+l].astype(np.int64)|b[at+l:at+2*l].astype(np.int64)<<8|b[at+2*l:at+3*l].astype(np.int64)<<16; return v>>1^-(v&1)
    x0,y0=D(o,n),D(o+3*n,n); p=o+6*n; dx,dy=D(p,r),D(p+3*r,r); R=[]; k=0
    for i in range(n): c=m[i]-1; R.append((h[i,0]*.1,np.stack([x0[i]+np.concatenate([[0],np.cumsum(dx[k:k+c])]),y0[i]+np.concatenate([[0],np.cumsum(dy[k:k+c])])],1)*.25)); k+=c
    return R
H=None
def blok(t):
    global H,R
    if H is None: H=ie(); R=[(w,c,c.min(0),c.max(0)) for w,c in michi()]
    bx,by=t%K,t//K; x0,y0=bx*M-P,by*M-P; W=M+2*P; near=np.nonzero((abs(H[:,0]-x0-W/2)<W/2+40)&(abs(H[:,1]-y0-W/2)<W/2+40))[0]; T=lambda x,y:((x-x0)/S,N-(y-y0)/S)
    im=Image.new('I',(N,N)); d=ImageDraw.Draw(im); im2=Image.new('L',(N,N)); d2=ImageDraw.Draw(im2)
    for q in near:
        x,y,L,w,a=H[q,:5]; u=(math.cos(a),math.sin(a)); v=(-u[1],u[0]); L=L/2+.7; w=w/2+.7; d.polygon([T(x+u[0]*L*p+v[0]*w*r,y+u[1]*L*p+v[1]*w*r) for p,r in((1,1),(1,-1),(-1,-1),(-1,1))],fill=int(H[q,6])+1)
    for w,c,a,b in R:
        if a[0]>x0+W or b[0]<x0 or a[1]>y0+W or b[1]<y0: continue
        d2.line([T(*p) for p in c],fill=1,width=max(2,int(round((max(w,2.4)+1.0)/S))),joint='curve')
    mi=np.asarray(im2)>0; bl=np.asarray(im); occ=(bl>0)|mi; dm=nd.distance_transform_edt(~mi)*S if mi.any() else np.full((N,N),99.); g=np.zeros((N,N),np.float32); aru=np.zeros((N,N),bool)
    for j in range(int(y0//512),int((y0+W)//512)+1):
        for i in range(int(x0//512),int((x0+W)//512)+1):
            p=f'/tmp/chika/{j*128+i}.npy'
            if i<0 or j<0 or not os.path.exists(p): continue
            o=np.load(p); f=o[...,:3].astype(np.int16); e=np.kron(((f[...,1]-f[...,0]>2)&(f[...,1]-f[...,2]>5)).astype(np.float32),np.ones((2,2),np.float32)); mz=np.kron((o[...,3]<186).astype(np.uint8),np.ones((2,2),np.uint8))>0; cx,cy=int((i*512-x0)/S),int(N-((j+1)*512-y0)/S); a0,a1,b0,b1=max(cy,0),min(cy+1024,N),max(cx,0),min(cx+1024,N)
            if a1>a0 and b1>b0: g[a0:a1,b0:b1]=e[a0-cy:a1-cy,b0-cx:b1-cx]; aru[a0:a1,b0:b1]=True; occ[a0:a1,b0:b1]|=mz[a0-cy:a1-cy,b0-cx:b1-cx]
    g=nd.uniform_filter(g,5); kb=np.zeros((N,N),np.uint8); O=[]
    oya=near[(H[near,6]==near)&(H[near,0]//M==bx)&(H[near,1]//M==by)&(H[near,5]==0)&(H[near,2]*H[near,3]>24)&(H[near,2]*H[near,3]<420)]
    for q in oya:
        rng=np.random.default_rng(int(q)*7+3)
        if rng.random()<.14: continue
        x,y,_,_,a=H[q,:5]; u=np.array([math.cos(a),math.sin(a)]); v=np.array([-u[1],u[0]]); k=q; l=[9e9,-9e9]; w=[9e9,-9e9]
        while k<len(H) and H[k,6]==q:
            e=H[k,:2]-(x,y); b=H[k,4]; c,s=abs(math.cos(b-a)),abs(math.sin(b-a)); hl=(H[k,2]*c+H[k,3]*s)/2; hw=(H[k,2]*s+H[k,3]*c)/2; l=[min(l[0],e@u-hl),max(l[1],e@u+hl)]; w=[min(w[0],e@v-hw),max(w[1],e@v+hw)]; k+=1
        if l[1]-l[0]>34 or w[1]-w[0]>34: continue
        J=lambda p:(np.clip((N-(p[...,1]-y0)/S).astype(int),0,N-1),np.clip(((p[...,0]-x0)/S).astype(int),0,N-1)); C=np.array([x,y]); mid=[(l[1],0),(0,w[1]),(l[0],0),(0,w[0])]; ml,mw=(l[0]+l[1])/2,(w[0]+w[1])/2; do=[dm[J(C+u*(l[1]+3)+v*mw)],dm[J(C+u*ml+v*(w[1]+3))],dm[J(C+u*(l[0]-3)+v*mw)],dm[J(C+u*ml+v*(w[0]-3))]]; mae=int(np.argmin(do))
        aki=lambda p:(occ[J(p)]==0)&(kb[J(p)]==0)
        def sen(j,m):
            L0,L1,W0,W1=l[0]-m[2],l[1]+m[0],w[0]-m[3],w[1]+m[1]; A,B={0:((L1,W0),(L1,W1)),1:((L1,W1),(L0,W1)),2:((L0,W1),(L0,W0)),3:((L0,W0),(L1,W0))}[j]; A=C+u*A[0]+v*A[1]; B=C+u*B[0]+v*B[1]; n=max(2,int(np.linalg.norm(B-A)/.5)); return A,B,A+(B-A)*((np.arange(n)+.5)/n)[:,None]
        m=[]
        for j in range(4):      # 隣の家とのまん中、道のきわ、どちらも遠ければ庭の広さ
            x1=rng.uniform(4.5,8.0) if j==mae else rng.uniform(2.6,5.5); db=dr=99; hiro=sen(j,[0]*4)[2]; n=(u,v,-u,-v)[j]
            for d3 in np.arange(.5,10,.5):
                i=J(hiro+n*d3); o_=bl[i]
                if db>90 and ((o_>0)&(o_!=q+1)).mean()>.15: db=d3
                if dr>90 and mi[i].mean()>.3: dr=d3
            if db<90: x1=min(x1,max(.9,db/2))
            if dr<90: x1=min(x1,dr-.4)
            m.append(x1)
        ka=rng.random(); ta=rng.uniform(1.0,1.65); tg=rng.uniform(1.3,2.1); nu=[]
        for j in range(4):
            if m[j]<.85 or j!=mae and rng.random()<.14: continue
            A,B,p=sen(j,[max(e,.85) for e in m]); ok=aki(p); ok=nd.binary_closing(np.pad(ok,2),np.ones(3))[2:-2]&(occ[J(p)]==0); n=len(ok); st=(B-A)/n
            if j==mae and ok.sum()>12: c=rng.integers(0,max(1,ok.sum()-7)); z=np.nonzero(ok)[0][c:c+7]; ok[z]=False      # 入口
            lb,c=nd.label(ok)
            for r in range(1,c+1):
                z=np.nonzero(lb==r)[0]; len_=(z[-1]-z[0]+1)*np.linalg.norm(st)
                if len_<2.4: continue
                mi_=g[J(p[z])].mean(); ike=mi_>.50 and rng.random()<.85 or ka<.16; A1=A+st*z[0]; B1=A+st*(z[-1]+1); nu.append((A1,B1)); s=max(1,math.ceil(len_/60))
                for e in range(s): a2=A1+(B1-A1)*e/s; b2=A1+(B1-A1)*(e+1)/s; c2=(a2+b2)/2; O.append((c2[0],c2[1],len_/s,math.atan2(*(b2-a2)[::-1])%math.pi,int(ike),(tg if ike else ta)))
        if nu:
            i2=Image.fromarray(kb); d3=ImageDraw.Draw(i2)
            for A1,B1 in nu: d3.line([T(*A1),T(*B1)],fill=1,width=5)
            kb=np.asarray(i2).copy()
    return t,O,(im,im2) if len(sys.argv)>1 else None
if __name__=='__main__':
    t0=time.time(); H=ie(); L=sorted({int(y//M)*K+int(x//M) for x,y in H[:,:2]})
    if len(sys.argv)>1:
        H=None
        for t in map(int,sys.argv[1:]):
            _,O,(a,b)=blok(t); x0,y0=t%K*M,t//K*M; im=Image.new('RGB',(2048,2048))
            for j in range(2):
                for i in range(2):
                    p=f'/tmp/chika/{(t//K*2+j)*128+t%K*2+i}.npy'
                    if os.path.exists(p): im.paste(Image.fromarray(np.load(p)[...,:3]).resize((1024,1024)),(i*1024,(1-j)*1024))
            d=ImageDraw.Draw(im); h=np.asarray(a)[96:-96,96:-96]>0; rgb=np.asarray(im).copy(); rgb[h>0]=rgb[h>0]//2+np.array([60,20,20],np.uint8); im=Image.fromarray(rgb); d=ImageDraw.Draw(im)
            for x,y,l,an,k,ta in O: c,s=math.cos(an)*l/2,math.sin(an)*l/2; d.line(((x-c-x0)*2,2048-(y-s-y0)*2,(x+c-x0)*2,2048-(y+s-y0)*2),fill=(90,255,90) if k else (255,255,255),width=2)
            im.save(f'/tmp/w/hei_{t}.png'); print(t,len(O),'本',round(time.time()-t0,1),'秒')
    else:
        H=None; 
        with PP(4) as ex: Q=[o for _,O,_ in ex.map(blok,L,chunksize=2) for o in O]
        Q=np.array(Q); n=len(Q); x,y=np.round(Q[:,0]*4).astype(int),np.round(Q[:,1]*4).astype(int); B=np.stack([x&255,x>>8&255,x>>16,y&255,y>>8&255,y>>16,np.clip(np.round(Q[:,2]*4),1,255).astype(int),np.round(Q[:,3]*256/math.pi).astype(int)%256,(Q[:,4].astype(int)<<7)|np.clip(np.round(Q[:,5]*40),1,127).astype(int)]).astype(np.uint8)
        z=zlib.compressobj(9,zlib.DEFLATED,-15); o=z.compress(struct.pack('<I',n)+B.tobytes())+z.flush(); open('pack/hei.bin','wb').write(o); print('塀',n,'うち生け垣',int(Q[:,4].sum()),len(o),'バイト',round(time.time()-t0),'秒')
