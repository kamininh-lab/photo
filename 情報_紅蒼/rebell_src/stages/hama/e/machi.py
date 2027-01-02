# -*- coding: utf-8 -*-
"""町の人 10 人。大きさは、紅と蒼の小さい姿（0.62 倍）にそろえる。
姿：sw 座る, sb まばたき, so 注文（手をあげる）, se/sf 食べる（にこにこ・口あけ）, sk こまる, w0〜w3 歩く。足もと（座る時は机のむこうのふち）が基準"""
import os as _o; _R = _o.path.normpath(_o.path.dirname(_o.path.abspath(__file__)) + '/../../..'); _H = _R + '/stages/hama'      # rebell_src と、ここ（元の絵 e/src/・字体 e/ji/・途中の物 tmp/ は、手元だけ）
from px import *
LN = '#140c26'; W, H, CX = 52, 62, 26.
HADA = {0: R('#8c4630 #b8683f #dc9660 #f2bc86 #ffdcb0'), 1: R('#9a5648 #cc7f62 #eeaa84 #fccdaa #ffe8cf'), 2: R('#6e3626 #955033 #bc7448 #d99a68 #f0c090')}
SIRO_ = R('#7d86b4 #a5aed2 #cdd5ea #ecf1fa #ffffff'); KON = R('#141c44 #22306a #344a92 #4f6cb8 #7e9cd8'); AKA = R('#6a1830 #9c2a3c #cf4a4a #ee7a62 #ffb090'); MID = R('#143c3a #22604e #3a8a62 #64b47a #a6dc9a'); KI = R('#8a5218 #bc7e20 #e6ac34 #f8d05c #fff0a0'); CHA = R('#3c2220 #5e382a #86573a #ae7e54 #d4ac7c'); MUR = R('#3c2460 #5c3a8a #8458b4 #ae86d8 #dabcf4'); MIZ = R('#1c5478 #2f7ea4 #54aac8 #8ad2e2 #c8f2f4'); HAI = R('#3a3c54 #585c78 #7e849e #aab0c4 #d6dae6'); MOMO = R('#8a3458 #bc5478 #e4809c #f8aebc #ffd8dc')
KURO = R('#120e22 #221c38 #383052 #574d78 #8a80ac'); KURI = R('#2c1420 #4c2428 #743c30 #a05c3e #cc8a58'); SIRA = R('#686c8c #9297b2 #bcc1d4 #dfe3ec #ffffff'); AKG = R('#3c1426 #641f2c #94382e #c05e3a #e89058')
# no: 名、肌、髪の色、髪形、服の形と色、背（頭の下から足まで）、つけ物
DARE = [
    dict(na='漁師のおじい', h=2, k=SIRA, f='hage', s='hatimaki', fuku='tshirt', c=SIRO_, c2=KON, se=21, hige=1, sibo=1),
    dict(na='割烹着のおばあ', h=1, k=SIRA, f='dango', s='', fuku='kappogi', c=SIRO_, c2=MUR, se=18, sibo=1),
    dict(na='若い母', h=1, k=KURI, f='matome', s='', fuku='blouse', c=MIZ, c2=SIRO_, se=23),
    dict(na='麦わらの男の子', h=0, k=KURO, f='mijika', s='mugiwara', fuku='tank', c=AKA, c2=KON, se=14, ko=1),
    dict(na='おさげの女の子', h=0, k=KURI, f='osage', s='', fuku='onepi', c=KI, c2=SIRO_, se=14, ko=1),
    dict(na='港の荷役', h=2, k=KURO, f='karu', s='towel', fuku='tank', c=KON, c2=CHA, se=25, futo=2),
    dict(na='役場の人', h=1, k=KURO, f='siti', s='megane', fuku='shirt', c=SIRO_, c2=AKA, se=23),
    dict(na='三線のおじさん', h=0, k=KURI, f='karu', s='', fuku='hana', c=AKA, c2=KI, se=22, hige=2, futo=1),
    dict(na='農家の人', h=0, k=AKG, f='matome', s='kasa', fuku='mompe', c=MID, c2=KON, se=20),
    dict(na='お姉さん', h=1, k=AKG, f='naga', s='hana', fuku='onepi', c=MOMO, c2=SIRO_, se=23)]


def E(w, h, cx, cy, rx, ry, p=2.): x, y = grid(w, h); return np.abs((x - cx) / rx) ** p + np.abs((y - cy) / ry) ** p < 1
def V(cx, cy, rx, ry): x, y = grid(W, H); return np.clip(.66 - .30 * (x - cx) / rx - .34 * (y - cy) / ry, .02, .98)
def nuru(im, m, v, P, dit=.15):
    b = blank(W, H); shade(b, m, np.clip(v, .01, .99), P, dit); o = dil(m) & ~m; paint(im, o, tuple(int(c) for c in (np.array(P[0]) * .42 + np.array(hx(LN)) * .5))); im[m] = b[m]
def T(im, x, y, c): 
    x, y = int(x), int(y)
    if 0 <= y < H and 0 <= x < W: im[y, x] = (*(hx(c) if isinstance(c, str) else [int(v) for v in c]), 255)
def B(im, x, y, w, h, c): [T(im, x + i, y + j, c) for i in range(w) for j in range(h)]


def hito(n, pose):
    d = DARE[n]; im = blank(W, H); HD, K, C, D = HADA[d['h']], d['k'], d['c'], d['c2']; ko = d.get('ko', 0); fu = d.get('futo', 0); suw = pose[0] == 's'; aru = int(pose[1]) if pose[0] == 'w' else -1; x, y = grid(W, H)
    yure = 1 if aru in (1, 3) else 0; se = d['se']; gr = 58; asi = 8 if ko else 11; tate_ = 13 if suw else se; ya = (gr if suw else gr) - tate_ - 1 - yure; hr, hh = (9.2, 8.6) if ko else (8.8, 8.8); hy = ya - hh + 2.2; hx_ = CX + (1 if not suw else 0); kata = (5.2 if ko else 6.6) + fu * 1.1
    if d['f'] == 'naga': nuru(im, (E(W, H, hx_ - 1, hy + 6, hr + 2, 15, 2.6)) & (y < ya + 11), V(hx_, hy + 4, 12, 15), K)
    if d['f'] == 'osage':
        for s in (-1, 1): m = E(W, H, hx_ + s * 10.2, hy + 9, 2.6, 6.2); nuru(im, m, V(hx_ + s * 10, hy + 8, 3, 6), K); B(im, hx_ + s * 10.2 - 1.5, hy + 12, 3, 2, AKA[3])
    if d['f'] == 'dango': nuru(im, E(W, H, hx_ - 1, hy - 9, 4.4, 3.8), V(hx_, hy - 9, 4, 4), K)
    if d['f'] == 'matome': nuru(im, E(W, H, hx_ - 8.5, hy + 4, 3.6, 5.), V(hx_ - 8, hy + 3, 4, 5), K)
    if d['s'] == 'kasa': nuru(im, E(W, H, hx_, hy + 7, 11.5, 7) & (y > hy), V(hx_, hy + 6, 11, 9), SIRO_)
    # 足
    if not suw:
        st = {0: (-3.6, 3.8), 1: (-1, 1.6), 2: (3.6, -3.8), 3: (1.6, -1)}[aru]; zub = D if d['fuku'] in ('tshirt', 'tank', 'shirt', 'hana', 'mompe') else HD; zub = KON if d['fuku'] == 'shirt' else CHA if d['fuku'] == 'hana' else zub
        for i, s in enumerate(st):
            q, _, _ = stroke(W, H, [(CX - 1 + i * 2, gr - asi - 1, 2.9 + fu * .4), (CX + s * .6, gr - asi * .5, 2.5), (CX + s, gr - 2, 2.1)], 6); nuru(im, q < 1, V(CX + s, gr - 5, 4, 9) - (.18 if i == 0 else 0), zub); m = E(W, H, CX + s + 1, gr - 1, 3.4, 1.9); nuru(im, m, V(CX + s, gr - 1, 3, 2), CHA if d['fuku'] != 'shirt' else KURO)
    # 胴
    yb = gr + 1 if suw else gr - asi + 1; su = 1.5 if d['fuku'] in ('onepi', 'kappogi') and not suw else 0; m = poly(W, H, [(CX - kata, ya + 1.5), (CX - kata + 2.5, ya - .5), (CX + kata - 2.5, ya - .5), (CX + kata, ya + 1.5), (CX + kata - .4 + su + fu, yb + su * 1.4), (CX - kata + .4 - su - fu, yb + su * 1.4)]); v = V(CX, (ya + yb) / 2, kata + 1, (yb - ya) * .6); nuru(im, m, v, C); g = dict(im=im)
    def nui(k, P, dv=0): b = blank(W, H); k = k & m; shade(b, k, np.clip(v + dv, .01, .99), P, .15); im[k] = b[k]
    f = d['fuku']; 
    if f == 'tank': nui((np.abs(x - CX) < 2.6) & (y < ya + 2.6), HD, .1); nui(((x < CX - kata + 1.6) | (x > CX + kata - 1.6)) & (y < ya + 4), HD)
    if f in ('tshirt', 'onepi', 'blouse'): nui((np.hypot(x - CX, y - ya) < 2.7), HD, .1)
    if f == 'tshirt': nui(np.abs(y - ya - 6) < 1, D, .1)
    if f == 'onepi': nui(((x.astype(int) + y.astype(int) * 2) % 5 == 0) & (y.astype(int) % 3 == 0), D, .3); nui(np.hypot(np.abs(x - CX) - 2.4, y - ya) < 2, D, .2)
    if f == 'hana': [nui(np.hypot(x - CX - a, y - ya - b) < 1.7, D, .15) for a, b in ((-4, 3), (3, 6), (-2, 10), (5, 12), (4, 1.5), (-5, 8))]; nui((np.abs(x - CX) < 2.5 - (y - ya) * .5), HD)
    if f == 'kappogi': nui((np.abs(x - CX) < 3 - (y - ya) * .6), D); nui(np.abs(y - ya - 8) < .6, C, -.3)
    if f == 'shirt': nui(np.abs(x - CX) < 1.1, D); nui((np.abs(np.abs(x - CX) - 2.2) < .8) & (y < ya + 2), C, .3)
    if f == 'blouse': nui((np.abs(x - CX) < 2.6) & (y > ya + 1), D, .1); nui(y > ya + 9, D, -.1)
    if f == 'mompe': nui(((x - y) % 6 < 1), SIRO_, -.1); nui(np.abs(np.abs(x - CX) - (2.6 - (y - ya) * .4)) < .9, SIRO_, .2)
    # 腕
    sode = {'tank': 0, 'shirt': .8, 'kappogi': 1, 'mompe': .9, 'blouse': .7}.get(f, .45); te = pose[1]; sx = kata - .5
    if suw: L = [[(-sx, 2), (-sx - 2, 7), (-sx + 2.5, 10)], [(sx, 2), (sx + 2, 7), (sx - 2.5, 10)]]
    else: q = {0: 1, 1: 0, 2: -1, 3: 0}[aru]; L = [[(-sx, 2), (-sx - 1 + q * 2, 7), (-sx + q * 4, 11)], [(sx, 2), (sx + 1 + q * 1, 7), (sx + q * 3 - 1, 11)]]
    if te == 'o': L[1] = [(sx, 2), (sx + 4.5, 0), (sx + 5, -8)]
    if te in 'ef': L[1] = [(sx, 2), (sx + 2.5, 6), (sx - 1.5, 1.5 if te == 'f' else 4)]
    if te == 'k': L[1] = [(sx, 2), (sx + 3, 5), (sx - .6, -1)]
    for i, l in enumerate(L):
        if suw and te in 'wb' or 1: p = [(CX + a, ya + b, 2. + fu * .3 if j else 2.5 + fu * .3) for j, (a, b) in enumerate(l)]; q, _, t = stroke(W, H, p, 8); mm = q < 1; vv = V(CX + l[1][0], ya + 6, 4, 8); nuru(im, mm, vv, HD); k = mm & (t < sode); b = blank(W, H); shade(b, k, np.clip(vv + .02, .01, .99), C, .15); im[k] = b[k]
    if te in 'ef': [T(im, CX + sx - 3 - j, ya + (1 if te == 'f' else 4) - j * .4, KI[1]) for j in range(5)]
    # 頭
    m = E(W, H, hx_, hy, hr, hh, 2.35); v = V(hx_, hy, hr, hh) + .12; nuru(im, m, v, HD, .1); [nuru(im, E(W, H, hx_ + s * hr, hy + 2, 1.6, 2.2), V(hx_, hy, hr, hh) + .05, HD) for s in (-1, 1)] if d['f'] in ('hage', 'karu', 'mijika', 'siti') else None
    X = int(hx_) + (1 if not suw else 0); Y = int(hy) + 2; eye = pose[1] if suw else 'w'; lc = '#2a1430'; sk = HD[1]; d1 = 4
    for s in (-1, 1):
        ex = X + (s * d1 if s > 0 else -d1 - 1); 
        if eye in 'bf': B(im, ex, Y + 1, 2, 1, lc); T(im, ex + (2 if s > 0 else -1), Y, lc)
        elif eye == 'e': T(im, ex - 0, Y + 1, lc); T(im, ex + 1, Y, lc); T(im, ex + 2 if s > 0 else ex - 1, Y if s < 0 and 0 else Y + 1, lc)
        else:
            h_ = 2 if d.get('sibo') else 3; B(im, ex, Y + 2 - h_ + 1, 2, h_, lc); T(im, ex, Y + 2 - h_ + 1, '#ffffff'); T(im, ex + 1, Y + 2, '#6a4a7a') if h_ == 3 else None; T(im, ex + (2 if s > 0 else -1), Y + 2 - h_ + 1, lc) if n in (2, 4, 9, 8) else None
        by = Y - 3 - (1 if eye == 'o' else 0); bc = K[1] if d['f'] != 'hage' else K[0]; 
        if eye == 'k': T(im, ex + (0 if s > 0 else 1), by, bc); T(im, ex + (1 if s > 0 else 0), by + 1, bc); T(im, ex + (2 if s > 0 else -1), by + 2, bc)
        else: B(im, ex, by, 2, 1, bc); d.get('sibo') and T(im, ex + (2 if s > 0 else -1), by + 1, bc)
        if eye in 'efo' or ko or n in (2, 9): B(im, ex + (1 if s > 0 else -1), Y + 4, 2, 1, tuple(int(c) for c in np.array(HD[2]) * .72 + np.array((255, 90, 96)) * .28))
    mc = '#8a2438'
    if eye in 'of': B(im, X - 1, Y + 4, 2, 2, mc); T(im, X - 1, Y + 5, '#ff8a86')
    elif eye == 'e': B(im, X - 2, Y + 4, 4, 1, mc); B(im, X - 1, Y + 5, 2, 1, mc)
    elif eye == 'k': B(im, X - 1, Y + 5, 3, 1, mc); T(im, X - 2, Y + 6, mc)
    else: B(im, X - 1, Y + 4, 2, 1, mc)
    T(im, X, Y + 2, sk)
    if d.get('hige') == 1: [B(im, X - 4 + j, Y + 5 + (j in (0, 7)), 1, 2 + (1 < j < 6) * 2, K[3 - (j % 2)]) for j in range(8)]; B(im, X - 1, Y + 5, 2, 1, mc)
    if d.get('hige') == 2: B(im, X - 3, Y + 3, 6, 1, K[1])
    if d.get('sibo'): T(im, X - 6, Y + 3, sk); T(im, X + 6, Y + 3, sk)
    # 髪
    kv = V(hx_, hy - 3, hr + 1, hh) + .06 + .10 * np.sin((x - hx_) * 1.9 + (y - hy) * .5); F = d['f']; ou = E(W, H, hx_, hy - .8, hr + 1.1, hh + 1.1, 2.3)
    if F == 'hage': k = ou & (np.abs(x - hx_) > hr - 2) & (y > hy - 5) & (y < hy + 3)
    elif F in ('karu', 'mijika'): k = ou & (y < hy - 3.2 + 1.3 * np.sin(x * 1.6) + .05 * (x - hx_) ** 2 * (1 if F == 'mijika' else .9)); k |= ou & (np.abs(x - hx_) > hr - 1.4) & (y < hy + 1.5)
    elif F == 'siti': k = ou & (y < hy - 2.6 - .42 * (x - hx_ + 4)); k |= ou & (y < hy - 5) | ou & (np.abs(x - hx_) > hr - 1.5) & (y < hy + 1)
    elif F in ('dango',): k = ou & (y < hy - 2.8 - .0 + .06 * (x - hx_) ** 2)
    else: k = ou & ((y < hy - 3.4 + np.abs(((x - hx_ + 30) % 5) - 2.5) * .9) | (np.abs(x - hx_) > hr - 1.9) & (y < hy + (6 if F != 'matome' else 4)))
    nuru(im, k, kv, K); hl = k & (np.abs(y - (hy - 6.2 + .04 * (x - hx_) ** 2)) < .6) & (np.abs(x - hx_ + 1) < 4.6) & (x.astype(int) % 4 != 1); im[hl, :3] = K[4] if F != 'hage' else im[hl, :3]
    # かぶり物
    S = d['s']; bt = (y - (hy - 4.2) + .03 * (x - hx_) ** 2)
    if S == 'hatimaki': k = ou & (np.abs(bt) < 1.5); nuru(im, k, V(hx_, hy - 4, 9, 9) + .1, SIRO_); nuru(im, E(W, H, hx_ + 8.5, hy - 5, 2.2, 1.6), V(hx_ + 8, hy - 5, 2, 2), SIRO_); [T(im, hx_ + a, hy - 4.4 - .03 * a * a, AKA[2]) for a in (-4, 0, 4)]
    if S == 'towel': k = E(W, H, hx_, hy - 1.2, hr + 1.5, hh + 1.3, 2.3) & (bt < 1); nuru(im, k, V(hx_, hy - 6, 10, 7), SIRO_); k2 = k & (np.abs(bt + 2.2) < .7); im[k2, :3] = MIZ[2]
    if S == 'mugiwara':
        k = E(W, H, hx_, hy - 4.4, hr + 5.6, 3.1); nuru(im, k, V(hx_, hy - 4, 15, 3) + .05 * (x.astype(int) % 3), KI); k = E(W, H, hx_, hy - 7, 7.6, 6.2, 2.6) & (y < hy - 4.6); nuru(im, k, V(hx_, hy - 8, 8, 5) + .08 * (y.astype(int) % 2), KI); k = k & (y > hy - 7.2); im[k, :3] = AKA[2]
    if S == 'kasa':
        k = poly(W, H, [(hx_ - 14, hy - 2.5), (hx_ - 2, hy - 13), (hx_ + 2, hy - 13), (hx_ + 14, hy - 2.5), (hx_ + 7, hy - 1), (hx_ - 7, hy - 1)]); nuru(im, k, V(hx_, hy - 7, 14, 6) + .07 * ((x + y * 2).astype(int) % 3), KI); [nuru(im, E(W, H, hx_ + s * 8.4, hy + 3.5, 1.3, 5), V(hx_ + s * 8, hy + 3, 2, 5), SIRO_) for s in (-1, 1)]
    if S == 'megane':
        for s in (-1, 1): a = X + (d1 - 1 if s > 0 else -d1 - 2); [T(im, a + i, Y - 1 + j, '#3a2a5a') for i in range(4) for j in range(5) if i in (0, 3) or j in (0, 4)]
        T(im, X - 1, Y, '#3a2a5a'); T(im, X, Y, '#3a2a5a'); T(im, X + 1, Y, '#3a2a5a')
    if S == 'hana':
        for a in range(5): nuru(im, E(W, H, hx_ + 7 + 2.3 * math.cos(a * 1.257), hy - 5 + 2.3 * math.sin(a * 1.257), 1.8, 1.8), V(hx_ + 7, hy - 5, 4, 4), AKA)
        T(im, hx_ + 7, hy - 5, KI[4])
    o = outline(im, LN); return (o[:gr], CX, gr) if suw else (o, CX, gr)


POSE = ['sw', 'sb', 'so', 'se', 'sf', 'sk', 'w0', 'w1', 'w2', 'w3']
if __name__ == '__main__':
    b = blank(560, 620); b[...] = (150, 118, 98, 255)
    for n in range(10):
        for i, p in enumerate(POSE): a, ax, ay = hito(n, p); over(b, a, i * 55 + 2, n * 62 + 60 - int(ay))
    save(b[:310], _H + '/tmp/h1.png', 2); save(b[310:], _H + '/tmp/h2.png', 2)
