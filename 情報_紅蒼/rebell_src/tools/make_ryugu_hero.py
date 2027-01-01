# -*- coding: utf-8 -*-
"""指宿の寄り道「竜宮の海へ」（ryugu_sea.html）の、紅と蒼の体と動きだけを、Unity なしで入れかえる。

  組み上がったページの中の Unity の箱（u-data）を開け、`sharedassets0.assets` の 2 つの TextAsset（kurenai・aoi）を、新しい `.bytes` にして詰めなおす。ほかの物は 1 バイトも変えない（詰めたあとに開けなおして、たしかめている）。
  人の形・骨・動きを直したときに使う。海・岩・塗り方（C#・シェーダー）を直したときは、いままでどおり Unity から書き出して make_ryugu.py。

使い方:  python -X utf8 make_ryugu_hero.py kurenai.bytes aoi.bytes [--page もとのページ] [--out 書き出し先]
  `.bytes` は、広場のモデル（stages/hiroba/data/*.kvz）から `node unity/ryugu/Tools/export_hero.js stages/hiroba/kv.js X.kvz <kurenai|aoi> 出力.bytes 動きの名前,…` で作る（動きの名前は、下の UGOKI）。
  要る物: Python の lz4（pip install lz4）
  Unity のプロジェクト（~/UnityProjects/rebell-side-trips/Assets/Ryugu/Data/）の `.bytes` も同じ物にしておかないと、つぎに Unity から書き出したときに、前の姿へもどる。
"""
import argparse, base64, gzip, io, os, re, struct

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
UGOKI = 'idle,stance,walk,run,jump,dash,surprise,sad,joy,tech1,tech3,resolve,trouble,relief,beam,gentle,hatena,startle,laugh,pray,tired,scared,talk,nod,no,wave,call,point,think,lookout,listen,peace,come,crouch,hang,push,float,swim,pick,stun,pinch,p_hifive,p_help,p_hug,p_hand'


# ---------- UnityFS（data.unity3d）を読む ----------
def lz4d(src, size):
    out = bytearray(); i = 0; n = len(src)
    while i < n:
        t = src[i]; i += 1; l = t >> 4
        if l == 15:
            while True:
                c = src[i]; i += 1; l += c
                if c != 255: break
        out += src[i:i + l]; i += l
        if i >= n: break
        o = src[i] | src[i + 1] << 8; i += 2; l = t & 15
        if l == 15:
            while True:
                c = src[i]; i += 1; l += c
                if c != 255: break
        l += 4; p = len(out) - o
        if o >= l: out += out[p:p + l]
        else:
            for k in range(l): out.append(out[p + k])
    assert len(out) == size, (len(out), size); return bytes(out)
class R:
    def __init__(s, b, p=0): s.b = b; s.p = p
    def u32(s): v = struct.unpack_from('>I', s.b, s.p)[0]; s.p += 4; return v
    def i64(s): v = struct.unpack_from('>q', s.b, s.p)[0]; s.p += 8; return v
    def u16(s): v = struct.unpack_from('>H', s.b, s.p)[0]; s.p += 2; return v
    def cs(s): e = s.b.index(b'\0', s.p); v = s.b[s.p:e]; s.p = e + 1; return v.decode()
    def al(s, n): s.p = (s.p + n - 1) // n * n
def read(b):
    r = R(b); sig = r.cs(); ver = r.u32(); a = r.cs(); u = r.cs(); size = r.i64(); cz = r.u32(); uz = r.u32(); fl = r.u32(); info = dict(sig=sig, ver=ver, a=a, u=u, size=size, cz=cz, uz=uz, fl=fl, head=r.p)
    if ver >= 7: r.al(16)
    info['after'] = r.p
    if fl & 0x80: q = len(b) - cz; data = r.p
    else: q = r.p; data = r.p + cz
    raw = b[q:q + cz]; k = fl & 0x3f; bi = raw if k == 0 else lz4d(raw, uz) if k in (2, 3) else None
    if fl & 0x200: data = (data + 15) // 16 * 16
    s = R(bi); h = bi[:16]; s.p = 16; n = s.u32(); B = [(s.u32(), s.u32(), s.u16(), s.i64() if ver >= 9 else 0) for _ in range(n)]; m = s.u32(); D = [(s.i64(), s.i64(), s.u32(), s.cs()) for _ in range(m)]; info.update(hash=h, blocks=B, dirs=D, data=data, rest=bi[s.p:], kind=k); return info
def files(b, i):
    out = bytearray(); p = i['data']
    for u, c, f, o in i['blocks']:
        q = i['data'] + o if i['ver'] >= 9 else p; raw = b[q:q + c]; k = f & 0x3f; assert k in (0, 2, 3), k; out += raw if k == 0 else lz4d(raw, u); p = q + c
    return {n: bytes(out[o:o + s]) for o, s, f, n in i['dirs']}


# ---------- sharedassets0.assets の TextAsset を、入れかえる ----------
def table(b):
    p = 0x30; p = b.index(b'\0', p) + 1; plat = struct.unpack_from('<i', b, p)[0]; p += 4; tt = b[p]; p += 1; assert tt == 0; n = struct.unpack_from('<i', b, p)[0]; p += 4; T = []
    for _ in range(n):
        c, st, si = struct.unpack_from('<iBh', b, p); p += 7
        if si >= 0 or c == 114: p += 16
        p += 16; T.append(c)
    m = struct.unpack_from('<i', b, p)[0]; p += 4; p = (p + 3) // 4 * 4; O = []
    for _ in range(m): O.append((p,) + struct.unpack_from('<qqII', b, p)); p += 24
    return dict(plat=plat, types=T, objs=O, end=p, data=struct.unpack_from('>q', b, 0x20)[0], size=struct.unpack_from('>q', b, 0x18)[0], meta=struct.unpack_from('>I', b, 0x14)[0])
def assets(b, t):
    R = {}
    for at, pid, st, sz, ty in t['objs']:
        if t['types'][ty] != 49: continue
        q = t['data'] + st; l = struct.unpack_from('<I', b, q)[0]; nm = b[q + 4:q + 4 + l].decode(); q += 4 + (l + 3) // 4 * 4; k = struct.unpack_from('<I', b, q)[0]; R[nm] = (at, pid, st, sz, q + 4, k)
    return R
def swap(b, new):
    """new = {名: 中身}。物の並びはそのままに、大きさと場所だけを書きなおす（16 バイトごとにそろえる）"""
    t = table(b); names = {v[1]: k for k, v in assets(b, t).items()}; body = bytearray(); head = bytearray(b[:t['data']]); out = []
    last = sorted(t['objs'], key=lambda o: o[2])
    for at, pid, st, sz, ty in last:
        raw = b[t['data'] + st:t['data'] + st + sz]; nm = names.get(pid)
        if nm in new:
            n = nm.encode(); raw = struct.pack('<I', len(n)) + n + b'\0' * (-len(n) % 4) + struct.pack('<I', len(new[nm])) + new[nm]; raw += b'\0' * (-len(raw) % 4)
        while len(body) % 16: body.append(0)
        struct.pack_into('<qI', head, at + 8, len(body), len(raw)); body += raw
    r = head + body; struct.pack_into('>q', r, 0x18, len(r)); return bytes(r)


# ---------- 詰めなおす ----------
MAX = 131072
def cuts(b):
    """Unity と同じ切り方：物の頭で切り、大きい物は 128 KB ずつ"""
    t = table(b); O = sorted((o[2] + t['data'], o[2] + t['data'] + o[3]) for o in t['objs']); C = [0]
    for i, (s, e) in enumerate(O):
        e = O[i + 1][0] if i + 1 < len(O) else len(b)
        if e - C[-1] > MAX and s > C[-1]: C.append(s)
        while e - C[-1] > MAX: C.append(C[-1] + MAX)
    return C, t
def pack(F, dirs):
    import lz4.block as L
    B = []; D = bytearray(); dd = []; off = 0
    for (o, s, f, n) in dirs:
        b = F[n]; C, t = cuts(b); dd.append((off, len(b), f, n)); off += len(b); C.append(len(b))
        for a, e in zip(C, C[1:]):
            raw = b[a:e]; z = L.compress(raw, mode='high_compression', compression=12, store_size=False); k = 3
            if len(z) >= len(raw): z = raw; k = 0
            while len(D) % 16: D.append(0)
            B.append((len(raw), len(z), k, len(D))); D += z
    bi = bytearray(16) + struct.pack('>I', len(B)) + b''.join(struct.pack('>IIHq', *x) for x in B) + struct.pack('>I', len(dd)) + b''.join(struct.pack('>qqI', o, s, f) + n.encode() + b'\0' for o, s, f, n in dd); z = L.compress(bytes(bi), mode='high_compression', compression=12, store_size=False)
    return B, bytes(D), bytes(bi), z
def bundle(b, F):
    i = read(b); assert i['ver'] == 9 and i['fl'] == 0x243; B, D, bi, z = pack(F, i['dirs']); st = (64 + len(z) + 15) // 16 * 16; n = (st + len(D) + 15) // 16 * 16
    h = b'UnityFS\0' + struct.pack('>I', 9) + b'5.x.x\0' + i['u'].encode() + b'\0' + struct.pack('>qIII', n, len(z), len(bi), 0x243); h += b'\0' * (64 - len(h)); o = h + z; o += b'\0' * (st - len(o)) + D; return o + b'\0' * (n - len(o))
def web(d):
    n = struct.unpack('<I', d[16:20])[0]; p = 20; E = []
    while p < n: o, l, k = struct.unpack('<III', d[p:p + 12]); E.append((d[p + 12:p + 12 + k].decode(), d[o:o + l])); p += 12 + k
    return n, E
def unweb(n, E):
    h = b'UnityWebData1.0\0' + struct.pack('<I', n); o = n
    for k, v in E: h += struct.pack('<III', o, len(v), len(k)) + k.encode(); o += len(v)
    assert len(h) == n; return h + b''.join(v for _, v in E)
def data(raw, new):
    n, E = web(raw); assert unweb(n, E) == raw; b = dict(E)['data.unity3d']; F = files(b, read(b)); old = dict(F); a = 'sharedassets0.assets'; F[a] = swap(F[a], new); nb = bundle(b, F); G = files(nb, read(nb)); assert G == F; assert all(G[k] == old[k] for k in G if k != a)
    return unweb(n, [(k, nb if k == 'data.unity3d' else v) for k, v in E]), len(b), len(nb)

if __name__ == '__main__':
    A = argparse.ArgumentParser(); A.add_argument('kurenai'); A.add_argument('aoi'); A.add_argument('--page', default=os.path.join(ROOT, 'ryugu_sea.html')); A.add_argument('--out'); o = A.parse_args(); out = o.out or o.page
    with io.open(o.page, 'r', encoding='utf-8', newline='') as f: s = f.read()
    m = re.search(r'(<script type="application/octet-stream" id="u-data">)([^<]+)(</script>)', s); new = {}
    for k in ('kurenai', 'aoi'):
        with open(getattr(o, k), 'rb') as f: new[k] = f.read()
    r, x, y = data(gzip.decompress(base64.b64decode(m[2])), new); z = gzip.compress(r, 9, mtime=0); t = s[:m.start(2)] + base64.b64encode(z).decode('ascii') + s[m.end(2):]
    with io.open(out, 'w', encoding='utf-8', newline='') as f: f.write(t)
    print('箱', x, '→', y, ' ページ', len(s.encode('utf-8')), '→', len(t.encode('utf-8')), out)
