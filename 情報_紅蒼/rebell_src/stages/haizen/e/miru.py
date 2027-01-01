# -*- coding: utf-8 -*-
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _R = _o.path.normpath(_E + '/../../..')      # ここ（元の絵 src/・字体 ji/・途中の物 tmp/ は、手元だけ）と rebell_src
# 元のコマの一覧（見るだけ）
import json
from PIL import Image,ImageDraw
def yomu(n): return Image.open(f'../src/{n}.png').convert('RGBA'), json.load(open(f'../src/{n}.json'))
def itiran(ns,p,C=16,cw=84,ch=96):
    L=[(n,k,i,b) for n in ns for k,v in yomu(n)[1].items() for i,b in enumerate(v)]; W=Image.new('RGB',(C*cw,((len(L)-1)//C+1)*ch),(70,80,100)); d=ImageDraw.Draw(W)
    for i,(n,k,q,b) in enumerate(L): im=yomu(n)[0]; x,y,w,h,ax,ay=b; s=im.crop((x,y,x+w,y+h)); X=i%C*cw+cw//2; Y=i//C*ch+ch-6; W.paste(s,(X-ax,Y-ay),s); d.text((i%C*cw+2,i//C*ch),k+str(q),fill='white')
    W.save(p); print(W.size)
if __name__=='__main__': itiran(['kurenai'],_E + '/tmp/m1.png'); itiran(['aoi'],_E + '/tmp/m2.png'); itiran(['hinata','himari','leona','saki'],_E + '/tmp/m3.png')
