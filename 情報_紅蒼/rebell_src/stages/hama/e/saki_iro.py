# -*- coding: utf-8 -*-
"""大倉咲の立ち絵・歩く絵の色を、主君の設定シートの色に合わせる。形は一点も動かさない。髪は黒に近い茶紫、上着は黒い紺、タイツは黒、革靴は茶、ひもは赤、えりは白"""
import os as _o; _R = _o.path.normpath(_o.path.dirname(_o.path.abspath(__file__)) + '/../../..'); _H = _R + '/stages/hama'      # rebell_src と、ここ（元の絵 e/src/・字体 e/ji/・途中の物 tmp/ は、手元だけ）
import numpy as np
H = lambda s: np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)], float)
T = np.array([0, .10, .32, .46, .62, .80, 1.0]); L0 = np.array([.10, .15, .225, .275, .345, .44, .62])      # 元の明るさ → 段
R_ = lambda s: np.stack([H(c) for c in s.split()])
KAMI = R_('#150e1c #201726 #2f2436 #3d3046 #57455a #7a6378 #a08a9e'); UWAGI = R_('#0e0d17 #171722 #232532 #2f3244 #474b66 #73779a #b2b6d2'); SUKA = R_('#110f1a #1b1826 #2a2738 #3a364c #545070 #7c7898 #b0acc4'); TAI = R_('#130e18 #1c161f #292129 #372c36 #4c3f4a #6e5e6a #9a8896'); KUTU = R_('#1e100e #301c18 #4a2c24 #663e32 #885a48 #ac806a #d0ae9a'); HIMO = R_('#4a0c1c #6c1226 #9c1a32 #c42a40 #e24a58 #f48084 #ffc0b8')


def nuru(r, l): k = np.interp(l, L0, T); return np.stack([np.interp(k, T, r[:, i]) for i in range(3)], -1)
def naosu(a):
    """a = 一こま（RGBA）"""
    o = a.copy(); m = a[..., 3] > 0
    if not m.any(): return o
    c = a[..., :3].astype(float); l = (c * (.299, .587, .114)).sum(-1) / 255; mx, mn = c.max(-1), c.min(-1); s = (mx - mn) / np.maximum(mx, 1); t = np.where(m)[0].min(); y = np.arange(a.shape[0])[:, None] - t + 0 * c[..., 0]
    warm = c[..., 0] - c[..., 2]; hada = (l > .56) & (warm > 8) | (l > .44) & (warm > 34); aka = (s > .48) & (c[..., 0] > c[..., 2] + 18) & (c[..., 0] > c[..., 1] * 1.55) & (y > 16) & (y < 32); eri = (l > .72) & (abs(warm) <= 14) & (y > 17); me = (c[..., 2] > c[..., 0] * 1.18) & (s > .4) & (y < 20); kuro = m & ~hada & ~aka & ~eri & ~me
    for r, q in ((KAMI, y < 17), (UWAGI, (y >= 17) & (y < 32)), (SUKA, (y >= 32) & (y < 42)), (TAI, (y >= 42) & (y < 58)), (KUTU, y >= 58)): z = kuro & q; o[z, :3] = np.clip(nuru(r, l[z]), 0, 255)
    o[m & aka, :3] = nuru(HIMO, l[m & aka]); z = m & eri; o[z, :3] = np.clip(c[z] * 1.10 + 6, 0, 255); z = m & hada & ~eri; o[z, :3] = np.clip(c[z] * (1.03, 1.02, 1.0), 0, 255); z = m & me; o[z, :3] = np.clip(c[z] * (1.15, 1.0, 1.3) + (10, 0, 14), 0, 255); return o


if __name__ == '__main__':
    import sys; sys.path.insert(0, _H + '/e'); import dare; from PIL import Image; import glob
    dare.M = _H + '/e/src/'; K = ['idle0', 'idle2', 'walk0', 'walk1', 'walk2', 'walk3']; k = 6; W = 0; L = []
    for n in K: a, _, _ = dare.moto('s', n); L.append((a, naosu(a)))
    w = sum(a.shape[1] for a, _ in L) + 8 * len(L); h = max(a.shape[0] for a, _ in L); o = np.zeros((h * 2 + 8, w, 4), np.uint8); o[...] = (96, 92, 116, 255); x = 0
    for a, b in L:
        for j, q in enumerate((a, b)): y = j * (h + 8) + h - q.shape[0]; z = q[..., 3] > 0; o[y:y + q.shape[0], x:x + q.shape[1]][z] = q[z]
        x += a.shape[1] + 8
    im = Image.fromarray(o).convert('RGB').resize((w * k, o.shape[0] * k), 0); g = Image.open(_H + '/e/src/ookura_settei.png').convert('RGB').crop((215, 195, 310, 505)); g = g.resize((g.size[0] * im.size[1] // g.size[1], im.size[1]), 1); z = Image.new('RGB', (im.size[0] + g.size[0], im.size[1])); z.paste(g, (0, 0)); z.paste(im, (g.size[0], 0)); z.save(_H + '/tmp/a4.png'); print(z.size)
