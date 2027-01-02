// 舞台に立つ者ひとり（四人、町の人、生き物、しらべられる物）
using System;
using System.Collections;
using System.Collections.Generic;

namespace Hama
{
    /// <summary>こまの列。頭の名と動きの名から引く</summary>
    public static class Ugoki
    {
        static readonly Dictionary<string, Dictionary<string, Sp[]>> d = new Dictionary<string, Dictionary<string, Sp[]>>(); static readonly Sp[] nasi = new Sp[0];
        public static Sp[] Retu(string e, string a)
        {
            Dictionary<string, Sp[]> q; if (!d.TryGetValue(e, out q)) d[e] = q = new Dictionary<string, Sp[]>(); Sp[] r; if (q.TryGetValue(a, out r)) return r; string h = e + "_" + a + (char.IsDigit(a[a.Length - 1]) ? "_" : ""); int n = 0; while (E.S.ContainsKey(h + n)) n++; r = nasi; if (n > 0) { r = new Sp[n]; for (int i = 0; i < n; i++) r[i] = E.Get(h + i); } q[a] = r; return r;
        }
        public static bool Aru(string e, string a) { return Retu(e, a).Length > 0; }
        public static Sp Koma(string e, string a, float t, float fps, bool kuri = true) { var r = Retu(e, a); if (r.Length == 0) r = Retu(e, "idle"); if (r.Length == 0) return E.Nasi("こまが無い " + e + " " + a); int f = (int)(t * fps); return r[kuri ? f % r.Length : Math.Min(f, r.Length - 1)]; }
    }

    public sealed class Yaku
    {
        public readonly string e; public string na = ""; public float x, z, oy, sc = S, hikaru, siro, sya = .42f, ry = 1, rx = 1; public int tomosi; public float akaK = 1; public bool hidari, miru = true, kabe = true, akari; public int rgb = 0xffffff;      // hidari = 左を向く、akari = 手さげの灯りを持つ
        public const float S = .02015f;
        // しぐさ。su = 決められた動き（null なら、歩く・話す・休むを自分で選ぶ）
        public string su; public int tome = -1; public float fps = 5, st; public bool kuri = true; public string yasumi = "idle"; public float yfps = 2.4f, zure;
        // 話しかけた時
        public int koe = -1, otosi = -1; public Func<IEnumerator> hanasi; public float ma = 1.9f; public bool sirabe;
        // つぶやきと気持ち
        public string tubu; public float tubuT, tubuO, tubuX, tubuA, tubuM = 99; public int kimo = -1; public float kimoT; public string[] hitori; public float hitoriT;      // hitori = 近くを通ると、こぼれるひとり言
        // 歩く
        public bool iku, hasiru, ugoita; public float sx, sz, haya = 2.2f, ari; public float[] michi; public int mi; public float mati, ahaya = 1.1f; readonly string aruku, hasi;
        public Yaku(string e, string na, float x, float z, bool hidari = false) { this.e = e; this.na = na; this.x = x; this.z = z; this.hidari = hidari; zure = M.Fr(x * .37f + z * .71f) * 4; if (e == "") return; aruku = Ugoki.Aru(e, "walk") ? "walk" : Ugoki.Aru(e, "aruku") ? "aruku" : Ugoki.Aru(e, "hasiru") ? "hasiru" : Ugoki.Aru(e, "hau") ? "hau" : "idle"; hasi = Ugoki.Aru(e, "run") ? "run" : Ugoki.Aru(e, "hasiru") ? "hasiru" : aruku; if (e == "h") sc = S * 1.26f; if (e == "s") sc = S * 1.20f; if (!Ugoki.Aru(e, "idle")) yasumi = Ugoki.Aru(e, "yure") ? "yure" : Ugoki.Aru(e, "yura") ? "yura" : Ugoki.Aru(e, "suwaru") ? "suwaru" : Ugoki.Aru(e, "hau") ? "hau" : Ugoki.Aru(e, "tobu") ? "tobu" : "idle"; }
        public void Su(string s, float f = 5, bool k = true) { su = s; fps = f; kuri = k; st = 0; tome = -1; } public void Tome(string s, int i) { su = s; tome = i; } public void Muku(Yaku o) { if (M.Abs(o.x - x) > .05f) hidari = o.x < x; } public void Muku(float ox) { hidari = ox < x; }
        public void Iu(string s) { tubu = s; tubuT = 0; } public void Kimo(int i) { kimo = i; kimoT = 0; }
        public bool Hito { get { return "kash".Contains(e) && e != ""; } }

        public void Susumu(float dt)
        {
            st += dt; tubuT += dt; kimoT += dt; siro = M.Max(0, siro - dt * 5); ugoita = false; if (!iku) return; float dx = sx - x, dz = sz - z, l = M.Sqrt(dx * dx + dz * dz), s = haya * dt; if (l <= s) { x = sx; z = sz; iku = false; return; } x += dx / l * s; z += dz / l * s; Aruita(s, dx);
        }
        /// <summary>s だけ動いた。足の運びを進める</summary>
        public void Aruita(float s, float dx) { ugoita = true; ari += s * 1.55f; if (M.Abs(dx) > .02f) hidari = dx < 0; }

        /// <summary>手さげの灯りの場所（絵の点。足もとから右へ、上へ）</summary>
        static readonly Dictionary<string, float[]> TE = new Dictionary<string, float[]> { { "g0", new[] { 11, 22.3f } }, { "g1", new[] { 14.7f, 24.7f } }, { "g2", new[] { 14.7f, 39 } }, { "g3", new[] { 16.3f, 36.7f } }, { "g4", new[] { 12.3f, 27.7f } }, { "g5", new[] { 19f, 41 } }, { "g6", new[] { 16.3f, 39.3f } }, { "g7", new[] { 14, 37.7f } }, { "g8", new[] { 16.3f, 41 } }, { "g9", new[] { 16, 39.3f } }, { "g10", new[] { 15.7f, 36.3f } } };
        public Sp Egara(float t)
        {
            if (su != null) { if (tome >= 0) { var r = Ugoki.Retu(e, su); return r[Math.Min(tome, r.Length - 1)]; } return Ugoki.Koma(e, su, st, fps, kuri); } if (ugoita) { var r = Ugoki.Retu(e, hasiru ? hasi : aruku); return r[(int)(ari * (hasiru ? .8f : r.Length > 4 ? 1.5f : 1)) % r.Length]; } string d = Katari.Dare;
            if (d != "" && d == (Hito ? e : na)) { if (!Hito) { if (Katari.Syaberu && Ugoki.Aru(e, "hanasu")) return Ugoki.Koma(e, "hanasu", t, 5); } else { string p = Siguse(Katari.Kaotuki); if (p != null) return Ugoki.Koma(e, p, t, 4.5f); } } if (akari && Ugoki.Aru(e, "tomosu")) return Ugoki.Koma(e, "tomosu", t + zure, 2); return Ugoki.Koma(e, yasumi, t + zure, yfps);
        }
        /// <summary>顔に合わせた、からだのしぐさ</summary>
        string Siguse(string k) { switch (k) { case "surprise": case "panic": return e == "h" ? null : "surprise"; case "joy": case "cheer": case "laugh": return e == "h" ? "victory" : "joy"; case "sad": return e == "h" ? null : "sad"; case "shy": case "tehe": case "fluster": return e == "h" ? null : "shy"; } return null; }

        public void Kaku(Ba b, float t, float nure)
        {
            if (!miru || e == "") return; float y = b.Taka(x, z), yy = y + oy; var s = Egara(t); if (sya > 0) Koma.Kage(new V3(x, y, z), sya, .55f / (1 + oy * .5f)); Koma.Hito(s, new V3(x, yy, z), sc, hidari, hikaru, M.Min(.85f, siro), E.C(rgb), oy > .1f ? 0 : nure, rx, ry, 0, tomosi); if (akari) { float[] q; if (!TE.TryGetValue(e, out q)) q = TE["g2"]; float f = .92f + .08f * M.Sin(t * 9 + x), lx = x + (hidari ? -q[0] : q[0]) * sc, ly = yy + q[1] * sc / M.Cos(Koma.pitch); bool teru = su == "tomosu" || su == null && !ugoita; if (!teru) { bool za = su == "suwaru"; lx = x + (hidari ? -1 : 1) * (za ? .46f : .34f); ly = yy + (za ? .16f : .62f); } if (akaK > 0) Koma.Tomosu(new V3(lx, ly, z - .25f), 5.4f, 0xffb868, 1.3f * f * akaK, .5f); Koma.Maru(new V3(lx, ly, z - .05f), .55f, 0xffc070, .34f * f, 1); if (!teru) Koma.Maru(new V3(lx, ly, z - .06f), .09f, 0xfff0c8, .9f, 2); }
        }
        /// <summary>頭の上</summary>
        public float Atama { get { if (e == "") return 1.9f; var s = Ugoki.Retu(e, su == "suwaru" || su == "neru" || su == "nori" || su == "yasumu" ? su : yasumi); return oy + (s.Length > 0 ? s[0].ay * sc : 1.4f); } }
    }
}
