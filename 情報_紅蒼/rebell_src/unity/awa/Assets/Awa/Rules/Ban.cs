// 泡の台。六角のます目と、玉の道すじ。Unity を使わない（クラウドで、自動の遊び手が確かめる）
using System;
using System.Collections.Generic;

namespace Awa
{
    public struct Masu { public int r, c; public Masu(int r, int c) { this.r = r; this.c = c; } }

    /// <summary>道すじ。点の列（折れる所だけ）と、止まるます</summary>
    public sealed class Michi { public readonly List<float> xs = new List<float>(), ys = new List<float>(); public Masu to; public bool ok; public float len; public int kabe; }

    public sealed class Ban
    {
        public const int COL = 11, ROW = 17, SEN = 10;          // SEN 段目に止まると、かごがいっぱい
        public const float D = 28f, RH = 24f, W = 308f, H = 250f, HIT = D * .84f;
        public const int KURO = 6, SUIJI = 7, SATOU = 8, KANE = 9;     // 泥で染まった黒／泡に入った品物（色なし）／帝国の封じ具（色では消えない）
        public readonly int[,] k = new int[ROW, COL];            // 0 = なし、1〜5 = 色、6 = 黒、7〜9 = 品物
        public float oy;                                          // 台ぜんたいの上下のずれ。巻き取り機の面だけで使う（マイナス = 上の段が機械の中にある）

        public static int Cols(int r) { return (r & 1) == 0 ? COL : COL - 1; }
        public static float X(int r, int c) { return D * .5f + c * D + ((r & 1) == 0 ? 0 : D * .5f); }
        public static float Y(int r) { return D * .5f + r * RH; }
        public static bool In(int r, int c) { return r >= 0 && r < ROW && c >= 0 && c < Cols(r); }
        /// <summary>同じ色どうしでほどける物（黒は、黒どうし）</summary>
        public static bool Iro(int v) { return v >= 1 && v <= KURO; }
        /// <summary>天井（巻き取り機の口）につかまっている段か</summary>
        bool Ne(int r) { return r == 0 || Y(r) + oy < D * .5f + 1; }
        static readonly int[] DR = { 0, 0, -1, -1, 1, 1 }, DE = { -1, 1, -1, 0, -1, 0 }, DO = { -1, 1, 0, 1, 0, 1 };
        public static Masu Tonari(int r, int c, int i) { return new Masu(r + DR[i], c + ((r & 1) == 0 ? DE[i] : DO[i])); }
        public int this[Masu m] { get { return In(m.r, m.c) ? k[m.r, m.c] : 0; } set { k[m.r, m.c] = value; } }

        public Ban Copy() { var b = new Ban { oy = oy }; Array.Copy(k, b.k, k.Length); return b; }
        public int Kazu() { int n = 0; foreach (var v in k) if (v != 0) n++; return n; }
        /// <summary>いちばん下の泡の、まん中の高さ</summary>
        public float Soko() { for (int r = ROW - 1; r >= 0; r--) for (int c = 0; c < Cols(r); c++) if (k[r, c] != 0) return Y(r) + oy; return -99; }

        /// <summary>角度 a（0 が真上、右が正）で撃った時の道すじ。stop = 長さの上限（見るだけの時）</summary>
        public Michi Tadoru(float x0, float y0, float a, float stop = 4000)
        {
            var m = new Michi(); float dx = (float)Math.Sin(a), dy = -(float)Math.Cos(a), x = x0, y = y0; const float s = 1.5f; m.xs.Add(x); m.ys.Add(y);
            for (float l = 0; l < stop; l += s)
            {
                x += dx * s; y += dy * s; m.len = l + s;
                if (x < D * .5f) { x = D - x; dx = -dx; m.kabe++; m.xs.Add(D * .5f); m.ys.Add(y); }
                else if (x > W - D * .5f) { x = 2 * W - D - x; dx = -dx; m.kabe++; m.xs.Add(W - D * .5f); m.ys.Add(y); }
                if (y <= D * .5f || Ataru(x, y)) { m.xs.Add(x); m.ys.Add(y); m.to = Tomaru(x, y); m.ok = m.to.r >= 0; return m; }
                if (y > y0 + 60) break;
            }
            m.xs.Add(x); m.ys.Add(y); return m;
        }

        bool Ataru(float x, float y)
        {
            y -= oy; int r = (int)Math.Floor((y - D * .5f) / RH + .5f);
            for (int i = r - 1; i <= r + 1; i++)
            {
                if (i < 0 || i >= ROW) continue; int c = (int)Math.Floor((x - X(i, 0)) / D + .5f);
                for (int j = c - 1; j <= c + 1; j++) if (In(i, j) && k[i, j] != 0) { float ex = X(i, j) - x, ey = Y(i) - y; if (ex * ex + ey * ey < HIT * HIT) return true; }
            }
            return false;
        }

        Masu Tomaru(float x, float y)
        {
            float best = 1e9f; var o = new Masu(-1, -1); y -= oy;
            for (int r = 0; r < ROW; r++) for (int c = 0; c < Cols(r); c++)
                {
                    if (k[r, c] != 0) continue; float ex = X(r, c) - x, ey = Y(r) - y, d = ex * ex + ey * ey; if (d >= best || d > D * D * 1.7f) continue;
                    bool tuku = Ne(r); for (int i = 0; i < 6 && !tuku; i++) { var t = Tonari(r, c, i); tuku = this[t] != 0; }
                    if (tuku) { best = d; o = new Masu(r, c); }
                }
            return o;
        }

        /// <summary>同じ色のつながり（近い順）</summary>
        public List<Masu> Onaji(Masu m)
        {
            var o = new List<Masu>(); int v = this[m]; if (!Iro(v)) return o; var seen = new bool[ROW, COL]; o.Add(m); seen[m.r, m.c] = true;
            for (int q = 0; q < o.Count; q++) for (int i = 0; i < 6; i++) { var t = Tonari(o[q].r, o[q].c, i); if (In(t.r, t.c) && !seen[t.r, t.c] && k[t.r, t.c] == v) { seen[t.r, t.c] = true; o.Add(t); } }
            return o;
        }

        /// <summary>天井につながっていない玉</summary>
        public List<Masu> Uku()
        {
            var seen = new bool[ROW, COL]; var q = new List<Masu>(); for (int r = 0; r < ROW && Ne(r); r++) for (int c = 0; c < Cols(r); c++) if (k[r, c] != 0) { q.Add(new Masu(r, c)); seen[r, c] = true; }
            for (int n = 0; n < q.Count; n++) for (int i = 0; i < 6; i++) { var t = Tonari(q[n].r, q[n].c, i); if (In(t.r, t.c) && !seen[t.r, t.c] && k[t.r, t.c] != 0) { seen[t.r, t.c] = true; q.Add(t); } }
            var o = new List<Masu>(); for (int r = ROW - 1; r >= 0; r--) for (int c = 0; c < Cols(r); c++) if (k[r, c] != 0 && !seen[r, c]) o.Add(new Masu(r, c)); return o;
        }

        /// <summary>潮：r 段目を、横へ 1 つずらす。はしから出た泡は、反対のはしから入る</summary>
        public void Nagasu(int r, int muki)
        {
            int n = Cols(r); if (muki > 0) { int e = k[r, n - 1]; for (int c = n - 1; c > 0; c--) k[r, c] = k[r, c - 1]; k[r, 0] = e; } else { int e = k[r, 0]; for (int c = 0; c < n - 1; c++) k[r, c] = k[r, c + 1]; k[r, n - 1] = e; }
        }

        /// <summary>巻き取り機が、上に 2 段くり出す（見た目の位置は変わらない）</summary>
        public void Kuridasu(int[] a, int[] b)
        {
            for (int r = ROW - 1; r >= 2; r--) for (int c = 0; c < COL; c++) k[r, c] = k[r - 2, c]; for (int c = 0; c < COL; c++) { k[0, c] = a[c]; k[1, c] = c < COL - 1 ? b[c] : 0; } oy -= RH * 2;
        }
    }
}
