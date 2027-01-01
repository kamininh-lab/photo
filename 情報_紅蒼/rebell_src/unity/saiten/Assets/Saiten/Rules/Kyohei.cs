using System;
using System.Collections.Generic;

namespace Saiten
{
    /// <summary>
    /// 巨大騎兵「試作一号」の骨と形。高さ約 120 m（馬の背 64 m、かぶとの頂 107 m、角 119 m、槍 132 m）。+z が前、+x が本人の右、単位は m。
    /// 部品（Buhin）は、骨・形・遊びの種類（歩ける・つかまれる）・組み立てる順と名札を持つ。見える形と、足場の当たりは、同じ物から作る
    /// </summary>
    public sealed partial class Kyohei
    {
        // ---------- 骨 ----------
        public enum B { Root, Dou, Kubi1, Kubi2, Atama, Ago, MaeR0, MaeR1, MaeR2, MaeR3, MaeL0, MaeL1, MaeL2, MaeL3, AtoR0, AtoR1, AtoR2, AtoR3, AtoL0, AtoL1, AtoL2, AtoL3, O1, O2, O3, Koshi, Mune, Kabuto, UdeR0, UdeR1, UdeR2, UdeL0, UdeL1, UdeL2, Yari, Tate, Man1, Man2, Man3, TanaR, TanaL, Tobira, Hashigo, Hata, N }
        public static readonly B[] Par = new B[(int)B.N]; public static readonly V3[] Rest = new V3[(int)B.N];
        static void Hone(B b, B par, float x, float y, float z) { Par[(int)b] = par; Rest[(int)b] = new V3(x, y, z); }
        static Kyohei()
        {
            Hone(B.Root, B.Root, 0, 0, 0); Hone(B.Dou, B.Root, 0, 50, -6); Hone(B.Kubi1, B.Dou, 0, 58, 17); Hone(B.Kubi2, B.Kubi1, 0, 71, 33); Hone(B.Atama, B.Kubi2, 0, 85, 44); Hone(B.Ago, B.Atama, 0, 80, 47);
            for (int s = 0; s < 2; s++) { float x = s == 0 ? 1 : -1; int m = (int)B.MaeR0 + s * 4, a = (int)B.AtoR0 + s * 4; Hone((B)m, B.Dou, 9.5f * x, 50, 17); Hone((B)m + 1, (B)m, 11 * x, 36, 13); Hone((B)m + 2, (B)m + 1, 11 * x, 20, 15.5f); Hone((B)m + 3, (B)m + 2, 11 * x, 6.5f, 15); Hone((B)a, B.Dou, 9 * x, 52, -25); Hone((B)a + 1, (B)a, 12 * x, 37, -16); Hone((B)a + 2, (B)a + 1, 12 * x, 21, -31); Hone((B)a + 3, (B)a + 2, 12 * x, 6.5f, -27.5f); }
            Hone(B.O1, B.Dou, 0, 58, -35); Hone(B.O2, B.O1, 0, 47, -42.5f); Hone(B.O3, B.O2, 0, 32, -45); Hone(B.Koshi, B.Dou, 0, 68, -2); Hone(B.Mune, B.Koshi, 0, 78, -2); Hone(B.Kabuto, B.Mune, 0, 94, -0.5f);
            for (int s = 0; s < 2; s++) { float x = s == 0 ? 1 : -1; int u = (int)B.UdeR0 + s * 3; Hone((B)u, B.Mune, 11 * x, 89.5f, -1.5f); Hone((B)u + 1, (B)u, 15 * x, 77.5f, -3); Hone((B)u + 2, (B)u + 1, 14 * x, 71, 9); }
            Hone(B.Yari, B.UdeR2, 14, 71, 9); Hone(B.Hata, B.Yari, 14, 71, 11.6f); Hone(B.Tate, B.UdeL1, -16.5f, 75, 3); Hone(B.Man1, B.Mune, 0, 91, -6); Hone(B.Man2, B.Man1, 0, 78, -13); Hone(B.Man3, B.Man2, 0, 67.5f, -27);
            // 整備のための、開く足場（前足の膝の裏）と、腹の点検口の扉
            Hone(B.TanaR, B.MaeR2, 11, TANA, 12.4f); Hone(B.TanaL, B.MaeL2, -11, TANA, 12.4f); Hone(B.Tobira, B.Dou, TOBIRA.x, TOBIRA.y, TOBIRA.z); Hone(B.Hashigo, B.Dou, HASHIGO.x, HASHIGO.y, HASHIGO.z);
        }

        /// <summary>膝の裏の足場の高さ、点検口の扉の、ちょうつがいの場所（もとの姿）</summary>
        public const float TANA = 19.2f; public static readonly V3 TOBIRA = new V3(-7.6f, 36.2f, 4.0f);

        // ---------- 部品 ----------
        [Flags] public enum F { None = 0, Kabe = 1, Tsukamu = 2, Kage = 4, Nuno = 8 }
        public sealed class Buhin { public string name, fuda; public B bone; public F f; public Kata k; public int jun; public Action<Kata> moto, ate; }
        public readonly List<Buhin> parts = new List<Buhin>(); int jun; string fuda = "";
        /// <summary>部品を 1 つ作る。形は世界の場所で組み、終わりに骨の場所を引く</summary>
        void Bu(string name, B b, F f, Action<Kata> make, float soft = 38, Action<Kata> ate = null) { var k = new Kata(); make(k); k.Finish(soft); k.Move(-Rest[(int)b]); parts.Add(new Buhin { name = name, fuda = fuda, bone = b, f = f, k = k, jun = jun++, moto = make, ate = ate }); }
        /// <summary>部品の、当たり用の形（もとの姿の場所のまま）。毛の束は、専用のなめらかな形（ate）を使う。当たりのない部品は null</summary>
        public static Kata Atari(Buhin b) { if ((b.f & (F.Kabe | F.Tsukamu)) == 0) return null; var k = new Kata { ata = true }; (b.ate ?? b.moto)(k); if (k.t.Count == 0) return null; k.Finish(70); return k; }
        void Fuda(string s) { fuda = s; }

        // ---------- 色と種類 ----------
        // 種類 k.x: 0 鋼の板 1 中の機械 2 ふちの銀 3 紅い繊維（つかまれる） 4 光る所 5 布 6 鎖かたびら（つかまれる） 7 紋（光る） 8 蹄・石 9 金 10 目
        public static readonly C4 Hagane = new C4(0.215f, 0.185f, 0.27f), Hagane2 = new C4(0.165f, 0.14f, 0.215f), Fuchi = new C4(0.47f, 0.43f, 0.53f), Naka = new C4(0.095f, 0.08f, 0.13f), Kane = new C4(0.70f, 0.50f, 0.26f), Kurenai = new C4(0.56f, 0.045f, 0.17f), Kusari = new C4(0.42f, 0.40f, 0.48f), Hikari = new C4(1.0f, 0.16f, 0.46f), Murasaki = new C4(0.25f, 0.14f, 0.45f);
        static void Tetsu(Kata k, float seed, float glow = 0) { k.color = Hagane; k.kind = new V3(0, glow, seed); k.edge = 9; }
        static void Kikai(Kata k, float seed) { k.color = Naka; k.kind = new V3(1, 0, seed); k.edge = 9; }
        static void Ke(Kata k, float seed) { k.color = Kurenai; k.kind = new V3(3, 0, seed); k.edge = 9; }
        static void Kusa(Kata k, float seed) { k.color = Kusari; k.kind = new V3(6, 0, seed); k.edge = 9; }
        static void Hika(Kata k, float g = 1) { k.color = Hikari; k.kind = new V3(4, g, 0); k.edge = 9; }
        static void Gin(Kata k) { k.color = Fuchi; k.kind = new V3(2, 0, 0.5f); k.edge = 9; }

        // ---------- 体の輪（板金も当たりも、ここにそう） ----------
        public readonly Wa Dou = new Wa().To(0, 53, -38.5f, 2, 3).To(0, 53.5f, -35, 9, 9.5f, 2.2f).To(0, 53, -27, 12.6f, 13.4f, 2.3f).To(0, 51, -16, 12, 14, 2.3f).To(0, 49.5f, -4, 12.4f, 15, 2.3f).To(0, 49.5f, 8, 12.8f, 15.2f, 2.3f).To(0, 51, 17, 11.8f, 14.6f, 2.2f).To(0, 52, 23.5f, 8.8f, 11.5f, 2.1f).To(0, 52, 27.5f, 2.5f, 4);
        public readonly Wa Kubi = new Wa().To(0, 56, 15, 8.6f, 12.5f, 2.1f).To(0, 63.5f, 25, 6.6f, 10.4f, 2.1f).To(0, 72, 34, 5.2f, 8.6f, 2.1f).To(0, 80, 41, 4.4f, 7, 2.1f).To(0, 86.5f, 45.5f, 4, 5.4f, 2.1f);
        public readonly Wa Kao = new Wa().To(0, 91, 42, 2.5f, 3).To(0, 88, 45.5f, 4.4f, 5.6f, 2.3f).To(0, 83.5f, 50.5f, 5, 6.4f, 2.3f).To(0, 78, 56, 3.8f, 4.9f, 2.4f).To(0, 73, 61, 3.1f, 3.8f, 2.5f).To(0, 70, 64, 3, 3.3f, 2.5f).To(0, 68.6f, 65.4f, 1.6f, 1.8f);
        public readonly Wa Doutai = new Wa(V3.right).To(0, 68, -2, 6.6f, 5, 2.4f).To(0, 73, -2, 5.6f, 4.4f, 2.3f).To(0, 77, -2, 5.6f, 4.5f, 2.3f).To(0, 83, -1.5f, 8, 6, 2.5f).To(0, 88, -1.5f, 9, 6, 2.5f).To(0, 91.5f, -1.5f, 6.4f, 4.6f, 2.2f).To(0, 94, -1, 3, 3);
        public readonly Wa Kabuto = new Wa(V3.right).To(0, 90.5f, -1.5f, 3.2f, 3.4f).To(0, 94.5f, -0.6f, 3.6f, 4.2f, 2.2f).To(0, 98.5f, 0, 4.0f, 4.9f, 2.2f).To(0, 102.5f, -0.4f, 4.0f, 4.8f, 2.1f).To(0, 105.6f, -1.0f, 2.6f, 3.4f).To(0, 107.0f, -1.2f, 0.4f, 0.6f);
        public readonly Wa[] Mae = new Wa[2], Ato = new Wa[2];

        const float PI = Mt.PI; static float Deg(float d) { return d * Mt.D2R; }
        static V3 M(V3 v, float s) { return new V3(v.x * s, v.y, v.z); }

        public Kyohei()
        {
            for (int i = 0; i < 2; i++)
            {
                float s = i == 0 ? 1 : -1; Mae[i] = new Wa(V3.right).To(9.5f * s, 55, 17.5f, 3.6f, 5.6f, 2.2f).To(10.4f * s, 48, 17, 4.6f, 7.2f, 2.2f).To(11 * s, 40, 14, 4.4f, 5.8f, 2.2f).To(11 * s, 35, 13.2f, 4.1f, 4.8f, 2.2f).To(11 * s, 27, 14.6f, 3.4f, 3.9f, 2.2f).To(11 * s, 21.5f, 15.5f, 3.1f, 3.4f, 2.2f).To(11 * s, 18, 15.4f, 2.7f, 2.9f, 2.2f).To(11 * s, 12, 15, 2.35f, 2.6f, 2.2f).To(11 * s, 8, 14.8f, 2.7f, 3.0f, 2.2f).To(11 * s, 5.4f, 15.6f, 2.8f, 3.1f, 2.2f);
                Ato[i] = new Wa(V3.right).To(8.6f * s, 57, -26, 4, 7, 2.2f).To(10 * s, 50, -24, 5.6f, 9.6f, 2.2f).To(11.6f * s, 41, -18, 5, 7.4f, 2.2f).To(12 * s, 36, -16.8f, 4.2f, 5.6f, 2.2f).To(12 * s, 29, -22.5f, 3.4f, 4.2f, 2.2f).To(12 * s, 22.5f, -30, 2.9f, 3.6f, 2.2f).To(12 * s, 18, -30.8f, 2.6f, 3.0f, 2.2f).To(12 * s, 12, -29, 2.4f, 2.7f, 2.2f).To(12 * s, 8, -27.6f, 2.7f, 3.0f, 2.2f).To(12 * s, 5.4f, -26.6f, 2.8f, 3.1f, 2.2f);
            }
            Ashi(); Tana(); Hara(); Tenkenko(); KubiKao(); Unaji(); O(); Kishu(); Buki(); Michi();
        }

        // ---------- 1. 脚 ----------
        void Ashi()
        {
            for (int g = 0; g < 2; g++) for (int i = 0; i < 2; i++)
            {
                bool mae = g == 0; float s = i == 0 ? 1 : -1, sd = g * 0.31f + i * 0.17f; string na = (mae ? "前" : "後ろ") + (i == 0 ? "右" : "左") + "脚"; var w = (mae ? Mae : Ato)[i]; int b0 = (int)(mae ? B.MaeR0 : B.AtoR0) + i * 4; var hoof = Rest[b0 + 3]; float hx = hoof.x, hz = hoof.z;
                Fuda(na + "：蹄から組みます");
                Bu(na + "_蹄", (B)b0 + 3, F.Kabe | F.Kage, k =>
                {
                    var h = new Wa(V3.right).To(hx, 0, hz + 1.7f, 4.7f, 5.4f, 2.4f).To(hx, 1.2f, hz + 1.6f, 4.75f, 5.4f, 2.4f).To(hx, 3.2f, hz + 1.0f, 4.0f, 4.5f, 2.3f).To(hx, 5.4f, hz + 0.3f, 3.2f, 3.6f, 2.2f); k.color = new C4(0.175f, 0.150f, 0.225f); k.kind = new V3(8, 0, sd); h.Skin(k, 24, 6); int c = k.Point(new V3(hx, 0, hz + 1.7f), 0, 0); 
                    Tetsu(k, sd); h.Ita(k, Deg(-128), Deg(128), 0.02f, 0.44f, 0.05f, 0.45f, 0.5f, Fuchi, 12, 3, 0, 0, 0.2f); h.Ita(k, Deg(-70), Deg(70), 0.42f, 0.98f, 0.15f, 0.4f, 0.4f, Fuchi, 8, 3, 0, 0.16f, 0.2f);
                    for (int j = -2; j <= 2; j++) { Gin(k); float a = Deg(j * 44); k.Toge(h.At(a, 0.16f, 0.2f), h.Out(a, 0.2f) + V3.up * -0.1f, 1.5f, 0.42f, V3.up * 0.2f, 4, 1); }
                });
                Bu(na + "_房", (B)b0 + 3, F.Tsukamu | F.Kage, k => { Ke(k, sd); Fusa(k, 26, a => new V3(hx + MathF.Sin(a) * 3.0f, 9.4f + 0.5f * MathF.Cos(a * 3), hz + 0.1f - MathF.Cos(a) * 3.2f), a => new V3(MathF.Sin(a) * 0.42f, -1, -MathF.Cos(a) * 0.36f), 7.4f, 1.05f, -Deg(128), Deg(128), 2); }, 38, k => { Ke(k, 0); var r = new Wa(V3.right).To(hx, 10.6f, hz + 0.1f, 3.0f, 3.2f).To(hx, 8.4f, hz + 0.1f, 4.0f, 4.2f).To(hx, 5.0f, hz + 0.4f, 4.8f, 4.9f).To(hx, 2.4f, hz + 0.9f, 5.0f, 5.3f); r.Skin(k, 14, 6, Deg(38), Deg(322)); });
                Fuda(na + "：骨と、動く機械を立てます");
                Bu(na + "_すね骨", (B)b0 + 2, F.Kage, k => { Kikai(k, sd); w.Skin(k, 14, 12, 0, Mt.TAU, 0.60f, 0.985f, -0.55f); Piston(k, w.At(Deg(155), 0.63f, 0.5f), w.At(Deg(155), 0.90f, 0.6f), 0.55f); Piston(k, w.At(Deg(-155), 0.63f, 0.5f), w.At(Deg(-155), 0.90f, 0.6f), 0.55f); });
                Bu(na + "_すねの鎖", (B)b0 + 2, F.Tsukamu, k => { Kusa(k, sd); w.Skin(k, 8, 12, Deg(96), Deg(264), 0.62f, 0.955f, -0.08f); });
                Bu(na + "_前腕骨", (B)b0 + 1, F.Kage, k => { Kikai(k, sd + 0.1f); w.Skin(k, 14, 12, 0, Mt.TAU, 0.30f, 0.62f, -0.6f); Gear(k, w.Mid(mae ? 0.57f : 0.575f), V3.right, 3.5f, 6.6f, 14); });
                Bu(na + "_前腕の鎖", (B)b0 + 1, F.Tsukamu, k => { Kusa(k, sd + 0.1f); w.Skin(k, 9, 14, Deg(92), Deg(268), 0.33f, 0.58f, -0.08f); });
                Bu(na + "_付け根", (B)b0, F.Kage | F.Kabe, k => { Kikai(k, sd + 0.2f); w.Skin(k, 16, 10, 0, Mt.TAU, 0.02f, 0.36f, -0.35f); });
                Fuda(na + "：すね当てと膝を着せます");
                Bu(na + "_すね当て", (B)b0 + 2, F.Kabe | F.Kage, k => { for (int j = 0; j < 3; j++) { Tetsu(k, sd + j * 0.13f, j == 1 ? 1 : 0.35f); float a = 0.655f + j * 0.098f; w.Ita(k, Deg(-104), Deg(104), a, a + 0.118f, 0.12f - j * 0.02f, 0.42f, 0.34f, Fuchi, 8, 3, 0.022f, 0.012f, 0.25f); } Tetsu(k, sd + 0.5f); w.Ita(k, Deg(-150), Deg(150), 0.925f, 0.985f, 0.2f, 0.5f, 0.35f, Fuchi, 10, 2, 0, 0, 0.1f); });
                Bu(na + "_膝", (B)b0 + 2, F.Kabe | F.Kage, k => { float t = mae ? 0.585f : 0.57f; var o = w.Mid(t); var f = mae ? V3.fwd : V3.fwd * -1; Tetsu(k, sd + 0.7f, 0.6f); if (mae) { w.Ita(k, Deg(-88), Deg(88), 0.535f, 0.655f, 0.55f, 0.7f, 0.42f, Fuchi, 8, 4, 0.03f, 0.03f, 0.8f); Gin(k); k.Toge(w.At(0, 0.575f, 1.4f), f + V3.up * 0.5f, 4.2f, 0.9f, V3.up * 1.0f, 4, 2, 0.7f); } else { w.Ita(k, Deg(100), Deg(260), 0.52f, 0.63f, 0.55f, 0.7f, 0.42f, Fuchi, 8, 4, 0.03f, 0.03f, 0.8f); Gin(k); k.Toge(w.At(PI, 0.565f, 1.2f), f + V3.up * 0.7f, 4.6f, 0.9f, V3.up * 1.4f, 4, 2, 0.7f); } for (int q = -1; q <= 1; q += 2) { Tetsu(k, sd); Maru(k, o + V3.right * (q * 3.6f), V3.right * q, 2.1f, 0.7f); } });
                Fuda(na + "：腿の装甲を重ねます");
                Bu(na + "_前腕当て", (B)b0 + 1, F.Kabe | F.Kage, k => { for (int j = 0; j < 3; j++) { Tetsu(k, sd + 0.2f + j * 0.19f, j == 0 ? 0.8f : 0.3f); float a = 0.335f + j * 0.068f; w.Ita(k, Deg(-100), Deg(100), a, a + 0.09f, 0.35f - j * 0.08f, 0.5f, 0.42f, Fuchi, 8, 3, 0.022f, 0.012f, 0.35f); } });
                Bu(na + "_肩当て", (B)b0, F.Kabe | F.Kage, k =>
                {
                    float c = s > 0 ? 90 : -90, wd = mae ? 82 : 86; for (int j = 0; j < 4; j++) { Tetsu(k, sd + 0.4f + j * 0.23f, j == 1 ? 1 : 0.25f); float a = 0.03f + j * 0.072f; w.Ita(k, Deg(c - wd), Deg(c + wd), a, a + 0.108f, 1.15f - j * 0.2f, 0.65f, 0.55f, Fuchi, 10, 3, 0.03f, 0.012f, 0.5f); }
                    for (int j = -1; j <= 1; j++) { Gin(k); float a = Deg(c + j * 34); k.Toge(w.At(a, 0.10f + 0.02f * MathF.Abs(j), 1.6f), w.Out(a, 0.1f) + V3.up * 0.55f, 5.2f - MathF.Abs(j) * 1.4f, 1.1f, V3.up * 1.6f, 4, 2, 0.7f); }
                });
            }
        }

        /// <summary>整備の足場：c を中心にした、輪の一部の床。金のふちは「立てる所」の印。a0〜a1 は後ろを 180 度とした角度</summary>
        static void Yuka(Kata k, V3 c, float r0, float r1, float a0, float a1, float th, int n = 8, float seed = 0.4f)
        {
            Tetsu(k, seed, 0); k.color = Hagane2; k.Ita((u, v) => { float a = Deg(Mt.Lerp(a0, a1, u)), r = Mt.Lerp(r0, r1, v); return c + new V3(MathF.Sin(a) * r, 0, MathF.Cos(a) * r); }, c - V3.up * 4, n, 3, th, 0.30f, 0.10f, 0, Kane, true, 0.12f);
        }
        void Tana()
        {
            Fuda("前足の膝の裏：整備の足場を付けます（金のふちが、立てる所の印）"); for (int i = 0; i < 2; i++) { float s = i == 0 ? 1 : -1; var c = new V3(11 * s, TANA, 15.4f); Bu("整備の足場_膝" + (i == 0 ? "右" : "左"), i == 0 ? B.TanaR : B.TanaL, F.Kabe | F.Kage, k => { Yuka(k, c, 3.0f, 8.8f, 124, 170.5f, 0.22f); Yuka(k, c, 3.0f, 8.8f, 189.5f, 236, 0.22f); if (!k.ata) { k.color = Fuchi * 0.8f; k.kind = new V3(2, 0, 0.3f); foreach (float d in new[] { 130f, 161f, 199f, 230f }) { float a = Deg(d); var o = new V3(MathF.Sin(a), 0, MathF.Cos(a)); k.Tube(new[] { c + o * 8.0f - V3.up * 0.1f, c + o * 5.6f - V3.up * 1.2f, c + o * 3.0f - V3.up * 1.6f }, x => 0.13f, 5, 2); } } }); }
        }

        // ---------- 2. 胴 ----------
        void Hara()
        {
            var w = Dou; Fuda("胴：機関室になる、大きな樽を据えます");
            Bu("胴_骨", B.Dou, F.Kage | F.Kabe, k => { Kikai(k, 0.4f); w.Skin(k, 40, 34, 0, Mt.TAU, 0, 1, -0.7f); for (int j = 0; j < 9; j++) { float t = 0.16f + j * 0.082f; Ring(k, w, t, Deg(96), Deg(264), 0.55f, 0.75f); } });
            Fuda("腹：鎖かたびらを張ります（つかまれる所）"); 
            Bu("腹_鎖", B.Dou, F.Tsukamu, k => { Kusa(k, 0.2f); w.Skin(k, 22, 26, Deg(118), Deg(242), 0.22f, 0.80f, -0.12f); });
            Bu("わき腹_鎖", B.Dou, F.Tsukamu, k => { Kusa(k, 0.6f); w.Skin(k, 8, 10, Deg(62), Deg(120), 0.40f, 0.60f, -0.1f); w.Skin(k, 8, 10, Deg(240), Deg(298), 0.40f, 0.60f, -0.1f); });
            Fuda("馬よろい：尻から胸へ、板を重ねます");
            for (int j = 0; j < 4; j++) { int q = j; Bu("尻当て_" + (j + 1), B.Dou, F.Kabe | F.Kage, k => { for (int s = -1; s <= 1; s += 2) { Tetsu(k, 0.1f + q * 0.21f, q == 2 ? 1 : 0.3f); float a = 0.075f + q * 0.075f; w.Ita(k, Deg(s > 0 ? 3 : -112), Deg(s > 0 ? 112 : -3), a, a + 0.105f, 0.5f + (3 - q) * 0.22f, 0.7f, 0.6f, Fuchi, 14, 3, 0.012f, 0, 0.4f); } Gin(k); for (int m = -2; m <= 2; m++) if (m != 0) { float t = 0.10f + q * 0.075f, a = Deg(m * 42); k.Toge(w.At(a, t, 1.2f), w.Out(a, t) - V3.fwd * 0.6f, 2.8f, 0.7f, V3.up * 0.8f, 4, 2, 0.7f); } }); }
            for (int j = 0; j < 3; j++) { int q = j; Bu("わき腹の板_" + (j + 1), B.Dou, F.Kabe | F.Kage, k => { for (int s = -1; s <= 1; s += 2) { Tetsu(k, 0.35f + q * 0.27f + s * 0.05f, q == 1 ? 1 : 0.4f); float a = 0.385f + q * 0.088f; w.Ita(k, Deg(s > 0 ? 28 : -100 + q * 4), Deg(s > 0 ? 100 - q * 4 : -28), a, a + 0.112f, 0.55f + q * 0.14f, 0.7f, 0.6f, Fuchi, 10, 3, 0, 0, 0.5f); } }); }
            for (int j = 0; j < 3; j++) { int q = j; Bu("胸当て_" + (j + 1), B.Dou, F.Kabe | F.Kage, k => { Tetsu(k, 0.55f + q * 0.17f, 0.8f); float a = 0.695f + q * 0.075f; w.Ita(k, Deg(74 - q * 6), Deg(286 + q * 6), a, a + 0.115f, 1.0f + q * 0.35f, 0.8f, 0.7f, Fuchi, 16, 3, 0, 0, 0.5f); Gin(k); for (int m = -2; m <= 2; m++) { float aa = PI + Deg(m * 34), t = a + 0.05f; k.Toge(w.At(aa, t, 1.8f), w.Out(aa, t) + V3.fwd * 0.8f, 3.6f, 0.9f, V3.up * 0.9f, 4, 2, 0.7f); } }); }
            Fuda("胸の中央：帝国の紋を掲げます");
            Bu("胸の紋", B.Dou, F.Kabe | F.Kage, k => { Tetsu(k, 0.9f, 1); var o = new V3(0, 51.5f, 28.8f); k.Ita((u, v) => { float x = (u * 2 - 1), y = v; float half = 7.4f * MathF.Pow(MathF.Sin(MathF.Min(y * 1.25f + 0.06f, 1) * PI * 0.5f), 0.7f) * (1 - 0.0f * y); return o + new V3(x * half, -8.5f + y * 17, -1.0f * x * x * half * 0.35f - 1.4f * (y - 0.5f) * (y - 0.5f) * 4); }, o - V3.fwd * 6, 8, 8, 0.9f, 0.7f, 0.3f, 0.7f, Fuchi, true); Mon(k, o + V3.fwd * 1.9f, V3.fwd, V3.up, 6.2f); });
            Fuda("鞍：ここが背の広場になります");
            Bu("鞍", B.Dou, F.Kabe | F.Kage, k => { Tetsu(k, 0.3f, 0.2f); w.Ita(k, Deg(-46), Deg(46), 0.405f, 0.60f, 0.9f, 0.9f, 0.7f, Kane, 14, 8, 0, 0, 0.2f); k.color = Kurenai * 0.7f; k.kind = new V3(5, 0, 0.3f); w.Ita(k, Deg(-78), Deg(78), 0.375f, 0.635f, 0.55f, 0.3f, 0.8f, Kane, 16, 8, 0, 0, 0); Tetsu(k, 0.8f, 0.6f); k.Ita((u, v) => { float a = Deg(-44 + 88 * u); var q = w.At(a, 0.40f - 0.018f * v, 0.8f); return q + V3.up * (v * (5.2f - 2.6f * MathF.Abs(2 * u - 1))) - V3.fwd * (v * 1.6f); }, new V3(0, 60, 10), 10, 4, 0.7f, 0.5f, 0.2f, 0.2f, Kane, true); k.Ita((u, v) => { float a = Deg(-34 + 68 * u); var q = w.At(a, 0.605f, 0.8f); return q + V3.up * (v * (4.4f - 2.2f * MathF.Abs(2 * u - 1))) + V3.fwd * (v * 1.2f); }, new V3(0, 60, -20), 8, 4, 0.7f, 0.5f, 0.2f, 0.2f, Kane, true); });
            Bu("鞍敷き", B.Dou, F.Tsukamu | F.Kage, k => { for (int s = -1; s <= 1; s += 2) { k.color = Kurenai * 0.8f; k.kind = new V3(5, 0, 0.7f); float q = s; k.Ita((u, v) => { float t = Mt.Lerp(0.40f, 0.615f, u), a = Deg(q * (74 + 0)); var e = w.At(a, t, 1.3f); float fr = 0.5f + 0.5f * MathF.Cos(u * 9.42f); return e + new V3(q * (0.8f + 1.0f * MathF.Sin(v * 2.2f)), -v * (12.5f + 2.2f * fr), 0); }, new V3(0, 50, -3), 9, 6, 0.25f, 0.9f, 0.12f, 0, Kane, true); } });
        }

        // ---------- 3. 首と頭 ----------
        void KubiKao()
        {
            var w = Kubi; Fuda("首：太い首を起こします");
            Bu("首_骨1", B.Kubi1, F.Kage | F.Kabe, k => { Kikai(k, 0.2f); w.Skin(k, 22, 10, 0, Mt.TAU, 0.0f, 0.52f, -0.5f); }); Bu("首_骨2", B.Kubi2, F.Kage | F.Kabe, k => { Kikai(k, 0.7f); w.Skin(k, 22, 10, 0, Mt.TAU, 0.46f, 1, -0.5f); });
            for (int j = 0; j < 7; j++) { int q = j; float a = 0.05f + j * 0.128f; Bu("首当て_" + (j + 1), j < 4 ? B.Kubi1 : B.Kubi2, F.Kabe | F.Kage, k => { for (int s = -1; s <= 1; s += 2) { Tetsu(k, 0.12f + q * 0.13f, q % 3 == 1 ? 1 : 0.3f); w.Ita(k, Deg(s > 0 ? 15 : -140), Deg(s > 0 ? 140 : -15), a, a + 0.165f, 0.35f + (q % 2) * 0.12f, 0.55f, 0.45f, Fuchi, 12, 3, 0.02f, 0, 0.4f); } }); }
            Fuda("たてがみ：紅い光の繊維（つかまれる所）");
            for (int h = 0; h < 2; h++) { int q = h; Bu("たてがみ_" + (h + 1), h == 0 ? B.Kubi1 : B.Kubi2, F.Tsukamu | F.Kage, k => { Ke(k, 0.3f + q); for (int j = 0; j < 15; j++) { float t = q * 0.5f + 0.02f + j * 0.0335f; var o = w.At(0, t, 0.2f); if (q == 0 && (o.z < 10.4f || o.z > 21.0f && o.z < 25.3f)) continue; var up = w.Up(t); var back = (w.Mid(MathF.Max(t - 0.05f, 0)) - w.Mid(MathF.Min(t + 0.05f, 1))).Unit; for (int m = -1; m <= 1; m++) { float r = MathF.Sin(j * 2.3f + m * 1.7f) * 0.35f; k.Toge(o + V3.right * (m * 0.95f), up * 1 + back * (0.35f + 0.1f * r) + V3.right * (m * 0.42f + r * 0.2f), 4.6f + 1.2f * MathF.Sin(j * 1.9f + m), 0.95f, back * (3.4f + r * 2) + up * -0.6f, 4, 3, 1.25f); } } }, 38, k => { Ke(k, 0); float t0 = q * 0.5f, t1 = q * 0.5f + 0.5f; k.Patch(8, 8, (u, v) => { float t = Mt.Lerp(t0, t1, v), a = Mt.PI * u; var o = w.At(0, t, -0.2f); return o + w.Side(t) * (MathF.Cos(a) * -2.7f) + w.Up(t) * (MathF.Sin(a) * 3.0f); }, w.Mid((t0 + t1) / 2)); }); }
            Fuda("頭：面当てと、一本の角"); var f = Kao;
            Bu("頭_骨", B.Atama, F.Kage | F.Kabe, k => { Kikai(k, 0.5f); f.Skin(k, 20, 16, 0, Mt.TAU, 0, 1, -0.35f); });
            Bu("面当て", B.Atama, F.Kabe | F.Kage, k =>
            {
                Tetsu(k, 0.4f, 0.7f); f.Ita(k, Deg(-58), Deg(58), 0.10f, 0.40f, 0.35f, 0.7f, 0.5f, Fuchi, 10, 5, 0, 0, 0.4f); Tetsu(k, 0.6f, 1); f.Ita(k, Deg(-54), Deg(54), 0.37f, 0.66f, 0.25f, 0.6f, 0.45f, Fuchi, 10, 5, 0.02f, 0, 0.35f); Tetsu(k, 0.75f, 0.4f); f.Ita(k, Deg(-62), Deg(62), 0.64f, 0.93f, 0.2f, 0.55f, 0.4f, Fuchi, 10, 4, 0.03f, 0, 0.35f);
                for (int s = -1; s <= 1; s += 2) { Tetsu(k, 0.2f, 0.5f); f.Ita(k, Deg(s > 0 ? 74 : -128), Deg(s > 0 ? 128 : -74), 0.14f, 0.55f, 0.35f, 0.6f, 0.45f, Fuchi, 6, 5, 0, 0, 0.5f); Gin(k); for (int j = 0; j < 3; j++) { float t = 0.2f + j * 0.11f; k.Toge(f.At(Deg(s * 60), t, 0.8f), f.Out(Deg(s * 60), t) - V3.fwd * 0.5f + V3.up * 0.3f, 4.2f - j * 0.7f, 0.75f, V3.up * 1.2f - V3.fwd, 4, 2, 0.7f); } }
            });
            Bu("一本角", B.Atama, F.Kabe | F.Kage, k => { Gin(k); var o = f.At(0, 0.24f, 0.7f); k.Toge(o, new V3(0, 0.62f, 0.78f), 17, 1.35f, new V3(0, 2.2f, -0.6f), 6, 5); Tetsu(k, 0.1f); k.Tube(new[] { o - new V3(0, 0.62f, 0.78f) * 0.8f, o + new V3(0, 0.62f, 0.78f) * 1.6f }, x => 2.3f - 0.8f * x, 8, 1); });
            Bu("耳", B.Atama, F.Kabe | F.Kage, k => { for (int s = -1; s <= 1; s += 2) { Tetsu(k, 0.3f, 0.3f); k.Toge(new V3(4.0f * s, 91.2f, 43.2f), new V3(0.42f * s, 1, 0.05f), 6.6f, 1.5f, new V3(0.4f * s, 0.6f, -0.9f), 5, 3, 0.6f); } });
            Bu("馬の目", B.Atama, F.None, k => { for (int s = -1; s <= 1; s += 2) { k.color = Hikari; k.kind = new V3(10, 1, 0); f.Ita(k, Deg(s > 0 ? 59 : -73), Deg(s > 0 ? 73 : -59), 0.27f, 0.375f, 0.15f, 0.3f, 0.05f, Hikari, 4, 4, 0, 0, 0.1f, false, 0); } });
            Bu("あご", B.Ago, F.Kabe | F.Kage, k => { Tetsu(k, 0.65f, 0.4f); f.Ita(k, Deg(136), Deg(224), 0.22f, 0.86f, 0.3f, 0.7f, 0.45f, Fuchi, 6, 6, 0, 0, 0.4f); Gin(k); for (int s = -1; s <= 1; s += 2) for (int j = 0; j < 4; j++) k.Toge(f.At(Deg(s * 128), 0.66f + j * 0.065f, 0.1f), new V3(0, 0.55f, 0.2f), 1.5f, 0.32f, V3.zero, 4, 1); });
        }

        // ---------- 4. 尾 ----------
        void O()
        {
            Fuda("尾：光の束を垂らします（背へ登る、もうひとつの道）"); B[] b = { B.O1, B.O2, B.O3 }; V3[] q = { new V3(0, 58, -35), new V3(0, 47, -42.5f), new V3(0, 32, -45), new V3(0, 15, -44) };
            for (int j = 0; j < 3; j++) { int i = j; Bu("尾_" + (j + 1), b[j], F.Tsukamu | F.Kage, k => { Ke(k, 0.5f + i * 0.2f); V3 A = q[i], D = q[i + 1]; float r0 = i == 0 ? 1.8f : i == 1 ? 3.1f : 3.4f, r1 = i == 0 ? 3.1f : i == 1 ? 3.4f : 0.5f; k.Tube(new[] { A, V3.Lerp(A, D, 0.33f) + new V3(0, 0, -0.9f), V3.Lerp(A, D, 0.66f) + new V3(0, 0, -0.9f), D }, x => Mt.Lerp(r0, r1, x) * 0.8f, 9, 3); for (int m = 0; m < 11; m++) { float a = m * 0.571f * 1.1f, t = (m % 4) * 0.2f; var o = V3.Lerp(A, D, t) + new V3(MathF.Cos(a), 0, MathF.Sin(a) * 0.8f) * (Mt.Lerp(r0, r1, t) * 0.8f); k.Toge(o, D - A + new V3(MathF.Cos(a) * 3, 0, MathF.Sin(a) * 2.4f), 9.5f + (m % 3) * 2, 0.95f, new V3(MathF.Cos(a) * -1.2f, 0, -0.8f), 4, 3); } }, 38, k => { Ke(k, 0); V3 A = q[i], D = q[i + 1]; float r0 = i == 0 ? 2.4f : i == 1 ? 3.7f : 4.2f, r1 = i == 0 ? 3.7f : i == 1 ? 4.2f : 1.6f; k.Tube(new[] { A, V3.Lerp(A, D, 0.33f) + new V3(0, 0, -0.9f), V3.Lerp(A, D, 0.66f) + new V3(0, 0, -0.9f), D }, x => Mt.Lerp(r0, r1, x), 10, 3); }); }
            Bu("尾のつけ根", B.O1, F.Kabe | F.Kage, k => { Tetsu(k, 0.2f, 0.6f); var w = new Wa(V3.right).To(0, 60, -34, 2.4f, 2.6f).To(0, 56, -38, 2.9f, 3.0f).To(0, 52, -40.6f, 2.6f, 2.8f); w.Ita(k, Deg(-170), Deg(170), 0, 0.55f, 0.2f, 0.4f, 0.4f, Fuchi, 12, 2); w.Ita(k, Deg(-170), Deg(170), 0.45f, 1, 0.05f, 0.4f, 0.4f, Fuchi, 12, 2); });
        }

        // ---------- 5. 騎手 ----------
        void Kishu()
        {
            var w = Doutai; Fuda("騎手：腰を据えます");
            Bu("腰", B.Koshi, F.Kabe | F.Kage, k => { Kikai(k, 0.3f); w.Skin(k, 20, 8, 0, Mt.TAU, 0, 0.42f, -0.2f); k.color = Kurenai * 0.85f; k.kind = new V3(5, 0, 0.1f); w.Ita(k, 0, Mt.TAU * 0.999f, 0.10f, 0.27f, 0.25f, 0.4f, 0.3f, Kane, 20, 2); Tetsu(k, 0.4f, 0.4f); for (int j = 0; j < 7; j++) { float a = Deg(-150 + j * 50); k.Ita((u, v) => w.At(a + Deg(-27 + 54 * u), 0.08f, 0.6f) + (w.Out(a, 0.08f) * 0.75f + V3.up * -1) * (v * (6.4f - 1.6f * MathF.Abs(2 * u - 1))), w.Mid(0.1f), 5, 4, 0.45f, 0.4f, 0.15f, 0.3f, Fuchi, true); } });
            for (int s = -1; s <= 1; s += 2) { int q = s; string na = s > 0 ? "右" : "左"; Bu("騎手の" + na + "脚", B.Dou, F.Kabe | F.Kage, k => { var a = new Wa(V3.right).To(6 * q, 68.5f, -1, 4.4f, 4.4f).To(11 * q, 66, 5, 4.2f, 4.4f).To(15.2f * q, 61, 10, 3.6f, 3.8f).To(16.4f * q, 57.5f, 10.4f, 3.4f, 3.5f).To(16.6f * q, 50, 7, 2.9f, 3.1f).To(16.6f * q, 43.5f, 4.6f, 2.3f, 2.4f).To(16.6f * q, 41, 5, 2.2f, 2.6f); Kusa(k, 0.4f); a.Skin(k, 14, 18, 0, Mt.TAU, 0, 1, -0.2f); Tetsu(k, 0.3f, 0.5f); a.Ita(k, Deg(-105), Deg(105), 0.10f, 0.36f, 0.3f, 0.5f, 0.45f, Fuchi, 8, 4, 0.02f, 0, 0.4f); Tetsu(k, 0.6f, 1); a.Ita(k, Deg(-110), Deg(110), 0.36f, 0.56f, 0.6f, 0.6f, 0.4f, Fuchi, 8, 4, 0.02f, 0.02f, 0.7f); Tetsu(k, 0.2f, 0.4f); a.Ita(k, Deg(-125), Deg(125), 0.55f, 0.95f, 0.2f, 0.5f, 0.4f, Fuchi, 8, 5, 0, 0, 0.3f); Gin(k); k.Toge(a.At(0, 0.46f, 1.2f), new V3(0.3f * q, 0.6f, 1), 5, 1, V3.up * 1.4f, 4, 2, 0.7f); var ft = new Wa(V3.right).To(16.6f * q, 40.2f, 2.4f, 1.9f, 1.8f).To(16.6f * q, 39.6f, 6, 2.2f, 2, 2.4f).To(16.6f * q, 38.9f, 10, 1.9f, 1.4f, 2.4f).To(16.6f * q, 38.6f, 13.4f, 0.4f, 0.4f); Tetsu(k, 0.5f, 0.3f); ft.Skin(k, 12, 8); Gin(k); k.Tube(new[] { new V3(16.6f * q, 45.5f, 6.4f), new V3(19.4f * q, 42, 6.6f), new V3(19 * q, 37, 6.8f), new V3(16.6f * q, 36.2f, 6.8f), new V3(14 * q, 37, 6.8f), new V3(13.8f * q, 42, 6.6f), new V3(16.6f * q, 45.5f, 6.4f) }, x => 0.42f, 5, 2, false); }); }
            Fuda("騎手：胸甲を重ねます");
            Bu("胸甲", B.Mune, F.Kabe | F.Kage, k =>
            {
                Kikai(k, 0.6f); w.Skin(k, 22, 14, 0, Mt.TAU, 0.30f, 1, -0.35f); for (int j = 0; j < 5; j++) { Tetsu(k, 0.5f + j * 0.11f, 0.3f); float a = 0.32f + j * 0.095f; w.Ita(k, Deg(-84), Deg(84), a, a + 0.125f, 0.35f, 0.5f, 0.42f, Fuchi, 12, 3, 0.012f, 0, 0.4f); }
                // 前：まん中に稜（りょう）が立ち、下へとがる板を、下から重ねる
                for (int j = 0; j < 3; j++) { Tetsu(k, 0.15f + j * 0.19f, j == 2 ? 1 : 0.35f); int q = j; k.Ita((u, v) => { float x = 2 * u - 1, m = 1 - MathF.Abs(x), t = Mt.Lerp(0.285f + q * 0.075f, 0.42f + q * 0.075f, v) + 0.058f * (1 - m); return w.At(Deg(180 + 84 * x), t, 0.42f + q * 0.08f) + V3.fwd * ((0.9f + 0.42f * q) * m * m); }, new V3(0, 78, -1.5f), 10, 3, 0.55f, 0.42f, 0.18f, 0.35f, Fuchi, true); }
                // 胸の大きな板：左右の面が、まん中の稜で合わさる
                V3 A0 = new V3(0, 88.6f, 7.7f), A1 = new V3(4.3f, 90.6f, 6.0f), A2 = new V3(8.5f, 91.3f, 2.3f), A3 = new V3(9.7f, 86.2f, 2.7f), A4 = new V3(6.0f, 83.2f, 5.6f), A5 = new V3(0, 80.4f, 8.3f), A6 = new V3(0, 89.6f, 4.6f), A7 = new V3(4.2f, 91.2f, 3.6f), A8 = new V3(7.6f, 91.7f, 1.0f), mc = new V3(0, 86, -1.5f);
                Tetsu(k, 0.27f, 0.5f); k.Men(new[] { A0, A1, A4, A5 }, mc, 0.5f, 0.46f, Fuchi, 0.35f); Tetsu(k, 0.63f, 0.2f); k.Men(new[] { A1, A2, A3, A4 }, mc, 0.5f, 0.46f, Fuchi, 0.3f); Tetsu(k, 0.8f); k.Men(new[] { A6, A7, A1, A0 }, mc, 0.3f, 0.3f, Fuchi, 0.05f); k.Men(new[] { A7, A8, A2, A1 }, mc, 0.3f, 0.3f, Fuchi, 0.05f);
            });
            Fuda("騎手：かぶとと、二本の角"); var h = Kabuto;
            // 面の点（右半分。左は鏡）。C 中央の線, S 横
            V3 C0 = new V3(0, 108.1f, 0.6f), C1 = new V3(0, 105.7f, 5.2f), C2 = new V3(0, 100.9f, 8.9f), C3 = new V3(0, 99.9f, 8.5f), C4 = new V3(0, 96.8f, 9.2f), C5 = new V3(0, 92.6f, 6.4f), B0 = new V3(0, 107.6f, -4.0f), B1 = new V3(0, 103.2f, -6.9f), B2 = new V3(0, 97.4f, -6.5f);
            V3 S0 = new V3(3.0f, 106.8f, 0.6f), S1 = new V3(3.1f, 106.3f, -3.4f), S2 = new V3(3.5f, 104.6f, 3.9f), S3 = new V3(5.2f, 103.1f, 1.4f), S4 = new V3(4.9f, 102.4f, -3.4f), S5 = new V3(3.0f, 102.8f, -6.2f), S6 = new V3(4.8f, 97.8f, -3.0f), S7 = new V3(2.8f, 97.0f, -5.8f), S8 = new V3(5.2f, 100.4f, 1.3f), S9 = new V3(4.8f, 95.8f, 1.6f), S10 = new V3(2.7f, 102.3f, 6.3f), S11 = new V3(2.7f, 100.9f, 5.9f), S12 = new V3(3.0f, 96.2f, 5.9f), S13 = new V3(2.0f, 92.9f, 4.6f);
            var kc = new V3(0, 100, -0.5f);
            Bu("かぶと", B.Kabuto, F.Kabe | F.Kage, k =>
            {
                Kikai(k, 0.3f); h.Skin(k, 20, 12, 0, Mt.TAU, 0, 0.97f, -0.35f); void T(float a, float g) { Tetsu(k, a, g); }
                T(0.35f, 0.2f); k.Men(new[] { C0, C1, S2, S0 }, kc, 0.30f, 0.34f, Fuchi, 0.30f); T(0.52f, 0); k.Men(new[] { C1, C2, S10, S2 }, kc, 0.62f, 0.42f, Fuchi, 0.15f); T(0.61f, 0); k.Men(new[] { S2, S10, S3 }, kc, 0.62f, 0.40f, Fuchi, 0.1f);
                T(0.24f, 0.8f); k.Men(new[] { S0, S2, S3, S4, S1 }, kc, 0.28f, 0.36f, Fuchi, 0.35f); T(0.44f, 0); k.Men(new[] { C0, S0, S1, B0 }, kc, 0.26f, 0.30f, Fuchi, 0.3f); T(0.71f, 0.3f); k.Men(new[] { B0, S1, S5, B1 }, kc, 0.26f, 0.3f, Fuchi, 0.3f); T(0.18f, 0); k.Men(new[] { S1, S4, S5 }, kc, 0.26f, 0.3f, Fuchi, 0.2f);
                T(0.83f, 0.6f); k.Men(new[] { B1, S5, S7, B2 }, kc, 0.26f, 0.3f, Fuchi, 0.3f); T(0.29f, 0); k.Men(new[] { S5, S4, S6, S7 }, kc, 0.26f, 0.3f, Fuchi, 0.3f); T(0.57f, 0.3f); k.Men(new[] { S3, S8, S6, S4 }, kc, 0.30f, 0.32f, Fuchi, 0.2f); T(0.13f, 0); k.Men(new[] { S8, S9, S6 }, kc, 0.30f, 0.32f, Fuchi, 0.2f);
                // くちばしの面頬
                T(0.36f, 0.5f); k.Men(new[] { C3, C4, S12, S11 }, kc, 0.45f, 0.40f, Fuchi, 0.12f); T(0.48f, 0); k.Men(new[] { S11, S12, S9, S8 }, kc, 0.40f, 0.40f, Fuchi, 0.2f); T(0.66f, 0.4f); k.Men(new[] { C4, C5, S13, S12 }, kc, 0.30f, 0.36f, Fuchi, 0.15f); T(0.76f, 0); k.Men(new[] { S12, S13, new V3(3.7f, 93.4f, 0.8f), S9 }, kc, 0.26f, 0.34f, Fuchi, 0.15f);
                // ほおに重ねた、反りかえる板と、息の穴
                T(0.9f, 0.7f); k.Men(new[] { S8 + new V3(0.5f, -0.4f, 0.6f), new V3(4.3f, 98.6f, 5.0f), new V3(4.5f, 94.6f, 4.0f), new V3(6.5f, 93.6f, -0.2f), new V3(6.1f, 98.6f, -1.2f) }, kc, 0.55f, 0.40f, Fuchi, 0.25f);
                for (int s = -1; s <= 1; s += 2) for (int j = 0; j < 3; j++) { k.color = Naka * 0.5f; k.kind = new V3(1, 0, 0); V3 a = V3.Lerp(C4, C5, 0.18f + j * 0.2f) + new V3(0.55f * s, 0, -0.2f), b = V3.Lerp(S12, S13, 0.16f + j * 0.2f); b.x *= s; k.Tube(new[] { a + new V3(0, 0, 0.30f), V3.Lerp(a, b, 0.72f) + new V3(0, 0, 0.36f) }, x => 0.13f, 4, 1); }
                // 頂の、とげの冠
                Gin(k); V3[] cr = { new V3(0, 106.6f, 4.2f), new V3(1.9f, 106.5f, 3.2f), new V3(3.2f, 106.0f, 1.0f), new V3(3.5f, 105.7f, -1.6f), new V3(2.6f, 105.9f, -4.2f) }; float[] cl = { 5.6f, 4.5f, 3.9f, 3.4f, 2.9f };
                for (int j = 0; j < 5; j++) for (int s = -1; s <= (j == 0 ? -1 : 1); s += 2) { if (j == 4 && s == -1) continue; var a = cr[j]; a.x *= -s; k.Toge(a, new V3(a.x * 0.10f, 1, a.z * 0.05f), cl[j], 0.95f, new V3(a.x * 0.10f, 0.3f, -0.8f), 4, 3, 0.55f); }
            }, 14);
            Bu("騎手の目", B.Kabuto, F.None, k => { for (int s = -1; s <= 1; s += 2) { k.color = Hikari; k.kind = new V3(10, 1, 1); int q = s; V3 a0 = new V3(0.5f, 101.0f, 8.0f), a1 = new V3(2.7f, 102.0f, 5.7f), a2 = new V3(4.9f, 102.9f, 1.7f), d = new V3(0, -1.15f, -0.1f); k.Patch(8, 1, (u, v) => { var g = u < 0.5f ? V3.Lerp(a0, a1, u * 2) : V3.Lerp(a1, a2, u * 2 - 1); g = g + d * (v * (1 - 0.45f * u)); g.x *= q; return g; }, kc, 5, 1); } });
            Bu("角", B.Kabuto, F.Kabe | F.Kage, k => { for (int s = -1; s <= 1; s += 2) { Gin(k); k.Tube(new[] { new V3(4.6f * s, 103.2f, 0.6f), new V3(7.2f * s, 106.6f, 0.1f), new V3(9.9f * s, 111.4f, -1.2f), new V3(12.2f * s, 117.6f, -2.9f), new V3(13.4f * s, 123.6f, -4.4f) }, x => 1.55f * MathF.Pow(1 - x, 0.75f) + 0.02f, 5, 3, true, 0.62f, V3.fwd); Tetsu(k, 0.4f); k.Tube(new[] { new V3(3.4f * s, 101.8f, 0.7f), new V3(5.7f * s, 104.6f, 0.4f) }, x => 2.0f - 0.35f * x, 8, 1); } });
            Bu("えり当て", B.Mune, F.Kabe | F.Kage, k => { var e = new Wa(V3.right).To(0, 88.6f, -1.2f, 8.2f, 6.6f, 2.3f).To(0, 91.6f, -0.9f, 6.6f, 6.2f, 2.2f).To(0, 94.4f, -0.7f, 5.6f, 6.3f, 2.1f).To(0, 96.6f, -0.9f, 6.2f, 7.2f, 2.1f); for (int j = 0; j < 7; j++) { Tetsu(k, 0.12f * j + 0.05f, j % 3 == 0 ? 0.6f : 0); float a = Deg(j * 51.4f); e.Ita(k, a - Deg(29), a + Deg(29), 0.02f, 0.98f - (j == 3 || j == 4 ? 0.30f : 0), 0.25f + (j % 2) * 0.16f, 0.5f, 0.42f, Fuchi, 4, 5, -0.10f, 0, 0.2f, true); } });
            Fuda("騎手：肩へ流れる、羽の重ね板");
            for (int s = 0; s < 2; s++)
            {
                int s1 = s; float x = s == 0 ? 1 : -1; Bu((s == 0 ? "右" : "左") + "の肩衣", B.Mune, F.Kabe | F.Kage, k =>
                {
                    var c = new V3(x * 7.5f, 83, -1.5f); V3 P(float f, float t, float h) { var q = Kataginu(x, f, t); return q + (q - c).Unit * h; }
                    for (int r = 0; r < 3; r++)
                    {   // 外の列から、内の列へ。内ほど上に重なる
                        float t0 = r == 0 ? 0.50f : r == 1 ? 0.23f : -0.02f, t1 = r == 0 ? 1.06f : r == 1 ? 0.83f : 0.55f, f0 = r == 0 ? -0.80f : r == 1 ? -0.26f : -0.10f, up = 0.10f + 0.42f * r; int n = r == 0 ? 6 : r == 1 ? 4 : 3; float st = r == 0 ? 0.335f : r == 1 ? 0.35f : 0.37f, hw = st * 0.62f;
                        for (int j = 0; j < n; j++)
                        {
                            float fc = f0 + j * st; Tetsu(k, (0.17f + j * 0.31f + r * 0.23f + s1 * 0.4f) % 1f, (j + r) % 3 == 1 ? 0.55f : 0.1f);
                            k.Ita((u, v) => { float g = 2 * u - 1, y = MathF.Max(0, (v - 0.42f) / 0.58f); return P(fc + g * hw * (1 - 0.93f * MathF.Pow(y, 1.5f)), Mt.Lerp(t0, t1, v), up + 0.28f * (1 - MathF.Abs(g)) + 0.45f * v * v); }, c, 4, 4, 0.34f, 0.30f, 0.12f, 0.10f, Fuchi, true);
                            if (r == 1 && fc > (s1 == 0 ? 0.05f : -0.3f)) { Gin(k); var a = P(fc, 0.42f, up + 0.6f); k.Toge(a, (a - c).Unit + new V3(x * 0.55f, 0.1f, 0), 2.7f, 0.62f, V3.up * 0.5f, 4, 2, 0.6f); }
                        }
                    }
                }, 38, k =>
                {   // 当たりは、なめらかな一枚
                    var c = new V3(x * 7.5f, 83, -1.5f); k.Ita((u, v) => { var q = Kataginu(x, Mt.Lerp(-0.98f, 1.10f, u), Mt.Lerp(-0.02f, 1.02f, v)); return q + (q - c).Unit * 0.75f; }, c, 16, 6, 0.3f, 0.3f, 0, 0, Fuchi, true);
                });
            }
            Fuda("騎手：とげの肩当てと腕");
            for (int s = 0; s < 2; s++)
            {
                float x = s == 0 ? 1 : -1; string na = s == 0 ? "右" : "左"; int b = (int)B.UdeR0 + s * 3; var up = new Wa(V3.right).To(10 * x, 91, -1.5f, 3.4f, 3.6f).To(12 * x, 87, -1.8f, 3.3f, 3.4f).To(14 * x, 81, -2.6f, 2.7f, 2.9f).To(15 * x, 77.5f, -3, 2.6f, 2.8f); var fo = new Wa(V3.right).To(15 * x, 77.5f, -3, 2.5f, 2.7f).To(15 * x, 76, 0, 2.7f, 2.9f).To(14.5f * x, 73.5f, 4.5f, 2.4f, 2.5f).To(14 * x, 71.2f, 8.4f, 2, 2);
                int s1 = s; Bu(na + "肩当て", (B)b, F.Kabe | F.Kage, k =>
                {
                    var o = new V3(11.8f * x, 88.6f, -1.5f); for (int j = 0; j < 4; j++) { Tetsu(k, 0.2f + j * 0.21f, j == 1 ? 1 : 0.35f); float a0 = 8 + j * 25, a1 = a0 + 34, r = 5.7f + (3 - j) * 0.28f; int q = j; k.Ita((u, v) => { float p = Deg(-86 + 172 * u), e = Deg(90 - Mt.Lerp(a0 - 16, a1 - 16, v) - 5 * MathF.Abs(2 * u - 1)); return o + new V3(MathF.Cos(p) * MathF.Cos(e) * r * x, MathF.Sin(e) * r * 0.95f, MathF.Sin(p) * MathF.Cos(e) * r * 1.02f); }, o - new V3(x * 1.5f, 1.5f, 0), 10, 3, 0.5f, 0.4f, 0.16f, 0.25f, Fuchi, true); }
                    for (int j = 0; j < 7; j++) { Gin(k); float p = Deg(-72 + j * 24), e = Deg(52 - 8 * (j % 2) * 3); var d = new V3(MathF.Cos(p) * MathF.Cos(e) * x, MathF.Sin(e), MathF.Sin(p) * MathF.Cos(e)); if (s1 == 0 && Yokeru(d)) continue; k.Toge(o + d * 5.9f, d + V3.right * (0.5f * x), 4.6f - (j % 2) * 1.3f, 1.0f, V3.up * 1.0f, 4, 2, 0.6f); }
                });
                Bu(na + "上腕", (B)b, F.Kage | F.Kabe, k => { Kusa(k, 0.2f); up.Skin(k, 12, 8, 0, Mt.TAU, 0, 1, 0); Tetsu(k, 0.5f, 0.6f); up.Ita(k, Deg(-140), Deg(140), 0.36f, 0.86f, 0.2f, 0.45f, 0.35f, Fuchi, 8, 3, 0, 0, 0.3f); });
                Bu(na + "前腕", (B)b + 1, F.Kage | F.Kabe, k => { Kikai(k, 0.2f); fo.Skin(k, 12, 8, 0, Mt.TAU, 0, 1, -0.1f); Tetsu(k, 0.7f, 0.8f); fo.Ita(k, Deg(-150), Deg(150), 0.22f, 0.94f, 0.25f, 0.5f, 0.4f, Fuchi, 10, 4, 0, 0, 0.4f); Tetsu(k, 0.3f, 0.4f); Maru(k, new V3(17.4f * x, 77.4f, -3), V3.right * x, 2.5f, 0.9f); Gin(k); k.Toge(new V3(16 * x, 77.6f, -5), new V3(0.4f * x, 0.2f, -1), 5.4f, 1.1f, V3.up * 1.6f, 4, 2, 0.7f); });
                Bu(na + "手", (B)b + 2, F.Kage | F.Kabe, k => { Tetsu(k, 0.9f, 0.3f); var c = new V3(14 * x, 71, 9.6f); k.Box(c, new V3(1.7f, 1.5f, 1.8f), Q4.id, 0.5f); for (int j = 0; j < 4; j++) { float yy = 69.6f + j * 0.95f; Tetsu(k, 0.1f * j, 0.2f); k.Tube(new[] { new V3(12.9f * x, yy, 10.6f), new V3(13.1f * x, yy, 12.5f), new V3(14.8f * x, yy, 12.7f), new V3(15.6f * x, yy, 11.2f) }, t => 0.56f - 0.1f * t, 6, 2); } Gin(k); for (int j = 0; j < 3; j++) k.Toge(c + new V3((j - 1) * 1.0f, 1.4f, 0.6f), new V3(0, 0.8f, 0.6f), 1.6f, 0.4f, V3.zero, 4, 1); });
            }
            Fuda("外套：裂けた紅い布（肩へ登る道）");
            B[] mb = { B.Man1, B.Man2, B.Man3 }; for (int j = 0; j < 3; j++) { int i = j; Bu("外套_" + (j + 1), mb[j], F.Tsukamu | F.Kage | F.Nuno, k => { k.color = i == 2 ? Kurenai * 0.62f : Kurenai * 0.72f; k.kind = new V3(11, 0.3f, 0.55f); k.Patch(20, 8, (u, v) => Manto(u, (i + v) / 3f), null, 26, 14, true); k.color = Murasaki * 0.6f; k.kind = new V3(11, 0, 0.25f); k.Patch(20, 8, (u, v) => { var q = Manto(u, (i + v) / 3f); return q + new V3(0, -0.12f, 0.22f); }, null, 26, 14); for (int q = 0; q < k.p.Count; q++) { float w = Mt.Sat((92 - k.p[q].y) / 34f); k.e[q] = w * w * 1.6f; k.v[q] += i * 14; } }, 60); }
        }
        /// <summary>肩衣（かたぎぬ）の面。x 右 1・左 -1、f 後ろ -1 〜 前 1、t 首 0 〜 肩 1</summary>
        public static V3 Kataginu(float x, float f, float t)
        {
            float a = Deg(78 * f), s = MathF.Sin(a), c = MathF.Max(0.02f, MathF.Cos(a)); var n = new V3(x * (1.2f + 4.9f * c), 94.1f - 1.8f * s * s, -0.8f + 6.9f * s); var o = new V3(x * (8.4f + 4.0f * MathF.Pow(c, 0.6f)), 93.4f - 6.4f * MathF.Pow(MathF.Abs(s), 1.7f), -1.5f + 6.6f * s); return V3.Lerp(n, o, t) + V3.up * (0.35f * MathF.Sin(Mt.PI * Mt.Sat(t)));
        }
        /// <summary>外套の面。u 左から右、v 肩から裾</summary>
        public static V3 Manto(float u, float v)
        {
            float x = (u * 2 - 1), half = 8.0f + 8.0f * v - 3.0f * v * v; V3 a = v < 0.333f ? V3.Lerp(new V3(0, 92, -6.4f), new V3(0, 79, -12), v * 3) : v < 0.667f ? V3.Lerp(new V3(0, 79, -12), new V3(0, 68.6f, -23), v * 3 - 1) : V3.Lerp(new V3(0, 68.6f, -23), new V3(0, 63.5f, -44), v * 3 - 2);
            float ax = MathF.Abs(x), fold = MathF.Sin(x * 13 + v * 2.5f) * (0.30f + 0.95f * v), rip = v > 0.84f ? (v - 0.84f) / 0.16f * 8f * (0.5f + 0.5f * MathF.Sin(u * 47 + 1.3f)) * (0.5f + 0.5f * MathF.Sin(u * 23)) : 0, dr = MathF.Pow(ax, 2.2f) * (2.0f + 17.0f * v * v); return a + new V3(x * half + MathF.Sign(x) * 0.12f * dr, fold * 0.45f - dr, -fold * 0.7f + rip + 0.10f * dr);
        }

        // ---------- 6. 槍と盾 ----------
        void Buki()
        {
            Fuda("槍：長さ八十四メートル"); var h = Rest[(int)B.Yari]; V3 g = h + new V3(0, 0, 2.6f);
            // 槍は、手の中で立てて作る（骨の向き：+y が穂先）
            Bu("槍_柄", B.Yari, F.Kabe | F.Kage, k => { Kikai(k, 0.4f); k.color = new C4(0.16f, 0.12f, 0.18f); k.Tube(new[] { g - V3.up * 24, g - V3.up * 6, g + V3.up * 18, g + V3.up * 46 }, x => x < 0.02f ? 0.8f : 1.35f - 0.35f * x, 10, 6); for (int j = 0; j < 12; j++) { Gin(k); float y = -21 + j * 5.4f; if (MathF.Abs(y) < 3.5f) continue; k.Tube(new[] { g + V3.up * (y - 0.35f), g + V3.up * (y + 0.35f) }, x => 1.72f - 0.026f * j, 10, 1); } Gin(k); k.Toge(g - V3.up * 23.6f, V3.up * -1, 4.6f, 1.1f, V3.zero, 6, 2); });
            Bu("槍_つば", B.Yari, F.Kabe | F.Kage, k => { var w = new Wa(V3.right).To(g + V3.up * 3.2f, 4.4f, 4.4f).To(g + V3.up * 5, 3.7f, 3.7f).To(g + V3.up * 8.5f, 2.2f, 2.2f).To(g + V3.up * 13, 1.4f, 1.4f); Tetsu(k, 0.3f, 0.8f); w.Ita(k, 0, Mt.TAU * 0.999f, 0, 1, 0, 0.4f, 0.4f, Kane, 18, 6, 0, 0, 0, true); });
            Bu("槍_穂先", B.Yari, F.Kabe | F.Kage, k => { Gin(k); var o = g + V3.up * 45; k.Tube(new[] { o, o + V3.up * 3.2f, o + V3.up * 8, o + V3.up * 17 }, x => x < 0.2f ? 1.1f + x * 9 : 2.9f * MathF.Pow(MathF.Max(0, 1.02f - x) / 0.82f, 0.9f), 4, 5, true, 0.36f, V3.right); Tetsu(k, 0.4f, 1); for (int s = -1; s <= 1; s += 2) k.Toge(o + V3.up * 2.4f, new V3(s, -0.15f, 0), 5.2f, 1.1f, V3.up * 3.4f, 4, 3, 0.45f); });
            Bu("槍_光", B.Yari, F.None, k => { Hika(k); var o = g + V3.up * 45; k.Tube(new[] { o + V3.up * 3, o + V3.up * 8, o + V3.up * 15 }, x => 0.62f * (1 - x) + 0.05f, 4, 3, true, 1.55f, V3.right); });
            Bu("槍_旗", B.Hata, F.Tsukamu | F.Kage | F.Nuno, k => { k.color = Kurenai * 0.8f; k.kind = new V3(11, 0.5f, 0.8f); Func<float, float, V3> f = (u, v) => { float rip = u > 0.8f ? (u - 0.8f) / 0.2f * 3.4f * (0.5f + 0.5f * MathF.Sin(v * 31)) : 0; return g + new V3(0.7f * MathF.Sin(u * 7 + v * 2) * u, 40 - 15 * v - 2.4f * u, -1.3f - 17 * u + rip); }; k.Patch(14, 10, f, null, 17, 15); k.Patch(14, 10, (u, v) => f(u, v) - V3.right * 0.12f, null, 17, 15, true); for (int q = 0; q < k.p.Count; q++) k.e[q] = Mt.Sat(-(k.p[q].z - g.z) / 18f) * 1.2f; Mon(k, g + new V3(0.9f, 32, -8), V3.right, V3.up, 5.4f, 0.8f); Mon(k, g + new V3(-0.9f, 32, -8), V3.right * -1, V3.up, 5.4f, 0.8f); }, 60);
            Fuda("盾：紋章を掲げます"); var c = Rest[(int)B.Tate] + new V3(-3.4f, 0, 2);
            Bu("盾", B.Tate, F.Kabe | F.Kage, k => { Tetsu(k, 0.55f, 1); k.Ita((u, v) => { float x = u * 2 - 1, y = 1 - v; float half = 10.6f * (v < 0.45f ? 1 - 0.10f * (0.45f - v) : MathF.Pow(MathF.Max(0.0f, 1 - MathF.Pow((v - 0.45f) / 0.56f, 1.9f)), 0.75f)); half = MathF.Max(half, 0.15f); float top = 1.6f * MathF.Cos(x * PI * 0.5f) * (1 - v); return c + new V3(3.2f * x * x * half / 10.6f - 1.2f * MathF.Sin(v * PI), 14 + top - 34 * v, x * half); }, c + V3.right * 8, 12, 12, 0.9f, 1.15f, 0.35f, 0.4f, Fuchi, true); Mon(k, c + new V3(-2.75f, 2.0f, 0), V3.right * -1, V3.up, 7.4f); Gin(k); for (int j = 0; j < 4; j++) k.Box(c + new V3(-1.6f, 11.5f - j * 7.2f, (j < 3 ? 8.2f : 3.2f)), new V3(0.8f, 0.5f, 0.5f), Q4.id, 0.2f); });
            Fuda("灯を入れます");
        }

        // ---------- 小さな道具 ----------
        /// <summary>紋の板：塗りの側で、帝国の紋を光らせる（uv = -1〜1）</summary>
        static void Mon(Kata k, V3 o, V3 n, V3 y, float r, float bright = 1) { if (k.ata) return; var x = V3.Cross(n, y); k.color = Hikari; k.kind = new V3(7, bright, 0); k.edge = 9; int a = k.Point(o - x * r - y * r, -1, -1), b = k.Point(o + x * r - y * r, 1, -1), c = k.Point(o + x * r + y * r, 1, 1), d = k.Point(o - x * r + y * r, -1, 1); k.Quad(a, d, c, b); }
        static void Fusa(Kata k, int n, Func<float, V3> at, Func<float, V3> dir, float len, float r, float a0, float a1, int row) { for (int q = 0; q < row; q++) for (int i = 0; i < n; i++) { float a = Mt.Lerp(a0, a1, (i + 0.5f * q) / (n - 0.5f)); var d = dir(a); float l = len * (0.8f + 0.25f * MathF.Sin(i * 2.7f + q)) * (1 - q * 0.22f); k.Toge(at(a) + V3.up * (q * 1.2f), d, l, r, new V3(d.x, 0, d.z) * -0.9f, 4, 3, 0.8f); } }
        static void Piston(Kata k, V3 a, V3 b, float r) { if (k.ata) return; var m = V3.Lerp(a, b, 0.55f); k.color = Naka * 1.5f; k.Tube(new[] { a, m }, x => r, 8, 1); k.color = Fuchi * 0.9f; k.Tube(new[] { m, b }, x => r * 0.6f, 8, 1); k.color = Naka; }
        static void Ring(Kata k, Wa w, float t, float a0, float a1, float r, float off) { if (k.ata) return; var q = new V3[13]; for (int i = 0; i <= 12; i++) q[i] = w.At(Mt.Lerp(a0, a1, i / 12f), t, off); k.color = Naka * 1.7f; k.Tube(q, x => r, 6, 1, false); k.color = Naka; }
        /// <summary>丸い金具（関節のふた）</summary>
        static void Maru(Kata k, V3 o, V3 ax, float r, float h) { if (k.ata) return; var u = V3.Cross(MathF.Abs(ax.y) > 0.9f ? V3.fwd : V3.up, ax).Unit; var w = V3.Cross(ax, u); V3 P(float a, float q, float e) { return o + (u * MathF.Cos(a) + w * MathF.Sin(a)) * q + ax * e; } var c = k.color; float[,] pr = { { r, -h }, { r, h * 0.6f }, { r * 0.82f, h }, { r * 0.74f, h }, { r * 0.70f, h * 0.7f }, { r * 0.34f, h * 0.7f }, { r * 0.28f, h * 1.25f }, { 0.01f, h * 1.35f } }; for (int j = 0; j < 7; j++) { int q = j; k.color = j == 1 || j == 2 ? Fuchi : c; k.Patch(16, 1, (a, b) => P(a * Mt.TAU, Mt.Lerp(pr[q, 0], pr[q + 1, 0], b), Mt.Lerp(pr[q, 1], pr[q + 1, 1], b)), null, r * 6, 1, V3.Dot(V3.Cross(u, w), ax) > 0); } k.color = c; }
        static void Gear(Kata k, V3 o, V3 ax, float r, float width, int teeth) { var u = V3.Cross(MathF.Abs(ax.y) > 0.9f ? V3.fwd : V3.up, ax).Unit; var w = V3.Cross(ax, u); int from = k.t.Count; k.color = Naka * 1.6f; k.Patch(teeth * 4, 1, (a, b) => { int i = (int)MathF.Round(a * teeth * 4); float q = r * ((i % 4) < 2 ? 1.07f : 0.92f), g = a * Mt.TAU; return o + (u * MathF.Cos(g) + w * MathF.Sin(g)) * q + ax * ((b - 0.5f) * width); }, o, r * 6, width); for (int s = -1; s <= 1; s += 2) { int c = k.Point(o + ax * (s * width * 0.5f), 0, 0), m = k.p.Count; for (int i = 0; i <= teeth * 4; i++) { float q = r * ((i % 4) < 2 ? 1.07f : 0.92f), g = (float)i / (teeth * 4) * Mt.TAU; k.Point(o + (u * MathF.Cos(g) + w * MathF.Sin(g)) * q + ax * (s * width * 0.5f), q, g); } bool f = V3.Dot(V3.Cross(u, w), ax) * s > 0; for (int i = 0; i < teeth * 4; i++) if (f) k.Tri(c, m + i, m + i + 1); else k.Tri(c, m + i + 1, m + i); } k.color = Naka; }
    }
}
