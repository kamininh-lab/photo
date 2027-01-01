# 願いの貝 24 枚の字を、1 枚の絵（1024×1024）にまとめる。字の中身は、ページの talk.js の WISH と同じ（node で読む）
#   python -X utf8 Tools/make_wishes.py <rebell_src/stages/ryugu/talk.js の場所>  → Assets/Ryugu/Data/wishes.png（rebell_src/unity/ryugu/ の中で走らせるなら、場所は書かなくてよい）
#   ますの置き方は Life/Shapes.cs の Cell(id) と同じ：0 番だけ 512×288（はじめに、近くで見せるため）、ほかは 256×144。いちばん下の 16 行は、いつも白
import json, math, os, random, subprocess, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'Assets', 'Ryugu', 'Data', 'wishes.png'); TALK = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', '..', 'stages', 'ryugu', 'talk.js'); F = 'C:/Windows/Fonts/'
if not os.path.isfile(TALK): raise SystemExit('talk.js の場所を、うしろに書いてください: ' + TALK)
WISH = json.loads(subprocess.run(['node', '-e', "const w={};global.window=w;eval(require('fs').readFileSync(process.argv[1],'utf8'));process.stdout.write(JSON.stringify(w.RYUGU.WISH))", TALK], capture_output=True, check=True).stdout.decode('utf8'))
# 書いた人の手つき：書体・太らせ方・ゆがみ・墨の色。だれの願いかは、どこにも書かない（字だけで、感じてもらう）
KID, TEEN, NEAT, PEN, ROUND = ('UDDigiKyokashoN-B.ttc', 1, 1.5), ('UDDigiKyokashoN-R.ttc', 2, 0.7), ('HGRSKP.TTF', 2, 0.35), ('HGRGY.TTC', 2, 0.3), ('HGRSMP.TTF', 3, 0.9)
BLACK, BLUE, RED, GREEN, BROWN, VIOLET = (46, 34, 44), (34, 62, 128), (164, 40, 54), (36, 98, 72), (92, 52, 34), (92, 48, 122)
HAND = { 0: (TEEN, BLACK), 1: (KID, BLUE), 2: (TEEN, BLACK), 3: (ROUND, VIOLET), 4: (KID, BROWN), 5: (TEEN, BLUE), 6: (KID, BLACK), 7: (KID, RED), 8: (ROUND, GREEN), 9: (NEAT, BLACK), 10: (KID, BLACK), 11: (KID, GREEN), 12: (TEEN, VIOLET), 13: (KID, BROWN), 14: (ROUND, BLUE), 15: (TEEN, GREEN), 16: (ROUND, RED), 17: (KID, VIOLET), 18: (TEEN, BLACK), 19: (ROUND, RED), 20: (TEEN, RED), 21: (PEN, BLACK), 22: (KID, BLUE), 23: (NEAT, BROWN) }
def cell(i): return (0, 0, 512, 288) if i == 0 else (512 + 256 * ((i - 1) % 2), 144 * ((i - 1) // 2), 256, 144) if i < 5 else (256 * ((i - 5) % 4), 288 + 144 * ((i - 5) // 4), 256, 144)
S = 4; sheet = Image.new('RGB', (1024, 1024), (255, 255, 255))
for i, text in enumerate(WISH):
    x0, y0, w, h = cell(i); (font, fat, wild), ink = HAND[i]; rnd = random.Random(i * 97 + 5); W, H = w * S, h * S; mask = Image.new('L', (W, H), 0); lines = text.split('\n'); size = min(W * 0.565 / len(lines[0]), W * 0.70 / len(lines[-1]), H * 0.62 / len(lines) / 1.18, H * 0.205)      # 貝は、上の行のある所のほうが、せまい
    base = H * (1 - 0.545) - size * 1.22 * (len(lines) - 1) / 2; slope = (rnd.random() - 0.5) * 0.045 * wild
    for r, line in enumerate(lines):
        step = size * (1.02 if wild < 0.5 else 0.97); x = W / 2 - step * (len(line) - 1) / 2 + (rnd.random() - 0.5) * size * 0.4 * wild; y = base + r * size * 1.22
        for c in line:
            if c not in ' 　':
                z = size * (1 + (rnd.random() - 0.5) * 0.16 * wild) * (0.90 if '\u3041' <= c <= '\u309f' else 1.0); f = ImageFont.truetype(F + font, int(z)); q = Image.new('L', (int(size * 2), int(size * 2)), 0); ImageDraw.Draw(q).text((size, size), c, fill=255, font=f, anchor='mm', stroke_width=int(round(fat * w / 256)))
                q = q.rotate((rnd.random() - 0.5) * 11 * wild, resample=Image.BICUBIC); ox = int(x - size + (rnd.random() - 0.5) * size * 0.10 * wild); oy = int(y - size + slope * (x - W / 2) + (rnd.random() - 0.5) * size * 0.13 * wild); mask.paste(ImageChops.lighter(mask.crop((ox, oy, ox + q.width, oy + q.height)), q), (ox, oy)); x += step
            else: x += step * 0.55
    # 筆の濃さのむら（なめらかな乱れ）
    grain = Image.effect_noise((max(8, W // 24), max(8, H // 24)), 70).resize((W, H), Image.BICUBIC).point(lambda v: int(min(255, max(170, 150 + v * 0.62)))); mask = ImageChops.multiply(mask, grain).filter(ImageFilter.GaussianBlur(S * 0.22)).resize((w, h), Image.LANCZOS); sheet.paste(Image.new('RGB', (w, h), ink), (x0, y0), mask)
sheet.save(OUT, optimize=True); print('wishes', len(WISH), os.path.getsize(OUT) // 1024, 'KB')
