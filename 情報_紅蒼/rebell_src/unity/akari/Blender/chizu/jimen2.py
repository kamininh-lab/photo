# 島ぜんたいの地面の写真（1 点 4 m か 8 m、2,048 m ごと）を、chika.py と同じ色あわせで作り直す → pack/jimen.bin（上下を返した AVIF）
import sys; A_=sys.argv[1:]; sys.argv=['x']; sys.path.insert(0,'geo')
import numpy as np, io, os, struct, chika as C, jimen as J
from PIL import Image
from scipy import ndimage as nd
from concurrent.futures import ProcessPoolExecutor as PP
S,N,P=4,512,96; L=N*S; UM=None
def fuda(t):
    global UM
    if UM is None: UM=J.ume()
    i,j=t; n=N+2*P; x0,y0=i*L-P*S,j*L-P*S; sd=J.up(J.SD,x0,y0,n); ash=J.up(J.AS,x0,y0,n); q=(slice(P,-P),)*2
    if not ((sd[q]>-4).any() or (ash[q]>.10).any()): return None
    f=J.photo(x0,y0,n); f=np.zeros((n,n,3),np.float32) if f is None else f; ri=J.up(J.RI,x0,y0,n,1); fo=J.up(J.FO,x0,y0,n); so=J.up(J.SO,x0,y0,n,1); lum=f@J.W3
    nai=nd.binary_dilation(f.sum(-1)<12,iterations=3)|(nd.uniform_filter((np.abs(f-np.array([40,66,91])).max(-1)<2)*1.,5)>.8); land=sd>0; kumo=np.clip(nd.gaussian_filter(((nd.gaussian_filter(lum,3)>128)&(nd.gaussian_filter(f[...,1]-f[...,0],3)<13)&(fo>.55)&(sd>40)).astype(np.float32),5)*3,0,1); dame=nai|(kumo>.3); g=C.gb
    ok=(land&~dame)*1.; ml=ok*(sd>4); sg=25; w=g(ok,sg)+1e-3; w3=g(ml,sg)+1e-3
    q0=np.maximum((f-np.array([14.,25,30]))*np.array([1,1.062,1.103]),2); l0=q0@J.W3; rl_=ri@J.W3; LL=(g(rl_*ml,sg)+.01*90)/(w3+.01); l_=(g(l0*ok,sg)+.01*76)/(w+.01); mi=np.clip((f[...,1]-f[...,0])/np.maximum(f[...,1],20)/.15,0,1); mi=(mi*mi*(3-2*mi))[...,None]
    o1=(LL*np.clip(l0/l_,.05,6)**.94)[...,None]*(q0/l0[...,None])*(np.array([1.03,1.0,.92])*(1-mi)+np.array([.99,1.05,.66])*mi)
    r,c,Sd,lb=C.detail(f,ok.astype(np.float32),13); kk=np.clip((fo-.25)/.4,0,1)*np.maximum(np.clip((f[...,1]-f[...,0]-4)/10,0,1)*np.clip((150-f[...,1])/30,0,1),np.maximum(dame,J.KU.K*.85*np.clip((170-f[...,1])/30,0,1))); rn=np.clip(r/np.maximum(Sd,.03),-3.2,3.2)*(1-dame)+UM*dame; mr=(land&(sd>4))*1.; rl=np.stack([nd.gaussian_filter(ri[...,c_]*mr,4)+.004*(118,108,84)[c_] for c_ in range(3)],-1)/(nd.gaussian_filter(mr,4)+1e-3+.004)[...,None]; o2=rl*(1+rn*.16)[...,None]+c*.5*(1-dame)[...,None]
    kk=nd.gaussian_filter(kk.astype(np.float32),.7)[...,None]; o=np.where(dame[...,None]&(fo<.25)[...,None],rl,o1*(1-kk)+o2*kk)
    d=C.LN((f-np.array([48,64,82]))*1.25); kw=np.clip((f[...,0]-120)/70,0,1)[...,None]; u=np.clip(d*(np.array([1.4,3.,5.5])*(1-kw)+1.3*kw),np.array([.0026,.0132,.030]),np.array([.55,.72,.66]))**(1/2.2)*255; na=(1-np.clip(nd.gaussian_filter(nai*1.,3)*2,0,1))[...,None]; kd=(np.clip((ash-.05)/.2,0,1))[...,None]; ss=np.where(ash[...,None]>.12,so*.86,np.array([17.,35,52])); u=(u*na+ss*(1-na))*kd+np.array([17.,35,52])*(1-kd)
    e=np.clip(sd/5+.5,0,1)[...,None]; o=np.clip(o*e+u*(1-e),0,255).astype(np.uint8)[q]; machi=((fo[q]<.45)&(sd[q]>0)).mean()>.045 or (ash[q]>.35).mean()>.16
    im=Image.fromarray(o[::-1]); im=im if machi else im.resize((N//2,N//2),Image.BOX); b=io.BytesIO(); im.save(b,'AVIF',quality=52 if machi else 55,speed=5); return j*32+i,b.getvalue(),machi
if __name__=='__main__':
    if A_:
        i,j,w=map(int,A_[:3]); T=[(a,b) for b in range(j+w-1,j-1,-1) for a in range(i,i+w)]
        with PP(4) as ex: R=list(ex.map(fuda,T))
        o=Image.new('RGB',(N*w,N*w)); [o.paste(Image.open(io.BytesIO(r[1])).transpose(1).resize((N,N)),(k%w*N,k//w*N)) for k,r in enumerate(R) if r]; print([(T[k],len(r[1])>>10,r[2]) for k,r in enumerate(R) if r]); o.save('/tmp/w/jimen.jpg',quality=90); sys.exit()
    with PP(4) as ex: R=[r for r in ex.map(fuda,[(i,j) for j in range(32) for i in range(32)],chunksize=8) if r]
    h=struct.pack('<I',len(R)); o=4+len(R)*12
    for k,b,m in R: h+=struct.pack('<III',k,o,len(b)); o+=len(b)
    open('pack/jimen.bin','wb').write(h+b''.join(r[1] for r in R)); print('札',len(R),'細かい',sum(r[2] for r in R),os.path.getsize('pack/jimen.bin')>>10,'KB')
