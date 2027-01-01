# 第6章 第2話「つながれた風」の、鹿児島の街の地図（rebell_src/stages/sora/so_chizu.js）を作る
#   使い方: python3 -I tools/make_sora_map.py 資料のフォルダー 出力先(so_chizu.js) [たしかめの絵のフォルダー]
#   資料のフォルダーに要る物（どちらも だれでも使える公開の資料。取り出し方は make_sora_map_get.py）
#     w_building.parquet w_segment.parquet w_water.parquet w_land_use.parquet w_land.parquet w_infrastructure.parquet w_place.parquet
#       … Overture Maps（建物・道・水・土地は OpenStreetMap などがもと。© OpenStreetMap contributors / Overture Maps Foundation）
#     n31e130.tif … Copernicus DEM 30 m（produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018
#       provided under COPERNICUS by the European Union and ESA; all rights reserved）
#   舞台の座標: x 東・z 南（m）。原点は、天文館と城山展望所の あいだ。店や会社の名前は、ゲームには入れない（看板は「種類」だけ）
#   要る物: numpy scipy shapely pyarrow tifffile imagecodecs mapbox_earcut（たしかめの絵には Pillow）
import sys, math, json, gzip, base64
import numpy as np, shapely, pyarrow.parquet as pq, mapbox_earcut, tifffile
from shapely import STRtree
import shapely.ops
from shapely.ops import substring
from scipy import ndimage as nd
from collections import Counter, defaultdict
SRC = sys.argv[1].rstrip('/') + '/'; OUT = sys.argv[2]; SEE = sys.argv[3].rstrip('/') + '/' if len(sys.argv) > 3 else None
LA0, LO0 = 31.5935, 130.5525; KX = 111320 * math.cos(math.radians(LA0)); KY = 110870; OX, OZ = 50.7, 13.0
RB, RW, RN, RF = 2850, 3000, 1500, 7000      # 建物を 1 棟ずつ持つ広さ・道の広さ・細かい物の広さ・遠い建物の広さ（原点から、四角の半分）
RNG = np.random.default_rng(6); np.seterr(all='ignore')

def XY(g): return shapely.transform(g, lambda a: np.c_[(a[:, 0] - LO0) * KX - OX, -(a[:, 1] - LA0) * KY - OZ])
def load(n): t = pq.read_table(SRC + 'w_%s.parquet' % n); return t, XY(shapely.from_wkb(np.array(t.column('geometry').to_pylist(), dtype=object)))
def col(t, n): return t.column(n).to_pylist()
def polys(g): return [k for k in (g.geoms if hasattr(g, 'geoms') else [g]) if k.geom_type == 'Polygon' and k.area > 0]
def lines(g): return [k for k in (g.geoms if hasattr(g, 'geoms') else [g]) if k.geom_type == 'LineString']
def say(*a): print(*a, flush=True)

# ---------- 土地の高さ：木や建物をのぞいた山。平らな町は 0 ----------
DEM = tifffile.imread(SRC + 'n31e130.tif').astype(np.float32); DH, DW = DEM.shape
def dem(X, Z, order=3): lo = LO0 + (np.asarray(X) + OX) / KX; la = LA0 - (np.asarray(Z) + OZ) / KY; return nd.map_coordinates(DEM, [(32 - la) * DH, (lo - 130) * DW], order=order, mode='nearest')
def hills(R, s):
    n = int(round(2 * R / s)) + 1; v = -R + np.arange(n) * s; X, Z = np.meshgrid(v, v); h = dem(X, Z); k = max(3, int(round(150 / s)) | 1); m = nd.grey_opening(h, size=(k, k)) > 13
    lab, c = nd.label(m); ar = nd.sum(m, lab, range(1, c + 1)) * s * s; keep = np.isin(lab, 1 + np.where(ar > 40000)[0])
    for i in range(max(1, int(round(90 / s)))): keep = keep | (nd.binary_dilation(keep) & (h > 9.5))
    w = np.clip((nd.gaussian_filter(keep.astype(np.float32), max(14 / s, 0.45)) - 0.12) / 0.7, 0, 1); w = w * w * (3 - 2 * w); return np.maximum(0, nd.gaussian_filter(h, 12 / s) - 5) * w
R1, S1, R2, S2 = 1600, 20, 7000, 50; H1 = hills(R1, S1); H2 = hills(R2, S2)
def hy(x, z): a = (np.abs(x) < R1 - 10) & (np.abs(z) < R1 - 10); return np.where(a, nd.map_coordinates(H1, [(z + R1) / S1, (x + R1) / S1], order=1, mode='nearest'), nd.map_coordinates(H2, [(z + R2) / S2, (x + R2) / S2], order=1, mode='nearest'))

# ---------- 入れ物 ----------
SEC = {}; META = {}
def put(n, a, t): a = np.asarray(a); b = a.astype(t); assert np.all(b == a), n; SEC[n] = b.tobytes()
def planes(a):      # 数を 0 以上にして、下 8 ビット・中 8 ビット（要れば 上 8 ビットも）の列に分ける（よくちぢむ）
    a = np.asarray(a).astype(np.int64); u = np.where(a >= 0, a * 2, -a * 2 - 1); L = [u & 255, u >> 8 & 255] + ([u >> 16] if u.max(initial=0) > 65535 else []); return np.concatenate(L).astype(np.uint8).tobytes()
def putxy(n, P): SEC[n + '.x'] = planes(P[:, 0]); SEC[n + '.z'] = planes(P[:, 1])
def putlines(n, L, k=10):      # 折れ線・輪の列。点は 1/k m（はじめの点は前の線のはじめとの差、ほかは前の点との差）
    c = [len(p) for p in L]; z = np.zeros((1, 2), np.int64); P = np.round(np.concatenate(L) * k).astype(np.int64); st = np.r_[0, np.cumsum(c)][:-1].astype(int); d = np.diff(P, axis=0, prepend=z); d[st] = np.diff(P[st], axis=0, prepend=z)
    w = max(c) > 255; put(n + '.n', c, np.uint16 if w else np.uint8); putxy(n, d); META[n] = [len(c), int(sum(c)), 2 if w else 1, k]
def putpoints(n, P, A=(), k=10):      # 点の列（近い物どうしを並べる）。A = [名前, 値, 型] の列
    P = np.round(np.asarray(P, float).reshape(-1, 2) * k).astype(np.int64); o = np.lexsort((P[:, 0], P[:, 1] // (50 * k))); d = np.diff(P[o], axis=0, prepend=np.zeros((1, 2), np.int64)); putxy(n, d); META[n] = [len(P), k]
    for m, v, ty in A: put(n + '.' + m, np.asarray(v)[o], ty)
def putgrid(n, H, k):      # 高さの表：となりとの差
    q = np.round(H * k).astype(np.int64); d = np.diff(q, axis=1, prepend=0); d[1:, 0] = np.diff(q[:, 0]); SEC[n] = planes(d.ravel())

# ---------- 海と川と陸 ----------
from shapely.geometry import box, Point, LineString, Polygon
t, g = load('water'); sb, cl = col(t, 'subtype'), col(t, 'class'); BIG = box(-RF - 300, -RF - 300, RF + 300, RF + 300)
def clean(q): q = shapely.make_valid(q); return shapely.union_all(polys(q)) if polys(q) else Polygon()
SEA = clean(shapely.union_all([clean(q.intersection(BIG)) for q, b in zip([shapely.make_valid(v) if v.geom_type != 'LineString' and v.geom_type != 'Point' else v for v in g], sb) if b == 'ocean']))
WAT = [(c, k) for q, b, c in zip(g, sb, cl) if b not in ('ocean', 'physical') and c != 'swimming_pool' for k in polys(shapely.make_valid(q)) if k.area > 30 and max(abs(k.centroid.x), abs(k.centroid.y)) < RF]; RIV = [k for c, k in WAT if c in ('river', 'canal', 'stream') or k.area > 4000]
say('sea %.1f km2' % (SEA.area / 1e6), 'water', Counter(c for c, k in WAT).most_common(8))
# 桟橋・防波堤（海の上にはり出した物）
ti, gi = load('infrastructure'); isb, icl = col(ti, 'subtype'), col(ti, 'class'); itg = [dict(v or []) for v in col(ti, 'source_tags')]
PIER = [shapely.make_valid(q) if polys(q) else q.buffer(3.2, cap_style='flat') for q, c in zip(gi, icl) if c in ('pier', 'breakwater', 'groyne', 'quay') and q.geom_type != 'Point' and max(abs(q.centroid.x), abs(q.centroid.y)) < RF]
LAND = clean(BIG.difference(SEA).difference(shapely.union_all([k.buffer(0.01) for k in RIV])).union(shapely.union_all(PIER))) if PIER else clean(BIG.difference(SEA))
JIMA = max(polys(LAND.intersection(box(3300, -4400, RF + 300, RF + 300))), key=lambda k: k.area)      # 桜島（形は make_sora_far.py が作る）
def tri(name, G, simp, k, small):
    V, T, n0, B = [], [], 0, []
    for q in polys(shapely.make_valid(G.simplify(simp))):
        if q.area < small: continue
        R = [np.round(np.array(r.coords)[:-1] * k) / k for r in [q.exterior] + [h for h in q.interiors if Polygon(h).area > small]]; v = np.concatenate(R); e = np.cumsum([len(r) for r in R]).astype(np.uint32); i = mapbox_earcut.triangulate_float64(v, e); V.append(v); T.append(i.astype(np.int64) + n0); n0 += len(v); B += [len(r) for r in R]
    V = np.concatenate(V); T = np.concatenate(T).reshape(-1, 3); a = V[T]; ar = (a[:, 1, 0] - a[:, 0, 0]) * (a[:, 2, 1] - a[:, 0, 1]) - (a[:, 1, 1] - a[:, 0, 1]) * (a[:, 2, 0] - a[:, 0, 0]); T[ar > 0] = T[ar > 0][:, ::-1]      # 上から見て左まわり（x 右・z 下）
    P = np.round(V * k).astype(np.int64); putxy(name, np.diff(P, axis=0, prepend=np.zeros((1, 2), np.int64))); SEC[name + '.i'] = planes(np.diff(T.ravel(), prepend=0)); put(name + '.r', B, np.uint16); META[name] = [len(V), len(T), len(B), k]; say(name, len(V), 'points', len(T), 'triangles')
INN = box(-3200, -3200, 3200, 3200); tri('land', LAND.intersection(INN), 0.35, 10, 20); tri('lanf', LAND.intersection(BIG).difference(INN.buffer(-1)).difference(JIMA.buffer(5)), 6, 2, 2500); say('jima', [round(v) for v in JIMA.bounds])

# ---------- 建物 ----------
t, g = load('building'); c = shapely.centroid(g); cx, cz = shapely.get_x(c), shapely.get_y(c); ok = (np.maximum(np.abs(cx), np.abs(cz)) < RF) & ~np.array([bool(v) for v in col(t, 'is_underground')]); ix = np.where(ok)[0]
def cut(q, n=0):      # 中庭やアーケードの穴：穴を通る線で切って、穴の無い形に分ける
    q = Polygon(q.exterior, [r for r in q.interiors if Polygon(r).area > 14])
    if not q.interiors or n > 9: return [Polygon(q.exterior)]
    r = np.array(shapely.minimum_rotated_rectangle(q).exterior.coords)[:3]; a, b = r[1] - r[0], r[2] - r[1]; d = b if np.hypot(*a) > np.hypot(*b) else a; d = d / np.hypot(*d) * 4000; c = max((Polygon(h) for h in q.interiors), key=lambda k: k.area).representative_point()
    return [w for p in polys(shapely.ops.split(q, LineString([(c.x - d[0], c.y - d[1]), (c.x + d[0], c.y + d[1])]))) for w in cut(p, n + 1)]
# 天文館のアーケード：屋根だけの大きな形の中を通る「歩く人の道」には、丸い高い屋根をかける（so_mark.js が作る）。残りは、歩道の低い屋根
def arcade(U):
    ts_, gs_ = load('segment'); W_ = shapely.line_merge(shapely.union_all([q for q, b in zip(gs_, col(ts_, 'class')) if b == 'pedestrian' and q.length > 12 and q.intersects(U)])); L_ = []; E = U.boundary
    for q in lines(W_):
        for k in lines(shapely.line_merge(q.intersection(U.buffer(0.4)))):
            if k.length < 14: continue
            D = [[], []]
            for s_ in np.arange(2, k.length - 1, 2.0):
                a_, b_ = k.interpolate(s_ - 0.5), k.interpolate(s_ + 0.5); ux, uz = b_.x - a_.x, b_.y - a_.y; m_ = math.hypot(ux, uz) or 1; c_ = k.interpolate(s_)
                for j, e in enumerate((1, -1)): r_ = LineString([(c_.x, c_.y), (c_.x - uz / m_ * 11 * e, c_.y + ux / m_ * 11 * e)]).intersection(E); D[j].append(11.0 if r_.is_empty else shapely.Point(c_.x, c_.y).distance(r_))
            r0, l0 = float(np.percentile(D[0], 35)), float(np.percentile(D[1], 35)); w_ = r0 + l0
            if 3.5 < w_ < 18: L_.append((round(w_, 1), shapely.offset_curve(k, (r0 - l0) / 2, join_style='mitre') if abs(r0 - l0) > 0.3 else k))
    return L_
cls = col(t, 'class'); ARC, ROOF = [], [i for i in ix if cls[i] in ('roof', 'carport') and g[i].area > 1000 and shapely.box(50, -130, 560, 500).contains(shapely.centroid(g[i]))]
for i in ROOF:
    U_ = clean(g[i]); A_ = arcade(U_); ARC += A_; g[i] = clean(U_.difference(shapely.union_all([q.buffer(w / 2, cap_style='flat', join_style='mitre') for w, q in A_]))) if A_ else U_
META['arc'] = [[w, [[round(float(a), 1), round(float(b), 1)] for a, b in q.simplify(0.25).coords]] for w, q in ARC if q.geom_type == 'LineString']; say('arcades', [(w, round(q.length)) for w, q in ARC])
G_, I_ = [], []
for i in ix:
    P_ = polys(shapely.make_valid(g[i]))
    if i in ROOF and P_:
        for q in P_:
            for w in cut(q):
                if w.area > 6: G_.append(w); I_.append(i)
        continue
    if P_:
        for w in cut(max(P_, key=lambda k: k.area)):
            if w.area > 4: G_.append(w); I_.append(i)
g = np.array(G_, dtype=object); ix = np.array(I_); cx, cz = shapely.get_x(shapely.centroid(g)), shapely.get_y(shapely.centroid(g)); fl = np.array([v or 0 for v in col(t, 'num_floors')], float)[ix]; ht = np.array([v or 0 for v in col(t, 'height')], float)[ix]; sub = np.array([v or '' for v in col(t, 'subtype')])[ix]; cls = np.array([v or '' for v in col(t, 'class')])[ix]; rs = np.array([v or '' for v in col(t, 'roof_shape')])[ix]; nm = np.array([(v or {}).get('primary') or '' for v in col(t, 'names')])[ix]
ok = np.array([q is not None for q in g]); g, fl, ht, sub, cls, rs, nm, cx, cz = [a[ok] for a in (g, fl, ht, sub, cls, rs, nm, cx, cz)]; ar = shapely.area(g); TB = STRtree(g); say('buildings', len(g), 'with floors', int((fl > 0).sum()))
# 階数の分からない建物：まわりの分かっている建物・広さ・地面の資料の高さから、見当をつける
gd = np.maximum(hy(cx, cz), 0) + 5; dsm = np.maximum(dem(cx, cz, 1) - gd, 0); kn = np.where(fl > 0)[0]; from scipy.spatial import cKDTree
KT = cKDTree(np.c_[cx[kn], cz[kn]]); dd, ii = KT.query(np.c_[cx, cz], k=9); w = 1 / (dd + 12) ** 2; w[dd < 0.01] = 0; nb = (w * fl[kn][ii]).sum(1) / w.sum(1); far = np.clip((dd[:, 4] - 60) / 200, 0, 1); nb = nb * (1 - far) + 2 * far; la = np.log(np.maximum(ar, 20))
F = np.c_[np.ones(len(g)), la, la * la, np.minimum(dsm, 40), np.minimum(nb, 9), np.minimum(dsm, 40) * la, np.minimum(nb, 9) * la]; big = kn[(ar[kn] > 25)]; W = np.linalg.lstsq(F[big], np.minimum(fl[big], 16), rcond=None)[0]; est = F @ W; say('floors: error', round(float(np.abs(est[big] - np.minimum(fl[big], 16)).mean()), 2), 'mean', round(float(fl[big].mean()), 2))
hs = np.random.default_rng(3).random((len(g), 4)); home = (ar < 175) & (nb < 3.3); fe = np.clip(np.round(est + (hs[:, 0] - 0.5) * 1.5), 1, 12); fe = np.where((ar < 60) & ~(nb > 3), np.minimum(fe, 2), fe); fe = np.where(home, np.where(ar < 34, 1, np.where(hs[:, 1] < 0.10, 1, np.where(hs[:, 1] > 0.93, 3, 2))), fe); FL = np.where(fl > 0, fl, fe)
# 種類：0 家 1 集合住宅 2 事務所 3 小さなビル 4 大きな店 5 ホテル 6 学校 7 病院 8 倉庫・工場 9 役所など 10 社寺 11 立体駐車場 12 屋根だけ 13 教会 14 小さな小屋
K = np.where(home & (FL <= 3), 0, np.where((ar > 1300) & (FL <= 4), 4, np.where(FL >= 7, np.where(hs[:, 2] < 0.62, 1, 2), np.where((ar > 260) & (FL >= 4), np.where(hs[:, 2] < 0.45, 1, 2), np.where(nb > 3.1, 3, np.where(ar > 420, np.where(hs[:, 2] < 0.4, 8, 2), np.where(hs[:, 2] < 0.4, 1, 3)))))))
for i in range(len(g)):
    s, q = sub[i], cls[i]
    if q in ('house', 'detached', 'farm'): K[i] = 0 if FL[i] <= 3 else 3
    elif q in ('apartments', 'residential', 'dormitory'): K[i] = 1
    elif q in ('office',): K[i] = 2 if FL[i] > 3 or ar[i] > 260 else 3
    elif q in ('retail', 'commercial', 'supermarket', 'kiosk'): K[i] = 4 if ar[i] > 900 else 3
    elif q == 'hotel': K[i] = 5
    elif s == 'education': K[i] = 6
    elif s == 'medical': K[i] = 7 if ar[i] > 220 else 3
    elif q in ('warehouse', 'industrial', 'greenhouse') or s in ('industrial', 'agricultural'): K[i] = 8
    elif q in ('shrine', 'temple') : K[i] = 10
    elif q == 'church': K[i] = 13
    elif s == 'civic' or q in ('train_station',): K[i] = 9
    elif s == 'transportation' or q == 'parking': K[i] = 11
    elif q in ('roof', 'carport'): K[i] = 12
    elif q in ('garage', 'shed', 'toilets', 'shelter', 'storage_tank'): K[i] = 14
fh = np.select([K == 0, K == 1, K == 3, np.isin(K, (2, 5, 7, 9)), K == 6, K == 4, K == 11], [2.95, 3.0, 3.35, 3.7, 3.7, 4.4, 3.2], 3.0); HT = np.where(ht > 2, ht, FL * fh + np.where(np.isin(K, (2, 3, 4, 5, 9)), 0.9, 0.0)); HT = np.where((K == 8) & (ht <= 2), np.where(FL > 1, HT, 6 + 3 * hs[:, 3]), HT); HT = np.where(K == 12, np.where(ht > 2, ht, np.where(ar > 90, 4.6, 2.7)), HT); HT = np.where(K == 14, np.minimum(HT, 3.2), HT); HT = np.clip(HT, 2.2, 120)
# 屋根：0 平ら 1 切妻 2 寄棟 3 丸 4 折板 5 おれまがった家の寄棟
rot = shapely.area(shapely.minimum_rotated_rectangle(g)); fill = ar / np.maximum(rot, 1); RF_ = np.zeros(len(g), int)
for i in range(len(g)):
    if K[i] == 0 or K[i] == 10 or (K[i] == 1 and FL[i] <= 2): RF_[i] = {'flat': 0, 'gabled': 1, 'hipped': 2, 'half_hipped': 2, 'pyramidal': 2}.get(rs[i], 0 if hs[i, 3] < 0.20 and K[i] == 0 else 1 if hs[i, 3] < 0.60 else 2)
    elif K[i] == 8: RF_[i] = 1 if ar[i] < 1500 else 4
    elif rs[i] == 'round': RF_[i] = 3
    if RF_[i] in (1, 2) and fill[i] < 0.80: RF_[i] = 5
say('kinds', Counter(K[np.maximum(np.abs(cx), np.abs(cz)) < RB].tolist()))

# 目印の建物（ゲームの中で、手で形を作る）：名前 → 形だけを出す
MARK = {'yamakataya': ('山形屋1号館',), 'yamakataya2': ('山形屋2号館',), 'maruya': ('マルヤガーデンズ',), 'yokado': ('よかど鹿児島',), 'centerras': ('センテラス天文館',), 'hakubutsukan': ('鹿児島県立博物館',), 'kominkan': ('鹿児島市中央公民館',), 'hozan': ('鹿児島県文化センター',), 'xavier': ('鹿児島カテドラル・ザビエル教会', '鹿児島カテドラル・ザビエル記念聖堂'), 'museum': ('鹿児島市立美術館',), 'terukinen': ('照国記念館',), 'jinjacho': ('鹿児島県神社庁',), 'reimei': ('鹿児島県歴史資料センター黎明館',), 'goromon': ('鶴丸城御楼門',), 'eki': ('鹿児島中央',), 'toshokan': ('鹿児島県立図書館',), 'arena': ('鹿児島アリーナ',), 'jrk': ('鹿児島',), 'shiroyama': ('城山ホテル鹿児島', 'SHIROYAMA HOTEL kagoshima', '城山観光ホテル'), 'amu': ('アミュプラザ鹿児島',), 'ferry': ('桜島フェリーターミナル',), 'suizoku': ('かごしま水族館',), 'kitafuto': ('北埠頭旅客ターミナル',), 'todai': ('鹿児島旧港北防波堤灯台',)}
SPOT = {'shiyakusho': (355, -375, 60, 250), 'terukuni': (-255, -136, 24, 60), 'chuo': (-955, 1168, 36, 2400), 'koryu': (452, -687, 40, 1500), 'kensei': (369, -626, 24, 200)}      # 名前の付いていない目印：場所でさがす（舞台の座標 x, z・半径・いちばん小さな広さ）
MK = {}
for k, v in MARK.items():
    for i in np.where(np.isin(nm, v))[0]: MK.setdefault(k, []).append(i)
    if k not in MK: say('  目印が見つからない:', k)
for k, (x, z, r, m) in SPOT.items(): MK[k] = [int(i) for i in np.where((np.hypot(cx - x, cz - z) < r) & (ar > m))[0]]
META['mark'] = {k: [[round(float(HT[i]), 1), [[round(float(a), 1), round(float(b), 1)] for a, b in np.array(g[i].simplify(0.4).exterior.coords)[:-1]]] for i in v] for k, v in MK.items()}; skip = np.zeros(len(g), bool)
for v in MK.values(): skip[v] = True

near = (np.maximum(np.abs(cx), np.abs(cz)) < RB) & (ar > 9) & ~skip; IX = np.where(near)[0]; tx = np.floor(cx[IX] / 200).astype(int); tz = np.floor(cz[IX] / 200).astype(int); IX = IX[np.lexsort((cx[IX], tx, tz))]; RI, FLG = [], []; mid, edge = [], []
for n, i in enumerate(IX):
    p = np.array(g[i].simplify(0.32 if ar[i] < 400 else 0.45).exterior.coords)[:-1]; p = np.round(p * 10) / 10; p = p[np.any(p != np.roll(p, 1, 0), 1)]
    if len(p) > 60: p = np.array(g[i].simplify(1.2).exterior.coords)[:-1]
    a = (p[:, 0] * np.roll(p[:, 1], -1) - np.roll(p[:, 0], -1) * p[:, 1]).sum(); p = p[::-1] if a > 0 else p; RI.append(p)      # 上から見て左まわり
P = np.concatenate(RI); cnt = np.array([len(p) for p in RI]); own = np.repeat(np.arange(len(IX)), cnt); st = np.r_[0, np.cumsum(cnt)][:-1]; nx = np.arange(len(P)) + 1; nx[st + cnt - 1] = st; Q = P[nx]; d = Q - P; L = np.hypot(d[:, 0], d[:, 1]); nr = np.c_[-d[:, 1], d[:, 0]] / np.maximum(L, 1e-6)[:, None]; m = (P + Q) / 2
# 左まわり（x 右・z 下の図で）の輪の、外向きの向きをたしかめる
t0 = shapely.contains_xy(np.array([Polygon(RI[k]) for k in range(400)], dtype=object)[own[own < 400]], *(m[own < 400] + nr[own < 400] * 0.05).T); nr = -nr if t0.mean() > 0.5 else nr; tall = HT[IX][own] + gd[IX][own]; HG = np.where(K == 12, 0, HT + gd)      # 屋根だけの物（歩道の屋根）は、となりの建物に数えない
def hit(q):      # q のある建物の、いちばん高い高さ（自分はのぞく）
    pr = TB.query(shapely.points(q), predicate='within'); r = np.zeros(len(q)); k = pr[1] != IX[own[pr[0]]]; np.maximum.at(r, pr[0][k], HG[pr[1][k]]); return r
a0, a1, a2 = hit(m + nr * 0.5), hit(m + nr * 2.6), hit(m + nr * 6.5)
ts, gs = load('segment'); sst, scl = np.array([v or '' for v in col(ts, 'subtype')]), np.array([v or '' for v in col(ts, 'class')]); ROADC = {'motorway': 0, 'trunk': 1, 'primary': 2, 'secondary': 3, 'tertiary': 4, 'unclassified': 5, 'residential': 6, 'service': 7, 'pedestrian': 8, 'path': 9, 'track': 9, 'steps': 10, 'footway': 11, 'cycleway': 9}
rd = np.array([a == 'road' and b in ROADC and ROADC[b] <= 8 for a, b in zip(sst, scl)]); RT = STRtree(gs[rd]); ds = RT.query_nearest(shapely.points(m + nr * 1.0), return_distance=True, all_matches=False); dr = np.full(len(m), 99.0); dr[ds[0][0]] = ds[1]; dm = np.full(len(m), 99.0); q = RT.query_nearest(shapely.points(m), return_distance=True, all_matches=False); dm[q[0][0]] = q[1]
fr = np.where(a0 >= tall - 1.2, 2, np.where((a1 < 1) & (a2 < 1) & (dr < 22) & (dr < dm - 0.55), 1, 0)); FLG = np.where((fr == 0) & (a1 < 1) & (a2 < 1), 3, fr)      # 0 となりがすぐ 1 道に向く 2 かくれる 3 あいている
d = np.diff(np.round(P * 10).astype(np.int64), axis=0, prepend=np.zeros((1, 2), np.int64)); d[st] = np.diff(np.round(P[st] * 10).astype(np.int64), axis=0, prepend=np.zeros((1, 2), np.int64)); putxy('b', d); put('b.n', cnt, np.uint8); put('b.k', K[IX], np.uint8); put('b.r', RF_[IX], np.uint8); put('b.h', np.clip(np.round(HT[IX] * 2), 1, 255), np.uint8); put('b.f', np.clip(FL[IX], 1, 60).round(), np.uint8); put('b.e', FLG, np.uint8)
tx = np.floor(cx[IX] / 200).astype(int); tz = np.floor(cz[IX] / 200).astype(int); T = []; 
for a, b in zip(tx, tz):
    if T and T[-1][0] == a and T[-1][1] == b: T[-1][2] += 1
    else: T.append([int(a), int(b), 1])
META['b'] = [len(IX), len(P)]; META['tiles'] = T; say('near buildings', len(IX), 'points', len(P), 'tiles', len(T), 'edges', Counter(FLG.tolist()))
# 遠くの大きな建物：四角い箱だけ [x, z, はば, おくゆき, 向き, 高さ]
fi = np.where((np.maximum(np.abs(cx), np.abs(cz)) >= RB) & ((HT > 13.5) | (ar > 900)))[0]; Bx = []
for i in fi:
    r = np.array(shapely.minimum_rotated_rectangle(g[i]).exterior.coords)[:4]; a, b = r[1] - r[0], r[2] - r[1]; Bx.append([cx[i], cz[i], math.hypot(*a) * math.sqrt(fill[i]), math.hypot(*b) * math.sqrt(fill[i]), math.atan2(a[1], a[0]) % math.pi, HT[i]])
Bx = np.array(Bx); putpoints('fb', Bx[:, :2], [('w', np.clip(np.round(Bx[:, 2]), 3, 255), np.uint8), ('d', np.clip(np.round(Bx[:, 3]), 3, 255), np.uint8), ('a', np.round(Bx[:, 4] / math.pi * 255), np.uint8), ('h', np.clip(np.round(Bx[:, 5] * 2), 1, 255), np.uint8)], 2); say('far boxes', len(Bx))

# ---------- 道 ----------
def rule(v, key): return [(q.get('between') or [0, 1]) for q in (v or []) if q.get('value') == key]
flg = col(ts, 'road_flags'); rfl = col(ts, 'rail_flags'); acc = col(ts, 'access_restrictions'); sr = col(ts, 'subclass_rules'); sc = np.array([v or '' for v in col(ts, 'subclass')]); con = col(ts, 'connectors'); lv = col(ts, 'level_rules')
def has(v, k): return any(k in (q.get('values') or []) for q in (v or []))
def full(v, k): return any(k in (q.get('values') or []) and not q.get('between') for q in (v or []))
one = np.array([any(q.get('access_type') == 'denied' and (q.get('when') or {}).get('heading') == 'backward' and not (q.get('when') or {}).get('mode') for q in (v or [])) for v in acc]); inR = np.array([shapely.box(-RW, -RW, RW, RW).intersects(q) for q in gs])
def under(q):      # 両はしが低く、まん中が高い = 山をくぐっている
    if q.length < 120: return False
    p = [q.interpolate(k, normalized=True) for k in np.linspace(0, 1, 13)]; h = hy(np.array([v.x for v in p]), np.array([v.y for v in p])); return h.max() - max(h[0], h[-1]) > 16
UND = np.array([bool(a) and under(q) for a, q in zip(inR, gs)]); say('under hills', int(UND.sum()))
walk, cross = [], []
for i in np.where((scl == 'footway') & inR & ~UND)[0]:
    q = gs[i]; n = q.length; W1 = rule(sr[i], 'sidewalk') + ([[0, 1]] if sc[i] == 'sidewalk' and not sr[i] else []); C1 = rule(sr[i], 'crosswalk') + ([[0, 1]] if sc[i] == 'crosswalk' and not sr[i] else [])
    for a, b in W1: walk.append(substring(q, a * n, b * n))
    for a, b in C1: cross.append(substring(q, a * n, b * n))
walk = [q for q in walk if q.geom_type == 'LineString' and q.length > 1]; cross = [q for q in cross if q.geom_type == 'LineString' and 2.5 < q.length < 60]; WT = STRtree(walk); say('sidewalks', len(walk), 'crossings', len(cross))
ri = np.where(rd & inR & ~UND & np.array([not (has(v, 'is_tunnel')) for v in flg]) & (np.array([b != 'service' or c not in ('parking_aisle',) for b, c in zip(scl, sc)])))[0]; RL = gs[ri]; RC = np.array([ROADC[v] for v in scl[ri]]); RO = one[ri]
RI = [i for i in range(len(ts)) if sst[i] == 'rail']; tram = [gs[i] for i in RI if scl[i] == 'tram']; rail = [(gs[i], has(rfl[i], 'is_bridge')) for i in RI if scl[i] != 'tram' and not has(rfl[i], 'is_tunnel')]; TT = STRtree(tram)
DEF = {0: 5.0, 1: 7.5, 2: 7.0, 3: 6.0, 4: 4.4, 5: 2.9, 6: 2.5, 7: 1.8, 8: 2.6}; MAJ = np.where(RC <= 4)[0]; MT = STRtree(RL[MAJ])
o, sd, wh = [], [], []      # それぞれの道の、右と左の広さを、まわりの歩道・建物・となりの道から測る
for k, q in enumerate(RL):
    for s in np.linspace(0.12, 0.88, max(2, min(9, int(q.length / 14)))) * q.length:
        a = q.interpolate(s - 0.5); b = q.interpolate(s + 0.5); dx, dz = b.x - a.x, b.y - a.y; n = math.hypot(dx, dz) or 1; o.append(((a.x + b.x) / 2, (a.y + b.y) / 2)); sd.append((-dz / n, dx / n)); wh.append(k)
o, sd, wh = np.array(o), np.array(sd), np.array(wh)
def cast(tree, geo, D, sg, skipown=None):      # sg の側へ、まっすぐ D m のばして、はじめに当たるまでの長さ
    r = shapely.linestrings(np.stack([o + sd * sg * 0.3, o + sd * sg * D], 1)); pr = tree.query(r, predicate='intersects'); 
    if skipown is not None: k = skipown[pr[1]] != wh[pr[0]]; pr = pr[:, k]
    x = shapely.distance(shapely.points(o[pr[0]]), shapely.intersection(r[pr[0]], geo[pr[1]])); v = np.full(len(o), 99.0); np.minimum.at(v, pr[0], x); return v
WID = np.zeros((len(RL), 2))
for j, sg in enumerate((1, -1)):
    a, b, c_, d_ = cast(WT, np.array(walk, dtype=object), 24, sg), cast(TB, g, 24, sg), cast(TT, np.array(tram, dtype=object), 16, sg), cast(MT, RL[MAJ], 34, sg, MAJ)
    for k in range(len(RL)):
        m_ = wh == k if False else None
    order = np.argsort(wh, kind='stable'); lo = np.searchsorted(wh[order], np.arange(len(RL))); hi = np.searchsorted(wh[order], np.arange(len(RL)), 'right')
    for k in range(len(RL)):
        e = order[lo[k]:hi[k]]; D = DEF[RC[k]]; A, B, C_, D_ = [float(np.median(v[e])) for v in (a, b, c_, d_)]; h = min(D, B - 0.7)
        if A < 22: h = min(A - 2.0, {0: 7, 1: 13, 2: 13, 3: 12, 4: 9}.get(RC[k], 5))
        if D_ < 30 and RC[k] <= 4: h = min(h if A < D_ else 99, D_ / 2 + 0.1) if D_ < 24 else h
        if C_ < 14: h = min(h, C_ - 1.55) if C_ > 3 else max(h, 3.0)
        WID[k, j] = max(h, {0: 3.6, 1: 3.4, 2: 3.2, 3: 3.2, 4: 2.6}.get(RC[k], 1.3))
# 交わる所で切り、白線を引かない長さ（ななめに切られる分）を付ける
at = defaultdict(list)
for k, i in enumerate(ri):
    for q in con[i] or []: at[q['connector_id']].append((k, q['at']))
RP, RA = [], []
for k, i in enumerate(ri):
    q = RL[k]; n = q.length; cut = {0.0: 0.0, 1.0: 0.0}
    for v in con[i] or []:
        h = [max(WID[j]) for j, _ in at[v['connector_id']] if j != k and RC[j] <= 7 and (RC[j] <= 6 or RC[k] >= 5)]; s = float(v['at'])
        if len(at[v['connector_id']]) > 2 or (h and 0 < s < 1): cut[s] = max(cut.get(s, 0), max(h) + 1.2) if h else cut.get(s, 0)
    S = sorted(cut)
    for a, b in zip(S, S[1:]):
        if (b - a) * n < 0.8: continue
        e = substring(q, a * n, b * n).simplify(0.25); p = np.array(e.coords)
        if len(p) > 200 or max(abs(p).max(0)) > RW + 200: p = np.clip(p, -RW - 200, RW + 200)
        RP.append(p); RA.append((RC[k], WID[k, 0], WID[k, 1], min(cut[a], 30), min(cut[b], 30), (1 if RO[k] else 0) + (2 if has(flg[i], 'is_bridge') else 0)))
RA = np.array(RA); od = np.lexsort((np.floor([p[0][0] / 200 for p in RP]), np.floor([p[0][1] / 200 for p in RP]))); RP = [RP[i] for i in od]; RA = RA[od]; putlines('r', RP); put('r.c', RA[:, 0], np.uint8)
for j, n in ((1, 'a'), (2, 'b')): put('r.' + n, np.clip(np.round(RA[:, j] * 8), 0, 255), np.uint8)
for j, n in ((3, 's'), (4, 't')): put('r.' + n, np.clip(np.round(RA[:, j] * 4), 0, 255), np.uint8)
put('r.f', RA[:, 5], np.uint8); say('roads', len(RP), Counter(RA[:, 0].astype(int).tolist()), 'mean width', {k: round(float(RA[RA[:, 0] == k][:, 1:3].sum(1).mean()), 1) for k in range(1, 8)})
NB = box(-RN, -RN, RN, RN); walk = [p for q in walk for p in lines(q.intersection(NB)) if p.length > 2]; putlines('w', [np.array(q.simplify(0.2).coords) for q in walk]); cross = [q for q in cross if NB.contains(q)]; putlines('x', [np.array([q.coords[0], q.coords[-1]]) for q in cross])
foot = [k for i in np.where(np.isin(scl, ('path', 'steps', 'track', 'footway', 'cycleway')) & inR & ~UND)[0] if (scl[i] != 'footway' or (not sr[i] and not sc[i])) and not has(flg[i], 'is_tunnel') for k in lines(gs[i].intersection(box(-RN - 300, -RN - 300, RN + 300, RN + 300))) if k.length > 4]; putlines('p', [np.array(q.simplify(0.4).coords)[:250] for q in foot])
putlines('tram', [np.array(q.simplify(0.12).coords) for q in tram if inR[0] is not None and shapely.box(-RW, -RW, RW, RW).intersects(q)]); a = [(k, b) for q, b in rail for k in lines(q.intersection(shapely.box(-RW, -RW, RW, RW))) if k.length > 3]; putlines('rail', [np.array(q.simplify(0.2).coords) for q, b in a]); put('rail.f', [1 if b else 0 for q, b in a], np.uint8)

# ---------- 公園・校庭・駐車場などの面 ----------
AREA = []; tu, gu = load('land_use'); us, uc = col(tu, 'subtype'), col(tu, 'class'); MAP = {'park': 1, 'grass': 2, 'school': 3, 'college': 3, 'university': 3, 'pedestrian': 4, 'plaza': 4, 'cemetery': 6, 'grave_yard': 6, 'pitch': 7, 'track': 7, 'recreation_ground': 7, 'playground': 7, 'garden': 9, 'flowerbed': 9, 'allotments': 9, 'orchard': 9, 'farmland': 9, 'meadow': 2}
IN = box(-RW, -RW, RW, RW)
for q, b, c in zip(gu, us, uc):
    k = MAP.get(c) or (1 if b == 'park' else None)
    if k and polys(q) and q.intersects(IN): AREA += [(k, p) for p in polys(shapely.make_valid(q)) if p.area > 25]
for q, c, tg in zip(gi, icl, itg):
    if c == 'parking' and tg.get('parking') in (None, 'surface') and polys(q) and q.intersects(IN): AREA += [(5, p) for p in polys(shapely.make_valid(q)) if p.area > 60]
tl, gl = load('land'); ls, lc = col(tl, 'subtype'), col(tl, 'class')
for q, b, c in zip(gl, ls, lc):
    if b in ('forest', 'shrub') and polys(q) and q.intersects(IN): AREA += [(8, p) for p in polys(shapely.make_valid(q).intersection(IN)) if p.area > 60]
    if b == 'grass' and polys(q) and q.intersects(IN): AREA += [(2, p) for p in polys(q)]
AREA += [(0, k) for c, k in WAT if k.intersects(IN)]; AREA = [(k, q.simplify(0.4 if max(abs(q.centroid.x), abs(q.centroid.y)) < 1600 else 1.0)) for k, q in AREA]; AREA = [(k, q) for k, q in AREA if not q.is_empty and q.geom_type == 'Polygon' and np.abs(np.array(q.exterior.coords)).max() < 3270]; AREA.sort(key=lambda a: -a[1].area); putlines('a', [np.array(q.exterior.coords)[:-1] for k, q in AREA]); put('a.k', [k for k, q in AREA], np.uint8); say('areas', Counter(k for k, q in AREA), 'points', META['a'][1])

# ---------- 木・街灯・信号など ----------
def pts(G, R): return np.array([(q.x, q.y) for q in G if q.geom_type == 'Point' and max(abs(q.x), abs(q.y)) < R]).reshape(-1, 2)
TR = pts([q for q, c in zip(gl, lc) if c == 'tree'], RW); rows = [q for q, c in zip(gl, lc) if c == 'tree_row' and q.geom_type == 'LineString' and q.intersects(IN)]
if rows: TR = np.r_[TR, [(q.interpolate(s).x, q.interpolate(s).y) for q in rows for s in np.arange(3, q.length, 7.0)]]
TR = TR[np.maximum(np.abs(TR[:, 0]), np.abs(TR[:, 1])) < RW]; putpoints('tree', TR)
for n, c in (('lamp', 'street_lamp'), ('sig', 'traffic_signals'), ('vend', 'vending_machine'), ('stop', 'bus_stop'), ('bench', 'bench')): putpoints(n, pts([q for q, k in zip(gi, icl) if k == c], RN))
say('trees', META['tree'], 'lamps', META['lamp'], 'signals', META['sig'])

# ---------- 看板：店の「種類」だけ（名前は入れない） ----------
CAT = [('restaurant', 1), ('casual_eatery', 1), ('fast_food_restaurant', 1), ('bar', 2), ('lounge', 2), ('cafe', 3), ('coffee_shop', 3), ('non_alcoholic_beverage_venue', 3), ('convenience_store', 4), ('pharmacy_and_drug_store', 5), ('hospital', 6), ('primary_care_or_general_clinic', 6), ('outpatient_care_facility', 6), ('health_care', 6), ('specialized_health_care', 6), ('dental_clinic', 7), ('vision_or_eye_care_clinic', 8), ('personal_or_beauty_service', 9), ('personal_care_and_beauty_store', 9), ('fashion_and_apparel_store', 10), ('hotel', 11), ('lodging', 11), ('bank_or_credit_union', 12), ('flowers_and_gifts_store', 13), ('books_music_and_video_store', 14), ('music_venue', 15), ('gaming_venue', 15), ('arcade', 15), ('food_and_beverage_store', 16), ('real_estate_service', 17), ('specialty_school', 18), ('tutoring_service', 18), ('gas_station', 19), ('fueling_station', 19), ('electronics_store', 20), ('sporting_goods_store', 20), ('hardware_home_and_garden_store', 20), ('laundry_service', 21), ('gym', 22), ('parking', 23), ('shopping', 24), ('discount_store', 24), ('specialty_store', 24), ('financial_service', 12), ('complementary_and_alternative_medicine', 25), ('wellness_service', 25)]
CAT = dict(CAT); tp, gp = load('place'); bc = col(tp, 'basic_category'); tx_ = col(tp, 'taxonomy'); q = [(p.x, p.y, CAT[c]) for p, c in zip(gp, bc) if c in CAT and max(abs(p.x), abs(p.y)) < RN]; q = np.array(q); putpoints('shop', q[:, :2], [('k', q[:, 2].astype(int), np.uint8)], 2); say('shops', len(q), Counter(q[:, 2].astype(int).tolist()).most_common(12))
v = -R2 + np.arange(H2.shape[0]) * S2; X, Z = np.meshgrid(v, v); shapely.prepare(JIMA); H2 = np.where(shapely.contains_xy(JIMA.buffer(120), X, Z), 0, H2); putgrid('h1', H1, 10); putgrid('h2', H2, 4); META['h1'] = [R1, S1, H1.shape[0], 10]; META['h2'] = [R2, S2, H2.shape[0], 4]
# 海岸からの近さ（海の浅い色と、岸の泡）：25 m おき、岸 = 128、海がわは 25 m で 8 ずつ下がる
n = 512; s = 2 * 6400 / n; v = -6400 + (np.arange(n) + 0.5) * s; X, Z = np.meshgrid(v, v); shapely.prepare(LAND); ins = shapely.contains_xy(LAND, X, Z); ds = np.where(ins, nd.distance_transform_edt(ins) - 0.5, -(nd.distance_transform_edt(~ins) - 0.5)) * s; q = np.clip(np.round(128 + ds / 25 * 8), 0, 255).astype(np.uint8); SEC['shore'] = np.diff(q.astype(np.int16), axis=1, prepend=0).astype(np.uint8).tobytes(); META['shore'] = [6400, n]

# ---------- 書き出し ----------
off = 0; ix = {}; body = b''
for k, v in SEC.items(): ix[k] = [off, len(v)]; body += v; off += len(v)
META['ix'] = ix; hd = json.dumps(META, ensure_ascii=False, separators=(',', ':')).encode(); raw = len(hd).to_bytes(4, 'little') + hd + body; z = gzip.compress(raw, 9, mtime=0); b64 = base64.b64encode(z).decode()
for k in sorted(SEC, key=lambda k: -len(gzip.compress(SEC[k], 6)))[:14]: say('   %-8s %7d -> %7d' % (k, len(SEC[k]), len(gzip.compress(SEC[k], 9))))
open(OUT, 'w', encoding='utf8').write('// 鹿児島の街の地図（tools/make_sora_map.py が作る。手で直さない）\n//   もとの資料: © OpenStreetMap contributors / Overture Maps Foundation（一部の建物は Microsoft (Global ML Building Footprints, ODbL)、Qian Shi et al. (doi:10.5281/zenodo.8174931, CC BY 4.0)）、produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved\n//   地図をもとにした部分は、Open Database License (ODbL) 1.0 の決まりで使えます: https://opendatacommons.org/licenses/odbl/1-0/\n(function (G) { G.UP.CHIZU = "' + b64 + '"; })(typeof window !== \'undefined\' ? window : globalThis);\n'); say('raw %.2f MB, gzip %.2f MB, js %.2f MB' % (len(raw) / 1e6, len(z) / 1e6, len(b64) / 1e6))
