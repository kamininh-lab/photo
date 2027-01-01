using System;

namespace Saiten
{
    /// <summary>与論の西の浜。+z が東（町の方）、-z が沖。海の底は平らな浅瀬（高さ 0）、水面は SUI。単位は m</summary>
    public static class Shima
    {
        public const float SUI = 0.32f, HAMA = 176, MACHI = 214;
        /// <summary>あの窓：浜ぞいの道の、海を向いた家の窓（場所と向き）。始まりの場面で消え、夜明け前に一度だけともる。町を組む時に決まる</summary>
        public static V3 MADO = new V3(12, 3.4f, 212), MADO_N = new V3(0, 0, -1); static float madoD; static int madoI, madoJ;
        static readonly C4 Suna = new C4(0.86f, 0.83f, 0.78f), Iwa = new C4(0.40f, 0.39f, 0.42f), Ha = new C4(0.13f, 0.24f, 0.20f), Miki = new C4(0.26f, 0.20f, 0.19f), Akari = new C4(1.0f, 0.78f, 0.46f);
        static float N(float x, float y) { float a = MathF.Sin(x * 0.7f + 1.3f) + MathF.Sin(y * 0.9f + x * 0.31f) + 0.6f * MathF.Sin(x * 1.9f - y * 1.3f + 2); return a / 2.6f; }
        /// <summary>陸の高さ（浜より東）</summary>
        public static float Take(float x, float z) { if (z < HAMA - 40) return 0; float u = z - HAMA - 6 * N(x * 0.045f, 3); if (u <= 0) return 0; float h = u < 26 ? u * 0.10f : 2.6f + (u - 26) * 0.045f; if (h > 9) h = 9 + (h - 9) * 0.35f; return h + 0.35f * N(x * 0.11f, z * 0.09f) * Mt.Sat(u * 0.05f) + 16 * Mt.Step(120, 420, u) * (0.6f + 0.4f * N(x * 0.008f, 5)); }

        /// <summary>陸の形。海の岩、砂浜、木、家と灯</summary>
        public static Kata Riku()
        {
            var k = new Kata(); var r = new Rnd(40); k.color = Suna; k.kind = new V3(0, 0, 0);
            // 砂と陸
            k.Patch(90, 26, (u, v) => { float x = (u - 0.5f) * 1500, z = HAMA - 14 + (v * v * 0.8f + v * 0.2f) * 620; return new V3(x, Take(x, z), z); }, new V3(0, -400, 300), 1500, 600); for (int i = 0; i < k.p.Count; i++) { float g = Mt.Step(2.2f, 3.4f, k.p[i].y + 0.6f * N(k.p[i].x * 0.13f, k.p[i].z * 0.1f)); k.c[i] = C4.Mix(Suna, new C4(0.17f, 0.27f, 0.21f), g); }
            // 浅瀬のサンゴ岩：足場にも、隠れ場にもなる
            for (int i = 0; i < 46; i++) { float a = r.R(0, Mt.TAU), d = 46 + 150 * MathF.Sqrt(r.F), x = MathF.Sin(a) * d * 1.5f, z = MathF.Cos(a) * d * 0.8f + 14; if (z > 168) continue; Iwao(k, new V3(x, -0.5f, z), r.R(1.4f, 4.6f), r.R(0.9f, 2.6f), ref r); }
            for (int s = -1; s <= 1; s += 2) for (int i = 0; i < 9; i++) Iwao(k, new V3(s * (250 + i * 26 + r.R(-9, 9)), -1, 150 - i * 17 + r.R(-12, 12)), r.R(9, 20), r.R(6, 13), ref r);
            // 海ぞいの木（アダンやモクマオウのかたまり）
            var hr = new Rnd(71); for (int i = 0; i < 120; i++) { float x = r.R(-420, 420), z = HAMA + 27 + r.R(0, 16) + 6 * N(x * 0.045f, 3); Ki(k, new V3(x, Take(x, z) - 0.2f, z), r.R(2.6f, 5.4f), ref r, ref hr, MathF.Abs(x) < 150); }
            // 町：低い家が、道にそって集まる。家のまわりは、白い庭と、風よけの木
            var ie = new System.Collections.Generic.List<V3>(); madoD = 1e9f; for (int i = 0; i < 2400 && ie.Count < 250; i++)
            {
                float s = r.P(0.5f) ? 1 : -1, x, z, yaw; if (r.P(0.58f)) { float q = 38 + 250 * MathF.Pow(r.F, 1.35f); x = Tate(r.I(7) - 3, HAMA + q) + s * r.R(10.5f, 14); z = Oku(x, q); yaw = s > 0 ? -Mt.PI / 2 : Mt.PI / 2; } else { int j = r.I(3); if (j == 0) s = 1; x = r.R(-335, 335); z = Oku(x, YOKO[j] + s * r.R(10.5f, 13)); yaw = s > 0 ? Mt.PI : 0; }
                float mura = 0.16f + MathF.Exp(-(x + 120) * (x + 120) / 7000) + 0.9f * MathF.Exp(-(x - 150) * (x - 150) / 6000); if (!r.P(mura) || Michi(x, z) < 8.5f) continue; bool ku = false; foreach (var e in ie) if ((e - new V3(x, 0, z)).Flat < 15.5f) ku = true; if (ku) continue; ie.Add(new V3(x, 0, z)); bool taka = r.P(0.14f); Ie(k, new V3(x, Take(x, z) - 0.3f, z), yaw + r.R(-0.07f, 0.07f), r.R(4.0f, 6.4f), taka ? r.R(5.6f, 8.4f) : r.R(2.7f, 3.5f), r.R(3.4f, 4.8f), ref r);
                if (r.P(0.72f)) { var u = V3.Dir(yaw + Mt.PI + r.R(-0.9f, 0.9f)) * r.R(6.5f, 8.5f); Shige(k, new V3(x + u.x, Take(x + u.x, z + u.z), z + u.z), r.R(1.7f, 3.0f), ref r); if (r.P(0.5f)) { u = V3.Dir(yaw + Mt.PI + r.R(-1.3f, 1.3f)) * r.R(7, 9); Shige(k, new V3(x + u.x, Take(x + u.x, z + u.z), z + u.z), r.R(1.4f, 2.4f), ref r); } }
            }
            // 畑のさかいの木と、遠い家の灯
            for (int i = 0; i < 90; i++) { float q = 60 + 420 * r.F, x = r.R(-560, 560), z = Oku(x, q); if (Michi(x, z) < 7) continue; Shige(k, new V3(x, Take(x, z), z), r.R(1.8f, 4.4f), ref r); } for (int i = 0; i < 110; i++) { float a = r.R(-640, 640), q = r.R(230, 560), z = Oku(a, q); k.kind = new V3(4, r.R(0.7f, 1.5f), r.F); k.color = C4.Mix(Akari, new C4(1, 0.92f, 0.76f), r.F); k.Box(new V3(a, Take(a, z) + 1.6f, z), new V3(0.8f, 0.6f, 0.8f), Q4.id); }
            for (int i = 0; i < 26; i++) { float x = -325 + i * 26, z = Oku(x, 24); Tou(k, new V3(x, Take(x, z), z), 0); }
            for (int l = -3; l <= 3; l++) for (int j = 0; j < 6; j++) { float q = 52 + j * 40, x = Tate(l, HAMA + q) + 3; float z = Oku(x, q); x = Tate(l, z) + 3; Tou(k, new V3(x, Take(x, z), z), Mt.PI / 2); }
            for (int i = madoI; i < madoJ; i++) { k.k[i] = new V3(4, 1.5f, -1); k.c[i] = Akari; } k.Finish(34); return k;      // あの窓は、種 -1（自分だけの灯。町の灯とは別に、ともる）
        }
        // ---------- 道：海ぞいの道、町を横ぎる道、内がわへ入る道。陸の塗り（Umi.hlsl の Machi）も、同じ式 ----------
        static readonly float[] YOKO = { 24, 82, 150, 240 }; const float DOU = 104;
        /// <summary>浜の線から q m 入った所の z</summary>
        static float Oku(float x, float q) { return HAMA + q + 6 * N(x * 0.045f, 3); }
        /// <summary>内がわへ入る道 l の x</summary>
        static float Tate(int l, float z) { return DOU * (l + 0.25f) - 9 * MathF.Sin(z * 0.013f + 1); }
        /// <summary>いちばん近い道までの長さ</summary>
        static float Michi(float x, float z) { float q = z - Oku(x, 0), m = x + 9 * MathF.Sin(z * 0.013f + 1), u = m / DOU + 0.25f; float d = MathF.Abs(u - MathF.Floor(u) - 0.5f) * DOU; foreach (var y in YOKO) d = MathF.Min(d, MathF.Abs(q - y)); return d; }
        /// <summary>高い所から見る、小さな木のしげみ</summary>
        static void Shige(Kata k, V3 o, float w, ref Rnd r) { k.color = Ha * r.R(0.7f, 1.35f); k.kind = new V3(2, 0, r.F); float q = r.R(0, 50); k.Patch(7, 4, (u, v) => { float a = u * Mt.TAU, e = -0.5f + v * 2.06f, m = 1 + 0.24f * N(a * 2 + q, v * 6 + q); return o + new V3(MathF.Cos(a) * MathF.Cos(e) * w * m, w * 0.55f + MathF.Sin(e) * w * 0.95f * m, MathF.Sin(a) * MathF.Cos(e) * w * m); }, o + V3.up * w * 0.5f, w * 6, w * 3); }
        static void Iwao(Kata k, V3 o, float w, float h, ref Rnd r) { k.color = Iwa * r.R(0.8f, 1.15f); float s = r.F; k.kind = new V3(1, 0, s); float q = r.R(0, 99); k.Patch(11, 6, (u, v) => { float a = u * Mt.TAU, e = v * 1.52f, m = 1 + 0.26f * N(MathF.Cos(a) * 2.2f + q, MathF.Sin(a) * 2.2f + v * 3 + q); return o + new V3(MathF.Cos(a) * MathF.Cos(e) * w * m, (0.25f + MathF.Pow(MathF.Sin(e), 0.6f)) * h * (0.85f + 0.15f * m) - (v < 0.01f ? h * 0.6f : 0), MathF.Sin(a) * MathF.Cos(e) * w * m); }, o, w * 6, h * 2); }
        static void Ki(Kata k, V3 o, float h, ref Rnd r, ref Rnd hr, bool chikai) { k.color = Miki; k.kind = new V3(2, 0, r.F); k.Tube(new[] { o, o + new V3(r.R(-0.5f, 0.5f), h * 0.6f, 0) }, x => 0.22f - 0.08f * x, 5, 1, false); int n = 2 + r.I(2); for (int i = 0; i < n; i++) { k.color = Ha * r.R(0.75f, 1.3f); var c = o + new V3(r.R(-1.6f, 1.6f), h * r.R(0.6f, 0.95f), r.R(-1.2f, 1.2f)); float w = r.R(1.4f, 2.8f), q = r.R(0, 50); k.Patch(8, 5, (u, v) => { float a = u * Mt.TAU, e = (v - 0.5f) * 3.1f, m = 1 + 0.22f * N(a * 2 + q, v * 7); return c + new V3(MathF.Cos(a) * MathF.Cos(e) * w * m, MathF.Sin(e) * w * 0.72f * m, MathF.Sin(a) * MathF.Cos(e) * w * m); }, c, w * 6, w * 3); if (chikai) Adan(k, c, w, ref hr); } }
        /// <summary>アダンの葉：剣のように長い葉が、枝先から放射に開いて、先が垂れる（人のうしろに見える、浜ぞいの木だけ）</summary>
        static void Adan(Kata k, V3 c, float w, ref Rnd r)
        {
            for (int j = 0; j < 5; j++)
            {
                float a = r.R(0, Mt.TAU), el = r.R(-0.25f, 1.25f); var d = new V3(MathF.Cos(a) * MathF.Cos(el), MathF.Sin(el), MathF.Sin(a) * MathF.Cos(el)); var b = c + new V3(d.x * w * 0.88f, d.y * w * 0.64f, d.z * w * 0.88f); var X = V3.Cross(d, MathF.Abs(d.y) > 0.9f ? V3.right : V3.up).Unit; var Y = V3.Cross(X, d); k.color = Ha * r.R(1.0f, 1.75f); k.kind = new V3(2, 0, r.F);
                for (int i = 0; i < 9; i++)
                {
                    float t = (i + r.R(-0.3f, 0.3f)) * Mt.TAU / 9, len = r.R(0.62f, 1.05f) * (0.45f + 0.32f * w); var q = (d * r.R(0.30f, 0.95f) + X * MathF.Cos(t) + Y * MathF.Sin(t)).Unit; var s = V3.Cross(q, d).Unit * (0.045f + 0.014f * w); var m = b + q * (len * 0.56f) + V3.up * (0.08f * len); var e = b + q * len - V3.up * (0.24f * len);
                    for (int f = 0; f < 2; f++) { var S = f == 0 ? s : -s; int o = k.Point(b - S * 0.6f, 0, 0); k.Point(b + S * 0.6f, 0.1f, 0); k.Point(m + S, 0.1f, 0.6f); k.Point(m - S, 0, 0.6f); k.Point(e, 0.05f, 1.1f); k.Quad(o, o + 1, o + 2, o + 3); k.Tri(o + 3, o + 2, o + 4); }
                }
            }
        }
        /// <summary>家。yaw = 玄関の向き。白い庭と、灯のもれる窓がつく</summary>
        static void Ie(Kata k, V3 o, float yaw, float w, float h, float d, ref Rnd r)
        {
            float t = r.F; var g = Q4.Yaw(yaw); V3 L(float x, float y, float z) { return o + g * new V3(x, y, z); } int f;
            // 庭：サンゴの砂。窓の灯が、手前へこぼれる
            { float a = w / 2 + 3.6f, b = d / 2 + 4.6f; k.color = new C4(0.60f, 0.58f, 0.55f); int[] q = new int[6]; for (int i = 0; i < 6; i++) { var p = L((i % 2 * 2 - 1) * a, 0, i / 2 == 0 ? -b : i / 2 == 1 ? d / 2 : b); p.y = Take(p.x, p.z) + 0.16f; k.kind = new V3(6, i / 2 == 1 ? 0.55f : 0, 0); q[i] = k.Point(p, i % 2, i / 2); } f = k.t.Count; k.Tri(q[0], q[2], q[1]); k.Tri(q[1], q[2], q[3]); k.Tri(q[2], q[4], q[3]); k.Tri(q[3], q[4], q[5]); k.Outward(f, o - V3.up * 60); }
            k.kind = new V3(3, 0, t); k.color = C4.Mix(new C4(0.56f, 0.57f, 0.62f), new C4(0.70f, 0.64f, 0.56f), t); k.Box(o + V3.up * (h / 2), new V3(w / 2 + 0.6f, h / 2, d / 2 + 0.6f), g); k.kind = new V3(5, 0, t); float ya = r.F; k.color = ya < 0.42f ? new C4(0.44f, 0.19f, 0.16f) : ya < 0.8f ? new C4(0.27f, 0.30f, 0.37f) : new C4(0.42f, 0.43f, 0.46f); if (h < 5) { V3 a = L(-w / 2 - 1.2f, h, -d / 2 - 1.2f), b = L(w / 2 + 1.2f, h, -d / 2 - 1.2f), c = L(w / 2 + 1.2f, h, d / 2 + 1.2f), q = L(-w / 2 - 1.2f, h, d / 2 + 1.2f), p0 = L(-w / 4, h + 1.35f, 0), p1 = L(w / 4, h + 1.35f, 0); f = k.t.Count; void T(V3 x, V3 y, V3 z) { k.Tri(k.Point(x, 0, 0), k.Point(y, 1, 0), k.Point(z, 1, 1)); } T(a, p0, b); T(b, p0, p1); T(b, p1, c); T(c, p1, q); T(q, p1, p0); T(q, p0, a); k.Outward(f, o); } else k.Box(o + V3.up * (h + 0.2f), new V3(w / 2 + 0.8f, 0.2f, d / 2 + 0.8f), g);
            // 窓：玄関の側と、横。灯のある家と、もう寝ている家
            bool oki = r.P(0.74f); int fl = Math.Max(1, (int)(h / 2.8f)); for (int j = 0; j < fl; j++) for (int i = 0; i < 4; i++) { if (i > 1 && !r.P(0.6f)) continue; bool on = oki && r.P(0.78f); k.kind = new V3(4, on ? r.R(0.95f, 1.55f) : 0.12f, r.F); k.color = on ? C4.Mix(Akari, new C4(1, 0.92f, 0.76f), r.F) : new C4(0.25f, 0.32f, 0.5f); float y = 1.5f + j * 2.7f; if (i < 2) { var m = L((i - 0.5f) * w * 0.58f, y, d / 2 + 0.62f); int k0 = k.p.Count; k.Box(m, new V3(0.78f, 0.62f, 0.04f), g); var mn = g * V3.fwd; float dd = MathF.Abs(m.x + 35) + (m.z > 222 || mn.z > -0.9f ? 999 : 0); if (dd < madoD) { madoD = dd; madoI = k0; madoJ = k.p.Count; MADO = m + mn * 0.06f; MADO_N = mn; } } else k.Box(L((i * 2 - 5) * (w / 2 + 0.62f), y, 0.3f), new V3(0.04f, 0.55f, 0.7f), g); }
        }
        /// <summary>道の街灯。yaw = 腕ののびる向き（0 で海の方）</summary>
        static void Tou(Kata k, V3 o, float yaw) { var g = Q4.Yaw(yaw); k.color = new C4(0.34f, 0.36f, 0.42f); k.kind = new V3(3, 0, 0); k.Tube(new[] { o, o + V3.up * 5.2f, o + g * new V3(0, 5.6f, -1.1f) }, x => 0.10f, 4, 1); k.color = new C4(1.0f, 0.90f, 0.70f); k.kind = new V3(4, 1.7f, 0); k.Box(o + g * new V3(0, 5.5f, -1.2f), new V3(0.34f, 0.09f, 0.34f), g); }
        /// <summary>海の面（遠くまで）。足もとは細かく、遠くはあらく</summary>
        public static Kata Umi() { var k = new Kata(); k.color = C4.white; k.Patch(40, 40, (u, v) => { float a = u * 2 - 1, b = v * 2 - 1; float x = a * (300 + 2700 * a * a), z = b * (300 + 2700 * b * b); return new V3(x, SUI, MathF.Min(z, HAMA + 24)); }, new V3(0, -1000, 0), 1, 1); k.Finish(80); return k; }
        /// <summary>空の丸天井（目のまわりに、いつも置く）</summary>
        public static Kata Sora() { var k = new Kata(); k.color = C4.white; k.Patch(24, 12, (u, v) => { float a = u * Mt.TAU, e = (v - 0.5f) * Mt.PI; return new V3(MathF.Sin(a) * MathF.Cos(e), MathF.Sin(e), MathF.Cos(a) * MathF.Cos(e)) * 900; }, V3.zero); k.Turn(); k.Finish(80); return k; }
    }
}
