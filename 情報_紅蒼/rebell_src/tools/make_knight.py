# -*- coding: utf-8 -*-
"""帝国騎士（黒い鎧の騎士。第2章 第5話「開聞岳」の山頂で初登場）のシートから、会話の顔・山頂の立ち姿・黒瀬のカメラの写真を作って js/09_knight_art.js にする。
使い方:  python rebell_src/tools/make_knight.py [確認用の画像を出すフォルダ]

シート（2026-12-01 にユーザーが追加。art/source のもとの名前のまま）:
  敵カットイン素材集（055D77BE-….png、1448x1086）… 通常・威圧 / 脅迫・蔑視 / 激昂・戦意 / 攻撃カットイン の 4 枚 → 会話の顔
      normal = 通常・威圧、scorn = 脅迫・蔑視、glare = 激昂・戦意（目が紅く光る寄り）、attack = 攻撃カットイン。下の台詞の帯は切らない
  キャラクタースプライトシート（4093653F-….png、1672x941）… 左の大きな全身の絵（盾と剣を持って立つ）→ 山頂に立つ姿・写真
      まわりの暗い背景を、ふちからたどって透明にする。紫の光のふち（オーラ）は細く残す。右の水色の枠などの小さなかたまりは捨てる
写真（photo）: 山頂の会話の最後に、黒瀬のカメラが映す 1 枚（会話の背景 bg: 'photo'。65_talk.js）。
  黒瀬（kurose-sprites.png の「ドット立ち絵」）と騎士が、紅い月の夜の城を背に並んで立つ（外伝の終わりに、セルフタイマーで撮った 1 枚）。古い写真の色にして、白いふちで少し傾けて置く。
  会話の顔の帯（上）と台詞の枠（下）のあいだに見えるよう、画面のまん中に置く（1600x900。会話では 1920x1080 に広げて出す）
"""
import os, sys, base64, io, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import sprite_tools as T
import make_midboss as MB

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))      # rebell_src
SOURCE_ART = os.path.join(os.path.dirname(HERE), 'art', 'source')
CUTIN = '055D77BE-2048-4AF9-B840-409101834E6D.png'
SHEET = '4093653F-1E48-442D-8916-FB8026D8FA5F.png'
KUROSE = 'kurose-sprites.png'
PIC_SIZE = (450, 306)
PICS = {'normal': (335, 82, 785, 388), 'scorn': (712, 84, 1162, 390), 'glare': (190, 585, 640, 891), 'attack': (830, 585, 1280, 891)}
STAND = (203, 258, 350, 496)      # 騎士の全身の絵のまわり（シートの座標）
STAND_H = 96                      # 立ち姿の高さ（ドット。レースでは遠くに小さく出るので、このくらいで足りる）
KUROSE_BOX = (360, 98, 482, 374)  # 黒瀬の「ドット立ち絵」のまわり（右の寸法の線は入れない）


def cut_figure(src, box, tol, dark=0, cyan=False):
    """シートの box の中の人物を、まわりの背景から切りぬく（ふちからたどる）。dark = これより暗い所も背景とみなす（0 = みなさない）"""
    c = np.asarray(src.crop(box)).astype(int); h, w = c.shape[:2]
    bg = np.median(np.concatenate([c[0], c[-1], c[:, 0], c[:, -1]]), axis=0)
    near = np.abs(c - bg).sum(axis=2) < tol
    if dark: near |= c.sum(axis=2) < dark
    if cyan: near |= (c[..., 2] > 170) & (c[..., 1] > 150) & (c[..., 0] < 140)      # 右の水色の枠
    out = np.zeros((h, w), bool); st = [(y, x) for y in range(h) for x in (0, w - 1)] + [(y, x) for x in range(w) for y in (0, h - 1)]
    while st:
        y, x = st.pop()
        if 0 <= y < h and 0 <= x < w and near[y, x] and not out[y, x]:
            out[y, x] = True; st += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
    lab, sizes = T.components(~out)
    keep = lab == max(sizes)[1] if sizes else ~out      # いちばん大きなかたまりだけ（枠や文字のかけらを捨てる）
    rgba = np.dstack([c, np.where(keep, 255, 0)]).astype(np.uint8)
    rgba, _ = T.trim(rgba)
    return rgba


def knight_full(sheet):
    rgba = cut_figure(sheet, STAND, 60, dark=70, cyan=True)
    hh, ww = rgba.shape[:2]
    rgba[:int(hh * 0.36), ww - 9:, 3] = 0      # 右上に残る、枠の細い線（剣の先より上）
    rgba, _ = T.trim(rgba)
    return Image.fromarray(rgba, 'RGBA')


def standing(sheet):
    im = knight_full(sheet)
    k = STAND_H / im.height
    return im.resize((max(1, round(im.width * k)), STAND_H), Image.LANCZOS)


def photo(sheet, ksheet):
    """黒瀬と騎士が並んで立つ、古い写真（1600x900 の画面に、少し傾けて置く）"""
    kn = knight_full(sheet)
    ku = Image.fromarray(cut_figure(ksheet, KUROSE_BOX, 46), 'RGBA')
    PW, PH = 470, 300
    ph = Image.new('RGB', (PW, PH))
    d = ImageDraw.Draw(ph)
    for y in range(PH):      # 紅い月の夜の空（上が暗い紫、下が暗い紅）。外伝で、城を出る夜にセルフタイマーで撮った 1 枚（2026-12-03 の矛盾修正 08。前は夕暮れの空だった）
        t = y / PH
        d.line([(0, y), (PW, y)], fill=(int(44 + 132 * t), int(22 + 36 * t), int(72 + 16 * t)))
    # 遠くの帝国の城（黒い影）と、地面
    sil = [(0, 210), (40, 200), (60, 150), (70, 150), (78, 120), (86, 150), (110, 150), (120, 175), (170, 175), (182, 110), (190, 88), (198, 110),
           (210, 175), (260, 168), (275, 130), (283, 130), (290, 168), (340, 172), (352, 140), (360, 100), (368, 140), (380, 172), (430, 180), (470, 190), (470, 300), (0, 300)]
    d.polygon(sil, fill=(24, 13, 36))
    d.rectangle([0, 262, PW, PH], fill=(26, 18, 30))
    d.ellipse([PW * 0.72 - 6, 24, PW * 0.72 + 52, 82], fill=(150, 50, 70))      # 月の光のにじみ
    d.ellipse([PW * 0.72, 30, PW * 0.72 + 46, 76], fill=(244, 112, 112))      # 紅い月
    H2 = 236
    for im, cx in ((ku, 150), (kn, 318)):
        k = H2 / im.height; f = im.resize((max(1, round(im.width * k)), H2), Image.LANCZOS)
        ph.paste(f, (int(cx - f.width / 2), 272 - H2), f)
    # 古い写真の色（少しセピアに寄せ、粒と、まわりの暗がり）
    a = np.asarray(ph).astype(float)
    g = a.mean(axis=2, keepdims=True)
    sep = np.concatenate([g * 1.08 + 10, g * 0.92 + 4, g * 0.74], axis=2)
    a = a * 0.45 + sep * 0.55
    rng = np.random.default_rng(1201)
    a += rng.normal(0, 7, a.shape[:2])[..., None]
    yy, xx = np.mgrid[0:PH, 0:PW]
    vig = 1 - 0.45 * (((xx - PW / 2) / (PW / 2)) ** 2 + ((yy - PH / 2) / (PH / 2)) ** 2) ** 1.4
    a *= np.clip(vig, 0.35, 1)[..., None]
    ph = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGB')
    # 白いふち（下を広く）
    B, BB = 14, 38
    card = Image.new('RGBA', (PW + B * 2, PH + B + BB), (242, 236, 222, 255))
    card.paste(ph, (B, B))
    dc = ImageDraw.Draw(card); dc.rectangle([B - 1, B - 1, B + PW, B + PH], outline=(120, 110, 100, 255))
    card = card.rotate(-3.2, resample=Image.BICUBIC, expand=True)
    # 画面（暗い地に、カメラの光がにじむ）
    W, H = 1600, 900
    scr = Image.new('RGB', (W, H), (10, 6, 18))
    glow = Image.new('RGB', (W, H), (0, 0, 0)); ImageDraw.Draw(glow).ellipse([W / 2 - 420, H / 2 - 260, W / 2 + 420, H / 2 + 260], fill=(70, 40, 90))
    scr = Image.blend(scr, glow.filter(ImageFilter.GaussianBlur(90)), 0.9)
    shadow = Image.new('RGBA', card.size, (0, 0, 0, 0)); shadow.putalpha(card.split()[3].point(lambda v: 150 if v else 0))
    cx, cy = W // 2 - card.width // 2, 500 - card.height // 2
    scr.paste((0, 0, 0), (cx + 12, cy + 14), shadow.filter(ImageFilter.GaussianBlur(8)).split()[3])
    scr.paste(card, (cx, cy), card)
    return scr


def png_uri(im):
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()


def main():
    dbg = sys.argv[1] if len(sys.argv) > 1 else None
    cut = Image.open(os.path.join(SOURCE_ART, CUTIN)).convert('RGB')
    sheet = Image.open(os.path.join(SOURCE_ART, SHEET)).convert('RGB')
    ksheet = Image.open(os.path.join(SOURCE_ART, KUROSE)).convert('RGB')
    pics = {k: cut.crop(b).resize(PIC_SIZE, Image.LANCZOS) for k, b in PICS.items()}
    st = standing(sheet)
    pho = photo(sheet, ksheet)
    pl = ',\n    '.join('%s: "%s"' % (k, MB.data_uri(v, 'WEBP', quality=84, method=6)[0]) for k, v in pics.items())
    path = os.path.join(HERE, 'js', '09_knight_art.js')
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write('// tools/make_knight.py が生成したファイル（手で編集しない）。帝国騎士（黒い鎧の騎士）の会話の顔・山頂に立つ姿・黒瀬のカメラの写真\n'
                '//   pics: normal 通常・威圧 / scorn 脅迫・蔑視 / glare 激昂・戦意 / attack 攻撃カットイン。stand = 立ち姿（%dx%d の PNG）\n'
                '//   photo = 黒瀬と騎士が並ぶ写真（1600x900。山頂の会話の背景 bg: \'photo\'）\n'
                'window.REBELL_KNIGHT = {\n  stand: "%s",\n  photo: "%s",\n  pics: {\n    %s\n  }\n};\n'
                % (st.width, st.height, png_uri(st), MB.data_uri(pho, 'WEBP', quality=82, method=6)[0], pl))
    print('stand', st.size, 'photo', pho.size, '->', path, os.path.getsize(path) // 1024, 'KB')
    if dbg:
        sh = Image.new('RGB', (900, 612))
        for i, k in enumerate(pics): sh.paste(pics[k], ((i % 2) * 450, (i // 2) * 306))
        sh.save(os.path.join(dbg, 'knight_pics.png'))
        bgc = Image.new('RGBA', (st.width * 4 + 40, st.height * 4 + 40), (90, 140, 200, 255)); big = st.resize((st.width * 4, st.height * 4), Image.NEAREST)
        bgc.paste(big, (20, 20), big); bgc.save(os.path.join(dbg, 'knight_stand.png'))
        pho.save(os.path.join(dbg, 'knight_photo.png'))


if __name__ == '__main__':
    main()
