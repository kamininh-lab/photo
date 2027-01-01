# -*- coding: utf-8 -*-
"""背景 5：おばあちゃんの家の縁側を、近くから（夜明け〜朝）。と、機屋（はたや）の軒先。800×360"""
import os as _o; _E = _o.path.dirname(_o.path.abspath(__file__)); _R = _o.path.normpath(_E + '/../../..')      # ここ（元の絵 src/・字体 ji/・途中の物 e/ は、手元だけ）と rebell_src
from ki import *
from dai import KI, KIN, NAWA, AI, AKA, bou, nawa, kana, mokume, LINE
import niwa
from niwa import KAMI, TETSU, YO
W, H = 800, 360
HASI = [96, 352, 608]          # 柱の左はし（幅 12）。あいだに、障子が 4 枚
PW, PH, PY = 61, 152, 92       # 障子 1 枚の幅・高さ・上の位置
ASAI = R('#1a1436 #2c2050 #463166 #6b4a78 #9a6a84 #cf9a8e #f6cfa0 #fff0cc')      # 朝の光のあたる白木


def shoji(seed=0, lx=.5, ly=.4, dim=0.):
    """障子 1 枚"""
    w, h = PW, PH; s = blank(w, h); X, Y = grid(w, h); v = .95 - .10 * np.hypot((X / w - lx) * 1.0, (Y / h - ly) * 1.5) - .10 * (Y / h) + .07 * (noise(w, h, 11, 11, seed) - .5) - dim; shade(s, np.ones((h, w), bool), np.clip(v, .1, .98), KAMI, .8)
    for q in range(3, w, 11): s[:, q] = np.append(KI[2], 255); s[:, q + 1, :3] = np.round(s[:, q + 1, :3] * .86)
    for q in range(4, h - 34, 17): s[q, :] = np.append(KI[2], 255); s[q + 1, :, :3] = np.round(s[q + 1, :, :3] * .86)
    b = bou(w, 34, 7 + seed, False, .20, .60); s[h - 34:] = b; s[h - 34] = np.append(KI[1], 255); s[h - 33, :, :3] = KI[6]; s[h - 30:h - 4:9, 6:w - 6, :3] = KI[2]
    for a, lo, hi in ((slice(0, 4), .34, .86), (slice(w - 4, w), .24, .72)): s[:, a] = bou(4, h, seed + 3, True, lo, hi)
    s[0:4] = bou(w, 4, seed + 9, False, .3, .8); s[:, 0, :3] = KI[0]; s[:, -1, :3] = KI[0]
    y0 = h // 2 + 6; s[y0 - 6:y0 + 7, w - 9:w - 5] = np.append(KI[0], 255); s[y0 - 5:y0 + 6, w - 8:w - 6, :3] = KIN[2]; return s      # 引き手


def oku():
    """障子のむこう。畳と、たたんだふとん、あんどん"""
    w, h = PW, PH; s = blank(w, h); x, y = grid(w, h); shade(s, np.ones((h, w), bool), np.clip(.34 - .0010 * np.abs(y - 60) + .20 * np.exp(-(((x - 46) / 22) ** 2 + ((y - 84) / 34) ** 2)) + .06 * (mokume(w, h, 6) - .5), .04, .8), R('#120c22 #1f1430 #34203c #533344 #7c4c48 #b0744e #e2ab62 #ffe09a'), .5)
    f = y > 112; shade(s, f, np.clip(.36 + .0050 * (y - 112) + .10 * ((y % 3) < 1.2) + .10 * (noise(w, h, 9, 1.2, 5) - .5), .05, .8), R('#1a1a30 #2a2c40 #41463f #5f6546 #868a56 #b3b070 #dcd596'), .4); s[112, :, :3] = KI[1]; s[113, :, :3] = KI[4]
    for yy, c in ((106, '#d8cfe8'), (112, '#b9a8d6'), (118, '#e8dff0')):      # ふとん（二枚。ひとつは、もうぬけがら）
        m = (((x - 14) / 26) ** 4 + ((y - yy - 6) / 5.4) ** 4) < 1; paint(s, dil(m) & ~m, LINE); P = R('#3a2c58 #6a5588 #a08cbc') if c != '#b9a8d6' else R('#5c0f38 #a01f48 #dc3c58'); shade(s, m, np.clip(.72 - .10 * (y - yy - 4) - .006 * x + .16 * (noise(w, h, 7, 3, yy) - .5), .05, .95), np.vstack([P, np.array([hx(c)], np.uint8)]), .4)
    m = (np.abs(x - 47) < 8) & (y > 70) & (y < 106); shade(s, m, np.clip(.96 - .02 * np.abs(y - 90) - .03 * np.abs(x - 47), .3, .99), KAMI, .5); paint(s, (np.abs(x - 47) < 9) & (np.abs(y - 70) < 1.4) | (np.abs(x - 47) < 9) & (np.abs(y - 106) < 1.4) | (np.abs(np.abs(x - 47) - 8) < .9) & (y > 70) & (y < 112), KI[1]); return s


def amado(seed=0):
    """雨戸：板をならべた戸（機屋の、まだ閉まっている戸）"""
    w, h = PW, PH; s = blank(w, h); X, Y = grid(w, h); k = (X // 12).astype(int); v = .34 + .20 * (mokume(w, h, seed + 3, True, 3.0) - .5) + .08 * np.sin(k * 2.7 + seed) - .0008 * Y; shade(s, np.ones((h, w), bool), np.clip(v, .05, .8), KI, .4); s[:, 0::12, :3] = KI[0]; s[:, 1::12, :3] = KI[4]
    for q in (0, 48, 100, h - 7): s[q:q + 7] = bou(w, 7, seed + q, False, .26, .66); s[q + 6, :, :3] = KI[0]
    s[:, 0, :3] = KI[0]; s[:, -1, :3] = KI[0]; return s


KUTU = ('...KKKKKK...', '..KdDDDDdK..', '.KbdDDDDdbK.', '.KBbddddbbK.', '.KBhhBBhbdK.', 'KbBhBddBBbdK', 'KbBhHhBBBbdK', 'KbBBhBBBBbdK', 'KdbBBBBBbddK', '.KddddddddK.', '..KKKKKKKK..')
KUTUIRO = dict(K='140a22', D='300f15', d='512629', b='7d4242', B='9a5656', h='b27674', H='e5bcb6')


def kutu(ura=False):
    """ぬいだローファーの、片方。前から見た形"""
    im = blank(12, 11)
    for y, l in enumerate(KUTU):
        for x, c in enumerate(l):
            if c != '.': im[y, x] = hx(KUTUIRO[c]) + (255,)
    return im[:, ::-1].copy() if ura else im



def ie(kind):
    im = blank(W, H); x, y = grid(W, H); X1 = 640; asa_ = kind == 'asa'
    # 右の庭（家のかどの、むこう）
    over(im, mori(W, H, niwa.line(120, 26, 186, 3), 3.4, HA2, 3, tone=.42), 0, 0); over(im, mori(W, H, niwa.line(80, 22, 206, 8), 6.0, HA, 8, tone=.30, dark=.2), 0, 0); im[:, :X1 - 30] = 0; im[262:] = 0
    for cx, t, rw, sd in ((690, 126, 23, 13), (748, 104, 27, 15), (792, 134, 24, 17)): niwa.fukugi(im, cx, t, 258, rw, sd)
    w = wall(W, 50, 6, cs=11); im[214:264, X1 - 10:] = w[:50, X1 - 10:]; im[214, X1 - 10:, :3] = ISHI[6]
    g = sand(W, 244, 5, h0=104); im[256:] = g[:104]; over(im, outline(g[:0], LINE), 0, 0) if False else None
    for a, b, yy, sd in ((X1, 800, 266, 5), (X1 + 40, 760, 300, 7)): grass(im, a, b, yy, sd, HA, H=(4, 11), tone=(2, 6))
    # 仏桑華（ぶっそうげ）の生け垣
    r = np.random.RandomState(4); crown(im, [(676, 238, 30, 24, -.02), (724, 244, 28, 20, .02), (780, 238, 32, 24, -.02)], HA, 'as', 8, L=(5, 7), W=(1.8, 2.6), dens=.40, lo=1, hi=6)
    HANA = R('#5c0f38 #a01f48 #dc3c58 #ff6a62 #ffb0a0')
    for cx, cy in ((660, 232), (684, 246), (702, 228), (730, 240), (752, 250), (770, 226), (792, 240)):
        for k in range(5): t = k * 1.257 + cx; m = np.hypot(x - cx - math.cos(t) * 3.4, y - cy - math.sin(t) * 3.0) < 2.9; shade(im, m, np.clip(.62 - .10 * (y - cy) - .05 * (x - cx) + .1 * math.sin(k * 2), .05, .95), HANA, .3)
        d, s, t = stroke(W, H, [(cx, cy, .9), (cx + 3, cy - 4, .7), (cx + 5, cy - 5, .9)], 6); paint(im, d < 1, KIN[5])
    # 床下
    m = (x < X1 - 6) & (y >= 312) & (y < 348); shade(im, m, np.clip(.10 - .003 * (y - 312), 0, 1), YO, .5)
    for px in (30, 214, 400, 586): over(im, bou(14, 34, px, True, .12, .5, YO), px, 312); over(im, wall(26, 11, px, cs=10, moss=.2), px - 6, 340)
    # 壁
    m = (x < X1) & (y < 250); shade(im, m, np.clip(.20 + .10 * (mokume(W, H, 4) - .5), 0, 1), KI, .4)
    # 欄間（らんま）：たてごうし
    for a in (HASI[0] + 12 - 256, HASI[0] + 12, HASI[1] + 12):
        x0, x1 = max(0, a), a + 244
        if x1 <= 0: continue
        m = (x >= x0) & (x < x1) & (y >= 48) & (y < 82); shade(im, m, np.clip((.78 if asa_ else .16) - .010 * np.abs(y - 66) - .0012 * np.abs(x - 260) + .06 * (noise(W, H, 9, 9, 3) - .5), .04, .95), KAMI if asa_ else YO, .7)
        for q in range(x0, x1, 7): im[48:82, q:q + 2] = np.append(KI[2], 255); im[48:82, q, :3] = KI[4]
        im[64:66, x0:x1, :3] = KI[3]; im[48, x0:x1, :3] = KI[0]; im[81, x0:x1, :3] = KI[0]
    # 戸
    n = 0
    for a in (HASI[0] + 12 - 256, HASI[0] + 12, HASI[1] + 12):
        for k in range(4):
            sx = a + k * PW; n += 1
            if sx + PW <= 0: continue
            over(im, shoji(n, (260 - sx) / PW, .5, min(.26, abs(sx - 230) * .0009)) if asa_ else amado(n), sx, PY)
    over(im, bou(X1, 11, 21, False, .26, .80), 0, 82); over(im, bou(X1, 5, 22, False, .3, .9), 0, 244); im[93, :X1, :3] = KI[0]; im[81, :X1, :3] = KI[0]; im[249, :X1, :3] = KI[0]
    # 桁と、軒の垂木
    over(im, bou(X1 + 4, 15, 27, False, .24, .78), 0, 33); m = (y < 33) & (x < X1 + 26); shade(im, m, np.clip(.12 + .06 * (mokume(W, H, 9) - .5), 0, .5), YO, .4)
    for px in range(6, X1 + 22, 22): over(im, bou(9, 30, px, True, .16, .62, KI), px, 2); im[31:33, px:px + 9, :3] = KI[0]
    over(im, bou(X1 + 28, 6, 29, False, .30, .90), 0, 0); im[6, :X1 + 28, :3] = KI[0]
    # 柱
    for i, px in enumerate([-160] + HASI):
        if px < -12: continue
        p = bou(14, 206, 31 + i, True, .30, .92); over(im, outline(pad(p, 1, 0, 1, 0), LINE), px - 2, 44)
        for yy in (86, 246): im[yy, px - 1:px + 13, :3] = KI[1]
    # 縁側の板。手前ほど広い
    e = blank(X1 + 8, 54); X, Y = grid(X1 + 8, 54); g = mokume(X1 + 8, 54, 6, cut=3.4); v = .74 + .0030 * Y - .0010 * np.abs(X - 250) + .22 * (g - .5); ed = [0, 6, 13, 22, 33, 45, 54]
    for i in range(6): m = (Y >= ed[i]) & (Y < ed[i + 1]); v = np.where(m, v + .05 * math.sin(i * 2.4) - .10 * ((Y - ed[i]) / (ed[i + 1] - ed[i])), v)
    shade(e, np.ones((54, X1 + 8), bool), np.clip(v, .05, .96), KI, .35)
    for i in ed[1:6]: e[i, :, :3] = KI[1]; e[i + 1, :, :3] = KI[6]
    r = np.random.RandomState(6)
    for i in range(6):
        for q in range(int(r.randint(20, 90)), X1, 190): e[ed[i]:ed[i + 1], q, :3] = KI[1]; e[(ed[i] + ed[i + 1]) // 2, q - 3, :3] = KI[0]; e[(ed[i] + ed[i + 1]) // 2, q + 3, :3] = KI[0]
    over(im, e, 0, 248); f = bou(X1 + 8, 11, 23, False, .20, .80); over(im, f, 0, 301); im[300, :X1 + 8, :3] = KI[7]; im[301, :X1 + 8, :3] = KI[5]; im[312, :X1 + 8, :3] = hx(LINE); im[248:313, X1 + 8] = np.append(hx(LINE), 255)
    # 沓脱石と、ほのかの くつ。人の家でも、つま先を庭へ向けて、そろえてぬぐ
    s = wall(120, 22, 44, cs=60, moss=.05); s[:4, :, :3] = ISHI[6]; s[4, :, :3] = ISHI[5]; over(im, outline(s, LINE), 300, 326); im[329, 334:362, :3] = ISHI[3]
    for k in range(2): over(im, kutu(k == 1), 335 + k * 13, 319)
    grass(im, 0, 300, 352, 9, HA, H=(4, 10), tone=(1, 5), n=70); grass(im, 420, 640, 352, 10, HA, H=(4, 10), tone=(1, 5), n=60)
    if not asa_:
        # 機屋：軒に竹ざおと、かんばん
        b = R('#0f1a24 #21402f #3f6b3c #6f9a4a #a9c667 #dfeb9c'); over(im, outline(bou(420, 5, 61, False, .3, .98, b), LINE), 118, 104)
        for q in range(140, 530, 38): im[104:109, q, :3] = b[1]; im[104, q + 1, :3] = b[5]
        for q in (150, 500): over(im, nawa(4, 26, True, NAWA, 3), q, 80)
        from moji import word, kazari
        k = bou(30, 72, 91, True, .34, .80); over(k, kana(30, 5), 0, 0); over(k, kana(30, 5), 0, 67)
        for i, c in enumerate('はた'): m, _ = word('kaisei-decol', c, 22, 0); m = m[8:-8, 8:-8] if m.shape[0] > 30 else m; q = blank(m.shape[1], m.shape[0]); paint(q, m, KI[0]); over(k, q, (30 - m.shape[1]) // 2, 8 + i * 29)
        over(im, outline(k, LINE), 60, 128)
    return im


def yane(h=150):
    """屋根（縦の画面で、軒の上に見える）。足もとが、絵の上のはしにつながる"""
    im = blank(W, h); x, y = grid(W, h); X1 = 640; sl = y / h; m = x < X1 + 26 - 92 * (1 - sl); rust = fbm(W, h, 26, 4, 13, cy=40); wv = np.cos((x - y * .30) * 2 * math.pi / 8.); v = .50 + .22 * wv - .16 * (y % 34 < 1.6) + .55 * (rust - .5) - .10 * sl + .10; shade(im, m, np.clip(v, .04, .97), TETSU, .4); im[:3][m[:3]] = np.append(TETSU[6], 255); e = dil(m) & ~m; paint(im, e, LINE); return im


def l_sita():
    im = niwa.suna()[104:].copy(); r = np.random.RandomState(8)
    for a, b, yy, sd in ((0, 60, 20, 3), (180, 260, 34, 4), (532, 590, 42, 5), (610, 672, 70, 6), (270, 332, 104, 7), (416, 470, 64, 8), (700, 800, 40, 9), (0, 120, 92, 10)): grass(im, a, b, yy, sd + 40, HA, H=(4, 12), tone=(1, 4), n=int((b - a) * .42))
    return im


# ---------------- 小さな物 ----------------
def haribako(ake=False):
    """針箱：引き出しつきの、小さな木の箱。ake = ふたが開いている"""
    w, h = 46, 40; im = blank(w, h); x, y = grid(w, h); b = bou(40, 22, 5, False, .30, .82); over(im, outline(pad(b, 1, 1, 1, 1), LINE), 2, 15)
    for yy in (24, 31): im[yy, 4:42, :3] = KI[1]
    for yy in (20, 27, 34): paint(im, np.hypot(x - 23, y - yy) < 2.0, KIN[1]); paint(im, np.hypot(x - 23, y - yy) < 1.4, KIN[5])
    for a in (3, 39): im[16:38, a:a + 4] = kana(4, 22, studs=())
    if ake:
        l = bou(40, 13, 9, False, .20, .62); over(im, outline(pad(l, 1, 1, 1, 1), LINE), 2, 1); im[14:17, 4:42, :3] = KI[0]; d = np.hypot((x - 15) / 1.1, y - 14.5); m = (d < 4.6) & (y < 16); shade(im, m, np.clip(.8 - .12 * (y - 11), 0, 1), AKA); im[6:14, 13:15, :3] = (230, 236, 250); im[7:13, 18:19, :3] = (200, 210, 235); paint(im, np.hypot(x - 31, y - 14) < 3.2, KIN[3])
    else:
        l = bou(42, 6, 9, False, .44, .96); over(im, outline(pad(l, 1, 1, 1, 1), LINE), 1, 10); over(im, kana(8, 7, studs=()), 19, 11); paint(im, np.hypot(x - 23, y - 15) < 1.2, KIN[6])
    return im


def omamori(big=True):
    """大島紬のはぎれのお守り。泥染めの、つやのある黒に、こまかい亀甲の絣。紅いひもの、二重叶結び"""
    w, h = 44, 66; im = blank(w, h); x, y = grid(w, h); body = poly(w, h, [(8, 31), (15, 23), (29, 23), (36, 31), (36, 63), (8, 63)]); P = R('#06060f #0e0d1c #17152a #242040 #393560 #5d5888 #a39fca #efedff'); v = .20 + .05 * (x < 11) - .0015 * (y - 40); g = np.exp(-(((x - 8) - (62 - y) * .55 - 2) / 3.2) ** 2); v = v + .44 * g; shade(im, body, np.clip(v, .03, .84), P, .35)
    # 亀甲の絣：白い点を、六角にならべる
    for j in range(7):
        for i in range(6):
            cx, cy = 10 + i * 5 + (j % 2) * 2.5, 34 + j * 4.6
            for a in range(6):
                X, Y = int(cx + math.cos(a * math.pi / 3 + .52) * 2.6), int(cy + math.sin(a * math.pi / 3 + .52) * 2.4)
                if 10 <= X < 35 and 33 <= Y < 61: im[Y, X, :3] = P[5]
            X, Y = int(cx), int(cy)
            if 10 <= X < 35 and 33 <= Y < 61: im[Y, X, :3] = P[7]
    ed = body & ~(np.roll(body, 1, 0) & np.roll(body, 1, 1) & np.roll(body, -1, 1)); paint(im, ed, P[5]); xi, yi = x.astype(int), y.astype(int); st = body & (((xi == 10) | (xi == 33)) & (y > 34) & (yi % 3 < 2) | (yi == 60) & (x > 10) & (x < 34) & (xi % 3 < 2)); paint(im, st, AKA[4]); f = body & (np.abs(y - 31) < .7); paint(im, f, P[0]); f = body & (np.abs(y - 32.4) < .7); paint(im, f, P[4]); paint(im, dil(body) & ~body, LINE)
    def himo(pts, r=1.35):
        d, s_, t = stroke(w, h, pts, 14); m = d <= 1; paint(im, dil(m) & ~m, LINE); shade(im, m, np.clip(.60 - .32 * s_ + .10 * np.sin(t * 60), .1, .97), AKA)
    himo([(22, 25, 1.35), (15, 17, 1.35), (13, 8, 1.35), (18, 3, 1.35), (22, 2.4, 1.35), (26, 3, 1.35), (31, 8, 1.35), (29, 17, 1.35), (22, 25, 1.35)])
    himo([(22, 27, 1.3), (18, 35, 1.3), (16.6, 42, 1.3)]); himo([(22, 27, 1.3), (26, 35, 1.3), (27.4, 41, 1.3)])
    for X, Y in ((16.4, 44.6), (27.6, 43.6)): m = (np.abs(x - X) < 1.9 + (y - Y) * .16) & (np.abs(y - Y) < 3.2); paint(im, dil(m) & ~m, LINE); shade(im, m, np.clip(.9 - .13 * (y - Y + 3), .1, .98), AKA)
    for a, b in ((-3.4, 0), (3.4, 0), (0, -2.6), (0, 2.6)): m = np.hypot((x - 22 - a) / 2.9, (y - 26 - b) / 2.3) < 1; paint(im, dil(m) & ~m, LINE); shade(im, m, np.clip(.78 - .10 * (y - 24 - b) - .06 * (x - 22 - a), .1, .97), AKA)
    paint(im, np.hypot(x - 22, y - 26) < 1.6, AKA[2])
    if big: return im
    from PIL import Image as I
    im = np.array(I.fromarray(im, 'RGBA').resize((w // 2, h // 2), I.BOX)); al = im[..., 3] > 110; im[..., 3] = al * 255; return outline(pad(im, 1, 1, 1, 1), LINE)


def kurenai(h=132):
    """紅（主人公の、正面の絵）。原画のドットから縮める"""
    from honoka import tidi, kmeans, OMO
    from PIL import Image as I
    a = np.asarray(I.open(_E + '/src/kurenai_shomen.png').convert('RGB')).astype(np.float32); H0, W0 = a.shape[:2]; bg = np.array([118, 122, 140], np.float32); d = np.sqrt(((a - bg) ** 2).sum(2)); m = d < 26; from collections import deque
    seen = np.zeros((H0, W0), bool); q = deque([(0, i) for i in range(0, W0)] + [(H0 - 1, i) for i in range(W0)] + [(i, 0) for i in range(H0)] + [(i, W0 - 1) for i in range(H0)])
    while q:
        yy, xx = q.popleft()
        if yy < 0 or xx < 0 or yy >= H0 or xx >= W0 or seen[yy, xx] or not m[yy, xx]: continue
        seen[yy, xx] = True; q.extend(((yy + 1, xx), (yy - 1, xx), (yy, xx + 1), (yy, xx - 1)))
    # 腕や足のあいだに かこまれた背景
    m2 = (d < 16) & ~seen; lab = np.zeros((H0, W0), bool)
    for sy in range(0, H0, 4):
        for sx in range(0, W0, 4):
            if m2[sy, sx] and not lab[sy, sx]:
                g = []; q = deque([(sy, sx)]); lab[sy, sx] = True
                while q:
                    yy, xx = q.popleft(); g.append((yy, xx))
                    for u, v in ((yy + 1, xx), (yy - 1, xx), (yy, xx + 1), (yy, xx - 1)):
                        if 0 <= u < H0 and 0 <= v < W0 and m2[u, v] and not lab[u, v]: lab[u, v] = True; q.append((u, v))
                if len(g) > 260:
                    for u, v in g: seen[u, v] = True
    al = (~seen).astype(np.float32); ys, xs = np.where(al > 0); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; s = h / (y1 - y0); w = int((x1 - x0) * s) + 6
    import honoka
    T, Hb = honoka.TAKE, honoka.HABA; honoka.TAKE, honoka.HABA = H0, W0; ax, ay = honoka.ASIX, honoka.ASIY; honoka.ASIX, honoka.ASIY = (x0 + x1) / 2, y1
    try: c, A = tidi(np.dstack([a, al * 255]), w, h + 6, w / 2, h + 3, s)
    finally: honoka.TAKE, honoka.HABA, honoka.ASIX, honoka.ASIY = T, Hb, ax, ay
    k = A >= .5; P = c[k]; pal = kmeans(P * OMO, 44) / OMO; o = blank(w, h + 6); o[k, :3] = np.clip(pal[(((P[:, None] - pal[None]) * OMO) ** 2).sum(2).argmin(1)] + .5, 0, 255).astype(np.uint8); o[k, 3] = 255; return suasi(outline(o, '#140a22'))


# 紅の、素足。長ぐつをぬいだ、朝の家の中の姿（原画は長ぐつなので、すねから下だけを描きたす。上は原画のまま）
HADA = dict(K='140a22', D='35143a', P='661a45', q='7f3154', R='984655', r='bf5b6a', S='ef6963', s='f88c7b', m='f3a794', l='fdc6a1', h='fdd7bc', W='faeee8')
SUASI = {103: ('12KDr',), 104: ('12KDSshhhhlmSSrDK', '38KDRSsmlhhhhrPK'), 105: ('11KDSslhhhhlmSrPK', '38KDRSsmlhhWlSRK'), 106: ('11KDSshhhhlmsSRK', '38KPrSmlhhhhlSRK'), 107: ('11KPSshhhlmmsrDK', '38KPrSmlhhhhlSqK'), 108: ('11KPSmhhhlmsSRK', '38KPrSmlhhhhlSqK'),
    109: ('11KPslhhhlmSrqK', '39KPSmlhhhlmSqK'), 110: ('10KPSmhhhlmsSRK', '39KPSmlhhhlmrK'), 111: ('10KPSmhhhlmsrqK', '39KPSmlhhhlmrK'), 112: ('10KPSmhhlmsSRK', '40KPslhhlmSRK'), 113: ('10KPSlhhlmsrqK', '40KPslhhlmSqK'), 114: ('10KPslhlmsSRK', '41KRmhhlmSqK'), 115: ('10KPshhlmsrqK', '41KRmhhlsrK'), 116: ('10KPshhlsSRK', '41KRmhhlsrK'),
    117: ('10KPshlmsSRK', '41KRmhlmsrK'), 118: ('10KPshlmsrqK', '41KRmhlmsrK'), 119: ('10KPshlmsrK', '41KRmhlmsrK'), 120: ('9KPSmhlmsSRK', '41KSlhlmsrK'), 121: ('9KPSlhlmsSRK', '40KRshhlmsrqK'), 122: ('9KPslhhlmSRK', '40KRslhhlmsrKK'), 123: ('8KPslhhhlmsrK', '40KRslhhhlmsSrK'), 124: ('8KPslhhhlmsrK', '39KPrslhhhhlmmsSKK'),
    125: ('7KPslhhhhlmmSqK', '39KPrsmlhhhhhlmssSK'), 126: ('7KPslhhhhllmSqK', '39KPrsmlhhhhhhhlmsSKK'), 127: ('6KPslhhhhhllmsrK', '39KPRSsmlhhhhhhhhlmsSK'), 128: ('6KPshhmhmhmlhhlrK', '39KPRSssmlhhhhhhhhllmmRK'), 129: ('6KrmRlRhRhRhhlrK', '39KPRrSsmmlhhhhhhmRlhhmrK'), 130: ('6KPsPmPmPlPhlsPK', '40KPRrSssmllllmsRmllsrK'), 131: ('7KKKKKKKKqrSqK', '40KPqRRrqqqqrSSSrqSSSrK'), 132: ('16KKK', '41KKKKKKKKKKKKKKKKKKK')}


def suasi(o):
    import re
    ys, xs = np.where(o[..., 3] > 0); Y, X = ys.min(), xs.min(); r = o.copy(); r[Y + 104:] = 0; r[Y + 103, :X + 14] = 0      # 数は、まわりの空きを切った絵の上の場所
    for y, l in SUASI.items():
        for t in l:
            x, t = re.match(r'(\d+)(.*)', t).groups()
            for i, c in enumerate(t): r[Y + y, X + int(x) + i] = hx(HADA[c]) + (255,)
    return r


def layers(): return [('asa', ie('asa')), ('hata', ie('hata')), ('yane', yane()), ('sita', l_sita())]


if __name__ == '__main__':
    import time; t = time.time(); L = dict(layers()); print(time.time() - t); k = kurenai(); print(k.shape)
    import fune
    for n in ('asa', 'hata'):
        o = fune.l_sky()[440:].copy(); o = np.vstack([o, blank(W, H - o.shape[0])]); over(o, L[n], 0, 0)
        if n == 'asa': over(o, oku(), 108 + 61, 92); over(o, shoji(3, .9, .5), 108, 92); over(o, k, 108 + 61 - 4, 262 - k.shape[0]); over(o, haribako(True), 420, 236); over(o, haribako(False), 480, 236); over(o, omamori(), 540, 190); over(o, omamori(), 584, 190); over(o, omamori(False), 550, 256)
        save(o, f'out/{n}2.png', 2)
