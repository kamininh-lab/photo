# 村と空港のまわりの、家の形（国土地理院ベクトルタイル z16・道の線 z14）と、空中写真（z17、1 点 1.05 m）を取って、手元にためる
import os,sys,math,zlib,numpy as np,requests,pyproj,threading,time
from concurrent.futures import ThreadPoolExecutor as TP
tr=pyproj.Transformer.from_crs(32652,4326,always_xy=True)
def tl(x,y,z): lo,la=tr.transform(np.asarray(x)+509500,np.asarray(y)+3160036-65536); n=2**z; return np.floor((lo+180)/360*n).astype(int),np.floor((1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2*n).astype(int)
H=np.load('maps/mono.npz')['H'][:,:2]; h=np.r_[H,np.array([[60275+a,50614+b] for a in range(-1500,1501,150) for b in range(-1800,1801,150)])]
def masu(z,m):
    S=set()
    for dx in (-m,0,m):
        for dy in (-m,0,m): a,b=tl(h[:,0]+dx,h[:,1]+dy,z); S|=set(zip(a.tolist(),b.tolist()))
    return S
def toru(url,fn,S):
    L=threading.local(); ng=[]; n=[0]
    def f(t):
        p=fn%t
        if os.path.exists(p): return
        if not hasattr(L,'s'): L.s=requests.Session()
        for k in range(4):
            try:
                r=L.s.get(url%t,timeout=30)
                if r.status_code==404: open(p,'wb').close(); ng.append(t); return
                r.raise_for_status(); open(p,'wb').write(r.content); n[0]+=len(r.content); return
            except Exception as e: time.sleep(1.5*(k+1))
        ng.append(t)
    with TP(6) as ex: list(ex.map(f,sorted(S)))
    print(url[-30:],'札',len(S),'無い',len(ng),n[0]>>20,'MB',flush=True)
if __name__=='__main__':
    B='https://cyberjapandata.gsi.go.jp/xyz/'; w=sys.argv[1]
    if w=='ie': toru(B+'optimal_bvmap-v1/16/%d/%d.pbf',"geo/bv/16_%d_%d",masu(16,220))
    if w=='michi':
        a=np.load('maps/a.npz')['sdf']; g=np.argwhere(a[::32,::32]>-300); S=set(zip(*[q.tolist() for q in tl(g[:,1]*512+256,65536-g[:,0]*512-256,14)])); toru(B+'optimal_bvmap-v1/14/%d/%d.pbf',"geo/bv/14_%d_%d",S)
    if w=='p': toru(B+'seamlessphoto/17/%d/%d.jpg',"geo/p17/%d_%d.jpg",masu(17,130))
    if w=='n': print(len(masu(16,220)),len(masu(17,130)))
