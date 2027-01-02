// 遊びの決まり。絵を持たない。1 こま = 1/60 秒。同じ手を同じ時に打てば、いつも同じ結果になる（まきもどしは、はじめから早送りし直す）
//   世界 = 640×264 の点。M[点] = 0 空、1 やわらかい（ほれる）、2 かたい、3 はしの板、4 左へ向かう時だけくだける、5 右へ向かう時だけくだける
using System;
using System.Collections.Generic;

namespace Raji
{
    public enum Yaku { Kudaku, Horu, Noboru, Tomaru, Hasi, Kasa, Fue }      // はじめの 3 つが紅、つぎの 3 つが蒼、ふえは たまりん
    public enum Su { Aruku, Otiru, Uku, Noboru, Kudaku, Horu, Hasi, Tomaru, Goal, Make }
    /// <summary>四角の場所。d = 流れの向き</summary>
    public sealed class Ba { public int x, y, w, h, d; public Ba(int x, int y, int w, int h, int d = 0) { this.x = x; this.y = y; this.w = w; this.h = h; this.d = d; } }
    /// <summary>満ち引き。hi = 満ちた時の高さ、lo = 引いた時、ue = 満ちている間、sita = 引いている間、utu = 動く間（こま）</summary>
    public sealed class Sio { public int x, w, hi, lo, ue, sita, utu; }
    /// <summary>これまでの手ひとつ</summary>
    public struct TeK { public int t, k, n; public TeK(int t, int k, int n) { this.t = t; this.k = k; this.n = n; } }
    /// <summary>起きたこと。na = deru make hiraku tuita gari katai ita hasiowari morau goal</summary>
    public struct Ev { public string na; public Car r; public int n; }
    /// <summary>ラジコン。(x, y) = 足もと（その下が地面）、d = 向き</summary>
    public sealed class Car { public int n, x, y, d, st, o, ita; public Su s; public bool kasa, noboru, kudaku, hiraku, mizu; public bool Soto { get { return s == Su.Goal || s == Su.Make; } } }

    public sealed class Ban
    {
        public const int W = 640, H = 264, OCHI = 72, SE = 12;      // OCHI = ひっくり返らずに落ちられる高さ、SE = ラジコンの背
        public readonly Men S; public readonly byte[] M; public readonly int N; public int t, deta, goal, otita, tukatta; public readonly List<Car> R = new List<Car>(12); public readonly int[] nokori = new int[7]; public readonly List<TeK> te = new List<TeK>(); public readonly List<Ev> ev = new List<Ev>(); public readonly List<int[]> kawari = new List<int[]>();
        public Ban(Men s) { S = s; N = s.kazu; M = (byte[])s.Jimen().Clone(); for (int i = 0; i < 7; i++) nokori[i] = s.yaku[i]; }

        public int Ka(int x, int y) { return x < 0 || x >= W ? 2 : y < 0 || y >= H ? 0 : M[y * W + x]; }
        void E(string na, Car r, int n = 0) { ev.Add(new Ev { na = na, r = r, n = n }); }
        void Kezuru(int x, int y, int w, int h, int d) { int n = 0; for (int j = y; j < y + h; j++) for (int i = x; i < x + w; i++) { int v = Ka(i, j); if (v == 1 || v == 3 || d != 0 && v == (d < 0 ? 4 : 5)) if (i >= 0 && i < W && j >= 0 && j < H) { M[j * W + i] = 0; n++; } } if (n > 0) kawari.Add(new[] { x, y, w, h }); }
        void Oku(int x, int y, int w, int h) { for (int j = y; j < y + h; j++) for (int i = x; i < x + w; i++) if (i >= 0 && i < W && j >= 0 && j < H && M[j * W + i] == 0) M[j * W + i] = 3; kawari.Add(new[] { x, y, w, h }); }
        /// <summary>まえの 8 点に、くだける物が何点あるか。-1 = かたい</summary>
        int Kudakeru(Car r) { int n = 0; for (int i = 1; i <= 8; i++) for (int j = 1; j <= SE; j++) { int v = Ka(r.x + r.d * i, r.y - j); if (v == 2 || v == (r.d < 0 ? 5 : 4)) return i < 4 ? -1 : n; if (v != 0) n++; } return n; }
        int Kabe(Car r) { for (int h = 0; h <= 6; h++) if (Ka(r.x + r.d, r.y - 1 - h) == 0) return h; return -1; }
        void Make(Car r, bool mizu) { r.s = Su.Make; r.mizu = mizu; r.st = 0; otita++; E("make", r); }
        static void Aruku(Car r) { r.s = Su.Aruku; r.st = 0; } static void Otiru(Car r) { r.s = Su.Otiru; r.o = 0; r.st = 0; }
        static Ba Basyo(Ba[] L, Car r, int e = 0) { foreach (var q in L) if (r.x >= q.x - e && r.x < q.x + q.w + e && r.y >= q.y - 2 && r.y <= q.y + q.h) return q; return null; }

        /// <summary>1 点すすむ</summary>
        void Susumu(Car r)
        {
            foreach (var q in R) if (q != r && q.s == Su.Tomaru && Math.Abs(q.y - r.y) < SE && (q.x - r.x) * r.d > 0 && Math.Abs(q.x - r.x) <= 9) { r.d = -r.d; return; }
            if (r.x + r.d < 1 || r.x + r.d >= W - 1) { r.d = -r.d; return; } int h = Kabe(r);
            if (h < 0) { if (r.kudaku && Kudakeru(r) > 0) { r.kudaku = false; r.s = Su.Kudaku; r.st = 0; return; } if (r.noboru) { r.s = Su.Noboru; r.st = 0; return; } r.d = -r.d; return; }
            r.x += r.d; r.y -= h; if (h > 0) return; for (int i = 0; i < 5; i++) { if (Ka(r.x, r.y) != 0) return; r.y++; } r.y -= 5; Otiru(r);
        }
        void Ugoku(Car r)
        {
            switch (r.s)
            {
                case Su.Aruku: { var f = Basyo(S.nagare, r); if (Ka(r.x, r.y) == 0) { Otiru(r); return; } if (r.kasa && Basyo(S.yuge, r) != null) { r.s = Su.Uku; r.st = 0; return; } if (f != null) { r.d = f.d; Susumu(r); } else if (r.st % 2 == 0) Susumu(r); return; }
                case Su.Otiru:
                    {
                        int v = r.kasa && r.o > 14 ? 1 : r.o > 30 ? 3 : 2; if (r.kasa && Basyo(S.yuge, r) != null) { r.s = Su.Uku; r.st = 0; return; } if (r.kasa && r.o > 14 && !r.hiraku) { r.hiraku = true; E("hiraku", r); }
                        for (int i = 0; i < v; i++) { if (Ka(r.x, r.y) != 0) { r.hiraku = false; if (!r.kasa && r.o > OCHI) Make(r, false); else { Aruku(r); if (r.o > 8) E("tuita", r, r.o); } return; } r.y++; r.o++; } if (r.y > H + 16) Make(r, false); return;
                    }
                // かさで、湯けむりに のって上がる。上まで来たら、向いている方へ流れる
                case Su.Uku: { var u = Basyo(S.yuge, r, 1); if (u == null) { r.s = Su.Otiru; r.o = 15; r.hiraku = true; return; } r.hiraku = true; if (r.y > u.y && Ka(r.x, r.y - SE - 1) == 0) { r.y--; return; } if (r.st % 2 != 0) return; if (Ka(r.x + r.d, r.y - 1) != 0 || Ka(r.x + r.d, r.y - SE) != 0) { int h = Kabe(r); if (h >= 0) { r.x += r.d; r.y -= h; } else r.d = -r.d; } else r.x += r.d; return; }
                case Su.Noboru: if (r.st % 3 != 0) return; if (Ka(r.x, r.y - SE - 1) != 0) { r.d = -r.d; Otiru(r); return; } r.y--; if (Ka(r.x + r.d, r.y - 1) == 0) { r.x += r.d; Aruku(r); } return;
                case Su.Kudaku: { if (r.st % 4 != 0) return; int n = Kudakeru(r); if (n <= 0) { if (n < 0) { E("katai", r); r.d = -r.d; } Aruku(r); return; } Kezuru(r.d > 0 ? r.x + 1 : r.x - 8, r.y - SE - 1, 8, SE + 1, r.d); if (r.st % 12 == 0) E("gari", r); r.x += r.d; if (Ka(r.x, r.y) == 0) Otiru(r); return; }
                case Su.Horu: { if (r.st % 4 != 0) return; bool a = false; for (int i = -7; i <= 6; i++) { int v = Ka(r.x + i, r.y); if (v == 2 || v > 3) { if (Math.Abs(i) < 5) { E("katai", r); Aruku(r); return; } } else if (v != 0) a = true; } if (!a) { Otiru(r); return; } Kezuru(r.x - 7, r.y, 14, 1, 0); if (r.st % 12 == 0) E("gari", r); r.y++; return; }
                case Su.Hasi:
                    if (r.st % 22 != 21) return; if (r.ita >= 12) { r.ita = 0; Aruku(r); E("hasiowari", r); return; } for (int i = 3; i <= SE; i++) if (Ka(r.x + r.d * 4, r.y - i) != 0) { r.ita = 0; Aruku(r); return; }      // 前に壁があれば、そこで終わる
                    Oku(r.d > 0 ? r.x : r.x - 7, r.y - 2, 8, 2); r.y -= 2; r.x += r.d * 4; r.ita++; E("ita", r, r.ita); return;
                case Su.Tomaru: if (Ka(r.x, r.y) == 0) Otiru(r); return;
            }
        }
        public void Koma()
        {
            ev.Clear(); if (deta < N && t >= 60 && (t - 60) % S.aida == 0) { var r = new Car { n = deta + 1, x = S.de[0], y = S.de[1], d = S.de[2], s = Su.Otiru }; R.Add(r); deta++; E("deru", r); } t++;
            foreach (var r in R)
            {
                r.st++; if (r.Soto) continue; Ugoku(r); if (r.Soto) continue; if (!r.kasa && Basyo(S.kasatate, r) != null) { r.kasa = true; E("morau", r); }
                bool s = false; foreach (var q in S.mizu) if (r.x >= q.x && r.x < q.x + q.w && r.y >= q.y + 5) { s = true; break; } if (!s && S.sio != null && r.x >= S.sio.x && r.x < S.sio.x + S.sio.w && r.y > Takasa(t) + 5) s = true; if (s) { Make(r, true); continue; }
                if (Math.Abs(r.x - S.goal[0]) <= 3 && Math.Abs(r.y - S.goal[1]) <= 8 && r.s != Su.Tomaru) { r.s = Su.Goal; r.st = 0; goal++; E("goal", r, goal); }
            }
        }
        /// <summary>潮の高さ（その y から下が水）</summary>
        public double Takasa(double t) { var q = S.sio; double n = q.ue + q.sita + 2 * q.utu, p = t % n, k; if (p < q.ue) k = 1; else if ((p -= q.ue) < q.utu) k = 1 - p / q.utu; else if ((p -= q.utu) < q.sita) k = 0; else k = (p - q.sita) / q.utu; return q.lo + (q.hi - q.lo) * (k * k * (3 - 2 * k)); }
        /// <summary>つぎに潮が動きだすまでの秒。hiku = 引いている間か（道が出ている）</summary>
        public float SioMade(out bool hiku) { var q = S.sio; int n = q.ue + q.sita + 2 * q.utu, p = t % n; hiku = p >= q.ue + q.utu / 2 && p < q.ue + q.utu + q.sita + q.utu / 2; int s = p < q.ue ? q.ue - p : p < q.ue + q.utu + q.sita ? q.ue + q.utu + q.sita - p : n + q.ue - p; return s / 60f; }

        /// <summary>その役を、いま渡せるか</summary>
        public bool Dekiru(Yaku k, Car r)
        {
            if (r == null || r.Soto || k == Yaku.Fue) return false; if (r.s == Su.Tomaru) return k == Yaku.Tomaru; if (nokori[(int)k] <= 0) return false; bool a = r.s == Su.Aruku || r.s == Su.Kudaku || r.s == Su.Horu || r.s == Su.Hasi;
            switch (k) { case Yaku.Kasa: return !r.kasa; case Yaku.Noboru: return !r.noboru; case Yaku.Kudaku: return !r.kudaku && r.s != Su.Kudaku; case Yaku.Horu: { int v = Ka(r.x, r.y); return (r.s == Su.Aruku || r.s == Su.Hasi || r.s == Su.Kudaku) && (v == 1 || v == 3); } case Yaku.Tomaru: return a && Basyo(S.nagare, r) == null; default: return r.s != Su.Hasi && a && Basyo(S.nagare, r) == null; }
        }
        /// <summary>手を打つ。n = 番号（ふえは 0）。とまった車へ もう一度「とまる」で、放す（数は へらない）</summary>
        public bool Utu(Yaku k, int n)
        {
            if (k == Yaku.Fue) { if (nokori[6] <= 0) return false; nokori[6]--; tukatta++; foreach (var q in R) if (q.s == Su.Aruku || q.s == Su.Otiru || q.s == Su.Uku) q.d = -q.d; te.Add(new TeK(t, 6, 0)); return true; }
            if (n < 1 || n > R.Count) return false; var r = R[n - 1]; if (!Dekiru(k, r)) return false; te.Add(new TeK(t, (int)k, n)); if (r.s == Su.Tomaru) { Aruku(r); return true; } nokori[(int)k]--; tukatta++;
            switch (k) { case Yaku.Kasa: r.kasa = true; break; case Yaku.Noboru: r.noboru = true; break; case Yaku.Kudaku: r.kudaku = true; break; default: r.s = k == Yaku.Horu ? Su.Horu : k == Yaku.Hasi ? Su.Hasi : Su.Tomaru; r.st = 0; r.ita = 0; break; } return true;
        }
        public bool Owari { get { if (deta < N) return false; foreach (var r in R) if (!r.Soto) return false; return true; } }
        public int Ikiteru { get { int n = N - deta; foreach (var r in R) if (!r.Soto) n++; return n; } }
        /// <summary>もう、きめた数には とどかない</summary>
        public bool Muri { get { return goal + Ikiteru < S.hituyou; } }
        /// <summary>1 = とどけた、2 = 12 台ぜんぶ、4 = 役を少なく</summary>
        public int Hosi() { return goal < S.hituyou ? 0 : 1 | (goal >= N ? 2 : 0) | (tukatta <= S.te ? 4 : 0); }
        /// <summary>手の記録から、t こまめの様子を作り直す</summary>
        public static Ban Saisei(Men s, List<TeK> te, int t) { var Z = new Ban(s); int i = 0; while (Z.t < t) { while (i < te.Count && te[i].t <= Z.t) { Z.Utu((Yaku)te[i].k, te[i].n); i++; } Z.Koma(); } Z.ev.Clear(); Z.kawari.Clear(); return Z; }
    }
}
