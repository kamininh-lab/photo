// 自動の遊び手。24 通りのならべ方から、いちばんよい着地を選び、となりどうしの入れかえで近づける
using System;
using System.Collections.Generic;

namespace Nagisa
{
    public sealed class Bot
    {
        public float hayasa = .32f, miss = .05f; readonly Ran r; float t; int teMae = -1; int[] mezasu; public Bot(float hayasa, float miss, int tane = 5) { this.hayasa = hayasa; this.miss = miss; r = new Ran(tane); }
        static readonly List<int[]> P = Tukuru(); static List<int[]> Tukuru() { var o = new List<int[]>(); for (int a = 0; a < 4; a++) for (int b = 0; b < 4; b++) for (int c = 0; c < 4; c++) for (int d = 0; d < 4; d++) if (a != b && a != c && a != d && b != c && b != d && c != d) o.Add(new[] { a, b, c, d }); return o; }
        /// <summary>列の山 l に、k が落ちた時のよさ</summary>
        static float Yosa(List<int> l, int k, Shoubu g)
        {
            int h = l.Count, u = h == 0 ? 0 : l[h - 1]; float w = h * h * .42f; if (h >= 7) w += 60;
            if (k == Mono.UE) { int s = l.IndexOf(Mono.SITA); if (s < 0) return -10; int n = h - s - 1; return n >= 3 || h >= 6 ? 30 + n * 14 : n * 9 - 2; }
            if (k == Mono.SITA) return l.Contains(Mono.SITA) ? -8 - w : 9 - w * 1.2f; if (k == u) { int s = l.IndexOf(Mono.SITA); return 14 + h * 1.5f - (s >= 0 && h < 6 ? 3 : 0); }
            return (l.Contains(Mono.SITA) ? 6 : 0) - w - (k == Mono.KANE && !l.Contains(Mono.SITA) ? 9 : 0);
        }
        /// <summary>1 こま。入れかえる列を返す（-1 = 何もしない）。-2 = 急がせる、-3 = 撮影、-4 = 結界</summary>
        public int Miru(Shoubu g, float dt)
        {
            t -= dt; if (t > 0 || g.tomari > 0 || g.oti.Count == 0) return -1; if (g.saigo) { t = .6f; return g.saigoOsita ? -1 : g.oti[0].y < 7.5f ? 1 : -1; } int tk = g.ban.Takai(); if (g.Tukaeru && g.ban.H(tk) >= 6) { t = hayasa; if (g.men.reo) return -4; if (g.men.hima) return -3; }
            if (teMae != g.te * 10 + g.oti.Count) { teMae = g.te * 10 + g.oti.Count; float best = -1e9f; foreach (var p in P) { float s = 0; for (int i = 0; i < 4; i++) s -= Math.Abs(p[i] - i) * .25f; foreach (var o in g.oti) s += Yosa(g.ban.k[p[o.c]], o.k, g); s += r.R() * .5f; if (s > best) { best = s; mezasu = (int[])p.Clone(); } } t = hayasa * 1.6f; return -1; }
            // mezasu[c] = 列 c に来てほしい、いまの山の番号。となりどうしで、ならべかえる
            var pos = new int[4]; for (int c = 0; c < 4; c++) pos[mezasu[c]] = c; for (int c = 0; c < 3; c++) if (pos[c] > pos[c + 1])
                {
                    // この入れかえで、落ちている物が運ばれるなら、もう手おくれ
                    bool okure = false; foreach (var o in g.oti) if (o.c == c && o.y < g.ban.H(c + 1) || o.c == c + 1 && o.y < g.ban.H(c)) okure = true; if (okure) { teMae = -1; mezasu = new[] { 0, 1, 2, 3 }; teMae = g.te * 10 + g.oti.Count; t = .1f; return -1; }
                    t = hayasa; if (r.R() < miss) return r.I(3); int a = Array.IndexOf(mezasu, c), b = Array.IndexOf(mezasu, c + 1); mezasu[a] = c + 1; mezasu[b] = c; return c;
                }
            t = .1f; return g.isogu ? -1 : -2;
        }
        public static void Suru(Shoubu g, int m) { if (m >= 0) g.Irekae(m); else if (m == -2) g.isogu = true; else if (m == -3) g.Satuei(); else if (m == -4) g.Kekkai(); }
    }
}
