// 場面の切りかえ、幕、夜の色、覚えておく事
using System;
using System.Collections.Generic;
using System.Globalization;

namespace Hama
{
    /// <summary>小さな光の粒</summary>
    public struct Tubu { public V3 p, v; public float t, n, r, g, a; public int rgb, kind; }

    /// <summary>覚えておく事。一行の数の並びで、ページへ預ける</summary>
    public sealed class Kiroku
    {
        public const int KOE = 6, MONO = 8, OWARI = 13; public int ba, mono, kaesi, erabi, make, te, itido, kaze; public float jikan;      // ba = 進んだ所、mono = 見つけた落としもの、kaesi = 返した物、erabi = 塔で壊した物（1 紅 芯、2 蒼 封）、make = 負けた数、te = 戦いの手の数、itido = しるしを一度で送れたか、kaze = 1 なら向かい風（敵が強い）
        public readonly int[] koe = new int[KOE];      // 聞いた声：0 まだ、1 紅がぶつかって聞いた、2 蒼が読みとって聞いた
        public int KoeKazu { get { int k = 0; foreach (var v in koe) if (v > 0) k++; return k; } } public static int Kazu(int b) { int k = 0; for (; b != 0; b &= b - 1) k++; return k; }
        public string Dasu() { var I = CultureInfo.InvariantCulture; return "1 " + ba + " " + string.Join(" ", koe) + " " + mono + " " + kaesi + " " + erabi + " " + make + " " + te + " " + itido + " " + ((int)jikan).ToString(I) + " " + kaze; }
        public static Kiroku Yomu(string s) { var a = (s ?? "").Split(' '); if (a.Length < 15 || a[0] != "1") return null; var v = new int[a.Length]; for (int i = 0; i < a.Length; i++) if (!int.TryParse(a[i], NumberStyles.Integer, CultureInfo.InvariantCulture, out v[i])) return null; var o = new Kiroku { ba = (int)M.Clamp(v[1], 0, OWARI), mono = v[8] & 255, kaesi = v[9] & v[8] & 255, erabi = (int)M.Clamp(v[10], 0, 2), make = Math.Max(0, v[11]), te = Math.Max(0, v[12]), itido = v[13] & 1, jikan = Math.Max(0, v[14]), kaze = v.Length > 15 ? v[15] & 1 : 0 }; for (int i = 0; i < KOE; i++) o.koe[i] = (int)M.Clamp(v[2 + i], 0, 2); return o; }
        /// <summary>星 20 のうちいくつか：声 6、返した落としもの 8、負けなかった 4、しるしを一度で 2</summary>
        public int Hosi { get { return KoeKazu + Kazu(kaesi) + Math.Max(0, 4 - make) + itido * 2; } } public int Dan { get { int h = Hosi; return h >= 18 ? 4 : h >= 14 ? 3 : h >= 10 ? 2 : h >= 6 ? 1 : 0; } }
    }

    public sealed class App
    {
        public readonly IPage pg; public readonly Sekai se; public Ba ba; public Bamen ima; public float t; Bamen tugi; float maku, makuV; public readonly List<Tubu> tubu = new List<Tubu>(512); public float dt; public Te te; public Kiroku ki = new Kiroku(); readonly Yasumi yasumi; TouNaka tn_; public TouNaka Tn { get { return tn_ ?? (tn_ = new TouNaka(se)); } }
        // 夜の色と、帝国の灯り
        Sora soA = Sora.Akari, soB = Sora.Akari; float soT = 1, soN = 1; public float teikoku = 1, teikokuM = 1;
        public App(IPage pg) { this.pg = pg; se = new Sekai(); ba = se; Katari.pg = pg; yasumi = new Yasumi(this); Koma.Kamera(); Modoru(); }
        /// <summary>題の画面へ</summary>
        public void Modoru() { Katari.tobasu = false; tugi = null; He(new Daimei()); maku = 0; }
        public void He(Bamen b) { Katari.Kesu(); tubu.Clear(); ima = b; b.app = this; b.Hajime(); }
        /// <summary>幕をおろして、次の場面へ</summary>
        public void Kae(Bamen b, float s = .6f) { if (tugi != null) return; tugi = b; makuV = -1 / s; } public bool Kawari { get { return tugi != null; } }
        /// <summary>空の色を、n 秒かけてかえる</summary>
        public void Yoru(Sora s, float n = 0) { soA = n <= 0 ? s : Sora.Lerp(soA, soB, M.IO(soT / soN)); soB = s; soT = 0; soN = n <= 0 ? 1 : n; if (n <= 0) soT = 1; }
        /// <summary>帝国の灯りの強さ</summary>
        public void Teikoku(float v, bool sugu = false) { teikokuM = v; if (sugu) teikoku = v; }
        public void Siruusu(int ba_) { if (ba_ > ki.ba || ba_ == 0) ki.ba = ba_; pg.Kaku("kiroku", ki.Dasu()); }
        public void Susumu(float dt, Te te)
        {
            if (yasumi.Susumu(dt, ref te)) return; if (Katari.tobasu) dt = M.Min(.05f, dt * 3); t += dt; ki.jikan += dt; soT = M.Min(soN, soT + dt); teikoku = M.Tikaku(teikoku, teikokuM, 1.6f, dt); if (tugi != null) { maku += makuV * dt; if (maku <= 0) { maku = 0; var b = tugi; tugi = null; He(b); } te = new Te { x = te.x, y = te.y }; } else maku = M.Min(1, maku + dt * 1.4f);
            this.te = te; if (!Katari.Susumu(dt, ref te)) ima.Susumu(dt, ref te); else ima.Susumu(dt, ref kara); ima.t += dt; for (int i = tubu.Count - 1; i >= 0; i--) { var p = tubu[i]; p.t += dt; if (p.t > p.n) { tubu[i] = tubu[tubu.Count - 1]; tubu.RemoveAt(tubu.Count - 1); continue; } if (p.t > 0) { p.v.y -= p.g * dt; p.p += p.v * dt; if (p.g > 0 && p.p.y < yuka) { p.p.y = yuka; p.v = new V3(p.v.x * .4f, -p.v.y * .3f, p.v.z * .4f); } } tubu[i] = p; }
        }
        Te kara; public float yuka = .02f;      // yuka = 粒がはねる床の高さ
        public void Chiru(V3 p, int n, int rgb, float hayasa, float g, float nagasa, float r, float a = 1, int kind = 0) { for (int i = 0; i < n && tubu.Count < 500; i++) { float k = M.R(0, 6.283f), u = M.R(-.3f, 1); var d = new V3(M.Cos(k) * M.Sqrt(1 - u * u), u, M.Sin(k) * .6f) * (hayasa * M.R(.3f, 1)); tubu.Add(new Tubu { p = p + d * .03f, v = d, n = nagasa * M.R(.5f, 1), r = r * M.R(.6f, 1.2f), g = g, rgb = rgb, a = a, kind = kind }); } }
        /// <summary>灯台の光が、海をなでる</summary>
        public void Toudai(float k) { if (k < .03f) return; float la = t * .32f; var lp = new V3(50.5f, 9.1f, 21); for (int i = 0; i < 2; i++) { float q = la + i * M.PI; var d = new V3(M.Cos(q), -.04f, M.Sin(q)); Koma.Suji(lp, lp + d * 46, .3f, 4.2f, 0xffe4b0, .34f * M.C1(M.Abs(M.Cos(q)) * 2 - .7f) * k, .8f); } Koma.Maru(lp, 2.6f, 0xffe0a0, .9f * k, 1.6f); }
        public void Kaku()
        {
            E.fg.Clear(); E.dx = E.dy = 0; Koma.Hajime(); Koma.jikan = t; Koma.maku = M.IO(maku); Koma.yoko = 1; Koma.yaw = 0; Koma.hiro = new float[] { 0, 0, 9999, 0 }; Sora.Lerp(soA, soB, M.IO(soT / soN)).Ateru(); ima.Kaku(); foreach (var p in tubu) if (p.t > 0) { float k = 1 - p.t / p.n; Koma.Maru(p.p, p.r * (.4f + .6f * k), p.rgb, p.a * M.Min(1, k * 2), 1.4f, 1, 0, p.kind); } Katari.Kaku(); yasumi.Kaku(); Koma.Kumu(ba.tatu, ba.mizu, true);
        }
    }
}
