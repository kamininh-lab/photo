# -*- coding: utf-8 -*-
"""四人の「砂に腰をおろす姿」「うとうとする姿」。主君の原画の点をそのまま使い、腰から上と、脚だけを組みなおす（新しい顔や服は描かない）"""
import numpy as np


def over(D, S, x, y, k=1.):
    """S を D の (x, y) へ重ねる。k = 明るさ"""
    h, w = S.shape[:2]; d = D[y:y + h, x:x + w].astype(float); s = S[:d.shape[0], :d.shape[1]].astype(float).copy(); s[..., :3] *= k; a = s[..., 3:] / 255; b = d[..., 3:] / 255; o = a + b * (1 - a); c = (s[..., :3] * a + d[..., :3] * b * (1 - a)) / np.maximum(o, 1e-6); D[y:y + h, x:x + w] = np.concatenate([c, o * 255], -1).round().astype(np.uint8)


def kiru(im, y0, y1, x0, x1):
    return im[y0:y1, x0:x1].copy()


def asi_nobasu(im, y0, y1, x0, x1):
    """立っている脚を、左へ 90 度たおして、前へ投げ出した脚にする"""
    return np.rot90(kiru(im, y0, y1, x0, x1), 1).copy()


def ue(im, hem, te=()):
    """腰から上。hem = 裾の下の行。te = 裾より下に出ている手の四角 (y1, x0, x1)"""
    o = im.copy(); o[hem:] = 0
    for y1, x0, x1 in te: o[hem:y1, x0:x1] = im[hem:y1, x0:x1]
    ys = np.where(o[..., 3].any(1))[0]; return o[:ys.max() + 1]


def nagedasi(body, leg, hem, lx, W, tooi=(3, -3), sita=0):
    """脚を前へ投げ出した姿。lx = 脚のつけ根の x"""
    H = max(body.shape[0], hem) + 2; D = np.zeros((H, W, 4), np.uint8); g = hem + sita; h = leg.shape[0]; over(D, leg, lx + tooi[0], g - h + tooi[1], .72); over(D, leg, lx, g - h); over(D, body, 0, 0); return D[:g + 1]


def orisiki(body, legs, hem, lx, W, top):
    """脚をたたんで座る姿。legs = 膝から下の絵（裾の線から下）"""
    h = legs.shape[0]; H = top + h; D = np.zeros((H, W, 4), np.uint8); over(D, legs, lx, top); over(D, body, max(0, 0), 0); return D


def tukuru(moto):
    """moto(人, こま) → (絵, ax, ay)。返り：{名: (絵, ax, ay)}"""
    o = {}; K = lambda f: moto('k', f); A = lambda f: moto('a', f); H = lambda f: moto('h', f)
    # 紅：脚を前へ投げ出す
    k0 = K('idle0')[0]; leg = asi_nobasu(k0, 50, 74, 20, 35)
    for i, f in enumerate(('idle0', 'idle2')): b = ue(K(f)[0], 48, ((50, 1, 9), (50, 29, 35))); D = nagedasi(b, leg, 48, 25, 54); o[f'k_suwaru{i}'] = (D, 24, D.shape[0] - 1)
    for i, f in enumerate(('sad2', 'sad3')): b = ue(K(f)[0], 47, ((50, 0, 12),)); D = nagedasi(b, leg, 47, 19, 50); o[f'k_neru{i}'] = (D, 22, D.shape[0] - 1)
    # 蒼：脚をたたんで座る
    asi = kiru(A('down1')[0], 47, 61, 0, 38)
    for i, f in enumerate(('idle0', 'idle2')): b = ue(A(f)[0], 50, ((55, 14, 23), (55, 39, 47))); D = orisiki(b, asi, 50, 3, 47, 47); o[f'a_suwaru{i}'] = (D, 28, D.shape[0] - 1)
    for i, f in enumerate(('sad2', 'sad3')): b = ue(A(f)[0], 50, ((55, 19, 27),)); D = orisiki(b, asi, 50, 3, 47, 47); o[f'a_neru{i}'] = (D, 28, D.shape[0] - 1)
    # ひなた：脚を前へ投げ出す
    h0 = H('idle0')[0]; leg = asi_nobasu(h0, 36, 56, 14, 25)
    for i, f in enumerate(('idle0', 'idle2')): b = ue(H(f)[0], 38, ((40, 0, 12), (41, 20, 26))); D = nagedasi(b, leg, 39, 17, 40, (2, -2)); o[f'h_suwaru{i}'] = (D, 16, D.shape[0] - 1)
    return o
