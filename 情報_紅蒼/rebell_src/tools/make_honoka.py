# -*- coding: utf-8 -*-
"""第3章の案内役「梨之迫 ほのか」（なしのさこ ほのか）の、立ち姿と会話の絵を切り出して js/09_honoka_art.js を作る（2026-12-02）。
使い方:  python rebell_src/tools/make_honoka.py [確認用の一覧画像を出すフォルダ]

  立ち姿・動き … honoka_sheet.py が art/source/honoka-sprites.png（もとの名前は 17D51CBE-….png）から切り出す
  会話の絵（450x306）… art/source/honoka-faces.png（フェイスカットインのシート、1448x1086。もとの名前は 0E812960-….png）から
    基本の表情: normal 通常・やさしい笑顔 / talk 会話・説明 / puzzled きょとん / surprise 驚き / shy 照れ /
                joy うれしい / worry 心配・困り顔 / cheer 応援 / guide 案内（指し示す）
    ドラマチック: lead やさしい導き / happy みんなと一緒でうれしい / realize 重要な気づき（下の札の文字は入れない）
"""
import os, sys
from PIL import Image
import make_sprites as MS
import make_midboss as MB
import honoka_sheet

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))      # rebell_src（このスクリプトは rebell_src/tools にある）
FACE_SHEET = os.path.join(os.path.dirname(HERE), 'art', 'source', 'honoka-faces.png')
PIC_SIZE = (450, 306)
PICS = {'normal': (298, 102, 512, 248), 'talk': (530, 102, 744, 248), 'puzzled': (766, 102, 980, 248), 'surprise': (995, 102, 1209, 248),
        'shy': (1232, 102, 1420, 230), 'joy': (300, 352, 524, 504), 'worry': (552, 352, 776, 504), 'cheer': (808, 352, 1032, 504),
        'guide': (1110, 346, 1368, 521), 'lead': (330, 622, 636, 830), 'happy': (707, 622, 1013, 830), 'realize': (1080, 622, 1386, 830)}


def main():
    dbg = sys.argv[1] if len(sys.argv) > 1 else None
    frames = honoka_sheet.build()
    atlas = MS.pack(frames, 128)
    table = ', '.join('%s: [%s]' % (k, ', '.join('[%d,%d,%d,%d,%d,%d]' % (f['x'], f['y'], f['img'].shape[1], f['img'].shape[0], f['ox'], f['oy']) for f in fs)) for k, fs in frames.items())
    uri, size, kind = MS.encode(atlas, 96, True)
    src = Image.open(FACE_SHEET).convert('RGB')
    pics = {k: src.crop(b).resize(PIC_SIZE, Image.LANCZOS) for k, b in PICS.items()}
    pl = ',\n    '.join('%s: "%s"' % (k, MB.data_uri(v, 'WEBP', quality=84, method=6)[0]) for k, v in pics.items())
    path = os.path.join(HERE, 'js', '09_honoka_art.js')
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write('// make_honoka.py が生成したファイル（手で編集しない）。第3章の案内役「梨之迫 ほのか」の立ち姿と、会話のカットインの絵\n'
                '// 1 コマ = [x, y, 幅, 高さ, 基準点 x, 基準点 y]\n'
                'window.REBELL_HONOKA = {\n  img: "%s",\n  frames: { %s },\n  pics: {\n    %s\n  }\n};\n' % (uri, table, pl))
    print('atlas', atlas.size, kind, '->', path, os.path.getsize(path) // 1024, 'KB')
    if dbg:
        MB.contact(frames, os.path.join(dbg, 'contact_honoka.png'))
        sh = Image.new('RGB', (450 * 3, 306 * 4))
        for i, k in enumerate(pics):
            sh.paste(pics[k], ((i % 3) * 450, (i // 3) * 306))
        sh.save(os.path.join(dbg, 'honoka_pics.png'))


if __name__ == '__main__':
    main()
