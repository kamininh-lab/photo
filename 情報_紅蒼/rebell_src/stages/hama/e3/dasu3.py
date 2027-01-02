# -*- coding: utf-8 -*-
"""新しい人・敵・生き物を、ぜんぶ描いて、ためておく。kumi.py が読む。
   python3 dasu3.py          → 変わった物だけ描く（/tmp/art3/名.pkl）
   出す物：{名_こま: (RGBA, ax, ay)}"""
import os as _o; _R = _o.path.normpath(_o.path.dirname(_o.path.abspath(__file__)) + '/../../..'); _H = _R + '/stages/hama'      # rebell_src と、ここ（元の絵 e/src/・字体 e/ji/・途中の物 tmp/ は、手元だけ）
import os, sys, pickle, time, hashlib
os.environ.setdefault('OMP_NUM_THREADS', '1')
sys.path.insert(0, _H + '/e3'); sys.path.insert(0, _H + '/e')
OKI = _H + '/tmp/art3/'; D = _H + '/e3/'
MOTO = ['kata.c', 'ko3.py', 'miru.py']
HITO = ['hone.py', 'kamae.py', 'mura3.py']
def kagi(fs): return hashlib.sha1(b''.join(open(D + f, 'rb').read() for f in fs)).hexdigest()[:12]
#      名 → （もと、こまの名の頭）
MONO = {**{f'g{n}': ('m', n, {}) for n in range(10)}, 'him': ('t', 'him'), 'tob': ('t', 'tob'), 'ko': ('k', 'ko'), 'fune': ('k', 'fune'), 'oo': ('k', 'oo'), 'kame': ('k', 'kame'), 'koga': ('k', 'koga'), 'moti': ('h', 'moti'), 'neko': ('h', 'neko'), 'mnt': ('h', 'mnt'),
        'g10': ('m', 3, dict(ko=0, iroA='#4a8a8c', kamiA='#3a2c3a', bob=1), 'idle hanasu utumuku odoroku aruku tomosu suwaru')}
SRC = {'m': MOTO + HITO, 't': MOTO + HITO + ['teki3.py'], 'k': MOTO + HITO + ['teki3.py', 'kage3.py'], 'h': MOTO + HITO + ['teki3.py', 'hoka3.py']}
def kiru(m, ay): m = m.copy(); m[ay + 3:] = False; return m                       # 砂より下は、切る
def kaku(na):
    import miru, numpy as np
    v = MONO[na]; f = OKI + na + '.pkl'; k = kagi(SRC[v[0]]) + repr(v)
    if os.path.exists(f):
        o = pickle.load(open(f, 'rb'))
        if o['k'] == k: return na, 0, len(o['e'])
    t = time.time()
    if v[0] == 'm':
        import mura3; g, B, P = mura3.MURA[v[1]]; E = [(f'{a}{i}', *miru.utu(g, **{'yaw': 36, **v[2], **p})[:2]) for a, L in P.items() if len(v) < 4 or a in v[3].split() for i, p in enumerate(L)]; n, ho, ax, ay, fk = 40, [], 36, 85, .42
    else:
        import teki3, kage3, hoka3; g, P, W, n, ho = teki3.TEKI[v[1]]; E = [(f'{a}{i}', *miru.utu(g, **W, **p)[:2]) for a, L in P.items() for i, p in enumerate(L)]; ax, ay, fk = W['ax'], W['ay'], .5
    E = [(a, c, kiru(m, ay)) if a.startswith('suwaru') or na == 'him' and a.startswith('yasumu') else (a, c, m) for a, c, m in E]; R = miru.sime([(c, m) for _, c, m in E], n, ho, k=fk); pickle.dump(dict(k=k, e={a: (r, ax, ay) for (a, _, _), r in zip(E, R)}), open(f, 'wb')); return na, round(time.time() - t, 1), len(E)
def yomu():
    """ぜんぶの絵。無ければ描く"""
    os.makedirs(OKI, exist_ok=True); import ko3                                   # 先に C を組む
    from multiprocessing import Pool
    with Pool(4) as p:
        for r in p.imap_unordered(kaku, sorted(MONO, key=lambda k: -{'him': 9, 'oo': 8, 'mnt': 7, 'fune': 6}.get(k, 1)), 1): print(*r, flush=True) if r[1] else None
    return {f'{n}_{a}': v for n in MONO for a, v in pickle.load(open(OKI + n + '.pkl', 'rb'))['e'].items()}
if __name__ == '__main__': t = time.time(); o = yomu(); print(len(o), 'こま', round(time.time() - t, 1), '秒', sum(v[0][..., 3].any(1).sum() * v[0][..., 3].any(0).sum() for v in o.values()) / 1e6, 'M 点')
