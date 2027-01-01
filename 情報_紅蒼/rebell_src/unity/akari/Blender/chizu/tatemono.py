# 本物の家の形（国土地理院ベクトルタイル z16 の建物）を、向きのある箱に分け、屋根の色と形を空中写真（z17）から読む → maps/tate.npz
import sys,os,glob,math,io,numpy as np,pyproj,shapely
from shapely import STRtree
from PIL import Image
from concurrent.futures import ProcessPoolExecutor as PP
sys.path.insert(0,'geo'); from bv import layers,rings
T2=pyproj.Transformer.from_crs(4326,32652,always_xy=True); T1=pyproj.Transformer.from_crs(32652,4326,always_xy=True)
def sekai(X,Y,z):      # 札の番地（小数）→ 世界の m
    n=2**z; lo=np.asarray(X)/n*360-180; la=np.degrees(np.arctan(np.sinh(math.pi*(1-2*np.asarray(Y)/n)))); x,y=T2.transform(lo,la); return x-509500,y-(3160036-65536)
def yomu(p):
    b=open(p,'rb').read(); O=[]
    if not b: return O
    tx,ty=map(int,os.path.basename(p).split('_')[1:]); L=layers(b)
    if 'BldA' not in L: return O
    ex,F=L['BldA']
    for t,a,g in F:
        for r in rings(g):
            if len(r)<3: continue
            q=np.array(r,float); s=sum(q[i-1,0]*q[i,1]-q[i,0]*q[i-1,1] for i in range(len(q)))
            if s<=0: continue      # 穴
            fu=(q.min()<=0) or (q.max()>=ex); x,y=sekai(tx+q[:,0]/ex,ty+q[:,1]/ex,16); O.append((a.get('vt_code',3101),fu,np.stack([x,y],1)))
    return O
def hako(P):      # 多角形を、向きのある箱（3 つまで）に
    g=shapely.Polygon(P)
    if not g.is_valid: g=g.buffer(0)
    if g.is_empty or g.area<7: return []
    if g.geom_type!='Polygon': g=max(g.geoms,key=lambda q:q.area)
    q=np.array(g.exterior.coords); e=np.diff(q,axis=0); l=np.hypot(*e.T); an=np.arctan2(e[:,1],e[:,0])%(math.pi/2); w=l*l; k=np.angle((w*np.exp(4j*an)).sum())/4; c,s=math.cos(k),math.sin(k); R=np.array([[c,s],[-s,c]]); p=q@R.T; lo,hi=p.min(0),p.max(0); wh=hi-lo
    if g.area/(wh[0]*wh[1]+1e-6)>.86: B=[(lo[0],lo[1],hi[0],hi[1])]
    else:
        st=max(.5,wh.max()/90); nx,ny=max(1,int(math.ceil(wh[0]/st))),max(1,int(math.ceil(wh[1]/st))); xs,ys=lo[0]+(np.arange(nx)+.5)*wh[0]/nx,lo[1]+(np.arange(ny)+.5)*wh[1]/ny; X,Y=np.meshgrid(xs,ys); M=shapely.contains_xy(shapely.Polygon(p),X,Y); tot=M.sum(); B=[]; M0=M.copy()
        while len(B)<(3 if g.area<400 else 5):
            # 一番大きい長方形
            h=np.zeros(nx,int); best=(0,)
            for j in range(ny):
                h=np.where(M[j],h+1,0); stc=[]
                for i in range(nx+1):
                    v=h[i] if i<nx else 0; st0=i
                    while stc and stc[-1][1]>v:
                        i0,hh=stc.pop(); a=hh*(i-i0)
                        if a>best[0]: best=(a,i0,j-hh+1,i,j+1)
                        st0=i0
                    if not stc or stc[-1][1]<v: stc.append((st0,v))
            a=best[0]; dx,dy=wh[0]/nx,wh[1]/ny
            if a*dx*dy<7 or a<tot*.08 and B: break
            _,i0,j0,i1,j1=best; M[j0:j1,i0:i1]=False
            if min((i1-i0)*dx,(j1-j0)*dy)<1.9: continue
            # 前の箱へ少しもぐらせて、屋根をつなげる
            if B:
                for _ in range(int(2.0/min(dx,dy))):
                    if i0>0 and M0[j0:j1,i0-1].mean()>.95: i0-=1
                    if i1<nx and M0[j0:j1,i1].mean()>.95: i1+=1
                    if j0>0 and M0[j0-1,i0:i1].mean()>.95: j0-=1
                    if j1<ny and M0[j1,i0:i1].mean()>.95: j1+=1
            B.append((lo[0]+i0*dx,lo[1]+j0*dy,lo[0]+i1*dx,lo[1]+j1*dy))
            if M.sum()<tot*.07: break
    O=[]
    for x0,y0,x1,y1 in B:
        a,b=x1-x0,y1-y0; m=np.array([(x0+x1)/2,(y0+y1)/2])@R; O.append((m[0],m[1],a,b,k%math.pi) if a>=b else (m[0],m[1],b,a,(k+math.pi/2)%math.pi))
    return O
def hako_(a): return [(a[0],i)+b for i,b in enumerate(hako(a[1]))]
if __name__=='__main__':
    F=sorted(glob.glob('geo/bv/16_*'))
    with PP(4) as ex: A=[q for r in ex.map(yomu,F,chunksize=40) for q in r]
    na=[(c,p) for c,f,p in A if not f]; fu=[(c,shapely.Polygon(p).buffer(.06)) for c,f,p in A if f]; print('家の形',len(A),'札のふちで切れた物',len(fu))
    for c in {c for c,_ in fu}:
        u=shapely.union_all([g for k,g in fu if k==c])
        for g in (u.geoms if hasattr(u,'geoms') else [u]): na.append((c,np.array(g.buffer(-.06).exterior.coords)[:-1] if g.buffer(-.06).geom_type=='Polygon' and not g.buffer(-.06).is_empty else np.array(g.exterior.coords)[:-1]))
    # 同じ家が二つの札に出る分をのぞく
    G=[shapely.Polygon(p) for _,p in na]; key={}; 
    for i,g in enumerate(G): c=g.centroid; key.setdefault((round(c.x),round(c.y),round(g.area)),i)
    na=[na[i] for i in key.values()]; print('まとめた家',len(na))
    with PP(4) as ex: R=list(ex.map(hako_,na,chunksize=300))
    B=np.array([(i,)+b for i,r in enumerate(R) for b in r]); print('箱',len(B),'一つの家に',np.bincount(np.bincount(B[:,0].astype(int)))[:7]); np.savez('maps/tate0.npz',B=B)      # 家番号, 種類, 箱番号, x, y, 長さ, 幅, 向き
