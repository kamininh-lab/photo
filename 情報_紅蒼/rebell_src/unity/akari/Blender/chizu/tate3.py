# 家の箱 → pack/ie.bin（新しい形）、村、灯りのにじみ（niji）
import numpy as np,math,os,zlib,struct,json
from scipy import ndimage as nd
from PIL import Image
q=np.load('maps/tate1.npz'); B,col,sa,mu=q['B'],q['col'],q['sa'],q['mu']; n=len(B); rng=np.random.default_rng(7); ie,co,kn,x,y,L,W,A=B.T; co=np.where(co>=4000,co-1000,co); ie=ie.astype(int); kn=kn.astype(int); lum=col@[.3,.6,.1]; sat=(col.max(1)-col.min(1))/(col.max(1)+1); ar=L*W
H_=np.load('maps/blz.npy')[:4096,:4096]; ht=lambda a,b:nd.map_coordinates(H_,(np.atleast_1d(b)/16,np.atleast_1d(a)/16),order=1)
# 空港の建物は Blender の形があるので、その中だけのぞく
t=math.radians(25.6); rx=(x-60275.5)*math.cos(t)-(y-50614.5)*math.sin(t); ry=(x-60275.5)*math.sin(t)+(y-50614.5)*math.cos(t)
# 1 けんごとの決まり（一番大きい箱で決める）
m=int(ie.max())+1; U=rng.random((m,6)); omo=kn==0; Ho=np.zeros(m); shu=np.zeros(m,int); kat=np.zeros(m,int); zai=np.zeros(m,int); AR=np.bincount(ie,ar,m)
L0=np.zeros(m); W0=np.zeros(m); c0=np.zeros(m); l0=np.zeros(m); s0=np.zeros(m); a0=np.zeros(m); X0=np.zeros(m); Y0=np.zeros(m); u0=np.zeros(m); H0=np.zeros(m)
for a,b in ((L0,L),(W0,W),(c0,co),(l0,lum),(s0,sat),(a0,np.abs(sa)),(X0,x),(Y0,y),(u0,mu)): a[ie[omo]]=b[omo]
aru=np.zeros(m,bool); aru[ie[omo]]=True
# 町なか（まわりの家の数）
D=np.zeros((1024,1024),np.float32); np.add.at(D,((Y0[aru]/64).astype(int),(X0[aru]/64).astype(int)),1); mit=nd.gaussian_filter(D,3)[(Y0/64).astype(int).clip(0,1023),(X0/64).astype(int).clip(0,1023)]
kabe=(c0==3111)|(c0==3112); kata=(c0==3102)|(c0==3103); iro=(s0>.235)&(l0>40); kaya=(a0>.045)|iro
fl=np.where(kata,3,np.where(AR<32,1,np.where((~kaya)&(U[:,0]<.55)&(AR>55),2,np.where(U[:,0]<.30,2,1)))); big=kata&(mit>3.2); fl=np.where(big&(U[:,1]>.45),4,fl); fl=np.where(big&(U[:,1]>.72)&(AR>140),5,fl); fl=np.where(big&(U[:,1]>.88)&(AR>180),7,fl)
Ho=np.where(AR<32,2.5,np.where(kata,fl*3.15+.5,np.where(AR>420,5.2+3*U[:,2],np.where(fl==2,5.7+.5*U[:,2],3.0+.5*U[:,2])))); Ho=np.where(kabe,2.6+.6*U[:,2],Ho); shu=np.where(kabe,2,np.where(kata|(~kaya&(fl>=2))|(AR>420),1,0))
# 屋根の形：0 平ら、1 切妻、2 寄棟、3 片流れ。材：0 金物、1 かわら、2 コンクリート
ta=L0/np.maximum(W0,1); hira=kata|((~kaya)&(U[:,3]<.80))|((AR>420)&~iro); kat=np.where(hira,0,np.where(AR<32,3,np.where((ta<1.5)&(U[:,4]<.62),2,1))); kat=np.where(kabe,np.where(AR>60,1,3),kat); zai=np.where(kat==0,2,np.where((~iro)&(l0<118)&(U[:,5]<.6),1,0))
print('けん',aru.sum(),'階',np.bincount(fl[aru]),'形',np.bincount(kat[aru]),'材',np.bincount(zai[aru]),'種',np.bincount(shu[aru]))
# 村：家のかたまり
ok=omo&(shu[ie]!=2)&(AR[ie]>18); D=np.zeros((1024,1024),np.float32); np.add.at(D,((y[ok]/64).astype(int),(x[ok]/64).astype(int)),1); lb,nl=nd.label(nd.gaussian_filter(D,1.5)>.34,np.ones((3,3))); vid=np.where(ok,lb[(y/64).astype(int),(x/64).astype(int)],0)
# 大きな町は、800 けんほどの町内に分ける
from scipy.cluster.vq import kmeans2
for v in range(1,nl+1):
    I=np.where(vid==v)[0]; c=len(I)
    if c<1500: continue
    k=int(round(c/850)); _,g=kmeans2(np.stack([x[I],y[I]],1),k,iter=30,minit='++',seed=5)
    for j in range(1,k): nl+=1; vid[I[g==j]]=nl
cnt=np.bincount(vid[ok],minlength=nl+1); cnt[0]=0; bigv=[v for v in np.argsort(-cnt) if cnt[v]>=12][:250]; mp=np.full(nl+1,255); mp[bigv]=np.arange(len(bigv)); print('灯りの家',ok.sum(),'村',len(bigv),cnt[bigv][:24])
V=[(x[ok][vid[ok]==v].mean(),y[ok][vid[ok]==v].mean(),np.hypot(x[ok][vid[ok]==v]-x[ok][vid[ok]==v].mean(),y[ok][vid[ok]==v]-y[ok][vid[ok]==v].mean()).mean()*1.6+80,int(cnt[v])) for v in bigv]
# 屋根の色：写真の色を、少しはっきりさせる
g=lum[:,None]; c=np.clip(g+(col-g)*np.where(iro[ie],1.28,1.0)[:,None],0,255); c=np.clip(128+(c-128)*1.10+8,18,236); c=np.where((kabe[ie])[:,None],c*.6+np.array([196,200,196])*.4,c)
eu=(x-59865)*math.cos(t)-(y-50741.3)*math.sin(t); ev=(x-59865)*math.sin(t)+(y-50741.3)*math.cos(t); ku=(rx>-452)&(rx<-380)&(ry>-272)&(ry<94)|(np.abs(rx)<220)&(np.abs(ry)<1150); nok=~ku; I=np.where(nok)[0]; o=np.lexsort((kn[I],ie[I],(x[I]//512).astype(int),(y[I]//512).astype(int))); 
# ますの並びは、主の箱の場所で（同じ家の箱は続けて置く）
mx,my=X0[ie],Y0[ie]; o=I[np.lexsort((kn[I],ie[I],(mx[I]//512).astype(int),(my[I]//512).astype(int)))]
def nag(v): return np.where(v<48,np.round(v*4),np.round(192+(v-48)/2.75)).clip(1,255).astype(np.uint8)
xi,yi=np.round(x[o]*4).astype(int),np.round(y[o]*4).astype(int); fl_=shu[ie[o]]+np.where(ok[o],0,4)+kat[ie[o]]*8+zai[ie[o]]*32; fl_=np.where((kn[o]>0)&(kat[ie[o]]==2),fl_-8,fl_)+np.where(kn[o]>0,128,0)
Hb=np.where((kn[o]>0)&(kat[ie[o]]!=0),np.maximum(Ho[ie[o]]-.35*kn[o],2.3),Ho[ie[o]]); C5=((c[o,0]/255*31+.5).astype(int)<<11)|((c[o,1]/255*63+.5).astype(int)<<5)|(c[o,2]/255*31+.5).astype(int)
cols=[xi&255,xi>>8&255,xi>>16,yi&255,yi>>8&255,yi>>16,nag(L[o]),nag(W[o]),np.round(A[o]/math.pi*256).astype(int)&255,np.round(Hb*6).clip(1,255),fl_,mp[vid[o]],C5&255,C5>>8]; b=struct.pack('<I',len(o))+np.stack(cols).astype(np.uint8).tobytes(); k=zlib.compressobj(9,zlib.DEFLATED,-15); z=k.compress(b)+k.flush(); open('pack/ie.bin','wb').write(z); print('箱',len(o),'ie.bin',len(z)>>10,'KB')
np.savez('maps/tate.npz',x=x[o],y=y[o],L=L[o],W=W[o],ok=ok[o],ar=AR[ie[o]],V=np.array(V))
