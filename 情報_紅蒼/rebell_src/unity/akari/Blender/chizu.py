# 成績と計器に使う、島の小さな地図（岸の線・集落の点・山のかげ）→ akari/chizu.js
import numpy as np, json, io, base64
from PIL import Image
from scipy import ndimage as nd
a=np.load('maps/a.npz'); s=a['sdf']; h=a['h']; N=1024
q=nd.zoom(s.reshape(1024,4,1024,4).mean((1,3)),1,order=1)
def contours(q):      # 0 の線をたどる（マーチングスクエア）
    S={};H,W=q.shape;b=q>0
    k=b[:-1,:-1]*1+b[:-1,1:]*2+b[1:,1:]*4+b[1:,:-1]*8
    def e(y,x,n):      # 辺の上の点（0 上 1 右 2 下 3 左）
        a,c={0:((y,x),(y,x+1)),1:((y,x+1),(y+1,x+1)),2:((y+1,x),(y+1,x+1)),3:((y,x),(y+1,x))}[n]; u=q[a]/(q[a]-q[c]); return ('%d_%d'%a+('h' if n in(0,2) else 'v'),(a[0]+(c[0]-a[0])*u,a[1]+(c[1]-a[1])*u))
    T={1:[(3,0)],2:[(0,1)],3:[(3,1)],4:[(1,2)],5:[(3,0),(1,2)],6:[(0,2)],7:[(3,2)],8:[(2,3)],9:[(2,0)],10:[(0,1),(2,3)],11:[(2,1)],12:[(1,3)],13:[(1,0)],14:[(0,3)]}
    P={}
    for y,x in zip(*np.nonzero((k>0)&(k<15))):
        for m,n in T[int(k[y,x])]:
            a,pa=e(y,x,m);c,pc=e(y,x,n);P[a]=pa;P[c]=pc;S[a]=c
    O=[]
    while S:
        a=s0=next(iter(S));L=[P[a]]
        while a in S: a=S.pop(a);L.append(P[a])
        O.append(np.array(L))
    return O
C=contours(q)
def rdp(P,e):
    if len(P)<3: return P
    a,b=P[0],P[-1]; d=b-a; L=np.hypot(*d); k=np.abs(d[0]*(P[:,1]-a[1])-d[1]*(P[:,0]-a[0]))/L if L>1e-6 else np.hypot(*(P-a).T); i=int(k.argmax())
    return np.vstack([rdp(P[:i+1],e)[:-1],rdp(P[i:],e)]) if k[i]>e else np.array([a,b])
D='';n=0
for c in C:
    ar=abs(np.sum(c[:-1,0]*c[1:,1]-c[1:,0]*c[:-1,1]))/2
    if ar<5 or len(c)<8: continue
    m=len(c)//2; P=np.vstack([rdp(c[:m+1],.55)[:-1],rdp(c[m:],.55)]); P=(P+.5)/1024*1000; n+=len(P); D+='M'+'L'.join('%g %g'%(round(x,1),round(y,1)) for y,x in P[:-1])+'Z'
m=[];
for l in open('pack/basho.txt',encoding='utf-8'):
    w=l.rstrip('\n').split(' ')
    if w[0]=='m': m.append([w[6] if len(w)>6 and w[6]!='-' else '',round(float(w[1])/65.536),1000-round(float(w[2])/65.536),round(float(w[5]))])
H=h.reshape(1024,4,1024,4).mean((1,3)); gy,gx=np.gradient(H,64.); sh=np.clip(.5+(-gx*.7+gy*.7)*1.5,0,1); al=np.clip(q/40,0,1); im=np.dstack([sh*255]*3+[al*255]).astype(np.uint8)
b=io.BytesIO(); Image.fromarray(im).resize((720,720),Image.LANCZOS).save(b,'WEBP',quality=60,alpha_quality=60); 
open('akari/chizu.js','w',encoding='utf-8').write('// 島の小さな地図（bl/chizu.py が作る。手で直さない）。1000×1000、上が北。MURA = [名, 左から, 上から, 家の多さ]（Unity の集落と同じ並び）\n(function (G) { var T = G.AKARI = G.AKARI || {}; T.KISHI = '+json.dumps(D)+';\nT.MURA = '+json.dumps(m,ensure_ascii=False,separators=(',',':'))+';\nT.YAMA = "data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()+'"; })(window);\n')
print(n,len(D),len(b.getvalue()),len(m),[x for x in m if not x[0]][:5])
Image.fromarray(im).save('/tmp/yama.png')
