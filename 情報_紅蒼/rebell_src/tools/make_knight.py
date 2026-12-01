# -*- coding: utf-8 -*-
"""帝国騎士（黒騎士。第2章 第5話「開聞岳」の山頂で初登場）のシートから、会話の顔と山頂の立ち姿を切り出して js/09_knight_art.js を作る。
使い方:  python rebell_src/tools/make_knight.py [確認用の画像を出すフォルダ]

シート 2 枚（2026-12-01 にユーザーが追加。art/source のもとの名前のまま）:
  敵カットイン素材集（055D77BE-….png、1448x1086）… 通常・威圧 / 脅迫・蔑視 / 激昂・戦意 / 攻撃カットイン の 4 枚 → 会話の顔
      normal = 通常・威圧、scorn = 脅迫・蔑視、glare = 激昂・戦意（目が紅く光る寄り）、attack = 攻撃カットイン。下の台詞の帯は切らない
  キャラクタースプライトシート（4093653F-….png、1672x941）… 左の大きな全身の絵（盾と剣を持って立つ）→ 山頂に立つ姿
      まわりの暗い背景を、ふちからたどって透明にする。紫の光のふち（オーラ）は細く残す。右の水色の枠などの小さなかたまりは捨てる
"""
import os, sys, glob, base64, io
import numpy as np
from PIL import Image
import sprite_tools as T
import make_midboss as MB

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))      # rebell_src
SOURCE_ART = os.path.join(os.path.dirname(HERE), 'art', 'source')
CUTIN = '055D77BE-2048-4AF9-B840-409101834E6D.png'
SHEET = '4093653F-1E48-442D-8916-FB8026D8FA5F.png'
PIC_SIZE = (450, 306)
PICS = {'normal': (335, 82, 785, 388), 'scorn': (712, 84, 1162, 390), 'glare': (190, 585, 640, 891), 'attack': (830, 585, 1280, 891)}
STAND = (203, 258, 350, 496)      # 全身の絵のまわり（シートの座標）
STAND_H = 96                      # 立ち姿の高さ（ドット。レースでは遠くに小さく出るので、このくらいで足りる）
TOL = 60


def standing(sheet):
    c = np.asarray(sheet.crop(STAND)).astype(int); h, w = c.shape[:2]
    edge = np.concatenate([c[0], c[-1], c[:, 0], c[:, -1]])
    bg = np.median(edge, axis=0)
    lum = c.sum(axis=2)
    # 背景らしい色: 暗い紺（ふちの色に近い）か、とても暗い
    cyan = (c[..., 2] > 170) & (c[..., 1] > 150) & (c[..., 0] < 140)      # 右の水色の枠
    near = (np.abs(c - bg).sum(axis=2) < TOL) | (lum < 70) | cyan
    out = np.zeros((h, w), bool); st = [(y, x) for y in range(h) for x in (0, w - 1)] + [(y, x) for x in range(w) for y in (0, h - 1)]
    while st:
        y, x = st.pop()
        if 0 <= y < h and 0 <= x < w and near[y, x] and not out[y, x]:
            out[y, x] = True; st += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
    keep = ~out
    # いちばん大きなかたまりだけ残す（右の水色の枠・左の文字のかけらを捨てる）
    lab, sizes = T.components(keep)
    if sizes:
        keep = lab == max(sizes)[1]
    rgba = np.dstack([c, np.where(keep, 255, 0)]).astype(np.uint8)
    rgba, _ = T.trim(rgba)
    hh, ww = rgba.shape[:2]
    rgba[:int(hh * 0.36), ww - 9:, 3] = 0      # 右上に残る、枠の細い線（剣の先より上）
    rgba, _ = T.trim(rgba)
    im = Image.fromarray(rgba, 'RGBA')
    k = STAND_H / im.height
    return im.resize((max(1, round(im.width * k)), STAND_H), Image.LANCZOS)


def png_uri(im):
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()


def main():
    dbg = sys.argv[1] if len(sys.argv) > 1 else None
    cut = Image.open(os.path.join(SOURCE_ART, CUTIN)).convert('RGB')
    sheet = Image.open(os.path.join(SOURCE_ART, SHEET)).convert('RGB')
    pics = {k: cut.crop(b).resize(PIC_SIZE, Image.LANCZOS) for k, b in PICS.items()}
    st = standing(sheet)
    pl = ',\n    '.join('%s: "%s"' % (k, MB.data_uri(v, 'WEBP', quality=84, method=6)[0]) for k, v in pics.items())
    path = os.path.join(HERE, 'js', '09_knight_art.js')
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write('// tools/make_knight.py が生成したファイル（手で編集しない）。帝国騎士（黒騎士）の会話の顔と、山頂に立つ姿\n'
                '//   pics: normal 通常・威圧 / scorn 脅迫・蔑視 / glare 激昂・戦意 / attack 攻撃カットイン。stand = 立ち姿（左向き、%dx%d の PNG）\n'
                'window.REBELL_KNIGHT = {\n  stand: "%s",\n  pics: {\n    %s\n  }\n};\n' % (st.width, st.height, png_uri(st), pl))
    print('stand', st.size, '->', path, os.path.getsize(path) // 1024, 'KB')
    if dbg:
        sh = Image.new('RGB', (900, 612))
        for i, k in enumerate(pics): sh.paste(pics[k], ((i % 2) * 450, (i // 2) * 306))
        sh.save(os.path.join(dbg, 'knight_pics.png'))
        bgc = Image.new('RGBA', (st.width * 4 + 40, st.height * 4 + 40), (90, 140, 200, 255)); big = st.resize((st.width * 4, st.height * 4), Image.NEAREST)
        bgc.paste(big, (20, 20), big); bgc.save(os.path.join(dbg, 'knight_stand.png'))


if __name__ == '__main__':
    main()
