# -*- coding: utf-8 -*-
"""第6章 第2話「つながれた風」：城山の展望所に立つ帝国の旗の絵を、原画（帝国の旗.png）から作る。

  風になびく原画の旗を、上下のふちに沿って平らにのばし、昼の明るさにして、右のやぶれたふちをつける。
  使い方: python3 make_sora_hata.py <原画 帝国の旗.png>   → stages/sora/so_hata.js
  原画は公開のリポジトリに無い（PC の art/source/帝国/帝国の紋章と風景/）。so_hata.js は できあがりを置いてあるので、ふだんは動かさなくてよい
"""
import base64, io, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'stages', 'sora', 'so_hata.js'); N = 512
TOP = [(90, 0), (130, 6), (192, 13), (256, 33), (320, 53), (384, 75), (448, 91), (512, 104), (576, 113), (640, 115), (704, 109), (768, 108), (832, 115), (896, 131), (960, 151), (1024, 178), (1088, 199), (1152, 206), (1216, 203), (1280, 194), (1340, 184)]
BOT = [(90, 892), (128, 889), (192, 864), (256, 854), (320, 852), (384, 874), (448, 884), (512, 882), (576, 890), (640, 926), (704, 936), (768, 926), (832, 931), (896, 954), (960, 962), (1024, 958), (1088, 941), (1152, 926), (1216, 921), (1280, 924), (1340, 912)]


def main():
    a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32); u, v = np.meshgrid((np.arange(N) + 0.5) / N, (np.arange(N) + 0.5) / N)
    x = (168 - 56 * v) * (1 - u) + 1325 * u; t = np.interp(x, *zip(*TOP)); b = np.interp(x, *zip(*BOT)); y = t + (b - t) * v
    x0 = np.clip(np.floor(x).astype(int), 0, a.shape[1] - 2); y0 = np.clip(np.floor(y).astype(int), 0, a.shape[0] - 2); fx = (x - x0)[..., None]; fy = (y - y0)[..., None]
    c = (a[y0, x0] * (1 - fx) + a[y0, x0 + 1] * fx) * (1 - fy) + (a[y0 + 1, x0] * (1 - fx) + a[y0 + 1, x0 + 1] * fx) * fy
    c = 255 * np.power(np.clip(c / 255, 0, 1), 0.66) * 1.06; im = Image.fromarray(np.clip(c, 0, 255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(1.2, 60, 2))
    # 右のふち：ぎざぎざに やぶれている
    r = np.random.RandomState(5); m = Image.new('L', (N * 2, N * 2), 255); d = ImageDraw.Draw(m); P = [(N * 2 + 4, -4)]; yy = 0.0
    while yy < N * 2: P.append((N * 2 - (6 + 26 * r.rand()), yy)); yy += 10 + 26 * r.rand(); P.append((N * 2 - (34 + 120 * r.rand() ** 1.6), yy)); yy += 14 + 40 * r.rand()
    P += [(N * 2 + 4, N * 2 + 4)]; d.polygon(P, fill=0); m = m.resize((N, N), Image.LANCZOS); im.putalpha(m); q = io.BytesIO(); im.save(q, 'WEBP', quality=80, method=6, alpha_quality=90)
    L = ['// 第6章 第2話「空」：帝国の旗の絵。原画（帝国の旗.png）を tools/make_sora_hata.py で平らにのばした物。手では直さない', "(function (G) { G.UP.HATA = 'data:image/webp;base64,%s'; })(typeof window !== 'undefined' ? window : globalThis);" % base64.b64encode(q.getvalue()).decode('ascii')]
    with io.open(OUT, 'w', encoding='utf-8', newline='\n') as f: f.write('\n'.join(L) + '\n')
    bg = Image.new('RGB', im.size, (120, 170, 220)); bg.paste(im, (0, 0), im); bg.resize((768, 512)).save('/tmp/hata.jpg', quality=90) if os.path.isdir('/tmp') and '--view' in sys.argv else None
    print('旗 %d KB' % (os.path.getsize(OUT) // 1024))


main()
