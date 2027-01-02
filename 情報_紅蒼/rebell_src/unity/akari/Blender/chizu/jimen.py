# 島ぜんたいの地面の写真（国土地理院の空中写真、1 点 4 m か 8 m）を、2,048 m ごとの札にする → pack/jimen.bin
# 大きな色あいは衛星（riku.jpg・soko.jpg）にそろえ、写真からは、こまかい模様だけをもらう。写真の雲は、ほかの森の模様でうめる
import numpy as np, pyproj, math, io, struct, sys, os
from PIL import Image
from scipy import ndimage as nd
from concurrent.futures import ProcessPoolExecutor as PP
Image.MAX_IMAGE_PIXELS=None
import kumi as KU
if not os.path.exists('geo/photo15.npy'): q=np.load('geo/photo15.npz'); np.save('geo/photo15.npy',q['M']); open('geo/photo15.txt','w').write('%d %d'%(q['x0'],q['y0']))
P=np.load('geo/photo15.npy',mmap_mode='r'); PX,PY=map(int,open('geo/photo15.txt').read().split()); tr=pyproj.Transformer.from_crs(32652,4326,always_xy=True)
a=np.load('maps/a.npz'); SD=a['sdf'].astype(np.float32); C=np.load('maps/col.npz'); FO=C['fo'].astype(np.float32)/255; RI=np.array(Image.open('pack/riku.jpg')).astype(np.float32); SO=np.array(Image.open('pack/soko.jpg').resize((4096,4096),Image.BICUBIC)).astype(np.float32); AS=np.array(Image.open('maps/asa0.png').resize((4096,4096),Image.BILINEAR)).astype(np.float32)/255
S=4; N=512; PAD=96; L=N*S       # 札の細かさ（4 m）
def up(A,x0,y0,n,o=1):          # 16 m の絵（北が上）から、世界の (x0,y0) を南西の角とする n 点（4 m）の絵を、北を上にして
    X=(x0+(np.arange(n)+.5)*S)/16-.5; Y=(65536-(y0+(n-np.arange(n)-.5)*S))/16-.5; x1,x2=int(X[0])-3,int(X[-1])+5; y1,y2=int(Y[0])-3,int(Y[-1])+5; A=np.asarray(A[max(0,y1):y2,max(0,x1):x2]); G=np.meshgrid(Y-max(0,y1),X-max(0,x1),indexing='ij')
    return nd.map_coordinates(A,G,order=o,mode='nearest') if A.ndim==2 else np.stack([nd.map_coordinates(A[...,c],G,order=o,mode='nearest') for c in range(3)],-1)
def photo(x0,y0,n):
    k=17; g=np.linspace(0,n,k); X,Y=np.meshgrid(x0+g*S,y0+(n-g)*S); lo,la=tr.transform(X+509500,Y+3160036-65536); z=2**15*256; u=(lo+180)/360*z-PX*256-.5; v=(1-np.arcsinh(np.tan(np.radians(la)))/math.pi)/2*z-PY*256-.5
    t=(np.arange(n)+.5)/n*(k-1); G=np.meshgrid(t,t,indexing='ij'); U=nd.map_coordinates(u,G,order=1); V=nd.map_coordinates(v,G,order=1); i0,i1,j0,j1=int(V.min())-2,int(V.max())+3,int(U.min())-2,int(U.max())+3
    if i1<0 or j1<0 or i0>=P.shape[0] or j0>=P.shape[1]: return None
    i0,j0=max(i0,0),max(j0,0); A=np.asarray(P[i0:i1,j0:j1]).astype(np.float32); return KU.naosu(np.stack([nd.map_coordinates(A[...,c],(V-i0,U-j0),order=1,mode='nearest') for c in range(3)],-1),U,V,up(SD,x0,y0,n))
W3=np.array([.3,.6,.1],np.float32)
def detail(f,m,sg=13):          # まわりとの差（明るさは比、色は差）。m = 使ってよい所
    w=nd.gaussian_filter(m.astype(np.float32),sg)+1e-3; B=np.stack([nd.gaussian_filter(f[...,c]*m,sg)/w for c in range(3)],-1); l=f@W3; lb=B@W3; r=l/np.maximum(lb,8)-1; c=(f-B)-(l-lb)[...,None]; s=np.sqrt(nd.gaussian_filter(r*r*m,sg*1.6)/(nd.gaussian_filter(m.astype(np.float32),sg*1.6)+1e-3)); return r,c,s,lb
# 雲のうめ草：きれいな森の模様（中央の山）
def ume():
    f=photo(31000,27500,N+2*PAD); r,c,s,_=detail(f,np.ones(f.shape[:2])); return np.clip(r/np.maximum(s,.02),-3.2,3.2)
UM=None
def fuda(t):
    global UM
    if UM is None: UM=ume()
    i,j=t; n=N+2*PAD; x0,y0=i*L-PAD*S,j*L-PAD*S; sd=up(SD,x0,y0,n); ash=up(AS,x0,y0,n); q=(slice(PAD,-PAD),)*2
    if not ((sd[q]>-4).any() or (ash[q]>.10).any()): return None
    f=photo(x0,y0,n); ri=up(RI,x0,y0,n,1); so=up(SO,x0,y0,n,1); fo=up(FO,x0,y0,n); land=sd>0; w_=nd.gaussian_filter(land*1.0,7)+1e-3; ri=np.where((sd>0)[...,None],np.stack([nd.gaussian_filter(ri[...,c]*land,7)/w_ for c in range(3)],-1),ri)
    if f is None: f=np.full((n,n,3),0,np.float32)
    nai=nd.binary_dilation(f.sum(-1)<12,iterations=3); lum=f@W3
    # 雲と雲の影
    kumo=nd.gaussian_filter(((nd.gaussian_filter(lum,3)>128)&(fo>.55)&(sd>40)).astype(np.float32),5); kumo=np.clip(kumo*3,0,1); m=land&~nai&(kumo<.3)
    r,c,s,lb=detail(f,m.astype(np.float32)); tg=.155; rn=np.clip(r/np.maximum(s,.03),-3.2,3.2); g=np.clip(np.maximum(kumo,nai*1.0),0,1); rn=rn*(1-g)+UM*g; c=c*(1-g)[...,None]
    fr=rn*tg; tr_=np.clip(r*np.clip(.20/np.maximum(s,.05),.75,1.5),-.8,1.3)*(1-g); k=np.clip((fo-.25)/.4,0,1); r2=fr*k+tr_*(1-k); o=ri*(1+r2[...,None])+c*(1.15*(1-k)+.5*k)[...,None]
    # 海の底：浅い所だけ、写真のさんご礁の模様を足す
    ms=(~land)&~nai; rs,cs,ss,_=detail(f,ms.astype(np.float32),16); ks=np.clip((ash-.10)/.25,0,1)*ms*np.clip(-sd/14,0,1); u=so*(1+np.clip(rs*1.25,-.55,.9)[...,None]*ks[...,None])+cs*.7*ks[...,None]
    e=np.clip(sd/5+.5,0,1)[...,None]; o=np.where(True,o*e+u*(1-e),o)[q]; o=np.clip(o,0,255).astype(np.uint8)
    machi=((fo[q]<.45)&(sd[q]>0)).mean()>.045 or (ash[q]>.35).mean()>.16; im=Image.fromarray(o)
    if not machi: im=im.resize((N//2,N//2),Image.BOX)
    b=io.BytesIO(); im.save(b,'JPEG',quality=68 if machi else 66,subsampling=2,optimize=True); return j*32+i,b.getvalue(),machi
if __name__=='__main__':
    if len(sys.argv)>1:          # 見本：i j 幅
        i,j,w=map(int,sys.argv[1:4]); T=[(a_,b_) for b_ in range(j+w-1,j-1,-1) for a_ in range(i,i+w)]
        with PP(4) as ex: R=list(ex.map(fuda,T))
        o=Image.new('RGB',(N*w,N*w)); 
        for k,r in enumerate(R):
            if r: o.paste(Image.open(io.BytesIO(r[1])).resize((N,N)),(k%w*N,k//w*N)); print(T[k],len(r[1])>>10,r[2],end=' | ')
        o.save('/tmp/w/jimen.jpg',quality=90); sys.exit()
    with PP(4) as ex: R=[r for r in ex.map(fuda,[(i,j) for j in range(32) for i in range(32)],chunksize=8) if r]
    h=struct.pack('<I',len(R)); o=4+len(R)*12; 
    for k,b,m in R: h+=struct.pack('<III',k,o,len(b)); o+=len(b)
    open('pack/jimen.bin','wb').write(h+b''.join(r[1] for r in R)); print('札',len(R),'細かい',sum(r[2] for r in R),os.path.getsize('pack/jimen.bin')>>10,'KB')
