# 第6章 第2話「つながれた風」の街を作るための、地図の資料を取り出す（make_sora_map.py と make_sora_far.py が読む）
#   使い方: python3 -I tools/make_sora_map_get.py 資料のフォルダー [取り出す物をコンマでつなぐ: building,segment,…,dem]
#   出す物: w_building.parquet ほか 8 つ（Overture Maps）と、n31e130.tif（Copernicus DEM 30 m）。合わせて約 75 MB
#   どちらも、だれでも使える公開の資料。鍵も申しこみも要らない。使うときに出す名前は、ゲームのメニューの「街の地図と、土地の高さの資料」にまとめてある
#   資料は月ごとに新しくなる。REL を変えると街の形も少し変わるので、変えたら飛ぶ道すじ（so_base.js の S.RIDE・S.DIVE）と建物のすきまを見なおす
#   要る物: pyarrow
import sys, os, io, re, struct, time, urllib.request, urllib.parse, concurrent.futures as cf
import pyarrow as pa, pyarrow.compute as pc, pyarrow.parquet as pq

OVER, REL = 'https://overturemaps-us-west-2.s3.amazonaws.com', 'release/2026-12-16.0/'
DEM = 'https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N31_00_E130_00_DEM/Copernicus_DSM_COG_10_N31_00_E130_00_DEM.tif'
BOX = (130.474, 31.526, 130.632, 31.660)      # 西・南・東・北（街のまん中から、四角の半分が約 7 km）
KIND = {'building': 'buildings', 'segment': 'transportation', 'infrastructure': 'base', 'land': 'base', 'land_cover': 'base', 'land_use': 'base', 'water': 'base', 'place': 'places'}


def get(url, a=None, b=None, tries=5):
    for i in range(tries):
        try:
            r = urllib.request.Request(url, headers={} if a is None else {'Range': 'bytes=%d-%d' % (a, b)})
            with urllib.request.urlopen(r, timeout=60) as f:
                return f.read()
        except OSError:
            if i == tries - 1:
                raise
            time.sleep(1.5 * (i + 1))


class Far(io.RawIOBase):
    """遠くにある大きなファイルを、要る所だけ読む"""
    def __init__(self, url, size):
        self.url, self.n, self.p = url, size, 0
        k = 65536
        self.tail = get(url, max(0, size - k), size - 1)
        need = struct.unpack('<I', self.tail[-8:-4])[0] + 8      # 目次（ファイルのおしりにある）の長さ
        if need > len(self.tail):
            self.tail = get(url, size - need, size - 1)

    def readable(self): return True
    def seekable(self): return True
    def tell(self): return self.p

    def seek(self, o, w=0):
        self.p = o if w == 0 else self.p + o if w == 1 else self.n + o
        return self.p

    def read(self, k=-1):
        a, b = self.p, self.n if k < 0 else min(self.n, self.p + k)
        self.p = b
        t = self.n - len(self.tail)
        return b'' if b <= a else self.tail[a - t:b - t] if a >= t else get(self.url, a, b - 1)


def files(kind):
    out, tok = [], ''
    while True:
        x = get('%s/?list-type=2&prefix=%stheme=%s/type=%s/%s' % (OVER, REL, KIND[kind], kind, tok)).decode()
        out += [(k, int(n)) for k, n in re.findall(r'<Key>([^<]*)</Key>.*?<Size>(\d+)</Size>', x)]
        m = re.search(r'<NextContinuationToken>([^<]*)<', x)
        if not m:
            return out
        tok = '&continuation-token=' + urllib.parse.quote(m.group(1), safe='')


def rows(f):
    """1 つのファイルから、BOX にかかる行だけを取り出す（目次を見て、関係のないかたまりは読まない）"""
    p, out = pq.ParquetFile(pa.PythonFile(Far(OVER + '/' + f[0], f[1]), mode='r')), []
    m, (x0, y0, x1, y1) = p.metadata, BOX
    at = {m.schema.column(i).path: i for i in range(m.num_columns)}
    for i in range(m.num_row_groups):
        s = {k: m.row_group(i).column(at['bbox.' + k]).statistics for k in ('xmin', 'xmax', 'ymin', 'ymax')}
        if all(s.values()) and (s['xmin'].min > x1 or s['xmax'].max < x0 or s['ymin'].min > y1 or s['ymax'].max < y0):
            continue
        t = p.read_row_group(i)
        b = t.column('bbox').combine_chunks()
        v = lambda n: pc.struct_field(b, n)
        t = t.filter(pc.and_(pc.and_(pc.less_equal(v('xmin'), x1), pc.greater_equal(v('xmax'), x0)), pc.and_(pc.less_equal(v('ymin'), y1), pc.greater_equal(v('ymax'), y0))))
        if t.num_rows:
            out.append(t)
    return out


def main():
    to = sys.argv[1].rstrip('/') + '/'
    os.makedirs(to, exist_ok=True)
    for k in sys.argv[2].split(',') if len(sys.argv) > 2 else [*KIND, 'dem']:
        t0 = time.time()
        if k == 'dem':
            with open(to + 'n31e130.tif', 'wb') as f:
                f.write(get(DEM))
            print('dem', os.path.getsize(to + 'n31e130.tif'), 'バイト', round(time.time() - t0), '秒', flush=True)
            continue
        with cf.ThreadPoolExecutor(24) as ex:
            t = pa.concat_tables([q for r in ex.map(rows, files(k)) for q in r], promote_options='default')
        pq.write_table(t, to + 'w_%s.parquet' % k)
        print(k, t.num_rows, '件', round(time.time() - t0), '秒', flush=True)


if __name__ == '__main__':
    main()
