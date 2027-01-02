// この 1 こまに何をどの順で描くか。Unity（Gamen.cs）とクラウドの下見は、ここに並んだとおりに描くだけ
using System;
using System.Collections.Generic;

namespace Hama
{
    public sealed class Kami3 { public string na; public int w, h, fmt, ms, fuka; public Kami3(string na, int w, int h, int fmt = 0, int ms = 1, int fuka = 0) { this.na = na; this.w = Math.Max(2, w); this.h = Math.Max(2, h); this.fmt = fmt; this.ms = ms; this.fuka = fuka; } }   // fmt 0 = 8 ビット、1 = 半精度
    public sealed class Kaki { public Kata m; public string sh, pass; public string[] tex; public float[] sz; }      // m = null なら画面いっぱい。tex = {名前, 紙, 名前, 紙…}
    public sealed class Dan { public Kami3 to; public bool kesu; public float[] iro; public readonly List<Kaki> k = new List<Kaki>(); }      // to = null なら画面

    public static class Koma
    {
        public const int TOMO = 14; public static readonly Dictionary<string, float[]> U = new Dictionary<string, float[]>(); public static readonly List<Dan> D = new List<Dan>(); public static int W = 1280, H = 720, ms = 4, kagew = 1536;
        public static readonly Kata hito = new Kata("hito", true), utusi = new Kata("utusi", true), hikari = new Kata("hikari", true), ji = new Kata("ji", true, 32768);
        // カメラ：(cx, cy, cz) を見る。pitch = 見おろす角、kyo = はなれる長さ、fov = 縦の画角
        public static float cx, cy, cz, pitch = .24f, kyo = 14, fov = 30, yaw, boke0 = 3.2f, boke1 = 5, bokeK = .055f, bokeR = 9, jikan, rosyutu = 1, afure = 1, iroduki = 1.08f, maku = 1, yx, yy, yoko = 1; static float kyoM = 1; public static float[] gm = { 1, 1, 1, 0 };
        public static V3 me, mae, migi, ue; static float fx, fy;
        // 明かり
        public struct Tomo { public V3 p; public float r, k, cr, cg, cb; } public static readonly List<Tomo> tomo = new List<Tomo>();
        public static void Tomosu(V3 p, float r, int rgb, float tuyo, float k = .22f) { var c = E.C(rgb); Func<uint, float> f = v => { float a = (v & 255) / 255f; return a * a * tuyo; }; tomo.Add(new Tomo { p = p, r = r, k = k, cr = f(c), cg = f(c >> 8), cb = f(c >> 16) }); }
        public static float umi = -.3f, nami = .07f, ookii, nure, teikoku = 1;      // 海の高さ、波の高さ、大波の泡、ぬれた砂の高さ
        // 空の色（場面が変える）
        public static float[] tuki = { -.17f, .52f, .84f, .165f }, tukiC = { .50f, .27f, .33f, 0 }, yami = { .070f, .098f, .250f, 0 }, tuti = { .045f, .038f, .075f, 0 }, kiri = { .010f, 16, .05f, .75f }, kiriC = { .62f, .15f, .11f, 0 }, sora = { .105f, .050f, .120f, .10f, .026f, .038f, .130f, .36f, .006f, .012f, .045f, 0 }, hosi = { 0, 0, 1, 1 }, yako = { .05f, .55f, .75f, 0 }, hiro = { 0, 0, 9999, 0 };      // hiro = 光る海の、ひろがる輪（中心 x z、半径、ふちの明るさ）。hosi = 星の多さ、天の川、雲、月の見え方。yako = 光る海の色と強さ

        static void S(string n, params float[] v) { U[n] = v; }
        public static void Hajime() { hito.Clear(); utusi.Clear(); hikari.Clear(); tomo.Clear(); anaN = 0; Array.Clear(ana, 0, ana.Length); }
        public static void Kamera()
        {
            float tk = 1.45f * yoko * H / W; kyoM = M.Clamp(tk / 1.9f, 1, 1.55f); float kyo = Koma.kyo * kyoM;      // yoko = 縦長の画面で、横にどれだけ広く写すか
            float cp = M.Cos(pitch), sp = M.Sin(pitch), cw = M.Cos(yaw), sw = M.Sin(yaw); mae = new V3(sw * cp, -sp, cw * cp); migi = new V3(cw, 0, -sw); ue = V3.Cross(mae, migi); me = new V3(cx, cy, cz) - mae * kyo; fy = 1 / (M.Tan(fov * M.PI / 360) * M.Clamp(tk, 1, 1.9f)); fx = fy * H / W; const float n = .5f, f = 4200;
            Func<V3, float, float, float[]> gyo = (a, k, w) => new[] { a.x * k, a.y * k, a.z * k, -V3.Dot(a, me) * k + w }; float[] x = gyo(migi, fx, 0), y = gyo(ue, fy, 0), z = gyo(mae, (f + n) / (f - n), -2 * f * n / (f - n)), q = gyo(mae, 1, 0); var o = new float[16]; x.CopyTo(o, 0); y.CopyTo(o, 4); z.CopyTo(o, 8); q.CopyTo(o, 12); S("_Vp", o);
            // 月の影：見ている所のまわりだけを写す
            var l = new V3(tuki[0], tuki[1], tuki[2]).Norm; var s = V3.Cross(new V3(0, 1, 0), l).Norm; var t = V3.Cross(l, s); const float hw = 21, hh = 15, hz = 34; V3 c = new V3(cx, 0, cz + 2); float tx = 2 * hw / kagew, ty = 2 * hh / kagew, cs = M.Floor(V3.Dot(c, s) / tx) * tx, ct = M.Floor(V3.Dot(c, t) / ty) * ty, cl = V3.Dot(c, l);
            S("_Sm", s.x / hw, s.y / hw, s.z / hw, -cs / hw, t.x / hh, t.y / hh, t.z / hh, -ct / hh, -l.x / hz, -l.y / hz, -l.z / hz, cl / hz, kagew, 0, 0, 0);
        }
        /// <summary>そのカメラで写したら、画面のどこに出るか。haba = カメラを 1 下げた時に、上がる画素</summary>
        public static bool Tameshi(V3 p, float cx, float cy, float cz, float kyo, float pitch, float yaw, float yoko, out float x, out float y, out float haba)
        {
            float tk = 1.45f * yoko * E.VH / E.VW, kM = M.Clamp(tk / 1.9f, 1, 1.55f), cp = M.Cos(pitch), sp = M.Sin(pitch), cw = M.Cos(yaw), sw = M.Sin(yaw); V3 f = new V3(sw * cp, -sp, cw * cp), r = new V3(cw, 0, -sw), u = V3.Cross(f, r), d = p - (new V3(cx, cy, cz) - f * (kyo * kM)); float z = V3.Dot(d, f), ty = 1 / (M.Tan(32 * M.PI / 360) * M.Clamp(tk, 1, 1.9f)); x = y = haba = 0; if (z < .5f) return false;
            x = (V3.Dot(d, r) / z * ty * E.VH / E.VW * .5f + .5f) * E.VW; y = (.5f - V3.Dot(d, u) / z * ty * .5f) * E.VH; haba = u.y / z * ty * .5f * E.VH; return true;
        }
        /// <summary>場所が画面のどこに出るか（字を重ねるため）。E.VW×E.VH の中</summary>
        public static bool Doko(V3 p, out float x, out float y) { var d = p - me; float z = V3.Dot(d, mae); x = y = 0; if (z < .5f) return false; x = (V3.Dot(d, migi) / z * fx * .5f + .5f) * E.VW - yx * .01f * E.VW; y = (.5f - V3.Dot(d, ue) / z * fy * .5f) * E.VH; return true; }

        public static float TanX { get { return 1 / fx; } } public static float TanY { get { return 1 / fy; } }

        // ---- 人と光 ----
        /// <summary>足もとの、やわらかい影</summary>
        public static void Kage(V3 p, float r, float a = .55f) { p.y += .025f; Yuka(p, r, 0x000000, a, 1, 0, 0, r * .55f); }
        /// <summary>絵を、箱庭に立てる。sc = 絵の 1 点の長さ。tomosi = 光る所の決めかた（0 白い所、1 灯の色、2 影の目と、のみこんだ灯と、青い線）</summary>
        public static void Hito(Sp s, V3 p, float sc, bool flip = false, float hikaru = 0, float siro = 0, uint c = 0xffffffffu, float nureru = 0, float rx = 1, float ry = 1, float kata = 0, int tomosi = 0)
        {
            float nobi = 1 / M.Max(.5f, M.Cos(pitch)), x0 = (flip ? s.ax - s.w : -s.ax) * sc * rx, x1 = x0 + s.w * sc * rx, y1 = s.ay * sc * nobi * ry, y0 = y1 - s.h * sc * nobi * ry, u0 = s.x / E.PW[2], u1 = (s.x + s.w) / E.PW[2], v1 = 1 - s.y / E.PH[2], v0 = 1 - (s.y + s.h) / E.PH[2]; if (flip) { float q = u0; u0 = u1; u1 = q; } uint n = Kata.Muki(new V3(flip ? -1 : 1, 0, 0)), k = Kata.K(tomosi == 1 ? 255 : tomosi == 2 ? 128 : 0, hikaru, 0, 0) | (uint)(M.C1(siro) * 255) << 24; float co = M.Cos(kata), si = M.Sin(kata);
            Func<float, float, V3> f = (x, y) => p + migi * (x * co - y * si) + new V3(0, x * si + y * co, 0); hito.P(f(x0, y0), n, c, u0, v0, k); hito.P(f(x1, y0), n, c, u1, v0, k); hito.P(f(x1, y1), n, c, u1, v1, k); hito.P(f(x0, y1), n, c, u0, v1, k);
            if (nureru > 0) { float g = M.Cos(pitch) / M.Sin(M.Max(pitch, .05f)); var q = p; q.y += .015f; uint a = E.A(c, nureru), b = E.A(c, 0); uint kk = (uint)2; Func<float, float, V3> h = (x, y) => q + migi * x - new V3(mae.x, 0, mae.z).Norm * (y * g / nobi); utusi.P(h(x0, 0), n, a, u0, v0, kk); utusi.P(h(x1, 0), n, a, u1, v0, kk); utusi.P(h(x1, y1), n, b, u1, v1, kk); utusi.P(h(x0, y1), n, b, u0, v1, kk); }
        }
        static void Hk(V3 a, V3 b, V3 c, V3 d, uint co, uint ce, int kind, float tuyo, float tasu, float u0, float v0, float u1, float v1) { uint k = (uint)kind | (uint)(M.C1(tuyo / 8) * 255) << 8 | (uint)(M.C1(tasu) * 255) << 16; hikari.P(a, 0, co, u0, v0, k); hikari.P(b, 0, co, u1, v0, k); hikari.P(c, 0, ce, u1, v1, k); hikari.P(d, 0, ce, u0, v1, k); }
        /// <summary>まるい光。カメラを向く</summary>
        public static void Maru(V3 p, float r, int rgb, float a, float tuyo = 1, float tasu = 1, float ry = 0, int kind = 0) { if (a <= 0) return; if (ry == 0) ry = r; V3 x = migi * r, y = ue * ry; uint c = E.C(rgb, a); Hk(p - x - y, p + x - y, p + x + y, p - x + y, c, c, kind, tuyo, tasu, -1, -1, 1, 1); }
        /// <summary>地面にねかせた輪・光</summary>
        public static void Yuka(V3 p, float r, int rgb, float a, float tuyo = 1, int kind = 0, float tasu = 1, float rz = 0) { if (a <= 0) return; if (rz == 0) rz = r; uint c = E.C(rgb, a); Hk(p + new V3(-r, 0, -rz), p + new V3(r, 0, -rz), p + new V3(r, 0, rz), p + new V3(-r, 0, rz), c, c, kind, tuyo, tasu, -1, -1, 1, 1); }
        /// <summary>光の筋。p から q へ、幅 w0 → w1</summary>
        public static void Suji(V3 p, V3 q, float w0, float w1, int rgb, float a, float tuyo = 1, int kind = 2) { if (a <= 0) return; var d = (q - p).Norm; var s = V3.Cross(d, mae).Norm; uint c = E.C(rgb, a); Hk(p - s * w0, p + s * w0, q + s * w1, q - s * w1, c, c, kind, tuyo, 1, -1, 0, 1, 1); }
        /// <summary>画面の部品の絵（e0）を、箱庭の中に置く</summary>
        public static void Ekoma(Sp s, V3 p, float sc, int rgb, float a, float tuyo = 1, float tasu = 0, float rot = 0) { if (a <= 0) return; float l = -s.ax * sc, r = l + s.w * sc, t = s.ay * sc, b = t - s.h * sc, co = M.Cos(rot), si = M.Sin(rot); Func<float, float, V3> f = (x, y) => p + migi * (x * co - y * si) + ue * (x * si + y * co); uint c = E.C(rgb, a); Hk(f(l, b), f(r, b), f(r, t), f(l, t), c, c, 1, tuyo, tasu, s.x / E.PW[0], 1 - (s.y + s.h) / E.PH[0], (s.x + s.w) / E.PW[0], 1 - s.y / E.PH[0]); }

        /// <summary>手前の柱や舟に、かくれて見えなくなる人のまわりを、網の目にすかす（足もとの場所）</summary>
        public static void Ana(V3 p) { if (anaN >= ANA) return; int i = anaN++ * 4; ana[i] = p.x; ana[i + 1] = p.y; ana[i + 2] = p.z; ana[i + 3] = 1; } const int ANA = 6; static int anaN; static readonly float[] ana = new float[ANA * 4];

        // ---- 描く順 ----
        static Dan To(Kami3 k, bool kesu = false, params float[] iro) { var d = new Dan { to = k, kesu = kesu, iro = iro }; D.Add(d); return d; }
        static void Egaku(Dan d, Kata m, string sh, string pass, float[] sz, params string[] tex) { if (m != null && m.n == 0) return; d.k.Add(new Kaki { m = m, sh = sh, pass = pass, tex = tex, sz = sz }); }
        public static void Kumu(List<Kata> ue_, List<Kata> umiKata, bool sekai)
        {
            Kamera(); D.Clear(); float aW = E.PH[0], hW = E.PW[2], hH = E.PH[2]; int n = Math.Min(TOMO, tomo.Count); var tp = new float[TOMO * 4]; var tc = new float[TOMO * 4]; tomo.Sort((a, b) => ((a.p - new V3(cx, cy, cz)).Len - a.r * .5f).CompareTo((b.p - new V3(cx, cy, cz)).Len - b.r * .5f));
            for (int i = 0; i < n; i++) { var t = tomo[i]; tp[i * 4] = t.p.x; tp[i * 4 + 1] = t.p.y; tp[i * 4 + 2] = t.p.z; tp[i * 4 + 3] = t.r; tc[i * 4] = t.cr; tc[i * 4 + 1] = t.cg; tc[i * 4 + 2] = t.cb; tc[i * 4 + 3] = t.k; }
            S("_TomoP", tp); S("_TomoC", tc); S("_Ana", ana); S("_Kazu", n, aW, hW, hH); S("_Me", me.x, me.y, me.z, jikan); S("_Mae", mae.x, mae.y, mae.z, 0); S("_Migi", migi.x, migi.y, migi.z, 1 / fx); S("_Ue", ue.x, ue.y, ue.z, 1 / fy); var l = new V3(tuki[0], tuki[1], tuki[2]).Norm; S("_Tuki", l.x, l.y, l.z, tuki[3]); S("_TukiC", tukiC[0], tukiC[1], tukiC[2], teikoku); S("_Yami", yami); S("_Tuti", tuti); S("_Kiri", kiri); S("_KiriC", kiriC); S("_Sora", sora); S("_Umi", umi, nure, nami, ookii);
            float bz = M.Max(0, kyo * kyoM - 40); S("_Boke", kyo * kyoM, boke0 + bz * .7f, boke1 + bz * 8, bokeK); S("_Hosi", hosi); S("_Yako", yako); S("_Hiro", hiro); S("_Iro", rosyutu, afure, iroduki, maku); S("_Iro2", yx, yy, E.VW, E.VH); S("_Gm", gm); S("_Waku", 2f / E.VW, 2f / E.VH, E.VW, E.VH); int w2 = W / 2, h2 = H / 2; Kami3 ba = new Kami3("ba", W, H, 1, ms, 1), hb = new Kami3("hb", w2, h2, 1), bk = new Kami3("bk", w2, h2, 1), ui = new Kami3("ui", (int)E.VW, (int)E.VH);
            if (sekai)
            {
                var kg = To(new Kami3("kg", kagew, kagew, 0, 1, 1), true, 1, 1, 1, 1); foreach (var m in ue_) Egaku(kg, m, "Hako", "Kage", null, "_Ita", "@ita"); Egaku(kg, hito, "Hako", "KageH", null, "_Hi", "@hi");
                var b = To(ba, true, 0, 0, 0, 400); foreach (var m in ue_) Egaku(b, m, "Hako", "Ita", null, "_Ita", "@ita", "_Kg", "kg"); Egaku(b, hito, "Hako", "Hito", null, "_Hi", "@hi", "_Kg", "kg"); Egaku(b, null, "Ato", "Sora", null); foreach (var m in umiKata) Egaku(b, m, "Hako", "Umi", null); Egaku(b, utusi, "Hako", "Utusi", null, "_Hi", "@hi"); Egaku(b, hikari, "Hako", "Hikari", null, "_Bu", "@bu");
                int w = w2, h = h2, pw = W, ph = H; const int N = 5; var g = new Kami3[N]; string moto = "ba"; for (int i = 0; i < N; i++) { g[i] = new Kami3("g" + i, w, h, 1); var d = To(g[i]); Egaku(d, null, "Ato", i == 0 ? "Toru" : "Sita", new[] { 1f / pw, 1f / ph, 0, 0 }, "_A", moto); moto = "g" + i; pw = w; ph = h; w = Math.Max(2, w / 2); h = Math.Max(2, h / 2); }
                for (int i = N - 1; i > 0; i--) { var d = To(g[i - 1]); Egaku(d, null, "Ato", "Ue", new[] { 1f / g[i].w, 1f / g[i].h, 0, 0 }, "_A", "g" + i); }
                Egaku(To(hb), null, "Ato", "Hanbun", new[] { 1f / W, 1f / H, 0, 0 }, "_A", "ba"); Egaku(To(bk), null, "Ato", "Bokasi", new[] { 1f / w2, 1f / h2, bokeR * H / 720f, 0 }, "_A", "hb");
            }
            var u = To(ui, true, 0, 0, 0, 0); Ji(E.fg); Egaku(u, ji, "Shikaku", "Ji", null, "_Bu", "@bu", "_Hi", "@hi"); var s = To(null); Egaku(s, null, "Ato", "Sime", new[] { 1f / W, 1f / H, W, H }, "_A", sekai ? "ba" : "@kuro", "_B", sekai ? "bk" : "@kuro", "_C", sekai ? "g0" : "@kuro", "_D", "ui");
        }
        static void Ji(Kami k) { ji.Clear(); if (ji.t.Length < k.n) ji.t = new Ten3[k.t.Length]; var a = ji.t; var b = k.t; for (int i = 0; i < k.n; i++) { a[i].x = b[i].x; a[i].y = b[i].y; a[i].z = 0; a[i].c = b[i].c; a[i].u = b[i].u; a[i].v = b[i].v; a[i].k = b[i].k; } ji.n = k.n; }
    }
}
