# kit.py : 霊と城の形を作る道具。座標は Unity と同じ（x 右, y 上, z 前。前から見て時計まわりが表 = (b-a)×(c-a) が外むき）
import numpy as np, json
def nz(v): v=np.asarray(v,float); return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
def rx(a): c,s=np.cos(a),np.sin(a); return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def ry(a): c,s=np.cos(a),np.sin(a); return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def rz(a): c,s=np.cos(a),np.sin(a); return np.array([[c,-s,0],[s,c,0],[0,0,1]])
D=np.pi/180
class Mesh:
    """面をためる。1 つの点 = 位置3 法線3 色4 絵2 骨1 ゆれ1 すそ1 予備1"""
    def __init__(s,tiles): s.T=tiles; s.v=[]; s.f=[]; s.n=0
    def uv(s,tile,u,v):
        a=s.T[tile]; return np.stack([a[0]+(a[2]-a[0])*np.clip(u,0,1),a[1]+(a[3]-a[1])*np.clip(v,0,1)],-1)
    def raw(s,P,N,uv,F,col=(1,1,1),lb=.5,bone=0,sway=0,mist=0,ex=0):
        P=np.asarray(P,float).reshape(-1,3); n=len(P); A=np.zeros((n,16)); A[:,0:3]=P; A[:,3:6]=N; c=np.asarray(col,float); A[:,6:9]=c if c.ndim==1 else c.reshape(-1,3); A[:,9]=np.asarray(lb).reshape(-1) if np.ndim(lb) else lb; A[:,10:12]=uv
        for i,q in ((12,bone),(13,sway),(14,mist),(15,ex)): A[:,i]=np.asarray(q).reshape(-1) if np.ndim(q) else q
        s.v.append(A); s.f.append(np.asarray(F).reshape(-1,3)+s.n); s.n+=n
    def grid(s,G,tile,rep=1,vr=(0,1),ur=(0,1),closed=False,col=(1,1,1),lb=.5,bone=0,sway=0,mist=0,ex=0,flip=False,N=None,out=None):
        """G[行][列] の点から面を作る。行 = 縦（v）。rep = 横に絵を何回くり返すか。1 行ごとの値（色・骨など）も書ける"""
        G=np.asarray(G,float); R,C=G.shape[:2]
        if N is None:
            du=np.roll(G,-1,1)-np.roll(G,1,1) if closed else np.gradient(G,axis=1); dv=np.gradient(G,axis=0); N=np.cross(du,dv); bad=np.linalg.norm(N,axis=-1)<1e-9
            if bad.any(): N[bad]=np.cross(du,dv).mean((0,1))+1e-9
            N=nz(N)
            if out is None and closed: ctr=G.mean(1,keepdims=True); out=np.sign((N*(G-ctr)).sum())
            elif out is not None and np.ndim(out): out=np.sign((N*np.asarray(out)).sum())
            if out is not None and out<0: N=-N
        if flip: N=-N
        nq=C if closed else C-1; j0=np.arange(nq); j1=(j0+1)%C; u0=(j0*rep/nq)%1.; u1=u0+rep/nq; u1=np.where(u1>1+1e-6,1,u1); V=np.linspace(vr[0],vr[1],R) if np.ndim(vr)==1 and len(vr)==2 else np.asarray(vr,float)
        def per(a):
            a=np.asarray(a,float)
            if a.ndim==0: return np.full((R,C),float(a))
            if a.ndim==1 and len(a)==R: return np.repeat(a[:,None],C,1)
            return a
        cc=np.asarray(col,float); cc=np.broadcast_to(cc,(R,C,3)) if cc.ndim==1 else (np.repeat(cc[:,None],C,1) if cc.ndim==2 else cc)
        Q=[per(q) for q in (lb,bone,sway,mist,ex)]
        i=np.repeat(np.arange(R-1),nq); a=np.tile(j0,R-1); b=np.tile(j1,R-1); ua=np.tile(u0,R-1); ub=np.tile(u1,R-1); uu=lambda t: ur[0]+(ur[1]-ur[0])*t
        I=np.stack([i,i,i+1,i+1],1).ravel(); J=np.stack([a,b,b,a],1).ravel(); U=np.stack([ua,ub,ub,ua],1).ravel(); P=G[I,J]; Nn=N[I,J]; k=np.arange(len(i))*4
        F=np.concatenate([np.stack([k,k+1,k+2],1),np.stack([k,k+2,k+3],1)]); g=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); m=(Nn[F[:,0]]+Nn[F[:,1]]+Nn[F[:,2]]); w=(g*m).sum(1)<0; F[w]=F[w][:,::-1]; F=F[np.linalg.norm(g,axis=1)>1e-10]
        s.raw(P,Nn,s.uv(tile,uu(U),V[I]),F,cc[I,J],Q[0][I,J],Q[1][I,J],Q[2][I,J],Q[3][I,J],Q[4][I,J])
    def fan(s,ring,c,tile,col=(1,1,1),lb=.5,bone=0,sway=0,mist=0,up=None,uvr=.5,ex=0):
        """輪にふたをする"""
        ring=np.asarray(ring,float); n=len(ring); c=np.asarray(c,float); N=nz(np.cross(np.roll(ring,-1,0)-c,ring-c).sum(0)); 
        if up is not None and (N*np.asarray(up)).sum()<0: N=-N
        P=np.concatenate([ring,c[None]]); a=np.arange(n)/n*2*np.pi; uv=s.uv(tile,np.append(.5+uvr*np.cos(a),.5),np.append(.5+uvr*np.sin(a),.5)); F=np.stack([np.arange(n),(np.arange(n)+1)%n,np.full(n,n)],1); g=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); w=(g*N).sum(1)<0; F[w]=F[w][:,::-1]; s.raw(P,np.repeat(N[None],n+1,0),uv,F,col,lb,bone,sway,mist,ex)
    def box(s,c,size,tile,R=None,col=(1,1,1),lb=.5,bone=0,sway=0,mist=0,uvb=None,taper=None,faces=None,ex=0):
        """箱。size = 全体の長さ。taper=(x,z) は上の面の大きさの割合"""
        c=np.asarray(c,float); h=np.asarray(size,float)/2; R=np.eye(3) if R is None else R; t=taper or (1,1)
        for ax in range(3):
            for sg in (-1,1):
                if faces is not None and (ax,sg) not in faces: continue
                u=(ax+1)%3; v=(ax+2)%3; Q=[]
                for a,b in ((-1,-1),(1,-1),(1,1),(-1,1)): p=np.zeros(3); p[ax]=sg; p[u]=a; p[v]=b; Q.append(p)
                Q=np.array(Q); q=Q*h; top=Q[:,1]>0; q[top,0]*=t[0]; q[top,2]*=t[1]; N=np.cross(q[1]-q[0],q[2]-q[0]); 
                if N[ax]*sg<0: N=-N
                N=nz(N); F=np.array([[0,1,2],[0,2,3]]); 
                if (np.cross(q[1]-q[0],q[2]-q[0])*N).sum()<0: F=F[:,::-1]
                # 絵は、立っている面では縦が上になるように
                iu=u if u!=1 else v; iv=1 if ax!=1 else 2
                if ax==1: iu=0
                uu=(Q[:,iu]+1)/2; vv=(Q[:,iv]+1)/2; uvt=s.uv(tile,uu,vv) if uvb is None else s.uv(tile,uvb[0]+(uvb[2]-uvb[0])*uu,uvb[1]+(uvb[3]-uvb[1])*vv); s.raw(q@R.T+c,np.repeat((R@N)[None],4,0),uvt,F,col,lb,bone,sway,mist,ex)
    def tube(s,path,r,n,tile,rep=1,vr=(0,1),up=(0,1,0),sq=1,caps=True,ph=0,**k):
        """道にそった管。r = 半径（1 つか、点ごと）。sq = 上むきのつぶし"""
        P=np.asarray(path,float); m=len(P); r=np.broadcast_to(np.asarray(r,float),(m,)) ; T=nz(np.gradient(P,axis=0)); U=np.asarray(up,float); G=[]
        for i in range(m):
            u=U-T[i]*(U*T[i]).sum(); u=nz(u) if np.linalg.norm(u)>1e-3 else nz(np.cross(T[i],[1,.1,.2])); w=np.cross(T[i],u); a=np.arange(n)/n*2*np.pi+ph; G.append(P[i]+r[i]*(np.cos(a)[:,None]*w+np.sin(a)[:,None]*u*sq)); U=u
        G=np.array(G); s.grid(G,tile,rep,vr,closed=True,**k)
        if caps:
            pick=lambda q,i:(np.asarray(q)[i] if np.ndim(q) and len(np.asarray(q))==m else q); kk={a:b for a,b in k.items() if a in('col','lb','bone','sway','mist','ex')}
            if r[0]>1e-3: s.fan(G[0],P[0],tile,up=-T[0],**{a:(pick(b,0) if a!='col' or np.ndim(b)==2 else b) for a,b in kk.items()})
            if r[-1]>1e-3: s.fan(G[-1],P[-1],tile,up=T[-1],**{a:(pick(b,-1) if a!='col' or np.ndim(b)==2 else b) for a,b in kk.items()})
        return G
    def ball(s,c,r,n,m,tile,vr=(0,1),lat=(0,1),rep=1,R=None,**k):
        r=np.broadcast_to(np.asarray(r,float),(3,)); G=[]
        for i in range(m+1):
            t=np.pi*(lat[0]+(lat[1]-lat[0])*i/m)-np.pi/2; a=np.arange(n)/n*2*np.pi; G.append(np.stack([np.cos(t)*np.sin(a)*r[0],np.full(n,np.sin(t)*r[1]),np.cos(t)*np.cos(a)*r[2]],-1))
        G=np.array(G); N=nz(G/(r*r)); 
        if R is not None: G=G@R.T; N=N@R.T
        s.grid(G+np.asarray(c,float),tile,rep,vr,closed=True,N=N,**k)
    def done(s,weld=True):
        A=np.concatenate(s.v); F=np.concatenate(s.f)
        if weld:
            K=np.concatenate([np.round(A[:,0:3]*2e4),np.round(A[:,3:6]*60),np.round(A[:,6:10]*255),np.round(A[:,10:12]*8192),np.round(A[:,12:13]),np.round(A[:,13:16]*255)],1).astype(np.int64); _,i,inv=np.unique(K,axis=0,return_index=True,return_inverse=True); inv=inv.reshape(-1); A=A[i]; F=inv[F]; F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]
        return A,F
