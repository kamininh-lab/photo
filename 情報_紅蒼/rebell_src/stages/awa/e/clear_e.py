# -*- coding: utf-8 -*-
"""本体のクリア画面のうしろに敷く絵（機屋の縁側から見た、朝の海）と、糸の束・泡・ほのかを、ゲームの絵から組む。 python3 clear_e.py → js/09_awa_art.js"""
import numpy as np
from PIL import Image
import os; E = os.path.dirname(os.path.abspath(__file__)); R = os.path.normpath(E + '/../../../unity/awa/Assets/Awa/Resources/') + '/'; L = [l.split() for l in open(R + 'e.txt', encoding='utf-8')]; PG = {int(q[1]): (int(q[2]), int(q[3])) for q in L if q and q[0] == 'P'}
T = {k: Image.open(R + 'e%d.bytes' % k).convert('RGBA') for k in PG}
S = {q[1]: tuple(int(float(v)) for v in q[2:]) for q in L if q and q[0] == 'S'}


def get(na): p, x, y, w, h, ax, ay = S[na]; return T[p].crop((x, y, x + w, y + h))


def haru(b, i, x, y): b.paste(i, (x, y), i)


def e():
    """640x360。空と海（荷揚げ場の朝の空。船は消す）の手前に、機屋の軒・柱・竿・縁側の板"""
    b = Image.new('RGBA', (640, 360)); ox = -58; oy = -6      # ox = 朝日の照りかえしが、枠の右わきに見える所へ
    haru(b, get('f_sky'), ox, oy - 440); y = np.array(get('f_yama')); y[:71, 322:620] = 0; r = np.random.default_rng(5); g = np.cumsum(r.integers(-1, 2, 800)) % 3
    for x in range(250, 322): u = (x - 250) / 72; y[:int(71 - (1 - u * u * (3 - 2 * u)) * 36 + g[x]) if u > 0 else 0, x] = 0      # 荷揚げ場のかげで切れていた山を、海へなだらかに下ろす
    for x in range(620, 690): u = (x - 620) / 70; y[:max(0, int(71 - u * u * (3 - 2 * u) * 34 + g[x])), x] = 0
    haru(b, Image.fromarray(y), ox, 165 + oy); h = get('h_niwa')
    yuka = h.crop((4, 248, 644, 299)); haru(b, yuka, 0, 262); haru(b, yuka.transpose(Image.FLIP_LEFT_RIGHT), 0, 313)      # 縁側の板
    a = np.array(b).astype(float); a[262:, :, :3] *= np.linspace(1.0, .5, 98)[:, None, None]; a[262:264, :, :3] = (255, 214, 140); a[264, :, :3] = (96, 48, 40)
    for x in range(640): a[265:, x, :3] *= .62 + .5 * np.exp(-((x - 552) / 210.) ** 2)      # 朝日のさす所だけ、板が明るい
    b = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); hasi = h.crop((94, 48, 109, 236))
    for x in (54, 569):      # 柱（下は、つぎ足す）
        haru(b, hasi, x, 44); haru(b, h.crop((94, 200, 109, 236)), x, 230)
    haru(b, h.crop((4, 0, 644, 47)), 0, 0)      # 軒
    for x in (112, 512): haru(b, h.crop((149, 82, 156, 103)), x, 42)      # 竿をつる縄
    t = h.crop((122, 102, 142, 109)); n = h.crop((160, 102, 240, 109))
    for x in range(24, 616, 80): haru(b, n.crop((0, 0, min(80, 616 - x), 7)), x, 56)
    haru(b, t.crop((0, 0, 4, 7)), 20, 56); return b.convert('RGB')


def ko():
    """小さな絵の並び（1 段）: 糸の束 5 色・まだ見つけていない束・泡 5 つ・ほのか"""
    k = [get('kase%d' % i) for i in range(5)]; g = np.array(k[0]).astype(float); m = g[..., :3].mean(2, keepdims=True) / 255; g[..., :3] = np.array([40, 34, 74]) + m * np.array([70, 66, 104]); k.append(Image.fromarray(g.astype(np.uint8))); k += [get('tama%d' % i) for i in range(5)]; k += [get('h%d' % i) for i in (84, 85, 86)]
    w = sum(i.width for i in k); s = Image.new('RGBA', (w, max(i.height for i in k))); x = 0; o = []
    for i in k: s.paste(i, (x, 0)); o.append([x, i.width, i.height]); x += i.width
    return s, o


if __name__ == '__main__':
    import base64, io
    def b64(i): f = io.BytesIO(); i.save(f, 'WEBP', lossless=True, quality=100, method=6); return 'data:image/webp;base64,' + base64.b64encode(f.getvalue()).decode()
    k = e(); s, o = ko(); print(o); t = "// 寄り道「泡ほどきの夜」（90_m_zd_awa.js）のクリア画面のうしろの絵: 朝いちばんの機屋の軒先と海（640 x 360）、糸の束 6 つ（18 x 45）・泡 5 つ（28 x 28）・ほのか 3 コマ（42〜44 x 128）の並び。ゲームの中の絵から組んだ（stages/awa/e/clear_e.py）。2026-12-31\nwindow.REBELL_AWA = { e: '%s', ko: '%s' };\n" % (b64(k), b64(s)); open(E + '/../../../js/09_awa_art.js', 'w', encoding='utf-8').write(t); print(len(t))
