# REBELL のストーリー（あらすじ・全会話・ボス戦の台詞・エンディング）を Word に書き起こす。
# 会話は 65_talk.js の R.TALKS から、そのまま取り出す。
import re, io, sys
from docx import Document
from docx.shared import Pt, RGBColor, Mm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

SRC = sys.argv[1]
OUT = sys.argv[2]
talk_js = io.open(SRC + r'\js\65_talk.js', encoding='utf-8').read()

# ---- 会話を取り出す ----
body = talk_js[talk_js.index('R.TALKS = {'):talk_js.index('// 話し手ごとの見た目')]
TALKS = {}
for m in re.finditer(r'\n    (\w+): \[(.*?)\n    \]', body, re.S):
    items = []
    for it in re.finditer(r"\{ who: '(\w+)'.*?text: \[(.*?)\] \}", m.group(2)):
        items.append((it.group(1), re.findall(r"'([^']*)'", it.group(2))))
    TALKS[m.group(1)] = items

NAME = {'kurenai': '紅', 'aoi': '蒼', 'shikaku': '四角', 'kurose': '黒瀬', 'idachi': '井立', 'mako': '大森', 'saki': '大倉', 'tamarin': 'たまりん', 'sannomiya': '三ノ宮', 'knight': '帝国騎士', 'honoka': '梨之迫'}
COL = {'kurenai': RGBColor(0xD0, 0x2C, 0x86), 'aoi': RGBColor(0x1E, 0x6F, 0xC0), 'shikaku': RGBColor(0xB0, 0x7A, 0x00),
       'kurose': RGBColor(0x7A, 0x3C, 0xC0), 'idachi': RGBColor(0x14, 0x7A, 0x96), 'tamarin': RGBColor(0x1E, 0x8A, 0x4E), 'sannomiya': RGBColor(0x2A, 0x5A, 0xB4), 'knight': RGBColor(0x50, 0x54, 0x64)}
JP = 'Yu Mincho'; JPG = 'Yu Gothic'

doc = Document()
sec = doc.sections[0]
sec.page_width, sec.page_height = Mm(210), Mm(297)
for s in ('left_margin', 'right_margin'): setattr(sec, s, Mm(22))
sec.top_margin = sec.bottom_margin = Mm(20)

def set_font(style_or_run, name, east):
    style_or_run.font.name = name
    rpr = style_or_run.element.get_or_add_rPr() if hasattr(style_or_run.element, 'get_or_add_rPr') else style_or_run._element.get_or_add_rPr()
    rf = rpr.find(qn('w:rFonts'))
    if rf is None: rf = OxmlElement('w:rFonts'); rpr.append(rf)
    rf.set(qn('w:eastAsia'), east); rf.set(qn('w:ascii'), name); rf.set(qn('w:hAnsi'), name)

st = doc.styles['Normal']; set_font(st, JP, JP); st.font.size = Pt(10.5)
st.paragraph_format.space_after = Pt(4); st.paragraph_format.line_spacing = 1.35
for lv, sz, col in (('Title', 26, RGBColor(0x3A, 0x14, 0x70)), ('Heading 1', 16, RGBColor(0x3A, 0x14, 0x70)), ('Heading 2', 12.5, RGBColor(0x55, 0x2A, 0x90))):
    s = doc.styles[lv]; set_font(s, JPG, JPG); s.font.size = Pt(sz); s.font.bold = True; s.font.color.rgb = col
    s.paragraph_format.keep_with_next = True
    s.paragraph_format.space_before = Pt(18 if lv == 'Heading 1' else 12 if lv == 'Heading 2' else 0)
    s.paragraph_format.space_after = Pt(6)

def para(text='', bold=False, size=None, color=None, align=None, italic=False, after=None):
    p = doc.add_paragraph()
    if text:
        r = p.add_run(text); r.bold = bold; r.italic = italic
        if size: r.font.size = Pt(size)
        if color: r.font.color.rgb = color
    if align: p.alignment = align
    if after is not None: p.paragraph_format.space_after = Pt(after)
    return p

def note(text):      # 場面の説明（ト書き）
    p = para(text, color=RGBColor(0x60, 0x60, 0x70), size=9.5)
    p.paragraph_format.left_indent = Mm(4)
    return p

def line(who, texts, tag=None):      # 台詞 1 つ: 話し手の名前 + 「台詞」（ゲームの 2 行は改行で）
    p = doc.add_paragraph()
    ind = 20 if len(NAME.get(who, who)) > 3 else 16      # 名前が 4 文字（たまりん）のときは、字下げを広げる
    p.paragraph_format.left_indent = Mm(ind); p.paragraph_format.first_line_indent = Mm(-ind)
    r = p.add_run(NAME.get(who, who)); r.bold = True; set_font(r, JPG, JPG)
    if who in COL: r.font.color.rgb = COL[who]
    p.add_run('\t')
    p.paragraph_format.tab_stops.add_tab_stop(Mm(ind))
    for i, t in enumerate(texts):
        if i: p.add_run().add_break()
        p.add_run(('「' if i == 0 else '　') + t + ('」' if i == len(texts) - 1 else ''))
    if tag:
        rr = p.add_run('　' + tag); rr.font.size = Pt(8.5); rr.font.color.rgb = RGBColor(0x80, 0x80, 0x90)
    return p

def talk(key):
    for who, texts in TALKS[key]: line(who, texts)

def rule():
    p = doc.add_paragraph(); pPr = p._p.get_or_add_pPr(); b = OxmlElement('w:pBdr'); bt = OxmlElement('w:bottom')
    for k, v in (('val', 'single'), ('sz', '6'), ('space', '1'), ('color', 'B8A8E0')): bt.set(qn('w:' + k), v)
    b.append(bt); pPr.append(b)

# ---- 表紙 ----
doc.add_paragraph('REBELL ― 紅蒼交錯', style='Title').alignment = WD_ALIGN_PARAGRAPH.CENTER
para('ストーリー台本', size=14, align=WD_ALIGN_PARAGRAPH.CENTER, color=RGBColor(0x55, 0x2A, 0x90))
para('交わる運命、ぶつかる色。', size=12, align=WD_ALIGN_PARAGRAPH.CENTER, italic=True)
para('サイバーパンク 2D ドットアクション　／　キャラクターデザイン・原案：このみ', size=9.5, align=WD_ALIGN_PARAGRAPH.CENTER, color=RGBColor(0x60, 0x60, 0x70))
para('※ ゲームの現在の版（2026 年 11 月 29 日）の台詞を、そのまま書き起こしたもの。', size=9, align=WD_ALIGN_PARAGRAPH.CENTER, color=RGBColor(0x80, 0x80, 0x90))
rule()

# ---- 登場人物 ----
doc.add_heading('登場人物', level=1)
CHARS = [
    ('紅（くれない）', '大鎌を振るう少女。明るく元気で、荒々しく踏み込む。蒼とともに姫を取り戻しに向かう。のちに帝国から「反逆者（REBELL）」と呼ばれる。'),
    ('蒼（あおい）', '刀を閃かせる少女。落ち着いていて、静かな微笑みのまま流れを読む。紅とは性格も戦い方も正反対。'),
    ('四角 明宏（よすみ あきひろ）', '二人の大鎌と刀を作ったメカニック。通信で二人を支え、道案内と解析を受け持つ。――その正体は、龍を学園に封じ、結界を張った本人。龍を倒させるために二人を導き、最後に裏切る。'),
    ('大森 茉子（おおもり まこ）', '玉龍学園のサポート／ヒーラー。結界が張られる前から学園にいて、取り残された人たちを逃がしてから二人のもとへ駆けつける。紅と蒼のお姉さん役で、紅からは「茉子ねえ」、蒼からは「茉子さん」と呼ばれる。龍との戦いの途中で駆けつける。「無理はしないで。――ちゃんと、私が支えるから。」'),
    ('大倉 咲（おおくら さき）', 'やさしく穏やかな少女。海のいきものや動物と心を通わせ、その力を借りて仲間を支える。平川動物公園で、いきものたちの世話をしていた。第2章の第2話で二人と出会う。第3話では、マンタとイルカたちの力を借りて、海から二人を援護する。第4話では、大きなマンタを操り、背に紅と蒼を乗せて指宿の海を進む。「まかせてください！」'),
    ('たまりん', '黒瀬のメモリーカードをカメラに入れたとき、光の中から現れた、玉に乗った竜の子。こどもっぽくて食いしんぼう。自分のことを「ぼく」と呼び、「くれない」「あおい」「さき」と呼ぶ。小さな緑の竜に変身して、二人を背に乗せて飛ぶ。正体は語られない。'),
    ('三ノ宮先生（さんのみや）', '学園の技術開発ラボの先生。ロボット工学の専門家で、冷静で知的、面倒見がよい。第2章 第4話のあと、指宿の港で四人を迎え、四角が武器に残した「止める仕掛け」を外し、こわれたドローンを直す。「武器もドローンも、ただの道具だ。――正しく使えば、きっと君たちの力になる。」'),
    ('井立 快晴（いだち かいせい）', '鉄塔のてっぺんで立ちはだかる空手家。《龍》を守る者。「守るために、強くなる」。'),
    ('黒瀬 龍士（くろせ りゅうじ）', 'カメラを手にする異色の空手使い。正体と目的は謎。学園で二人の腕を試す。四角の嘘を見抜いていて、最後は二人を逃がすために、おとりとして一人残る。'),
    ('玉龍（ぎょくりゅう）', '紅い月の夜、玉龍学園に姿を現した《龍》。姫をさらったと伝えられている。――だが、その知らせには、もう一つの真実が隠されている（四角が学園に封じていた）。'),
]
t = doc.add_table(rows=0, cols=2); t.style = 'Table Grid'
for n, d in CHARS:
    c = t.add_row().cells; c[0].width = Mm(52); c[1].width = Mm(114)
    rr = c[0].paragraphs[0].add_run(n); rr.bold = True; set_font(rr, JPG, JPG)
    c[1].paragraphs[0].add_run(d)

# ---- 序章 ----
doc.add_heading('序章　あらすじ', level=1)
note('タイトル画面のあと、黒い画面に一行ずつ浮かび上がる。')
STORY = ['紅い月が昇る夜。', '玉龍学園に、巨大な《龍》が姿を現した。', '玉龍の姫が龍にさらわれたという知らせが、街を駆け巡る。', '', 'その知らせを受け、二人の少女が立ち上がった――', '大鎌を振るう 紅（くれない）。刀を閃かせる 蒼（あおい）。', '', 'しかし、二人はまだ知らなかった。', 'その知らせに隠された、もう一つの真実を。']
for s in STORY:
    if not s: para(after=0); continue
    p = para(s, align=WD_ALIGN_PARAGRAPH.CENTER, after=2, bold=(s == 'その知らせに隠された、もう一つの真実を。'), size=(13 if s == 'その知らせに隠された、もう一つの真実を。' else None),
             color=(RGBColor(0xD0, 0x2C, 0x86) if s == 'その知らせに隠された、もう一つの真実を。' else None))

# ---- 全体マップ ----
doc.add_heading('全体マップ　――第1章　KAGOSHIMA CITY', level=1)
note('第1章「KAGOSHIMA CITY」は、第1話〜第4話の 4 つのステージでできている。')
note('あらすじのあと、サイバーパンクの鹿児島市を上空から見た全体マップ「第1章　KAGOSHIMA CITY」が出る'
     '（北が上。左に市街地と甲突川・城山・天文館、中央に錦江湾、右に桜島。湾には紅い月が映っている）。四角が通信で送ってくる作戦図という見立て。')
note('道のりは、左下の台地から甲突川を越えて城山のふもとへ渡る水道橋 → 城山の上にそびえる鉄塔の足もと → 鉄塔のてっぺん → '
     '飛空艇の航路 → 北の玉龍学園（紅い結界のドーム）の真上、と続く。')
note('紅と蒼が道の入口から第1話のマスまで走ってくる。マスの上で決定を押すと、その話が「ステージの前」の会話から始まる。')
note('話をクリアするとマップへ戻り、「新しい道が開いた！」と出て、二人が次のマスまで走る。'
     'クリアした話は選び直して何度でも遊べ、マスには評価（S〜D）の印がつく。まだ行けないマスの名前は「？？？」。'
     '第4話をクリアしたときだけ、マップをはさまずに終章へ進む。')

# ---- 第1話 ----
doc.add_heading('第1話　ネオン廃都の水道橋', level=1)
para('STAGE 1  -  NEON RUINS AQUEDUCT', size=9, color=RGBColor(0x80, 0x80, 0x90))
doc.add_heading('ステージの前', level=2)
note('雨の降るネオンの廃都。水道橋の上に機械兵があふれている。四角から通信が入り、武器のおさらいをする。')
talk('stage1')
doc.add_heading('ボス戦　重機兵ガーディアン', level=2)
note('水道橋の終わり。重機兵ガーディアン（HEAVY GUARDIAN）が、地響きを立てて歩いてくる。')
talk('guard')
note('会話のあと「WARNING　重機兵ガーディアン」の帯が出て、戦いが始まる。')
doc.add_heading('重機兵を倒したあと', level=2)
talk('guard_end')
note('会話が終わると、ステージクリア。')

# ---- 第2話 ----
doc.add_heading('第2話　天を衝く鉄塔', level=1)
para('STAGE 2  -  SKYWARD TOWER', size=9, color=RGBColor(0x80, 0x80, 0x90))
doc.add_heading('ステージの前', level=2)
note('学園へ渡る橋は《龍》の結界で塞がれている。雲の上まで続く鉄塔を、てっぺんまで登るしかない。')
talk('tower')
doc.add_heading('ボス戦　井立 快晴', level=2)
note('鉄塔のてっぺん。風の中で、井立が待っている。')
talk('idachi')
note('戦いの途中、井立の顔が画面に割り込んで叫ぶ。')
line('idachi', ['――受けてばかりだと、思うなよ。'], '（突進のとき）')
line('idachi', ['受けてみろ。', '――蒼天破！'], '（大技のとき）')
line('idachi', ['守るために、強くなる。', '――ここから先は、本気だ！'], '（本気を出したとき。青い闘気をまとう）')
line('idachi', ['――また来たか。', '何度でも、受けて立つ。'], '（やられて、やり直したとき）')
doc.add_heading('井立を倒したあと', level=2)
talk('idachi_end')

# ---- 第3話 ----
doc.add_heading('第3話　紅月の空中回廊', level=1)
para('STAGE 3  -  SKY CORRIDOR', size=9, color=RGBColor(0x80, 0x80, 0x90))
doc.add_heading('ステージの前', level=2)
note('鉄塔のてっぺんから見下ろす、一面の雲海。結界の上を飛空艇の航路が通っている。')
talk('sky')
doc.add_heading('空中回廊', level=2)
note('画面は右上へ止まらずに流れていく。飛空艇・エアカー・浮き足場を乗り継いで進む。足を踏み外すと、四角のドローンが拾い上げてくれる（「四角のドローンが拾い上げた！」）。'
     '最後に大きな飛空艇の甲板に降り立つ。――「着艦！ ― 結界の上を越えた」')
doc.add_heading('着艦したあと', level=2)
note('飛空艇は、学園の真上に浮かんでいる。')
talk('sky_end')
note('会話が終わると、ステージクリア。全体マップに戻り、学園のマスへの道が開く。二人はデッキから飛び降りて、第4話へ。')

# ---- 第4話 ----
doc.add_heading('第4話　玉龍学園　紅い月の下で', level=1)
para('STAGE 4  -  GYOKURYU ACADEMY', size=9, color=RGBColor(0x80, 0x80, 0x90))
doc.add_heading('ステージの前', level=2)
note('結界を越えて、玉龍学園に降り立つ。月はさっきより紅い。')
talk('school')
doc.add_heading('中ボス戦　黒瀬 龍士', level=2)
note('学園の途中。カメラを手にした男が、二人の前に現れる。')
talk('kurose')
note('戦いの途中、黒瀬の顔が画面に割り込む。')
line('kurose', ['この拳、見切れるか！'], '（突進のとき）')
line('kurose', ['遊びは終わりだ。――本気で行くぞ！'], '（本気を出したとき）')
line('kurose', ['腕を上げたな、二人とも。', 'さて、もう少し本気で行くぞ！'], '（金色の闘気をまとい、動きが速くなるとき）')
note('このとき、操作している子が気力を満たして答える（画面下の一言）。')
line('kurenai', ['上等！　こっちも全力で行くよ！'], '（紅のとき）')
line('aoi', ['うん。……おかげで、目が覚めたよ'], '（蒼のとき）')
note('黒瀬を倒すと――')
line('kurose', ['……いい腕だ。二人で、ひとつか'], '（どちらかが倒れているときは「……いい腕だ。その覚悟、見せてもらった」）')
line('kurose', ['いい顔だ、撮らせてもらった。――行け。姫は、龍の足もとだ'], '（シャッターの光）')
doc.add_heading('黒瀬を退けたあと　――通信の向こう', level=2)
note('紅と蒼は先へ走り去る（黒瀬の最初の台詞から）。残った黒瀬が、通信の向こうの四角に話しかける。'
     '四角が黒幕であることを、ここでにおわせる（はっきりとは言わない）。')
talk('kurose_end')
note('会話が終わると暗転し、明けると二人は先へ進んでいる。黒瀬の姿はなく、薬と結晶が残されている。')

doc.add_heading('ボス戦　玉龍', level=2)
note('学園のいちばん奥、桜の並木の先。紅い月を背に、《龍》が姿を現す。戦いが始まると、桜吹雪が舞い散る。')
talk('dragon')
note('龍が岸に降りて羽を休めると――「玉龍が羽を休めている…今だ！」')
note('龍の体力が半分を切ると、真の力を解き放つ――「玉龍が真の力を解き放った…！　動きが速く、一撃が重くなる！」'
     '（紅い炎の気をまとう。風が強まり、桜吹雪に紅い花びらが混じる。空から火球の雨を降らせる技が加わる）')
talk('dragon_rage')
doc.add_heading('助っ人　大森 茉子', level=3)
note('押し切られそうになったところへ、大森 茉子が画面の左上から跳び込んでくる。')
talk('mako')
note('ここから大森は、自分で動いて二人を支える。体力が減るとリカバー（回復）、相棒が倒れるとリザレクション（起こす）、'
     '龍が大技に入るとプロテクション（光の膜で 1 回だけ防ぐ）、手が空くと光弾で龍の頭をねらう。そのたびに、ひとこと声をかける。')
line('mako', ['無理はしないで。……はい、これで大丈夫'], '（リカバーのとき。ほかに「もう、また無茶して。ほら、じっとして」など）')
line('mako', ['起きて。……まだ、終わってないよ'], '（リザレクションのとき）')
line('mako', ['守りは任せて。今のうちに！'], '（プロテクションのとき）')
doc.add_heading('玉龍を倒したあと　――四角の裏切り', level=2)
note('龍が倒れる。喜ぶ二人に、通信の向こうの四角が本当のことを明かす。'
     '龍は、もともと四角が学園に封じていたもの。封じた本人にはとどめが刺せないので、龍を斬れる武器を作り、わざと二人に倒させた。')
note('四角は二人の武器を止め、機械兵に始末を命じる。そこへ大森が割って入り、二人を連れて脱出する。'
     '塞がれた出口は、現れた黒瀬がこじ開ける。黒瀬はおとりとして一人残り、カメラを二人に託す。'
     '（大森の「行くよ」の台詞から、紅・蒼・大森が画面の右へ走り去る。最後は、残った黒瀬と四角の声だけ）')
talk('dragon_end')
note('黒瀬は、ここで倒れる。会話が終わると、ステージクリア。')

# ---- 終章 ----
doc.add_heading('終章　エンディング', level=1)
note('このみさんの原画とともに。')
for s in ['龍は倒れた。だが、姫はまだ結界の中。', '裏切りの夜が明け、街に朝の色が戻る。', '――ふたりの反逆は、ここから始まる。']:
    para(s, align=WD_ALIGN_PARAGRAPH.CENTER, size=12, after=4)
para()
para('第1章　KAGOSHIMA CITY', align=WD_ALIGN_PARAGRAPH.CENTER, size=12, after=0, color=RGBColor(0xB0, 0x80, 0x20))
para('完', align=WD_ALIGN_PARAGRAPH.CENTER, size=16, bold=True, color=RGBColor(0xB0, 0x80, 0x20))
para('THANK YOU FOR PLAYING', align=WD_ALIGN_PARAGRAPH.CENTER, bold=True, color=RGBColor(0x1E, 0x6F, 0xC0))

# ---- 第2章 ----
doc.add_heading('第2章　IBUSUKI・TANIYAMA', level=1)
doc.add_heading('プロローグ', level=2)
note('エンディングで決定を押すと、まがまがしい帝国の城と、不気味な月を背に、一行ずつ浮かび上がる。'
     '（血の色の空。月は縦に裂けた瞳のようで、ひびが走り、血がしたたる。とがった塔のならぶ城には紅い旗と明かり。探照灯が空をなめる）')
for s in ['龍が倒れた、あの夜から――', '長きにわたり、鹿児島の地下で進められていた計画が動き始めた。', 'その夜、玉龍学園から、鹿児島全土に布告が届いた。', '《玉龍帝国》の成立。その玉座に座る者の名は、まだ誰も知らない。', '各地に潜んでいた帝国の機械兵が、一斉に動き出す。', 'そして、帝王直属の騎士たちが姿を現した。', '鹿児島全土は、静かに帝国の支配下へと置かれていく。', '',
          '「龍を討った反逆者（REBELL）を、捕らえよ」――帝国の布告。', '紅と蒼は、反逆者として帝国のお尋ね者となった。', '',
          '信じていた人に、裏切られた。', '守ってくれた人を、置いてきた。', '',
          '――それでも、黒瀬の遺したカメラが、ここにある。', '真実を探しに、二人は南へ向かう。']:
    if not s: para(after=0); continue
    big = s.startswith('――それでも')
    para(s, align=WD_ALIGN_PARAGRAPH.CENTER, after=2, bold=big, size=(13 if big else None), color=(RGBColor(0xD0, 0x2C, 0x86) if big else None))
doc.add_heading('全体マップ', level=2)
note('プロローグが終わると（決定で飛ばせる）、第2章の全体マップが出る。舞台は、鹿児島市の南の谷山から、指宿・開聞岳まで'
     '（北が上。左に薩摩半島、中央に錦江湾、右に大隅半島、上の端に桜島の南側）。')
note('マスは 5 つ。鹿児島市街から、海ぞいに南へ下る道のり: '
     '谷山（海ぞいの工業地帯）→ 平川動物公園 → 喜入（石油の基地）→ 指宿（砂むし温泉と知林ヶ島）→ 開聞岳。')
note('いま遊べるのは第1話（谷山）・第2話（平川動物公園）・第3話（喜入）・第4話（指宿）。ほかのマスは「準備中」で、見て回れるが始められない。Esc でタイトルへ戻る。')

doc.add_heading('第1話　谷山　白昼の臨海通り', level=2)
para('STAGE 1  -  TANIYAMA BAYSIDE', size=9, color=RGBColor(0x80, 0x80, 0x90))
doc.add_heading('ステージの前', level=3)
note('裏切りの夜が明けた、まぶしい昼の谷山。青空の下、港のクレーンとメガソーラー、ヤシの並木がつづく臨海通り。'
     '街のあちこちに、帝国の手配書（WANTED　反逆者 REBELL ― 紅・蒼）が立っている。四角からの通信は、もうない。')
note('学園から二人を連れ出した大森も、まだ一緒にいる。大森は、井立と合流して帝国を調べるため、ここで二人と別行動に移る（「またね」の台詞から、右へ走り去る）。')
talk('taniyama')
doc.add_heading('臨海通り', level=3)
note('第2章では、四角のドローン（2P）は故障していて使えない（テンキーを押すと「故障していて動かない」と出るだけ）。第1章では使える。')
note('第1章の第1話より長い道のりを、右へ走り抜ける。積まれたコンテナを登り、海ぞいの運河を越える。帝国の機兵とドローンが見回っている。ボスはいない。')
note('乗り物と仕掛け: 走るトラックの荷台を乗り継いで、スパイクの帯を越える。運河の上は、クレーンのつり荷や崩れる足場で渡る。ひざの高さのレーザー柵もある。')
note('待ち伏せ（2 か所）: 紅い光の柵に閉じこめられ、現れる機兵とドローンの群れ（2 波）を倒しきるまで進めない。――「待ち伏せだ！ ― 倒しきるまで、先へ進めない」「突破！ ― 道が開いた」')
note('追われる区間（最後）: 帝国の重装ローラー車が後ろから迫る。――「帝国の重装車だ！ ― 追いつかれる前に、走り抜けろ！」'
     '走り抜けると、車は道路標識の柱にぶつかって止まる。――「振り切った！」')
note('通りの終わり、「平川・喜入・指宿」の道路標識の下に着くと――「臨海通りを抜けた！ ― 南へ」')
doc.add_heading('臨海通りを抜けたあと', level=3)
talk('taniyama_end')
note('会話が終わると、ステージクリア。第2章のマップへ戻る。')

doc.add_heading('第2話　夕暮れの動物公園', level=2)
para('STAGE 2  -  HIRAKAWA ZOO', size=9, color=RGBColor(0x80, 0x80, 0x90))
doc.add_heading('ステージの前', level=3)
note('夕焼けの丘の上、平川動物公園。観覧車とロケットの模型が見える。檻には帝国の旗が立ち、動物たちは閉じこめられている。')
talk('hirakawa')
doc.add_heading('園内', level=3)
note('岩を登り、お堀をゴンドラで渡り、いばらの柵や崩れる足場を越えて進む。途中で 1 度、機兵とドローンの待ち伏せがある。')
doc.add_heading('ボス戦　帝国機獣 ベヒモス', level=3)
note('コアラ館の前の広場。ツノとキバと尾をもつ、帝国の機獣が居座っている。四角の助言は、もうない。蒼が動きを読む。')
talk('beast')
doc.add_heading('機獣を倒したあと　――大倉 咲', level=3)
note('隠れていた飼育の手伝いの少女、大倉 咲が駆けてくる。黒瀬から預かっていたメモリーカードを、二人に渡す。'
     'カメラの地図に、次の印（喜入の石油基地）が出る。咲は、同行を申し出る。')
talk('beast_end')
note('会話が終わると、ステージクリア。第2章のマップへ戻る。')

doc.add_heading('第3話　喜入　竜、夕空を翔ける', level=2)
para('STAGE 3  -  KIIRE OIL TERMINAL', size=9, color=RGBColor(0x80, 0x80, 0x90))
doc.add_heading('ステージの前（岸壁）', level=3)
note('平川から、まる一日歩いた次の日の夕方。喜入の岸壁。巨大な石油タンクの列に帝国の旗が並び、炎の塔が燃えている。海にも空にも、機械兵とドローン。'
     'カメラの印がある沖の桟橋の先へは、歩いて行ける道がない。紅・蒼・咲の三人が立っている。')
note('蒼が黒瀬のメモリーカードをカメラに入れると、二人の間にあたたかい光の玉が生まれる（咲の「カメラが、光って……！」）。'
     '光は二人の左へ移り、中から、オレンジの玉に乗った小さな子「たまりん」が現れる。どこから来たのかを聞かれても、たまりんは答えずに話をそらす。')
talk('kiire')
note('最後の台詞「せーの……えいっ！」で、たまりんの足もとに緑と橙の輪が広がり、体が白い光になってのびる。白い円が広がって、画面ぜんぶが白くなる。')
doc.add_heading('空へ', level=3)
note('白い光が引くと、夕焼けの錦江湾の上。たまりんは、小さな緑の竜になっている。ここからは、空の絵の上で話す。')
talk('kiire_fly')
note('会話が終わると、紅と蒼が竜の背に乗って出撃。字幕「― 喜入・石油基地 上空 ―」。')
doc.add_heading('シューティング', level=3)
note('この話だけ、横に進むシューティングになる（約 3 分）。たまりんの竜を動かし、背に乗った紅と蒼が弾を撃つ。'
     '前に乗る子を切りかえると、弾が変わる（紅 = 広がる重い弾、蒼 = まっすぐ速い弾）。体力は紅と蒼の HP で、回復薬も使える。'
     'ゲージがたまると、二人で「紅蒼交錯」を放ち、画面の敵弾を消す。')
note('相手は帝国の機械（ドローン・機雷・ミサイル・飛行船・砲台）。桜島の噴石も飛んでくる。'
     '咲はマンタに乗って海面を走り、水鉄砲で援護する。イルカたちが、回復や鹿児島の名物を打ち上げてくれる（たまりんが食べて喜ぶ）。空は、夕焼けから夜へ変わっていく。')
note('遊んでいる途中、頭の上に短いひとことが出る。')
line('tamarin', ['いっくよー！'], '（出撃）')
line('tamarin', ['すごいすごい！'], '（敵を続けて倒したとき）')
line('tamarin', ['おいしーい！'], '（名物を食べたとき）')
line('tamarin', ['いたたっ！'], '（弾に当たったとき）')
line('kurenai', ['あたしの番！'], '（切りかえて、紅が前へ）')
line('aoi', ['私が撃つね'], '（切りかえて、蒼が前へ）')
line('tamarin', ['おきて…！'], '（どちらかが倒れたとき）')
line('tamarin', ['くすり、つかって！'], '（あぶないとき）')
line('kurenai', ['紅蒼――'], '（紅蒼交錯）')
line('aoi', ['――交錯！'])
line('tamarin', ['さきだ！'], '（咲とマンタが来たとき）')
line('saki', ['まかせてください！'])
line('saki', ['イルカさん、今です！'], '（イルカがアイテムを打ち上げるとき）')
note('中ボスは「帝国機兵長 グリフォン」と、僚機のドローン（会話はなく、名前の字幕だけ）。ここを越えると、やられても中ボスの後から再開できる。')
line('tamarin', ['おっきいの…！'], '（WARNING。雲の向こうから、大きな影）')
doc.add_heading('ボス戦　帝国機竜 リヴァイアサン', level=3)
note('夜の基地の上。機兵を背に乗せた、帝国の機械の竜が現れる。')
talk('kiire_boss')
note('機竜を倒すと、背の機兵が落ちる。だが機竜は止まらない。――「操縦信号 途絶」「機竜、暴走」。目を赤く光らせた「暴走機竜 リヴァイアサン」との、短い最後の戦いになる。')
line('kurenai', ['まだ動くの！？'], '（機竜が暴走するとき）')
line('tamarin', ['まけないもん！'])
doc.add_heading('機竜を落としたあと', level=3)
note('機械の竜が海へ落ちる。空の上、竜の背で（倒れていた子も、ここで目をさます）。カメラがまた光り、次の印が出る。')
talk('kiire_end')
note('会話が終わると、ステージクリア（クリアの画面に、あつめた鹿児島名物と、小さく「SpecialThanks Green4」）。第2章のマップへ戻る。')

doc.add_heading('第4話　指宿　朝の海をマンタで', level=2)
para('STAGE 4  -  IBUSUKI MORNING SEA', size=9, color=RGBColor(0x80, 0x80, 0x90))
doc.add_heading('ステージの前（夜明けの海）', level=3)
note('喜入の夜が明けた朝。指宿の海。町のあちこちから湯けむりが上り、海にも町にも帝国の旗。'
     'カメラの印は、ずっと南の岬（長崎鼻）の先。たまりんは昨日たくさん飛んでまだ疲れていて（一人なら飛べるが、二人を乗せるのは難しい）、今日は咲がマンタを呼ぶ。')
note('画面は、上から見た今和泉の港。街灯のともる桟橋の先に、咲・蒼・紅・たまりんが立って話す。'
     '咲が呼ぶと、大きなマンタが海から浮かび上がり、会話が終わると三人が背に乗って出撃する。')
talk('ibusuki')
doc.add_heading('シューティング（縦）', level=3)
note('この話は、上へ進む縦のシューティングになる（約 3 分）。咲が前で大きなマンタを操り、紅と蒼が背に乗って弾を撃つ。'
     '前に出る子を切りかえると、弾が変わる（紅 = 広がる重い弾、蒼 = まっすぐ速い弾）。体力は紅と蒼の HP で、回復薬も使える。'
     'ゲージがたまると、二人で「紅蒼交錯」を放ち、画面の敵弾を消す。')
note('夜明けの今和泉の港 → 知林ヶ島への砂の道 → 指宿温泉の町と砂むしの浜 → 山川港 → 西大山の菜の花畑 → 長崎鼻の灯台、と北から南へ進む'
     '（画面の右が陸、左が錦江湾。進むにつれて、夜明けから明るい朝になる）。'
     '相手は帝国のドローン・戦闘機・警備艇・機雷・砲台・戦車・輸送機。たまりんは竜の姿で、ときどき上を横切って火を吐き、回復やパワーを落としてくれる。')
line('saki', ['マンタさん、お願いします！'], '（出撃）')
line('tamarin', ['ぼくもいるよー！'], '（たまりんが援護に来たとき）')
line('kurenai', ['あたしの番！'], '（切りかえて、紅が前へ）')
line('aoi', ['私が撃つね'], '（切りかえて、蒼が前へ）')
line('kurenai', ['紅蒼――'], '（紅蒼交錯）')
line('aoi', ['――交錯！'])
note('中ボスは「帝国装甲艇 トリトン」（会話はなく、名前の字幕だけ）。ここを越えると、やられても中ボスの後から再開できる。')
doc.add_heading('ボス戦　帝国機亀 アスピドケロン', level=3)
note('長崎鼻の先の外海。WARNING「竜宮の亀、浮上ス」。海が盛り上がり、甲羅に砲台をのせた巨大な機械の亀が浮かび上がる。')
talk('ibusuki_boss')
note('甲羅はかたく、頭が弱点。甲羅の砲台 4 つは、先にこわすことができる。体力が減るほど、首をふって弾のうずを吐く。')
line('tamarin', ['まけないもん！'], '（ボスの最後の形態）')
doc.add_heading('機亀を倒したあと', level=3)
note('機械の亀が海へ沈む。カメラがまた光り、次の印が出る。')
note('後半は、指宿の港に三ノ宮先生が現れて、四人を迎える。先生は、玉龍学園がもとは平和な学び舎だったこと、いまは「帝国鹿児島玉龍学院」となって管理主義を唱えていることを話す（この間、画面の背景は玉龍帝国の絵になる）。先生は、四角が武器に残した「外から止める回路」を外し、こわれたままだったドローンを直す。直したドローンは、たまりんが動かす。')
talk('ibusuki_end')
note('会話が終わると、ステージクリア。第2章のマップへ戻る。これ以降の第2章のステージでは、2P がテンキーで「たまりんのドローン」を動かせる（それまでは故障中）。')


doc.add_heading('第5話　開聞岳　薩摩富士を駆けのぼれ', level=2)
para('STAGE 5  -  MT. KAIMON HILL CLIMB', size=9, color=RGBColor(0x80, 0x80, 0x90))
doc.add_heading('ステージの前（開聞岳のふもと）', level=3)
note('指宿のあと、一夜明けた朝。開聞岳のふもとの登山口（2 合目）。紅はゆうべ、龍の目の夢でうなされていた。三ノ宮先生が、ラボで組み上げた登山用のバイクを用意している。咲とたまりんは、ふもとで先生と待つ。')
talk('kaimon')
doc.add_heading('バイクのレース（うしろから見た山登り）', level=3)
note('この話は、バイクで山を登るレースになる（約 2 分）。画面はバイクのうしろから見た形で、道は奥へ向かってのびる。紅が運転し、蒼がうしろに乗って刀をふるう。'
     '登山道は山をぐるりと左回りに登るので、道はほとんど左へ曲がりながら、ずっと上り坂。道の右は谷側の崖で、はるか下に海が見える。左の空には、近づいてくる山頂。')
note('↑ で加速、↓ で減速、←→ でハンドル、Shift でターボ（電池を使う）、Space でジャンプ、J で蒼の刀、F で紅蒼交錯。速いほど視界が広がる。道の上の加速板に乗ると一気に加速。'
     'ジャンプ台で宙に浮き、道の上に着地すると「NICE!」、長く飛ぶと「BIG AIR!」。カーブでは谷側へ流され、崖から落ちるとダメージ。')
note('区間: 森（2〜4 合目）→ 帝国の検問（柵のジグザグと砲台）→ 崖ぞいのヘアピン（5 合目。ここを過ぎると、やられてもここから再開）→ 溶岩の原（噴気・溶岩の地割れはジャンプ台で跳び越える）'
     '→ 岩場（落石・転がる岩・砲台）→ 岩のすき間 → 霧 → 雲の上 → 「LAST SPURT」→ 大ジャンプで山頂へ（「山頂到達！ 924m」）。')
note('じゃまをするのは、帝国のバイク兵（体当たり。うしろに地雷を落とす兵・盾を持っていて 2 回斬らないと倒れない兵もいる）、ドローンの爆弾・山腹の砲台の砲弾・落石（落ちる所に赤い印）。体力はバイクの耐久で、回復薬で修理できる。')
note('疾走感（2026-12-02）: 登山口には鳥居がつづき、くぐり抜けて走る。岩場には落石よけの屋根がつづく。ターボと加速板では景色が奥へ吸いこまれるようにぶれ、'
     'きれいに着地すると少し加速する。帝国兵をすれすれで追い抜くと「NEAR MISS!」。エンジンと風の音が、速さにつれて高くなる。')
line('kurenai', ['いっくよー！　つかまってて、蒼！'], '（スタート）')
line('aoi', ['ジャンプ台！　そのまま、まっすぐ！'], '（最初のジャンプ台）')
line('aoi', ['5 合目。……半分、来たね。'], '（5 合目）')
line('kurenai', ['わぁ……！　雲を抜けた！　空を走ってるみたい！'], '（雲の上へ）')
line('kurenai', ['とうちゃーく！　10 合目、山頂だよ！'], '（山頂に着いたとき）')
doc.add_heading('山頂　帝国騎士', level=3)
note('開聞岳の山頂。小さなほこらの前に、黒い鎧の騎士（黒騎士）が、盾と剣を持って立っている。とげのある兜で顔は見えず、紫の光をまとい、目のすき間だけが紅く光る。')
note('騎士は、帝国が治める町のことを静かに語り、帝王が「幼い竜」（たまりん）を探していると告げる。最後の台詞のあと、騎士は紫の風の中に薄れて消える。'
     'そのあと、黒瀬のカメラが光り、黒瀬とその騎士が並んで立つ古い写真が映る（会話の背景に写真の絵）。')
talk('kaimon_end')
note('会話が終わると、ステージクリア。第2章のマップへ戻る。')


doc.add_heading('第6話　池田湖へ　追っ手を振り切れ', level=2)
para('STAGE 6  -  DOWNHILL CHASE TO LAKE IKEDA', size=9, color=RGBColor(0x80, 0x80, 0x90))
doc.add_heading('ステージの前（夕方の山頂）', level=3)
note('騎士が去ったあとの開聞岳の山頂。日が傾き、雲の海が橙に染まる。山の下から、帝国のバイク部隊のエンジンの音が登ってくる（登りで検問を突破したため）。'
     '三ノ宮先生がバイクの無線で、追いつかれる前に一気に下りること、下りはエンジンが熱くなることを伝える。先生・咲・たまりんは池田湖のほとりで待つ。')
talk('ikeda')
doc.add_heading('バイクの逃走（横から見た山下り）', level=3)
note('この話は、横から見たバイクのレースになる（約 2 分）。開聞岳を下って、ふもとの池田湖まで逃げる。道は奥・まん中・手前の 3 本のレーン。'
     '紅が運転し、蒼がうしろに乗って刀をふるう（うしろに乗っているので、横やうしろの兵も斬れる）。')
note('→ で加速、← で減速、↑↓ でレーン、Shift でターボ、Space でジャンプ、J で蒼の刀、F で紅蒼交錯、1 で回復薬。'
     'ターボはエンジンを熱くし、熱がいっぱいになるとオーバーヒート（しばらく遅くなる）。水たまり・川・冷却材で冷える。下り坂では勢いがつく。'
     'ジャンプ台・こぶ・段差で宙に浮き、宙では ←→ で車体をかたむける。着く地面の傾きにそろえると「NICE!」、大きくずれると転倒。')
note('うしろからは帝国のバイク部隊の群れが追ってくる。画面の上に「追っ手まで ○m」。追いつかれると、群れに体当たりされる。'
     '群れからは、体当たり兵・地雷兵（前へ出て地雷を落とす）・盾兵（2 回斬る）・槍兵（となりのレーンを突く。突く前にレーンが赤く光る）が飛び出してくる。')
note('区間: 山頂の岩場（夕方・雲の海）→ 雲の中 → 森の下り坂（倒木・つり橋のこわれた所はジャンプ）→ すすきの原（ここを過ぎると、やられてもここから再開）'
     '→ ふもとの菜の花畑（夜。紅い月がのぼる。横の農道からも兵）→ 池田湖のほとり（湖に開聞岳と月がうつる）。')
note('最後は「追跡部隊の隊長」（大きな黒と金の装甲バイク。紫の光の槍で 2 本のレーンをなぎ払う・前へ出て地雷を並べる・体当たり）。倒すと群れは足を止める。倒せなくても、池田湖に着けばゴール。')
line('kurenai', ['いっくよー！　下りは一気に行くからね！'], '（スタート）')
line('aoi', ['うしろ……！　帝国のバイク部隊が追ってくる。'], '（追っ手が見えたとき）')
line('kurenai', ['わわっ、オーバーヒート！？　エンジンが……！'], '（熱がいっぱいになったとき）')
line('aoi', ['大きいのが来た……！　あれが、隊長。'], '（隊長が来たとき）')
line('kurenai', ['とうちゃーく！　池田湖だよ！'], '（ゴール）')
doc.add_heading('池田湖のほとり', level=3)
note('夜の池田湖。湖に紅い月と開聞岳がうつる。ゴールの旗のそばに、三ノ宮先生の車。先生・咲・たまりんと合流して、山頂のこと（帝国騎士・幼い竜・黒瀬のカメラの写真）を知らせる。')
talk('ikeda_end')
note('会話が終わると、ステージクリア。第2章のマップへ戻る。')

# ---- 第3章 ----（2026-12-02。ステージはまだ無い。プロローグと、名瀬での出会いまで）
doc.add_heading('第3章　AMAMI OSHIMA', level=1)
doc.add_heading('プロローグ', level=2)
note('第2章 第6話（池田湖）をクリアすると、第3章へ進む。月夜の海を背に、ドット文字が下から上へ流れる（決定で飛ばせる）。'
     '（夜明け前の青い海。白く光る月と、海の上の光の道。遠くに湯湾岳のある島の影、手前の岩にガジュマル。光の道の上に、二人を乗せた小舟。海から光の粒が立ちのぼる）')
for s in ['追っ手を振り切った、その夜明け。', '二人は、南の海へと船を出した。', '', '鹿児島のはるか南、黒潮の流れの先に、神々の宿る島がある。', '',
          '海の彼方には、ネリヤカナヤ――神の住む国があると、島の人々は、語り継いできた。', '', '深い森は息をひそめ、白い砂の浜に、波が祈りを運ぶ。', '',
          'けれど、紅い月はこの海の上にも、昇っていた。', '', '島の祈りは、いったい何を守ってきたのか。', '', '神の島は、静かに二人を待っていた。']:
    if not s: para(after=0); continue
    big = s.startswith('神の島は')
    para(s, align=WD_ALIGN_PARAGRAPH.CENTER, after=2, bold=big, size=(13 if big else None), color=(RGBColor(0xB0, 0x80, 0x20) if big else None))
doc.add_heading('全体マップ', level=2)
note('プロローグが終わると、第3章の全体マップ（奄美大島。北が上）が出る。マスは 5 つ: 名瀬（港町）→ 大浜海岸 → 金作原の原生林 → 住用のマングローブ → 古仁屋。'
     '第2章と同じく、クリアした次のマスまで順番に開く。いまはステージがまだ無いので、開いているのは名瀬だけ（「準備中」）。')
doc.add_heading('名瀬の港（案内役との出会い）', level=3)
note('二人が北の海から名瀬のマスに着くと、地図が名瀬へ寄り、町のほうから女の子が歩いてくる。梨之迫 ほのか（なしのさこ ほのか）。'
     'やさしくて、少し天然な、島の案内役。手を振り、おじぎをして、島の道案内を申し出る。')
talk('honoka_meet')
note('会話が終わると、第3章のマップへ戻る。これからは、ほのかが二人の少し前を歩いて道案内をする。')

doc.save(OUT)
print('saved', OUT, {k: len(v) for k, v in TALKS.items()})
