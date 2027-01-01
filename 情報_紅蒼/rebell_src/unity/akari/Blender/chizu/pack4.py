# 車と舟（写真から読んだ場所）→ pack/kuruma.bin。空港の目じるしの場所と、ヤシの並木 → pack/basho.txt（pack3.py のあとに。何度動かしても同じ）
import numpy as np, zlib, struct, math
def z(b,n): k=zlib.compressobj(9,zlib.DEFLATED,-15); o=k.compress(b)+k.flush(); open('pack/'+n,'wb').write(o); print(n,len(o)>>10,'KB')
R=np.load('maps/kuruma.npz')['R']; A=math.radians(25.6); fx=lambda x,y:((x-60275.5)*math.cos(A)-(y-50614.5)*math.sin(A),(x-60275.5)*math.sin(A)+(y-50614.5)*math.cos(A)); fw=lambda x,y:(60275.5+x*math.cos(A)+y*math.sin(A),50614.5-x*math.sin(A)+y*math.cos(A))
X,Y=fx(R[:,0],R[:,1]); k=R[:,3]; ng=(k==0)&((X>-452)&(X<-300)&(Y>-275)&(Y<95)|(X>-300)&(X<260)&(abs(Y)<1300)); R=R[~ng]; k=R[:,3]      # 空港の建物と駐機場は、形のほうで置く。滑走路・誘導路・草地の白い印を、車と読みちがえた物も外す
from PIL import Image; S=np.asarray(Image.open('pack/asa.jpg')).astype(float)/255; q=S[2047-(R[:,1]//32).astype(int).clip(0,2047),(R[:,0]//32).astype(int).clip(0,2047)]; ng=(k==1)&((q[:,1]>.36)|(q[:,2]>.12)); print('外海の白波をよけた',ng.sum()); R=R[~ng]; k=R[:,3]
c=R[:,5:8]; g=np.clip((c-np.array([14,25,30]))/np.array([212,206,206]),.03,.93); g=np.where((g.min(1)>.62)[:,None],np.maximum(g,.80),g); g=np.where(k[:,None]==1,np.maximum(g,.55),g); col=(np.round(g[:,0]*31).astype(int)<<11)|(np.round(g[:,1]*63).astype(int)<<5)|np.round(g[:,2]*31).astype(int)
x=np.round(R[:,0]*4).astype(int); y=np.round(R[:,1]*4).astype(int); a=np.round((R[:,2]%math.pi)/math.pi*256).astype(int)%256; L=np.clip(np.round(R[:,4]*6),0,127).astype(int)|(k.astype(int)<<7); o=np.lexsort((k,x//4096*0+(R[:,0]//1024),R[:,1]//1024)); n=len(o)
z(struct.pack('<I',n)+np.stack([v[o]&255 for v in (x,x>>8,x>>16,y,y>>8,y>>16,a,L,col,col>>8)],0).astype(np.uint8).tobytes(),'kuruma.bin'); print('車',(k==0).sum(),'舟',(k==1).sum())
Q=[l.split() for l in open('pack/basho.txt').read().split('\n') if l]; O=[l for l in Q if l[0]=='o' and l[1] not in('kuko','eki','puro','jetto','ferry')]; M=[l for l in Q if l[0]=='m']
def oku(n,x,y,h,m,s): O.append(['o',n,f'{x:.1f}',str(h),f'{y:.1f}',str(m),str(s)])
oku('kuko',60275.5,50614.5,4,25.6,1); oku('eki',60275.5,50614.5,4,25.6,1); oku('jetto',*fw(-334,-97),4,205.6,1); oku('puro',*fw(-326,-157.5),4,115.6,.87); oku('ferry',39187,46308,0,-64,.93); oku('ferry',19800,17600,0,10,.55)
r=np.random.default_rng(2); K=[]
def nami(x,y0,y1,st):
    for y in np.arange(y0,y1,-st): K.append((*fw(x+r.normal(0,.15),y+r.normal(0,.4)),5,r.uniform(.72,.98)))
nami(-570.4,52,-168,10.1); nami(-563.9,46,-168,9.8); nami(-564.4,-211,-268,10.2); nami(-564.4,196,92,9.9); nami(-449.4,42,-26,8.0)
open('pack/basho.txt','w').write('\n'.join(' '.join(l) for l in O+[['k',f'{x:.1f}',f'{y:.1f}',str(t),f'{s:.2f}'] for x,y,t,s in K]+M)+'\n'); print('目じるし',len(O),'並木',len(K),'村',len(M))
