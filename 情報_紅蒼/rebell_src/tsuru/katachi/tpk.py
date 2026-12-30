# 数の入れ物 TPK1（C# の Pack.cs と同じ形）。頭の JSON の "$" が、名前 → [型, ずれ, 数, 倍率, 足す数]
import numpy as np, json, struct, os
RAW=os.path.join(os.path.dirname(os.path.abspath(__file__)),''); PACKS=os.path.normpath(os.path.join(RAW,'..','data','packs'))+os.sep; os.makedirs(PACKS,exist_ok=True)      # 絵の置き場所の表と、できた箱（GitHub には載せない）の置き場
TY={'f32':np.float32,'f16':np.float16,'u8':np.uint8,'i8':np.int8,'u16':np.uint16,'i16':np.int16,'u32':np.uint32}
class Pack:
    def __init__(s,**h): s.h=dict(h); s.h['$']={}; s.b=[]; s.n=0
    def add(s,k,a,ty='f32',scale=1.,off=0.):
        a=np.asarray(a); raw=a.astype(float).ravel()
        if ty in ('f32','f16'): d=raw.astype(TY[ty])
        else: i=np.iinfo(TY[ty]); q=np.round((raw-off)/scale); assert q.min(initial=0)>=i.min and q.max(initial=0)<=i.max,(k,q.min(),q.max()); d=q.astype(TY[ty])
        by=d.tobytes(); p=(-len(by))%4; s.h['$'][k]=[ty,s.n,int(d.size),scale,off]; s.b.append(by+b'\0'*p); s.n+=len(by)+p; return s
    def quant(s,k,a,ty='u16'):
        """最小と最大のあいだを、ぴったり使いきる"""
        a=np.asarray(a,float); i=np.iinfo(TY[ty]); lo,hi=float(a.min()),float(a.max()); sc=max((hi-lo)/(int(i.max)-int(i.min)),1e-12); off=lo-sc*int(i.min); return s.add(k,a,ty,sc,off)
    def bytes(s):
        js=json.dumps(s.h,ensure_ascii=False,separators=(',',':')).encode(); js+=b' '*((-len(js))%4); return struct.pack('<II',0x314B5054,len(js))+js+b''.join(s.b)
    def write(s,p): b=s.bytes(); open(p,'wb').write(b); return len(b)
def read(p):
    b=open(p,'rb').read(); m,n=struct.unpack_from('<II',b,0); assert m==0x314B5054; h=json.loads(b[8:8+n]); o=8+n; R={}
    for k,(ty,at,c,sc,of) in h['$'].items(): R[k]=np.frombuffer(b,TY[ty],c,o+at).astype(float)*sc+of
    return h,R
