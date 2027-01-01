// 料理と、面の決まり。UnityEngine は使わない
using System;
using System.Collections.Generic;

namespace Haizen
{
    /// <summary>料理。番号は絵の名（ry0〜）と同じ</summary>
    public static class Ryori
    {
        public const int ONIGIRI = 0, MOZUKU = 1, KEIHAN = 2, AOSA = 3, SAKANA = 4, TAMAGO = 5, IMO = 6, BANANA = 7, KOKUTO = 8, KAZU = 9, KURENAI = 20, AOI = 21;
        public static readonly string[] NA = { "おにぎり", "もずくそば", "鶏飯", "アオサの みそ汁", "焼き魚", "たまご焼き", "紫いもの 天ぷら", "島バナナ", "黒糖パン" };
    }

    /// <summary>面ひとつ</summary>
    public sealed class Men
    {
        public int no, seki, hi; public string na, osie; public float jikan, aida, gaman, tukuru, taberu = 6.5f; public int[] ryori, hosi;
        /// <summary>kieru = 注文の吹き出しが消える、futari = 蒼も働く、futa = 料理にふたがつく、okawari = おかわりの割合、onaji = 「あの人と同じ」の割合、sekigae = 席がえの間かく（秒）</summary>
        public bool kieru, futari, futa, oowarai, saigo; public float okawari, onaji, sekigae;
        /// <summary>来る人。名のある人は tomo に、来る秒と番号</summary>
        public int[] hito; public int[] tomo = new int[0];

        // お客さんの番号。0〜9 = 町の人、10 咲、11 ひなた、12 ひまり、13 レオナ
        static readonly int[] MATI = { 0, 1, 2, 3, 4, 5, 6, 7, 8, 9 };
        public static readonly Men[] ZEN = {
            new Men { no = 1, na = "一番のり", jikan = 60, seki = 6, aida = 4.4f, gaman = 26, tukuru = 2.6f, hi = 2, ryori = new[] { 0, 1, 7 }, hito = new[] { 0, 1, 3, 2, 5, 4 }, hosi = new[] { 1100, 1800, 2300 }, osie = "出てきた 料理を 取って、ほしがっている 人へ" },
            new Men { no = 2, na = "ふたりで ひとつ", jikan = 75, seki = 9, aida = 3.5f, gaman = 27, tukuru = 2.2f, hi = 2, futari = true, kieru = true, ryori = new[] { 0, 1, 2, 5 }, hito = MATI, hosi = new[] { 1800, 3200, 4400 }, osie = "注文は 消える。蒼の そばなら、消えない" },
            new Men { no = 3, na = "おかわり！", jikan = 80, seki = 10, aida = 3.6f, gaman = 26, tukuru = 2.0f, hi = 3, futari = true, kieru = true, okawari = .55f, ryori = new[] { 0, 2, 3, 4, 6 }, hito = MATI, tomo = new[] { 11 }, hosi = new[] { 2000, 4300, 7300 }, osie = "「おかわり」は、さっきと 同じ 料理" },
            new Men { no = 4, na = "あの人と 同じの", jikan = 85, seki = 12, aida = 3.0f, gaman = 26, tukuru = 2.0f, hi = 3, futari = true, kieru = true, okawari = .2f, onaji = .45f, ryori = new[] { 1, 2, 4, 5, 6, 8 }, hito = MATI, tomo = new[] { 12, 13 }, hosi = new[] { 2200, 4700, 7500 }, osie = "顔の 絵は、「その人と 同じ 料理」" },
            new Men { no = 5, na = "湯気の ふた", jikan = 85, seki = 12, aida = 3.0f, gaman = 27, tukuru = 2.0f, hi = 3, futari = true, kieru = true, futa = true, okawari = .25f, ryori = new[] { 1, 2, 3, 5, 6 }, hito = MATI, tomo = new[] { 10, 11 }, hosi = new[] { 2200, 4700, 8000 }, osie = "出てきた 時に 中を 見る。蒼の そばなら、いつでも 見える" },
            new Men { no = 6, na = "町じゅうの 朝", jikan = 105, seki = 12, aida = 2.5f, gaman = 26, tukuru = 1.8f, hi = 4, futari = true, kieru = true, futa = true, okawari = .25f, onaji = .2f, sekigae = 13, ryori = new[] { 0, 1, 2, 3, 4, 5, 6, 7, 8 }, hito = MATI, tomo = new[] { 11, 10, 12, 13 }, hosi = new[] { 2600, 6200, 10800 }, osie = "席を かわる 人が いる。席ではなく、顔を おぼえる" } };
        /// <summary>結びの前の、二皿だけの面</summary>
        public static readonly Men NISARA = new Men { no = 7, na = "", saigo = true, jikan = 9999, seki = 12, aida = 9999, gaman = 9999, tukuru = 1, hi = 2, ryori = new[] { 0 }, hito = MATI, hosi = new[] { 0, 0, 0 }, osie = "" };
        /// <summary>何度でも競う、120 秒</summary>
        public static readonly Men KISOI = new Men { no = 8, na = "大いそがし", oowarai = true, jikan = 120, seki = 12, aida = 2.7f, gaman = 25, tukuru = 1.7f, hi = 4, futari = true, kieru = true, okawari = .22f, onaji = .15f, sekigae = 16, ryori = new[] { 0, 1, 2, 3, 4, 5, 6, 7, 8 }, hito = MATI, tomo = new[] { 11, 10, 12, 13 }, hosi = new[] { 3000, 7500, 12800 }, osie = "だんだん いそがしくなる 120 秒" };
    }

    /// <summary>決まりの中で使う、でたらめ（同じ種なら、いつも同じ）</summary>
    public sealed class Saikoro { uint r; public Saikoro(int s) { r = (uint)s * 2654435761u ^ 0x9e3779b9u; if (r == 0) r = 1; for (int i = 0; i < 4; i++) Next(); } uint Next() { r ^= r << 13; r ^= r >> 17; r ^= r << 5; return r; } public float F() { return (Next() & 0xffffff) / 16777216f; } public int I(int n) { return (int)(F() * n) % n; } }

    /// <summary>食堂の間取り。画面の向きと広さから決まる。席 = 机 × 2（左・右）</summary>
    public sealed class Ma
    {
        public const int TANA = 6; public readonly bool tate; public readonly float W, H, cx, dai, soko, x0, x1; public readonly int retu, gyo; public readonly float[] tx, ty; public const float HX = 64, HU = 32, HS = 10;      // HX = 机の半分の幅、HU / HS = 机の通れない所（上・下）
        const int G = 8; readonly int gw, gh; readonly bool[] kabe;
        public Ma(float W, float H)
        {
            this.W = W; this.H = H; tate = W <= H; cx = (float)Math.Floor(W * .5f); dai = tate ? 158 : 108 + Math.Min(40, (H - 360) * .35f); soko = tate ? H - 92 : H - 8; retu = tate ? 2 : 3; gyo = tate ? 3 : 2; float hb = tate ? Math.Min(W * .5f - 6, 230) : Math.Min(W * .5f - 8, 330); x0 = cx - hb; x1 = cx + hb;
            float ai = tate ? Math.Min(196, (hb * 2 - 128) * .82f) : Math.Min(206, hb * .62f), sp = Math.Min((soko - dai - 34) / gyo, tate ? 156 : 124); tx = new float[6]; ty = new float[6]; for (int i = 0; i < 6; i++) { tx[i] = (float)Math.Floor(cx + (i % retu - (retu - 1) * .5f) * ai); ty[i] = (float)Math.Floor(dai + 16 + sp * (i / retu + 1)); }
            gw = (int)(W / G) + 1; gh = (int)(H / G) + 1; kabe = new bool[gw * gh]; for (int j = 0; j < gh; j++) for (int i = 0; i < gw; i++) kabe[j * gw + i] = !Aku(i * G + 4, j * G + 4);
        }
        public float SX(int s) { return tx[s / 2] + (s % 2 == 0 ? -31 : 31); } public float SY(int s) { return ty[s / 2] - 14; }
        public float KX(int k) { return (float)Math.Floor(cx + (k - (TANA - 1) * .5f) * (tate ? 54 : 58)); } public float KY { get { return dai + 27; } }
        public float DX { get { return tate ? cx : x0 - 30; } } public float DY { get { return tate ? soko + 60 : ty[0] + 34; } }      // 戸口
        /// <summary>足もとを置ける所か</summary>
        public bool Aku(float x, float y) { if (x < x0 || x > x1 || y < dai + 20 || y > soko) return false; for (int i = 0; i < 6; i++) if (Math.Abs(x - tx[i]) < HX + 5 && y > ty[i] - HU - 3 && y < ty[i] + HS + 3) return false; return true; }
        /// <summary>席の人に、手がとどくか</summary>
        public bool Todoku(float x, float y, int s) { float a = (x - SX(s)) / 40, b = (y - SY(s)) / 42; return a * a + b * b < 1; }
        public bool TodokuTana(float x, float y, int k) { return Math.Abs(x - KX(k)) < 30 && y < dai + 50; }
        bool K(int i, int j) { return i < 0 || j < 0 || i >= gw || j >= gh || kabe[j * gw + i]; }
        bool Mieru(float ax, float ay, float bx, float by) { float d = Math.Max(Math.Abs(bx - ax), Math.Abs(by - ay)); int n = (int)(d / 5) + 1; for (int i = 0; i <= n; i++) if (!Aku(ax + (bx - ax) * i / n, ay + (by - ay) * i / n)) return false; return true; }
        /// <summary>道をさがす。返り = 曲がり角の並び（x, y, x, y …）。長さは nagasa</summary>
        public List<float> Miti(float ax, float ay, float bx, float by, out float nagasa)
        {
            var o = new List<float>(); nagasa = 1e9f; if (Mieru(ax, ay, bx, by)) { o.Add(bx); o.Add(by); nagasa = D(ax, ay, bx, by); return o; }
            int a = Tikai(ax, ay), b = Tikai(bx, by); if (a < 0 || b < 0) return o; var d = new float[gw * gh]; var m = new int[gw * gh]; for (int i = 0; i < d.Length; i++) { d[i] = 1e9f; m[i] = -1; } d[a] = 0; var q = new List<int> { a };
            while (q.Count > 0) { int bi = 0; float bd = 1e9f; for (int i = 0; i < q.Count; i++) { float h = d[q[i]] + Hyp(q[i], b); if (h < bd) { bd = h; bi = i; } } int c = q[bi]; q[bi] = q[q.Count - 1]; q.RemoveAt(q.Count - 1); if (c == b) break; int x = c % gw, y = c / gw; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { if (i == 0 && j == 0 || K(x + i, y + j) || i != 0 && j != 0 && (K(x + i, y) || K(x, y + j))) continue; int e = (y + j) * gw + x + i; float v = d[c] + (i != 0 && j != 0 ? 1.414f : 1); if (v < d[e] - .001f) { if (d[e] >= 1e8f || !q.Contains(e)) q.Add(e); d[e] = v; m[e] = c; } } }
            if (d[b] >= 1e8f) return o; var r = new List<int>(); for (int c = b; c >= 0; c = m[c]) r.Add(c); r.Reverse(); float X = ax, Y = ay; nagasa = 0; int k = 0; while (k < r.Count) { int z = k; for (int i = r.Count - 1; i > k; i--) if (Mieru(X, Y, PX(r[i]), PY(r[i]))) { z = i; break; } bool owari = Mieru(X, Y, bx, by); float nx = owari ? bx : PX(r[z]), ny = owari ? by : PY(r[z]); nagasa += D(X, Y, nx, ny); X = nx; Y = ny; o.Add(X); o.Add(Y); if (owari) return o; k = z + 1; } o.Add(bx); o.Add(by); nagasa += D(X, Y, bx, by); return o;
        }
        float PX(int c) { return c % gw * G + 4; } float PY(int c) { return c / gw * G + 4; } float Hyp(int a, int b) { return D(a % gw, a / gw, b % gw, b / gw); } public static float D(float a, float b, float c, float d) { return (float)Math.Sqrt((a - c) * (a - c) + (b - d) * (b - d)); }
        int Tikai(float x, float y) { int o = -1; float m = 1e9f; for (int c = 0; c < kabe.Length; c++) if (!kabe[c]) { float d = D(PX(c), PY(c), x, y); if (d < m) { m = d; o = c; } } return o; }
    }
}
