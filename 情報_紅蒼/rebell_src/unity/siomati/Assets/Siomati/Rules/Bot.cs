// 自動の遊び手。難しさの目安を測るのと、題の画面の見本に使う。ude = 0 はじめて、1 ふつう、2 じょうず
using System;

namespace Siomati
{
    public sealed class Bot
    {
        readonly Ban b; readonly int ude; readonly Random r; int mx, mm, te = -1; float ma; public bool sita; public Bot(Ban b, int ude, int s) { this.b = b; this.ude = ude; r = new Random(s); }
        public void Susumu(float dt)
        {
            sita = false; if (b.dan != Dan.Oti) { ma = ude == 0 ? .5f : .25f; return; } if (te != b.te) { te = b.te; Kangaeru(); ma = ude == 0 ? .7f : .3f; } if (b.MantaOk && b.py > 3) { int k = 0; for (int x = 0; x < Ban.W; x++) if (b.m[x, b.MantaDan] != null && b.m[x, b.MantaDan].k >= 2) k++; if (k >= 2) { b.Manta(); return; } }
            ma -= dt; if (ma > 0) return; ma = ude == 0 ? .2f : .09f; if (b.muki != mm) { b.Mawasu((mm - b.muki + 4) % 4 == 3 ? -1 : 1); return; } if (b.px != mx) { if (!b.Yoko(Math.Sign(mx - b.px))) { ma = 0; sita = true; } return; } sita = true; ma = 0;
        }
        // 盤のうつし（番号 = 粒の組）。落として、消えた後の姿を見くらべる
        readonly int[,] g = new int[Ban.W, Ban.H], kumi = new int[Ban.W, Ban.H];
        void Kangaeru()
        {
            var g0 = new int[Ban.W, Ban.H]; for (int x = 0; x < Ban.W; x++) for (int y = 0; y < Ban.H; y++) { var a = b.m[x, y]; g0[x, y] = a == null ? -1 : a.k == 1 ? a.iro : a.k == 2 ? 10 + a.iro : 99; }
            double best = -1e9; for (int mk = 0; mk < 4; mk++) for (int x = 0; x < Ban.W; x++)
                {
                    int y = mk == 3 ? 1 : 0; if (!Aki(g0, x, y, mk)) continue; while (Aki(g0, x, y + 1, mk)) y++; int x2 = x + Ban.DX[mk], y2 = y + Ban.DY[mk]; if (y2 < 0) continue; Array.Copy(g0, g, g.Length); g[x, y] = b.ia; g[x2, y2] = b.ib; int n = Kesu(g); double v = n * 1.5 + Atai(g) + (y + y2) * .15 + r.NextDouble() * (ude == 0 ? 9 : ude == 1 ? 3 : .1);
                    if (ude == 2) { double s = -1e9; var g1 = (int[,])g.Clone(); for (int m2 = 0; m2 < 4; m2++) for (int X = 0; X < Ban.W; X++) { int Y = m2 == 3 ? 1 : 0; if (!Aki(g1, X, Y, m2)) continue; while (Aki(g1, X, Y + 1, m2)) Y++; int X2 = X + Ban.DX[m2], Y2 = Y + Ban.DY[m2]; if (Y2 < 0) continue; Array.Copy(g1, g, g.Length); g[X, Y] = b.na; g[X2, Y2] = b.nb; int k = Kesu(g); s = Math.Max(s, k * 1.5 + Atai(g)); } v = v * .2 + n * 1.2 + s; }
                    if (v > best) { best = v; mx = x; mm = mk; }
                }
        }
        static bool Aki(int[,] g, int x, int y, int mk) { int x2 = x + Ban.DX[mk], y2 = y + Ban.DY[mk]; return x >= 0 && x < Ban.W && x2 >= 0 && x2 < Ban.W && y < Ban.H && y2 < Ban.H && (y < 0 || g[x, y] == -1) && (y2 < 0 || g[x2, y2] == -1); }
        static int Kesu(int[,] g)
        {
            int n = 0; var k = new bool[Ban.W, Ban.H]; for (int y = 0; y < Ban.H; y++) for (int x = 0; x < Ban.W; x++) { int c = g[x, y]; if (c < 0 || c == 99) continue; c %= 10; for (int d = 0; d < 2; d++) { int i = 1; for (; i < 4; i++) { int X = x + (d == 0 ? i : 0), Y = y + (d == 1 ? i : 0); if (X >= Ban.W || Y >= Ban.H || g[X, Y] < 0 || g[X, Y] == 99 || g[X, Y] % 10 != c) break; } if (i == 4) for (i = 0; i < 4; i++) k[x + (d == 0 ? i : 0), y + (d == 1 ? i : 0)] = true; } }
            for (int y = 0; y < Ban.H; y++) for (int x = 0; x < Ban.W; x++) if (k[x, y]) { n += g[x, y] >= 10 ? 4 : 1; g[x, y] = -1; } return n;
        }
        /// <summary>盤のよさ。影ごとに、あと何粒で消せるか（じゃまな粒は重く見る）</summary>
        static double Atai(int[,] g)
        {
            double v = 0; var ue = new int[Ban.W]; for (int x = 0; x < Ban.W; x++) { int y = 0; while (y < Ban.H && g[x, y] == -1) y++; ue[x] = y; if (y < 5) v -= (5 - y) * (x > 1 && x < 6 ? 9 : 3); for (; y < Ban.H; y++) if (g[x, y] >= 0 && g[x, y] < 10) v -= .5; else if (g[x, y] == 99) v -= .8; }
            for (int x = 0; x < Ban.W; x++) for (int y = 0; y < Ban.H; y++)
                {
                    int c = g[x, y]; if (c < 10 || c == 99) continue; c -= 10; double m = 14; for (int d = 0; d < 2; d++) for (int s = -3; s <= 0; s++) { double k = 0; for (int i = 0; i < 4; i++) { int X = x + (d == 0 ? s + i : 0), Y = y + (d == 1 ? s + i : 0); if (X < 0 || Y < 0 || X >= Ban.W || Y >= Ban.H) { k = 99; break; } int q = g[X, Y]; if (q == -1) { k += 1.6; if (ue[X] < Y) k += 2.2; else if (d == 0) k += Math.Min(2, (ue[X] - 1 - Y) * .45); } else if (q == 99 || q % 10 != c) k += q >= 10 ? 7 : 4; } m = Math.Min(m, k); } v -= 6 + m;
                }
            return v;
        }
    }
}
