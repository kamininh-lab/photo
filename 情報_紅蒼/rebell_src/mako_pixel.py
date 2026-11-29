# -*- coding: utf-8 -*-
"""大森 茉子の立ち姿・動きのドット絵を、手で決めた形から描く（2026-11-29「Claude が描き直す」の要望）。
もとのシート（omori-sprites.png）の絵はぼやけていて、紅・蒼と並べると荒く見えたため。

作り方: ゲームの 1 ドット = 1 マスの小さな絵（幅 30・高さ 36）に、部品（後ろ髪・顔・前髪・ブレザー・スカート・脚・腕）を
  ポーズの数字に合わせて描く → Scale2x で 2 倍の細かさに（ななめの段がなめらかになる）→ 外側に 1 点の濃い紺のふち。
  できた絵は、紅・蒼と同じく「絵の 1 点 = ゲームの 0.5 ドット」（36_mako.js の SC = 0.5）。背丈は約 34 ドット。
見た目はシートと同じ: 黒の長い髪・紺のブレザー・赤いリボン・灰色のプリーツスカート・紺のハイソックス・茶色の靴。目は赤紫。
"""
import numpy as np
from PIL import Image, ImageDraw

W, H, GROUND = 30, 37, 35          # 小さな絵の大きさと、靴の下の行
PAL = {
    '.': None,
    'O': (22, 13, 42),             # ふち・いちばん暗い所
    'h': (30, 24, 44), 'H': (48, 40, 70), 'j': (86, 74, 118),          # 髪（影・地・光）
    's': (226, 166, 150), 'S': (250, 214, 196), 'p': (246, 150, 160),   # 肌（影・地）・ほお
    'e': (150, 32, 84), 'E': (214, 80, 130), 'w': (255, 255, 255),      # 目（地・明）・光
    'm': (160, 50, 64),            # 口
    'b': (30, 32, 58), 'B': (48, 52, 88), 'L': (78, 84, 128),           # ブレザー（影・地・光）
    'W': (236, 234, 244),          # シャツ
    'r': (180, 24, 46), 'R': (236, 58, 76),                             # リボン
    'k': (70, 68, 92), 'K': (102, 100, 124), 'l': (138, 136, 160),      # スカート（影・地・光）
    'n': (30, 32, 54), 'N': (46, 48, 76),                               # ハイソックス
    'f': (82, 40, 26), 'F': (128, 70, 44),                              # 靴
    'g': (120, 255, 200),          # 手の光（回復・魔法）
}
KEYS = [k for k in PAL if k != '.']
IDX = {k: i + 1 for i, k in enumerate(KEYS)}


class Doll:
    def __init__(self):
        self.im = Image.new('P', (W, H), 0)
        self.d = ImageDraw.Draw(self.im)

    def poly(self, pts, c):
        self.d.polygon([(round(x), round(y)) for x, y in pts], fill=IDX[c])

    def line(self, a, b, c, w=1):
        x0, y0 = a; x1, y1 = b; n = int(max(abs(x1 - x0), abs(y1 - y0), 1) * 2)
        for i in range(n + 1):
            t = i / n; x = x0 + (x1 - x0) * t; y = y0 + (y1 - y0) * t
            for dx in range(w):
                for dy in range(w):
                    self.dot(round(x - (w - 1) / 2) + dx, round(y - (w - 1) / 2) + dy, c)

    def dot(self, x, y, c):
        if 0 <= x < W and 0 <= y < H: self.im.putpixel((int(x), int(y)), IDX[c])

    def rect(self, x0, y0, x1, y1, c):
        for y in range(int(y0), int(y1) + 1):
            for x in range(int(x0), int(x1) + 1): self.dot(x, y, c)

    def ell(self, x0, y0, x1, y1, c):
        self.d.ellipse([round(x0), round(y0), round(x1), round(y1)], fill=IDX[c])

    def get(self, x, y):
        return self.im.getpixel((x, y)) if 0 <= x < W and 0 <= y < H else 0


def leg(D, hip, knee, foot, back):
    sk, so, sh = ('s', 'n', 'f') if back else ('S', 'N', 'F')
    D.line(hip, knee, sk, 2)
    ank = (foot[0], foot[1] - 1)
    D.line((knee[0], knee[1] + 1), ank, so, 2)
    D.line((knee[0] - 0.5, knee[1] + 1), (knee[0] + 0.5, knee[1] + 1), 'n' if back else 'n', 1)
    fx, fy = foot
    D.rect(fx - 1, fy, fx + 2, fy + 1, sh); D.dot(fx + 2, fy + 1, 'f')


def arm(D, sh, elbow, hand, back, glow=False):
    c = 'b' if back else 'B'
    D.line(sh, elbow, c, 2); D.line(elbow, hand, c, 2)
    hx, hy = hand
    D.rect(hx - 0.5, hy - 0.5, hx + 0.5, hy + 0.5, 'g' if glow else ('s' if back else 'S'))


def draw(P):
    """P = ポーズ。cx = 腰の x。bob = 上半身の上下。lean = 前かがみ（肩が前へ出る量）。sway = 後ろ髪のなびき（負 = 後ろへ）"""
    D = Doll(); cx = 13 + P.get('dx', 0); bob = P.get('bob', 0); lean = P.get('lean', 0); sway = P.get('sway', 0)
    hy = 1 + bob; shy = hy + 12; wy = 21 + bob
    hc = cx + lean          # 頭のまん中
    # 後ろ髪（長い黒髪。体の後ろ）
    fly = P.get('fly', 0)   # 走る・跳ぶとき、髪が横へ流れる量
    D.poly([(hc - 5, hy + 3), (hc + 4, hy + 3), (hc + 4 + sway * 0.3, hy + 15 - fly), (hc - 3 + sway, hy + 21 - fly * 1.6), (hc - 6 + sway * 1.2, hy + 19 - fly * 1.4)], 'h')
    D.line((hc - 4 + sway * 0.6, hy + 8), (hc - 4 + sway * 1.1, hy + 17 - fly * 1.3), 'H')
    # 後ろの腕・後ろの脚
    a = P['arms']; l = P['legs']
    arm(D, (cx - 3 + lean, shy + 1), (cx + a[0][0], a[0][1] + bob), (cx + a[0][2], a[0][3] + bob), True, P.get('glow'))
    leg(D, (cx - 1, 23 + bob * 0.5), (cx + l[0][0], l[0][1]), (cx + l[0][2], l[0][3]), True)
    leg(D, (cx + 2, 23 + bob * 0.5), (cx + l[1][0], l[1][1]), (cx + l[1][2], l[1][3]), False)
    # スカート（プリーツ）
    fl = P.get('flare', 0)
    D.poly([(cx - 4, wy - 1), (cx + 4, wy - 1), (cx + 5 + fl, wy + 4), (cx - 5 - fl, wy + 4)], 'K')
    for px in (-3, 0, 3):
        D.line((cx + px, wy), (cx + px * 1.25 + (fl if px > 0 else -fl if px < 0 else 0) * 0.5, wy + 3), 'k')
    D.line((cx - 5 - fl, wy + 4), (cx + 5 + fl, wy + 4), 'k')
    D.line((cx - 3, wy - 1), (cx + 3, wy - 1), 'l')
    # ブレザー
    D.poly([(cx - 4 + lean, shy), (cx + 4 + lean, shy), (cx + 4, wy), (cx - 4, wy)], 'B')
    D.line((cx - 4 + lean, shy + 1), (cx - 4, wy), 'b')
    D.line((cx + 4 + lean, shy + 1), (cx + 4, wy - 1), 'L')
    # シャツとリボン
    nx = cx + lean + 1
    D.dot(nx - 1, shy, 'W'); D.dot(nx, shy, 'W'); D.dot(nx + 1, shy, 'W'); D.dot(nx, shy + 1, 'W'); D.dot(nx, shy + 2, 'b')
    D.dot(nx - 1, shy + 1, 'R'); D.dot(nx + 1, shy + 1, 'R'); D.dot(nx, shy + 1, 'r'); D.dot(nx - 1, shy + 2, 'r'); D.dot(nx + 1, shy + 2, 'r')
    # 頭（手で打った形。右向きの 3/4。目・ほお・口がはっきり見えるように、前髪は目の上まで）
    eyes = P.get('eyes', 'open'); head = [r for r in HEAD]
    if eyes == 'shut': head[7] = 'HhSSSSSSSSSH'; head[8] = 'HhOOSSSSOOSH'; head[9] = 'HhSSSSSSSSSH'
    if P.get('mouth') == 'open': head[11] = 'Hh.SSSmSSh..'; head[12] = '.h..sSmSs.h.'
    for r, row in enumerate(head):
        for c, ch in enumerate(row):
            if ch != '.': D.dot(hc - 6 + c, hy + r, ch)
    D.line((hc - 6, hy + 5), (hc - 6, hy + 13), 'H'); D.line((hc + 6, hy + 5), (hc + 6, hy + 11), 'H')      # 横の髪（顔の両わき）
    # 前の腕（いちばん手前）
    arm(D, (cx + 3 + lean, shy + 1), (cx + a[1][0], a[1][1] + bob), (cx + a[1][2], a[1][3] + bob), False, P.get('glow'))
    a = np.array(D.im); a[GROUND:, :] = 0
    return a


def scale2x(a):
    h, w = a.shape; o = np.zeros((h * 2, w * 2), a.dtype)
    def g(y, x): return a[y, x] if 0 <= y < h and 0 <= x < w else -1
    for y in range(h):
        for x in range(w):
            P = a[y, x]; A = g(y - 1, x); B = g(y, x + 1); C = g(y, x - 1); Dd = g(y + 1, x)
            o[y * 2, x * 2] = A if (C == A and C != Dd and A != B) else P
            o[y * 2, x * 2 + 1] = B if (A == B and A != C and B != Dd) else P
            o[y * 2 + 1, x * 2] = C if (Dd == C and Dd != B and C != A) else P
            o[y * 2 + 1, x * 2 + 1] = Dd if (B == Dd and B != A and Dd != C) else P
    o[o < 0] = 0
    return o


def to_rgba(idx):
    h, w = idx.shape; out = np.zeros((h, w, 4), np.uint8)
    for k, i in IDX.items():
        m = idx == i; out[m, :3] = PAL[k]; out[m, 3] = 255
    al = np.pad(out[..., 3] > 0, 1); edge = np.zeros_like(al)      # 外側 1 点のふち（はしで折り返さないよう、まわりに 1 点の余白）
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        edge |= np.roll(np.roll(al, dy, 0), dx, 1)
    edge = (edge & ~al)[1:-1, 1:-1]
    out[edge, :3] = PAL['O']; out[edge, 3] = 255
    return out


# ---------------------------------------------------------------- ポーズ（x は腰からの差、y は小さな絵の行）
def P(arms, legs, **k):
    d = {'arms': arms, 'legs': legs}; d.update(k); return d

IDLE_ARMS = [(-5, 17, -5, 20), (5, 17, 5, 20)]
IDLE_LEGS = [(-1, 28, -2, 33), (2, 28, 3, 33)]
POSES = {
    'idle': [P(IDLE_ARMS, IDLE_LEGS), P(IDLE_ARMS, IDLE_LEGS, sway=-1), P([(-5, 18, -5, 21), (5, 18, 5, 21)], IDLE_LEGS, bob=1, sway=-1)],
    'stance': [P([(-5, 16, -7, 15), (6, 16, 8, 15)], [(-4, 28, -5, 33), (5, 28, 6, 33)], bob=1, flare=1),
               P([(-5, 16, -7, 14), (6, 15, 8, 14)], [(-4, 28, -5, 33), (5, 28, 6, 33)], bob=1, flare=1, sway=-1),
               P([(-5, 17, -7, 15), (6, 16, 8, 15)], [(-4, 28, -5, 33), (5, 28, 6, 33)], bob=2, flare=1)],
    'walk': [P([(-3, 17, -1, 20), (4, 17, 2, 20)], [(-3, 28, -4, 33), (4, 28, 5, 33)], sway=-1),
             P([(-4, 17, -4, 20), (5, 17, 5, 20)], [(0, 28, 0, 33), (2, 27, 1, 32)], bob=-1, sway=-2),
             P([(-5, 17, -7, 19), (6, 17, 7, 19)], [(3, 28, 4, 33), (-2, 28, -4, 33)], sway=-1),
             P([(-4, 17, -4, 20), (5, 17, 5, 20)], [(1, 27, 0, 32), (1, 28, 1, 33)], bob=-1, sway=-2)],
    'run': [P([(-5, 17, -7, 19), (5, 16, 7, 13)], [(-4, 29, -7, 31), (5, 26, 7, 30)], lean=2, sway=-4, fly=3, flare=1),
            P([(-4, 17, -5, 15), (4, 17, 5, 19)], [(-1, 28, -4, 29), (4, 26, 2, 30)], lean=2, bob=-1, sway=-5, fly=4, flare=1),
            P([(-3, 16, -1, 13), (4, 18, 2, 20)], [(5, 26, 7, 30), (-4, 29, -7, 31)], lean=2, sway=-4, fly=3, flare=1),
            P([(-4, 17, -5, 19), (4, 17, 6, 15)], [(4, 26, 2, 30), (-1, 28, -4, 29)], lean=2, bob=-1, sway=-5, fly=4, flare=1)],
    'jump': [P([(-5, 15, -6, 12), (5, 15, 6, 12)], [(-1, 28, -2, 33), (2, 28, 3, 33)], bob=1, sway=0, fly=-1),
             P([(-5, 15, -7, 12), (6, 14, 8, 11)], [(-1, 26, -3, 29), (4, 25, 2, 29)], bob=-1, sway=-1, fly=-2, flare=1),
             P([(-5, 16, -8, 14), (6, 15, 9, 14)], [(-2, 27, -3, 31), (4, 26, 4, 30)], sway=-2, flare=2),
             P([(-5, 16, -7, 18), (6, 16, 8, 17)], [(-2, 28, -3, 33), (3, 28, 4, 32)], sway=1, fly=-2, flare=2),
             P([(-5, 18, -6, 21), (5, 18, 6, 21)], [(-3, 29, -4, 33), (4, 29, 5, 33)], bob=2, sway=-1, flare=1)],
    'shot': [P([(-5, 17, -5, 20), (5, 15, 8, 15)], [(-2, 28, -3, 33), (3, 28, 4, 33)], lean=1),
             P([(-5, 17, -6, 19), (6, 15, 10, 15)], [(-3, 28, -4, 33), (4, 28, 5, 33)], lean=1, glow=True, mouth='open'),
             P([(-5, 17, -5, 20), (5, 15, 8, 16)], [(-2, 28, -3, 33), (3, 28, 4, 33)], lean=1)],
    'cast': [P([(-3, 15, 1, 12), (5, 14, 4, 11)], [(-2, 28, -3, 33), (3, 28, 4, 33)], eyes='shut', glow=True),
             P([(-3, 14, 1, 10), (5, 13, 4, 9)], [(-2, 28, -3, 33), (3, 28, 4, 33)], eyes='shut', glow=True, sway=-1)],
    'heal': [P([(-2, 16, 3, 16), (6, 15, 8, 15)], [(-3, 28, -4, 33), (4, 28, 5, 33)], lean=1, glow=True),
             P([(-2, 15, 4, 14), (6, 14, 9, 13)], [(-3, 28, -4, 33), (4, 28, 5, 33)], lean=1, glow=True, mouth='open')],
    'cheer': [P([(-5, 17, -4, 20), (5, 11, 6, 6)], [(-2, 28, -3, 33), (3, 28, 4, 33)], mouth='open')],
    'victory': [P([(-4, 18, -2, 20), (5, 11, 6, 5)], [(-3, 28, -4, 33), (3, 28, 4, 33)], eyes='shut', mouth='open', sway=-1)],
}
OWN_BOTTOM = {'jump'}
HEAD = ['...HHHHHH...',
        '..HHjjjjHH..',
        '.HHjHHHHHHH.',
        '.HHHHHHHHHHH',
        'HHHHHHHHHHHH',
        'HHHSHHSHHSHH',
        'HHSSSSSSSSSH',
        'HhOOSSSSOOSH',
        'HhewSSSSewSH',
        'HheESSSSeESH',
        'HhpSSSSSSpSH',
        'Hh.SSSmSSh..',
        '.h..sSSSs.h.']      # 跳ぶコマは、足もとを基準に（宙に浮いた姿勢でも、絵の下が基準）


def build():
    """make_mako.py の extract() と同じ形（{名前: [{img, ox, oy}, …]}）で返す"""
    frames = {}
    for name, poses in POSES.items():
        got = []
        for p in poses:
            idx = scale2x(draw(p).astype(np.int16))
            rgba = to_rgba(idx)
            ys, xs = np.where(rgba[..., 3] > 0)
            x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
            crop = rgba[y0:y1, x0:x1]
            cx = (13 + p.get('dx', 0)) * 2 + 1      # 腰のまん中（2 倍の絵の x）
            ground = (GROUND + 1) * 2 if name not in OWN_BOTTOM else y1
            got.append({'img': crop, 'ox': int(cx - x0), 'oy': int(ground - y0)})
        frames[name] = got
    return frames


if __name__ == '__main__':
    import sys
    fr = build(); out = sys.argv[1]
    Z = 4; cw = 40 * Z; rows = len(fr)
    sh = Image.new('RGBA', (cw * 5, rows * (80 * Z // 2 + 10)), (70, 60, 110, 255))
    for r, (k, fs) in enumerate(fr.items()):
        for i, f in enumerate(fs):
            im = Image.fromarray(f['img']); im = im.resize((im.width * Z // 2, im.height * Z // 2), Image.NEAREST)
            sh.alpha_composite(im, (i * cw + 10, r * (80 * Z // 2 + 10) + 2))
    sh.save(out); print(out, {k: len(v) for k, v in fr.items()})
