# assets.py : draw.mjs が描いた絵を、箱（../data/packs/）へ入れる。絵のすけた所は、となりの色でうめる（遠くで黒いふちが出ない）
import sys, json, os, numpy as np, tpk
from PIL import Image; from scipy.ndimage import distance_transform_edt as EDT
what=sys.argv[1:] or ['fx','castle','crowd']
def bleed(n):
    a=np.array(Image.open(tpk.RAW+n+'.png').convert('RGBA')); m=a[...,3]>8
    if not m.all(): i=EDT(~m,return_distances=False,return_indices=True); a[...,:3]=np.where(m[...,None],a[...,:3],a[i[0],i[1],:3])
    Image.fromarray(a).save(tpk.PACKS+n+'.png',optimize=False,compress_level=6); print(n,a.shape,os.path.getsize(tpk.PACKS+n+'.png'))
if 'fx' in what: t=json.load(open(tpk.RAW+'tiles.json')); print('fx.tpk',tpk.Pack(fx=t['fx'],paper=t['paper']).write(tpk.PACKS+'fx.tpk')); bleed('fx'); bleed('paper')
if 'castle' in what: bleed('castle')
if 'crowd' in what: bleed('crowd')
