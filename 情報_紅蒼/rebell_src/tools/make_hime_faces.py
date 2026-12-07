# 外伝「？？？の脱出」の会話で出す、主人公（このみ姫）の顔 8 つを作る。
#   2026-12-07 の要望:「ゲーム中に話すときは顔グラフィックを表示するが、名前は伏せて」。
#   art/source/姫/konomi-hime-cutin.png の「表情カットイン」8 枠から、顔の部分だけを切り出す（下の説明の字・名前は入れない）。
#   公開はユーザーが了承（同日）。書き出し先: rebell_src/escape/esc_faces.js（make_escape.py が hime_escape.html に差しこむ）
import base64, io, os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'art', 'source', '姫', 'konomi-hime-cutin.png')
OUT = os.path.join(ROOT, 'rebell_src', 'escape', 'esc_faces.js')

# 枠の左上（シートの座標）。上の段: 通常・心配・驚き・悲しみ　下の段: 孤独・決意・闇の微笑・感謝
XS = [602, 809, 1016, 1223]
YS = [88, 280]
KEYS = [['normal', 'worry', 'surprise', 'sad'], ['lonely', 'resolve', 'dark', 'thanks']]
W, H = 180, 155      # 1 枠の中の、顔の部分（説明の字の帯より上）

im = Image.open(SRC).convert('RGB')
faces = {}
for r, y in enumerate(YS):
    for c, x in enumerate(XS):
        f = im.crop((x + 10, y, x + 10 + W, y + H))
        b = io.BytesIO(); f.save(b, 'JPEG', quality=84, optimize=True)
        faces[KEYS[r][c]] = 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode('ascii')

lines = ['// ===== esc_faces.js（tools/make_hime_faces.py が作る。手で直さない）=====',
         '// 主人公が話すときの顔（normal 通常・worry 心配・surprise 驚き・sad 悲しみ・lonely 孤独・resolve 決意・dark 闇の微笑・thanks 感謝）',
         'const ESC_FACES = {']
for k in ['normal', 'worry', 'surprise', 'sad', 'lonely', 'resolve', 'dark', 'thanks']:
    lines.append("  %s: '%s'," % (k, faces[k]))
lines.append('};')
with io.open(OUT, 'w', encoding='utf-8', newline='\n') as fo:
    fo.write('\n'.join(lines) + '\n')
print('wrote', OUT, os.path.getsize(OUT), 'bytes')
