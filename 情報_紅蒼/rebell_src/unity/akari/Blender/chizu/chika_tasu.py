# 空の道ぞいの、森でない所（畑・川原・空き地・村はずれ）にも、1 点 1 m の写真の札を足す。足りない空中写真（国土地理院 seamlessphoto z17）は、先にとる
# chika_tasu.py kazu … 数だけ / toru … 写真をとる / tukuru … 札を作って pack/chika.bin に足す
import sys,os; A_=sys.argv[1:]; sys.argv=['x']; sys.path.insert(0,'geo')
import numpy as np, struct, math, io, time
from concurrent.futures import ProcessPoolExecutor as PP, ThreadPoolExecutor as TP
def yomu(p):
    b=open(p,'rb').read(); n=struct.unpack('<I',b[:4])[0]; D={}
    for i in range(n): k,a,l=struct.unpack('<III',b[4+i*12:16+i*12]); D[k]=b[a:a+l]
    return D
def erabu(D):
    z=np.load('maps/masu2.npz'); hi,ri=z['hi'][::-1],z['ri'][::-1]; J,I=np.mgrid[0:128,0:128]; X,Z=(I+.5)*512,(J+.5)*512; A=np.array([21250,21900.]); B=np.array([60275,50614.]); E=B-A; t=np.clip(((X-A[0])*E[0]+(Z-A[1])*E[1])/(E@E),0,1); d=np.hypot(X-A[0]-t*E[0],Z-A[1]-t*E[1]); H=np.zeros((128,128),bool)
    for k in D: H[k//128,k%128]=1
    m=(ri>.05)&~H&(Z>14000)&(((d<9000)&(hi>.05))|((d<15000)&(hi>.08)))
    for x,z_ in ((30818,30884),(31400,31400),(30900,31900),(31900,31900)):      # マングローブの谷
        for a in (-1,0,1):
            for b in (-1,0,1):
                i,j=int(x//512)+a,int(z_//512)+b
                if not H[j,i] and ri[j,i]>.05: m[j,i]=1
    return [(int(i),int(j)) for j,i in np.argwhere(m)]
def iru(T):      # いる z17 の札
    import jimen as J; S=set(); Z=2**17*256
    for i,j in T:
        g=np.linspace(-232,744,9); X,Y=np.meshgrid(i*512+g,j*512+g); lo,la=J.tr.transform(X+509500,Y+3160036-65536); u=(np.asarray(lo)+180)/360*Z-.5; v=(1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2*Z-.5
        S|={(a,b) for a in range(int(u.min())//256,int(u.max()+1)//256+1) for b in range(int(v.min())//256,int(v.max()+1)//256+1)}
    return sorted(s for s in S if not os.path.exists('geo/p17/%d_%d.jpg'%s))
def ck(t): import chika as C; k,o,ok=C.fuda(t); os.makedirs('/tmp/chika',exist_ok=True); np.save(f'/tmp/chika/{k}.npy',o); return k,C.nuru((k,45))[1],ok
if __name__=='__main__':
    D=yomu('pack/chika.bin'); T=erabu(D); N=iru(T); print('足す札',len(T),'とる写真',len(N))
    if A_[0]=='toru':
        import requests; s=requests.Session(); t0=time.time(); ng=[]
        def f(t):
            for q in range(3):
                try: r=s.get('https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/17/%d/%d.jpg'%t,timeout=20); break
                except Exception: time.sleep(1+q); r=None
            if r is not None and r.ok: open('geo/p17/%d_%d.jpg'%t,'wb').write(r.content)
            elif r is not None and r.status_code==404: open('geo/p17/%d_%d.jpg'%t,'wb').close()
            else: ng.append(t)
        with TP(6) as ex: list(ex.map(f,N))
        print('とった',len(N)-len(ng),'だめ',len(ng),round(time.time()-t0),'秒')
    if A_[0]=='tukuru':
        t0=time.time()
        with PP(4) as ex: R=list(ex.map(ck,T,chunksize=3))
        for k,b,ok in R:
            if ok>.97: D[k]=b
        h=struct.pack('<I',len(D)); o=4+len(D)*12; L=sorted(D.items())
        for k,b in L: h+=struct.pack('<III',k,o,len(b)); o+=len(b)
        open('pack/chika.bin','wb').write(h+b''.join(b for _,b in L)); print('札',len(D),'足した',sum(r[2]>.97 for r in R),'写真の足りない札',sum(r[2]<=.97 for r in R),os.path.getsize('pack/chika.bin'),'バイト',round(time.time()-t0),'秒')
