# -*- coding: utf-8 -*-
"""第7章のマップの下絵（make_world_map7.py）のための、土地の資料を 1 つの小さなファイル（make_world_map7.npz）にまとめる。
使い方:  python3 -I make_world_map7_chiri.py 標高タイルのnpz Overtureのフォルダー 出力.npz
ふだんは動かさなくてよい（まとめた npz がリポジトリに入っている。写す範囲を変えるときだけ）。要る物: numpy・Pillow・pyarrow・shapely
  標高 = 国土地理院 地理院タイル（標高タイル DEM10B、z13）。海は「値なし」。加工して使う。
  道・線路・川・建物の数・風車 = Overture Maps Foundation（© OpenStreetMap contributors ほか。ODbL）、2026-12-16 の版。
標高タイルの npz は、z13 のタイルをつないだ画像 M（RGB）と、左上のタイルの番号 x0・y0。
"""
import math, sys, collections
import numpy as np
import pyarrow.parquet as pq, pyarrow.compute as pc
import shapely

W, H = 960, 540
LON0, LAT0, KX, KY = 130.030, 31.815, 2153.0, 1929.0      # make_world_map7.py と同じ


def main(dem, ov, out):
    q = np.load(dem); M = q['M'].astype(np.int64); n = 2 ** 13 * 256
    v = M[..., 0] * 65536 + M[..., 1] * 256 + M[..., 2]
    el = np.where(v == 2 ** 23, -1.0, np.where(v < 2 ** 23, v * 0.01, (v - 2 ** 24) * 0.01))
    wet = v == 2 ** 23
    # 1 ドットを 4x4 に割って、標高の平均と、陸の割合を取る
    S = 4; xs = (np.arange(W * S) + .5) / S; ys = (np.arange(H * S) + .5) / S
    lon = LON0 + xs / KX; lat = np.radians(LAT0 - ys / KY)
    px = ((lon + 180) / 360 * n).astype(int) - int(q['x0']) * 256
    py = ((1 - np.arcsinh(np.tan(lat)) / math.pi) / 2 * n).astype(int) - int(q['y0']) * 256
    e = np.where(wet, 0, el)[np.ix_(py, px)]; w = wet[np.ix_(py, px)]
    f = lambda a: a.reshape(H, S, W, S).mean(axis=(1, 3))
    hgt = np.round(f(np.maximum(e, 0))).astype(np.uint16); landf = np.round((1 - f(w.astype(float))) * 255).astype(np.uint8)

    def P(a):
        return np.stack([(a[:, 0] - LON0) * KX, (LAT0 - a[:, 1]) * KY], 1)

    def lines(geoms, tol=0.5):
        L = []
        g = shapely.line_merge(shapely.union_all(list(geoms))) if len(geoms) else None
        for s in (getattr(g, 'geoms', [g]) if g is not None else []):
            if s.geom_type != 'LineString':
                continue
            a = P(np.asarray(s.coords)[:, :2])
            if a[:, 0].max() < -4 or a[:, 0].min() > W + 4 or a[:, 1].max() < -4 or a[:, 1].min() > H + 4:
                continue
            b = np.asarray(shapely.LineString(a).simplify(tol).coords)
            if shapely.LineString(b).length > 3:
                L.append(np.round(b * 8).astype(np.int16))      # 1/8 ドット
        return L
    D = {'hgt': hgt, 'land': landf}

    def put(name, L):
        D[name] = np.concatenate(L) if L else np.zeros((0, 2), np.int16); D[name + '_n'] = np.array([len(a) for a in L], np.int32); print(name, len(L), len(D[name]))
    t = pq.read_table(ov + '/w_segment.parquet', columns=['geometry', 'class', 'subtype', 'names']).to_pylist()
    R = collections.defaultdict(list)
    for r in t:
        c = r['class']; nm = (r['names'] or {}).get('primary') or ''
        g = shapely.from_wkb(r['geometry'])
        if r['subtype'] == 'rail':
            R['shin' if '新幹線' in nm else 'rail'].append(g) if c == 'standard_gauge' or c == 'narrow_gauge' else None
        elif c in ('motorway', 'trunk'):
            R['motor' if c == 'motorway' or '南九州' in nm else 'trunk'].append(g)
        elif c in ('primary', 'secondary', 'tertiary'):
            R[c].append(g)
    for k in ('motor', 'trunk', 'primary', 'secondary', 'tertiary', 'rail', 'shin'):
        put(k, lines(R[k]))
    t = pq.read_table(ov + '/w_water.parquet', columns=['geometry', 'class', 'names']).to_pylist()
    put('river', lines([shapely.from_wkb(r['geometry']) for r in t if r['class'] == 'river' and (r['names'] or {}).get('primary')], .6))
    b = pq.read_table(ov + '/w_building.parquet', columns=['bbox']).column('bbox').combine_chunks()
    bx = ((pc.struct_field(b, 'xmin').to_numpy() + pc.struct_field(b, 'xmax').to_numpy()) / 2 - LON0) * KX; by = (LAT0 - (pc.struct_field(b, 'ymin').to_numpy() + pc.struct_field(b, 'ymax').to_numpy()) / 2) * KY
    c = np.histogram2d(by, bx, bins=(H, W), range=((0, H), (0, W)))[0]; D['bld'] = np.minimum(c, 255).astype(np.uint8)
    t = pq.read_table(ov + '/w_infrastructure.parquet', columns=['geometry', 'class', 'source_tags']).to_pylist()
    wt = [shapely.from_wkb(r['geometry']).centroid for r in t if 'wind' in str(r['source_tags']).lower() and r['class'] in ('generator', 'power_generator', 'wind_turbine')]
    print('風車', len(wt), collections.Counter(r['class'] for r in t if 'wind' in str(r['source_tags']).lower()))
    D['wind'] = P(np.array([[p.x, p.y] for p in wt])).astype(np.float32) if wt else np.zeros((0, 2), np.float32)
    # 岸の線（北の端 → 南の端の、ひとつながり）: いちばん大きな陸の、外がわの線。画面の端を除く（62_map7.js の、青い線が一本 引かれる所）
    m = landf > 127
    boxes = [shapely.box(x0, y, x1, y + 1) for y in range(H) for x0, x1 in zip(np.flatnonzero(np.diff(np.r_[0, m[y], 0]) == 1), np.flatnonzero(np.diff(np.r_[0, m[y], 0]) == -1))]
    u = shapely.union_all(boxes); u = max(getattr(u, 'geoms', [u]), key=lambda g: g.area)
    a = np.asarray(u.exterior.coords)[:-1]; keep = (a[:, 0] > 0) & (a[:, 0] < W) & (a[:, 1] > 0) & (a[:, 1] < H)
    k = int(np.argmax(~keep)); a = np.roll(a, -k, axis=0); keep = np.roll(keep, -k); runs, cur = [], []
    for p, ok in zip(a, keep):
        if ok: cur.append(p)
        elif cur: runs.append(cur); cur = []
    runs.append(cur); c = np.array(max(runs, key=len)); c = c if c[0][1] < c[-1][1] else c[::-1]
    put('coast', [np.round(np.asarray(shapely.LineString(c).simplify(.9).coords) * 8).astype(np.int16)])
    np.savez_compressed(out, **D)


main(*sys.argv[1:4])
