# -*- coding: utf-8 -*-
"""外伝「黒き騎士の離反」の終わりで兜を脱いだ二人の、会話の顔を作って js/09_aoki_art.js にする。
使い方:  python rebell_src/tools/make_aoki.py [確認用の画像を出すフォルダ]

2026-12-03 の要望（原文）「第2章と第3章の間の外伝の、ふたりの騎士は蒼樹卿と黒瀬の過去の話であるが、会話の最後は、兜を脱いでお互いの正体がわかるようにしてほしい」。
  ユーザーの答え: 隊長の名前は「蒼木卿（あおききょう）」（シートの字）。兜を脱いだあと、名前を出すのは蒼木卿だけ（黒瀬は「？？？」のまま）。
  絵は下の 2 枚（art/source のもとの名前のまま。2026-12-03 にユーザーが追加）。切り出した顔だけをゲームに入れて公開してよい（ユーザーの答え）。

シート:
  玉龍帝国 帝国騎士・個別カットイン素材集「蒼木卿」（3BACFC6C-….png、1536x1024）
      右の「表情カットイン」15 枚（3 段 x 5 列、縦長で斜めの枠）と、下の「演出カットイン」5 枚（横長）。
      縦長の表情は、会話の顔の枠（450x306）の高さに合わせて広げ、透明な絵のまん中に置く（左右と上下のふちは、ぼかして消す。枠の斜めの線を見せない）。
  カットイン素材集「黒瀬 龍士（帝国騎士時代）」（0C48BCDA-….png、1536x1024）
      横長の 7 枚。下の台詞の帯は切らない。450x306 の比に合わせて切る。
  ※ 敵カットイン素材集「蒼木卿」（BE712D7C-….png）は使っていない（ユーザーの答えで使うと言われたのは上の 2 枚）。
"""
import os, sys
import numpy as np
from PIL import Image
import make_midboss as MB

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))      # rebell_src
SOURCE_ART = os.path.join(os.path.dirname(HERE), 'art', 'source')
AOKI = '3BACFC6C-640E-406A-9168-3E539D32D0FF.png'
KUROSE = '0C48BCDA-33CF-43D8-9CC6-3CF45460FBF4.png'
PIC = (450, 306)

# 蒼木卿の表情（縦長）: 名前 → (中心 x, 中心 y)。シートの座標。切る大きさは GW x GH
GW, GH = 156, 146
_R1, _R2, _R3 = 172, 368, 572      # 段ごとの中心の高さ
AOKI_GRID = {
    'normal': (780, _R1), 'think': (950, _R1), 'surprise': (1120, _R1), 'wary': (1285, _R1), 'discontent': (1452, _R1),
    'anger': (735, _R2), 'shout': (910, _R2), 'pain': (1080, _R2), 'smirk': (1250, _R2), 'wry': (1430, _R2),
    'smile': (705, _R3), 'trouble': (880, _R3), 'regret': (1060, _R3), 'resolve': (1240, _R3), 'calm': (1425, _R3),
}
# 蒼木卿の演出（横長）: 名前 → 切る範囲
AOKI_WIDE = {'reveal': (1262, 772, 1520, 948), 'helm': (948, 772, 1206, 948), 'command': (632, 772, 890, 948), 'stand': (16, 768, 296, 958)}
# 騎士時代の黒瀬（横長）: 名前 → 切る範囲（比は 450:306 に近く）
KUROSE_WIDE = {
    'normal': (392, 70, 768, 326),       # 1 通常・威風
    'shout': (1040, 66, 1420, 324),      # 2 怒号・奮戦
    'resolve': (210, 470, 453, 635),     # 3 覚悟・決意
    'grin': (726, 470, 969, 635),        # 4 余裕・挑発
    'old': (1180, 470, 1423, 635),       # 5 回想・追憶
    'attack': (330, 736, 640, 947),      # 6 攻撃・斬撃
    'back': (1026, 734, 1316, 931),      # 7 背中・去就
}


def feather(im, fx, fy):
    """ふちを透明へ、なめらかにぼかす（fx = 左右のぼかしの幅、fy = 上下）"""
    a = np.ones((im.height, im.width))
    xs = np.arange(im.width); ys = np.arange(im.height)
    if fx: a *= np.clip(np.minimum(xs, im.width - 1 - xs) / fx, 0, 1)[None, :]
    if fy: a *= np.clip(np.minimum(ys, im.height - 1 - ys) / fy, 0, 1)[:, None]
    a = a * a * (3 - 2 * a)
    out = im.convert('RGBA'); arr = np.asarray(out).copy(); arr[..., 3] = (a * 255).astype(np.uint8)
    return Image.fromarray(arr, 'RGBA')


def grid_face(src, cx, cy):
    c = src.crop((cx - GW // 2, cy - GH // 2, cx + GW // 2, cy + GH // 2))
    k = PIC[1] / GH; c = c.resize((round(GW * k), PIC[1]), Image.LANCZOS)
    c = feather(c, 46, 14)
    out = Image.new('RGBA', PIC, (0, 0, 0, 0)); out.paste(c, ((PIC[0] - c.width) // 2, 0), c)
    return out


def wide_face(src, box):
    return feather(src.crop(box).resize(PIC, Image.LANCZOS), 18, 8)


def main():
    dbg = sys.argv[1] if len(sys.argv) > 1 else None
    a = Image.open(os.path.join(SOURCE_ART, AOKI)).convert('RGB')
    k = Image.open(os.path.join(SOURCE_ART, KUROSE)).convert('RGB')
    ap = {n: grid_face(a, *p) for n, p in AOKI_GRID.items()}
    ap.update({n: wide_face(a, b) for n, b in AOKI_WIDE.items()})
    kp = {n: wide_face(k, b) for n, b in KUROSE_WIDE.items()}
    def js(d): return ',\n    '.join('%s: "%s"' % (n, MB.data_uri(v, 'WEBP', quality=84, method=6)[0]) for n, v in d.items())
    path = os.path.join(HERE, 'js', '09_aoki_art.js')
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write('// tools/make_aoki.py が生成したファイル（手で編集しない）。外伝の終わりで兜を脱いだ二人の、会話の顔（450x306）\n'
                '//   REBELL_AOKI.pics（蒼木卿）: ' + ' / '.join(ap) + '\n'
                '//   REBELL_KUROSE_KN.pics（騎士だったころの黒瀬）: ' + ' / '.join(kp) + '\n'
                'window.REBELL_AOKI = {\n  pics: {\n    %s\n  }\n};\nwindow.REBELL_KUROSE_KN = {\n  pics: {\n    %s\n  }\n};\n' % (js(ap), js(kp)))
    print('->', path, os.path.getsize(path) // 1024, 'KB')
    if dbg:
        for name, d in (('aoki', ap), ('kurose_kn', kp)):
            n = len(d); cols = 4; sh = Image.new('RGB', (cols * 456, ((n + cols - 1) // cols) * 312), (60, 30, 90))
            for i, (nm, im) in enumerate(d.items()): sh.paste(im, ((i % cols) * 456, (i // cols) * 312), im)
            sh.save(os.path.join(dbg, name + '_pics.png'))


if __name__ == '__main__':
    main()
