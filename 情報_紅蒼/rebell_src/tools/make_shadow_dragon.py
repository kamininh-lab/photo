# -*- coding: utf-8 -*-
"""紅い月の前の龍を、立体に彫る。make_title_shadow.py から使う。

  体つき（長い首、厚い胸、丸い肩の板、四本の足、4 本指の翼と親指のかぎ爪、背びれの並ぶ長い尾）は「龍_ドット絵.png」、
  頭（かぎ形の鼻先、ふしのある角、ほおの角、牙の並び）・重なる板のようなうろこ・大きな爪・胸の魔法陣・翼の膜は「大森茉子_場面絵_龍との戦い.png」に合わせる。
  頭は、場面絵の輪郭を写し取って左右へふくらませ、絵の筆づかいをそのままはる。うろこ・爪・角・膜にも、同じ絵から切り出した絵をはる。
  うろこは 1 枚ずつ、根もとがかくれて先がうき上がる、折れ目のある板。

形は「骨ごとに、まっすぐにのばした姿」で作る（x = 先へ、y = 上、z = 右）。どう曲げるかは、js/67_title_dragon.js が毎コマ決める。単位は、画面の 1 画素（大きさ 1 のとき）。
  core = 首・胴・尾・頭・あご（1 つだけ）、side = 片側の足と翼（左右で 2 度描く）、web = 片側の翼の膜
1 点 = 整数 16 個: x, y, z, 種類 ／ 面の向き x, y, z, かげり ／ u, v, ふち（1 = 板のへり）, 光の道のり（胸 = 0、頭 = 正、尾 = 負） ／ 骨 1, 骨 2, 骨 1 の重み, 板ごとの乱数
  種類: 0 = うろこの下の地肌、1 = うろこ、2 = 角・爪・牙、3 = 頭（絵をはった所）、4 = 口の中、5 = 目、6 = 胸の魔法陣
膜の 1 点 = 整数 12 個: 指 1 の上の場所 x, y, z, 骨 ／ 指 2 の上の場所 x, y, z, 骨 ／ 2 本の間の割合, 根もとから先への割合, 何枚めの膜か, ふちへの近さ
"""
import math, os
import numpy as np, cv2
from PIL import Image, ImageDraw
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import distance_transform_edt
import art_find

SRC = '大森茉子_場面絵_龍との戦い.png'
TOP = 60                                   # 絵の上で切れている角の先のために、上へ足す画素
AW, AH, PAD = 1024, 512, 8

# ---------------------------------------------------------------- 場面絵の龍から写し取った線（もとの絵の画素。y が負 = 絵の上の外）
SKULL = '1082,331 1079,318 1078,300 1079,282 1083,268 1090,262 1100,259 1110,253 1118,243 1128,239 1140,234 1150,223 1163,213 1177,199 1190,184 1206,170 1226,157 1250,146 1276,140 1302,141 1324,149 1338,165 1343,184 1338,204 1327,221 1310,235 1296,246 1287,261 1281,276 1271,281 1264,268 1253,261 1238,257 1222,258 1208,262 1190,265 1172,270 1155,277 1140,283 1125,287 1110,294 1098,302 1089,313'
JAW = '1271,276 1283,289 1277,305 1270,320 1267,334 1258,350 1251,365 1246,380 1238,396 1226,422 1217,403 1212,392 1222,386 1232,371 1242,350 1250,330 1256,310 1262,291'
# 角: 名前, 前の線（根もと → 先）, 後ろの線（根もと → 先）, 外へ開く角度, 厚み, 根もとの横の場所（頭の幅の何倍か）
HORN = [
    ('大', '1272,170 1290,152 1305,136 1322,122 1340,110 1352,103 1362,92 1366,80 1361,74 1376,52 1395,30 1409,12 1424,-6 1446,-30 1470,-52', '1318,176 1322,166 1327,156 1336,132 1348,124 1385,127 1386,112 1388,98 1391,83 1399,68 1418,60 1424,38 1432,17 1448,-12 1470,-52', 24, .50, .62),
    ('長', '1236,152 1246,134 1257,118 1266,101 1264,101 1275,85 1285,67 1287,62 1296,45 1306,27 1315,8 1324,-14 1331,-34', '1262,156 1268,138 1276,118 1284,100 1289,104 1294,92 1300,78 1307,62 1314,60 1318,40 1322,22 1327,-4 1331,-34', 13, .46, .30),
    ('中', '1262,160 1278,140 1290,120 1302,98 1307,90 1316,78 1326,62 1336,46 1351,27', '1296,164 1304,146 1314,120 1317,100 1326,80 1331,87 1340,72 1345,54 1351,27', 17, .46, .46),
    ('前', '1196,172 1197,151 1204,135 1215,120 1228,105 1242,95 1255,89', '1218,166 1220,150 1226,133 1234,118 1241,107 1248,98 1255,89', 9, .5, .30),
    ('小', '1226,164 1228,146 1236,130 1243,121', '1240,160 1240,146 1241,132 1243,121', 12, .5, .40),
    ('ほお1', '1352,214 1366,192 1400,187 1440,181 1470,182 1500,187 1527,194', '1356,226 1374,220 1395,211 1415,203 1440,196 1470,193 1527,194', 30, .42, .92),
    ('ほお2', '1326,238 1345,222 1362,219 1385,223 1410,229 1435,240 1458,253', '1328,246 1355,245 1370,241 1385,239 1410,243 1435,249 1458,253', 32, .42, .96),
    ('ほお3', '1300,254 1318,244 1335,243 1350,246 1370,254 1390,262 1403,276', '1302,262 1318,264 1330,270 1345,263 1360,265 1385,268 1403,276', 30, .42, .94),
]
SPUR = [      # あごのとげ
    ('1276,284 1300,272 1316,271 1336,286', '1280,302 1300,292 1322,284 1336,286'), ('1272,308 1290,297 1310,304 1326,317', '1270,330 1288,318 1310,316 1326,317'),
    ('1262,344 1270,341 1277,344', '1256,358 1266,349 1277,344'), ('1245,378 1250,379 1254,382', '1240,392 1247,386 1254,382')]
NOSE = [(1100, 259, 1129, 213), (1122, 243, 1136, 220), (1138, 236, 1148, 213), (1154, 219, 1163, 202), (1167, 210, 1178, 194), (1180, 196, 1190, 178), (1192, 182, 1204, 158)]      # 鼻すじに並ぶとげ（根もと → 先）
FANG_U = [(1098, 303, 1103, 319, 5), (1109, 296, 1113, 311, 5), (1120, 290, 1122, 302, 4), (1129, 287, 1141, 321, 9), (1144, 283, 1150, 303, 7), (1157, 278, 1164, 303, 8), (1172, 271, 1175, 291, 6), (1184, 267, 1187, 281, 5), (1194, 265, 1197, 291, 6), (1203, 263, 1205, 287, 6), (1212, 261, 1217, 279, 6)]      # 上の牙: 根もと x, y, 先 x, y, 太さ
FANG_L = [(1214, 392, 1203, 370, 5), (1222, 384, 1208, 357, 6), (1228, 376, 1213, 345, 7), (1235, 363, 1219, 338, 6), (1241, 350, 1226, 330, 6), (1246, 338, 1231, 318, 6), (1251, 325, 1238, 305, 6), (1255, 313, 1245, 300, 5), (1259, 301, 1251, 290, 4)]
HINGE, FWD, SCALE, OPEN = (1266, 281), (-.947, .321), .56, 55      # あごの関節、鼻先の向き、もとの絵の 1 画素の大きさ、絵の口の開き（度）
NECKAT = (59.5, -34.0)                     # 頭の骨の原点（首の先）から見た、あごの関節の場所
# 切り出す絵。うろこ: 根もと左・根もと右・右のかど・先・左のかど（先へ向かって見て）
SCALE_PIC = [[(1449, 100), (1449, 118), (1484, 131), (1520, 95), (1482, 78)], [(1584, 50), (1586, 64), (1622, 62), (1650, 58), (1634, 14)], [(1541, 42), (1532, 74), (1560, 68), (1582, 61), (1578, 30)], [(1384, 128), (1358, 162), (1404, 146), (1453, 134), (1444, 104)],
             [(1482, 40), (1462, 78), (1494, 72), (1512, 46), (1508, 12)], [(1512, 418), (1505, 455), (1548, 478), (1575, 440), (1562, 424)], [(1330, 172), (1326, 199), (1360, 190), (1388, 177), (1352, 171)], [(1290, 210), (1286, 224), (1322, 229), (1346, 226), (1330, 206)]]
BELLY_PIC = [[(1553, 163), (1604, 106), (1598, 152), (1574, 180)], [(1580, 178), (1604, 152), (1640, 142), (1636, 186)], [(1523, 158), (1580, 122), (1600, 150), (1554, 163)], [(1548, 168), (1575, 181), (1578, 212), (1552, 200)]]      # 腹の板（四角）
CLAW_PIC = [(1530, 455, 96), (1512, 500, 82), (1488, 545, 66), (1462, 590, 48), (1440, 630, 30), (1425, 660, 14), (1415, 682, 3)]      # 爪: まん中の線と太さ
HORN_PIC = [(1297, 170, 46), (1322, 146, 40), (1352, 118, 36), (1376, 92, 34), (1392, 62, 34), (1412, 32, 26), (1428, 4, 18)]
WEB_PIC = [(1108, 62), (1150, 12), (1236, 6), (1168, 118)]      # 膜（四角: 根もと左、根もと右 … の順に、筆のすじが縦になるように）
EYE_PIC, CIRCLE_PIC = (1194, 229, 26), (1572, 303, 66)      # 目と、胸の魔法陣: まん中と、半分の幅

# ---------------------------------------------------------------- 体の太さ。背骨にそって [x, 横, 縦, まん中の上下]
BODY = [(182, 19, 22, 0), (150, 20.5, 24, 0), (120, 22, 26, 0), (90, 24, 29, 0), (60, 28, 35, -1), (30, 36, 45, -3), (0, 45, 57, -5), (-25, 48, 60, -5), (-60, 44, 53, -3), (-100, 34, 40, 0), (-140, 30, 34, 0), (-172, 32, 36, -1), (-202, 27, 29, 0), (-260, 21, 22.5, 0), (-340, 15, 16, 0), (-430, 10, 10.6, 0), (-530, 5.8, 6.2, 0), (-622, 2.2, 2.4, 0)]
SPINE = [170, 148, 126, 104, 82, 60, 38, 18, 0, -36, -72, -108, -142, -172] + [-172 - 30 * i for i in range(1, 16)]      # 背骨の骨の場所（首の先 → 尾の先）
HEAD, JAWB = len(SPINE), len(SPINE) + 1; NCORE = len(SPINE) + 2
# 片側の骨: 前足 0〜3（上腕・下腕・手・指）、後ろ足 4〜7、翼 8〜22（上腕・下腕・手首・指 4 本 × 3 ふし）
FORE, HIND, WING, NSIDE = 0, 4, 8, 23
LEG = {'fore': dict(at=[0, 64, 132, 156], r=[(0, 21, 24), (18, 21, 25), (40, 17, 20), (62, 12.5, 14), (76, 14.5, 16.5), (94, 13.5, 15), (120, 10, 10.5), (132, 10.5, 9.5), (150, 15, 9), (158, 15, 8)], digit=27, claw=50, wide=12.4, fan=25, rad=7.4),
       'hind': dict(at=[0, 72, 136, 168], r=[(0, 26, 33), (22, 26, 33), (48, 19, 23), (70, 13, 15), (84, 13.5, 16), (104, 10.5, 12), (130, 7.6, 8.4), (146, 8.2, 8.4), (164, 13, 8), (170, 13, 7.6)], digit=22, claw=42, wide=10.6, fan=23, rad=6.4)}
ARM, FOREARM, FINGER, KNOT = 92, 132, [322, 302, 256, 190], (.40, .73)      # 翼: 上腕、下腕、4 本の指の長さ、指のふしの場所


def poly(s): return np.array([tuple(map(float, p.split(','))) for p in s.split()])
def smooth(a, b, x): t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def unit(a): a = np.asarray(a, float); return a / (np.linalg.norm(a) or 1)


class Mesh:
    def __init__(s, seed): s.v, s.i, s.g, s.r = [], [], [], np.random.default_rng(seed)      # g = 光る所（あとから、足し算で描く三角）
    def put(s, p, n, kind, uv=(0, 0), ao=1, edge=0, flow=0, b0=0, b1=None, w=1, rnd=0): s.v.append([*p, kind, *n, ao, *uv, edge, flow, b0, b0 if b1 is None else b1, w, rnd]); return len(s.v) - 1
    def tri(s, *q): s.i += q
    def done(s, name):
        s.i += s.g; v = np.array(s.v, float); k = np.array([32, 32, 32, 1, 32767, 32767, 32767, 32767, 32767, 32767, 32767, 32767, 1, 1, 32767, 32767]); v[:, 4:7] /= np.maximum(np.linalg.norm(v[:, 4:7], axis=1, keepdims=True), 1e-6); v = v * k
        print('  %s: 点 %d、三角 %d、いちばん大きい数 %d' % (name, len(v), len(s.i) // 3, np.abs(v).max()))
        if np.abs(v).max() > 32767.5 or len(v) > 65535: raise SystemExit('整数に入りきらない')
        return np.round(v).astype('<i2'), np.array(s.i, '<u2'), len(s.g)


class Tube:
    """まっすぐな筒。prof = [x, 横, 縦(, まん中の上下)]、joint = 骨の始まる場所、first = 始めの骨の番号"""
    def __init__(s, prof, joint, first, spine=False):
        q = np.array(sorted([tuple(p) + (0,) * (4 - len(p)) for p in prof]), float); s.f = [PchipInterpolator(q[:, 0], q[:, k]) for k in (1, 2, 3)]; s.joint, s.first, s.spine = joint, first, spine; s.lo, s.hi = q[0, 0], q[-1, 0]
    def bone(s, x):
        if s.spine:
            i = 0
            while i < len(s.joint) - 2 and x < s.joint[i + 1]: i += 1
            return i, i + 1, float(np.clip((x - s.joint[i + 1]) / (s.joint[i] - s.joint[i + 1]), 0, 1))
        for k in range(1, len(s.joint)):
            if x < s.joint[k] + 11: return s.first + k, s.first + k - 1, float(smooth(s.joint[k] - 11, s.joint[k] + 11, x))
        return s.first + len(s.joint) - 1, s.first + len(s.joint) - 1, 1.
    def on(s, x, th, up=0):      # 表面の点と、その面の向き。th: 0 = 上、π/2 = 右、π = 下
        a, b, c = (float(f(np.clip(x, s.lo, s.hi))) for f in s.f); n = unit((0, math.cos(th) / b, math.sin(th) / a)); return np.array([x, c + b * math.cos(th), a * math.sin(th)]) + n * up, n


def flow(x): return x / 182 * .62 if x > 0 else x / 640      # 光の道のり: 胸 0 → 首の先 .62（頭は 1 まで）、尾の先 -1


def skin(m, t, x0, x1, step, n, ao, fl, cell=None, sink=-.6):
    """地肌の筒"""
    k = max(2, round(abs(x1 - x0) / step)); last = None
    for i in range(k + 1):
        x = x0 + (x1 - x0) * i / k; b = t.bone(x); row = []
        for j in range(n): p, q = t.on(x, j / n * 2 * math.pi, max(sink, -.3 * float(t.f[0](np.clip(x, t.lo, t.hi))))); h = abs(1 - j / n * 2); row.append(m.put(p, q, 0 if cell is None else 1, (h, .5) if cell is None else (cell[0] + (cell[2] - cell[0]) * h, cell[1] + (cell[3] - cell[1]) * (.1 + .6 * i / k)), ao, 0 if cell is None else float(h > .8) * .8, fl(x), b[0], b[1], b[2], .5))
        if last:
            for j in range(n): e = (j + 1) % n; m.tri(last[j], row[j], row[e], last[j], row[e], last[e])
        last = row


def plate(m, t, x, th, L, dth, up, way, cell, fl, ao=1., ridge=1., sh=.50, rnd=None):
    """うろこ 1 枚: 根もと → 先（way の向き）。まん中の折れ目で、左右 2 つの面に分かれる。sh = いちばん広い所（根もとから先への割合）"""
    r = m.r; j = lambda s: r.normal(0, s); b = t.bone(x + way * L * .4); rnd = float(r.uniform(.06, 1)) if rnd is None else rnd; f = fl(x + way * L * .5)
    bc = t.on(x, th, up * .12 + .5)[0]; tip = t.on(x + way * L * (1 + j(.05)), th + dth * j(.08), up * (1 + j(.12)))[0]; mid = t.on(x + way * L * (.42 + j(.03)), th + dth * j(.08), up * .46 + ridge * 2.0)[0]; out = t.on(x + way * L * .4, th)[1]
    u0, v0, u1, v1 = cell; flip = r.uniform() < .5
    for s in (-1, 1):
        base = t.on(x, th + s * dth * .88, .2)[0]; side = t.on(x + way * L * (sh + j(.03)), th + s * dth * (1.03 + j(.03)), up * (sh - .20) + .3)[0]; n = np.cross(side - bc, tip - base); n = unit(n if n @ out > 0 else -n); n = unit(n + .25 * out)
        e = u0 if (s < 0) != flip else u1; c = (u0 + u1) / 2; ids = [m.put(p, unit(n + g * out), 1, uv, a * ao, ed, f, *b, rnd) for p, g, uv, a, ed in ((bc, .2, (c, v0), .22, 0), (base, 0, (e, v0), .20, 1), (side, 0, (e, v0 + (v1 - v0) * (sh + .02)), .72, 1), (tip, 0, (c, v1), 1, 1), (mid, .35, (c, v0 + (v1 - v0) * .42), .92, 0))]
        m.tri(ids[0], ids[1], ids[4], ids[1], ids[2], ids[4], ids[2], ids[3], ids[4])


def leaf(m, c, d, w, n, L, W, lift, cell, bone, f=0, ao=1., ridge=2., kind=1):
    """どこにでも置ける、うろこの板: 根もとのまん中 c、のびる向き d、横の向き w、面の向き n、長さ L、横の半分 W、先のうき上がり lift"""
    c, d, n = np.asarray(c, float), unit(d), unit(n); w = unit(np.asarray(w, float) - d * (d @ np.asarray(w, float))); rnd = float(m.r.uniform(.06, 1)); u0, v0, u1, v1 = cell; tip = c + d * L + n * lift; mid = c + d * L * .42 + n * (lift * .45 + ridge)
    for s in (-1, 1):
        base = c + w * s * W * .86 - n * W * .18; sd = c + d * L * .52 + w * s * W + n * (lift * .2 - W * .22); g = np.cross(sd - c, tip - base); g = unit(unit(g if g @ n > 0 else -g) + .22 * n); e = u0 if s < 0 else u1; h = (u0 + u1) / 2
        ids = [m.put(p, unit(g + k * n), kind, uv, a * ao, ed, f, *bone, rnd) for p, k, uv, a, ed in ((c, .2, (h, v0), .28, 0), (base, 0, (e, v0), .24, 1), (sd, 0, (e, v0 + (v1 - v0) * .52), .74, 1), (tip, 0, (h, v1), 1, 1), (mid, .35, (h, v0 + (v1 - v0) * .42), .94, 0))]; m.tri(ids[0], ids[1], ids[4], ids[1], ids[2], ids[4], ids[2], ids[3], ids[4])


def spike(m, p, d, bend, wide, thin, L, axis, bone, cell, f=0, seg=3, sides=6, kind=2, ao=(.45, 1), rnd=None, tipk=1.15):
    """とげ・角・爪: 根もと p から、向き d、反り bend（長さに対する割合）。wide = axis の向きの太さ、thin = それと直角の太さ"""
    d = unit(d); p, bend, axis = np.asarray(p, float), np.asarray(bend, float), np.asarray(axis, float); last = None; rnd = float(m.r.uniform(.06, 1)) if rnd is None else rnd; u0, v0, u1, v1 = cell
    for i in range(seg):
        t = i / seg; c = p + d * L * t + bend * L * t * t; q = unit(d + bend * 2 * t); a = unit(axis - q * (axis @ q)); b = np.cross(q, a); k = (1 - t) ** tipk * .96 + .04; row = []
        for j in range(sides):
            h = j / sides * 2 * math.pi; x, y = math.cos(h), math.sin(h); n = unit(a * x * thin + b * y * wide + q * .12 * (wide + thin)); uu = abs(1 - j / sides * 2); row.append(m.put(c + a * wide * k * x + b * thin * k * y, n, kind, (u0 + (u1 - u0) * uu, v0 + (v1 - v0) * t), ao[0] + (ao[1] - ao[0]) * min(1, t * 1.6), 1 if j in (0, sides // 2) and sides != 5 else .25, f, *bone, rnd))
        if last:
            for j in range(sides): e = (j + 1) % sides; m.tri(last[j], row[j], row[e], last[j], row[e], last[e])
        last = row
    q = unit(d + bend * 2); e = m.put(p + d * L + bend * L, q, kind, ((u0 + u1) / 2, v1), ao[1], 1, f, *bone, rnd)
    for j in range(sides): m.tri(last[j], e, last[(j + 1) % sides])
    return p + d * L + bend * L


# ---------------------------------------------------------------- 頭
UP = (-FWD[1], FWD[0])
def local(p):      # もとの絵の点 → 頭の骨の場所（x = 鼻先へ、y = 上）
    q = np.asarray(p, float) - HINGE; return np.stack([q @ np.array(FWD) * SCALE + NECKAT[0], q @ np.array(UP) * SCALE + NECKAT[1]], -1)
def shut(p):      # 絵では開いているあごを、とじた場所へ回す
    a = math.radians(OPEN); q = np.asarray(p, float) - HINGE; return np.stack([q[..., 0] * math.cos(a) - q[..., 1] * math.sin(a), q[..., 0] * math.sin(a) + q[..., 1] * math.cos(a)], -1) + HINGE
def unshut(p):
    a = -math.radians(OPEN); q = np.asarray(p, float) - HINGE; return np.stack([q[..., 0] * math.cos(a) - q[..., 1] * math.sin(a), q[..., 0] * math.sin(a) + q[..., 1] * math.cos(a)], -1) + HINGE
def source(l):      # 頭の骨の場所 → もとの絵の点
    q = (np.asarray(l, float) - NECKAT) / SCALE; return HINGE + q[..., :1] * np.array(FWD) + q[..., 1:2] * np.array(UP)


WIDE = PchipInterpolator([-90, -60, -30, 0, 30, 60, 90, 120, 150, 172, 190], [30, 41, 47, 48, 44, 37, 28, 23, 20, 14, 3])      # 頭の横幅の半分（もとの絵の画素。横の軸は、関節から鼻先へ）
JWIDE = PchipInterpolator([-14, 0, 30, 60, 90, 120, 146], [38, 40, 33, 26, 20, 13, 3])


def relief(s, k):
    """顔のほりの深さ（横幅の何倍か）。s = 鼻先への道のり（もとの絵の画素）、k = 口もと 0 〜 頭の上 1。目のくぼみ、まゆの張り出し、ほお骨、平たい鼻すじ"""
    g = lambda x, c, w: np.exp(-((x - c) / w) ** 2); near = g(s, 48, 40)
    return 1 - .20 * g(k, .49, .10) * g(s, 54, 24) + .15 * g(k, .70, .085) * near + .07 * g(k, .27, .10) * g(s, 30, 46) - .16 * smooth(.74, .96, k) * smooth(-40, 20, s) + .10 * g(k, .80, .10) * smooth(70, 110, s)


def lump(m, line, width, uv, bone, nx, ny, power, f0, f1, flesh=False, carve=None):
    """輪郭の中を、左右へふくらませる。uv = 頭の骨の場所 → はる絵の場所、carve = ほりの深さ"""
    q = np.vstack([line, line[:1]]); lo, hi = q[:, 0].min(), q[:, 0].max(); rows = []
    for i in range(nx + 1):
        x = lo + (hi - lo) * (.004 + .992 * (i / nx)); c = [a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]) for a, b in zip(q[:-1], q[1:]) if (a[0] - x) * (b[0] - x) < 0]; rows.append((x, min(c), max(c)))
    X = np.array([[r[0]] * (ny + 1) for r in rows]); k = np.array([(1 - math.cos(math.pi * j / ny)) / 2 for j in range(ny + 1)]); Y = np.array([r[1] + (r[2] - r[1]) * k for r in rows])
    s = (X - NECKAT[0]) / SCALE; W_ = np.maximum(.5, width(np.clip(s, width.x[0], width.x[-1]))) * SCALE; e = np.clip(1 - np.abs(2 * k - 1) ** power, 0, 1) ** .5; Z = W_ * e * (1 if carve is None else carve(s, k[None, :])); Z = np.minimum(Z, (Y.max(1, keepdims=True) - Y.min(1, keepdims=True)) * .95 * e + .2); Z[0], Z[-1] = Z[0] * .3, Z[-1] * .05
    P_ = np.dstack([X, Y, Z]); du, dv = np.gradient(P_, axis=0), np.gradient(P_, axis=1); N = np.cross(dv, du); N *= np.where((N[..., 2:] < 0), -1, 1)
    for j, o, y in ((0, 1, -1), (ny, ny - 1, 1)):      # 左右の合わせ目: 面の向きを、となりの列からもらう（継ぎ目に、すじを出さない）
        for i in range(nx + 1): a = N[i, o, :2] + (0, y * 1e-3); N[i, j] = (*(unit(a) if a[1] * y > -.2 * abs(a[0]) else (0, y)), .12)
    for sd in (1, -1):
        ids = [[m.put((*P_[i, j, :2], sd * P_[i, j, 2]), (*unit(N[i, j])[:2], sd * unit(N[i, j])[2]), 4 if flesh and j >= ny - 1 else 3, uv(np.array((P_[i, j, 0], Y[i].mean() + (P_[i, j, 1] - Y[i].mean()) * (.90 if j in (0, ny) else .97)))), .55 + .45 * k[j], 0, f0 + (f1 - f0) * i / nx, *bone, .5) for j in range(ny + 1)] for i in range(nx + 1)]
        for i in range(nx):
            for j in range(ny): m.tri(ids[i][j], ids[i + 1][j], ids[i + 1][j + 1], ids[i][j], ids[i + 1][j + 1], ids[i][j + 1])


def even(line, n):
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(line, axis=0).T))]; t = np.linspace(0, d[-1], n); return np.c_[np.interp(t, d, line[:, 0]), np.interp(t, d, line[:, 1])]


def blade(m, A, B, thick, z0, splay, uv, bone, n, f, kind=2):
    """平たい角: 前の線 A と後ろの線 B のあいだ。まん中に、折れ目が通る。根もとを z0 に置いて、外へ splay 度開く"""
    A, B = even(A, n), even(B, n); root = (A[0] + B[0]) / 2; c, s = math.cos(math.radians(splay)), math.sin(math.radians(splay))
    for sd in (1, -1):
        def at(p, z):
            back = root[0] - p[0]; return np.array([root[0] - back, p[1], sd * (z0 + z + back * s / c)])
        for face in (1, -1):
            for half in (0, 1):
                last = None
                for i in range(n):
                    e = (A, B)[half][i]; mid = A[i] * .42 + B[i] * .58; th = thick * np.linalg.norm(A[i] - B[i]) * .5 + .15; p, q = at(e, 0), at(mid, face * th); j = min(n - 2, i); t = (A[j + 1] + B[j + 1] - A[j] - B[j]); g = np.cross(q - p, (*unit(t), 0)); g = unit(g if g[2] * sd * face > 0 else -g); a = min(1, .45 + i / n)
                    row = [m.put(p, g, kind, uv(e), a, 1, f, *bone, .5), m.put(q, g, kind, uv(mid), a, .15, f, *bone, .5)]
                    if last: m.tri(last[0], row[0], row[1], last[0], row[1], last[1])
                    last = row


def head(m, box, cells):
    top, jaw = box['head'], box['jaw']; H_, J_ = (HEAD, HEAD, 1), (JAWB, JAWB, 1)
    def uvh(l): return top(source(l)[..., :])
    def uvj(l): return jaw(unshut(source(l)))
    lump(m, local(poly(SKULL)), WIDE, uvh, H_, 28, 14, 2.6, .66, .92, carve=relief); lump(m, local(shut(poly(JAW))), JWIDE, uvj, J_, 12, 5, 2.4, .70, .92, True)
    for _, a, b, splay, thick, z in HORN:
        A, B = local(poly(a)), local(poly(b)); x = ((A[0] + B[0]) / 2 - NECKAT)[0] / SCALE; blade(m, A, B, thick, float(WIDE(np.clip(x, -90, 190))) * SCALE * z, splay, uvh, H_, 9 if len(poly(a)) > 7 else 6, .72)
    for a, b in SPUR:
        A, B = local(shut(poly(a))), local(shut(poly(b))); x = ((A[0] + B[0]) / 2 - NECKAT)[0] / SCALE; blade(m, A, B, .4, float(JWIDE(np.clip(x, -14, 146))) * SCALE * .8, 34, uvj, J_, 4, .76, 3)
    for k, (x0, y0, x1, y1) in enumerate(NOSE):      # 鼻すじのとげ。まん中に 1 列と、その両わきに小さく
        p, q = local((x0, y0)), local((x1, y1)); L = np.linalg.norm(q - p); d = unit((*(q - p), 0))
        spike(m, (*p, 0), d, (-.10, 0, 0), 4.2, 2.6, L * 1.08, (1, 0, 0), H_, cells['horn'], .8, 2, 6)
        if k > 1:
            for sd in (-1, 1): w = float(WIDE((p[0] - NECKAT[0]) / SCALE)) * SCALE; spike(m, (p[0] - 3, p[1] - 3.5, sd * w * .5), d + (0, 0, sd * .42), (-.12, 0, 0), 3, 2, L * .68, (1, 0, 0), H_, cells['horn'], .8, 1, 5)
    for T, w, bone, close in ((FANG_U, WIDE, H_, lambda p: p), (FANG_L, JWIDE, J_, shut)):
        for x0, y0, x1, y1, r in T:
            p, q = local(close(np.array((x0, y0), float))), local(close(np.array((x1, y1), float))); L = np.linalg.norm(q - p); z = max(1.2, float(w(np.clip((p[0] - NECKAT[0]) / SCALE, w.x[0], w.x[-1]))) * SCALE * .80)
            for sd in (-1, 1): spike(m, (*p, sd * z), (*unit(q - p), sd * .10), (0, 0, 0), r * SCALE * .90, r * SCALE * .66, L * 1.05, (1, 0, 0), bone, cells['tooth'], .9, 1, 5, ao=(.8, 1))
    e = local(EYE_PIC[:2]); w = float(WIDE((e[0] - NECKAT[0]) / SCALE)) * SCALE; r = EYE_PIC[2] * SCALE * .5      # 目
    for sd in (-1, 1):
        ids = [m.put((e[0] + a * r, e[1] + b * r, sd * (w * (.985 - .20) + 1.5 - b * .4)), (0, .1, sd), 5, box['eye'](a, b), 1, 0, .85, *H_, .5) for a, b in ((-1, -1), (1, -1), (-1, 1), (1, 1))]; m.g += [ids[0], ids[1], ids[2], ids[1], ids[3], ids[2]]
    # 口の奥: 上あごと下あごをつなぐ、ほおの膜（口を開くと、のびる）、舌、のど
    g0, g1, gw, gh = cells['gul'][0], cells['gul'][1], cells['gul'][2] - cells['gul'][0], cells['gul'][3] - cells['gul'][1]
    hi, lo = local(poly('1272,262 1264,266 1250,260 1236,256 1222,257 1208,261')), local(shut(poly('1274,284 1262,292 1258,304 1255,316 1251,328 1246,341')))
    for sd in (-1, 1):
        n = 6; ids = []
        for i in range(n):
            row = []
            for j in range(6):
                t = j / 5; p = hi[i] * (1 - t) + lo[i] * t; back = (i / (n - 1)) ** 2 * 9 * 4 * t * (1 - t); z = (float(WIDE(np.clip((p[0] - NECKAT[0]) / SCALE, -90, 190))) * (1 - t) + float(JWIDE(np.clip((p[0] - NECKAT[0]) / SCALE, -14, 146))) * t) * SCALE * .84 - 3 * math.sin(math.pi * t)
                row.append(m.put((p[0] - back, p[1], sd * z), (.2, 0, sd), 4, (g0 + gw * i / (n - 1), g1 + gh * t), .9, 0, .92, HEAD, JAWB, 1 - float(smooth(0, 1, t)), .5))
            ids.append(row)
        for i in range(n - 1):
            for j in range(5): m.tri(ids[i][j], ids[i + 1][j], ids[i + 1][j + 1], ids[i][j], ids[i + 1][j + 1], ids[i][j + 1])
    c = [m.put((52, y, z), (1, 0, 0), 4, (g0 + gw * (z + 24) / 48, g1 + gh * (y + 50) / 40), ao, 0, 1, HEAD, JAWB, float(y > -30), .5) for y, z, ao in ((-50, -24, 1), (-50, 24, 1), (-10, -24, 1), (-10, 24, 1), (-31, 0, 0))]; m.tri(c[0], c[1], c[4], c[1], c[3], c[4], c[3], c[2], c[4], c[2], c[0], c[4])      # のどの穴。まん中は、口に火のある間だけ、白くひかる
    spike(m, (62, -39, 0), (1, .02, 0), (0, .16, 0), 7.4, 2.8, 64, (0, 0, 1), (JAWB, JAWB, 1), cells['gul'], .95, 5, 8, 4, ao=(.6, 1), tipk=.6)      # 舌
    for y, x, L, W, dy, bn in ((-27, 64, 28, 9, .10, H_), (-36, 68, 32, 9.5, -.16, J_), (-45, 67, 26, 8, -.34, J_)):      # あごの関節をかくす、ほおの板
        for sd in (-1, 1): leaf(m, (x, y, sd * 19.5), (-1, dy, sd * .16), (0, 1, 0), (0, -.10, sd), L, W, 3.5, cells['scale'][int(m.r.integers(len(cells['scale'])))], bn, .70, 1, 2.4)
    # 下あごの外がわ: 先から関節へ、だんだん大きくなるうろこ。先はうしろ下を向き、とげの根もとまで、すきまなくつづく
    for i, (x, y) in enumerate(((128, -35.5), (116, -38.5), (104, -40.5), (92, -42.5), (80, -44), (69, -44.5))):
        L, W = 15 + 2.9 * i, 5.4 + 1.25 * i; z = float(JWIDE(np.clip((x - NECKAT[0]) / SCALE, -14, 146))) * SCALE
        for sd in (-1, 1): leaf(m, (x, y, sd * z * .96), (-1, -.30 - .03 * i, sd * .22), (0, 1, 0), (.12, .22, sd), L, W, 2.4 + .35 * i, cells['scale'][int(m.r.integers(len(cells['scale'])))], J_, .76, 1, 2.2, 3)
        leaf(m, (x + 3, y - 2.5, 0), (-1, -.16, 0), (0, 0, 1), (0, -1, 0), L * 1.15, max(4., z * .86), 2.6, cells['scale'][int(m.r.integers(len(cells['scale'])))], J_, .76, .8, 2.4)      # あごの下
    # ほおのうしろの板: 絵をはった顔の、うしろのふち（まっすぐな切れ目）をかくす
    for x, y, L, W in ((44, 5, 25, 10), (47, -7, 27, 10.5), (52, -18, 25, 9.5)):
        for sd in (-1, 1): z = float(WIDE(np.clip((x - NECKAT[0]) / SCALE, -90, 190))) * SCALE; leaf(m, (x, y, sd * (z * .97)), (-1, .10, sd * .10), (0, 1, 0), (.10, .05, sd), L, W, 4.2, cells['scale'][int(m.r.integers(len(cells['scale'])))], H_, .74, 1, 2.2)
    # 頭のうしろを囲む、大きな板（首とのつなぎ目を、かくす）
    for row, (x, r, L, W, up) in enumerate(((34, 25, 40, 15, 9), (16, 24.5, 44, 15, 11))):
        for a in ((18, 52, 86, 120, 152) if row else (0, 36, 70, 104, 138, 170)):
            for sd in ((1, -1) if a else (1,)):
                q = math.radians(a) * sd; o = np.array((0, math.cos(q), math.sin(q))); leaf(m, np.array((x, -1.5, 0)) + o * (r, r * 1.02, r * .96), (-1, 0, 0) + o * .10, (0, -o[2], o[1]), o, L * m.r.uniform(.92, 1.1), W, up * m.r.uniform(.8, 1.25), cells['scale'][int(m.r.integers(len(cells['scale'])))], H_, .66, 1 if a < 110 else .75, 2.6)


# ---------------------------------------------------------------- 首・胴・尾
def core(box, cells):
    m = Mesh(3); t = Tube(BODY, SPINE, 0, True); skin(m, t, 178, -618, 13, 14, .34, flow, None, -2.4); head(m, box, cells); D = math.radians
    x, row = 168., 0
    while x > -596:      # うろこの列。首と胴は大きく、尾は先ほど細かく
        neck, tail = x > 20, x < -172; g = (x + 622) / 450 if tail else 1; L = (36 if neck else 40) if not tail else 12 + 21 * g; up = (5.4 if neck else 6.4) if not tail else 1.6 + 4.4 * g; odd = row % 2
        A = ([0, 48, 94] if not odd else [24, 72, 112]) if not tail else ([0, 62, 118] if not odd else [31, 90, 148]); w = 23 if not tail else 30
        for a in A:
            for sd in ((1, -1) if a else (1,)): plate(m, t, x + m.r.normal(0, .8), D(sd * a), L * m.r.uniform(.95, 1.08), D(w), up * (1.12 if a < 60 else .85), -1, cells['scale'][int(m.r.integers(len(cells['scale'])))], flow, 1 if a < 100 else .8)
        if tail and odd == 0: plate(m, t, x, math.pi, L * 1.05, D(40), up * .5, -1, cells['belly'][int(m.r.integers(len(cells['belly'])))], flow, .8, .5)      # 尾の下
        x -= L * .48; row += 1
    x, row = 176., 0
    while x > -182:      # のどと腹: 場面絵のとおり、幅の広いうろこを、互いちがいに重ねる。すきまから、胸の光がもれる（乱数 .05 より下 = すきまが光る印）
        L = 31 if x > 40 else 36; q = .34 if x > -40 else .10      # q = 根もとを、上のうろこの下へ、よけいに差しこむ分（首がそり返っても、すきまがあかない）
        for a in ((0, 41) if row % 2 else (20.5, 61)):
            for sd in ((1, -1) if a else (1,)): plate(m, t, x + L * q + m.r.normal(0, 1.2), D(180 + sd * a + m.r.normal(0, 1.2)), L * (1 + q) * m.r.uniform(.95, 1.08), D(21), 3.8 + 4 * q, -1, cells['belly'][int(m.r.integers(len(cells['belly'])))], flow, 1 if a < 50 else .85, 1.1 - q, .68, float(m.r.uniform(.004, .046)) if a < 50 else None)
        x -= L * .47; row += 1
    # 背びれ: 首では後ろへ流れる長いとげ、胴と尾では、三角のひれ
    for x in np.arange(156, 12, -17.): k = (156 - x) / 150; p, _ = t.on(x, 0, -2); spike(m, p, (-.78, .62, 0), (-.16, -.06, 0), 7.5, 3.2, 40 - 8 * abs(k - .45), (1, 0, 0), t.bone(x), cells['horn'], flow(x), 3, 6)
    for x in np.arange(148, 30, -23.):
        for sd in (-1, 1): p, n = t.on(x, D(sd * 40), -1.5); spike(m, p, n * .55 + (-.84, 0, 0), (-.10, 0, 0), 5, 2.6, 25, (1, 0, 0), t.bone(x), cells['horn'], flow(x), 2, 6)
    for x in np.arange(-2, -172, -21.): p, _ = t.on(x, 0, -2); spike(m, p, (-.66, .75, 0), (-.24, -.04, 0), 10.5, 2.4, 34, (1, 0, 0), t.bone(x), cells['horn'], flow(x), 3, 6)
    x = -186.
    while x > -606: g = (x + 622) / 440; p, _ = t.on(x, 0, -1); spike(m, p, (-.72, .69, 0), (-.22, -.05, 0), 3 + 7.5 * g, 1 + 1.4 * g, 9 + 24 * g, (1, 0, 0), t.bone(x), cells['horn'], flow(x), 2, 6); x -= 9 + 13 * g
    x = -196.
    while x > -600:
        g = (x + 622) / 440
        for sd in (-1, 1): p, n = t.on(x, D(sd * 78), -1); spike(m, p, n * .6 + (-.8, 0, 0), (-.08, 0, 0), 2 + 3 * g, 1 + 1 * g, 7 + 13 * g, (1, 0, 0), t.bone(x), cells['horn'], flow(x), 1, 5)
        x -= 17 + 21 * g
    e = t.on(-618, 0)[0] * (1, 0, 1); b = t.bone(-620)      # 尾の先の、かぎ
    for a, bz in ((0, .0), (.75, .5), (-.75, -.5)): spike(m, e, (-.9, .1 + .35 * abs(a), a), (-.1, .22, -a * .3), 4.4, 2.4, 34 if not a else 24, (0, 1, 0), b, cells['horn'], -1, 3, 6)
    # 胸の魔法陣。胸のふくらみにそわせて、うろこの少し上にうかせる
    n = 8; ids = []
    for j in range(n + 1):
        row = []
        for i in range(n + 1): a, b = i / n * 2 - 1, j / n * 2 - 1; x = 23 + b * 28; p, q = t.on(x, math.pi - a * .60, 8.5); row.append(m.put(p, q, 6, box['circle'](a, b), 1, 0, 0, *t.bone(x), .5))
        ids.append(row)
    for j in range(n):
        for i in range(n): a, b, c, d = ids[j][i], ids[j][i + 1], ids[j + 1][i], ids[j + 1][i + 1]; m.g += [a, b, c, b, d, c]
    return m.done('首・胴・尾・頭')


# ---------------------------------------------------------------- 足と翼（右側だけ作る。左は、骨の行列で裏返す）
def pad(m, c, d, n, L, W, H, cell, bone, f=-.5):
    """手のひらと指の腹の、まるいふくらみ。c = まん中、d = 長い向き、n = ふくらむ向き"""
    c, d, n = np.asarray(c, float), unit(d), unit(n); w = np.cross(d, n); uv = lambda x, y: (cell[0] + (cell[2] - cell[0]) * (.5 + .5 * x), cell[1] + (cell[3] - cell[1]) * (.5 + .5 * y)); last = None
    for r, h, ao, ed in ((1, 0, .30, 1), (.84, .55, .74, .5), (.45, .92, .96, 0)):
        row = [m.put(c + d * L * r * math.cos(q) + w * W * r * math.sin(q) + n * H * h, unit(d * math.cos(q) / L * W * r + w * math.sin(q) * r + n * (.15 + h * 1.1)), 1, uv(r * math.cos(q), r * math.sin(q)), ao, ed, f, *bone, .5) for q in np.arange(9) / 9 * 2 * math.pi]
        if last:
            for j in range(9): e = (j + 1) % 9; m.tri(last[j], row[j], row[e], last[j], row[e], last[e])
        last = row
    e = m.put(c + n * H, n, 1, uv(0, 0), 1, 0, f, *bone, .5)
    for j in range(9): m.tri(last[j], e, last[(j + 1) % 9])


def foot(m, t, L, cells, first):
    """手と指と爪。3 本は前へ開き、1 本は後ろから向かいあう"""
    x0 = L['at'][3]; hand, curl = first + 2, first + 3; horn = cells['claw']
    for i, k in enumerate((-1, 0, 1, 2)):
        thumb = k == 2; a = math.radians(L['fan'] * k if not thumb else 200); d = np.array((math.cos(a), 0 if not thumb else -.25, math.sin(a))); d = unit(d); p = np.array((x0 - 6, 1.5, L['wide'] * k)) if not thumb else np.array((L['at'][2] + 6, -4, -3)); n = L['digit'] * (1.12 if k == 0 else .96 if not thumb else .7); r = L['rad'] * (1 if not thumb else .85); w = np.cross(d, (0, 1, 0)); last = None
        for j, (s, up, rr) in enumerate(((0, 0, .95), (.45, 5, 1.12), (.86, 1.8, .94), (1.04, .4, 1.14), (1.13, -.2, .96))):      # 指: 2 つのふしで、山なりに曲がる。先は、爪の根もとを輪のように包む
            c = p + d * n * s + np.array((0, up, 0)); row = []
            for q in range(7): h = q / 7 * 2 * math.pi; o = np.array((0, 1., 0)) * math.cos(h) + w * math.sin(h); sk = cells['belly'][(i + 1) % 4]; h = abs(1 - q / 7 * 2); row.append(m.put(c + o * r * rr, o, 1, (sk[0] + (sk[2] - sk[0]) * h, sk[1] + (sk[3] - sk[1]) * s / 1.13), (.42, .60, .80, 1, .25)[j], float(j == 3), -.5, *((hand, hand, 1) if j < 1 else (curl, hand, .5) if j < 2 else (curl, curl, 1)), .5))
            if last:
                for q in range(7): e = (q + 1) % 7; m.tri(last[q], row[q], row[e], last[q], row[e], last[e])
            last = row
        for s, up, ln, b in ((.02, 1, .62, hand), (.48, 4.2, .66, curl)):      # 指の背の板
            c = p + d * n * s + np.array((0, up + r * .9, 0)); f = p + d * n * (s + ln) + np.array((0, up + r * (1.25 if s < .3 else .75), 0)); g = cells['scale'][(i + int(s * 4)) % len(cells['scale'])]; rnd = float(m.r.uniform(.06, 1))
            for sd in (-1, 1):
                side = p + d * n * (s + ln * .55) + w * sd * r * 1.22 + np.array((0, up + r * .1, 0)); base = c + w * sd * r * .95 - np.array((0, r * .7, 0)); mid = (c + f) / 2 + np.array((0, 2.4, 0)); nn = np.cross(side - c, f - base); nn = unit(nn if nn[1] > 0 else -nn); eu = g[0] if sd < 0 else g[2]; cu = (g[0] + g[2]) / 2
                ids = [m.put(q, nn, 1, uv, a_, e_, -.5, b, b, 1, rnd) for q, uv, a_, e_ in ((c, (cu, g[1]), .4, 0), (base, (eu, g[1]), .4, 1), (side, (eu, (g[1] + g[3]) / 2), .75, 1), (f, (cu, g[3]), 1, 1), (mid, (cu, g[1] * .6 + g[3] * .4), 1, 0))]; m.tri(ids[0], ids[1], ids[4], ids[1], ids[2], ids[4], ids[2], ids[3], ids[4])
        for q, k_, b in ((.12, 1.25, hand), (.74, .95, curl)): pad(m, p + d * n * q + np.array((0, (1.2 if q < .5 else 2.8) - r * .80, 0)), d, (0, -1, 0), 6.0 * k_ * r / 6.6, 5.0 * k_ * r / 6.6, 3.0 * k_, cells['belly'][(i + 2) % 4], (b, b, 1))
        c = p + d * n * 1.0 + np.array((0, .3, 0)); spike(m, c, d * .93 + np.array((0, .10, 0)), (-.10 * d[0], -.74, -.10 * d[2]), r * .98, r * .86, L['claw'] * (1.1 if k == 0 else .95 if not thumb else .72), (0, 1, 0), (curl, curl, 1), horn, -.5, 5, 8, ao=(.7, 1), tipk=.92)

    q = x0 - 12; r = float(t.f[1](q)); pad(m, (q, -r * .72, 0), (1, 0, 0), (0, -1, 0), 13, float(t.f[0](q)) * .86, 5.0, cells['belly'][1], (hand, hand, 1))      # 手のひら


def side(cells):
    m = Mesh(5); D = math.radians
    for name, first in (('fore', FORE), ('hind', HIND)):
        L = LEG[name]; b0 = NCORE + first; t = Tube(L['r'], L['at'], b0); end = L['at'][3]; fl = lambda x: -.12 - .5 * x / end; skin(m, t, -8, end + 2, 12, 9, .34, fl); x, row = 2., 0
        while x < end - 14:
            rw = float(t.f[1](max(0, x))); ln = 15 + rw * .52
            for a in ((0, 72, 144, 216, 288) if row % 2 == 0 else (36, 108, 180, 252, 324)): plate(m, t, x + m.r.normal(0, .8), D(a), ln * m.r.uniform(.95, 1.12), D(41), 2.0 + rw * .13, 1, cells['scale'][int(m.r.integers(len(cells['scale'])))], fl, 1 if a in (36, 0, 72, 108, 324, 288) else .75)
            x += ln * .55; row += 1
        for x, aa, ln, up in ((26, (52, 90, 128), 27, 5.5), (12, (34, 72, 110, 146), 29, 7), (-3, (52, 90, 128), 31, 8.5), (-15, (70, 110), 30, 9)):      # 肩・ももの、重なる丸い板
            for a in aa: plate(m, t, x, D(a), ln * m.r.uniform(.94, 1.1), D(27), up, 1, cells['scale'][int(m.r.integers(len(cells['scale'])))], fl, 1 if a > 40 else .8, 2.6)
        k = L['at'][1]; s = -1 if name == 'fore' else 1      # ひじ（ひざ）のとげ
        for dx, ln, z in ((-4, 34, 0), (8, 25, 4), (-14, 21, -4)): p = t.on(k + dx, 0 if s > 0 else math.pi, -2)[0]; spike(m, p + (0, 0, z), (-.62, s * .78, z * .05), (-.14, 0, 0), 6.5, 2.8, ln, (1, 0, 0), t.bone(k + dx), cells['horn'], -.3, 3, 6)
        for dx in (22, 38): p = t.on(k + dx, 0 if s > 0 else math.pi, -2)[0]; spike(m, p, (-.70, s * .70, 0), (-.1, 0, 0), 5, 2.2, 19, (1, 0, 0), t.bone(k + dx), cells['horn'], -.4, 2, 6)
        foot(m, t, L, cells, b0)
    # 翼の骨: 上腕と下腕は太く、板でおおう。指は、ふしのある細い骨
    a, f, h = NCORE + WING, NCORE + WING + 1, NCORE + WING + 2
    for b, ln, prof in ((a, ARM, [(-10, 15, 17), (20, 14, 16), (60, 10, 11), (ARM, 10.5, 11)]), (f, FOREARM, [(-4, 10.5, 11), (30, 10.5, 11.5), (90, 7.6, 8), (FOREARM, 8.4, 8.6)])):
        t = Tube(prof, [0], b); fl = lambda x: -.3; skin(m, t, prof[0][0], ln + 2, 16, 8, .4, fl); x, row = 0., 0
        while x < ln - 6:
            for q in ((0, 90, 180, 270) if row % 2 == 0 else (45, 135, 225, 315)): plate(m, t, x, D(q), 23, D(50), 3.6, 1, cells['scale'][int(m.r.integers(len(cells['scale'])))], fl)
            x += 12.5; row += 1
        for x in np.arange(12, ln - 8, 21.): p, _ = t.on(x, math.pi / 2, -1); spike(m, p, (-.55, .1, .8), (-.1, 0, 0), 4, 2, 13, (1, 0, 0), (b, b, 1), cells['horn'], -.3, 2, 5)      # 前のふちの、とげ
    spike(m, (-2, 0, 5), (.30, .25, .92), (.30, -.42, .10), 7.4, 5, 52, (1, 0, 0), (h, h, 1), cells['claw'], -.35, 6, 8, tipk=.9); spike(m, (0, 0, -6), (-.5, .2, -.8), (0, 0, 0), 5, 3, 20, (1, 0, 0), (a, a, 0) if False else (h, h, 1), cells['horn'], -.35, 2, 6)      # 親指のかぎ爪と、手首のとげ
    for i, ln in enumerate(FINGER):
        s = [0, KNOT[0] * ln, KNOT[1] * ln, ln]; r = (6.8, 5.0, 3.5, 1.5) if i < 3 else (5.8, 4.2, 3.0, 1.4)
        for k in range(3):
            b = NCORE + WING + 3 + i * 3 + k; t = Tube([(s[k] - 1, r[k] * 1.12, r[k] * 1.12), (s[k] + 8, r[k], r[k]), (s[k + 1] - 9, r[k + 1] * 1.02, r[k + 1] * 1.02), (s[k + 1] + 1, r[k + 1] * 1.25, r[k + 1] * 1.25)], [0], b); fl = lambda x: -.4 - .5 * x / 322; skin(m, t, s[k] - 1, s[k + 1] + 1, ln * .11, 6, .5, fl, cells['scale'][(i * 3 + k) % 8])
            p = np.array((s[k + 1] - 2, 0, 0.)); 
            if k < 2: spike(m, p + (0, r[k + 1] * .5, 0), (-.45, .9, 0), (-.1, 0, 0), 4.2, 2.2, 13 - 2 * k, (1, 0, 0), (b, b, 1), cells['horn'], -.6, 1, 5)
        spike(m, (ln - 1, 0, 0), (1, 0, 0), (0, 0, -.30), 2.4, 1.8, 21, (0, 1, 0), (b, b, 1), cells['claw'], -.9, 3, 5)
    return m.done('片側の足と翼')


def web():
    """片側の翼の膜。2 本の指（または腕と胴）の上の点の組で持つ。あいだのふくらみは、頂点の計算でつける"""
    V, I = [], []; W3 = NCORE + WING + 3; R = np.random.default_rng(9)
    def fin(i, v): x = v * FINGER[i]; k = 0 if v < KNOT[0] else 1 if v < KNOT[1] else 2; return (x, 0, 0, W3 + i * 3 + k)
    def arm(q):      # 肩 → ひじ → 手首 → 4 本めの指の先
        if q < .24: return (q / .24 * ARM, 0, -5, NCORE + WING)
        if q < .52: return ((q - .24) / .28 * FOREARM, 0, -5, NCORE + WING + 1)
        return fin(3, (q - .52) / .48)
    t = Tube(BODY, SPINE, 0, True)
    def flank(q): x = -14 - 150 * q; p, _ = t.on(x, math.radians(38), 1); return (*p, t.bone(x)[0])
    def sheet(n, nu, nv, a, b, deep, f=None):
        i0 = len(V); rag = R.normal(0, 1, nu + 1)
        for j in range(nv + 1):
            for i in range(nu + 1):
                u, v = i / nu, j / nv; mid = 4 * u * (1 - u); e = v * (1 - deep * mid ** .8 * v * v * (1 + .10 * rag[i])); p, q = a(e), b(e); V.append((*[c * 32 for c in p[:3]], p[3], *[c * 32 for c in q[:3]], q[3], (u if f is None else u * f(v)) * 32767, e * 32767, n, v * 32767))
        for j in range(nv):
            for i in range(nu): c = i0 + j * (nu + 1) + i; I.extend((c, c + 1, c + nu + 1, c + 1, c + nu + 2, c + nu + 1))
    for i in range(3): sheet(i, 10, 11, lambda v, i=i: fin(i, v), lambda v, i=i: fin(i + 1, v), .30)
    sheet(3, 10, 14, arm, flank, .34)
    sheet(4, 4, 8, lambda v: arm(.52 * v), lambda v: (20, 30, 16, 8), 0, lambda v: .46 * math.sin(math.pi * min(1, v * .98 + .02)) ** .7)
    v = np.array(V, float); print('  翼の膜: 点 %d、三角 %d' % (len(v), len(I) // 3)); return np.round(v).astype('<i2'), np.array(I, '<u2')


# ---------------------------------------------------------------- はる絵（場面絵の龍から切り出して、1 枚に並べる）。色 = 絵のまま、透明度 = 1 - ひかり × 0.5（すきまの紅い光・目・口の炎）
def warp(im, quad, w, h):
    """もとの絵の四角（左上から時計回り）を、w × h に"""
    m = cv2.getPerspectiveTransform(np.float32(quad), np.float32([(0, 0), (w, 0), (w, h), (0, h)])); return cv2.warpPerspective(im, m, (w, h), flags=cv2.INTER_AREA if w < 40 else cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)


def fill(im, mask):      # 部品の外を、いちばん近い部品の色でうめる（にじまないように）
    j = distance_transform_edt(~mask, return_distances=False, return_indices=True); return im[j[0], j[1]]


def strip(im, line, w, h, inset=.9):
    """曲がった帯（爪・角）を、まっすぐな w × h に"""
    q = np.array(line, float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(q[:, :2], axis=0).T))]; t = np.linspace(0, d[-1], h); c = np.c_[PchipInterpolator(d, q[:, 0])(t), PchipInterpolator(d, q[:, 1])(t)]; r = PchipInterpolator(d, q[:, 2])(t) * .5 * inset
    g = np.gradient(c, axis=0); g /= np.linalg.norm(g, axis=1, keepdims=True); n = np.c_[-g[:, 1], g[:, 0]]; u = np.linspace(1, -1, w); X = c[:, :1] + n[:, :1] * r[:, None] * u; Y = c[:, 1:] + n[:, 1:] * r[:, None] * u
    return cv2.remap(im, np.float32(X), np.float32(Y), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)


def ring(im, n):
    """胸の魔法陣: まん中の星は絵のまま、外の輪と、折れ曲がる すじは、絵の並びのとおりに引きなおす（絵では、うろこに半分かくれている）"""
    k = 4; s = n * k; a = Image.new('L', (s, s), 0); d = ImageDraw.Draw(a); f = s / 2 / 66; P = lambda r, t: (s / 2 + math.cos(math.radians(t)) * r * f, s / 2 - math.sin(math.radians(t)) * r * f)
    for r, w in ((19, 1.5), (34.5, 2.6), (47, 1.8), (52, 1.1)): d.ellipse([*(s / 2 - r * f,) * 2, *(s / 2 + r * f,) * 2], outline=255, width=round(w * f))
    for q, w in (([(5, 60), (34, 60), (52, 57), (63, 60)], 2.4), ([(5, 100), (34, 98), (50, 101)], 1.6), ([(5, 142), (40, 143), (52, 148)], 1.8), ([(5, 184), (34, 184), (50, 180)], 1.6), ([(5, 226), (30, 228), (47, 222), (60, 226)], 2.0), ([(5, 272), (34, 270), (49, 274), (64, 283)], 2.6), ([(5, 318), (30, 316), (41, 323), (62, 322)], 2.3), ([(5, 2), (34, 0), (50, 3)], 1.7), ([(34.5, 122), (47, 121)], 1.6), ([(34.5, 80), (47, 78)], 1.4), ([(34.5, 32), (47, 30)], 1.8), ([(34.5, 205), (47, 203)], 1.4), ([(34.5, 252), (47, 250)], 1.5), ([(34.5, 345), (47, 343)], 1.5)):
        q = [P(*e) for e in q]; d.line(q, fill=255, width=max(1, round(w * f)), joint='curve')
        for e in q[1:]: r = w * f * .95; d.ellipse([e[0] - r, e[1] - r, e[0] + r, e[1] + r], fill=255)
    L = np.asarray(a.resize((n, n), Image.LANCZOS), float) / 255; B = lambda q, t: cv2.GaussianBlur(q, (0, 0), t * n / 160); cx, cy, r = CIRCLE_PIC; cy += TOP; src = warp(im, [(cx - r, cy - r), (cx + r, cy - r), (cx + r, cy + r), (cx - r, cy + r)], n, n).astype(float) / 255
    y, x = np.mgrid[0:n, 0:n]; R = np.hypot(x - n / 2 + .5, y - n / 2 + .5) / (n / 2) * 66; g = np.clip(L * 1.0 + B(L, 1.6) * .8 + B(L, 5) * .8, 0, 1.6); col = np.dstack([g, g * .10 + L * .40, g * .50 + L * .34]); m = smooth(26, 17, R)[..., None]; col = col * (1 - m) + np.maximum(src, col * .8) * m
    return np.clip(col * smooth(66, 60, R)[..., None], 0, 1)


def glow(im):      # 絵の中の、紅くひかる所 0〜1
    a = im.astype(float) / 255; r, g, b = a[..., 0], a[..., 1], a[..., 2]; hot = smooth(.24, .52, r - g) * smooth(.60, .88, r) * smooth(-.12, .10, r - b + .12); core = smooth(.80, .96, a.min(-1)) * (cv2.GaussianBlur(hot, (0, 0), 3) > .16); return np.clip(cv2.GaussianBlur(np.maximum(hot, core), (0, 0), .7), 0, 1)


def atlas():
    im = np.asarray(Image.open(art_find.find(SRC)).convert('RGB')); H, W, _ = im.shape; top = np.zeros((TOP, W, 3), np.uint8); x = np.arange(W)
    for k in range(1, TOP + 1): top[TOP - k] = im[1, np.clip(np.where(x > 1390, x - k * 1.0, np.where(x > 1322, x - k * .70, x - k * .38)).astype(int), 0, W - 1)]      # 絵の上で切れた角を、同じ向きへのばす
    im = np.vstack([top, im]); up = lambda q: np.array(q, float) + (0, TOP)
    out = np.zeros((AH, AW, 4), np.uint8); out[..., 3] = 255; cells = {k: [] for k in ('scale', 'belly')}; hot = glow(im)
    def put(x, y, a, g=None): h, w = a.shape[:2]; out[y:y + h, x:x + w, :3] = np.clip(a, 0, 255); out[y:y + h, x:x + w, 3] = 255 if g is None else np.clip(255 - 127.5 * g, 0, 255); return ((x + 1.5) / AW, (y + 1.5) / AH, (x + w - 1.5) / AW, (y + h - 1.5) / AH)
    def part(x, y, lines, k, grow):      # 輪郭のある部品（頭と角、あご）
        q = np.vstack([up(poly(l)) for l in lines]); x0, y0 = np.floor(q.min(0)) - 4; x1, y1 = np.ceil(q.max(0)) + 4; x0, y0 = int(x0), max(0, int(y0)); x1, y1 = int(x1), int(y1); m = Image.new('L', (x1 - x0, y1 - y0), 0); d = ImageDraw.Draw(m)
        for l in lines: d.polygon([(a - x0, b - y0) for a, b in up(poly(l))], fill=255)
        m = np.asarray(m) > 0; m = cv2.erode(m.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0 if grow < 0 else m; a = fill(im[y0:y1, x0:x1], m); g = fill(hot[y0:y1, x0:x1], m); w, h = round((x1 - x0) * k), round((y1 - y0) * k); put(x, y, cv2.resize(a, (w, h), interpolation=cv2.INTER_CUBIC), cv2.resize(g, (w, h)))
        def uv(p): p = np.asarray(p, float) + (0, TOP); return ((x + (p[..., 0] - x0) * k) / AW, (y + (p[..., 1] - y0) * k) / AH)
        return uv, (w, h)
    box = {}; box['head'], a = part(4, 4, [SKULL] + [h[1] + ' ' + ' '.join(reversed(h[2].split())) for h in HORN], .98, -1); box['jaw'], b = part(828, 4, [JAW] + [p + ' ' + ' '.join(reversed(q.split())) for p, q in SPUR], 1.0, -1)
    print('  はる絵: 頭 %s、あご %s' % (a, b)); box['eye'] = lambda x, y: box['head'](np.array(EYE_PIC[:2]) + (x * np.array(FWD) + y * np.array(UP)) * EYE_PIC[2])
    n = 160; y = 400; x = 4
    c = ring(im, n); u = put(656, 4, c * 255); box['circle'] = lambda a, b, u=u: ((u[0] + u[2]) / 2 + a * (u[2] - u[0]) / 2, (u[1] + u[3]) / 2 - b * (u[3] - u[1]) / 2)
    for q in SCALE_PIC:      # うろこ: 5 つのかどを、四角いますの 根もと左・根もと右・右のかど・先・左のかど へ
        w, h = 50, 104; q = up(q); q = q.mean(0) + (q - q.mean(0)) * .93; d = np.array([(0, 0), (w, 0), (w, h * .52), (w / 2, h), (0, h * .52)]); cs, cd = q.mean(0), d.mean(0); a, g, m = np.zeros((h, w, 3), np.uint8), np.zeros((h, w)), np.zeros((h, w), bool)
        for i in range(5):
            s, e = np.float32([cs, q[i], q[(i + 1) % 5]]), np.float32([cd, d[i], d[(i + 1) % 5]]); t = Image.new('L', (w, h), 0); ImageDraw.Draw(t).polygon([tuple(v) for v in e], fill=255); t = np.asarray(t) > 0; A = cv2.getAffineTransform(s, e); a[t] = cv2.warpAffine(im, A, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)[t]; g[t] = cv2.warpAffine(hot, A, (w, h))[t]; m |= t
        cells['scale'].append(put(x, y, fill(a, m), fill(g, m) * .8)); x += w + 4
    for q in BELLY_PIC: cells['belly'].append(put(x, y, warp(im, up(q), 70, 104), np.maximum(warp(hot, up(q), 70, 104), .16))); x += 74
    cells['gul'] = put(828, 250, warp(im, up([(1212, 262), (1272, 250), (1284, 296), (1238, 330)]), 96, 96))      # のどの奥
    def bone_white(a): l = a.astype(float) @ (.35, .5, .15); return np.dstack([l * 1.02, l * .93, l * 1.06])      # 角と爪: 火花の色を取りのぞいて、うす紫の白に
    cells['claw'] = put(964, 4, 28 + bone_white(cv2.medianBlur(strip(im, [(*up(p[:2]), p[2]) for p in CLAW_PIC], 56, 250), 5)) * 1.22); cells['horn'] = put(964, 260, bone_white(strip(im, [(*up(p[:2]), p[2]) for p in HORN_PIC], 44, 130)))
    t = strip(im, [(*up(p[:2]), p[2]) for p in CLAW_PIC], 20, 60); t = bone_white(t); t = (118 + t * .56) * (1.05, .94, 1.0); cells['tooth'] = put(828, 180, t * np.linspace(.72, 1.05, 60)[:, None, None])
    w = warp(im, up(WEB_PIC), 176, 300).astype(float); l = w @ (.4, .3, .3); l = l / (cv2.GaussianBlur(l, (0, 0), 26) + 1); web = put(474, 4, np.dstack([l * 128] * 3))      # 膜: 筆のすじだけを残す（色は、月の光が透けて決まる）
    return Image.fromarray(out, 'RGBA'), box, cells, web


def build(peek=None):
    pic, box, cells, wb = atlas(); v, i, g = core(box, cells); sv, si, _ = side(cells); wv, wi = web()
    if peek:
        pic.save(os.path.join(peek, 'dragon.png')); b = Image.new('RGBA', pic.size, (0, 0, 0, 255)); b.paste(pic.convert('RGB')); b.convert('RGB').save(os.path.join(peek, 'dragon.jpg'), quality=92)
    r = lambda a: [[round(float(c), 1) for c in p] for p in a]
    return {'cv': v, 'ci': i, 'glow': g, 'sv': sv, 'si': si, 'wv': wv, 'wi': wi, 'web': [round(c, 5) for c in wb], 'pic': (pic, 90), 'spine': SPINE, 'body': [list(b) for b in BODY], 'neck': list(NECKAT), 'fore': LEG['fore']['at'], 'hind': LEG['hind']['at'], 'arm': [ARM, FOREARM], 'eye': [round(float(c), 2) for c in (*local(EYE_PIC[:2]), float(WIDE((local(EYE_PIC[:2])[0] - NECKAT[0]) / SCALE)) * SCALE)], 'finger': FINGER, 'knot': list(KNOT),
            'line': {'skull': r(local(poly(SKULL))[::2]), 'jaw': r(local(shut(poly(JAW)))[::2]), 'horn': [r(np.vstack([local(poly(h[1]))[::3], local(poly(h[2]))[::-3]])) for h in HORN[:1] + HORN[5:6]]}}
