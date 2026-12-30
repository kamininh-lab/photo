# area.py : 場所を 1 つにまとめる道具。形 → 光の焼きつけ → 床の高さと壁までの距離 → packs/area_<名>.tpk
import sys, json, numpy as np, numba as nb
import tpk; from kit import *; from scipy.ndimage import distance_transform_edt as EDT, gaussian_filter as GF
@nb.njit(cache=True,parallel=True,fastmath=True)
def march(vox,org,P,D_,L_,step):
    """P から D_ の向きへ L_ m。ふさがっていなければ 1。step = ます目の大きさ"""
    n=len(P); o=np.ones(n,np.float32); nx,ny,nz_=vox.shape
    for k in nb.prange(n):
        x,y,z=(P[k,0]-org[0])/step,(P[k,1]-org[1])/step,(P[k,2]-org[2])/step; dx,dy,dz=D_[k,0],D_[k,1],D_[k,2]; m=int(L_[k]/step*1.6); s=L_[k]/step/max(m,1)
        for i in range(m):
            x+=dx*s; y+=dy*s; z+=dz*s; a,b,c=int(np.floor(x)),int(np.floor(y)),int(np.floor(z))
            if a<0 or b<0 or c<0 or a>=nx or b>=ny or c>=nz_: 
                if b<0 or b>=ny: break
                continue
            if vox[a,b,c]: o[k]=0; break
    return o
class Area:
    """name: 場所の名。模様は castle.png の絵の名"""
    def __init__(s,name,tiles):
        s.name=name; s.T=tiles; s.M={}; s.props=[]; s.lamps=[]; s.head={}; s.walls=[]; s.floor=[]; s.solid=[]; s.nocast=set(); s.spots={}; s.bars={}
    def m(s,mode=0,key=''):
        k=(mode,key); 
        if k not in s.M: s.M[k]=Mesh(s.T)
        return s.M[k]
    def prop(s,id,kind,mode=0,pivot=(0,0,0),axis=(0,1,0),amt=0,speed=1.4,sway=0,start=0,cast=False):
        q=dict(id=id,kind=kind,m=mode,pivot=[float(v) for v in pivot],axis=[float(v) for v in axis],amt=float(amt),speed=float(speed),sway=float(sway),start=float(start),mesh=Mesh(s.T),cast=cast); s.props.append(q); return q['mesh']
    def lamp(s,p,c,r,k=1.,dyn=True,bake=True,on=None): s.lamps.append(dict(p=np.array(p,float),c=np.array(c,float)*k,r=float(r),dyn=dyn,bake=bake,on=on))      # on = この名前の動く部品に、くっついて動く灯
    # ---- 通れる所 ----
    def rect(s,x0,z0,x1,z1,y=0.,y1=None,axis=None):
        """床：高さ y（axis='x'/'z' なら y から y1 への坂）"""
        s.floor.append((x0,z0,x1,z1,y,y if y1 is None else y1,axis))
    def block(s,x0,z0,x1,z1): s.walls.append((min(x0,x1),min(z0,z1),max(x0,x1),max(z0,z1)))
    def disc(s,x,z,r): s.solid.append((x,z,r))
    def poly(s,pts): s.walls.append(np.array(pts,float))
    def spot(s,k,x,z,yaw=0,r=0): s.spots[k]=[round(float(v),3) for v in (x,z,yaw,r)]
    def bar(s,k,ax,az,bx,bz,on=False): s.bars[k]=[ax,az,bx,bz,bool(on)]
    def grid(s,cell=.2,pad=2.):
        F=np.array([f[:4] for f in s.floor]); x0,z0=F[:,[0,2]].min()-pad,F[:,[1,3]].min()-pad; x1,z1=F[:,[0,2]].max()+pad,F[:,[1,3]].max()+pad; W=int(np.ceil((x1-x0)/cell))+1; H=int(np.ceil((z1-z0)/cell))+1; X,Z=np.meshgrid(x0+np.arange(W)*cell,z0+np.arange(H)*cell); ok=np.zeros((H,W),bool); ht=np.zeros((H,W))
        for a,b,c,d,y,y2,ax in s.floor:
            q=(X>=a-1e-6)&(X<=c+1e-6)&(Z>=b-1e-6)&(Z<=d+1e-6); t=0 if ax is None else ((X-a)/(c-a) if ax=='x' else (Z-b)/(d-b)); h=y+(y2-y)*t; ht=np.where(q,h,ht); ok|=q
        for w in s.walls:
            if isinstance(w,tuple): ok&=~((X>=w[0])&(X<=w[2])&(Z>=w[1])&(Z<=w[3]))
            else:
                ins=np.zeros_like(ok); j=len(w)-1
                for i in range(len(w)): (xi,zi),(xj,zj)=w[i],w[j]; c_=((zi>Z)!=(zj>Z))&(X<(xj-xi)*(Z-zi)/(zj-zi+1e-12)+xi); ins^=c_; j=i
                ok&=~ins
        for x,z,r in s.solid: ok&=(X-x)**2+(Z-z)**2>r*r
        sd=(EDT(ok)-EDT(~ok))*cell; i=EDT(~ok,return_indices=True)[1]; ht2=ht[i[0],i[1]]; ht2=np.where(ok,ht,ht2); s.g=dict(w=W,h=H,cell=cell,x0=float(x0),z0=float(z0)); s.ht=ht2; s.sd=sd; s.ok=ok
    # ---- 光 ----
    def bake(s,sky=(.66,.70,1.10),ground=(.18,.18,.32),up=1.,vs=.25,rays=28,aoL=5.,sun=None,low=.12,lampK=2.3,seed=3):
        MS=[(k,)+m.done() for k,m in s.M.items() if m.v]; PR=[q['mesh'].done() for q in s.props]; T=[]
        for (k,A,F) in MS:
            if k[0] in (2,3,4) or k[1] in s.nocast: continue
            T.append(A[F][:,:,:3])
        for q,(A,F) in zip(s.props,PR):
            if q['cast']: T.append(A[F][:,:,:3])
        tri=np.concatenate(T); lo=tri.min((0,1))-1; hi=tri.max((0,1))+1; lo=np.maximum(lo,[-1e9,-4,-1e9]); hi=np.minimum(hi,[1e9,26,1e9]); n=np.ceil((hi-lo)/vs).astype(int); vox=np.zeros(n,np.uint8); vfill(vox,lo,tri,vs); s.vox=(vox,lo,vs)
        rng=np.random.default_rng(seed); g=(1+5**.5)/2; i=np.arange(rays)+.5; ph=np.arccos(1-i/rays); th=2*np.pi*i/g; H=np.stack([np.cos(th)*np.sin(ph),np.cos(ph),np.sin(th)*np.sin(ph)],1); sky=np.array(sky,float); ground=np.array(ground,float)
        def light(P,N,free=False):
            n=len(P); amb=np.zeros((n,3)); lam=np.zeros((n,3)); P0=P+N*vs*1.35; tot=np.zeros(n)
            for h in H:
                d=np.repeat(h[None],n,0); c=(d*N).sum(1); w=np.clip(c,0,1)+.06; v=march(vox,lo.astype(np.float64),P0.astype(np.float64),d.astype(np.float64),np.full(n,aoL,np.float64),float(vs)); amb+=(w*v)[:,None]*sky*(.65+.35*h[1]); tot+=w
            amb/=np.maximum(tot,1e-6)[:,None]; dn=np.clip(-N[:,1]*.5+.5,0,1)[:,None]; amb=amb*(1-.35*dn)+ground*dn*.8+sky*low
            if sun is not None: sd,sc=nz(np.array(sun[0],float)),np.array(sun[1],float); c=np.clip(N@sd,0,1); v=march(vox,lo.astype(np.float64),P0.astype(np.float64),np.repeat(sd[None],n,0),np.full(n,40.),float(vs)); amb+=(c*v)[:,None]*sc
            for l in s.lamps:
                if not l['bake']: continue
                v=l['p']-P; d=np.linalg.norm(v,axis=1); near=d<l['r']
                if not near.any(): continue
                q=np.where(near)[0]; dv=v[q]/np.maximum(d[q],1e-3)[:,None]; L=np.maximum(d[q]-vs*2.6,0.01); vis=np.zeros(len(q))
                for j in (0,1,2): off=[(0,0,0),(.18,.10,.1),(-.12,-.08,-.16)][j]; e=l['p']+np.array(off)-P0[q]; de=np.linalg.norm(e,axis=1); vis+=march(vox,lo.astype(np.float64),P0[q].astype(np.float64),e/np.maximum(de,1e-3)[:,None],np.maximum(de-vs*2.2,.01),float(vs))/3
                a=np.clip(1-d[q]/l['r'],0,1); c=np.clip((dv*N[q]).sum(1),0,1)*.78+.22; lam[q]+=(a*a*c*(.10+.90*vis))[:,None]*l['c']*lampK
            mx=lam.max(1,keepdims=True); lam=np.where(mx>1e-4,lam*((1-np.exp(-mx*.85))/np.maximum(mx,1e-4)),0); return amb,lam
        out=[]
        for A in [a for _,a,_ in MS]+[a for a,_ in PR]:
            P,N=A[:,:3],nz(A[:,3:6]); amb,lam=light(P,N); out.append((amb,lam))
        s.L=out; s.MS=MS; s.PR=PR; s.light=light
    def write(s,look,fog,sky,path=None,chunk=24.,pcell=1.):
        s.grid() if not hasattr(s,'g') else None; V=[]; F=[]; nv=ni=0; ch=[]; pr=[]; L=iter(s.L); enc=lambda A,am,la: (lambda la: np.concatenate([A[:,:3],A[:,3:6],A[:,10:12],np.clip(am*A[:,6:9]/2,0,1),A[:,12:13]*0+A[:,15:16],np.clip(la*A[:,6:9]/2,0,1),A[:,13:14]],1))(np.maximum(la,A[:,15:16]*1.05))
        for (k,A,f) in s.MS:
            am,la=next(L); B=enc(A,am,la); ctr=A[f][:,:,[0,2]].mean(1); c=np.floor(ctr/chunk).astype(int) if k[0]!=2 and not str(k[1]).startswith('far') else np.zeros((len(f),2),int)
            for u in np.unique(c,axis=0):
                g=f[(c==u).all(1)]; w,g2=np.unique(g,return_inverse=True); V.append(B[w]); F.append(g2.reshape(-1)+nv); ch.append(dict(v=[nv,len(w)],i=[ni,g.size],m=k[0])); nv+=len(w); ni+=g.size
        for q,(A,f) in zip(s.props,s.PR): am,la=next(L); V.append(enc(A,am,la)); F.append(f.reshape(-1)+nv); d={k:v for k,v in q.items() if k not in('mesh','cast')}; d.update(v=[nv,len(A)],i=[ni,f.size]); pr.append(d); nv+=len(A); ni+=f.size
        V=np.concatenate(V); F=np.concatenate(F); g=s.g; pw=int(np.ceil(g['w']*g['cell']/pcell))+1; ph=int(np.ceil(g['h']*g['cell']/pcell))+1; X,Z=np.meshgrid(g['x0']+np.arange(pw)*pcell,g['z0']+np.arange(ph)*pcell); hi=lambda a,x,z: a[np.clip(((z-g['z0'])/g['cell']).round().astype(int),0,g['h']-1),np.clip(((x-g['x0'])/g['cell']).round().astype(int),0,g['w']-1)]; Y=hi(s.ht,X,Z)+1.1; P=np.stack([X,Y,Z],-1).reshape(-1,3); q=np.zeros((len(P),3))
        for n in ([0,1.,0],[.8,.3,0],[-.8,.3,0],[0,.3,.8],[0,.3,-.8]): am,la=s.light(P-nz(np.array(n))*.3,np.repeat(nz(np.array(n,float))[None],len(P),0)); q+=(am+la)/5
        s.pr=q
        H=dict(s.head,name=s.name,grid=s.g,spots=s.spots,bars=s.bars,chunks=ch,props=pr,lamps=[[round(float(v),3) for v in (*l['p'],*l['c'],l['r'])]+([l['on']] if l.get('on') else []) for l in s.lamps if l['dyn']],probe=dict(w=pw,h=ph,x0=g['x0'],z0=g['z0'],cell=pcell),fog=fog,sky=sky,look=look); K=tpk.Pack(**H)
        K.quant('vp',V[:,0:3],'i16') if np.abs(V[:,:3]).max()<120 else K.add('vp',V[:,0:3],'f32'); K.add('vn',np.concatenate([np.round(nz(V[:,3:6])*127),V[:,:1]*0],1),'i8'); K.quant('vu',V[:,6:8],'u16'); K.add('va',np.round(V[:,8:12]*255),'u8'); K.add('vl',np.round(V[:,12:16]*255),'u8'); K.add('ix',F,'u32'); K.add('pr',np.clip(q,0,2),'u8',1/127.); K.quant('ht',s.ht,'i16'); K.add('sd',np.clip(s.sd,-3,6),'i16',.02)
        p=path or f'{tpk.PACKS}area_{s.name}.tpk'; n=K.write(p); import gzip; print(s.name,'tri',len(F)//3,'v',len(V),'chunks',len(ch),'props',len(pr),'lamps',len(s.lamps),'bytes',n,'gz',len(gzip.compress(open(p,'rb').read(),6)),'grid',s.g['w'],s.g['h'])
@nb.njit(cache=True)
def vfill(vox,lo,tri,vs):
    nx,ny,nz_=vox.shape
    for t in range(len(tri)):
        a,b,c=tri[t,0],tri[t,1],tri[t,2]; e=max(np.sqrt(((b-a)**2).sum()),np.sqrt(((c-a)**2).sum()),np.sqrt(((c-b)**2).sum())); n=min(int(e/vs*1.7)+1,900)
        for i in range(n+1):
            for j in range(n+1-i):
                u,v=i/n,j/n; x=(a[0]+(b[0]-a[0])*u+(c[0]-a[0])*v-lo[0])/vs; y=(a[1]+(b[1]-a[1])*u+(c[1]-a[1])*v-lo[1])/vs; z=(a[2]+(b[2]-a[2])*u+(c[2]-a[2])*v-lo[2])/vs; p,q,r=int(np.floor(x)),int(np.floor(y)),int(np.floor(z))
                if 0<=p<nx and 0<=q<ny and 0<=r<nz_: vox[p,q,r]=1
