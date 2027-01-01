# 第6章 第2話「つながれた風」の、街のまわりの遠い世界（rebell_src/stages/sora/so_toku.js）を作る：桜島・郊外の家並み・まわりの山
#   使い方: python3 -I tools/make_sora_far.py 資料のフォルダー 出力先(so_toku.js) [たしかめの絵のフォルダー] [作る物 land,box,jima,yama]
#   資料は make_sora_map.py と同じ（Overture Maps と Copernicus DEM 30 m。名前の出し方も同じ）
#   出す物: ① 街の外（±7 km）を上から見た絵（道・屋根・その影まで焼きこむ） ② 郊外の建物（四角い箱） ③ 桜島の形と、日の光まで焼きこんだ山肌の絵（鹿児島市から見える側） ④ 7〜52 km の山なみの形（まわりを放射にとった網）
import sys, math, json, gzip, base64, io
import numpy as np, shapely, pyarrow.parquet as pq, tifffile
from shapely import STRtree
from shapely.geometry import box, Polygon
from scipy import ndimage as nd
from PIL import Image, ImageDraw
SRC = sys.argv[1].rstrip('/') + '/'; OUT = sys.argv[2]; SEE = sys.argv[3].rstrip('/') + '/' if len(sys.argv) > 3 and sys.argv[3] else None; DO = (sys.argv[4] if len(sys.argv) > 4 else 'land,box,jima,yama').split(',')
LA0, LO0 = 31.5935, 130.5525; KX = 111320 * math.cos(math.radians(LA0)); KY = 110870; OX, OZ = 50.7, 13.0; RB, RF = 2850, 7000
SUN = np.array([-0.198, 0.788, 0.583]); SUN /= np.linalg.norm(SUN); LIT, SHD, BNC = np.array([1.11, 1.06, 0.97]), np.array([0.51, 0.62, 0.865]), np.array([0.44, 0.45, 0.47])      # 日と影の色（so_sora.js の昼の空と同じ）
np.seterr(all='ignore')
def say(*a): print(*a, flush=True)
def XY(g): return shapely.transform(g, lambda a: np.c_[(a[:, 0] - LO0) * KX - OX, -(a[:, 1] - LA0) * KY - OZ])
def load(n): t = pq.read_table(SRC + 'w_%s.parquet' % n); return t, XY(shapely.from_wkb(np.array(t.column('geometry').to_pylist(), dtype=object)))
def col(t, n): return t.column(n).to_pylist()
def polys(g): return [k for k in (g.geoms if hasattr(g, 'geoms') else [g]) if k.geom_type == 'Polygon' and k.area > 0]
def rnd(i, k): v = (np.asarray(i, np.uint64) * np.uint64(2654435761) + np.uint64(k * 40503 + 12345)) & np.uint64(0xFFFFFFFF); v ^= v >> np.uint64(13); v = (v * np.uint64(1274126177)) & np.uint64(0xFFFFFFFF); return ((v ^ (v >> np.uint64(16))) & np.uint64(0xFFFF)).astype(float) / 65535.0
def webp(im, q): b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6); return b.getvalue()
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
DEM = tifffile.imread(SRC + 'n31e130.tif').astype(np.float32); DH, DW = DEM.shape
def dem(X, Z, order=3): lo = LO0 + (np.asarray(X) + OX) / KX; la = LA0 - (np.asarray(Z) + OZ) / KY; return nd.map_coordinates(DEM, [(32 - la) * DH, (lo - 130) * DW], order=order, mode='constant', cval=0)
IMG, SEC, META = {}, {}, {}
def put(n, a, t): a = np.asarray(a); b = a.astype(t); assert np.all(b == a), n; SEC[n] = b.tobytes()
def planes(n, a):      # 数を 0 以上にして、下 8 ビットと上 8 ビットの列に分ける（よくちぢむ）
    a = np.asarray(a).astype(np.int64).ravel(); u = np.where(a >= 0, a * 2, -a * 2 - 1); assert u.max(initial=0) < 65536, n; SEC[n] = np.concatenate([u & 255, u >> 8]).astype(np.uint8).tobytes()

# ---------- 海と陸 ----------
t, g = load('water'); sb, cl = col(t, 'subtype'), col(t, 'class'); BIG = box(-RF - 400, -RF - 400, RF + 400, RF + 400); JB = box(3500, -4300, 15900, 5600)
def clean(q): q = shapely.make_valid(q); return shapely.union_all(polys(q)) if polys(q) else Polygon()
OC = [shapely.make_valid(q) for q, b in zip(g, sb) if b == 'ocean' and polys(shapely.make_valid(q))]; SEA = clean(shapely.union_all([clean(q.intersection(BIG)) for q in OC])); LAND = clean(BIG.difference(SEA))
WAT = [k for q, b, c in zip(g, sb, cl) if b not in ('ocean', 'physical') and c != 'swimming_pool' for k in polys(shapely.make_valid(q)) if k.intersects(BIG)]; STREAM = [q for q, b in zip(g, sb) if b in ('stream', 'river', 'canal') and q.geom_type == 'LineString' and q.intersects(BIG)]
tl, gl = load('land'); ls, lc = col(tl, 'subtype'), col(tl, 'class')
JB = box(3500, -4300, 16200, 5600); q = clean(shapely.union_all([shapely.make_valid(k).intersection(JB) for k, b in zip(gl, ls) if b == 'land' and k.geom_type != 'Point'])); q = q.difference(Polygon([(13850, 6000), (13850, 4330), (14650, 3920), (17000, 3920), (17000, 6000)])); JIMA = max(polys(q), key=lambda k: k.area)      # 桜島：大隅半島とつながった せまい所（1914 年の溶岩）で切る
say('jima', [round(v) for v in JIMA.bounds], '%.1f km2' % (JIMA.area / 1e6)); shapely.prepare(JIMA)
bt, bg = load('building'); BC = shapely.centroid(bg); BXY = np.c_[shapely.get_x(BC), shapely.get_y(BC)]; BA = shapely.area(bg); BF = np.array([v or 0 for v in col(bt, 'num_floors')], float); BH0 = np.array([v or 0 for v in col(bt, 'height')], float); BK = np.array([v or '' for v in col(bt, 'class')]); ug = np.array([bool(v) for v in col(bt, 'is_underground')])
bn = np.arange(len(bg)); BH = np.where(BH0 > 2, BH0, np.where(BF > 0, BF * 3.2 + 0.8, np.where(BA < 30, 2.8, np.where(BA < 190, np.where(rnd(bn, 1) < 0.14, 3.8, 6.4), np.where(BA < 420, 7.5 + 3 * rnd(bn, 2), np.where(BA < 1300, 8 + 5 * rnd(bn, 2), 9.5))))))
ROOF = np.array([(98, 104, 116), (104, 108, 118), (88, 92, 102), (128, 104, 88), (142, 110, 88), (150, 92, 72), (186, 186, 182), (198, 195, 186), (168, 172, 176), (112, 134, 124), (206, 204, 198), (120, 124, 134)], float); WHITE = np.array([(196, 194, 188), (180, 182, 184), (206, 203, 194), (164, 170, 178), (150, 160, 152), (188, 178, 160)], float)
rc = np.where((BA > 260)[:, None], WHITE[(rnd(bn, 3) * 5.99).astype(int)], ROOF[(rnd(bn, 3) * 11.99).astype(int)]) * (0.92 + 0.14 * rnd(bn, 4))[:, None]
ts, gs = load('segment'); sst, scl = np.array([v or '' for v in col(ts, 'subtype')]), np.array([v or '' for v in col(ts, 'class')]); flg = col(ts, 'road_flags')
tun = np.array([any('is_tunnel' in (q.get('values') or []) for q in (v or [])) for v in flg]); RW = {'motorway': 20, 'trunk': 17, 'primary': 15, 'secondary': 12, 'tertiary': 9, 'unclassified': 5.5, 'residential': 5.0, 'service': 3.6, 'track': 3.0, 'pedestrian': 5}
tu, gu = load('land_use'); us, uc = col(tu, 'subtype'), col(tu, 'class'); tc, gc = load('land_cover'); cs = col(tc, 'subtype'); ti, gi = load('infrastructure'); icl = col(ti, 'class')
FOREST = [p for q, b in zip(gl, ls) if b in ('forest', 'shrub') for p in polys(shapely.make_valid(q))]; COVER = [(b, p) for q, b in zip(gc, cs) for p in polys(shapely.make_valid(q)) if p.intersects(box(-9000, -9000, 16000, 9000))]

class Pic:      # 地図の絵：x0..x1, z0..z1（m）を、W×H の絵に写す
    def __init__(s, x0, z0, x1, z1, W, H, bg): s.o = (x0, z0); s.k = (W / (x1 - x0), H / (z1 - z0)); s.im = Image.new('RGB', (W, H), bg); s.d = ImageDraw.Draw(s.im); s.B = box(x0, z0, x1, z1)
    def pt(s, a): a = np.asarray(a); return [((x - s.o[0]) * s.k[0], (z - s.o[1]) * s.k[1]) for x, z in a[:, :2]]
    def poly(s, p, c, hole=None):
        if not p.intersects(s.B): return
        s.d.polygon(s.pt(p.exterior.coords), fill=c)
        for h in p.interiors:
            if hole is not None: s.d.polygon(s.pt(h.coords), fill=hole)
    def line(s, q, c, w):
        if q.geom_type == 'LineString' and q.intersects(s.B): s.d.line(s.pt(q.coords), fill=c, width=max(1, int(round(w * s.k[0]))), joint='curve')
def c3(v, k=1): return tuple(int(np.clip(round(a * k), 0, 255)) for a in v)
GC = {'base': (178, 176, 168), 'home': (172, 171, 154), 'wood': (84, 130, 62), 'crop': (150, 160, 96), 'park': (150, 184, 104), 'grass': (137, 184, 88), 'school': (212, 194, 156), 'cem': (184, 186, 174), 'lot': (158, 162, 168), 'road': (139, 145, 156), 'lane': (152, 155, 160), 'green': (196, 204, 206), 'water': (104, 132, 128)}
FARM = [(150, 160, 96), (168, 166, 108), (134, 152, 82), (172, 154, 118), (158, 172, 104), (186, 176, 130)]
def paint(P, k=1.0, wood=GC['wood']):      # 地面のぬり分け（光なし）
    for b, p in COVER:
        if b in ('forest', 'shrub'): P.poly(p, wood, GC['base'])
    for b, p in COVER:
        if b == 'crop': P.poly(p, GC['crop'])
        if b == 'urban': P.poly(p, GC['home'], None)
    for p in FOREST: P.poly(p, wood, GC['home'])
    for i, (q, b, c) in enumerate(zip(gu, us, uc)):
        k_ = 'park' if b == 'park' else 'school' if b == 'education' else 'cem' if b == 'cemetery' else 'grass' if c in ('grass', 'golf_course') else 'green' if c == 'greenhouse_horticulture' else None
        for p in polys(shapely.make_valid(q)) if b != 'protected' and polys(shapely.make_valid(q)) else []:
            if c in ('farmland', 'orchard'): P.poly(p, FARM[i % 6])
            elif c == 'pitch': P.poly(p, (206, 186, 142) if i % 3 else (140, 176, 96))
            elif k_: P.poly(p, GC[k_])
    for q, c in zip(gi, icl):
        if c == 'parking': [P.poly(p, GC['lot']) for p in polys(shapely.make_valid(q))]
    for q in STREAM: P.line(q, GC['water'], 5)
    for p in WAT: P.poly(p, GC['water'])
    for cls in ('track', 'service', 'pedestrian', 'residential', 'unclassified', 'tertiary', 'secondary', 'primary', 'trunk', 'motorway'):
        for i in np.where((scl == cls) & (sst == 'road') & ~tun)[0]: P.line(gs[i], GC['road'] if RW[cls] > 8 else GC['lane'], RW[cls] * k)
    for i in np.where(sst == 'rail')[0]: P.line(gs[i], (160, 150, 138) if scl[i] != 'tram' else (116, 170, 74), 6)
def roofs(P, sel):      # 屋根と、その影（影は日の反対、北へのびる）
    sh = Image.new('L', P.im.size, 255); d = ImageDraw.Draw(sh); vx, vz = -SUN[0] / SUN[1], -SUN[2] / SUN[1]
    for i in sel:
        for p in polys(bg[i]):
            a = np.array(p.exterior.coords)
            for f in (0.35, 0.7, 1.0): d.polygon(P.pt(a + [vx * BH[i] * f, vz * BH[i] * f]), fill=120)
    P.im = Image.merge('RGB', [Image.composite(c, c.point(lambda v, m=m: int(v * m)), sh.point(lambda v: 255 if v > 200 else 0)) for c, m in zip(P.im.split(), (0.52, 0.60, 0.80))]); P.d = ImageDraw.Draw(P.im)
    for i in sel:
        for p in polys(bg[i]): P.d.polygon(P.pt(p.exterior.coords), fill=c3(rc[i]))
def grain(a, seed, amt, wood):      # 林は木の頭のつぶつぶ、町は小さなむら
    r = np.random.default_rng(seed); H, W = a.shape[:2]; n = nd.gaussian_filter(r.standard_normal((H, W)).astype(np.float32), 0.8); n /= n.std(); m = nd.gaussian_filter(r.standard_normal((H // 8 + 1, W // 8 + 1)).astype(np.float32), 1.2); m = nd.zoom(m / m.std(), 8, order=1)[:H, :W]; return a * (1 + n[..., None] * (0.02 + 0.13 * wood[..., None]) * amt + m[..., None] * (0.015 + 0.07 * wood[..., None]) * amt)

if 'land' in DO:      # ① 街の外を上から見た絵
    N = 4096; P = Pic(-RF, -RF, RF, RF, N, N, GC['base']); paint(P, 1.1); far = np.maximum(np.abs(BXY[:, 0]), np.abs(BXY[:, 1])); sel = np.where((far > 2700) & (far < RF + 30) & ~ug & (BA > 14))[0]; roofs(P, sel); [P.poly(p, GC['base']) for p in polys(SEA)]; a = np.asarray(P.im.resize((N // 2, N // 2), Image.BOX), np.float32); wood = nd.gaussian_filter(((a[..., 1] - np.maximum(a[..., 0], a[..., 2])) > 26).astype(np.float32), 0.7); a = grain(a, 5, 1.0, wood)
    n = N // 2; v = (np.arange(n) + 0.5) / n * 2 * RF - RF; m = np.maximum(np.abs(v)[:, None], np.abs(v)[None]); a[m < 2700] = GC['base']; LANDPIC = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); IMG['land'] = webp(LANDPIC, 72); META['land'] = [RF, n]; say('land picture', n, '%.0f KB' % (len(IMG['land']) / 1024))
    if SEE: LANDPIC.save(SEE + 'land.jpg', quality=88)

if 'box' in DO:      # ② 郊外の建物：四角い箱 [x, z, はば, おくゆき, 向き, 高さ]
    far = np.maximum(np.abs(BXY[:, 0]), np.abs(BXY[:, 1])); sel = np.where((far >= RB) & (far < RF - 40) & ~ug & (BA > np.where(far < 4300, 44, 78)))[0]; r = shapely.minimum_rotated_rectangle(bg[sel]); q = shapely.get_coordinates(r); n = shapely.get_num_coordinates(r); ok = n == 5; sel, r = sel[ok], r[ok]; q = shapely.get_coordinates(r).reshape(-1, 5, 2); a, b = q[:, 1] - q[:, 0], q[:, 2] - q[:, 1]
    w, d = np.hypot(*a.T), np.hypot(*b.T); f = np.sqrt(np.clip(BA[sel] / np.maximum(w * d, 1), 0.2, 1)); an = np.arctan2(a[:, 1], a[:, 0]) % math.pi; x, z = BXY[sel].T; h = BH[sel]; TL = 1000; tx, tz = np.floor(x / TL).astype(int), np.floor(z / TL).astype(int); o = np.lexsort((x, np.floor(z / 50), tx, tz)); tx, tz = tx[o], tz[o]; X, Z = np.round(x[o] - tx * TL).astype(int), np.round(z[o] - tz * TL).astype(int); T = []
    for i, k in enumerate(zip(tx.tolist(), tz.tolist())):
        if T and T[-1][0] == k[0] and T[-1][1] == k[1]: T[-1][2] += 1
        else: T.append([k[0], k[1], 1])
    planes('bx.x', np.diff(X, prepend=0)); planes('bx.z', np.diff(Z, prepend=0)); put('bx.w', np.clip(np.round((w * f)[o]), 3, 255), np.uint8); put('bx.d', np.clip(np.round((d * f)[o]), 3, 255), np.uint8); put('bx.a', np.round(an[o] / math.pi * 64) % 64, np.uint8); put('bx.h', np.clip(np.round(h[o] * 2), 2, 255), np.uint8); META['bx'] = [len(o), TL, T]; say('far boxes', len(o), 'tiles', len(T), 'tall', int((h > 15).sum()))

def noise(shape, sig, seed, wrap=False):      # なめらかな でたらめの絵（平均 0・ちらばり 1）。大きなむらは、小さな絵で作ってのばす
    r = np.random.default_rng(seed); k = max(1, int(sig // 3)); a = nd.gaussian_filter(r.standard_normal((shape[0] // k + 3, shape[1] // k + 3)).astype(np.float32), sig / k, mode='wrap'); a /= a.std()
    return a[:shape[0], :shape[1]] if k == 1 else nd.map_coordinates(a, np.meshgrid(np.arange(shape[0]) / k + 1, np.arange(shape[1]) / k + 1, indexing='ij'), order=1).astype(np.float32)
def streak(H, dx, dz, sig, seed, reach, n, smooth):      # 山の下る向きに、すじを引く（谷の もよう）
    h = nd.gaussian_filter(H, (smooth / dz, smooth / dx)); gz, gx = np.gradient(h, dz, dx); L = np.hypot(gx, gz) + 1e-4; ux, uz = -gx / L / dx, -gz / L / dz; b = noise(H.shape, sig / dx, seed); J, I = np.meshgrid(np.arange(H.shape[0], dtype=np.float32), np.arange(H.shape[1], dtype=np.float32), indexing='ij'); s = b.copy(); st = reach / n
    for sg in (1, -1):
        j, i = J.copy(), I.copy()
        for k in range(n): u = nd.map_coordinates(ux, [j, i], order=1, mode='nearest'); v = nd.map_coordinates(uz, [j, i], order=1, mode='nearest'); i += sg * st * u; j += sg * st * v; s += nd.map_coordinates(b, [j, i], order=1, mode='nearest') * (1 - k / n)
    return s / s.std()
def sunlit(H, dx, dz, n=70, st=11.0):      # 山の影（日の方へ たどって、高い所があれば影）
    ux, uz = SUN[0] / math.hypot(SUN[0], SUN[2]), SUN[2] / math.hypot(SUN[0], SUN[2]); tn = SUN[1] / math.hypot(SUN[0], SUN[2]); m = np.full(H.shape, -99.0, np.float32)
    for k in range(1, n):
        d = st * k * (1 + k / 40); a, b = int(round(uz * d / dz)), int(round(ux * d / dx)); q = np.full_like(H, -99); y0, y1 = max(0, -a), min(H.shape[0], H.shape[0] - a); x0, x1 = max(0, -b), min(H.shape[1], H.shape[1] - b); q[y0:y1, x0:x1] = H[y0 + a:y1 + a, x0 + b:x1 + b]; np.maximum(m, q - H - tn * d, out=m)
    return 1 - ss(-3.0, 4.0, m)
def light(N3, sh, ao):      # 街と同じ光（so_city.js の lit）。山は、向きのちがいが もう少し出るようにする
    nl = N3 @ SUN; li = (0.30 * ss(-0.04, 0.36, nl) + 0.70 * np.clip((nl - 0.02) / 0.86, 0, 1.08)) * sh; am = BNC * 0.96 + (SHD - BNC * 0.96) * (N3[..., 1] * 0.5 + 0.5)[..., None]; return (am * ao[..., None]) * (1 - li[..., None]) + LIT * li[..., None]

if 'jima' in DO:      # ③ 桜島：形と、山肌の絵
    X0, Z0, X1, Z1 = 3560, -4120, 12600, 5480; W = 2048; dx, dz = (X1 - X0) / W, (Z1 - Z0) / W; xs, zs = X0 + (np.arange(W) + 0.5) * dx, Z0 + (np.arange(W) + 0.5) * dz; X, Z = np.meshgrid(xs, zs); H = dem(X, Z).astype(np.float32); H = nd.gaussian_filter(H, 2.0)
    P = Pic(X0, Z0, X1, Z1, W * 2, W * 2, (0, 0, 0)); P.poly(JIMA, (255, 255, 255)); land = np.asarray(P.im.resize((W, W), Image.BOX), np.float32)[..., 0] / 255
    sg = np.hypot(*np.gradient(nd.gaussian_filter(H, 60 / dx), dz, dx)); half = lambda a: nd.zoom(a, 0.5, order=1); up = lambda a: nd.zoom(a, 2, order=1)
    h2 = half(H); a1 = up(streak(h2, dx * 2, dz * 2, 70, 31, 620, 22, 80)); a2 = up(streak(h2, dx * 2, dz * 2, 26, 32, 330, 20, 40)); a3 = streak(H, dx, dz, 9, 33, 110, 12, 24); steep = ss(0.06, 0.42, sg) * ss(30, 210, H)
    g1, g2, g3 = np.exp(-(a1 / 0.42) ** 2), np.exp(-(a2 / 0.45) ** 2), np.exp(-(a3 / 0.6) ** 2); D = H - steep * (30 * g1 + 13 * g2 + 3.4 * g3); rough = noise(H.shape, 2.2, 41); wood0 = 1 - ss(330, 760, H)
    lava = ss(0.0, 0.5, noise(H.shape, 24, 42) * 0.5 + 1.0 - 2.2 * np.hypot((X - 5000) / 1500, (Z - 1350) / 1250)) * ss(2, 9, H); D = D + rough * (1.5 * wood0 + 2.6 * lava) * ss(1, 8, H); gz, gx = np.gradient(D, dz, dx); N3 = np.stack([-gx, np.ones_like(gx), -gz], -1); N3 /= np.linalg.norm(N3, axis=-1, keepdims=True)
    ao = np.clip(1 - np.clip((nd.gaussian_filter(D, 26 / dx) - D) / 26, -0.2, 1) * 0.9 - np.clip((nd.gaussian_filter(D, 110 / dx) - D) / 110, -0.1, 1) * 1.2, 0.35, 1.08); sh = nd.gaussian_filter(sunlit(D, dx, dz), 0.7)
    nA, nB, nC = noise(H.shape, 34, 51), noise(H.shape, 7, 52), noise(H.shape, 1.1, 53); thr = 660 - 250 * ss(200, 1700, Z) - 60 * ss(8200, 9400, X); bar = ss(-95, 120, H - thr + 70 * nA + 26 * nB + 150 * (g1 - 0.45) + 60 * (g2 - 0.45) + 130 * (sg - 0.45)); mid = ss(-330, -60, H - thr + 90 * nA + 40 * nB) * (1 - bar); mx = lambda a, b, t: a + (b - a) * np.clip(t, 0, 1)[..., None]; C = lambda *v: np.array(v, np.float32)
    rock = mx(mx(C(156, 138, 120), C(122, 108, 98), 0.5 + 0.4 * nB), C(112, 104, 100), 0.75 * g1 * steep + 0.35 * g2 * steep); rock = mx(rock, C(178, 168, 156), ss(0.42, 0.16, sg) * 0.8 * ss(500, 900, H)); rock = mx(rock, C(146, 110, 92), 0.45 * ss(0.5, 1.6, nA) * ss(700, 960, H))
    tree = mx(C(66, 104, 50), C(94, 134, 64), 0.42 + 0.30 * nA + 0.20 * nC); tree = mx(tree, C(118, 132, 78), mid * (0.45 + 0.3 * nB)); alb = mx(tree, rock, bar); alb = mx(alb, mx(C(92, 92, 90), C(68, 96, 54), 0.5 + 0.8 * nB + 0.3 * nC), lava * 0.80)
    P = Pic(X0, Z0, X1, Z1, W * 2, W * 2, (255, 0, 255)); paint(P, 1.0, (255, 0, 255)); roofs(P, np.where((BXY[:, 0] > X0) & ~ug & (BA > 14))[0]); q = np.asarray(P.im, np.float32); m = ((np.abs(q - (255, 0, 255)).max(-1) > 90) & ~((q[..., 1] < 26) & (q[..., 2] > 110))).astype(np.float32); q4 = lambda a: a.reshape(W, 2, W, 2, -1).mean((1, 3)); mm = q4(m[..., None])[..., 0]; over = q4(q * m[..., None]) / np.maximum(mm, 1e-3)[..., None]; bz = X > 7440; mm = np.where(bz, mm * 0.0, mm) * ss(260, 160, H); alb = mx(alb, over, mm)
    alb = mx(alb, C(118, 116, 110), ss(0.35, 0.95, 1 - np.abs(land * 2 - 1)) * 0.8 * (1 - mm)); wd = (1 - bar) * (1 - mm); alb = alb * (1 + nC * 0.10 * wd + 0.035 * nC)[..., None]
    L3 = light(N3, sh, ao); flat = mm[..., None]; lf = light(np.broadcast_to(np.array([0, 1.0, 0], np.float32), N3.shape), np.ones_like(sh), np.ones_like(ao)); pic = alb * (L3 * (1 - flat) + lf * flat); sea = nd.gaussian_filter(land, 1.0) < 0.02; bg_ = np.array([120, 122, 116], np.float32); pic[sea] = bg_
    im = Image.fromarray(np.clip(pic, 0, 255).astype(np.uint8)); IMG['jima'] = webp(im, 80); say('jima picture', '%.0f KB' % (len(IMG['jima']) / 1024))
    if SEE: im.save(SEE + 'jima.jpg', quality=90)
    # 形：50 m おき。鹿児島の街の上（高さ 20〜340 m）の どこからも見えない所は、はぶく
    s = 50; nx, nz = int((X1 - X0) // s) + 1, int((Z1 - Z0) // s) + 1; gx, gz = np.meshgrid(X0 + np.arange(nx) * s, Z0 + np.arange(nz) * s); h = nd.map_coordinates(D * 0.6 + H * 0.4, [(gz - Z0) / dz - 0.5, (gx - X0) / dx - 0.5], order=1, mode='nearest'); inn = shapely.contains_xy(JIMA, gx, gz); h = np.where(inn, np.maximum(h, 0.8), -9.0); vis = np.zeros(h.shape, bool)
    for ex, ez, ey in ((0, 0, 340), (-900, 300, 340), (900, -900, 340), (900, 900, 340), (300, 0, 40)):
        az = np.arctan2(gz - ez, gx - ex); r = np.hypot(gx - ex, gz - ez); el = (h - ey) / r; A = np.round((az - az.min()) / (0.8 * s / 12000)).astype(int); R = np.floor(r / (s * 0.7)).astype(int); T = np.full((A.max() + 1, R.max() + 2), -9.0); np.maximum.at(T, (A.ravel(), R.ravel()), el.ravel()); T = np.maximum.accumulate(nd.maximum_filter1d(T, 3, axis=0), axis=1); vis |= el >= T[A, np.maximum(R - 2, 0)] - 0.0045
    cell = (vis[:-1, :-1] | vis[1:, :-1] | vis[:-1, 1:] | vis[1:, 1:]) & (inn[:-1, :-1] | inn[1:, :-1] | inn[:-1, 1:] | inn[1:, 1:]); q = np.round(np.where(nd.binary_dilation(np.pad(cell, ((0, 1), (0, 1)))) | np.pad(cell, ((1, 0), (1, 0))), h, 0) * 2).astype(int); d = np.diff(q, axis=1, prepend=0); d[1:, 0] = np.diff(q[:, 0]); planes('jm.h', d); SEC['jm.c'] = np.packbits(cell).tobytes(); META['jima'] = [X0, Z0, X1, Z1, s, nx, nz]; say('jima mesh', nx, nz, 'cells', int(cell.sum()), 'of', cell.size, 'top', float(h.max()))

if 'yama' in DO:      # ④ 7〜52 km の山なみ：向き A 本 × 輪 B 本。輪と輪の間では、街から見ていちばん高く見える所（尾根）を選ぶ
    A, B, K, RM = 1536, 34, 10, 54000; th = np.arange(A) / A * 2 * np.pi; cx, cz = np.cos(th), np.sin(th); r0 = 6880 / np.maximum(np.abs(cx), np.abs(cz)); f = np.linspace(0, 1, B * K + 1); r = r0[:, None] * (RM / r0[:, None]) ** f[None]; X, Z = cx[:, None] * r, cz[:, None] * r; hh = dem(X, Z, 1)
    big = nd.zoom(DEM, 0.5, order=1); by, bx = np.gradient(nd.gaussian_filter(big, 1.2), 61.6, 52.7); lo = LO0 + (X + OX) / KX; la = LA0 - (Z + OZ) / KY; at = [(32 - la) * DH / 2, (lo - 130) * DW / 2]; gx, gz = nd.map_coordinates(bx, at, order=1), nd.map_coordinates(by, at, order=1); cv = nd.gaussian_filter(big, 7) - big; av = nd.map_coordinates(cv, at, order=1); inn = (la < 31.999) & (la > 31.001) & (lo > 130.001) & (lo < 130.999)
    isl = shapely.contains_xy(JIMA.buffer(250), X, Z); hh = np.where((hh < 0.6) | ~inn | isl, -30.0, hh); drop = r * r * 0.87 / (2 * 6371000); el = (hh - drop - 150) / r; ix = np.zeros((A, B + 1), int); ix[:, 0] = 0
    for b in range(B): j = b * K + 1; ix[:, b + 1] = j + np.argmax(el[:, j:j + K], axis=1)
    a = np.arange(A)[:, None]; h = hh[a, ix] - drop[a, ix]; h[:, 0] -= 4; N3 = np.stack([-gx[a, ix], np.ones_like(h), -gz[a, ix]], -1); N3 /= np.linalg.norm(N3, axis=-1, keepdims=True); nl = np.clip(N3 @ SUN, 0, 1); ao = np.clip(1 - av[a, ix] / 260, 0.55, 1.1); tone = np.clip((0.22 + 0.78 * nl) * ao, 0, 1); sl = np.hypot(gx[a, ix], gz[a, ix]); town = ss(0.10, 0.03, sl) * ss(260, 60, hh[a, ix])
    q = np.round(np.maximum(h, -200)).astype(int); planes('ym.h', np.diff(q, axis=0, prepend=0)); put('ym.r', (ix - np.r_[0, np.arange(B) * K + 1][None]).T, np.uint8); put('ym.t', np.round(tone * 60).astype(int).T, np.uint8); put('ym.g', np.round(town * 15).astype(int).T, np.uint8); META['yama'] = [A, B, K, 6880, RM]; say('yama', A, B + 1, 'highest', int(q.max()), 'land', float((hh[a, ix] > 0).mean()))
    if SEE:      # 街の上（高さ 200 m）から見た、まわりの山なみの形
        im = Image.new('RGB', (A * 2, 260), (190, 214, 236)); d = ImageDraw.Draw(im)
        for b in range(B, 0, -1):
            rr = r[np.arange(A), ix[:, b]]; e = (h[:, b] - 200) / rr; y = 200 - e * A * 2 / (2 * np.pi) * 3; k = 1 - np.exp(-(rr / 12000) ** 0.8)
            for i in range(A):
                if hh[i, ix[i, b]] > 0: c = tone[i, b] * np.array([96, 130, 84]) * (1 - k[i]) + np.array([179, 219, 250]) * k[i] * 0.9; d.line([(i * 2, y[i]), (i * 2, 240)], fill=tuple(int(v) for v in c), width=2)
        im.save(SEE + 'yama.jpg', quality=88)

# ---------- 書き出し ----------
off = 0; ix = {}; body = b''
for k, v in SEC.items(): ix[k] = [off, len(v)]; body += v; off += len(v)
META['ix'] = ix; hd = json.dumps(META, separators=(',', ':')).encode(); z = gzip.compress(len(hd).to_bytes(4, 'little') + hd + body, 9, mtime=0); b = lambda v: base64.b64encode(v).decode()
for k in SEC: say('   %-6s %7d -> %7d' % (k, len(SEC[k]), len(gzip.compress(SEC[k], 9))))
js = '// 街のまわりの遠い世界：桜島・郊外・山なみ（tools/make_sora_far.py が作る。手で直さない）\n//   もとの資料: © OpenStreetMap contributors / Overture Maps Foundation（一部の建物は Microsoft (Global ML Building Footprints, ODbL)、Qian Shi et al. (doi:10.5281/zenodo.8174931, CC BY 4.0)。郊外の森と畑は © ESA WorldCover project 2020 / Contains modified Copernicus Sentinel data (2020) processed by ESA WorldCover consortium, CC BY 4.0）、produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved\n//   地図をもとにした部分は、Open Database License (ODbL) 1.0 の決まりで使えます: https://opendatacommons.org/licenses/odbl/1-0/\n(function (G) { G.UP.TOKU = { bin: "' + b(z) + '"' + ''.join(', %s: "%s"' % (k, b(v)) for k, v in IMG.items()) + ' }; })(typeof window !== \'undefined\' ? window : globalThis);\n'
if set(DO) >= {'land', 'box', 'jima', 'yama'}: open(OUT, 'w', encoding='utf8').write(js)
say('gzip %.2f MB, js %.2f MB' % (len(z) / 1e6, len(js) / 1e6))
