# 国土地理院のベクトルタイルから、家の形をとる（試し）
import sys,math,requests,pyproj,struct
tr=pyproj.Transformer.from_crs(32652,4326,always_xy=True)
def tile(x,y,z): lo,la=tr.transform(x+509500,y+3160036-65536); n=2**z; return int((lo+180)/360*n),int((1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n)
def vi(b,i):
    r=s=0
    while True:
        c=b[i]; i+=1; r|=(c&127)<<s; s+=7
        if c<128: return r,i
def flds(b):
    i=0
    while i<len(b):
        k,i=vi(b,i); f,w=k>>3,k&7
        if w==0: v,i=vi(b,i)
        elif w==2: l,i=vi(b,i); v=b[i:i+l]; i+=l
        elif w==5: v=b[i:i+4]; i+=4
        elif w==1: v=b[i:i+8]; i+=8
        yield f,v
def val(b):
    for f,v in flds(b):
        if f==1: return v.decode()
        if f==2: return struct.unpack('<f',v)[0]
        if f==3: return struct.unpack('<d',v)[0]
        if f in(4,5): return v
        if f==6: return (v>>1)^-(v&1)
        if f==7: return bool(v)
def pk(b):
    i=0; o=[]
    while i<len(b): v,i=vi(b,i); o.append(v)
    return o
def layers(b):
    R={}
    for f,v in flds(b):
        if f!=3: continue
        nm=None; ft=[]; ks=[]; vs=[]; ex=4096
        for g,u in flds(v):
            if g==1: nm=u.decode()
            elif g==2: ft.append(u)
            elif g==3: ks.append(u.decode())
            elif g==4: vs.append(val(u))
            elif g==5: ex=u
        F=[]
        for u in ft:
            ty=0; tg=[]; ge=[]
            for g,w in flds(u):
                if g==2: tg=pk(w)
                elif g==3: ty=w
                elif g==4: ge=pk(w)
            F.append((ty,{ks[tg[i]]:vs[tg[i+1]] for i in range(0,len(tg),2)},ge))
        R[nm]=(ex,F)
    return R
def rings(ge):
    i=0; x=y=0; R=[]; P=[]
    while i<len(ge):
        c=ge[i]; i+=1; op,n=c&7,c>>3
        if op==7:
            if P: R.append(P); P=[]
            continue
        for _ in range(n):
            x+=(ge[i]>>1)^-(ge[i]&1); y+=(ge[i+1]>>1)^-(ge[i+1]&1); i+=2
            if op==1:
                if P: R.append(P)
                P=[(x,y)]
            else: P.append((x,y))
    if P: R.append(P)
    return R
if __name__=='__main__':
    s=requests.Session()
    for src,z in (('optimal_bvmap-v1',14),('optimal_bvmap-v1',16),('optimal_bvmap-v1',17),('experimental_bvmap',16),('experimental_bvmap',17)):
        for p in ((39400,44900),(20950,19100),(47400,43600)):
            t=tile(*p,z); r=s.get(f'https://cyberjapandata.gsi.go.jp/xyz/{src}/{z}/{t[0]}/{t[1]}.pbf',timeout=30); print(src,z,t,r.status_code,len(r.content),end=' ')
            if r.ok:
                L=layers(r.content); print({k:len(v[1]) for k,v in L.items() if 'ld' in k or 'uild' in k or 'Rd' in k or 'road' in k}, list(L)[:30] if p[0]==39400 else '')
            else: print()
