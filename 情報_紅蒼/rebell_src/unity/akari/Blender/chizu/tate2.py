# 家の箱に、屋根の色・形・高さ・村を付ける → maps/tate.npz、pack/ie.bin、pack/basho.txt の村
import numpy as np,math,os,sys,zlib,struct
from scipy import ndimage as nd
B=np.load('maps/tate0.npz')['B']; n=len(B); rng=np.random.default_rng(7); ie,co,kn,x,y,L,W,A=B.T; W3=np.array([.3,.6,.1])
# ---- 写真から：屋根の色、両がわの明るさのちがい、むら ----
cell=(y//512).astype(int)*128+(x//512).astype(int); col=np.zeros((n,3)); sa=np.zeros(n); mu=np.zeros(n); aru=np.zeros(n,bool); gv=np.linspace(-.40,.40,9); gu=np.linspace(-.42,.42,13); GU,GV=np.meshgrid(gu,gv)
for k in np.unique(cell):
    p=f'/tmp/chika/{k}.npy'
    if not os.path.exists(p): continue
    o=np.load(p).astype(np.float32); x0,y0=k%128*512,k//128*512; I=np.where(cell==k)[0]
    c,s=np.cos(A[I])[:,None,None],np.sin(A[I])[:,None,None]; U,V=GU[None]*L[I][:,None,None],GV[None]*W[I][:,None,None]; X=x[I][:,None,None]+U*c-V*s-x0; Y=512-(y[I][:,None,None]+U*s+V*c-y0); q=np.stack([nd.map_coordinates(o[...,j],(Y-.5,X-.5),order=1,mode='nearest') for j in range(3)],-1)
    col[I]=np.median(q.reshape(len(I),-1,3),1); l=q@W3; a,b=np.median(l[:,:4].reshape(len(I),-1),1),np.median(l[:,5:].reshape(len(I),-1),1); sa[I]=(a-b)/(a+b+1); mu[I]=l.reshape(len(I),-1).std(1)/(l.mean((1,2))+1); aru[I]=True
print('写真から読めた箱',aru.mean(),'色のまん中',np.median(col[aru],0),'両がわの差',np.percentile(abs(sa[aru]),[25,50,75,90]))
np.savez('maps/tate1.npz',B=B,col=col,sa=sa,mu=mu,aru=aru)
